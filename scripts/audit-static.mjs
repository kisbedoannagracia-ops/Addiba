#!/usr/bin/env node
/**
 * Audit statique ADDIBA — lecture seule.
 *
 * Vérifie :
 * 1. que chaque référence locale d'une page HTML existe ;
 * 2. qu'aucune référence ne sort du dépôt ;
 * 3. que chaque page rendue possède au moins une feuille de style ;
 * 4. que chaque `url(...)` et `@import` d'une feuille de style existe ;
 * 5. qu'aucune feuille de style n'est orpheline (chargée par personne) ;
 * 6. que les fichiers critiques existent ;
 * 7. que la liste de précache du service worker est cohérente (unique et existante).
 *
 * Les dossiers de sortie de build et de dépendances sont ignorés : sinon
 * `www/` (généré par `npm run build:mobile`) doublerait tous les compteurs.
 *
 * Un site déployé dans un sous-dossier (GitHub Pages : `/Addiba/...`) est
 * supporté : la base est déduite automatiquement, ou imposée par
 * `ADDIBA_BASE_PATH=/Addiba`.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const IGNORED_DIRS = new Set([
  ".git", "node_modules", ".github", ".netlify", ".capacitor",
  "www", "android", "ios", "dist", "build", "coverage"
]);
const IGNORED_PATHS = new Set(["supabase/.temp"]);

const toPosix = (value) => value.split(path.sep).join("/");
const rel = (file) => toPosix(path.relative(root, file));
const isIgnored = (relativePath) => {
  const posix = toPosix(relativePath);
  return [...IGNORED_PATHS].some((item) => posix === item || posix.startsWith(item + "/"));
};

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const relative = path.relative(root, full);
    if (isIgnored(relative)) continue;
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile()) files.push(full);
  }
};
walk(root);

const extension = (file) => path.extname(file).toLowerCase();
const htmlFiles = files.filter((file) => extension(file) === ".html");
const cssFiles = files.filter((file) => extension(file) === ".css");
const scriptFiles = files.filter((file) => [".js", ".mjs"].includes(extension(file)));

const failures = [];
const warnings = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));

/**
 * Un site publié dans un sous-dossier (GitHub Pages « projet » :
 * https://utilisateur.github.io/Addiba/) référence ses fichiers par
 * `/Addiba/...`. Cette base de déploiement est acceptée :
 * - explicitement via ADDIBA_BASE_PATH (ex. `ADDIBA_BASE_PATH=/Addiba`) ;
 * - sinon si le premier segment est le nom du dossier du dépôt, ce qui
 *   correspond au cas GitHub Pages et ne peut pas masquer une autre erreur.
 */
