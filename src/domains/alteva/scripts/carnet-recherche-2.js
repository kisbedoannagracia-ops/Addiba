(() => {
  const config = {"key":"recherche_innovation","title":"Carnet de recherche","description":"Formule des hypothèses, documente tes protocoles et conserve les résultats de tes expériences."};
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
