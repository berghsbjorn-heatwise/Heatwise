const CACHE='heatwise-cache-v19142';
const CORE=['./','./index.html','./manifest.webmanifest'];
const OPTIONAL=['./zibro-lc150.png','./station-nozzle-bg.jpg'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(CORE);await Promise.allSettled(OPTIONAL.map(path=>cache.add(path)));await self.skipWaiting();})());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('heatwise-cache-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),scope=new URL(self.registration.scope);
 // External weather and prices must never be replaced with cached stale replies.
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(req);
   if(response.ok){try{await cache.put(req,response.clone());}catch(_){}return response;}
   if(req.mode!=='navigate'||response.status<500)return response;
  }catch(_){}
  const saved=await cache.match(req);
  if(saved)return saved;
  if(req.mode==='navigate'){const index=await cache.match(new URL('index.html',scope).href);if(index)return index;}
  return Response.error();
 })());
});
