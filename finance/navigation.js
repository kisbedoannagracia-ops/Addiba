(() => {
  const header=document.querySelector("header.top");
  if(!header||header.querySelector("nav"))return;
  const links=[
    ["Accueil","index.html"],["Mon espace","espace.html"],["Portefeuille","wallet.html"],
    ["PAY","pay.html"],["CARDS","cards.html"],["BUSINESS","business.html"],
    ["Organisations","organisations.html"],["Offres","offres.html"],["Pays et zones","zones.html"],
    ["Profil","profil.html"],["Sécurité","securite.html"],["Aide","aide.html"]
  ];
  const current=location.pathname.split("/").pop()||"index.html";
  if(current==="administration.html")links.splice(9,0,["Administration","administration.html"]);
  const nav=document.createElement("nav");
  nav.className="finance-nav";
  nav.setAttribute("aria-label","Navigation ADDIBA FINANCE");
  for(const [label,file] of links){
    const a=document.createElement("a");a.href="./"+file;a.textContent=label;
    if(file===current)a.setAttribute("aria-current","page");
    nav.append(a);
  }
  header.append(nav);
})();