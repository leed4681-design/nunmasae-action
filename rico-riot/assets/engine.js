(function(root){
'use strict';
const W=360,H=550,R=8,DANGER=461,TOP=37;const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));const hypot=Math.hypot;
function rand(s){s.rng=(s.rng*1664525+1013904223)>>>0;return s.rng/4294967296}
function emit(s,type,args={}){s.events.push({type,...args})}
function create(seed=Date.now(),craft='standard',challenge=false){
 const s={rng:seed>>>0,seed:seed>>>0,craft,challenge:!!challenge,phase:'aim',turn:1,sector:1,hull:5,maxHull:5,flux:1,maxFlux:3,score:0,bestCombo:0,combo:0,carry:0,shotScore:0,chainFlux:0,balls:[],targets:[],mods:{},options:[],events:[],uid:0,originX:W/2,originY:H-31,flight:0,flightMax:2.8,wait:0,stats:{shots:0,hits:0,kills:0,redirects:0,mines:0,bosses:0,breaches:0,banks:0,safeMines:0,vaults:0,contracts:0,blocks:0},lastReturn:W/2,goal:0,after:null,elapsed:0,contract:null,sectorBase:{},sectorJackpot:false,safeCount:0,mineHit:false,pressureExtra:0,shotRedirect:0,focus:0,focusMax:.62,shotKills:0,prismSplit:0,pendingRelic:null,rerolls:1,extracted:false,endless:false};
 if(craft==='glass'){s.maxHull=s.hull=3;s.mods.power=1;s.mods.twin=1}if(craft==='volt'){s.maxHull=s.hull=4;s.flux=3;s.mods.magnet=1}
 if(challenge){s.hull=s.maxHull=Math.max(2,s.maxHull-1);s.flux=Math.min(s.flux,s.maxFlux)}setContract(s);
 // authored opening cluster: two easy glass chains, one explosive mine risk, vault and prism.
 add(s,'glass',66,104,1);add(s,'gold',180,89,2);add(s,'glass',291,104,1);
 add(s,'glass',93,192,1);add(s,'prism',180,170,1);add(s,'glass',267,192,1);
 add(s,'mine',42,266,1);add(s,'glass',125,260,1);add(s,'glass',235,260,1);add(s,'armor',318,266,2);
 return s;
}
function synergy(s,id){let sy=DATA.synergies.find(q=>q.id===id);return !!sy&&sy.requires.every(q=>mod(s,q)>0)}
const size={glass:20,armor:23,gold:23,mine:20,prism:22,boss:39,mirror:22,surge:21,repair:22};
function add(s,type,x,y,hp){let t={id:++s.uid,type,x,y,r:size[type],hp,max:hp,flash:0,dead:false,shield:0,phase:1,variant:null,disabled:0};s.targets.push(t);return t}
function living(s){return s.targets.filter(t=>!t.dead)}
function mod(s,name){return s.mods[name]||0}
function sectorInfo(s){let base=DATA.sectors[(s.sector-1)%DATA.sectors.length];if(s.sector<=DATA.sectors.length)return base;let depth=1+Math.floor((s.sector-1)/DATA.sectors.length);return {...base,name:'심층 '+depth+' · '+(base.name==='신입 금고'?'재조립 금고':base.name),desc:base.name==='신입 금고'?'높아진 압력 속에서 연쇄를 유지해.':base.desc}}
function setContract(s){let possible=s.sector===1?DATA.contracts.filter(x=>x.id==='chain'):DATA.contracts.filter(x=>x.id!=='safe'||s.sector>=3);let q=possible[Math.floor(rand(s)*possible.length)];s.contract={...q,progress:0,done:false};s.sectorBase={...s.stats};s.sectorJackpot=false}
function progress(s,id,n=1){let q=s.contract;if(!q||q.done||q.id!==id)return;q.progress=id==='chain'?Math.max(q.progress,n):q.progress+n;if(q.progress>=q.goal){q.done=true;s.stats.contracts++;if(s.stats.contracts%2===0)s.rerolls=Math.min(3,s.rerolls+1);s.score+=900*s.sector;s.shotScore+=900*s.sector;s.hull=Math.min(s.maxHull,s.hull+1);gainFlux(s,1);emit(s,'contract',{name:q.name,reward:900*s.sector})}}
function gainFlux(s,n){let a=s.flux;s.flux=Math.min(s.maxFlux,s.flux+n);if(s.flux>a)emit(s,'flux',{n:s.flux-a})}
function damageHull(s,n,why){s.hull=Math.max(0,s.hull-n);emit(s,'damage',{n,why});}
function launchVector(s,x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))return{x:0,y:-1};let dx=x-s.originX,dy=y-s.originY;
 // Tap near/below launcher is a safe vertical shot; clamp very shallow shots.
 if(hypot(dx,dy)<16){dx=0;dy=-1}
 if(dy>0)dy=-Math.max(30,dy*.35);
 let a=Math.atan2(dy,dx);a=clamp(a,-Math.PI+.27,-.27);
 return {x:Math.cos(a),y:Math.sin(a)};
}
function addBall(s,x,y,vx,vy,extra={}){
 if(s.balls.filter(b=>!b.dead).length>=10)return null;
 let b={id:++s.uid,x,y,vx,vy,r:R,age:0,dead:false,trail:[],pierce:mod(s,'pierce')*2+(extra.echo&&synergy(s,'swarm')?1:0),lastHit:-1,hitLock:0,echo:false,banked:false,bankPower:false,redirected:false,...extra};s.balls.push(b);return b;
}
function volley(s,vector){let angle=clamp(Math.atan2(vector.y,vector.x),-Math.PI+.27,-.27),count=1+mod(s,'twin');return Array.from({length:count},(_,i)=>{let ang=angle+(i-(count-1)/2)*.14;return{x:s.originX+(i-(count-1)/2)*9,y:s.originY,dx:Math.cos(ang),dy:Math.sin(ang),echo:i!==0}})}
function launch(s,x,y,vector=null){
 if(s.phase!=='aim'||s.hull<=0)return false;
 let a=vector||launchVector(s,x,y);if(!Number.isFinite(a.x)||!Number.isFinite(a.y))return false;
 let angle=Math.atan2(a.y,a.x);angle=clamp(angle,-Math.PI+.27,-.27);
 s.phase='flight';s.combo=0;s.shotScore=0;s.chainFlux=0;s.mineHit=false;s.shotRedirect=0;s.shotKills=0;s.prismSplit=0;s.focus=s.focusMax+.12*mod(s,'long')+(synergy(s,'drive')?.25:0);s.flight=0;s.realFlight=0;s.flightMax=2.75+mod(s,'long')*.45+(synergy(s,'drive')?.25:0);s.balls=[];s.stats.shots++;s.lastReturn=s.originX;
 let sp=480*(1+mod(s,'long')*.06),vectors=volley(s,a);for(let v of vectors)addBall(s,v.x,v.y,v.dx*sp,v.dy*sp,{echo:v.echo});emit(s,'launch',{x:s.originX,y:s.originY,count:vectors.length});return true;
}
function redirect(s,x,y,ballId=null){
 if(s.phase!=='flight'||s.flux<=0||!Number.isFinite(x)||!Number.isFinite(y))return false;
 let b=s.balls.find(b=>b.id===ballId&&!b.dead)||s.balls.filter(b=>!b.dead).sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y))[0];if(!b)return false;
 let dx=x-b.x,dy=y-b.y,l=hypot(dx,dy);if(l<15){let t=living(s).sort((a,c)=>hypot(a.x-b.x,a.y-b.y)-hypot(c.x-b.x,c.y-b.y))[0];if(!t)return false;dx=t.x-b.x;dy=t.y-b.y;l=hypot(dx,dy)||1}
 let sp=550*(1+mod(s,'long')*.05);b.vx=dx/l*sp;b.vy=dy/l*sp;b.banked=true;b.bankPower=true;b.redirected=true;b.hitLock=0;b.lastHit=-1;s.flux--;s.stats.redirects++;s.shotRedirect++;progress(s,'redirect');if(mod(s,'echo')&&s.shotRedirect<=mod(s,'echo')){let a=Math.atan2(b.vy,b.vx);addBall(s,b.x,b.y,Math.cos(a+.25)*sp,Math.sin(a+.25)*sp,{echo:true,banked:true,bankPower:synergy(s,'warp'),redirected:true,lastHit:b.lastHit,hitLock:.08});emit(s,'split',{x:b.x,y:b.y})}s.flight=Math.max(0,s.flight-.48);emit(s,'redirect',{x:b.x,y:b.y,tx:x,ty:y});
 if(mod(s,'magnet'))for(let t of living(s))if(hypot(t.x-b.x,t.y-b.y)<53+mod(s,'magnet')*9)hit(s,t,mod(s,'magnet'),null,'blast',0);
 return true;
}
function escorts(s,boss,types){
 let offsets=[[-82,61],[82,61],[-108,-2],[108,-2],[-68,112],[68,112],[0,120]];
 for(let type of types){let r=size[type],q=offsets.map(([x,y])=>({x:clamp(boss.x+x,28,W-28),y:clamp(boss.y+y,TOP+30,DANGER-60)})).find(p=>living(s).every(t=>hypot(t.x-p.x,t.y-p.y)>t.r+r+6)&&s.balls.every(b=>b.dead||hypot(b.x-p.x,b.y-p.y)>r+b.r+15));if(q){let hp=['prism','mine','repair'].includes(type)?1:type==='armor'?2+Math.floor(s.sector/2):2;add(s,type,q.x,q.y,hp);emit(s,'escort',{x:q.x,y:q.y,color:type})}}
}
function hit(s,t,dmg,b,kind='direct',depth=0){
 if(t.dead||depth>6)return;
 // Shielded machinery rewards bank shots, direction changes and chain damage.
 if((t.type==='mirror'&&!t.opened||t.type==='boss'&&t.variant==='bastion'&&t.shield>0)&&kind==='direct'&&!b?.banked){s.stats.blocks++;t.flash=.10;if(t.type==='mirror'&&mod(s,'key')){t.opened=true;emit(s,'shieldBreak',{x:t.x,y:t.y,shield:0})}else emit(s,'block',{id:t.id,x:t.x,y:t.y,color:t.type,reason:'bank'});return}
 if(t.type==='boss'&&t.variant==='eater'&&b?.echo&&kind==='direct'){s.stats.blocks++;t.flash=.10;emit(s,'block',{id:t.id,x:t.x,y:t.y,color:'boss',reason:'main'});return}
 if(t.type==='boss'&&t.variant==='bastion'&&t.shield>0){t.shield=Math.max(0,t.shield-(mod(s,'key')?2:1));emit(s,'shieldBreak',{x:t.x,y:t.y,shield:t.shield})}
 if(t.type==='boss'&&t.variant==='recycler'&&(kind==='blast'||s.combo>=4||b?.redirected))t.disabled=1;
 if(b?.banked&&kind==='direct'){s.stats.banks++;progress(s,'bank');}
 t.hp-=dmg;t.flash=.16;s.stats.hits++;s.combo++;progress(s,'chain',s.combo);s.bestCombo=Math.max(s.bestCombo,s.combo);
 let multiplier=1+Math.min(5,(s.combo-1)*(.20+mod(s,'combo')*.04))+Math.min(2,s.carry*.10);
 if(mod(s,'critical')&&s.hull<=2)multiplier*=1+mod(s,'critical')*.30;if(s.challenge)multiplier*=1.35;let value=Math.round((t.type==='gold'?110:t.type==='boss'?130:t.type==='armor'?65:45)*multiplier);
 s.score+=value;s.shotScore+=value;emit(s,'hit',{id:t.id,x:t.x,y:t.y,color:t.type,combo:s.combo,value,dead:t.hp<=0});
 if(s.combo%4===0&&s.chainFlux<2){s.chainFlux++;gainFlux(s,1);emit(s,'chain',{combo:s.combo})}
 if(t.type==='boss'&&t.phase===1&&t.hp>0&&t.hp<=t.max*.5){t.phase=2;emit(s,'bossPhase',{x:t.x,y:t.y,variant:t.variant});if(t.variant==='bastion'){t.shield=2;escorts(s,t,['mirror','armor'])}if(t.variant==='recycler'){t.disabled=1;escorts(s,t,['surge','prism'])}if(t.variant==='eater'){escorts(s,t,['mirror','gold']);emit(s,'blast',{x:t.x,y:t.y,r:85,color:'boss'})}}
 if(t.hp>0)return;
 t.dead=true;s.stats.kills++;s.shotKills++;progress(s,'kill');if(mod(s,'loop')&&s.shotKills%6===0){gainFlux(s,1);if(s.shotKills%12===0){s.hull=Math.min(s.maxHull,s.hull+1);emit(s,'repair',{x:t.x,y:t.y})}}let bonus=Math.round((t.type==='gold'?280:t.type==='boss'?1300:t.type==='prism'?130:80)*multiplier);s.score+=bonus;s.shotScore+=bonus;emit(s,'break',{x:t.x,y:t.y,color:t.type,r:t.r,value:bonus,combo:s.combo});
 if(t.type==='gold'){s.stats.vaults++;progress(s,'vault');gainFlux(s,1);emit(s,'vault',{x:t.x,y:t.y,value:bonus})}
 if(t.type==='prism'&&b){s.prismSplit++;
   let a=Math.atan2(b.vy,b.vx),sp=Math.max(350,hypot(b.vx,b.vy)*.94);
   addBall(s,b.x,b.y,Math.cos(a+.8)*sp,Math.sin(a+.8)*sp,{echo:true,lastHit:t.id,hitLock:.12});
   addBall(s,b.x,b.y,Math.cos(a-.8)*sp,Math.sin(a-.8)*sp,{echo:true,lastHit:t.id,hitLock:.12});
   if(synergy(s,'swarm')&&s.prismSplit===1){addBall(s,b.x,b.y,Math.cos(a+1.3)*sp,Math.sin(a+1.3)*sp,{echo:true,lastHit:t.id,hitLock:.12})}if(mod(s,'crown')&&s.prismSplit===1){addBall(s,b.x,b.y,Math.cos(a+1.16)*sp,Math.sin(a+1.16)*sp,{echo:true,lastHit:t.id,hitLock:.12});addBall(s,b.x,b.y,Math.cos(a-1.16)*sp,Math.sin(a-1.16)*sp,{echo:true,lastHit:t.id,hitLock:.12})}emit(s,'split',{x:t.x,y:t.y});
 }
 if(t.type==='mine'){
   s.stats.mines++;if(kind==='direct'&&!b?.echo&&!s.mineHit){s.mineHit=true;damageHull(s,1,'지뢰 직격')}else {s.stats.safeMines++;s.safeCount++;progress(s,'safe');if(synergy(s,'cascade'))gainFlux(s,1);if(mod(s,'salvage')&&s.safeCount%Math.max(2,4-mod(s,'salvage'))===0){s.hull=Math.min(s.maxHull,s.hull+1);emit(s,'repair',{x:t.x,y:t.y})}emit(s,'safeMine',{x:t.x,y:t.y})}
   emit(s,'blast',{x:t.x,y:t.y,r:95,color:'mine'});
   for(let q of living(s))if(hypot(q.x-t.x,q.y-t.y)<95)hit(s,q,2,b,'blast',depth+1);
 }
 if(t.type==='repair'){if(s.combo>=4){s.hull=Math.min(s.maxHull,s.hull+1);emit(s,'repair',{x:t.x,y:t.y})}else gainFlux(s,1)}if(t.type==='surge'){gainFlux(s,1);emit(s,'disarm',{x:t.x,y:t.y})}if(t.type==='boss'){s.stats.bosses++;s.pendingRelic=t.variant;s.hull=Math.min(s.maxHull,s.hull+1);gainFlux(s,2);emit(s,'bossdown',{x:t.x,y:t.y});for(let q of living(s))if(hypot(q.x-t.x,q.y-t.y)<125)hit(s,q,2,b,'blast',depth+1)}
 let burst=mod(s,'burst');if(burst&&depth<3&&t.type!=='mine'){let rad=40+burst*10+(synergy(s,'cascade')?15:0);emit(s,'blast',{x:t.x,y:t.y,r:rad,color:'glass'});for(let q of living(s))if(hypot(q.x-t.x,q.y-t.y)<rad+q.r*.45)hit(s,q,1,b,'blast',depth+1)}
}
function collide(s,b,t){
 let dx=b.x-t.x,dy=b.y-t.y,d=hypot(dx,dy)||.00001,min=b.r+t.r;if(d>=min)return;
 if(t.id===b.lastHit&&b.hitLock>0)return;
 let nx=dx/d,ny=dy/d,dp=b.vx*nx+b.vy*ny;
 if(dp>=0){b.x=t.x+nx*(min+.1);b.y=t.y+ny*(min+.1);return}
 const penetrates=b.pierce>0;if(penetrates)b.pierce--;
 if(!penetrates){b.vx-=2*dp*nx;b.vy-=2*dp*ny;b.x=t.x+nx*(min+.65);b.y=t.y+ny*(min+.65)}
 let sp=clamp(hypot(b.vx,b.vy)*(s.combo>=6?1.024:1.012),410,740);let a=Math.atan2(b.vy,b.vx);b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.lastHit=t.id;b.hitLock=.085;
 let power=1+mod(s,'power')+mod(s,'overpower')+(b.bankPower?mod(s,'bank')*2:0)+(s.hull<=2?mod(s,'critical'):0);b.bankPower=false;hit(s,t,power,b,'direct',0);
}
function step(s,dt){
 if(['over','upgrade','extract'].includes(s.phase)||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);
 s.elapsed+=dt;for(let t of s.targets){t.flash=Math.max(0,t.flash-dt);}
 if(s.phase==='flight'){
  s.flight+=dt;s.realFlight+=dt;
  for(let b of s.balls){
   if(b.dead)continue;b.age+=dt;b.hitLock=Math.max(0,b.hitLock-dt);
   b.trail.push({x:b.x,y:b.y});if(b.trail.length>10)b.trail.shift();
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(b.x<R+3){b.x=R+3;b.vx=Math.abs(b.vx);b.banked=b.bankPower=true;emit(s,'wall',{x:b.x,y:b.y})}
   if(b.x>W-R-3){b.x=W-R-3;b.vx=-Math.abs(b.vx);b.banked=b.bankPower=true;emit(s,'wall',{x:b.x,y:b.y})}
   if(b.y<TOP+R){b.y=TOP+R;b.vy=Math.abs(b.vy);b.banked=b.bankPower=true;emit(s,'wall',{x:b.x,y:b.y})}
   for(let t of s.targets)if(!t.dead)collide(s,b,t);
   if(b.y>H-13&&b.age>.12){b.dead=true;s.lastReturn=clamp(b.x,35,W-35);emit(s,'return',{x:b.x,y:H-15})}
  }
  if(s.balls.some(b=>b.dead))s.balls=s.balls.filter(b=>!b.dead);if(s.flight>=s.flightMax||s.realFlight>=s.flightMax+1.7||!s.balls.length||s.hull<=0)endFlight(s);
 }
 else if(s.phase==='settle'){s.wait-=dt;if(s.wait<=0){if(s.hull<=0){s.phase='over';emit(s,'over')}else if(s.after==='extract'){s.phase='extract';emit(s,'extract')}else if(s.after==='upgrade'){s.phase='upgrade';s.options=choices(s);emit(s,'upgrade')}else{advance(s)}}}
}
function pressure(s){let surges=living(s).filter(t=>t.type==='surge').length;return {surges,shift:32+Math.min(56,s.sector*4)+sectorInfo(s).pressure+Math.min(15,surges*5)+(s.challenge?9:0)}}
function endFlight(s){
 if(s.phase!=='flight')return;
 s.phase='settle';s.wait=.27;
 for(let b of s.balls)if(!b.dead){s.lastReturn=clamp(b.x,35,W-35);emit(s,'return',{x:b.x,y:b.y});b.dead=true}
 s.originX=s.lastReturn;
 if(s.combo>=6){let bonus=Math.round(150*s.combo*(1+mod(s,'jackpot')*.5)*(s.challenge?1.35:1));if(mod(s,'jackpot')&&!s.sectorJackpot){s.sectorJackpot=true;s.hull=Math.min(s.maxHull,s.hull+1+(synergy(s,'redline')&&s.hull<=2?1:0));emit(s,'repair',{x:s.originX,y:s.originY})}s.score+=bonus;s.shotScore+=bonus;s.carry=Math.min(10,s.carry+2);emit(s,'jackpot',{combo:s.combo,value:bonus})}
 else if(s.combo>=3)s.carry=Math.min(10,s.carry+1);else s.carry=0;
 if(s.combo===0)emit(s,'miss');s.after=s.turn===36&&!s.endless?'extract':s.turn%4===0?'upgrade':'advance';
 // Pressure is meaningful: every volley costs floor space. One breach can be recovered with vault chains.
 let {surges,shift}=pressure(s);if(surges)emit(s,'pressure',{n:surges,shift});
 let breaches=0;for(let t of living(s)){if(t.type==='boss'&&t.variant==='recycler'&&t.disabled<=0){t.hp=Math.min(t.max,t.hp+2+(t.phase===2?1:0));emit(s,'regen',{x:t.x,y:t.y})}t.y+=t.type==='boss'?shift*.66:shift;if(t.y+t.r>=DANGER){t.dead=true;breaches+=t.type==='boss'?2:1;emit(s,'breach',{x:t.x,y:t.y,color:t.type});}}
 if(breaches){s.stats.breaches+=breaches;damageHull(s,Math.min(2,breaches),'금고 침범')}
 emit(s,'settle',{combo:s.combo,score:s.shotScore});
}
function spawnRow(s,force=false){
 let desired=4+Math.min(3,Math.floor(s.sector/3))+(s.challenge&&s.sector>=3?1:0);if(s.turn<=3)desired=4;
 desired=Math.max(desired,Math.min(7,9-living(s).length));
 let slots=[];for(let y of [63,111,159,207]) for(let x of [40,96,152,208,264,320])slots.push({x,y});
 for(let i=slots.length-1;i>0;i--){let j=Math.floor(rand(s)*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}
 // Upper bays fill first, alternate lanes within a row. Respect true collision radii.
 let theme=sectorInfo(s).theme;let shape=(q)=>{let dx=Math.abs(q.x-W/2);return theme==='violet'?q.y+(Math.round(q.x/56)%2)*16:theme==='cyan'?q.y+dx*.12:theme==='red'?q.y+((s.turn%2?q.x>W/2:q.x<W/2)?22:0):theme==='blue'?q.y+Math.abs(dx-90)*.22:theme==='green'?q.y+dx*.18:theme==='gold'?q.y+dx*.35:theme==='pink'?q.y+(Math.round(q.x/56)%2)*12:q.y};
 slots.sort((a,b)=>shape(a)-shape(b));
 let added=0,mines=0;
 for(let q of slots){if(added>=desired)break;let rr=rand(s),theme=sectorInfo(s).theme,type=rr<(theme==='gold'?.25:.10)?'gold':rr<.23?'prism':rr<.31&&s.turn>3&&mines<1?'mine':rr<.39&&s.sector>=3?'mirror':rr<.48&&s.sector>=4?'surge':rr<.52&&s.sector>=4?'repair':rr<.68&&s.sector>1?'armor':'glass';
 if(theme==='cyan'||theme==='blue'){if(rr>.79||added===0)type='mirror'}if(theme==='red'&&(rr>.85||added===0))type='surge';if(theme==='gold'&&added===0)type='gold';if(theme==='green'&&added===0)type='repair';if(theme==='pink'&&added===0)type='prism';
  let r=size[type];if(living(s).some(t=>hypot(t.x-q.x,t.y-q.y)<t.r+r+6))continue;
  let hp=type==='glass'?1+Math.floor((s.sector-1)/2):type==='armor'?2+Math.floor(s.sector/2):type==='gold'?2+Math.floor(s.sector/3):type==='mirror'?2+Math.floor(s.sector/4):type==='surge'?2+Math.floor(s.sector/4):1;
  if(s.challenge&&s.sector>=2&&['armor','mirror','surge'].includes(type))hp++;add(s,type,q.x,q.y,hp);added++;if(type==='mine')mines++;
 }
}
function advance(s){
 for(let t of living(s)){t.disabled=0}let prev=s.sector;s.turn++;s.sector=1+Math.floor((s.turn-1)/4);if(s.sector!==prev){setContract(s);emit(s,'sector',{sector:s.sector,name:sectorInfo(s).name})}s.phase='aim';s.balls=[];s.targets=living(s);s.combo=0;s.shotScore=0;
 if(s.turn%4===1&&s.sector%3===0){let boss=add(s,'boss',180,83,9+s.sector*2+(s.challenge?4:0));boss.variant=['bastion','recycler','eater'][(Math.floor(s.sector/3)-1)%3];if(boss.variant==='bastion')boss.shield=3;for(let t of living(s))if(t!==boss&&hypot(t.x-boss.x,t.y-boss.y)<t.r+boss.r+8){let candidates=[];for(let yy of [145,195,245,295,345,395])for(let xx of [40,96,152,208,264,320])candidates.push({x:xx,y:yy});candidates.sort((a,b)=>hypot(a.x-t.x,a.y-t.y)-hypot(b.x-t.x,b.y-t.y));let q=candidates.find(q=>living(s).every(o=>o===t||hypot(o.x-q.x,o.y-q.y)>o.r+t.r+4));if(q){t.x=q.x;t.y=q.y}else t.dead=true}if(living(s).length<7)escorts(s,boss,boss.variant==='bastion'?['glass','prism','mirror']:boss.variant==='recycler'?['prism','repair','surge']:['prism','gold','mirror']);emit(s,'boss',{sector:s.sector})}
 else spawnRow(s);
 if(!living(s).length)spawnRow(s,true);emit(s,'advance',{turn:s.turn});
}
function choices(s){
 let all=DATA.upgrades.filter(u=>!u.relic&&!u.endless&&mod(s,u.id)<u.max);if(s.endless&&all.length<3){let more=DATA.upgrades.filter(u=>u.endless&&mod(s,u.id)<u.max);for(let i=more.length-1;i>0;i--){let j=Math.floor(rand(s)*(i+1));[more[i],more[j]]=[more[j],more[i]]}all=all.concat(more.slice(0,3-all.length))}
 if(!all.length)return ['overpower','repairkit','cash'];
 for(let i=all.length-1;i>0;i--){let j=Math.floor(rand(s)*(i+1));[all[i],all[j]]=[all[j],all[i]]}
 // Guarantee meaningful growth option early; armor shouldn't outpace firepower.
 if(s.sector===1&&!all.slice(0,3).some(u=>['power','burst','twin','pierce','bank','echo'].includes(u.id))){let i=all.findIndex(u=>['power','burst','twin','pierce','bank','echo'].includes(u.id));if(i>2)[all[0],all[i]]=[all[i],all[0]]}
 let result=all.slice(0,3).map(u=>u.id);let relic=DATA.upgrades.find(u=>u.relic===s.pendingRelic&&!mod(s,u.id));if(relic)result[0]=relic.id;return result;
}
function upgrade(s,id){
 if(s.phase!=='upgrade'||!s.options.includes(id))return false;
 s.mods[id]=(s.mods[id]||0)+1;
 if(id==='flux'){s.maxFlux++;gainFlux(s,2)}
 if(id==='shield'){s.maxHull=Math.min(9,s.maxHull+1);s.hull=Math.min(s.maxHull,s.hull+2)}if(id==='repairkit'){s.hull=Math.min(s.maxHull,s.hull+3);gainFlux(s,1)}if(id==='cash'){s.score+=5000*s.sector;emit(s,'cashout',{value:5000*s.sector})}
 let oldSynergies=DATA.synergies.filter(x=>synergy(s,x.id)&&!s.activeSynergies?.includes(x.id));s.activeSynergies=DATA.synergies.filter(x=>synergy(s,x.id)).map(x=>x.id);for(let q of oldSynergies)emit(s,'synergy',{name:q.name});s.pendingRelic=null;emit(s,'purchase',{id});advance(s);return true;
}
function reroll(s){if(s.phase!=='upgrade'||s.rerolls<=0)return false;let before=s.options.slice(),key=before.slice().sort().join(',');let next=before;for(let i=0;i<5;i++){next=choices(s);if(next.slice().sort().join(',')!==key)break}if(next.slice().sort().join(',')===key){s.options=before;return false}s.rerolls--;s.options=next;emit(s,'reroll');return true}
function extract(s,keep=false){if(s.phase!=='extract')return false;if(keep){s.endless=true;s.phase='upgrade';s.options=choices(s);emit(s,'upgrade')}else{s.extracted=true;s.cleanExit=s.stats.bosses>=3;s.exitBonus=7000+Math.min(3,s.stats.bosses)*3000;s.score+=s.exitBonus;s.phase='over';emit(s,'over')}return true}
function recover(s){if(s.phase==='flight')endFlight(s)}
function preview(s,vector,origin=null){
 // Physically identical radius and wall limits for the first collision and two reflections.
 let x=origin?.x??s.originX,y=origin?.y??s.originY,dx=vector.x,dy=vector.y,pts=[{x,y}];
 for(let bounce=0;bounce<3;bounce++){
  let best=Infinity,nx=0,ny=0,obj=null;
  let walls=[[(R+3-x)/dx,1,0],[(W-R-3-x)/dx,-1,0],[(TOP+R-y)/dy,0,1],[(H-13-y)/dy,0,-1]];
  for(let [d,a,b] of walls)if(d>0.01&&d<best){best=d;nx=a;ny=b;obj=null}
  for(let t of living(s)){let ox=x-t.x,oy=y-t.y,b=ox*dx+oy*dy,c=ox*ox+oy*oy-(t.r+R)**2,disc=b*b-c;if(disc<0)continue;let d=-b-Math.sqrt(disc);if(d>0.01&&d<best){best=d;let hx=x+dx*d-t.x,hy=y+dy*d-t.y,l=hypot(hx,hy)||1;nx=hx/l;ny=hy/l;obj=t}}
  if(!Number.isFinite(best))break;let len=Math.min(best,720);x+=dx*len;y+=dy*len;pts.push({x,y,target:obj?.id});
  if(len<best||y>=H-14)break;
  if(obj&&mod(s,'pierce')>0&&bounce===0){x+=dx*.4;y+=dy*.4;continue}
  let dp=dx*nx+dy*ny;dx-=2*dp*nx;dy-=2*dp*ny;x+=dx*.5;y+=dy*.5;
 }return pts
}
function previewVolley(s,vector){return volley(s,vector).map(v=>({echo:v.echo,points:preview(s,{x:v.dx,y:v.dy},v)}))}
root.Engine={create,launch,launchVector,redirect,step,upgrade,recover,preview,previewVolley,volley,living,add,hit,clamp,sectorInfo,synergy,pressure,reroll,extract,W,H,R,DANGER,TOP};
})(typeof window!=='undefined'?window:globalThis);
