#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const sqlPath = path.join(root, "supabase/audits/read-only-security-audit.sql");
if (!fs.existsSync(sqlPath)) {
  console.error("Missing read-only Supabase audit SQL file.");
  process.exit(1);
}

const source = fs.readFileSync(sqlPath, "utf8");
const withoutComments = source
  .replace(/--[^\r\n]*/g, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .trim();

// Ignore SQL string literal contents when scanning statement keywords and semicolons.
const code = withoutComments.replace(/'(?:''|[^'])*'/g, "''");
const failures = [];
if (!/^(WITH|SELECT)\b/i.test(code)) {
  failures.push("Audit SQL must start with WITH or SELECT.");
}
if (!/;\s*$/.test(code)) {
  failures.push("Audit SQL must end with a semicolon.");
}
const semicolons = (code.match(/;/g) || []).length;
if (semicolons !== 1) {
  failures.push("Audit SQL must contain exactly one statement.");
}

const forbidden = [
  "ALTER", "CREATE", "DELETE", "DROP", "GRANT", "INSERT",
  "MERGE", "REVOKE", "TRUNCATE", "UPDATE", "VACUUM",
  "CALL", "DO", "EXECUTE"
];
for (const keyword of forbidden) {
  if (new RegExp("\\b" + keyword + "\\b", "i").test(code)) {
    failures.push("Forbidden mutating/command keyword: " + keyword);
  }
}

const unsafeFunctions = [
  "pg_read_file", "pg_read_binary_file", "pg_ls_dir", "lo_import",
  "lo_export", "dblink", "pg_sleep", "set_config", "nextval", "setval"
];
for (const fn of unsafeFunctions) {
  if (new RegExp("\\b" + fn + "\\s*\\(", "i").test(code)) {
    failures.push("Unexpected side-effect/privileged function: " + fn);
  }
}

if (failures.length) {
  for (const failure of failures) console.error("FAIL  " + failure);
  process.exitCode = 1;
} else {
  console.log("Supabase audit SQL guard: one read-only catalog query; no mutation statements detected.");
}
