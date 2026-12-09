import { cp, mkdir, readdir, rm } from "node:fs/promises";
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
