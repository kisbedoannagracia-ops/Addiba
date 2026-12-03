(() => {
  const header = document.querySelector("header.top");
  if (!header || header.querySelector("nav")) return;

  const links = [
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
    link.href = "./" + file;
    link.textContent = label;
    if (file === current) {
      link.setAttribute("aria-current", "page");
      link.setAttribute("aria-label", label + " — page actuelle");
    }
    nav.append(link);
  }
  header.append(nav);
})();
(()=> {
 const current=location.pathname.split("/").pop()||"index.html";
 if(current==="assistant.html"||document.getElementById("addiba-ai-shortcut")) return;
 const pageTitle=(document.querySelector("main h1, h1")?.textContent||document.title||current).trim();
 const link=document.createElement("a");
 link.id="addiba-ai-shortcut";
 link.href="./assistant.html?from="+encodeURIComponent(current)+"&page="+encodeURIComponent(pageTitle);
 link.textContent="✦ Aide IA";
 link.setAttribute("aria-label","Ouvrir ADDIBA IA avec le contexte de cette page");
 link.style.cssText="position:fixed;right:16px;bottom:18px;z-index:9999;display:flex;align-items:center;gap:8px;padding:12px 17px;border-radius:999px;background:#20bd83;color:#08213a;font:800 14px Arial,sans-serif;text-decoration:none;box-shadow:0 8px 24px rgba(16,31,60,.22)";
 document.body.append(link);
})();
