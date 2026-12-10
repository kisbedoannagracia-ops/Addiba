#!/usr/bin/env node
/**
 * Vérifie la syntaxe de tous les fichiers JavaScript du dépôt.
 * Lecture seule : aucun fichier ni service distant n'est modifié.
 *
 * Les dossiers de sortie de build sont ignorés : `www/` (généré par
 * `npm run build:mobile`) contient une copie de tous les scripts et
 * doublerait inutilement le contrôle.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const IGNORED_DIRS = new Set([
  ".git", "node_modules", ".github", ".netlify", ".capacitor",
  "www", "android", "ios", "dist", "build", "coverage"
]);
const IGNORED_PATHS = new Set(["supabase/.temp"]);

const toPosix = (value) => value.split(path.sep).join("/");
const isIgnored = (relativePath) => {
  const posix = toPosix(relativePath);
  return [...IGNORED_PATHS].some((item) => posix === item || posix.startsWith(item + "/"));
};

const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (isIgnored(path.relative(root, full))) continue;
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && /\.m?js$/i.test(entry.name)) files.push(full);
  }
}
walk(root);

let failures = 0;
const notes = [];
for (const file of files) {
  if (fs.statSync(file).size === 0) {
    failures++;
    notes.push("FAIL " + path.relative(root, file) + " (fichier JavaScript vide)");
    continue;
  }
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) {
    failures++;
    notes.push("FAIL " + path.relative(root, file));
    if (result.stderr) notes.push(result.stderr.trim());
    if (result.stdout) notes.push(result.stdout.trim());
  }
}
for (const note of notes) console.error(note);
console.log(`ADDIBA JavaScript syntax: ${files.length} files checked; ${failures} failure(s).`);
if (failures) process.exitCode = 1;
