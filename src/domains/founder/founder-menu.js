/* Menu mobile de l’espace fondateur — indépendant du module de gestion. */
(() => {
  const bind = () => {
    const button = document.getElementById("sidebar-toggle");
    const sidebar = document.querySelector(".sidebar");
    const nav = document.getElementById("side-nav");
    if (!button || !sidebar || !nav || button.dataset.menuBound === "true") return;
    button.dataset.menuBound = "true";

    document.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target.closest("#sidebar-toggle") : null;
      if (target !== button) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const expanded = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(expanded));
      sidebar.classList.toggle("is-open", expanded);
      nav.style.display = expanded ? "grid" : "";
      nav.style.maxHeight = expanded ? "70vh" : "";
      nav.style.overflowY = expanded ? "auto" : "";
      const icon = button.querySelector(".toggle-icon");
      if (icon) icon.textContent = expanded ? "×" : "☰";
    }, true);

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || button.getAttribute("aria-expanded") !== "true") return;
      button.setAttribute("aria-expanded", "false");
      sidebar.classList.remove("is-open");
      nav.style.display = "";
      nav.style.maxHeight = "";
      nav.style.overflowY = "";
      const icon = button.querySelector(".toggle-icon");
      if (icon) icon.textContent = "☰";
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind, { once: true });
  } else {
    bind();
  }
})();
