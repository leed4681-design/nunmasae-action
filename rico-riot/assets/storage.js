// Local-only persistence helpers. All checkpoints are committed at safe turn boundaries.
const SAVEUTIL=(()=>{
'use strict';
const KEY='rico-riot-release-v1',VERSION=3;
const safeNumber=n=>Number.isFinite(Number(n))&&Number(n)>=0?Number(n):0;
const dayKey=(date=new Date())=>date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate();
const TYPES=new Set(['glass','armor','gold','mine','prism','boss','mirror','surge','repair']);
function validate(r){
 if(!r||r.version!==VERSION||!r.state||!['normal','daily','riot'].includes(r.mode))return false;
 let q=r.state;
 if(!['aim','upgrade','extract'].includes(q.phase)||!Number.isInteger(q.turn)||q.turn<1||q.turn>50000||q.sector!==1+Math.floor((q.turn-1)/4)||!Number.isFinite(q.score)||q.score<0||!Number.isInteger(q.hull)||q.hull<=0||q.hull>q.maxHull||q.maxHull>9||!Number.isInteger(q.flux)||q.flux<0||q.flux>q.maxFlux||q.maxFlux>9||!Number.isFinite(q.originX)||q.originX<0||q.originX>Engine.W||!Number.isFinite(q.originY)||!Number.isInteger(q.rng)||!Array.isArray(q.targets)||q.targets.length>100||!q.stats||typeof q.stats!=='object'||!q.mods||typeof q.mods!=='object')return false;
 if(!DATA.unlocked.some(x=>x.id===q.craft)||!Number.isInteger(q.maxHull)||q.maxHull<1||!Number.isInteger(q.maxFlux)||q.maxFlux<1||!Number.isInteger(q.uid)||q.uid<0||q.rng<0||q.rng>0xffffffff||!Number.isFinite(q.focusMax)||q.focusMax<=0||!Number.isInteger(q.rerolls)||q.rerolls<0)return false;
 let keys=['shots','hits','kills','redirects','mines','bosses','breaches','banks','safeMines','vaults','contracts','blocks'];
 if(!keys.every(k=>Number.isFinite(q.stats[k])&&q.stats[k]>=0))return false;
 if(q.contract&&(!DATA.contracts.some(c=>c.id===q.contract.id)||!Number.isFinite(q.contract.progress)||!Number.isFinite(q.contract.goal)||q.contract.goal<=0))return false;
 if(!q.targets.every(t=>TYPES.has(t.type)&&Number.isInteger(t.id)&&t.id>0&&t.id<=q.uid&&[t.x,t.y,t.r,t.hp,t.max].every(Number.isFinite)&&t.x>=0&&t.x<=Engine.W&&t.y>=0&&t.y<=Engine.H&&t.r>0&&t.r<50))return false;
 if(!Object.entries(q.mods).every(([id,n])=>DATA.upgrades.some(u=>u.id===id)&&Number.isInteger(n)&&n>=0&&n<1000))return false;
 if(!Object.values(q.stats).every(n=>Number.isFinite(n)&&n>=0))return false;
 if(q.phase==='upgrade'&&(!Array.isArray(q.options)||!q.options.length||!q.options.every(id=>DATA.upgrades.some(u=>u.id===id))))return false;
 if(r.mode==='daily'&&!Number.isInteger(q.dailyKey||q.seed))return false;
 return true;
}
function normalize(raw){
 let r=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},s={best:safeNumber(r.best),riotBest:safeNumber(r.riotBest),unlockScore:safeNumber(r.unlockScore),runs:Math.floor(safeNumber(r.runs)),daily:{},history:[],medals:{},graphics:['auto','high','low'].includes(r.graphics)?r.graphics:'auto',haptics:r.haptics!==false,craft:'standard',resume:null};
 for(let [k,v] of Object.entries(r.daily&&typeof r.daily==='object'&&!Array.isArray(r.daily)?r.daily:{}))if(/^\d{8}$/.test(k)&&Number.isFinite(Number(v))&&Number(v)>=0)s.daily[k]=Number(v);
 for(let k of Object.keys(s.daily).sort().slice(0,-45))delete s.daily[k];
 s.unlockScore=Math.max(s.unlockScore,s.best,s.riotBest,...Object.values(s.daily));
 s.history=(Array.isArray(r.history)?r.history:[]).filter(q=>q&&Number.isFinite(q.score)&&q.score>=0&&Number.isInteger(q.sector)&&q.sector>0&&DATA.unlocked.some(x=>x.id===q.craft)&&['daily','normal','riot'].includes(q.mode)).slice(0,12).map(q=>({score:safeNumber(q.score),sector:q.sector,combo:Math.floor(safeNumber(q.combo)),craft:q.craft,mode:q.mode,bosses:Math.floor(safeNumber(q.bosses)),extracted:!!q.extracted}));
 for(let k of ['chain','boss','escape','bank','score'])s.medals[k]=!!r.medals?.[k];
 if(DATA.unlocked.some(x=>x.id===r.craft&&s.unlockScore>=x.threshold))s.craft=r.craft;
 if(validate(r.resume))s.resume=r.resume;
 return s;
}
function read(){try{return normalize(JSON.parse(localStorage.getItem(KEY)))}catch{return normalize(null)}}
function write(storage){try{localStorage.setItem(KEY,JSON.stringify(storage));return true}catch{return false}}
function high(storage,mode,state=null){return mode==='daily'?storage.daily[state?.dailyKey||dayKey()]||0:mode==='riot'?storage.riotBest:storage.best}
function checkpoint(storage,state,mode){
 if(!state||!['aim','upgrade','extract'].includes(state.phase)||state.hull<=0)return false;
 if(mode==='normal')storage.best=Math.max(storage.best,state.score);if(mode==='riot')storage.riotBest=Math.max(storage.riotBest,state.score);
 storage.unlockScore=Math.max(storage.unlockScore,state.score);
 let copy=JSON.parse(JSON.stringify({...state,events:[],balls:[]}));if(mode==='daily')copy.dailyKey=state.dailyKey||state.seed||dayKey();
 let r={version:VERSION,mode,craft:state.craft,state:copy};
 if(!validate(r))return false;storage.resume=r;return true;
}
function finish(storage,state,mode){
 let key=state.dailyKey||state.seed||dayKey(),prev=mode==='daily'?storage.daily[key]||0:mode==='riot'?storage.riotBest:storage.best,isBest=state.score>(state.recordStart??prev);
 storage.runs++;storage.unlockScore=Math.max(storage.unlockScore,state.score);storage.resume=null;
 storage.history.unshift({score:state.score,sector:state.sector,combo:state.bestCombo,craft:state.craft,mode,bosses:state.stats.bosses,extracted:state.extracted});storage.history=storage.history.slice(0,12);
 if(state.bestCombo>=20)storage.medals.chain=true;if(state.stats.bosses)storage.medals.boss=true;if(state.extracted)storage.medals.escape=true;if(state.stats.banks>=20)storage.medals.bank=true;if(state.score>=25000)storage.medals.score=true;
 if(mode==='daily'){storage.daily[key]=Math.max(prev,state.score);for(let old of Object.keys(storage.daily).sort().slice(0,-45))delete storage.daily[old]}else if(mode==='riot')storage.riotBest=Math.max(prev,state.score);else storage.best=Math.max(prev,state.score);
 return {prev,isBest,key}
}
return{KEY,VERSION,dayKey,normalize,read,write,validate,high,checkpoint,finish};
})();
