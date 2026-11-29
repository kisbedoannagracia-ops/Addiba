const CACHE_NAME = "addiba-shell-v36";
const CORE_FILES = [
  "./",
  "./index.html",
  "./a-propos.html",
  "./mission.html",
  "./projets.html",
  "./contact.html",
  "./connexion.html",
  "./inscription.html",
  "./demande-attente.html",
  "./espace-fondateur.html",
  "./espace-entreprise.html",
  "./zaamarket.html",
  "./alteva.html",
  "./turinex.html",
  "./zaamarket-apropos.html",
  "./zaamarket-categories.html",
  "./zaamarket-panier.html",
  "./zaamarket-commandes.html",
  "./zaamarket-approche.html",
  "./zaamarket-services.html",
  "./zaamarket-vendeurs.html",
  "./zaamarket-espace-vendeur.html",
  "./zaamarket-gestion.html",
  "./alteva-apropos.html",
  "./alteva-domaines.html",
  "./alteva-vision.html",
  "./alteva-demande.html",
  "./turinex-apropos.html",
  "./turinex-activites.html",
  "./turinex-engagement.html",
  "./turinex-solutions.html",
  "./turinex-parcours.html",
  "./turinex-espace-client.html",
  "./turinex-gestion.html",
  "./alteva-espace-client.html",
  "./alteva-espace-travail.html",
  "./alteva-outils.html",
  "./src/features/alteva/domain-tools.js",
  "./turinex-operations.html",
  "./src/features/alteva/workspace.js",
  "./src/features/turinex/operations.js",
  "./alteva-gestion.html",
  "./manifest.webmanifest",
  "./src/pwa/addiba-mobile.css",
  "./src/pwa/addiba-brand-polish.css",
  "./src/pwa/addiba-pwa.js",
  "./src/pwa/addiba-navigation.css",
  "./src/pwa/addiba-navigation.js",
  "./src/features/auth/auth.css",
  "./src/features/auth/auth.js",
  "./src/features/projects/projects.css",
  "./src/features/founder/founder.css",
  "./src/features/company/company.css",
  "./src/features/company/company.js",
  "./src/features/alteva/requests.js",
  "./src/features/alteva/client-account.js",
  "./src/features/alteva/management.js",
  "./src/features/turinex/requests.js",
  "./src/features/turinex/client-account.js",
  "./src/features/turinex/management.js",
  "./src/features/zaamarket/storefront.js",
  "./src/features/zaamarket/orders.js",
  "./icons/addiba-192.svg",
  "./icons/addiba-512.svg",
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
        return cached || Response.error();
      })
    );
  }
});
