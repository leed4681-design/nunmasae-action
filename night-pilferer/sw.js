'use strict';
// Package-owned cache; sibling GitHub Pages projects are intentionally untouched. New versions wait until old clients close.
const PREFIX='night-pilferer:'+new URL(self.registration.scope).pathname+':',
CACHE=PREFIX+"9ae03c3de630", FILES=["./index.html", "./style.css", "./game.js", "./manifest.webmanifest", "./assets/audio.js", "./assets/blade.webp", "./assets/bomb.webp", "./assets/chest.webp", "./assets/coin.webp", "./assets/cover-hero.webp", "./assets/cover.webp", "./assets/crypt.webp", "./assets/crystal.webp", "./assets/curse.webp", "./assets/data.js", "./assets/ending-bg-dead.webp", "./assets/ending-bg-extract.webp", "./assets/ending-bg-victory.webp", "./assets/ending-dead.webp", "./assets/ending-extract.webp", "./assets/ending-victory.webp", "./assets/engine.js", "./assets/event-cache.webp", "./assets/event-merchant.webp", "./assets/event-shrine.webp", "./assets/event-well.webp", "./assets/executioner-attack.webp", "./assets/executioner-hurt.webp", "./assets/executioner.webp", "./assets/feather.webp", "./assets/forge.webp", "./assets/garden.webp", "./assets/ghost-attack.webp", "./assets/ghost-hurt.webp", "./assets/ghost.webp", "./assets/guardian-attack.webp", "./assets/guardian-hurt.webp", "./assets/guardian.webp", "./assets/guardianboss-attack.webp", "./assets/guardianboss-hurt.webp", "./assets/guardianboss-phase.webp", "./assets/guardianboss.webp", "./assets/heal.webp", "./assets/hourglass.webp", "./assets/icon-192.png", "./assets/icon-32.png", "./assets/icon-512.png", "./assets/keeper-attack.webp", "./assets/keeper-hurt.webp", "./assets/keeper-idle.webp", "./assets/keeper-win.webp", "./assets/key.webp", "./assets/mimic-attack.webp", "./assets/mimic-hurt.webp", "./assets/mimic.webp", "./assets/mirror-attack.webp", "./assets/mirror-hurt.webp", "./assets/mirror.webp", "./assets/moth-attack.webp", "./assets/moth-hurt.webp", "./assets/moth.webp", "./assets/mothboss-attack.webp", "./assets/mothboss-hurt.webp", "./assets/mothboss-phase.webp", "./assets/mothboss.webp", "./assets/music-boss.mp3", "./assets/music-deep.mp3", "./assets/music-menu.mp3", "./assets/music.mp3", "./assets/palace.webp", "./assets/relic-blood.webp", "./assets/relic-chain.webp", "./assets/relic-compass.webp", "./assets/relic-contract.webp", "./assets/relic-dance.webp", "./assets/relic-fang.webp", "./assets/relic-gamble.webp", "./assets/relic-heart.webp", "./assets/relic-key.webp", "./assets/relic-leaf.webp", "./assets/relic-map.webp", "./assets/relic-moon.webp", "./assets/relic-oil.webp", "./assets/relic-parry.webp", "./assets/relic-plate.webp", "./assets/relic-purse.webp", "./assets/relic-rune.webp", "./assets/relic-short.webp", "./assets/relic-smoke.webp", "./assets/relic-step.webp", "./assets/relic-vault.webp", "./assets/relic-vial.webp", "./assets/relic-ward.webp", "./assets/relic-whisper.webp", "./assets/sfx/attack.mp3", "./assets/sfx/block.mp3", "./assets/sfx/bomb.mp3", "./assets/sfx/chain.mp3", "./assets/sfx/click.mp3", "./assets/sfx/coin.mp3", "./assets/sfx/heal.mp3", "./assets/sfx/hurt.mp3", "./assets/sfx/lose.mp3", "./assets/sfx/phase.mp3", "./assets/sfx/select.mp3", "./assets/sfx/skill.mp3", "./assets/sfx/synergy.mp3", "./assets/sfx/win.mp3", "./assets/shade-attack.webp", "./assets/shade-hurt.webp", "./assets/shade.webp", "./assets/shadow-attack.webp", "./assets/shadow-hurt.webp", "./assets/shadow-idle.webp", "./assets/shadow-win.webp", "./assets/shield.webp", "./assets/spore-attack.webp", "./assets/spore-hurt.webp", "./assets/spore.webp", "./assets/storage.js", "./assets/thief-attack.webp", "./assets/thief-hurt.webp", "./assets/thief-idle.webp", "./assets/thief-win.webp", "./assets/thief.webp", "./assets/wolf-attack.webp", "./assets/wolf-hurt.webp", "./assets/wolf.webp", "./assets/wolfboss-attack.webp", "./assets/wolfboss-hurt.webp", "./assets/wolfboss-phase.webp", "./assets/wolfboss.webp"];
const ROOT=new URL('./',self.registration.scope).href;
const URLS=new Set(FILES.map(f=>new URL(f,ROOT).href));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(new URL(f,ROOT),{cache:'reload'})))))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function cachedResponse(cache,req,key){
 const res=await cache.match(key);
 if(!res)return fetch(req);
 const range=req.headers.get('Range');
 if(!range)return res;
 const m=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!m||(!m[1]&&!m[2]))return fetch(req);
 const buf=await res.arrayBuffer(),total=buf.byteLength;
 let a=m[1]?Number(m[1]):Math.max(0,total-Number(m[2]));
 let b=m[1]?(m[2]?Math.min(total-1,Number(m[2])):total-1):total-1;
 if(a>=total||a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
 return new Response(buf.slice(a,b+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'application/octet-stream','Content-Length':String(b-a+1),'Content-Range':'bytes '+a+'-'+b+'/'+total,'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==location.origin)return;
 url.hash='';url.search='';
 if(req.mode==='navigate'&&(url.href===ROOT||url.href===new URL('index.html',ROOT).href)){
  event.respondWith(caches.open(CACHE).then(c=>cachedResponse(c,req,new URL('index.html',ROOT).href)));return
 }
 if(URLS.has(url.href))event.respondWith(caches.open(CACHE).then(c=>cachedResponse(c,req,url.href)));
});
