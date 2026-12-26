// קוד: רשת קודם. תמונות: מהמטמון, ומתרעננות ברקע
const C='doggo-3';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const img=/\.(webp|png)$/.test(u.pathname),put=r=>{if(r.ok&&r.status===200){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r};
  e.respondWith(img?caches.match(e.request).then(h=>{const n=fetch(e.request).then(put);if(h){n.catch(()=>{});return h}return n}):fetch(e.request).then(put).catch(()=>caches.match(e.request,{ignoreSearch:e.request.mode==='navigate'}).then(h=>h||Response.error())))});
