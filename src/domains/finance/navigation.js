(() => {
  const header = document.querySelector("header.top");
  if (!header || header.querySelector("nav")) return;

  const links = [
    ["Retour à ADDIBA", "/Addiba/index.html"],
    ["Accueil", "index.html"],
    ["Créer un compte", "inscription.html"],
    ["Connexion", "connexion.html"],
    ["Mon espace", "espace.html"],
    ["WALLET", "wallet.html"],
    ["PAY", "pay.html"],
    ["CARDS", "cards.html"],
    ["BUSINESS", "business.html"],
    ["Assistant IA", "assistant.html"],
    ["Transferts", "transferts.html"],
    ["Bénéficiaires", "beneficiaires.html"],
    ["Factures", "factures.html"],
    ["Budgets", "budgets.html"],
    ["Dépenses", "depenses.html"],
    ["Rapports", "rapports.html"],
    ["Organisations", "organisations.html"],
    ["Offres", "offres.html"],
    ["Pays et zones", "zones.html"],
    ["Profil", "profil.html"],
    ["Sécurité", "securite.html"],
    ["Aide", "aide.html"]
  ];

  const current = location.pathname.split("/").pop() || "index.html";
  if (current === "administration.html") {
    links.splice(11, 0, ["Administration", "administration.html"]);
  }
  if (current === "mot-de-passe.html") {
    links.splice(3, 0, ["Récupération", "mot-de-passe.html"]);
  }

  const nav = document.createElement("nav");
  nav.className = "finance-nav";
  nav.setAttribute("aria-label", "Navigation ADDIBA FINANCE");

  for (const [label, file] of links) {
    const link = document.createElement("a");
    link.href = file.startsWith("/") ? file : "/Addiba/pages/finance/" + file;
    link.textContent = label;
    if (file === current) {
      link.setAttribute("aria-current", "page");
      link.setAttribute("aria-label", label + " — page actuelle");
    }
    nav.append(link);
  }
  header.append(nav);
})();