const detectDeploymentBase = () => {
  const explicit = (process.env.ADDIBA_BASE_PATH || "").trim().replace(/^\/+|\/+$/g, "");
  if (explicit) return explicit;
  const segments = new Set();
  const collect = (source, pattern) => {
    for (const match of source.matchAll(pattern)) {
      const reference = match[1].trim();
      if (!reference.startsWith("/") || reference.startsWith("//")) continue;
      if (/^(?:https?:|data:|mailto:|tel:|javascript:)/i.test(reference)) continue;
      const segment = reference.replace(/^\/+/, "").split(/[/?#]/, 1)[0];
      if (segment) segments.add(segment);
    }
  };
  for (const file of [...htmlFiles, ...cssFiles]) {
    const source = fs.readFileSync(file, "utf8");
    collect(source, /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi);
    collect(source, /url\(\s*["']?([^"')]+)/gi);
    collect(source, /@import\s+(?:url\(\s*)?["']([^"']+)["']/gi);
  }
  return segments.has(path.basename(root)) ? path.basename(root) : "";
};
const deploymentBase = detectDeploymentBase();
if (deploymentBase) {
  console.log("Déploiement en sous-dossier détecté : /" + deploymentBase +
    " (les références /" + deploymentBase + "/... sont résolues depuis la racine du dépôt).");
}

/** Résout une référence en chemin POSIX relatif à la racine, ou null. */
const resolveReference = (fromFile, reference) => {
  let target = reference.trim();
  if (!target || target.includes("$" + "{") || target.startsWith("#") ||
      /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(target) ||
      target.startsWith("//")) return null;
  try { target = decodeURIComponent(target); } catch {}
  target = target.split(/[?#]/, 1)[0];
  if (!target) return null;

  let base;
  if (target.startsWith("/")) {
    base = target.replace(/^\/+/, "");
    if (deploymentBase && (base === deploymentBase || base.startsWith(deploymentBase + "/"))) {
      base = base.slice(deploymentBase.length).replace(/^\/+/, "");
    }
  } else {
    base = path.posix.join(path.posix.dirname(rel(fromFile)), target);
  }
  const normalized = path.posix.normalize(base);
  if (normalized === ".." || normalized.startsWith("../")) return { escape: true, target };
  return { path: normalized, target };
};

// --- 1 à 3 : pages HTML -----------------------------------------------------
let references = 0;
let pagesWithoutStylesheet = 0;
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, "utf8");
  const name = rel(file);

  const ids = new Set();
  for (const match of source.matchAll(/(?:^|\s)id\s*=\s*["']([^"']+)["']/gim)) {
    if (ids.has(match[1])) warnings.push(name + ': duplicate id="' + match[1] + '"');
    ids.add(match[1]);
  }

  const hasStylesheet = /<link\b[^>]*\brel\s*=\s*["'][^"']*stylesheet[^"']*["']/i.test(source); || /<style\b[^>]*>[\s\S]*?<\/style\s*>/i.test(source);
  const isRedirect = /http-equiv\s*=\s*["']refresh["']/i.test(source);
  if (!hasStylesheet && !isRedirect) {
    pagesWithoutStylesheet++;
    failures.push(name + ": aucune feuille de style chargée (les styles de la page ne peuvent pas s'appliquer)");
  }

  for (const match of source.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    const resolved = resolveReference(file, match[1]);
    if (!resolved) continue;
    if (resolved.escape) {
      failures.push(name + ": référence hors du dépôt -> " + match[1]);
      continue;
    }
    references++;
    if (!exists(resolved.path)) failures.push(name + ": missing local asset/page -> " + match[1]);
  }
}

// --- 4 : url(...) et @import des feuilles de style --------------------------
let cssReferences = 0;
for (const file of cssFiles) {
  const source = fs.readFileSync(file, "utf8");
  const name = rel(file);
  const targets = [];
  for (const match of source.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) targets.push(match[1]);
  for (const match of source.matchAll(/@import\s+(?:url\(\s*)?["']([^"']+)["']/gi)) targets.push(match[1]);
  for (const target of targets) {
    const resolved = resolveReference(file, target);
    if (!resolved) continue;
    if (resolved.escape) {
      failures.push(name + ": référence CSS hors du dépôt -> " + target);
      continue;
    }
    cssReferences++;
    if (!exists(resolved.path)) failures.push(name + ": cible CSS manquante -> " + target);
  }
}

// --- 5 : feuilles de style orphelines ---------------------------------------
// Un fichier présent uniquement dans le précache du service worker n'est pas
// « utilisé » : le service worker ne fait que le télécharger. C'est exactement
// la signature du code mort qui a été retiré (theme/home/menu-fix/navigation.css).
// Les scripts de validation eux-mêmes sont exclus : citer un nom de fichier
// dans un commentaire ou une règle ne signifie pas que la page le charge.
const isServiceWorker = (file) => /(^|\/)service-worker\.js$/i.test(file);
const selfAudit = "scripts/audit-static.mjs";
const isUsageSource = (file) => {
  const name = rel(file);
  return !isServiceWorker(name) && name !== selfAudit;
};
const cssMentionSources = [...htmlFiles, ...scriptFiles.filter(isUsageSource)];
const cssByBasename = new Map();
for (const file of cssFiles) {
  const base = path.posix.basename(rel(file));
  if (!cssByBasename.has(base)) cssByBasename.set(base, []);
  cssByBasename.get(base).push(rel(file));
}
const usedCss = new Set();
for (const file of cssMentionSources) {
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(/["'`]([^"'`\s]+?\.css)(?:\?[^"'`\s]*)?["'`]/gi)) {
    const mentioned = match[1];
    const resolved = resolveReference(file, mentioned);
    if (resolved && !resolved.escape && exists(resolved.path) && extension(resolved.path) === ".css") {
      usedCss.add(resolved.path);
      continue;
    }
    // Certains modules chargent une feuille par son nom de base (ex. addiba-navigation.js).
    const candidates = cssByBasename.get(path.posix.basename(mentioned));
    if (candidates && candidates.length === 1) usedCss.add(candidates[0]);
  }
}
const orphanCss = cssFiles.map(rel).filter((file) => !usedCss.has(file));
for (const file of orphanCss) {
  failures.push(file + ": feuille de style orpheline (chargée par aucune page ni aucun script)");
}

// --- 6 : fichiers critiques -------------------------------------------------
const required = [
  "index.html", "pages/auth/connexion.html", "pages/auth/inscription.html",
  "pages/app/espace-fondateur.html", "pages/group/projets.html",
  "src/core/supabase-client.js", "src/core/supabase-config.js",
  "service-worker.js"
];
for (const item of required) {
  if (!exists(item)) failures.push("Required file missing: " + item);
}

// --- 7 : précache du service worker -----------------------------------------
const serviceWorkerPath = path.join(root, "service-worker.js");
if (exists("service-worker.js")) {
  const serviceWorker = fs.readFileSync(serviceWorkerPath, "utf8");
  const coreMatch = serviceWorker.match(/const\s+CORE_FILES\s*=\s*\[([\s\S]*?)\];/);
  if (!coreMatch) {
    failures.push("service-worker.js: CORE_FILES list not found or not statically declared");
  } else {
    const entries = [...coreMatch[1].matchAll(/["']([^"']+)["']/g)].map(match => match[1]);
    if (!entries.length) failures.push("service-worker.js: CORE_FILES is empty");
    const seen = new Set();
    for (const entry of entries) {
      if (/^(?:https?:|data:)/i.test(entry) || entry.startsWith("//")) continue;
      let localPath = (entry.startsWith("/") ? entry.slice(1) : entry.startsWith("./") ? entry.slice(2) : entry).split(/[?#]/, 1)[0];
      if (deploymentBase && (localPath === deploymentBase || localPath.startsWith(deploymentBase + "/"))) {
        localPath = localPath.slice(deploymentBase.length).replace(/^\/+/, "");
      }
      const resolved = path.resolve(root, localPath);
      if (!resolved.startsWith(root + path.sep) && resolved !== root) {
        failures.push("service-worker.js: precache path escapes repository -> " + entry);
      } else if (!fs.existsSync(resolved)) {
        failures.push("service-worker.js: precache resource missing -> " + entry);
      }
      if (seen.has(localPath)) failures.push("service-worker.js: precache entry duplicated -> " + entry);
      seen.add(localPath);
    }
    console.log("PWA precache audit: " + entries.length + " resources checked.");
  }
}

console.log("ADDIBA static audit: " + htmlFiles.length + " HTML pages, " + references + " local references, " +
  cssFiles.length + " stylesheets (" + cssReferences + " CSS targets) checked.");
console.log("Failures: " + failures.length + " | Warnings: " + warnings.length);
for (const item of failures) console.error("FAIL  " + item);
for (const item of warnings) console.warn("WARN  " + item);
if (failures.length) process.exitCode = 1;
