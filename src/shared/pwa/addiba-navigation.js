(() => {
  "use strict";

  const SITE_BASE = new URL("../../../", document.currentScript?.src || location.href).pathname;
  const sitePath = (path) => SITE_BASE + String(path).split("/").filter(Boolean).join("/");

  // Navigation par domaine. Les pages déclarent leur domaine via data-brand.
  const GLOBAL = [
    ["Accueil", "/index.html#accueil"], ["À propos", "/pages/group/a-propos.html"],
    ["Nos marques", "/index.html#marques"], ["Tous les domaines", "/pages/group/domaines.html"],
    ["ADDIBA FINANCE", "/pages/finance/index.html"],
    ["Notre mission", "/pages/group/mission.html"], ["Projets", "/pages/group/projets.html"],
    ["Espace fondateur", "/index.html#fondateur"], ["Espace entreprise", "/pages/auth/connexion.html"],
    ["Contact", "/pages/group/contact.html"], ["Inscrire mon entreprise", "/pages/auth/inscription.html"]
  ];

  const BRAND = {
    ZAAMARKET: [
      ["Accueil", "/pages/zaamarket/index.html"], ["À propos", "/pages/zaamarket/apropos.html"],
      ["Notre approche", "/pages/zaamarket/approche.html"], ["Catégories", "/pages/zaamarket/categories.html"],
      ["Services", "/pages/zaamarket/services.html"], ["Vendeurs", "/pages/zaamarket/vendeurs.html"],
      ["Mon panier", "/pages/zaamarket/panier.html"], ["Groupe ADDIBA", "/index.html"]
    ],
    ALTEVA: [
      ["Accueil", "/pages/alteva/index.html"], ["À propos", "/pages/alteva/apropos.html"],
      ["Domaines", "/pages/alteva/domaines.html"], ["Vision & engagement", "/pages/alteva/vision.html"],
      ["Faire une demande", "/pages/alteva/demande.html"], ["Studio ALTEVA", "/pages/alteva/outils.html"],
      ["Studio Web", "/pages/alteva/studio-web.html"], ["Atelier mobile", "/pages/alteva/atelier-mobile.html"],
      ["Laboratoire IA", "/pages/alteva/laboratoire-ia.html"], ["Cybersécurité", "/pages/alteva/audit-cybersecurite.html"],
      ["Atelier processus", "/pages/alteva/atelier-processus.html"], ["Carnet de recherche", "/pages/alteva/carnet-recherche.html"],
      ["Espace client", "/pages/alteva/espace-client.html"], ["Groupe ADDIBA", "/index.html"]
    ],
    TURINEX: [
      ["Accueil", "/pages/turinex/index.html"], ["À propos", "/pages/turinex/apropos.html"],
      ["Activités", "/pages/turinex/activites.html"], ["Engagements", "/pages/turinex/engagement.html"],
      ["Solutions", "/pages/turinex/solutions.html"], ["Parcours & demandes", "/pages/turinex/parcours.html"],
      ["Opérations", "/pages/turinex/operations.html"], ["Espace client", "/pages/turinex/espace-client.html"],
      ["Groupe ADDIBA", "/index.html"]
    ]
  };

  const STYLES = {
    "navigation.css": "/src/shared/styles/navigation.css",
    "mobile.css": "/src/shared/styles/mobile.css",
    "brand-polish.css": "/src/shared/styles/brand-polish.css"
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
    const versionedHref = sitePath(href) + "?v=20261210-nav-cache-2";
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

    let logo = container.querySelector(":scope > .logo, :scope > .addiba-global-logo, :scope > a[aria-label*='accueil']");
    if (!logo) {
      logo = document.createElement("a");
      logo.className = "logo";
      logo.href = sitePath(brand === "ZAAMARKET" ? "/pages/zaamarket/index.html"
        : brand === "ALTEVA" ? "/pages/alteva/index.html"
        : brand === "TURINEX" ? "/pages/turinex/index.html" : "/index.html");
      logo.innerHTML = brand === "ZAAMARKET" ? 'ZAA<span>MARKET</span>'
        : brand === "ALTEVA" ? 'ALT<span>EVA</span>'
        : brand === "TURINEX" ? 'TURIN<span>EX</span>' : 'ADDI<span>BA</span>';
      container.insertBefore(logo, container.firstChild);
    }

    if (brand === "ZAAMARKET") {
      logo.href = sitePath("/pages/zaamarket/index.html");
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
      link.href = sitePath(href);
      link.textContent = label;
      if (href === "/pages/auth/inscription.html") {
        link.classList.add("nav-register");
        link.setAttribute("data-registration-link", "true");
      }
      return link;
    }));

    // Garde-fou : le lien d'inscription doit exister même si une future
    // modification de la liste GLOBAL l'oublie par erreur.
    if (!nav.querySelector("[data-registration-link], .nav-register, a[href$='/pages/auth/inscription.html']")) {
      const register = document.createElement("a");
      register.href = sitePath("/pages/auth/inscription.html");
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
          if (window.innerWidth <= 1100 && brand === null) {
            nav.style.setProperty("position", "relative", "important");
            nav.style.setProperty("max-height", "calc(100dvh - 120px)", "important");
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
            const register = nav.querySelector("[data-registration-link], .nav-register, a[href$='/pages/auth/inscription.html']");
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
