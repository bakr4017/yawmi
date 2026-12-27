const CACHE="yawmi-v2-1";
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png",
"./fonts/cairo-arabic-400-normal.woff2","./fonts/cairo-arabic-700-normal.woff2",
"./fonts/cairo-latin-400-normal.woff2","./fonts/cairo-latin-700-normal.woff2"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET") return;
  const url=new URL(req.url);
  if(url.origin!==location.origin) return; // API calls go straight to the network
  e.respondWith(
    caches.match(req,{ignoreSearch:true}).then(hit=>{
      if(hit) return hit;
      return fetch(req).then(res=>{
        const copy=res.clone();
        caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});
        return res;
      }).catch(()=>caches.match("./index.html"));
    })
  );
});
