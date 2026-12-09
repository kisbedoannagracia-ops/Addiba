/* Le bouton « Installer ADDIBA » est réservé exclusivement à la page d'accueil ADDIBA.
   Aucun bouton d'installation ne doit être injecté sur ZAAMARKET ou les autres pages. */
(() => {
  "use strict";
  document.querySelectorAll(".zaamarket-install-button, .addiba-install").forEach(button => button.remove());
})();
