const fs=require('fs'),vm=require('vm'),assert=require('assert');let folder=fs.existsSync('dist/assets/engine.js')?'dist/':'';let cx={Math,Date,console};vm.createContext(cx);vm.runInContext(fs.readFileSync(folder+'assets/data.js','utf8')+'\n'+fs.readFileSync(folder+'assets/engine.js','utf8'),cx);const E=cx.Engine;
let seeds=Number(process.argv[2]||500),runs=0,shots=0,steps=0,maxTargets=0,maxBalls=0,maxEvents=0,exits=0,deaths=0,turnCap=0;let started=Date.now();
for(let seed=1;seed<=seeds;seed++){
 let s=E.create(seed*1013,seed%3===0?'glass':seed%3===1?'standard':'volt',seed%5===0),rng=seed;
 let rand=()=>{rng=(rng*1664525+1013904223)>>>0;return rng/4294967296};
 for(let turn=0;turn<55&&s.phase!=='over';turn++){
  if(s.phase==='extract'){if(seed%2)E.extract(s,true);else{E.extract(s,false);break}}
  if(s.phase==='upgrade'){if(s.rerolls>0&&rand()<.25)E.reroll(s);assert(E.upgrade(s,s.options[Math.floor(rand()*s.options.length)]),'upgrade');}
  let target=E.living(s)[Math.floor(rand()*E.living(s).length)];let p=target?{x:target.x,y:target.y}:{x:180,y:100};
  assert(E.launch(s,p.x,p.y),'launch failed');shots++;
  let red=0;
  for(let i=0;i<1200&&s.phase!=='aim'&&s.phase!=='upgrade'&&s.phase!=='over'&&s.phase!=='extract';i++){
   E.step(s,1/120);steps++;maxBalls=Math.max(maxBalls,s.balls.filter(b=>!b.dead).length);maxTargets=Math.max(maxTargets,s.targets.length);maxEvents=Math.max(maxEvents,s.events.length);
   if(s.phase==='flight'&&s.flux>0&&i>45&&i%50===0&&red<3&&rand()<.6){E.redirect(s,rand()*360,40+rand()*450);red++}
   assert(s.balls.every(b=>[b.x,b.y,b.vx,b.vy].every(Number.isFinite)),'ball nan');
   assert(s.balls.filter(b=>!b.dead).length<=10,'active ball cap');
  }
  assert(!['flight','settle'].includes(s.phase),'stuck shot');
  assert(Number.isFinite(s.score)&&s.score>=0&&s.hull>=0&&s.hull<=s.maxHull&&s.flux>=0&&s.flux<=s.maxFlux,'state');
  assert(s.targets.every(t=>[t.x,t.y,t.hp,t.r].every(Number.isFinite)),'target nan');s.events=[];
 }
 runs++;if(s.extracted)exits++;else if(s.hull<=0)deaths++;else turnCap++;
 if(seed%100===0)console.log(seed,'/',seeds);
}
let result={runs,shots,steps,maxTargets,maxBalls,maxEvents,exits,deaths,turnCap,elapsedMs:Date.now()-started};console.log(JSON.stringify(result,null,2));fs.writeFileSync('tests/stress-report.json',JSON.stringify(result,null,2));
let s=E.create(1);assert(E.launch(s,NaN,NaN));assert(!E.redirect(s,NaN,3));for(let i=0;i<600;i++)E.step(s,1/120);assert(Number.isFinite(s.score));console.log('Malformed pointer and dt guards pass');
