const fs=require('fs'),vm=require('vm');let folder=fs.existsSync('dist/assets/engine.js')?'dist/':'';let ctx={console,Math,Date};vm.createContext(ctx);vm.runInContext(fs.readFileSync(folder+'assets/data.js','utf8')+'\n'+fs.readFileSync(folder+'assets/engine.js','utf8'),ctx);const E=ctx.Engine;
const limit=Number(process.argv[2]||35),details=[],start=Date.now();
function local(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=E.clamp;
function targets(s){return E.living(s).filter(t=>t.type!=='mine')}
function direct(s){let rank=targets(s).map(t=>({t,v:(t.type==='prism'?90:t.type==='gold'?50:t.type==='surge'?70:t.type==='boss'?100:35)+t.y*.28-t.hp*8+E.living(s).filter(q=>dist(q,t)<90).length*8})).sort((a,b)=>b.v-a.v);let t=rank[0]?.t||E.living(s)[0];if(!t)return -Math.PI/2;let tx=t.x;if(t.type==='mirror'||t.type==='boss'&&t.variant==='bastion'&&t.shield>0){let x1=22-t.x,x2=698-t.x;tx=Math.abs(x1-s.originX)<Math.abs(x2-s.originX)?x1:x2}return clamp(Math.atan2(t.y-s.originY,tx-s.originX),-Math.PI+.28,-.28)}
function simulateShot(s,redirect=false){let used=false,time=0,maxActive=0;for(let i=0;i<1000&&['flight','settle'].includes(s.phase);i++){E.step(s,1/120);maxActive=Math.max(maxActive,s.balls.filter(b=>!b.dead).length);time+=1/120;if(redirect&&s.phase==='flight'&&!used&&time>.68&&s.flux>0){let b=s.balls.find(q=>!q.dead&&q.vy>100)||s.balls.find(q=>!q.dead);if(b){let t=targets(s).sort((a,c)=>((a.type==='boss'?-100:0)+dist(a,b))-((c.type==='boss'?-100:0)+dist(c,b)))[0];if(t&&dist(t,b)>25){E.redirect(s,t.x,t.y);used=true}}}}if(s.phase==='flight'||s.phase==='settle')throw Error('shot failed to settle');return maxActive;}
function smart(s){let choices=[direct(s)];for(let j=0;j<13;j++)choices.push(-Math.PI+.29+j*(Math.PI-.58)/12);let best=choices[0],val=-Infinity;for(let a of choices){let q=JSON.parse(JSON.stringify(s));q.events=[];E.launch(q,0,0,{x:Math.cos(a),y:Math.sin(a)});simulateShot(q,true);let n=(q.score-s.score)+(q.hull-s.hull)*5500+(q.stats.kills-s.stats.kills)*120+(q.stats.bosses-s.stats.bosses)*8000+q.flux*45;if(n>val){val=n;best=a}}return best}
const priority={smart:['key','loop','crown','power','twin','burst','bank','pierce','echo','shield','jackpot','flux','long','salvage','magnet','critical','combo'],direct:['twin','burst','power','shield','key','loop','crown','pierce','bank','flux','echo','jackpot','long','magnet','salvage','critical','combo'],random:['power','shield','long','twin','burst','bank','pierce','key','loop','crown','flux','echo','jackpot','salvage','magnet','critical','combo']};
function run(seed,skill,craft='standard',maxTurn=44,challenge=false){let r=local(seed*43+7),s=E.create(seed,craft,challenge),maxTargets=0,maxBalls=0,eventsMax=0,steps=0,misses=0;
 while(s.turn<=maxTurn&&s.phase!=='over'){
   if(++steps>maxTurn*5)throw Error('loop stuck phase '+s.phase);
   if(s.phase==='upgrade'){let id=priority[skill].find(q=>s.options.includes(q))||s.options[0];if(!E.upgrade(s,id))throw Error('upgrade invalid');continue}
   if(s.phase==='extract'){E.extract(s,false);break}
   if(s.phase!=='aim')throw Error('unexpected phase '+s.phase);
   let a=skill==='smart'?smart(s):skill==='direct'?direct(s):-Math.PI+.29+r()*(Math.PI-.58);
   let before=s.stats.hits;E.launch(s,0,0,{x:Math.cos(a),y:Math.sin(a)});let activePeak=simulateShot(s,skill!=='random');if(s.stats.hits===before)misses++;
   maxTargets=Math.max(maxTargets,E.living(s).length);maxBalls=Math.max(maxBalls,activePeak);eventsMax=Math.max(eventsMax,s.events.length);
   if(!Number.isFinite(s.score)||s.hull<0||s.flux<0||s.flux>s.maxFlux||maxBalls>10)throw Error('invariant broken seed '+seed+' '+JSON.stringify({score:s.score,hull:s.hull,flux:s.flux,maxFlux:s.maxFlux,maxBalls,turn:s.turn}));
   for(let t of s.targets)if(!Number.isFinite(t.x)||!Number.isFinite(t.y)||!Number.isFinite(t.hp))throw Error('nonfinite object');
   s.events=[];
 }
 return {seed,skill,craft,challenge,score:s.score,sector:s.sector,shots:s.stats.shots,hull:s.hull,combo:s.bestCombo,bosses:s.stats.bosses,contracts:s.stats.contracts,extracted:s.extracted,clean:s.cleanExit||false,maxTargets,maxBalls,eventsMax,misses};
}
const sample=(xs,key,q)=>{let a=xs.map(x=>x[key]).sort((a,b)=>a-b);return a[Math.floor((a.length-1)*q)]};
for(let skill of ['random','direct','smart']){for(let i=1;i<=limit;i++){details.push(run(2700+i,skill));if(i%10===0)console.log(skill,i,'/',limit)}}
for(let craft of ['glass','volt'])for(let i=1;i<=8;i++)details.push(run(911+i,'direct',craft));
for(let skill of ['direct','smart'])for(let i=1;i<=12;i++)details.push(run(4100+i,skill,'standard',44,true));let summary=[];for(let [skill,craft,challenge=false] of [['random','standard'],['direct','standard'],['smart','standard'],['direct','glass'],['direct','volt'],['direct','standard',true],['smart','standard',true]]){let a=details.filter(x=>x.skill===skill&&x.craft===craft&&x.challenge===challenge);summary.push({skill,craft,challenge,runs:a.length,medianScore:sample(a,'score',.5),medianSector:sample(a,'sector',.5),medianShots:sample(a,'shots',.5),p10Sector:sample(a,'sector',.10),p90Sector:sample(a,'sector',.9),extracted:a.filter(q=>q.extracted).length,clean:a.filter(q=>q.clean).length,meanBosses: +(a.reduce((n,x)=>n+x.bosses,0)/a.length).toFixed(2),maxTargets:Math.max(...a.map(x=>x.maxTargets)),maxBalls:Math.max(...a.map(x=>x.maxBalls))})}
console.table(summary);let report={elapsedMs:Date.now()-start,summary,details};fs.writeFileSync('tests/balance-report.json',JSON.stringify(report,null,2));console.log('Verified',details.length,'runs',Math.round(report.elapsedMs/1000),'seconds');
