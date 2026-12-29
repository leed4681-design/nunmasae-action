// Scope-local service worker lifecycle mock. This validates the cache logic, not an installed browser PWA.
const fs=require('fs'),vm=require('vm'),assert=require('assert');const root=fs.existsSync('dist/sw.js')?'dist/':'';
let cacheStores=new Map(),requests=[],handlers={},claimed=false,skipped=false;
class Cache{
 constructor(){this.entries=new Map()}
 async addAll(paths){for(let p of paths){let file=p==='./'?'index.html':p.replace(/^\.\//,'');assert(fs.existsSync(root+file),'Missing cache file '+file);this.entries.set(p,{ok:true,url:p,clone(){return this}})}}
 async put(k,res){this.entries.set(typeof k==='string'?k:k.url,res)}
 async match(k){return this.entries.get(typeof k==='string'?k:k.url)||undefined}
}
let other='rico-riot-release:https://example.test/other/:old';cacheStores.set(other,new Cache());cacheStores.set('unrelated-cache',new Cache());let old='rico-riot-release:https://example.test/games/riot/:old';cacheStores.set(old,new Cache());
let failNetwork=false;
const context={URL,Promise,console,self:{registration:{scope:'https://example.test/games/riot/'},location:{origin:'https://example.test'},skipWaiting:async()=>{skipped=true},clients:{claim:async()=>{claimed=true}},addEventListener:(k,h)=>handlers[k]=h},caches:{open:async(k)=>{if(!cacheStores.has(k))cacheStores.set(k,new Cache());return cacheStores.get(k)},keys:async()=>[...cacheStores.keys()],delete:async k=>cacheStores.delete(k)},fetch:async req=>{requests.push(req.url);if(failNetwork)throw Error('offline');return {ok:true,url:req.url,clone(){return this}}}};
vm.createContext(context);vm.runInContext(fs.readFileSync(root+'sw.js','utf8'),context);
async function lifecycle(k){let p;handlers[k]({waitUntil:x=>p=x});await p}
async function fetchEvent(req){let p;handlers.fetch({request:req,respondWith:x=>p=x});return p?await p:null}
(async()=>{await lifecycle('install');assert(skipped);await lifecycle('activate');assert(claimed);assert(!cacheStores.has(old));assert(cacheStores.has(other)&&cacheStores.has('unrelated-cache'),'other scopes preserved');
let nav={url:'https://example.test/games/riot/index.html',mode:'navigate',method:'GET'};let a=await fetchEvent(nav);assert(a.ok);failNetwork=true;let b=await fetchEvent(nav);assert(b.ok,'cached navigation');
let cold={url:'https://example.test/games/riot/unknown-page',mode:'navigate',method:'GET'};let c=await fetchEvent(cold);assert(c.ok,'offline index fallback');
let otherSite=await fetchEvent({url:'https://example.test/other/index.html',mode:'navigate',method:'GET'});assert(otherSite===null,'no interception outside scope');
let foreign=await fetchEvent({url:'https://other.test/a',method:'GET',mode:'cors'});assert(foreign===null,'no cross-origin requests intercepted');
console.log('PASS SW install files, per-scope cache activation, online navigation, offline navigation/offline index fallback, scope/foreign guards');})().catch(e=>{console.error(e);process.exitCode=1});
