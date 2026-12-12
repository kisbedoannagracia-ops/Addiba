#!/usr/bin/env node
/**
 * Contrôles ciblés ADDIBA FINANCE.
 * Ces vérifications sont statiques et ne contactent aucun service distant.
 */
import fs from "node:fs";

const failures = [];
let checks = 0;
const check = (condition, message) => { checks++; if (!condition) failures.push(message); };
// Un fichier manquant doit produire un échec lisible, pas une trace de pile.
const read = (file) => {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    failures.push("Fichier introuvable ou illisible : " + file);
    return "";
  }
};

const wallet = read("pages/finance/wallet.html") + "\n" + read("src/domains/finance/scripts/wallet.js");
check(wallet.includes('.from("finance_ledger_entries")'), "WALLET doit lire le registre comptable.");
check(wallet.includes("await choose(accounts[0],entries||[])"), "WALLET doit transmettre les écritures chargées au premier compte.");
check(!/\bbalances\b/.test(wallet), "WALLET contient une référence résiduelle à la variable inexistante balances.");

const client = read("src/domains/finance/client.js");
const config = read("src/core/supabase-config.js");
check(client.includes("/src/core/supabase-config.js"), "Le client Finance doit utiliser la configuration Supabase du dépôt.");
const clientSource = (client + "\n" + config).replace(/\/\/.*$/gm, "");
check(!/service[_-]?role|sb_secret_/i.test(clientSource), "Une clé privilégiée ne doit jamais être présente dans le client public.");
check(/SUPABASE_URL\s*=\s*"https:\/\/[a-z0-9-]+\.supabase\.co"/i.test(config), "L'URL Supabase publique doit être configurée.");

const workspace = read("src/domains/finance/workspace.js");
const assistant = read("src/domains/finance/assistant.js");
const assistantPage = read("pages/finance/assistant.html");
check(workspace.includes('from "./client.js"') || workspace.includes('from "/src/domains/finance/client.js"') || workspace.includes('from "/Addiba/src/domains/finance/client.js"'), "Les espaces de travail doivent utiliser le client Finance.");
check(workspace.includes('entry_status","posted"'), "Les rapports doivent filtrer les écritures comptabilisées.");
check(!/\.insert\(|\.update\(|\.delete\(|rpc\(/.test(workspace), "Les espaces de préparation ne doivent pas exécuter d'opération serveur non autorisée.");
check(assistant.includes('finance_ledger_entries') && assistant.includes('entry_status","posted"'), "L'assistant doit analyser uniquement le registre comptabilisé.");
check(assistantPage.includes("aucune donnée financière n'est envoyée à un service d'IA tiers"), "La page IA doit informer clairement sur le traitement des données.");
check(!/sk-[A-Za-z0-9]{20,}|service_role|sb_secret_/i.test(assistant + assistantPage), "Aucun secret IA ou Supabase ne doit être exposé.");
for (const file of ["pages/finance/transferts.html","pages/finance/beneficiaires.html","pages/finance/factures.html","pages/finance/budgets.html","pages/finance/depenses.html","pages/finance/rapports.html"]) {
  const page = read(file);
  check((page.includes('src="/src/domains/finance/workspace.js"') || page.includes('src="/Addiba/src/domains/finance/workspace.js"')), file + " doit charger son espace interactif.");
  check(!page.includes("Fonction prévue — non activée"), file + " ne doit pas répéter les anciens badges de fonction prévue.");
}
const worker = read("pages/finance/service-worker.js");
for (const asset of ["/pages/finance/wallet.html", "/pages/finance/pay.html", "/pages/finance/cards.html", "/src/domains/finance/modules.js", "/src/domains/finance/client.js", "/src/domains/finance/workspace.js", "/src/domains/finance/assistant.js", "/pages/finance/assistant.html"]) {
  check((worker.includes('"' + asset + '"') || worker.includes('"/Addiba' + asset + '"')), "Ressource absente du cache PWA Finance : " + asset);
}

for (const [file, moduleName] of [["pages/finance/pay.html", "pay"], ["pages/finance/cards.html", "cards"], ["pages/finance/business.html", "business"]]) {
  const page = read(file);
  check(page.includes('data-module="' + moduleName + '"'), file + " doit déclarer son module.");
  check((page.includes('src="/src/domains/finance/modules.js"') || page.includes('src="/Addiba/src/domains/finance/modules.js"')), file + " doit charger le contrôleur des modules.");
}

const rules = read("src/domains/finance/data/account-rules.js");
for (const role of ['"owner"', '"admin"', '"operator"', '"viewer"']) {
  check(rules.includes("code: " + role), "Rôle métier manquant : " + role);
}
for (const flag of ["realTransactionsEnabled", "moneyTransferEnabled", "cardIssuingEnabled", "paymentAcceptanceEnabled"]) {
  check(new RegExp(flag + ":\\s*false").test(rules), "Le garde-fou doit laisser " + flag + " désactivé.");
}

console.log("ADDIBA FINANCE audit : contrôles du portefeuille, du client public, du cache PWA, des modules et des garde-fous.");
console.log("Contrôles exécutés : " + checks + " | Échecs : " + failures.length);
for (const failure of failures) console.error("FAIL " + failure);
if (failures.length) process.exitCode = 1;
