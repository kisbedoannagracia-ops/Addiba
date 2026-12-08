(() => {
  const config = {"key":"intelligence_artificielle","title":"Laboratoire IA","description":"Prépare des instructions, structure des cas d’usage et documente tes expérimentations en intelligence artificielle."};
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
