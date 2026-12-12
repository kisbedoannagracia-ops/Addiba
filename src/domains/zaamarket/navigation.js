(() => {
  "use strict";
  const LINKS = [
    ["Accueil", "/Addiba/pages/zaamarket/index.html"],
    ["À propos", "/Addiba/pages/zaamarket/apropos.html"],
    ["Catégories", "/Addiba/pages/zaamarket/categories.html"],
    ["Notre approche", "/Addiba/pages/zaamarket/approche.html"],
    ["Services", "/Addiba/pages/zaamarket/services.html"],
    ["Vendeurs", "/Addiba/pages/zaamarket/vendeurs.html"],
    ["Mon panier", "/Addiba/pages/zaamarket/panier.html"],
    ["Espace vendeur", "/Addiba/pages/zaamarket/espace-vendeur.html"],
    ["Inscrire mon entreprise", "/Addiba/pages/auth/inscription.html"],
    ["Groupe ADDIBA", "/Addiba/index.html"]
  ];

  function init() {
    if (document.body?.dataset.brand !== "zaamarket") return;
    document.body.classList.add("zaamarket-page");

    const header = document.querySelector("body > header, body > .site-header");
    if (!header) return;
    header.classList.add("site-header", "zaamarket-site-header");
    if (header.dataset.zaamarketShell === "ready") return;
    header.dataset.zaamarketShell = "ready";

    const inner = document.createElement("div");
    inner.className = "zaamarket-header-inner";

    const logo = document.createElement("a");
    logo.className = "logo";
    logo.href = "/Addiba/pages/zaamarket/index.html";
    logo.setAttribute("aria-label", "ZAAMARKET, accueil");
    logo.append(document.createTextNode("ZAA"));
    const accent = document.createElement("span");
    accent.textContent = "MARKET";
    logo.append(accent);

    const toggle = document.createElement("button");
    toggle.className = "market-menu-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-controls", "zaamarket-main-navigation");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");
    for (let i = 0; i < 3; i++) toggle.append(document.createElement("span"));

    const nav = document.createElement("nav");
    nav.className = "main-nav";
    nav.id = "zaamarket-main-navigation";
    nav.setAttribute("aria-label", "Navigation ZAAMARKET");

    const internal = document.body?.dataset.zaamarketInternal === "true";
    const pageLinks = internal
      ? [...LINKS, ["Catalogue", "/Addiba/pages/zaamarket/gestion.html"], ["Commandes", "/Addiba/pages/zaamarket/commandes.html"], ["Retour espace fondateur", "/Addiba/pages/app/espace-fondateur.html"]]
      : LINKS;

    for (const [label, href] of pageLinks) {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = label;
      if (new URL(href, location.href).pathname === location.pathname) a.setAttribute("aria-current", "page");
      nav.append(a);
    }

    inner.append(logo, toggle, nav);
    header.replaceChildren(inner);

    const setOpen = open => {
      header.classList.toggle("menu-open", open);
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      document.body.style.overflow = "";
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", event => { if (event.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
    });
    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width:1051px)").matches) setOpen(false);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
