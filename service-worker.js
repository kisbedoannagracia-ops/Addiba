const CACHE_NAME = "addiba-shell-v77";
const CORE_FILES = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/service-worker.js",
  "/icons/addiba-192.png",
  "/icons/addiba-512.png",
  "/icons/addiba-192.svg",
  "/icons/addiba-512.svg",
  "/pages/alteva/apropos.html",
  "/pages/alteva/atelier-mobile.html",
  "/pages/alteva/atelier-processus.html",
  "/pages/alteva/audit-cybersecurite.html",
  "/pages/alteva/carnet-recherche.html",
  "/pages/alteva/demande.html",
  "/pages/alteva/domaines.html",
  "/pages/alteva/espace-client.html",
  "/pages/alteva/espace-travail.html",
  "/pages/alteva/gestion.html",
  "/pages/alteva/index.html",
  "/pages/alteva/laboratoire-ia.html",
  "/pages/alteva/outils.html",
  "/pages/alteva/studio-web.html",
  "/pages/alteva/vision.html",
  "/pages/app/dashboard.html",
  "/pages/app/espace-entreprise.html",
  "/pages/app/espace-fondateur.html",
  "/pages/app/espace-partenaires.html",
  "/pages/app/marques.html",
  "/pages/app/messages.html",
  "/pages/auth/attente-validation.html",
  "/pages/auth/connexion.html",
  "/pages/auth/demande-attente.html",
  "/pages/auth/inscription.html",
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
  "/pages/group/a-propos.html",
  "/pages/group/apropos.html",
  "/pages/group/contact.html",
  "/pages/group/domaines.html",
  "/pages/group/finance.html",
  "/pages/group/mission.html",
  "/pages/group/nos-marques.html",
  "/pages/group/nos-projets.html",
  "/pages/group/projets.html",
  "/pages/group/reseau-addiba.html",
  "/pages/turinex/activites.html",
  "/pages/turinex/apropos.html",
  "/pages/turinex/engagement.html",
  "/pages/turinex/espace-client.html",
  "/pages/turinex/gestion.html",
  "/pages/turinex/index.html",
  "/pages/turinex/operations.html",
  "/pages/turinex/parcours.html",
  "/pages/turinex/solutions.html",
  "/pages/zaamarket/accessoires-telephone.html",
  "/pages/zaamarket/approche.html",
  "/pages/zaamarket/apropos.html",
  "/pages/zaamarket/categories.html",
  "/pages/zaamarket/chaussures.html",
  "/pages/zaamarket/commandes.html",
  "/pages/zaamarket/cosmetiques.html",
  "/pages/zaamarket/developpement-progressif.html",
  "/pages/zaamarket/espace-vendeur.html",
  "/pages/zaamarket/gestion.html",
  "/pages/zaamarket/index.html",
  "/pages/zaamarket/panier.html",
  "/pages/zaamarket/services.html",
  "/pages/zaamarket/solutions-paiement.html",
  "/pages/zaamarket/vendeurs-acheteurs.html",
  "/pages/zaamarket/vendeurs.html",
  "/pages/zaamarket/vetements.html",
  "/src/core/supabase-client.js",
  "/src/core/supabase-config.js",
  "/src/domains/alteva/client-account.js",
  "/src/domains/alteva/domain-tools.js",
  "/src/domains/alteva/management.js",
  "/src/domains/alteva/requests.js",
  "/src/domains/alteva/scripts/atelier-mobile-2.js",
  "/src/domains/alteva/scripts/atelier-mobile.js",
  "/src/domains/alteva/scripts/atelier-processus-2.js",
  "/src/domains/alteva/scripts/atelier-processus.js",
  "/src/domains/alteva/scripts/audit-cybersecurite-2.js",
  "/src/domains/alteva/scripts/audit-cybersecurite.js",
  "/src/domains/alteva/scripts/carnet-recherche-2.js",
  "/src/domains/alteva/scripts/carnet-recherche.js",
  "/src/domains/alteva/scripts/laboratoire-ia-2.js",
  "/src/domains/alteva/scripts/laboratoire-ia.js",
  "/src/domains/alteva/scripts/outils.js",
  "/src/domains/alteva/scripts/studio-web-2.js",
  "/src/domains/alteva/scripts/studio-web.js",
  "/src/domains/alteva/styles/atelier.css",
  "/src/domains/alteva/styles/base.css",
  "/src/domains/alteva/styles/espace-client-2.css",
  "/src/domains/alteva/styles/espace-client.css",
  "/src/domains/alteva/styles/espace-travail.css",
  "/src/domains/alteva/styles/gestion-2.css",
  "/src/domains/alteva/styles/gestion.css",
  "/src/domains/alteva/styles/identity.css",
  "/src/domains/alteva/styles/index.css",
  "/src/domains/alteva/styles/outils.css",
  "/src/domains/alteva/workspace.js",
  "/src/domains/app/scripts/dashboard.js",
  "/src/domains/app/scripts/espace-partenaires.js",
  "/src/domains/app/scripts/marques.js",
  "/src/domains/app/scripts/messages.js",
  "/src/domains/app/styles/dashboard.css",
  "/src/domains/app/styles/espace-fondateur.css",
  "/src/domains/app/styles/espace-partenaires.css",
  "/src/domains/app/styles/marques.css",
  "/src/domains/app/styles/messages.css",
  "/src/domains/auth/auth.css",
  "/src/domains/auth/auth.js",
  "/src/domains/auth/scripts/attente-validation.js",
  "/src/domains/auth/styles/attente-validation.css",
  "/src/domains/company/company.css",
  "/src/domains/company/company.js",
  "/src/domains/contact/contact.js",
  "/src/domains/finance/assistant.js",
  "/src/domains/finance/client.js",
  "/src/domains/finance/data/account-rules.js",
  "/src/domains/finance/data/account-types.js",
  "/src/domains/finance/data/regions.js",
  "/src/domains/finance/modules.js",
  "/src/domains/finance/navigation.js",
  "/src/domains/finance/scripts/administration.js",
  "/src/domains/finance/scripts/connexion.js",
  "/src/domains/finance/scripts/espace.js",
  "/src/domains/finance/scripts/index.js",
  "/src/domains/finance/scripts/inscription.js",
  "/src/domains/finance/scripts/mot-de-passe.js",
  "/src/domains/finance/scripts/profil.js",
  "/src/domains/finance/scripts/wallet.js",
  "/src/domains/finance/styles/administration.css",
  "/src/domains/finance/styles/app.css",
  "/src/domains/finance/styles/assistant.css",
  "/src/domains/finance/styles/espace.css",
  "/src/domains/finance/styles/index.css",
  "/src/domains/finance/styles/module.css",
  "/src/domains/finance/styles/offres.css",
  "/src/domains/finance/styles/organisations.css",
  "/src/domains/finance/styles/profil.css",
  "/src/domains/finance/styles/wallet.css",
  "/src/domains/finance/styles/workspace.css",
  "/src/domains/finance/styles/zones.css",
  "/src/domains/finance/workspace.js",
  "/src/domains/founder/founder.css",
  "/src/domains/founder/founder.js",
  "/src/domains/founder/people.js",
  "/src/domains/group/scripts/apropos.js",
  "/src/domains/group/scripts/nos-marques.js",
  "/src/domains/group/scripts/nos-projets.js",
  "/src/domains/group/styles/base.css",
  "/src/domains/group/styles/contact.css",
  "/src/domains/group/styles/domaines-2.css",
  "/src/domains/group/styles/domaines-3.css",
  "/src/domains/group/styles/domaines.css",
  "/src/domains/group/styles/finance.css",
  "/src/domains/group/styles/index.css",
  "/src/domains/group/styles/nos-marques.css",
  "/src/domains/network/network.css",
  "/src/domains/network/network.js",
  "/src/domains/projects/projects.css",
  "/src/domains/projects/public.js",
  "/src/domains/turinex/client-account.js",
  "/src/domains/turinex/management.js",
  "/src/domains/turinex/operations.js",
  "/src/domains/turinex/requests.js",
  "/src/domains/turinex/styles/base.css",
  "/src/domains/turinex/styles/espace-client.css",
  "/src/domains/turinex/styles/gestion.css",
  "/src/domains/turinex/styles/index.css",
  "/src/domains/turinex/styles/operations.css",
  "/src/domains/turinex/styles/parcours.css",
  "/src/domains/turinex/styles/solutions.css",
  "/src/domains/zaamarket/install.js",
  "/src/domains/zaamarket/navigation.js",
  "/src/domains/zaamarket/orders.js",
  "/src/domains/zaamarket/scripts/accessoires-telephone.js",
  "/src/domains/zaamarket/scripts/chaussures.js",
  "/src/domains/zaamarket/scripts/cosmetiques.js",
  "/src/domains/zaamarket/scripts/espace-vendeur.js",
  "/src/domains/zaamarket/scripts/gestion.js",
  "/src/domains/zaamarket/scripts/vetements.js",
  "/src/domains/zaamarket/storefront.js",
  "/src/domains/zaamarket/styles/base-accent.css",
  "/src/domains/zaamarket/styles/base.css",
  "/src/domains/zaamarket/styles/categories.css",
  "/src/domains/zaamarket/styles/category.css",
  "/src/domains/zaamarket/styles/commandes.css",
  "/src/domains/zaamarket/styles/espace-vendeur.css",
  "/src/domains/zaamarket/styles/gestion.css",
  "/src/domains/zaamarket/styles/home.css",
  "/src/domains/zaamarket/styles/index.css",
  "/src/domains/zaamarket/styles/menu-fix.css",
  "/src/domains/zaamarket/styles/navigation.css",
  "/src/domains/zaamarket/styles/panier.css",
  "/src/domains/zaamarket/styles/platform.css",
  "/src/domains/zaamarket/styles/theme.css",
  "/src/shared/pwa/addiba-navigation.js",
  "/src/shared/pwa/addiba-pwa.js",
  "/src/shared/styles/brand-polish.css",
  "/src/shared/styles/layout.css",
  "/src/shared/styles/mobile.css",
  "/src/shared/styles/native.css",
  "/src/shared/styles/navigation.css",
  "/src/shared/styles/unified-identity.css",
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
        return cached || await caches.match("/index.html") ||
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
