(() => {
  "use strict";
  let installPrompt = null;
  const createButton = () => {
    if (!document.body.classList.contains("zaamarket-page")) return;
    if (document.querySelector(".zaamarket-install-button")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zaamarket-install-button";
    button.textContent = "Installer ADDIBA";
    /* Taille imposée directement au bouton pour éviter les styles concurrents. */
    button.style.setProperty("position", "fixed", "important");
    button.style.setProperty("right", "14px", "important");
    button.style.setProperty("bottom", "14px", "important");
    button.style.setProperty("left", "auto", "important");
    button.style.setProperty("top", "auto", "important");
    button.style.setProperty("z-index", "10020", "important");
    button.style.setProperty("display", "inline-flex", "important");
    button.style.setProperty("align-items", "center", "important");
    button.style.setProperty("justify-content", "center", "important");
    button.style.setProperty("width", "auto", "important");
    button.style.setProperty("min-width", "0", "important");
    button.style.setProperty("max-width", "calc(100vw - 24px)", "important");
    button.style.setProperty("height", "38px", "important");
    button.style.setProperty("min-height", "38px", "important");
    button.style.setProperty("padding", "0 12px", "important");
    button.style.setProperty("font-size", "12px", "important");
    button.style.setProperty("font-weight", "800", "important");
    button.style.setProperty("line-height", "1.1", "important");
    button.style.setProperty("border-radius", "999px", "important");
    button.style.setProperty("box-sizing", "border-box", "important");
    button.style.setProperty("box-shadow", "0 8px 24px rgba(16,31,60,.28)", "important");
    button.style.setProperty("border", "1px solid rgba(16,31,60,.12)", "important");
    button.style.setProperty("white-space", "nowrap", "important");
    button.style.setProperty("background", "#20bd83", "important");
    button.style.setProperty("color", "#101f3c", "important");
    button.setAttribute("aria-label", "Installer ADDIBA");
    button.addEventListener("click", async () => {
      if (installPrompt) {
        installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
        return;
      }
      alert("Pour installer ADDIBA, ouvrez le menu ⋮ de votre navigateur puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
    });
    document.body.appendChild(button);
    keepInstallButtonAboveFooter(button);
  };

  // Le bouton reste visible et remonte juste au-dessus du pied de page à son approche.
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
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    createButton();
  });
  window.addEventListener("appinstalled", () => {
    document.querySelector(".zaamarket-install-button")?.remove();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", createButton, { once: true });
  else createButton();
})();