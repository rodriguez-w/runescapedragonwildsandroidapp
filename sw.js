const VERSION='dw-v1';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  const remote=url.hostname==='dragonwilds.runescape.wiki';
  if(remote){
    // Wiki (API e imágenes): red primero, caché si no hay conexión
    e.respondWith(fetch(req).then(r=>{
      const copy=r.clone();
      caches.open(VERSION).then(c=>c.put(req,copy));
      return r;
    }).catch(()=>caches.match(req)));
  }else if(url.origin===location.origin){
    // App: caché primero, y se refresca en segundo plano
    e.respondWith(caches.match(req).then(hit=>{
      const net=fetch(req).then(r=>{caches.open(VERSION).then(c=>c.put(req,r.clone()));return r}).catch(()=>hit);
      return hit||net;
    }));
  }
});
