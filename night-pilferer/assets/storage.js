'use strict';
// Storage validation and settlement are kept independent of the DOM.
const VaultStorage=(()=>{
const D=typeof module!=='undefined'?require('./data.js'):globalThis.DATA;const Engine=typeof module!=='undefined'?require('./engine.js'):globalThis.E;
const heroIds=D.heroes.map(x=>x.id), modes=['normal','daily','hard','endless'];
const relicIds=D.relics.map(x=>x.id),masteryIds=D.masteries.map(x=>x.id),enemyIds=Object.keys(D.enemies);
const badgeIds=['first','deep','crown','rich','chain','risk','combo','endless','shadowWin','keeperWin','hardWin','dailyWin','allEvents','allRelics','masterBuild','deepNight'];
const unique=(a,ids)=>Array.isArray(a)?[...new Set(a.filter(x=>ids.includes(x)))]:[];
const integer=(n,a=0,b=1e12,f=a)=>Number.isFinite(n)?Math.max(a,Math.min(b,Math.floor(n))):f;
const id=()=>{try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch{}return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)};
const dateKey=()=>{let d=new Date();return String(d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate())};
const cleanDate=x=>typeof x==='string'&&/^\d{8}$/.test(x)?x:'';
const goodId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{5,100}$/.test(x);
function cleanMeta(raw){
let x=raw&&typeof raw==='object'?raw:{};let o={};
for(const k of ['bank','earned','best','runs','wins','dailyBest','bestDepth','contracts','skillTotal','jobsCompleted','eventsSolved'])o[k]=integer(x[k]);
o.upgrades=integer(x.upgrades,0,5);o.sfxVolume=integer(x.sfxVolume,0,100,100);o.musicVolume=integer(x.musicVolume,0,100,100);o.tutorialNext=!!x.tutorialNext;o.hero=heroIds.includes(x.hero)?x.hero:'thief';
if(o.earned<(D.heroes.find(h=>h.id===o.hero)?.unlocked||0))o.hero='thief';
for(const k of ['sound','music','vibration','motion','contrast'])o[k]=typeof x[k]==='boolean'?x[k]:k!=='contrast';
o.jobId=D.jobs.some(j=>j.id===x.jobId)?x.jobId:'';o.dailyDate=cleanDate(x.dailyDate);o.dailyHistory=Array.isArray(x.dailyHistory)?x.dailyHistory.filter(v=>v&&cleanDate(v.date)).map(v=>({date:cleanDate(v.date),score:integer(v.score),depth:integer(v.depth),attempts:integer(v.attempts,0,10000,0),wins:integer(v.wins),legacy:!!v.legacy})).sort((a,b)=>b.date.localeCompare(a.date)).filter((v,i,a)=>a.findIndex(z=>z.date===v.date)===i).slice(0,14):[];if(o.dailyDate&&o.dailyBest>0&&!o.dailyHistory.some(r=>r.date===o.dailyDate))o.dailyHistory.push({date:o.dailyDate,score:o.dailyBest,depth:0,attempts:0,wins:0,legacy:true});o.dailyHistory.sort((a,b)=>b.date.localeCompare(a.date));o.dailyHistory=o.dailyHistory.slice(0,14);o.modeRecords={};for(let mode of modes){let r=x.modeRecords?.[mode]||{};o.modeRecords[mode]={score:integer(r.score),depth:integer(r.depth),runs:integer(r.runs),wins:integer(r.wins),bank:integer(r.bank)}}o.heroRecords={};for(let hero of heroIds){let r=x.heroRecords?.[hero]||{};o.heroRecords[hero]={score:integer(r.score),depth:integer(r.depth),runs:integer(r.runs),wins:integer(r.wins),bank:integer(r.bank)}}
o.seenSynergies=unique(x.seenSynergies,D.synergies.map(v=>v.name));
o.seenEvents=unique(x.seenEvents,D.events.map(v=>v.id));o.seenRelics=unique(x.seenRelics,relicIds);o.seenEnemies=unique(x.seenEnemies,enemyIds);o.badges=unique(x.badges,badgeIds);
o.settled=Array.isArray(x.settled)?[...new Set(x.settled.filter(goodId))].slice(-96):[];
return o;
}
function normalize(raw){
if(!raw||typeof raw!=='object')return null;let s=raw.s;
if(!s||typeof s!=='object'||s.version!==1||!heroIds.includes(s.hero)||!modes.includes(s.mode)||!Array.isArray(s.board)||s.board.length!==25||s.board.some(x=>!Object.hasOwn(D.tiles,x))||!s.enemy||!enemyIds.includes(s.enemy.type)||!['play','reward','dead','victory','extract'].includes(s.phase)||!Object.hasOwn(D.zone,s.zone))return null;
let room=integer(s.room,0,9999,-1);if(room<0||!Number.isInteger(s.room)||s.room!==room||s.mode!=='endless'&&room>=12)return null;
if(!Number.isFinite(s.enemy.hp)||!Number.isFinite(s.enemy.maxHp)||s.enemy.maxHp<1||!Number.isFinite(s.hp)||!Number.isFinite(s.maxHp)||s.maxHp<1)return null;
let e={type:s.enemy.type,hp:integer(s.enemy.hp,0,1e12),maxHp:integer(s.enemy.maxHp,1,1e12),atk:integer(s.enemy.atk,0,1e9),armor:integer(s.enemy.armor,0,1e9),phase:s.enemy.phase===2?2:1};e.hp=Math.min(e.hp,e.maxHp);
let o={version:1,runId:goodId(s.runId)?s.runId:id(),dailyDate:cleanDate(s.dailyDate),seed:integer(s.seed,0,0xffffffff),runSeed:integer(s.runSeed,0,0xffffffff,integer(s.seed,0,0xffffffff)),hero:s.hero,mode:s.mode,room,zone:s.zone,phase:s.phase,enemy:e,board:[...s.board],route:s.route==='risk'?'risk':'safe',relics:unique(s.relics,relicIds),mastery:{},marks:Array.isArray(s.marks)?[...new Set(s.marks.filter(i=>Number.isInteger(i)&&i>=0&&i<25))]:[],history:[],contract:null,first:!!s.first,practice:!!s.practice,armed:!!s.armed,jobId:D.jobs.some(j=>j.id===s.jobId)?s.jobId:''};
for(const k of ['gold','score','turn','totalTurns','kills','bestChain','chests','riskRooms','streak','skillUses','contractsDone','roomChests','upgrades','bombsTotal','longChains','bossesKilled'])o[k]=integer(s[k],k==='turn'?1:0,1e12);
o.maxHp=integer(s.maxHp,1,1e9);o.hp=integer(s.hp,0,o.maxHp);o.limit=integer(s.limit,2,9,6);o.heat=integer(s.heat,0,10);o.moon=integer(s.moon,0,6);o.charge=integer(s.charge,0,6);o.armed=o.armed&&o.charge>=6;
for(let k of masteryIds){let n=integer(s.mastery?.[k],0,1000);if(n)o.mastery[k]=n}
if(s.contract&&['strike','guard','loot','chain','bomb'].includes(s.contract.id)){
const c=s.contract;const labels={strike:'한 번에 피해 30+',guard:'한 번에 방어 12+',loot:'한 번에 금화 25+',chain:'4개 연속 연결',bomb:'폭발로 6칸 이상 제거'};const targets={strike:30,guard:12,loot:25,chain:4,bomb:6};
o.contract={id:c.id,label:labels[c.id],target:targets[c.id],reward:integer(c.reward,0,1e8,12+room*2),done:!!c.done}}
o.events=Array.isArray(s.events)?s.events.filter(v=>v&&Number.isInteger(v.room)&&v.room>=0&&v.room<=room&&D.events.some(e=>e.id===v.eventId&&e.options.some(q=>q.id===v.optionId))).filter((v,i,a)=>a.findIndex(z=>z.room===v.room)===i).slice(-1000).map(v=>({room:v.room,eventId:v.eventId,optionId:v.optionId,...(relicIds.includes(v.relicId)?{relicId:v.relicId}:{})})):[];
if(Array.isArray(s.history))o.history=s.history.slice(-500).filter(x=>x&&typeof x==='object').map(x=>({room:integer(x.room),turns:integer(x.turns),hp:integer(x.hp),gold:integer(x.gold),route:x.route==='risk'?'risk':'safe',enemy:enemyIds.includes(x.enemy)?x.enemy:''}));
if(o.phase==='play'&&(o.hp<=0||e.hp<=0))return null;
if(o.mode==='daily'&&!o.dailyDate)o.dailyDate=dateKey();
let choices=unique(raw.choices,[...relicIds,...masteryIds]).filter(x=>!o.relics.includes(x)).slice(0,3);
return {s:o,choices};
}
function settle(meta,state,kind,now=dateKey()){
if(!goodId(state.runId))state.runId=id();
let m=cleanMeta(meta),dead=kind==='dead',win=kind==='victory',job=Engine.jobProgress(state),jobBonus=!dead&&job?.ready?job.job.bonus:0,amount=(dead?Math.floor(state.gold*.25):state.gold)+jobBonus,earned=[];
if(m.settled.includes(state.runId))return{meta:m,amount,earned,jobBonus,already:true};
m.bank+=amount;m.earned+=amount;m.best=Math.max(m.best,state.score);m.runs++;if(win)m.wins++;if(jobBonus)m.jobsCompleted=(m.jobsCompleted||0)+1;
let activeSy=D.synergies.filter(q=>q.ids.every(id=>state.relics.includes(id))).map(q=>q.name);
m.seenSynergies=[...new Set([...m.seenSynergies,...activeSy])];m.seenRelics=[...new Set([...m.seenRelics,...state.relics])];m.seenEvents=[...new Set([...m.seenEvents,...(state.events||[]).map(x=>x.eventId)])];m.eventsSolved+=(state.events||[]).filter(x=>x.optionId!=='leave').length;
let hr=m.heroRecords[state.hero];if(hr){hr.score=Math.max(hr.score,state.score);hr.depth=Math.max(hr.depth,state.kills);hr.runs++;hr.wins+=win?1:0;hr.bank=Math.max(hr.bank,amount)}
for(let [b,ok] of [['first',state.kills>=1],['deep',state.kills>=4],['crown',win],['rich',amount>=300],['chain',state.bestChain>=5],['risk',state.riskRooms>=3],['combo',(state.contractsDone||0)>=6],['endless',state.mode==='endless'&&state.kills>=16],['shadowWin',win&&state.hero==='shadow'],['keeperWin',win&&state.hero==='keeper'],['hardWin',win&&state.mode==='hard'],['dailyWin',win&&state.mode==='daily'],['allEvents',m.seenEvents.length>=D.events.length],['allRelics',m.seenRelics.length>=D.relics.length],['masterBuild',activeSy.length>=4],['deepNight',state.mode==='endless'&&state.kills>=30]])if(ok&&!m.badges.includes(b)){m.badges.push(b);earned.push(b)}
let mr=m.modeRecords[state.mode];if(mr){mr.score=Math.max(mr.score,state.score);mr.depth=Math.max(mr.depth,state.kills);mr.runs++;mr.wins+=win?1:0;mr.bank=Math.max(mr.bank,amount)}m.bestDepth=Math.max(m.bestDepth,state.kills);m.contracts+=state.contractsDone||0;m.skillTotal+=state.skillUses||0;
if(state.mode==='daily'){let d=cleanDate(state.dailyDate)||cleanDate(now);if(d>=m.dailyDate){if(d!==m.dailyDate)m.dailyBest=0;m.dailyDate=d;m.dailyBest=Math.max(m.dailyBest,state.score)}let r=m.dailyHistory.find(v=>v.date===d);if(!r){r={date:d,score:0,depth:0,attempts:0,wins:0};m.dailyHistory.push(r)}r.score=Math.max(r.score,state.score);r.depth=Math.max(r.depth,state.kills);r.attempts++;if(win)r.wins++;m.dailyHistory.sort((a,b)=>b.date.localeCompare(a.date));m.dailyHistory=m.dailyHistory.slice(0,14)}
m.settled=[...m.settled,state.runId].slice(-96);return{meta:m,amount,earned,jobBonus,already:false};
}
const BACKUP_FORMAT='night-pilferer-save';
function backup(meta,run=null){return {format:BACKUP_FORMAT,version:1,savedAt:new Date().toISOString(),meta:cleanMeta(meta),run:run?normalize(run):null}}
function readBackup(input){
 try{if(typeof input==='string'){if(input.length>1024*1024)return null;input=JSON.parse(input)}
  if(!input||input.format!==BACKUP_FORMAT||input.version!==1||!input.meta||typeof input.meta!=='object'||Array.isArray(input.meta)||!Object.hasOwn(input,'run'))return null;
  let run=input.run===null?null:normalize(input.run);if(input.run!==null&&!run)return null;
  return{meta:cleanMeta(input.meta),run};
 }catch{return null}
}
return{cleanMeta,normalize,settle,id,dateKey,backup,readBackup};
})();
if(typeof module!=='undefined')module.exports=VaultStorage;else globalThis.VaultStorage=VaultStorage;
