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

    // Sur mobile, le bouton d'installation est intégré au contenu :
    // il ne flotte plus au-dessus des cartes ou de la navigation inférieure.
    const syncInstallButton = () => {
      const isMobile = window.matchMedia("(max-width: 760px)").matches;
      if (isMobile) {
        const assistant = document.querySelector(".addiba-phone-assistant");
        const content = document.querySelector(".addiba-phone-content");
        button.style.setProperty("position", "static", "important");
        button.style.setProperty("display", "inline-flex", "important");
        button.style.setProperty("margin", "12px 0 4px", "important");
        button.style.setProperty("opacity", "1", "important");
        button.style.setProperty("pointer-events", "auto", "important");
        button.style.setProperty("box-shadow", "none", "important");
        button.setAttribute("aria-hidden", "false");
        if (content && button.parentElement !== content) {
          if (assistant && assistant.parentElement === content) assistant.insertAdjacentElement("afterend", button);
          else content.appendChild(button);
        }
      } else {
        button.style.setProperty("position", "fixed", "important");
        button.style.setProperty("right", "14px", "important");
        button.style.setProperty("bottom", "14px", "important");
        button.style.setProperty("margin", "0", "important");
        button.style.setProperty("opacity", "1", "important");
        button.style.setProperty("pointer-events", "auto", "important");
        button.style.setProperty("box-shadow", "0 4px 12px rgba(16,31,60,.18)", "important");
        button.setAttribute("aria-hidden", "false");
        if (button.parentElement !== document.body) document.body.appendChild(button);
      }
    };
    window.addEventListener("resize", syncInstallButton);
    window.visualViewport?.addEventListener("resize", syncInstallButton);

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
