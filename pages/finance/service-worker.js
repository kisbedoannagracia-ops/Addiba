const CACHE = "addiba-finance-shell-v35";
const FILES = [
  "/Addiba/pages/finance/administration.html",
  "/Addiba/pages/finance/aide.html",
  "/Addiba/pages/finance/assistant.html",
  "/Addiba/pages/finance/beneficiaires.html",
  "/Addiba/pages/finance/budgets.html",
  "/Addiba/pages/finance/business.html",
  "/Addiba/pages/finance/cards.html",
  "/Addiba/pages/finance/connexion.html",
  "/Addiba/pages/finance/depenses.html",
  "/Addiba/pages/finance/espace.html",
  "/Addiba/pages/finance/factures.html",
  "/Addiba/pages/finance/index.html",
  "/Addiba/pages/finance/inscription.html",
  "/Addiba/pages/finance/mot-de-passe.html",
  "/Addiba/pages/finance/offres.html",
  "/Addiba/pages/finance/organisations.html",
  "/Addiba/pages/finance/pay.html",
  "/Addiba/pages/finance/profil.html",
  "/Addiba/pages/finance/rapports.html",
  "/Addiba/pages/finance/securite.html",
  "/Addiba/pages/finance/transferts.html",
  "/Addiba/pages/finance/wallet.html",
  "/Addiba/pages/finance/zones.html",
  "/Addiba/pages/finance/manifest.webmanifest",
  "/Addiba/pages/finance/icon.svg",
  "/Addiba/src/domains/finance/styles/app.css",
  "/Addiba/src/domains/finance/navigation.js",
  "/Addiba/src/domains/finance/password-toggle.js",
  "/Addiba/src/domains/finance/modules.js",
  "/Addiba/src/domains/finance/workspace.js",
  "/Addiba/src/domains/finance/assistant.js",
  "/Addiba/src/domains/finance/client.js",
  "/Addiba/src/domains/finance/data/regions.js",
  "/Addiba/src/domains/finance/data/account-types.js",
  "/Addiba/src/domains/finance/data/account-rules.js",
  "/Addiba/src/core/supabase-config.js",
  "/Addiba/icons/addiba-192.svg",
  "/Addiba/icons/addiba-512.svg",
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
    }).catch(async () => await caches.match(request) || caches.match("/Addiba/pages/finance/index.html")));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); }
    return response;
  })));
});
