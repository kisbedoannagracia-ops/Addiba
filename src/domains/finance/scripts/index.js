if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("/pages/finance/service-worker.js").catch(()=>{}));}
