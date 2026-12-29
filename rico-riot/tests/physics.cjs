const fs=require('fs'),vm=require('vm'),assert=require('assert');let p=fs.existsSync('dist/assets/engine.js')?'dist/':'';const ctx={Math,Date,console};vm.createContext(ctx);vm.runInContext(fs.readFileSync(p+'assets/data.js','utf8')+'\n'+fs.readFileSync(p+'assets/engine.js','utf8'),ctx);const E=ctx.Engine;
let count=0,mismatches=[],maxWallError=0;
for(let seed=1;seed<=30;seed++)for(let i=0;i<=36;i++){
 let s=E.create(seed);s.originX=35+((seed*67)%290);let a=-Math.PI+.28+i*(Math.PI-.56)/36,v={x:Math.cos(a),y:Math.sin(a)},preview=E.preview(s,v),q=preview[1];assert(q,'preview endpoint missing');E.launch(s,0,0,v);let ev;
 for(let k=0;k<500&&!ev;k++){E.step(s,1/120);ev=s.events.find(e=>['hit','wall','block'].includes(e.type))}
 if(!ev){mismatches.push({seed,i,why:'no collision'});continue}
 if(q.target!==undefined&&q.target!==null){if(ev.type==='wall'||ev.id!==q.target)mismatches.push({seed,i,expected:q.target,actual:ev.id,type:ev.type})}
 else if(ev.type!=='wall'){mismatches.push({seed,i,expected:'wall',type:ev.type})}
 else maxWallError=Math.max(maxWallError,Math.hypot(q.x-ev.x,q.y-ev.y));
 count++;
}
console.log('First-collision trajectory samples:',count,'mismatches:',mismatches.length,'max wall position error:',maxWallError.toFixed(2),'world px');
console.log('Examples',mismatches.slice(0,5));assert(mismatches.length/count<.035,'prediction mismatch rate > 3.5%');
let s=E.create(1);s.targets=[];s.sector=8;E.add(s,'surge',100,200,2);E.add(s,'surge',170,200,2);let t=E.add(s,'glass',230,300,1),p1=E.pressure(s);E.launch(s,180,5);E.recover(s);assert(Math.abs(t.y-(300+p1.shift))<.01,'predicted pressure must match applied shift');
console.log('PASS exact pressure projection');

let q=E.create(441);q.mods.twin=2;let v={x:.2,y:-Math.sqrt(.96)},pv=E.previewVolley(q,v),actual=E.volley(q,v);assert(pv.length===3);E.launch(q,0,0,v);for(let i=0;i<3;i++){assert(Math.abs(q.balls[i].x-actual[i].x)<1e-6&&Math.abs(q.balls[i].vx/Math.hypot(q.balls[i].vx,q.balls[i].vy)-actual[i].dx)<1e-6);assert(pv[i].points[0].x===actual[i].x)}console.log('PASS twin volley exact origins and directions');
