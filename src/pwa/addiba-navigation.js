(() => {
  "use strict";

  // Navigation d'origine de l'accueil ADDIBA : conserver les dix liens et leurs destinations.
  const GLOBAL = [
    ["Accueil", "#accueil"], ["À propos", "a-propos.html"],
    ["Nos marques", "#marques"], ["Tous les domaines", "domaines.html"],
    ["Notre mission", "mission.html"], ["Projets", "projets.html"],
    ["Espace fondateur", "#fondateur"], ["Espace entreprise", "connexion.html"],
    ["Contact", "contact.html"], ["Inscrire mon entreprise", "inscription.html"]
  ];

  const BRAND = {
    ZAAMARKET: [
      ["Accueil", "zaamarket.html"], ["À propos", "zaamarket-apropos.html"],
      ["Notre approche", "zaamarket-approche.html"], ["Catégories", "zaamarket-categories.html"],
      ["Services", "zaamarket-services.html"], ["Vendeurs", "zaamarket-vendeurs.html"],
      ["Mon panier", "zaamarket-panier.html"], ["Groupe ADDIBA", "index.html"]
    ],
    ALTEVA: [
      ["Accueil", "alteva.html"], ["À propos", "alteva-apropos.html"],
      ["Domaines", "alteva-domaines.html"], ["Vision & engagement", "alteva-vision.html"],
      ["Faire une demande", "alteva-demande.html"], ["Studio ALTEVA", "alteva-outils.html"],
      ["Studio Web", "alteva-studio-web.html"], ["Atelier mobile", "alteva-atelier-mobile.html"],
      ["Laboratoire IA", "alteva-laboratoire-ia.html"], ["Cybersécurité", "alteva-audit-cybersecurite.html"],
      ["Atelier processus", "alteva-atelier-processus.html"], ["Carnet de recherche", "alteva-carnet-recherche.html"],
      ["Espace client", "alteva-espace-client.html"], ["Groupe ADDIBA", "index.html"]
    ],
    TURINEX: [
      ["Accueil", "turinex.html"], ["À propos", "turinex-apropos.html"],
      ["Activités", "turinex-activites.html"], ["Engagements", "turinex-engagement.html"],
      ["Solutions", "turinex-solutions.html"], ["Parcours & demandes", "turinex-parcours.html"],
      ["Opérations", "turinex-operations.html"], ["Espace client", "turinex-espace-client.html"],
      ["Groupe ADDIBA", "index.html"]
    ]
  };

  const PRIVATE = new Set([
    "dashboard.html", "espace-fondateur.html", "espace-entreprise.html", "espace-partenaires.html",
    "messages.html", "marques.html", "zaamarket-gestion.html", "zaamarket-commandes.html",
    "zaamarket-espace-vendeur.html", "alteva-gestion.html", "alteva-espace-client.html",
    "alteva-espace-travail.html", "turinex-gestion.html", "turinex-espace-client.html",
    "attente-validation.html", "demande-attente.html"
  ]);

  const page = decodeURIComponent(location.pathname.split("/").pop() || "index.html");
  const brand = page.startsWith("zaamarket-") || page === "zaamarket.html" ? "ZAAMARKET"
    : page.startsWith("alteva-") || page === "alteva.html" ? "ALTEVA"
    : page.startsWith("turinex-") || page === "turinex.html" ? "TURINEX" : null;

  function loadStyle(path) {
    const versions = {
      "addiba-navigation.css": "20261202-home-menu-fit-2",
      "addiba-mobile.css": "20261201-install-size-fix-4",
      "addiba-brand-polish.css": "20261201-menu-translucent-green-4",
      "zaamarket-addiba-theme.css": "20261201-nav-1"
    };
    const versionedHref = "./src/pwa/" + path + (versions[path] ? "?v=" + versions[path] : "");
    const existing = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .find(link => link.getAttribute("href")?.includes(path));
    if (existing) {
      if (versions[path] && !existing.getAttribute("href")?.includes("v=" + versions[path])) {
        existing.setAttribute("href", versionedHref);
      }
      // La feuille de finition est replacée en dernier pour que le survol demandé
      // prime sur les anciens styles propres à chaque marque.
      if (path === "addiba-brand-polish.css" || path === "addiba-navigation.css") document.head.append(existing);
      return;
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = versionedHref;
    document.head.append(link);
  }

  function init() {
    // Les espaces privés gardent leurs menus et leurs contrôles propres.
    if (PRIVATE.has(page)) return;

    document.body.classList.toggle("addiba-brand-group", brand === null);
    document.body.classList.toggle("addiba-brand-zaamarket", brand === "ZAAMARKET");
    // Conserver la classe attendue par le bouton flottant et les styles propres à ZAAMARKET.
    document.body.classList.toggle("zaamarket-page", brand === "ZAAMARKET");
    document.body.classList.toggle("addiba-brand-alteva", brand === "ALTEVA");
    document.body.classList.toggle("addiba-brand-turinex", brand === "TURINEX");
    // Charger les mêmes couches de présentation et d'adaptation mobile que les autres marques.
    // Le CSS commun conserve explicitement Installer ADDIBA fixé en bas à droite.
    loadStyle("addiba-navigation.css");
    loadStyle("addiba-mobile.css");
    loadStyle("addiba-brand-polish.css");
    // La feuille de navigation doit être la dernière afin de neutraliser les anciens styles de l’accueil.
    loadStyle("addiba-navigation.css");

    const header = document.querySelector("body > header, body > .site-header");
    if (!header) return;

    header.classList.add("addiba-global-header");
    let container = header.querySelector(":scope > .wrap.nav, :scope > .nav, :scope > .container, :scope > .header-inner, :scope > .bar, :scope > .addiba-header-inner");
    if (!container) {
      container = document.createElement("div");
      container.className = "addiba-header-inner";
      while (header.firstChild) container.append(header.firstChild);
      header.append(container);
    } else {
      container.classList.add("addiba-header-inner");
    }

    let logo = container.querySelector(":scope > .logo, :scope > .addiba-global-logo, :scope > a[aria-label*='accueil']");
    if (!logo) {
      logo = document.createElement("a");
      logo.className = "logo";
      logo.href = brand === "ZAAMARKET" ? "zaamarket.html"
        : brand === "ALTEVA" ? "alteva.html"
        : brand === "TURINEX" ? "turinex.html" : "index.html";
      logo.innerHTML = brand === "ZAAMARKET" ? 'ZAA<span>MARKET</span>'
        : brand === "ALTEVA" ? 'ALT<span>EVA</span>'
        : brand === "TURINEX" ? 'TURIN<span>EX</span>' : 'ADDI<span>BA</span>';
      container.insertBefore(logo, container.firstChild);
    }

    // Sur toutes les pages ZAAMARKET, imposer le logo de la marque,
    // même si un ancien en-tête contient encore le logo générique ADDIBA.
    if (brand === "ZAAMARKET") {
      logo.href = "./zaamarket.html";
      logo.innerHTML = 'ZAA<span>MARKET</span>';
      logo.setAttribute("aria-label", "ZAAMARKET, accueil");
    }

    let nav = container.querySelector(":scope > nav, nav.addiba-global-nav, .main-nav, #mainNav");
    if (!nav) {
      nav = document.createElement("nav");
      container.append(nav);
    }

    // Toutes les pages publiques partagent une navigation cohérente et des liens vérifiés.
    const links = brand ? BRAND[brand] : GLOBAL;
    // Sur l'accueil ADDIBA, conserver exactement les liens déjà présents dans index.html.
    // Les pages de marque continuent d'utiliser leur navigation dédiée.
    if (brand !== null) {
      nav.replaceChildren(...links.map(([label, href]) => {
        const link = document.createElement("a");
        link.href = href;
        link.textContent = label;
        return link;
      }));
    }
    nav.querySelectorAll("a[href]").forEach(link => {
      const target = new URL(link.getAttribute("href"), location.href);
      const samePath = target.pathname.replace(/\/$/, "") === location.pathname.replace(/\/$/, "");
      const samePage = samePath && (
        !target.hash ||
        (location.hash ? target.hash === location.hash : target.hash === "#accueil")
      );
      if (samePage) {
        link.classList.add("is-current");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("is-current");
        link.removeAttribute("aria-current");
      }
    });
    nav.classList.add("addiba-global-nav");
    nav.setAttribute("aria-label", brand ? "Navigation " + brand : "Navigation ADDIBA");
    nav.setAttribute("aria-hidden", String(window.innerWidth <= 1100));
    if (!nav.id) nav.id = "addiba-global-menu";

    let toggle = container.querySelector(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle")
      || header.querySelector(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle");
    if (!toggle) {
      toggle = document.createElement("button");
      container.insertBefore(toggle, nav);
    } else if (toggle.parentElement !== container) {
      container.insertBefore(toggle, nav);
    }

    // Un seul contrôle de menu doit exister dans cet en-tête.
    header.querySelectorAll(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle").forEach(candidate => {
      if (candidate !== toggle) candidate.remove();
    });

    toggle.classList.add("addiba-global-toggle");
    toggle.type = "button";
    toggle.innerHTML = '<span></span><span></span><span></span>';
    toggle.setAttribute("aria-controls", nav.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");

    const close = (restoreFocus = false) => {
      nav.classList.remove("is-open", "open");
      header.classList.remove("menu-open");
      document.body.classList.remove("addiba-menu-open");
      nav.setAttribute("aria-hidden", String(window.innerWidth <= 1100));
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Ouvrir le menu");
      if (window.innerWidth <= 1100) {
        nav.style.setProperty("display", "none", "important");
      } else {
        nav.style.removeProperty("display");
      }
      if (restoreFocus) toggle.focus();
    };

    if (!toggle.dataset.addibaBound) {
      toggle.dataset.addibaBound = "1";

      toggle.addEventListener("click", event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        const opening = toggle.getAttribute("aria-expanded") !== "true";
        if (opening) {
          nav.classList.add("is-open", "open");
          header.classList.add("menu-open");
          document.body.classList.add("addiba-menu-open");
          nav.style.setProperty("display", "flex", "important");
          nav.style.setProperty("visibility", "visible", "important");
          nav.style.setProperty("opacity", "1", "important");
          nav.style.setProperty("pointer-events", "auto", "important");
          if (brand === null) {
            nav.style.setProperty("max-height", "calc(100dvh - 105px)", "important");
            nav.style.setProperty("overflow-y", "auto", "important");
            nav.style.setProperty("overscroll-behavior", "contain", "important");
            nav.style.setProperty("-webkit-overflow-scrolling", "touch", "important");
          }
          toggle.setAttribute("aria-expanded", "true");
          nav.setAttribute("aria-hidden", "false");
          toggle.setAttribute("aria-label", "Fermer le menu");
        } else {
          close();
        }
      }, true);

      nav.addEventListener("click", event => {
        if (event.target.closest("a")) close();
      });

      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") close(true);
      });

      document.addEventListener("click", event => {
        if (toggle.getAttribute("aria-expanded") === "true" &&
            !toggle.contains(event.target) && !nav.contains(event.target)) close();
      });

      window.addEventListener("resize", () => {
        if (window.matchMedia("(min-width: 1101px)").matches) close();
        else if (toggle.getAttribute("aria-expanded") === "true") {
          nav.style.setProperty("display", "flex", "important");
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();