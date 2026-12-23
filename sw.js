/* Flower Guy: lets the game open without a connection once it has been played.
   It always asks the network first, so an update is never missed. */
const BOX='flower-guy-2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=BOX).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET'||!e.request.url.startsWith('http'))return;
  /* the page itself is always asked for afresh, or a phone may go on using yesterday's for a while */
  const page=e.request.mode=='navigate';
  e.respondWith((page?fetch(e.request.url,{cache:'no-cache'}).then(r=>r.redirected?Response.redirect(r.url):r):fetch(e.request)).then(r=>{
    if(r.ok||r.type=='opaque'){const c=r.clone();caches.open(BOX).then(b=>b.put(e.request,c)).catch(()=>{})}
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())));
});
