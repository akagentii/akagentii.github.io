// Erst Netz, sonst Speicher: So kommen Verbesserungen sofort an, und ohne Internet läuft die App trotzdem.
const C="mein-tag-1",D=["./","index.html","waren.js","naehr.js","training.js","coach.js","essen.js","bls.txt","manifest.json","icon-180.png","icon-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(D)))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||!e.request.url.startsWith(self.registration.scope))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
