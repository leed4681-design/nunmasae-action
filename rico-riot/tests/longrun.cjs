const fs=require('fs'),vm=require('vm'),assert=require('assert');let p=fs.existsSync('dist/assets/engine.js')?'dist/':'';let ctx={Math,Date,console};vm.createContext(ctx);vm.runInContext(fs.readFileSync(p+'assets/data.js','utf8')+'\n'+fs.readFileSync(p+'assets/engine.js','utf8'),ctx);let E=ctx.Engine;
let results=[],started=Date.now();
for(let seed=1;seed<=20;seed++){
 let s=E.create(seed*919,'volt');s.endless=true;s.maxHull=s.hull=9;s.maxFlux=s.flux=6;
 // Deliberate QA fixture to reach extreme late states; not a normal gameplay balance claim.
 s.mods={power:3,twin:2,pierce:3,burst:3,bank:3,echo:2,long:2,shield:2,flux:3,magnet:2,combo:3,salvage:2,jackpot:2,critical:2,key:1,loop:1,crown:1};
 let maxT=0,maxB=0,maxS=0,steps=0;
 for(let turn=0;turn<200;turn++){
   if(s.phase==='over'){throw Error('unexpected over at '+s.turn)}if(s.phase==='upgrade'){s.hull=s.maxHull;s.flux=s.maxFlux;E.upgrade(s,s.options[0]);}
   if(s.phase==='extract'){E.extract(s,true);E.upgrade(s,s.options[0])}
   s.hull=s.maxHull;s.flux=s.maxFlux;
   let list=E.living(s);let t=list.sort((a,b)=>(b.type==='boss'?1000:0)+b.y-((a.type==='boss'?1000:0)+a.y))[0];let a=E.launchVector(s,t?.x??180,t?.y??100);assert(E.launch(s,0,0,a));
   for(let i=0;i<1500&&['flight','settle'].includes(s.phase);i++){
     E.step(s,1/120);steps++;maxT=Math.max(maxT,s.targets.length);maxB=Math.max(maxB,s.balls.filter(b=>!b.dead).length);
     if(s.phase==='flight'&&i%90===70&&s.flux>0){let q=E.living(s).find(t=>t.type==='boss')||E.living(s)[0];if(q)E.redirect(s,q.x,q.y)}
     // For QA only, prevent forced damage from stopping the 200-turn memory/number stress.
     if(s.hull<3)s.hull=s.maxHull;
   }
   assert(['aim','upgrade'].includes(s.phase),'late phase stuck');assert(s.targets.every(t=>[t.x,t.y,t.hp].every(Number.isFinite)));assert(Number.isSafeInteger(s.score)&&s.score>=0);assert(s.balls.length<=10);s.events=[];maxS=Math.max(maxS,JSON.stringify(s).length);
 }
 results.push({seed,turn:s.turn,score:s.score,maxTargets:maxT,maxBalls:maxB,maxSerializedBytes:maxS,steps});
}
let out={runs:results.length,elapsedMs:Date.now()-started,maxTurn:Math.max(...results.map(r=>r.turn)),maxTargets:Math.max(...results.map(r=>r.maxTargets)),maxBalls:Math.max(...results.map(r=>r.maxBalls)),maxSerializedBytes:Math.max(...results.map(r=>r.maxSerializedBytes)),physicsSteps:results.reduce((n,v)=>n+v.steps,0),maxScore:Math.max(...results.map(r=>r.score))};console.log(out);fs.writeFileSync('tests/longrun-report.json',JSON.stringify(out,null,2));
