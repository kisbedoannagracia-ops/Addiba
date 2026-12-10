import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "www");

const excluded = new Set([
  ".git",
  ".github",
  ".vscode",
  "node_modules",
  "www",
  "android",
  "ios",
  "scripts",
  "package.json",
  "package-lock.json",
  "capacitor.config.ts",
  "capacitor.config.json",
  "README.md"
]);

async function copyWebFiles(source, destination, relative = "") {
  await mkdir(destination, { recursive: true });
  const entries = await readdir(source, { withFileTypes: true });

  for (const entry of entries) {
    const rel = relative ? path.join(relative, entry.name) : entry.name;
    if (!relative && excluded.has(entry.name)) continue;
    if (entry.name === ".DS_Store" || entry.name === "Thumbs.db") continue;

    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      await copyWebFiles(from, to, rel);
    } else if (entry.isFile()) {
      await cp(from, to);
    }
  }
}

await rm(output, { recursive: true, force: true });
await copyWebFiles(root, output);

// GitHub Pages publie ADDIBA sous /Addiba/, alors que Capacitor sert le bundle
// depuis la racine de son origine locale. On retire uniquement ce préfixe
// dans les références locales des fichiers web copiés pour éviter les 404
// dans l'application Android/iOS, sans modifier les sources du site public.
const NATIVE_TEXT_EXTENSIONS = new Set([".html", ".js", ".mjs", ".css", ".json", ".webmanifest", ".svg"]);
async function normalizeProjectBaseForNative(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await normalizeProjectBaseForNative(target);
      continue;
    }
    if (!entry.isFile() || !NATIVE_TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;
    const source = await readFile(target, "utf8");
    const normalized = source.replace(/(["'(\\x60=\\s])\\/Addiba\\//g, "$1/");
    if (normalized !== source) await writeFile(target, normalized, "utf8");
    if (/(["'(\\x60=\\s])\\/Addiba\\//.test(normalized)) {
      throw new Error("Préfixe GitHub Pages /Addiba/ restant dans le bundle natif : " + path.relative(output, target));
    }
  }
}
await normalizeProjectBaseForNative(output);
console.log("ADDIBA : chemins GitHub Pages normalisés pour le bundle natif Capacitor.");

async function prepareHtmlForNative(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await prepareHtmlForNative(target);
      continue;
    }
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".html")) continue;

    let html = await (await import("node:fs/promises")).readFile(target, "utf8");
    if (!html.includes('href="/src/shared/styles/native.css"')) {
      html = html.replace(/<\/head>/i, '  <link rel="stylesheet" href="/src/shared/styles/native.css">\n</head>');
    }
    html = html.replace(/<meta\s+name=["']viewport["']\s+content=["']([^"']*)["']\s*\/?>/i, (match, content) => {
      const viewport = content.includes("viewport-fit=") ? content : content + ", viewport-fit=cover";
      return match.replace(content, viewport);
    });
    const fs = await import("node:fs/promises");
    await fs.writeFile(target, html, "utf8");
  }
}

await prepareHtmlForNative(output);
console.log("ADDIBA : fichiers web copiés et préparés dans ./www pour Capacitor.");

// Rebuild trigger: native Android safe-area layout update.
