const CACHE = "addiba-finance-shell-v29";
const FILES = ["./","./index.html","./inscription.html","./connexion.html","./mot-de-passe.html","./espace.html","./profil.html","./wallet.html","./pay.html","./cards.html","./business.html","./assistant.html","./transferts.html","./beneficiaires.html","./factures.html","./budgets.html","./depenses.html","./rapports.html","./organisations.html","./offres.html","./zones.html","./administration.html","./securite.html","./aide.html","./app.css","./navigation.js","./manifest.webmanifest","./icon.svg","./finance-client.js","./modules.js","./workspace.js","./assistant.js","../src/lib/supabase-config.js","../icons/addiba-192.svg?v=3","../icons/addiba-512.svg?v=3","./data/regions.js","./data/account-types.js","./data/account-rules.js"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("addiba-finance-shell-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=="GET"||url.origin!==self.location.origin)return;
  if(request.mode==="navigate"){
    event.respondWith(fetch(request).then(response=>{
      if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
      return response;
    }).catch(async()=>await caches.match(request)||caches.match("./index.html")));
    return;
  }
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
    if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
    return response;
  })));
});