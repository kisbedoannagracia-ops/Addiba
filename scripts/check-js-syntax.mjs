#!/usr/bin/env node
/**
 * Vérifie la syntaxe de tous les fichiers JavaScript du dépôt.
 * Lecture seule : aucun fichier ni service distant n'est modifié.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const files = [];
const ignored = new Set([".git", "node_modules", "dist", "build"]);
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && /\.m?js$/i.test(entry.name)) files.push(full);
  }
}
walk(root);
let failures = 0;
for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) {
    failures++;
    console.error("FAIL " + path.relative(root, file));
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.stdout) process.stderr.write(result.stdout);
  }
}
console.log(`ADDIBA JavaScript syntax: ${files.length} files checked; ${failures} failure(s).`);
if (failures) process.exitCode = 1;
