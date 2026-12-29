// Static hosting only. ZIP/file:// never needs a service worker.
const PREFIX='rico-riot-release:'+self.registration.scope+':';const CACHE=PREFIX+'20261230-v1.1.0';
const FILES=['./','./index.html','./style.css','./game.js','./manifest.webmanifest','./assets/emblem.svg','./assets/icon-192.png','./assets/icon-512.png','./assets/data.js','./assets/icons.js','./assets/engine.js','./assets/storage.js','./assets/visual.js','./assets/learn.js','./assets/soundbank.js','./assets/musicbank.js','./assets/audio.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;let u=new URL(e.request.url);if(!u.href.startsWith(self.registration.scope))return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok)caches.open(CACHE).then(c=>c.put(e.request,r.clone()));return r}).catch(()=>caches.open(CACHE).then(c=>c.match(e.request).then(r=>r||c.match('./index.html')))));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok)c.put(e.request,res.clone());return res}))));
});
