(() => {
  const isNativeApp = Boolean(window.Capacitor?.isNativePlatform?.());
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
      navigator.serviceWorker.register("./service-worker.js", { scope: "./", updateViaCache: "none" })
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
  const installButtonClass = () => {
    const page = location.pathname.split("/").pop() || "";
    return page === "zaamarket.html" || page.startsWith("zaamarket-")
      ? "zaamarket-install-button" : "addiba-install";
  };
  const createInstallButton = () => {
    if (isNativeApp || !document.body || document.querySelector("." + installButtonClass())) return;
    const button = document.createElement("button");
    button.className = installButtonClass();
    button.type = "button";
    button.textContent = "Installer ADDIBA";
    button.setAttribute("aria-label", "Installer ADDIBA");
    // Bouton flottant commun : taille lisible et position fixe en bas à droite.
    const floatingStyle = {
      position: "fixed", right: "14px", bottom: "14px", left: "auto", top: "auto",
      "z-index": "10020", display: "inline-flex", "align-items": "center",
      "justify-content": "center", width: "auto", "min-width": "0",
      height: "38px", "min-height": "38px", "max-width": "calc(100vw - 24px)",
      padding: "0 12px", "box-sizing": "border-box", "border-radius": "999px",
      border: "1px solid rgba(16,31,60,.10)", background: "#20bd83",
      color: "#101f3c", "font-size": "12px", "font-weight": "800",
      "line-height": "1.1", "white-space": "nowrap",
      "box-shadow": "0 4px 12px rgba(16,31,60,.18)"
    };
    Object.entries(floatingStyle).forEach(([property, value]) =>
      button.style.setProperty(property, value, "important")
    );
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
    keepInstallButtonAboveFooter(button);
  };

  // Le bouton reste visible, mais se relève au-dessus du pied de page lorsqu'il arrive à l'écran.
  const keepInstallButtonAboveFooter = (button) => {
    const footer = document.querySelector("footer, .zaamarket-full-footer, .site-footer, #footer");
    if (!footer || !button) return;
    const baseBottom = 14;
    const gap = 12;
    const update = () => {
      const footerTop = footer.getBoundingClientRect().top;
      const lift = Math.max(0, window.innerHeight - footerTop + gap);
      button.style.setProperty("bottom", `calc(${baseBottom + lift}px + env(safe-area-inset-bottom, 0px))`, "important");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(update);
      observer.observe(footer);
    }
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
