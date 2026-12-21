(() => {
  "use strict";

  const SITE_BASE = new URL("../../../", document.currentScript?.src || location.href).pathname;
  const sitePath = (path) => SITE_BASE + String(path).replace(/^\/+/, "").replace(/^Addiba\//, "");

  // Navigation par domaine. Les pages déclarent leur domaine via data-brand.
  const GLOBAL = [
    ["Accueil", "/Addiba/index.html#accueil"], ["À propos", "/Addiba/pages/group/a-propos.html"],
    ["Nos marques", "/Addiba/index.html#marques"],
    ["Tous les domaines", "/Addiba/pages/group/domaines.html"],
    ["ADDIBA FINANCE", "https://kisbedoannagracia-ops.github.io/ADDIBA-FINANCE/"],
    ["Assistant IA", "/Addiba/pages/app/assistant-ia.html"],
    ["Notre mission", "/Addiba/pages/group/mission.html"], ["Projets", "/Addiba/pages/group/projets.html"],
    ["Espace fondateur", "/Addiba/pages/app/espace-fondateur.html"], ["Espace entreprise", "/Addiba/pages/auth/connexion.html"], ["Profil", "/Addiba/pages/app/espace-personnel.html"],
    ["Contact", "/Addiba/pages/group/contact.html"], ["Inscrire mon entreprise", "/Addiba/pages/auth/inscription.html"]
  ];

  const BRAND = {
    ZAAMARKET: [
      ["Accueil", "/Addiba/pages/zaamarket/index.html"], ["À propos", "/Addiba/pages/zaamarket/apropos.html"],
      ["Notre approche", "/Addiba/pages/zaamarket/approche.html"], ["Catégories", "/Addiba/pages/zaamarket/categories.html"],
      ["Services", "/Addiba/pages/zaamarket/services.html"], ["Vendeurs", "/Addiba/pages/zaamarket/vendeurs.html"],
      ["Mon panier", "/Addiba/pages/zaamarket/panier.html"], ["Groupe ADDIBA", "/Addiba/index.html"]
    ],
    ALTEVA: [
      ["Accueil", "/Addiba/pages/alteva/index.html"], ["À propos", "/Addiba/pages/alteva/apropos.html"],
      ["Domaines", "/Addiba/pages/alteva/domaines.html"], ["Vision & engagement", "/Addiba/pages/alteva/vision.html"],
      ["Faire une demande", "/Addiba/pages/alteva/demande.html"], ["Studio ALTEVA", "/Addiba/pages/alteva/outils.html"],
      ["Studio Web", "/Addiba/pages/alteva/studio-web.html"], ["Atelier mobile", "/Addiba/pages/alteva/atelier-mobile.html"],
      ["Laboratoire IA", "/Addiba/pages/alteva/laboratoire-ia.html"], ["Cybersécurité", "/Addiba/pages/alteva/audit-cybersecurite.html"],
      ["Atelier processus", "/Addiba/pages/alteva/atelier-processus.html"], ["Carnet de recherche", "/Addiba/pages/alteva/carnet-recherche.html"],
      ["Espace client", "/Addiba/pages/alteva/espace-client.html"], ["Groupe ADDIBA", "/Addiba/index.html"]
    ],
    TURINEX: [
      ["Accueil", "/Addiba/pages/turinex/index.html"], ["À propos", "/Addiba/pages/turinex/apropos.html"],
      ["Activités", "/Addiba/pages/turinex/activites.html"], ["Engagements", "/Addiba/pages/turinex/engagement.html"],
      ["Solutions", "/Addiba/pages/turinex/solutions.html"], ["Parcours & demandes", "/Addiba/pages/turinex/parcours.html"],
      ["Opérations", "/Addiba/pages/turinex/operations.html"], ["Espace client", "/Addiba/pages/turinex/espace-client.html"],
      ["Groupe ADDIBA", "/Addiba/index.html"]
    ]
  };

  const STYLES = {
    "navigation.css": "/Addiba/src/shared/styles/navigation.css",
    "mobile.css": "/Addiba/src/shared/styles/mobile.css",
    "brand-polish.css": "/Addiba/src/shared/styles/brand-polish.css"
  };

  const brandFromBody = () => {
    const value = (document.body?.dataset.brand || "").toLowerCase();
    return value === "zaamarket" ? "ZAAMARKET" : value === "alteva" ? "ALTEVA" : value === "turinex" ? "TURINEX" : null;
  };

  function loadStyle(path) {
    const href = STYLES[path];
    if (!href) return;
    const existing = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .find(link => link.getAttribute("href")?.includes(href));
    const versionedHref = sitePath(href) + "?v=20261219-header-brand-align-1";
    if (existing) {
      if (existing.href !== new URL(versionedHref, location.href).href) existing.href = versionedHref;
      document.head.append(existing);
      return;
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = versionedHref;
    document.head.append(link);
  }

  function init() {
    // Les espaces privés gardent leurs menus et leurs contrôles propres.
    if (document.body?.dataset.private === "true") return;

    const brand = brandFromBody();
    document.body.classList.toggle("addiba-brand-group", brand === null);
    document.body.classList.toggle("addiba-brand-zaamarket", brand === "ZAAMARKET");
    document.body.classList.toggle("zaamarket-page", brand === "ZAAMARKET");
    document.body.classList.toggle("addiba-brand-alteva", brand === "ALTEVA");
    document.body.classList.toggle("addiba-brand-turinex", brand === "TURINEX");

    loadStyle("navigation.css");
    loadStyle("mobile.css");
    loadStyle("brand-polish.css");
    loadStyle("navigation.css");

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

    let logo = container.querySelector(":scope > .logo, :scope > .addiba-global-logo, :scope > a[aria-label*='accueil']") || header.querySelector(".logo, .addiba-global-logo, a[aria-label*='accueil']");
    if (!logo) {
      logo = document.createElement("a");
      logo.className = "logo";
      logo.href = sitePath(brand === "ZAAMARKET" ? "/Addiba/pages/zaamarket/index.html"
        : brand === "ALTEVA" ? "/Addiba/pages/alteva/index.html"
        : brand === "TURINEX" ? "/Addiba/pages/turinex/index.html" : "/Addiba/index.html");
      logo.innerHTML = brand === "ZAAMARKET" ? 'ZAA<span>MARKET</span>'
        : brand === "ALTEVA" ? 'ALT<span>EVA</span>'
        : brand === "TURINEX" ? 'TURIN<span>EX</span>' : 'ADDI<span>BA</span>';
      container.insertBefore(logo, container.firstChild);
    }

    if (logo.parentElement !== container) container.insertBefore(logo, container.firstChild);

    // Retire les anciens titres statiques des pages de marque : le logo
    // normalisé ci-dessus est désormais l'unique identité de l'en-tête.
    if (brand) {
      [...container.children].forEach(child => {
        if (child === logo || child.tagName === "NAV" || child.matches(".addiba-global-toggle, .addiba-notification-wrap")) return;
        const label = child.textContent?.replace(/\s+/g, " ").trim().toUpperCase();
        if (child.matches("strong, .brand-title, .site-brand") &&
            (label === brand || label === brand + " / ADDIBA" || label === brand + "/ ADDIBA")) {
          child.remove();
        }
      });
    }
    // Le nom de marque reste sur une seule ligne, y compris si un ancien style
    // de page transforme le dernier segment du logo en élément de bloc.
    logo.style.setProperty("white-space", "nowrap", "important");
    logo.style.setProperty("display", "inline-flex", "important");
    logo.style.setProperty("flex-direction", "row", "important");
    logo.style.setProperty("align-items", "center", "important");
    logo.style.setProperty("flex-wrap", "nowrap", "important");
    logo.style.setProperty("word-break", "keep-all", "important");
    logo.style.setProperty("overflow-wrap", "normal", "important");
    logo.querySelectorAll("span").forEach(segment => {
      segment.style.setProperty("display", "inline", "important");
      segment.style.setProperty("white-space", "nowrap", "important");
    });

    // Empêche toute coupure du mot-symbole ADDIBA entre ses deux segments.
    // Le mot complet est placé dans un seul bloc insécable, sans toucher aux autres marques.
    if (brand === null && !logo.querySelector(":scope > .addiba-wordmark")) {
      const prefix = [...logo.childNodes]
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent || "")
        .join("")
        .replace(/\\s+/g, "")
        .toUpperCase();
      const suffix = logo.querySelector(":scope > span");
      if (prefix === "ADDI" && suffix?.textContent.trim().toUpperCase() === "BA") {
        const wordmark = document.createElement("span");
        wordmark.className = "addiba-wordmark";
        wordmark.append(document.createTextNode("ADDI"), suffix);
        logo.replaceChildren(wordmark);
      }
    }

    if (brand === "ZAAMARKET") {
      logo.href = sitePath("/Addiba/pages/zaamarket/index.html");
      logo.innerHTML = 'ZAA<span>MARKET</span>';
      logo.setAttribute("aria-label", "ZAAMARKET, accueil");
    }

    let nav = container.querySelector(":scope > nav, nav.addiba-global-nav, .main-nav, #mainNav");
    if (!nav) {
      nav = document.createElement("nav");
      container.append(nav);
    }

    const links = brand ? BRAND[brand] : GLOBAL;
    // Les pages publiques du groupe partagent toutes le même menu complet.
    // Les pages de marque conservent leur navigation propre à leur domaine.
    nav.replaceChildren(...links.map(([label, href]) => {
      const link = document.createElement("a");
      link.href = href.startsWith("https://") ? href : sitePath(href);
      if (href.startsWith("https://")) { link.target = "_blank"; link.rel = "noopener noreferrer"; }
      link.textContent = label;
      if (label === "ADDIBA FINANCE") link.classList.add("nav-platform-finance");
      if (href === "/Addiba/pages/auth/inscription.html") {
        link.classList.add("nav-register");
        link.setAttribute("data-registration-link", "true");
      }
      return link;
    }));

    // Garde-fou : le lien d'inscription doit exister même si une future
    // modification de la liste GLOBAL l'oublie par erreur.
    if (!nav.querySelector("[data-registration-link], .nav-register, a[href$='/Addiba/pages/auth/inscription.html']")) {
      const register = document.createElement("a");
      register.href = sitePath("/Addiba/pages/auth/inscription.html");
      register.textContent = "Inscrire mon entreprise";
      register.className = "nav-register";
      register.setAttribute("data-registration-link", "true");
      nav.append(register);
    }
    nav.querySelectorAll("a[href]").forEach(link => {
      const rawHref = link.getAttribute("href");
      if (rawHref?.startsWith("/") && !rawHref.startsWith(SITE_BASE)) link.setAttribute("href", sitePath(rawHref));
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

    header.querySelectorAll(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle").forEach(candidate => {
      if (candidate !== toggle) candidate.remove();
    });

    toggle.classList.add("addiba-global-toggle");
    toggle.type = "button";
    toggle.innerHTML = '<span></span><span></span><span></span>';
    toggle.setAttribute("aria-controls", nav.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");

    // Certains anciens gabarits gardent la cloche dans un sous-conteneur.
    // La replacer comme enfant direct garantit que la grille mobile la positionne.
    const projectsPage = location.pathname.endsWith("/pages/group/projets.html");
    // Les pages publiques du groupe héritent parfois de règles header/nav propres
    // à leur ancien gabarit. On impose ici le même cadre que Projets sans modifier
    // cette page de référence.
    if (!projectsPage) {
      Object.assign(header.style, {
        display: "block", width: "100%", padding: "0", margin: "0",
        boxSizing: "border-box", position: "sticky", top: "0", zIndex: "1000"
      });
      ["display","width","padding","margin","box-sizing","position","top","z-index"].forEach((p,i)=>{
        const vals=["block","100%","0","0","border-box","sticky","0","1000"];
        header.style.setProperty(p, vals[i], "important");
      });
      container.style.setProperty("width", "min(1160px, 90%)", "important");
      container.style.setProperty("min-height", "76px", "important");
      container.style.setProperty("margin", "0 auto", "important");
      container.style.setProperty("padding", "0", "important");
      container.style.setProperty("display", "flex", "important");
      container.style.setProperty("align-items", "center", "important");
      container.style.setProperty("box-sizing", "border-box", "important");
      logo.style.setProperty("display", brand === null ? "inline-flex" : "inline-block", "important");
      logo.style.setProperty("align-items", "center", "important");
      if (brand === null) {
        logo.style.setProperty("gap", "10px", "important");
        const symbol = logo.querySelector("svg");
        if (symbol) {
          symbol.style.setProperty("display", "block", "important");
          symbol.style.setProperty("width", "46px", "important");
          symbol.style.setProperty("height", "46px", "important");
          symbol.style.setProperty("flex", "0 0 46px", "important");
        }
      }
      logo.style.setProperty("flex", "0 0 auto", "important");
      logo.style.setProperty("min-width", "max-content", "important");
      logo.style.setProperty("white-space", "nowrap", "important");
      logo.style.setProperty("overflow", "visible", "important");
      logo.style.setProperty("margin", "0", "important");
      logo.style.setProperty("font-size", "28px", "important");
      logo.style.setProperty("line-height", "1.15", "important");
      nav.style.setProperty("min-width", "0", "important");
      nav.style.setProperty("margin", "0", "important");
      nav.style.setProperty("padding", "0", "important");
    }
    const notification = header.querySelector(".addiba-notification-wrap");
    // La page Projets ne comporte volontairement aucune notification.
    if (projectsPage) notification?.remove();
    else if (notification && notification.parentElement !== container) container.insertBefore(notification, toggle);
    else if (notification && notification.nextElementSibling !== toggle) container.insertBefore(notification, toggle);

    // Centre de notifications : ouverture pilotée en capture pour résister
    // aux autres gestionnaires de clic, même lorsque le panneau est vide.
    if (notification) {
      let bellButton = notification.querySelector(".addiba-notification-button, button[aria-label*='notification' i]");
      if (!bellButton) {
        bellButton = document.createElement("button");
        bellButton.type = "button";
        bellButton.className = "addiba-notification-button";
        bellButton.setAttribute("aria-label", "Ouvrir les notifications");
        bellButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';
        notification.insertBefore(bellButton, notification.firstChild);
      }
      let panel = notification.querySelector(".addiba-notification-panel");
      if (!panel) {
        panel = document.createElement("div");
        panel.className = "addiba-notification-panel";
        panel.id = "addiba-notification-panel";
        panel.hidden = true;
        notification.append(panel);
      }
      const freshBellButton = bellButton.cloneNode(true);
      bellButton.replaceWith(freshBellButton);
      bellButton = freshBellButton;
      if (!panel.id) panel.id = "addiba-notification-panel";
      bellButton.setAttribute("aria-expanded", "false");
      bellButton.setAttribute("aria-controls", panel.id);
      if (panel.parentElement !== document.body) document.body.append(panel);

      if (!panel.querySelector(".addiba-notification-heading")) {
        const heading = document.createElement("div");
        heading.className = "addiba-notification-heading";
        heading.textContent = "Notifications";
        panel.prepend(heading);
      }
      Object.assign(panel.style, {
        position: "fixed", display: "none", top: "76px", right: "12px",
        zIndex: "2147483647", width: "min(320px, calc(100vw - 32px))",
        minHeight: "64px", padding: "16px 18px", boxSizing: "border-box",
        border: "1px solid #dfe6ef", borderRadius: "12px",
        background: "#fff", color: "#17233b", boxShadow: "0 14px 36px rgba(0,0,0,.22)",
        font: "500 14px/1.5 Inter,Arial,sans-serif", textAlign: "left",
        pointerEvents: "auto"
      });
      const closeNotifications = () => {
        panel.hidden = true;
        panel.style.setProperty("display", "none", "important");
        panel.style.setProperty("visibility", "hidden", "important");
        panel.style.setProperty("opacity", "0", "important");
        bellButton.setAttribute("aria-expanded", "false");
      };
      const openNotifications = () => {
        // Le panneau est rendu visible explicitement, indépendamment des
        // styles hérités et sans dépendre d'un gestionnaire global de clic.
        panel.hidden = false;
        panel.style.setProperty("position", "fixed", "important");
        panel.style.setProperty("display", "block", "important");
        panel.style.setProperty("visibility", "visible", "important");
        panel.style.setProperty("opacity", "1", "important");
        panel.style.setProperty("pointer-events", "auto", "important");
        panel.style.setProperty("z-index", "2147483647", "important");
        bellButton.setAttribute("aria-expanded", "true");
      };
      closeNotifications();
      // Le bouton pilote directement son panneau : aucun autre script ne
      // peut détourner le clic avant que l'ouverture soit exécutée.
      const toggleNotifications = event => {
        event?.preventDefault?.();
        event?.stopImmediatePropagation?.();
        const isOpen = bellButton.getAttribute("aria-expanded") === "true";
        if (isOpen) closeNotifications();
        else openNotifications();
      };
      // Android : pointerup répond au toucher même si un ancien gestionnaire
      // de clic global interrompt ensuite la propagation de l'événement click.
      // Un seul déclencheur natif : le clic couvre le toucher Android,
      // la souris et le clavier sans bascule double pointerup/click.
      bellButton.addEventListener("click", toggleNotifications, true);
      bellButton.style.setProperty("position", "relative", "important");
      bellButton.style.setProperty("z-index", "1002", "important");
      bellButton.style.setProperty("pointer-events", "auto", "important");
      notification.style.setProperty("position", "relative", "important");
      notification.style.setProperty("z-index", "1002", "important");
      // Fermer uniquement lorsqu'on clique réellement à l'extérieur.
      document.addEventListener("click", event => {
        const target = event.target instanceof Element ? event.target : null;
        if (target && (bellButton.contains(target) || panel.contains(target))) return;
        closeNotifications();
      }, true);
      document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeNotifications();
      });
    }

    // Sur Projets : nom ADDIBA à gauche, hamburger à droite, sans cloche.
    const applyMobileHeaderLayout = () => {
      const bell = projectsPage ? null : container.querySelector(".addiba-notification-wrap");
      if (!projectsPage && window.matchMedia("(max-width: 1100px)").matches) {
        header.style.setProperty("padding", "0", "important");
        header.style.setProperty("display", "block", "important");
        container.style.setProperty("width", "90%", "important");
        container.style.setProperty("min-height", "68px", "important");
        container.style.setProperty("margin", "0 auto", "important");
        container.style.setProperty("padding", "10px 0", "important");
        container.style.setProperty("justify-content", "space-between", "important");
        container.style.setProperty("gap", "0", "important");
        logo.style.setProperty("flex", "0 0 auto", "important");
        logo.style.setProperty("min-width", "max-content", "important");
        logo.style.setProperty("white-space", "nowrap", "important");
        logo.style.setProperty("overflow", "visible", "important");
        toggle.style.setProperty("margin-left", "12px", "important");
      }
      if (window.matchMedia("(max-width: 1100px)").matches) {
        // Grille à trois colonnes : logo à gauche, cloche et menu
        // regroupés à droite. Évite que la marge automatique de la cloche
        // pousse le bouton ☰ hors de l'écran sur les petits téléphones.
        container.style.setProperty("display", "grid", "important");
        container.style.setProperty("grid-template-columns", bell ? "minmax(max-content,1fr) 44px 44px" : "minmax(max-content,1fr) 44px", "important");
        container.style.setProperty("justify-content", "space-between", "important");
        container.style.setProperty("grid-template-rows", "auto auto", "important");
        container.style.setProperty("column-gap", "14px", "important");
        container.style.setProperty("row-gap", "0", "important");
        container.style.setProperty("align-items", "center", "important");
        container.style.setProperty("justify-content", "normal", "important");
        container.style.setProperty("width", "100%", "important");
        container.style.setProperty("padding", "10px 4%", "important");
        container.style.setProperty("box-sizing", "border-box", "important");

        logo.style.setProperty("grid-column", "1", "important");
        logo.style.setProperty("grid-row", "1", "important");
        // Le nom ADDIBA ne doit jamais être comprimé dans la colonne du logo.
        logo.style.setProperty("min-width", "max-content", "important");
        logo.style.setProperty("width", "max-content", "important");
        logo.style.setProperty("max-width", "none", "important");
        logo.style.setProperty("flex-shrink", "0", "important");
        logo.style.setProperty("overflow", "visible", "important");
        logo.style.setProperty("white-space", "nowrap", "important");
        logo.style.setProperty("font-size", "20px", "important");
        // Sur la page d'accueil, le pictogramme et le nom forment un seul
        // bloc horizontal. La largeur de la cellule ne doit jamais empiler
        // le nom sous le pictogramme.
        if (document.body.classList.contains("addiba-home-page")) {
          // En-tête d'accueil : symbole et nom ADDIBA côte à côte, sans span imbriqué.
          container.style.setProperty("grid-template-columns", bell ? "minmax(max-content, 1fr) 44px 44px" : "minmax(max-content, 1fr) 44px", "important");
          container.style.setProperty("column-gap", "18px", "important");
          container.style.setProperty("grid-template-rows", "52px auto", "important");
          container.style.setProperty("align-items", "center", "important");

          const mark = logo.querySelector(":scope > svg");
          const word = logo.querySelector(":scope > span");
          if (word) {
            word.textContent = "ADDIBA";
            word.style.setProperty("display", "inline-block", "important");
            word.style.setProperty("width", "auto", "important");
            word.style.setProperty("white-space", "nowrap", "important");
            word.style.setProperty("line-height", "1", "important");
            word.style.setProperty("align-self", "center", "important");
            word.style.setProperty("position", "relative", "important");
            word.style.setProperty("top", "4px", "important");
            word.style.setProperty("margin", "0", "important");
          }
          logo.style.setProperty("display", "flex", "important");
          logo.style.setProperty("flex-direction", "row", "important");
          logo.style.setProperty("flex-wrap", "nowrap", "important");
          logo.style.setProperty("align-items", "center", "important");
          logo.style.setProperty("justify-content", "flex-start", "important");
          logo.style.setProperty("gap", "8px", "important");
          logo.style.setProperty("grid-column", "1", "important");
          logo.style.setProperty("grid-row", "1", "important");
          logo.style.setProperty("width", "max-content", "important");
          logo.style.setProperty("max-width", "none", "important");
          logo.style.setProperty("min-width", "max-content", "important");
          logo.style.setProperty("flex-shrink", "0", "important");
          logo.style.setProperty("font-size", "20px", "important");
          logo.style.setProperty("line-height", "1", "important");
          logo.style.setProperty("white-space", "nowrap", "important");

          if (mark) {
            mark.style.setProperty("display", "block", "important");
            mark.style.setProperty("flex", "0 0 40px", "important");
            mark.style.setProperty("width", "40px", "important");
            mark.style.setProperty("height", "40px", "important");
            mark.style.setProperty("margin", "0", "important");
            mark.style.setProperty("align-self", "center", "important");
          }
          if (bell) {
            bell.style.setProperty("grid-column", "2", "important");
            bell.style.setProperty("grid-row", "1", "important");
            bell.style.setProperty("width", "44px", "important");
            bell.style.setProperty("height", "44px", "important");
            bell.style.setProperty("align-self", "center", "important");
            bell.style.setProperty("justify-self", "center", "important");
            bell.style.setProperty("margin", "0", "important");
          }
          toggle.style.setProperty("grid-column", bell ? "3" : "2", "important");
          toggle.style.setProperty("grid-row", "1", "important");
          toggle.style.setProperty("align-self", "center", "important");
          toggle.style.setProperty("justify-self", "center", "important");
          toggle.style.setProperty("width", "44px", "important");
          toggle.style.setProperty("min-width", "44px", "important");
          toggle.style.setProperty("height", "44px", "important");
          toggle.style.setProperty("min-height", "44px", "important");
          toggle.style.setProperty("margin", "0", "important");
          toggle.style.setProperty("transform", "none", "important");
        }
        logo.style.setProperty("letter-spacing", ".02em", "important");
        logo.style.setProperty("overflow", "visible", "important");
        logo.style.setProperty("justify-self", "start", "important");
        logo.style.setProperty("flex-shrink", "0", "important");
        logo.style.setProperty("white-space", "nowrap", "important");
        logo.style.setProperty("overflow", "visible", "important");
        logo.style.setProperty("margin", "0", "important");

        if (bell) {
          bell.style.setProperty("display", "block", "important");
          bell.style.setProperty("grid-column", "2", "important");
          bell.style.setProperty("grid-row", "1", "important");
          bell.style.setProperty("width", "44px", "important");
          bell.style.setProperty("min-width", "44px", "important");
          bell.style.setProperty("height", "44px", "important");
          bell.style.setProperty("margin", "0", "important");
          bell.style.setProperty("position", "relative", "important");
          bell.style.setProperty("inset", "auto", "important");
          bell.style.setProperty("transform", "none", "important");
          bell.style.setProperty("align-self", "center", "important");
          bell.style.setProperty("justify-self", "center", "important");
        }

        toggle.style.setProperty("grid-column", bell ? "3" : "2", "important");
        toggle.style.setProperty("grid-row", "1", "important");
        toggle.style.setProperty("align-self", "center", "important");
        toggle.style.setProperty("justify-self", "center", "important");
        toggle.style.setProperty("display", "inline-flex", "important");
        toggle.style.setProperty("width", "44px", "important");
        toggle.style.setProperty("min-width", "44px", "important");
        toggle.style.setProperty("height", "44px", "important");
        toggle.style.setProperty("position", "static", "important");
        toggle.style.setProperty("inset", "auto", "important");
        toggle.style.setProperty("transform", "none", "important");
        toggle.style.setProperty("margin", "0", "important");

        nav.style.setProperty("grid-column", "1 / -1", "important");
        nav.style.setProperty("grid-row", "2", "important");
        nav.style.setProperty("width", "100%", "important");
        nav.style.setProperty("box-sizing", "border-box", "important");
      } else {
        [container, logo, bell, toggle, nav].forEach(el => {
          if (!el) return;
          ["display","flex-direction","flex-wrap","align-items","justify-content","gap","width","box-sizing","order","flex","min-width","height","margin","position","inset","transform"].forEach(prop => el.style.removeProperty(prop));
        });
      }
    };
    applyMobileHeaderLayout();

    document.querySelectorAll(".addiba-phone-menu-toggle").forEach(phoneToggle => {
      if (phoneToggle.dataset.menuForwardBound) return;
      phoneToggle.dataset.menuForwardBound = "1";
      phoneToggle.addEventListener("click", () => toggle.click());
    });

    const close = (restoreFocus = false) => {
      nav.classList.remove("is-open", "open");
      header.classList.remove("menu-open");
      document.body.classList.remove("addiba-menu-open");
      nav.setAttribute("aria-hidden", String(window.innerWidth <= 1100));
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Ouvrir le menu");
      ["position","top","left","right","bottom","width","max-height","overflow-y","overflow-x","overscroll-behavior","-webkit-overflow-scrolling","touch-action","gap"].forEach(property => nav.style.removeProperty(property));
      nav.querySelectorAll("a").forEach(link => {
        ["display","flex","min-height","height","margin","padding","box-sizing","position","bottom","z-index","background","color","-webkit-text-fill-color","border-radius","justify-content"].forEach(property => link.style.removeProperty(property));
      });
      document.querySelectorAll(".addiba-install, .zaamarket-install-button").forEach(button => button.style.removeProperty("display"));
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
        event.stopPropagation();
        const opening = toggle.getAttribute("aria-expanded") !== "true";
        if (opening) {
          nav.classList.add("is-open", "open");
          header.classList.add("menu-open");
          document.body.classList.add("addiba-menu-open");
          nav.style.setProperty("display", "flex", "important");
          nav.style.setProperty("visibility", "visible", "important");
          nav.style.setProperty("opacity", "1", "important");
          nav.style.setProperty("pointer-events", "auto", "important");
          // Styles inline prioritaires : le menu reste réellement défilable
          // sur mobile même si une ancienne règle CSS de Jules est encore chargée.
          if (window.innerWidth <= 1100) {
            nav.style.setProperty("position", "relative", "important");
            nav.style.setProperty("max-height", "min(70dvh, 620px)", "important");
            nav.style.setProperty("overflow-y", "auto", "important");
            nav.style.setProperty("overflow-x", "hidden", "important");
            nav.style.setProperty("overscroll-behavior-y", "contain", "important");
            nav.style.setProperty("-webkit-overflow-scrolling", "touch", "important");
            nav.style.setProperty("touch-action", "pan-y", "important");
            nav.style.setProperty("gap", "0", "important");
            nav.querySelectorAll("a").forEach(link => {
              link.style.setProperty("display", "flex", "important");
              link.style.setProperty("flex", "0 0 auto", "important");
              link.style.setProperty("box-sizing", "border-box", "important");
              link.style.setProperty("min-height", "40px", "important");
              link.style.setProperty("height", "auto", "important");
              link.style.setProperty("margin", "0", "important");
              link.style.setProperty("padding", "6px 13px", "important");
            });
            const register = nav.querySelector("[data-registration-link], .nav-register, a[href$='/Addiba/pages/auth/inscription.html']");
            if (register) {
              register.style.setProperty("position", "sticky", "important");
              register.style.setProperty("bottom", "0", "important");
              register.style.setProperty("z-index", "2", "important");
              register.style.setProperty("min-height", "44px", "important");
              register.style.setProperty("margin", "5px 13px 2px", "important");
              register.style.setProperty("padding", "8px 14px", "important");
              register.style.setProperty("background", "#20bd83", "important");
              register.style.setProperty("color", "#08213a", "important");
              register.style.setProperty("-webkit-text-fill-color", "#08213a", "important");
              register.style.setProperty("border-radius", "8px", "important");
              register.style.setProperty("justify-content", "center", "important");
            }
            nav.scrollTop = 0;
          }
          document.querySelectorAll(".addiba-install, .zaamarket-install-button").forEach(button => button.style.setProperty("display", "none", "important"));
          // Le menu reste dans le flux du header : pas de panneau fixe plein écran
          // susceptible de recouvrir et de bloquer toute la page sur mobile.
          toggle.setAttribute("aria-expanded", "true");
          nav.setAttribute("aria-hidden", "false");
          toggle.setAttribute("aria-label", "Fermer le menu");
        } else {
          close();
        }
      }, false);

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
        applyMobileHeaderLayout();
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
