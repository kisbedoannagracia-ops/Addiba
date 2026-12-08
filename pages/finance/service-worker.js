const CACHE = "addiba-finance-shell-v34";
const FILES = [
  "/pages/finance/administration.html",
  "/pages/finance/aide.html",
  "/pages/finance/assistant.html",
  "/pages/finance/beneficiaires.html",
  "/pages/finance/budgets.html",
  "/pages/finance/business.html",
  "/pages/finance/cards.html",
  "/pages/finance/connexion.html",
  "/pages/finance/depenses.html",
  "/pages/finance/espace.html",
  "/pages/finance/factures.html",
  "/pages/finance/index.html",
  "/pages/finance/inscription.html",
  "/pages/finance/mot-de-passe.html",
  "/pages/finance/offres.html",
  "/pages/finance/organisations.html",
  "/pages/finance/pay.html",
  "/pages/finance/profil.html",
  "/pages/finance/rapports.html",
  "/pages/finance/securite.html",
  "/pages/finance/transferts.html",
  "/pages/finance/wallet.html",
  "/pages/finance/zones.html",
  "/pages/finance/manifest.webmanifest",
  "/pages/finance/icon.svg",
  "/src/domains/finance/styles/app.css",
  "/src/domains/finance/navigation.js",
  "/src/domains/finance/modules.js",
  "/src/domains/finance/workspace.js",
  "/src/domains/finance/assistant.js",
  "/src/domains/finance/client.js",
  "/src/domains/finance/data/regions.js",
  "/src/domains/finance/data/account-types.js",
  "/src/domains/finance/data/account-rules.js",
  "/src/core/supabase-config.js",
  "/icons/addiba-192.svg",
  "/icons/addiba-512.svg",
];

self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("addiba-finance-shell-") && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener("fetch", event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); }
      return response;
    }).catch(async () => await caches.match(request) || caches.match("/pages/finance/index.html")));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); }
    return response;
  })));
});
