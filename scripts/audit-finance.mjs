#!/usr/bin/env node
/**
 * Contrôles ciblés ADDIBA FINANCE.
 * Ces vérifications sont statiques et ne contactent aucun service distant.
 */
import fs from "node:fs";

const read = (file) => fs.readFileSync(file, "utf8");
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };

const wallet = read("finance/wallet.html");
check(wallet.includes('.from("finance_ledger_entries")'), "WALLET doit lire le registre comptable.");
check(wallet.includes("await choose(accounts[0],entries||[])"), "WALLET doit transmettre les écritures chargées au premier compte.");
check(!/\bbalances\b/.test(wallet), "WALLET contient une référence résiduelle à la variable inexistante balances.");

const client = read("finance/finance-client.js");
const config = read("src/lib/supabase-config.js");
check(client.includes("../src/lib/supabase-config.js"), "Le client Finance doit utiliser la configuration Supabase du dépôt.");
const clientSource = (client + "\n" + config).replace(/\/\/.*$/gm, "");
check(!/service[_-]?role|sb_secret_/i.test(clientSource), "Une clé privilégiée ne doit jamais être présente dans le client public.");
check(/SUPABASE_URL\s*=\s*"https:\/\/[a-z0-9-]+\.supabase\.co"/i.test(config), "L'URL Supabase publique doit être configurée.");

const worker = read("finance/service-worker.js");
for (const asset of ["./wallet.html", "./pay.html", "./cards.html", "./modules.js", "./finance-client.js"]) {
  check(worker.includes('"' + asset + '"'), "Ressource absente du cache PWA Finance : " + asset);
}

for (const [file, moduleName] of [["finance/pay.html", "pay"], ["finance/cards.html", "cards"], ["finance/business.html", "business"]]) {
  const page = read(file);
  check(page.includes('data-module="' + moduleName + '"'), file + " doit déclarer son module.");
  check(page.includes('src="./modules.js"'), file + " doit charger le contrôleur des modules.");
}

const rules = read("finance/data/account-rules.js");
for (const role of ['"owner"', '"admin"', '"operator"', '"viewer"']) {
  check(rules.includes("code: " + role), "Rôle métier manquant : " + role);
}
for (const flag of ["realTransactionsEnabled", "moneyTransferEnabled", "cardIssuingEnabled", "paymentAcceptanceEnabled"]) {
  check(new RegExp(flag + ":\\s*false").test(rules), "Le garde-fou doit laisser " + flag + " désactivé.");
}

console.log("ADDIBA FINANCE audit : contrôles du portefeuille, du client public, du cache PWA, des modules et des garde-fous.");
console.log("Échecs : " + failures.length);
for (const failure of failures) console.error("FAIL " + failure);
if (failures.length) process.exitCode = 1;
