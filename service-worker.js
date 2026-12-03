const CACHE_NAME = "addiba-shell-v76";
const CORE_FILES = [
  "./",
  "./index.html",
  "./turinex-operations.html",
  "./turinex-solutions.html",
  "./turinex-parcours.html",
  "./turinex-engagement.html",
  "./turinex-apropos.html",
  "./turinex-activites.html",
  "./alteva-vision.html",
  "./alteva-studio-web.html",
  "./alteva-outils.html",
  "./alteva-laboratoire-ia.html",
  "./alteva-domaines.html",
  "./alteva-demande.html",
  "./alteva-carnet-recherche.html",
  "./alteva-audit-cybersecurite.html",
  "./alteva-atelier-processus.html",
  "./alteva-atelier-mobile.html",
  "./alteva-apropos.html",
  "./zaamarket-panier.html",
  "./zaamarket-vendeurs.html",
  "./zaamarket-services.html",
  "./zaamarket-categories.html",
  "./zaamarket-apropos.html",
  "./zaamarket-approche.html",
    "./zaamarket-vendeurs-acheteurs.html",
    "./zaamarket-solutions-paiement.html",
    "./zaamarket-developpement-progressif.html",
  "./zaamarket-vetements.html",
  "./zaamarket-chaussures.html",
  "./zaamarket-cosmetiques.html",
  "./zaamarket-accessoires-telephone.html",
  "./marques.html",
  "./domaines.html",
  "./nos-marques.html",
  "./a-propos.html",
  "./mission.html",
  "./projets.html",
  "./contact.html",
  "./connexion.html",
  "./inscription.html",
  "./demande-attente.html",
  "./espace-fondateur.html",
  "./espace-entreprise.html",
  "./zaamarket.html?rev=20261201-separated-pages-2",
  "./zaamarket.html",
  "./alteva.html",
  "./turinex.html",
  "./alteva-espace-client.html",
  "./alteva-gestion.html",
  "./manifest.webmanifest",
  "./icons/addiba-192.png",
  "./icons/addiba-512.png",
  "./src/pwa/addiba-mobile.css",
  "./src/pwa/addiba-pwa.js",
  "./src/pwa/addiba-navigation.css?v=20261202-home-original-menu-1",
  "./src/pwa/addiba-navigation.js?v=20261202-home-original-menu-1",
  "./src/pwa/zaamarket-addiba-platform.css?v=20261201-menu-9",
  "./src/pwa/zaamarket-navigation.css?v=20261201-addiba-1",
  "./src/pwa/zaamarket-navigation.js?v=20261201-menu-top-row-2",
  "./src/pwa/zaamarket-addiba-theme.css?v=20261201-addiba-1",
  "./src/pwa/addiba-brand-polish.css?v=20261201-menu-translucent-green-4",
  "./src/features/auth/auth.css",
  "./src/features/projects/projects.css",
  "./src/features/founder/founder.css?v=20261201-founder-header-center-1",
  "./src/features/company/company.css",
  "./src/features/company/company.js",
  "./icons/addiba-192.svg",
  "./icons/addiba-512.svg",
  "./alteva-espace-travail.html",
  "./attente-validation.html",
  "./dashboard.html",
  "./espace-partenaires.html",
  "./messages.html",
  "./nos-projets.html",
  "./service-worker.js",
  "./src/features/alteva/client-account.js",
  "./src/features/alteva/domain-tools.js",
  "./src/features/alteva/management.js",
  "./src/features/alteva/requests.js",
  "./src/features/alteva/workspace.js",
  "./src/features/auth/auth.js",
  "./src/features/contact/contact.js",
  "./src/features/founder/founder.js",
  "./src/features/founder/people.js",
  "./src/features/projects/public.js",
  "./src/features/turinex/client-account.js",
  "./src/features/turinex/management.js",
  "./src/features/turinex/operations.js",
  "./src/features/turinex/requests.js",
  "./src/features/turinex/operations.js?v=20261201-validation-1",
  "./src/features/turinex/requests.js?v=20261201-service-validation-1",
  "./src/features/zaamarket/orders.js",
  "./src/features/zaamarket/storefront.js",
  "./src/lib/supabase-client.js",
  "./src/lib/supabase-config.js",
  "./supabase.js",
  "./turinex-espace-client.html",
  "./turinex-gestion.html",
  "./zaamarket-commandes.html",
  "./zaamarket-espace-vendeur.html",
  "./zaamarket-gestion.html",
  "./àpropos.html",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Ne jamais mettre en cache les API, l'authentification ou les données privées.
  if (request.method !== "GET" || url.origin !== self.location.origin ||
      url.pathname.includes("/rest/") || url.pathname.includes("/auth/") ||
      url.pathname.includes("/storage/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        return cached || await caches.match("./index.html") ||
          new Response("ADDIBA est temporairement hors connexion. Reconnectez-vous pour actualiser les informations.", {
            status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
      })
    );
    return;
  }

  if (["style", "script", "image", "font"].includes(request.destination)) {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        return cached || new Response("Ressource indisponible hors connexion.", {
          status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      })
    );
  }
});
