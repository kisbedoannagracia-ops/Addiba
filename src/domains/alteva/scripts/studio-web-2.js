(() => {
  const config = {"key":"developpement_web","title":"Studio Web","description":"Conçois et teste des interfaces web dans un espace dédié à tes projets HTML, CSS et JavaScript."};
  document.body.dataset.altevaTool = config.key;
  document.title = "ALTEVA | " + config.title;
  const setText = (selector, value) => { const node = document.querySelector(selector); if (node) node.textContent = value; };
  setText("#workspace-heading", config.title);
  setText("#workspace-intro", config.description + " Tes travaux restent séparés des autres laboratoires ALTEVA.");
  setText("#auth h2", "Accéder à " + config.title);
  setText("#auth p", "Connecte-toi avec ton compte ADDIBA pour retrouver les travaux enregistrés dans cet espace.");
  setText("#auth a.btn", "Se connecter à cet espace");
  setText("header strong", "ALTEVA · " + config.title.toUpperCase());
  setText("#domain-tag", config.title.toUpperCase());
  setText("#tool-title", config.title);
})();
