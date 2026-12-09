#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const htmlFiles = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", ".github"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) htmlFiles.push(full);
  }
};
walk(root);

const failures = [];
const warnings = [];
let references = 0;
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, "utf8");
  const rel = path.relative(root, file);
  const ids = new Set();
  for (const match of source.matchAll(/(?:^|\s)id\s*=\s*["']([^"']+)["']/gim)) {
    if (ids.has(match[1])) warnings.push(rel + ': duplicate id="' + match[1] + '"');
    ids.add(match[1]);
  }
  for (const match of source.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    let target = match[1].trim();
    if (!target || target.includes("$" + "{") || target.startsWith("#") ||
        /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(target) || target.startsWith("//")) continue;
    try { target = decodeURIComponent(target); } catch {}
    target = target.split(/[?#]/, 1)[0];
    if (!target) continue;
    references++;
    const resolved = target.startsWith("/")
      ? path.join(root, target.replace(/^\/+/, ""))
      : path.resolve(path.dirname(file), target);
    if (!fs.existsSync(resolved)) failures.push(rel + ": missing local asset/page -> " + match[1]);
  }
}

const required = [
  "index.html", "pages/auth/connexion.html", "pages/auth/inscription.html",
  "pages/app/espace-fondateur.html", "pages/group/nos-projets.html",
  "src/core/supabase-client.js", "src/core/supabase-config.js",
  "service-worker.js"
];
for (const item of required) {
  if (!fs.existsSync(path.join(root, item))) failures.push("Required file missing: " + item);
}

const serviceWorkerPath = path.join(root, "service-worker.js");
if (fs.existsSync(serviceWorkerPath)) {
  const serviceWorker = fs.readFileSync(serviceWorkerPath, "utf8");
  const coreMatch = serviceWorker.match(/const\s+CORE_FILES\s*=\s*\[([\s\S]*?)\];/);
  if (!coreMatch) {
    failures.push("service-worker.js: CORE_FILES list not found or not statically declared");
  } else {
    const entries = [...coreMatch[1].matchAll(/["']([^"']+)["']/g)].map(match => match[1]);
    if (!entries.length) failures.push("service-worker.js: CORE_FILES is empty");
    for (const entry of entries) {
      if (/^(?:https?:|data:)/i.test(entry) || entry.startsWith("//")) continue;
      // Les paramètres de version (?v=, ?rev=) ne font pas partie du chemin du fichier.
      const localPath = (entry.startsWith("/") ? entry.slice(1) : entry.startsWith("./") ? entry.slice(2) : entry).split(/[?#]/, 1)[0];
      const resolved = path.resolve(root, localPath);
      if (!resolved.startsWith(root + path.sep) && resolved !== root) {
        failures.push("service-worker.js: precache path escapes repository -> " + entry);
      } else if (!fs.existsSync(resolved)) {
        failures.push("service-worker.js: precache resource missing -> " + entry);
      }
    }
    console.log("PWA precache audit: " + entries.length + " resources checked.");
  }
}

console.log("ADDIBA static audit: " + htmlFiles.length + " HTML pages, " + references + " local references checked.");
console.log("Failures: " + failures.length + " | Warnings: " + warnings.length);
for (const item of failures) console.error("FAIL  " + item);
for (const item of warnings) console.warn("WARN  " + item);
if (failures.length) process.exitCode = 1;
