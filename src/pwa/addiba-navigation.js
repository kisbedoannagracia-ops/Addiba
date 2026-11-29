(() => {
  const init = () => {
    document.querySelectorAll("header").forEach((header, index) => {
      const nav = header.querySelector(":scope > nav");
      if (!nav || header.querySelector(".menu-toggle, .market-menu-toggle, .addiba-mobile-nav-toggle")) return;
      header.classList.add("addiba-mobile-nav-header");
      nav.classList.add("addiba-mobile-nav-menu");
      if (!nav.id) nav.id = "addiba-mobile-navigation-" + (index + 1);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "addiba-mobile-nav-toggle";
      button.textContent = "☰";
      button.setAttribute("aria-label", "Ouvrir le menu");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", nav.id);
      const close = () => {
        nav.classList.remove("is-open");
        button.textContent = "☰";
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "Ouvrir le menu");
      };
      button.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        button.textContent = open ? "×" : "☰";
        button.setAttribute("aria-expanded", String(open));
        button.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      });
      nav.querySelectorAll("a").forEach(link => link.addEventListener("click", close));
      document.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
      nav.parentNode.insertBefore(button, nav);
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
