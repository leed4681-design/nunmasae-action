const fs=require('fs'),vm=require('vm'),assert=require('assert'),root=fs.existsSync('dist/assets/engine.js')?'dist/':'';
let db={};const localStorage={getItem:k=>db[k]??null,setItem:(k,v)=>db[k]=v};
const ctx=vm.createContext({console,Math,Date,localStorage,document:{getElementById:()=>null}});
vm.runInContext(['data.js','engine.js','learn.js'].map(f=>fs.readFileSync(root+'assets/'+f,'utf8')).join('\n')+'\nglobalThis.L=LEARN;globalThis.D=DATA;',ctx);
const E=ctx.Engine,L=ctx.L;
function shot(index,coords,redirect=false){
 let s=L.practice(index),t=L.lessonState(index);assert(E.launch(s,...coords));let holdSeen=false,blockSeen=false,max=1000;
 for(let i=0;i<max&&!t.success&&!t.failed;i++){
  L.inspectLesson(t,s,s.events);if(t.index===1&&t.step==='hold'&&!t.redirect){
   holdSeen=true;assert(!L.canStep(t,s,null),'flight freezes without pointer');assert(!L.holdRelease(t,100),'short tap should not redirect');assert(s.flux===3);assert(L.holdRelease(t,350),'long hold accepted');
   assert(E.redirect(s,286,215));L.inspectLesson(t,s,s.events);assert(t.redirect,'redirect event must resume physics')
  }
  s.events=[];E.step(s,1/120);L.inspectLesson(t,s,s.events);if(s.stats.blocks)blockSeen=true;
 }
 return{s,t,holdSeen,blockSeen}
}
let q=shot(0,[103,343]);assert(q.t.failed&&q.s.hull===4&&q.t.mineHit);q=shot(0,[180,235]);assert(q.t.success&&q.s.stats.safeMines===1&&q.s.hull===5);
q=shot(1,[180,175],true);assert(q.t.success&&q.holdSeen&&q.s.stats.redirects===1&&q.s.stats.vaults===1);
q=shot(2,[220,200]);assert(q.t.failed&&q.blockSeen);
q=shot(2,[11,376]);assert(q.t.success&&q.s.stats.banks===1);
assert(!L.profile.done);assert(Object.keys(db).length===0);L.complete();assert(L.profile.done&&Object.keys(db).length===1);
let s=E.create(44);s.mods.pierce=1;assert(L.moduleEffect(s,'twin').activate);assert(L.moduleEffect(s,'twin').context.includes('1 → 2'));
for(let u of ctx.D.upgrades){let q=L.moduleEffect(s,u.id);assert(q.context&&q.context.length>4,u.id)}
for(let v of ['prism','gold','mine','mirror','repair','surge','glass','armor','bastion','recycler','eater'])assert(L.tiles[v].tip&&L.tiles[v].short,v)
for(let v of ['bastion','recycler','eater']){let b=E.add(s,'boss',100,100,10);b.variant=v;assert(L.tipText(b).k===v)}
console.log('PASS practice prism/safe mine, freeze/short tap/350ms long hold, mirror rejection/bank success, local-only learning state, all 20 module effects, 11 tile/boss tips.');
