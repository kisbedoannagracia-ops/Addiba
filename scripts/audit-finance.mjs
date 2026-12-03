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

const workspace = read("finance/workspace.js");
const assistant = read("finance/assistant.js");
const assistantPage = read("finance/assistant.html");
check(workspace.includes('from "./finance-client.js"'), "Les espaces de travail doivent utiliser le client Finance.");
check(workspace.includes('entry_status","posted"'), "Les rapports doivent filtrer les écritures comptabilisées.");
check(!/\.insert\(|\.update\(|\.delete\(|rpc\(/.test(workspace), "Les espaces de préparation ne doivent pas exécuter d'opération serveur non autorisée.");
check(assistant.includes('finance_ledger_entries') && assistant.includes('entry_status","posted"'), "L'assistant doit analyser uniquement le registre comptabilisé.");
check(assistantPage.includes("Aucune donnée financière n'est envoyée à un service d'IA tiers"), "La page IA doit informer clairement sur le traitement des données.");
check(!/sk-[A-Za-z0-9]{20,}|service_role|sb_secret_/i.test(assistant + assistantPage), "Aucun secret IA ou Supabase ne doit être exposé.");
for (const file of ["finance/transferts.html","finance/beneficiaires.html","finance/factures.html","finance/budgets.html","finance/depenses.html","finance/rapports.html"]) {
  const page = read(file);
  check(page.includes('src="./workspace.js"'), file + " doit charger son espace interactif.");
  check(!page.includes("Fonction prévue — non activée"), file + " ne doit pas répéter les anciens badges de fonction prévue.");
}
const worker = read("finance/service-worker.js");
for (const asset of ["./wallet.html", "./pay.html", "./cards.html", "./modules.js", "./finance-client.js", "./workspace.js", "./assistant.js", "./assistant.html"]) {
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
