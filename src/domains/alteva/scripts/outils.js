(() => {
  const tool = new URLSearchParams(window.location.search).get("outil");
  const allowed = new Set(["developpement_web","applications_mobiles","intelligence_artificielle","cybersecurite","transformation_numerique","recherche_innovation"]);
  const link = document.querySelector("#auth a.btn");
  if (!link || !allowed.has(tool)) return;
  const destination = new URL("/Addiba/pages/alteva/outils.html", window.location.href);
  destination.searchParams.set("outil", tool);
  const next = destination.pathname.split("/").pop() + destination.search;
  link.href = "/Addiba/pages/auth/connexion.html?next=" + encodeURIComponent(next);
})();
