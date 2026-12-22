/* Flower Guy: lets the game open without a connection once it has been played.
   It always asks the network first, so an update is never missed. */
const BOX='flower-guy';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type=='opaque'){const c=r.clone();caches.open(BOX).then(b=>b.put(e.request,c)).catch(()=>{})}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
