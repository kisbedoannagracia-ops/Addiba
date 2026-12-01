import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "www");
const excluded = new Set([
  ".git", ".github", ".vscode", "node_modules", "www", "android", "ios",
  "scripts", "package.json", "package-lock.json", "capacitor.config.ts",
  "capacitor.config.json", "README.md", "MOBILE-APP.md"
]);

async function copyWebFiles(source, destination, isRoot = false) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    if (isRoot && excluded.has(entry.name)) continue;
    if (entry.name === ".DS_Store" || entry.name === "Thumbs.db") continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) await copyWebFiles(from, to, false);
    else if (entry.isFile()) await cp(from, to);
  }
}

await rm(output, { recursive: true, force: true });
await copyWebFiles(root, output, true);

async function prepareHtml(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await prepareHtml(target);
      continue;
    }
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".html")) continue;
    let html = await readFile(target, "utf8");
    if (!html.includes('href="./src/pwa/addiba-native.css"') &&
        !html.includes('href="src/pwa/addiba-native.css"')) {
      html = html.replace(/<\/head>/i,
        '  <link rel="stylesheet" href="./src/pwa/addiba-native.css">\\n</head>');
    }
    html = html.replace(/<meta\\s+name=["']viewport["']\\s+content=["']([^"']*)["']\\s*\\/?>/i,
      (match, content) => match.replace(content,
        content.includes("viewport-fit=") ? content : content + ", viewport-fit=cover"));
    await writeFile(target, html, "utf8");
  }
}

await prepareHtml(output);
console.log("ADDIBA : fichiers web préparés dans ./www pour Capacitor.");
