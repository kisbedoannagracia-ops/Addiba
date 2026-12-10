#!/usr/bin/env node
/**
 * Garde-fou du script d'audit Supabase : il doit rester une unique requête
 * strictement en lecture seule.
 *
 * Les commentaires, les littéraux (chaînes simples, chaînes dollar-quoted) et
 * les identifiants entre guillemets doubles sont neutralisés avant l'analyse :
 * un mot-clé présent dans un commentaire ou une valeur texte ne doit pas
 * déclencher de faux positif, et un mot-clé réellement exécutable ne doit
 * jamais passer inaperçu.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
// Chemin optionnel en argument : permet de tester le garde-fou sur un fichier
// candidat avant de le committer.
const sqlPath = path.resolve(root, process.argv[2] || "supabase/audits/read-only-security-audit.sql");
if (!fs.existsSync(sqlPath)) {
  console.error("Missing read-only Supabase audit SQL file.");
  process.exit(1);
}

/** Neutralise commentaires, chaînes et identifiants quotés. */
function stripNonCode(source) {
  let out = "";
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    const next = source[i + 1];

    if (char === "-" && next === "-") {
      while (i < source.length && source[i] !== "\n") i++;
      continue;
    }
    if (char === "/" && next === "*") {
      i += 2;
      while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    if (char === "'") {
      i++;
      while (i < source.length) {
        if (source[i] === "'" && source[i + 1] === "'") { i += 2; continue; }
        if (source[i] === "'") { i++; break; }
        i++;
      }
      out += "''"; // chaîne littérale
      continue;
    }
    if (char === '"') {
      i++;
      while (i < source.length) {
        if (source[i] === '"' && source[i + 1] === '"') { i += 2; continue; }
        if (source[i] === '"') { i++; break; }
        i++;
      }
      out += '""'; // identifiant quoté
      continue;
    }
    if (char === "$") {
      const tag = /^\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$/.exec(source.slice(i));
      if (tag) {
        const end = source.indexOf(tag[0], i + tag[0].length);
        if (end !== -1) {
          i = end + tag[0].length;
          out += "$str$"; // chaîne dollar-quoted
          continue;
        }
      }
    }
    out += char;
    i++;
  }
  return out;
}

const source = fs.readFileSync(sqlPath, "utf8");
const code = stripNonCode(source).trim();
const failures = [];

if (!/^(WITH|SELECT)\b/i.test(code)) {
  failures.push("Audit SQL must start with WITH or SELECT.");
}
if (!/;\s*$/.test(code)) {
  failures.push("Audit SQL must end with a semicolon.");
}
if ((code.match(/;/g) || []).length !== 1) {
  failures.push("Audit SQL must contain exactly one statement.");
}

// Mot-clés qui écrivent, changent d'état, prennent un verrou ou manipulent
// des fichiers/processus.
const forbidden = [
  "ALTER", "ANALYZE", "BEGIN", "CALL", "CHECKPOINT", "CLUSTER", "CLOSE",
  "COMMENT", "COMMIT", "COPY", "CREATE", "DEALLOCATE", "DECLARE", "DELETE",
  "DISCARD", "DO", "DROP", "EXECUTE", "FETCH", "GRANT", "IMPORT", "INSERT",
  "LISTEN", "LOCK", "MERGE", "NOTIFY", "PREPARE", "REFRESH", "REINDEX",
  "RELEASE", "RESET", "REVOKE", "ROLLBACK", "SAVEPOINT", "SET", "TRUNCATE",
  "UNLISTEN", "UPDATE", "VACUUM"
];
for (const keyword of forbidden) {
  if (new RegExp("\\b" + keyword + "\\b", "i").test(code)) {
    failures.push("Forbidden mutating/command keyword: " + keyword);
  }
}

// Un SELECT peut quand même écrire dans une séquence, lire un fichier,
// appeler un processus ou verrouiller des lignes.
const unsafeFunctions = [
  "dblink", "dblink_exec", "lo_create", "lo_export", "lo_import", "lo_unlink",
  "nextval", "pg_advisory_lock", "pg_advisory_lock_shared", "pg_advisory_unlock",
  "pg_advisory_unlock_all", "pg_cancel_backend", "pg_create_restore_point",
  "pg_logical_slot_get_changes", "pg_notify", "pg_promote", "pg_read_binary_file",
  "pg_read_file", "pg_reload_conf", "pg_rotate_logfile", "pg_sleep",
  "pg_switch_wal", "pg_terminate_backend", "pg_try_advisory_lock",
  "pg_try_advisory_lock_shared", "set_config", "setval"
];
for (const fn of unsafeFunctions) {
  if (new RegExp("\\b" + fn + "\\s*\\(", "i").test(code)) {
    failures.push("Unexpected side-effect/privileged function: " + fn);
  }
}

if (/\bINTO\b/i.test(code)) {
  failures.push("Forbidden SELECT INTO (creates a table or variable).");
}
if (/\bFOR\s+(?:NO\s+KEY\s+)?(?:UPDATE|SHARE)\b/i.test(code)) {
  failures.push("Forbidden locking clause (FOR UPDATE / FOR SHARE).");
}

if (failures.length) {
  for (const failure of failures) console.error("FAIL  " + failure);
  process.exitCode = 1;
} else {
  console.log("Supabase audit SQL guard: one read-only catalog query; no mutation statements detected.");
}
