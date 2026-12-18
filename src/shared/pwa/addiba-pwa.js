(() => {
  const isNativeApp = Boolean(window.Capacitor?.isNativePlatform?.());
  const siteBaseUrl = new URL("../../../", document.currentScript?.src || location.href);
  const siteBasePath = siteBaseUrl.pathname;
  const announce = (message, offline = false) => {
    let node = document.querySelector(".addiba-connectivity");
    if (!node) {
      node = document.createElement("div");
      node.className = "addiba-connectivity";
      node.setAttribute("role", "status");
      node.setAttribute("aria-live", "polite");
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.toggle("is-offline", offline);
    node.classList.add("is-visible");
    clearTimeout(node._hideTimer);
    if (!offline) node._hideTimer = setTimeout(() => node.classList.remove("is-visible"), 3200);
  };

  const updateConnection = () => {
    if (navigator.onLine) announce("Connexion rétablie. Les données peuvent être actualisées.");
    else announce("Mode hors connexion : les pages enregistrées restent consultables. Les données privées ne sont pas stockées hors ligne.", true);
  };

  window.addEventListener("online", updateConnection);
  window.addEventListener("offline", updateConnection);

  if (!isNativeApp && "serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(new URL("service-worker.js", siteBaseUrl), { scope: siteBasePath, updateViaCache: "none" })
        .then((registration) => {
          registration.update().catch(() => {});
          registration.addEventListener("updatefound", () => {
            const worker = registration.installing;
            worker?.addEventListener("statechange", () => {
              if (worker.state === "installed" && navigator.serviceWorker.controller) {
                announce("Une mise à jour ADDIBA est prête. Rechargez la page pour l’utiliser.");
              }
            });
          });
        })
        .catch((error) => console.warn("ADDIBA : installation hors ligne indisponible.", error));
    });
  }

  let installPrompt = null;
  const isAddibaHome = location.pathname === siteBasePath || location.pathname === siteBasePath + "index.html";
  const createInstallButton = () => {
    // Installer ADDIBA est demandé uniquement sur la page d'accueil du groupe.
    if (!isAddibaHome) {
      document.querySelectorAll(".addiba-install, .zaamarket-install-button").forEach(button => button.remove());
      return;
    }
    document.body.classList.add("addiba-home-page");
    if (isNativeApp || !document.body || document.querySelector(".addiba-install")) return;
    const button = document.createElement("button");
    button.className = "addiba-install";
    button.type = "button";
    button.textContent = "Installer ADDIBA";
    button.setAttribute("aria-label", "Installer ADDIBA");
    // Bouton flottant commun : taille lisible et position fixe en bas à droite.
    const floatingStyle = {
      position: "fixed", right: "14px", bottom: "14px", left: "auto", top: "auto",
      "z-index": "10020", display: "inline-flex", "align-items": "center",
      "justify-content": "center", width: "auto", "min-width": "0",
      height: "34px", "min-height": "34px", "max-width": "calc(100vw - 24px)",
      padding: "0 11px", "box-sizing": "border-box", "border-radius": "9px",
      border: "1px solid rgba(16,31,60,.10)", background: "#20bd83",
      color: "#101f3c", "font-size": "15px", "font-weight": "800",
      "line-height": "1.1", "white-space": "nowrap",
      "box-shadow": "0 4px 12px rgba(16,31,60,.18)"
    };
    Object.entries(floatingStyle).forEach(([property, value]) =>
      button.style.setProperty(property, value, "important")
    );

    // Sur mobile, le bouton n'apparaît que dans l'espace libre sous le tableau
    // de bord, jamais par-dessus les cartes ni la barre de navigation.
    const syncInstallButton = () => {
      const dashboard = document.querySelector(".addiba-phone-dashboard");
      const bottomNav = document.querySelector(".addiba-phone-bottom-nav");
      const isMobile = window.matchMedia("(max-width: 760px)").matches;
      if (isMobile && dashboard && bottomNav) {
        const navTop = bottomNav.getBoundingClientRect().top;
        const dashboardBottom = dashboard.getBoundingClientRect().bottom;
        const viewportHeight = window.visualViewport?.height || window.innerHeight;
        const hasClearSpace = dashboardBottom <= navTop - 52;
        // Calcule la distance réelle entre le bas du viewport et la barre fixe.
        // Cela évite le chevauchement sur les navigateurs Android avec barres système variables.
        const navClearance = Math.max(0, viewportHeight - navTop + 10);
        button.style.setProperty("bottom", "calc(" + navClearance + "px + env(safe-area-inset-bottom, 0px))", "important");
        button.style.setProperty("opacity", hasClearSpace ? "1" : "0", "important");
        button.style.setProperty("pointer-events", hasClearSpace ? "auto" : "none", "important");
        button.setAttribute("aria-hidden", hasClearSpace ? "false" : "true");
      } else {
        button.style.setProperty("bottom", "14px", "important");
        button.style.setProperty("opacity", "1", "important");
        button.style.setProperty("pointer-events", "auto", "important");
        button.setAttribute("aria-hidden", "false");
      }
    };
    window.addEventListener("scroll", syncInstallButton, { passive: true });
    window.addEventListener("resize", syncInstallButton);
    window.visualViewport?.addEventListener("resize", syncInstallButton);
    if ("ResizeObserver" in window) {
      const layoutObserver = new ResizeObserver(syncInstallButton);
      const dashboard = document.querySelector(".addiba-phone-dashboard");
      const bottomNav = document.querySelector(".addiba-phone-bottom-nav");
      if (dashboard) layoutObserver.observe(dashboard);
      if (bottomNav) layoutObserver.observe(bottomNav);
    }

    button.addEventListener("click", async () => {
      if (installPrompt) {
        installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
        button.remove();
      } else {
        alert("Pour installer ADDIBA, ouvrez le menu ⋮ de votre navigateur puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
      }
    });
    document.body.appendChild(button);
    syncInstallButton();
  };

  window.addEventListener("beforeinstallprompt", (event) => {
    if (isNativeApp) return;
    event.preventDefault();
    installPrompt = event;
    createInstallButton();
  });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createInstallButton, { once: true });
  } else {
    createInstallButton();
  }

  window.addEventListener("appinstalled", () => {
    document.querySelector(".addiba-install")?.remove();
    document.querySelector(".zaamarket-install-button")?.remove();
    announce("ADDIBA est installée sur cet appareil.");
  });
})();
