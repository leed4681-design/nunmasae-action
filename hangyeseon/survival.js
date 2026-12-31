'use strict';
// The expedition keeps the original slot. Survival inherits a copy once.
// S holds the character. R holds one five-minute build, or one endless attempt.
const timeText=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+pad(Math.floor(t)%60);
const waveTitles=['들짐승의 밤','송곳니 쇄도','화살과 그림자','사방의 올가미','마지막 백귀'];
const hazards=[
 ['가시 늪','물웅덩이에서 가시가 솟는다. 물가를 벗어나라.'],
 ['십자 포화','군단이 두 줄로 진군한다. 사선 사이로 빠져나가라.'],
 ['탑의 맥박','박동이 바깥으로 퍼진다. 고리의 중심을 파고들어라.'],
 ['밀려오는 수벽','빈 물길 하나를 남긴 채 파도가 회랑을 덮친다.'],
 ['낙화의 종','세 번의 종소리가 지나간 발자취에 불을 놓는다.'],
 ['개기월식','불빛이 잠시 약해진다. 별이 쏟아지기 전에 불을 보강하라.']
];
function blankTrial(endless=false){
 return {endless,zone:S.zone,cycleAtStart:S.cycle,t:0,min:0,kills:0,boxes:0,hoards:0,guardians:0,level:1,xp:0,
  spells:Array(chants.length).fill(0),passives:Array(blessings.length).fill(0),mods:[0,0,0,0],awake:Array(chants.length).fill(false),
  arts:Array(arts.length).fill(0),gain:0,reroll:3+metaReroll(),cards:null,cool:Array(chants.length).fill(0),orbit:0,
  next:1.6,surround:16,hazard:22,sequence:0,elite:endless?39:26,magnet:endless?34:22,minibox:endless?0:18,cycle:0,magTime:0,
  bagAtStart:S.bag.length,spawned:0,peaks:0,score:0,gold:0,status:'play',drops:[],loose:[],flames:[],crowd:[],
  hp:null,mind:100,spent:false,potions:3+metaSeedPotions(),spellCount:0,pace:1,recentKills:[],
  rules:[0,0,0,0,0,0],reactions:{total:0,echoes:0,byId:[0,0,0,0,0,0],seen:[false,false,false,false,false,false]},ruleDashKills:0};
}
function resumeTrial(id,endless=false,jump=false,reset=false,zone=null){
 expedition=false;R=null;
 const saved=reset?null:read(slotKey(id)),legacy=(saved||reset)?null:read(legacyKey(id));
 S=saveV2(saved||legacy||newRun(id));
 if(!saved){
  S.release=3;S.trial=null;S.deep=null;S.longest=0;S.trialWins=0;S.inherited=!!legacy;
  S.routeTime=0;S.archive=[];S.bestSurvival=0;
  if((S.done||S.step===4)&&S.zone===5){S.cycle++;S.zone=0;S.step=0}
  if(legacy&&S.step===4&&!S.done&&S.zone<5)S.zone++;
  S.done=false;S.step=0;S.fires=[];S.ground??=[];
  // Keep unclaimed equipment if the original bag was full.
  for(const d of S.ground){
   if(isStone(d))stoneEvent(d.stone,d.origin);
   else if(d.it)(S.bag.length<48?S.bag:S.archive).push(d.it)
  }
  S.ground=[];
 }
 if(jump&&S.legacyPass&&(S.routeZone??S.zone)<3){S.zone=S.routeZone=3;S.legacyPass=false;S.trial=null}
 S.routeZone??=S.zone;S.routeCycle??=S.cycle;
 // 던전 지도에서 고른 구역으로 출발한다. 같은 구역의 진행 중 도전은 이어서, 다른 구역은 새로 연다.
 if(zone!=null&&Number.isInteger(+zone)&&+zone>=0&&+zone<6){
  const z=+zone,k=endless?'deep':'trial';
  S.routeZone=z;
  if(S[k]&&S[k].zone!==z)S[k]=null;
  if(S[k]&&S[k].status==='won'&&!endless)S[k]=null;
 }
 launch(endless);
}
function launch(endless){
 S.zone=S.routeZone;S.cycle=S.routeCycle;
 R=S[endless?'deep':'trial']||blankTrial(endless);
 if(R.status==='lost')R=blankTrial(endless);
 R.pace??=1;R.recentKills??=[];R.minibox??=0;   // v4.6 이하 저장 도전은 진행 중상자를 다시 넣지 않는다(새 도전은 blankTrial 이 18초로 시작)
 S.zone=R.zone;S.cycle=R.cycleAtStart;
 S.step=0;S.ground=R.drops;S.fires=R.flames;S.spent=R.spent;
 S.hp=R.hp??Number.MAX_SAFE_INTEGER;S.potions=R.potions;S.mind=R.mind;
 S.flint=Math.max(S.flint,R.t===0?3+metaSeedFlint():0);
 S.done=false;
 initWorld();
}
function enterTrial(){
 const deep=!!R?.endless;
 S[deep?'deep':'trial']=null;launch(deep)
}
function checkpoint(){
 const key=R.endless?'deep':'trial';
 R.hp=P.hp;R.mind=S.mind;R.spent=!!S.spent;R.potions=S.potions;
 R.at=pt(P.x,P.y);R.cd=P.cd.slice();R.recharge=P.cool.slice();
 R.flames=G.lights.slice(1).map(l=>({x:l.x,y:l.y,t:l.t,rank:l.rank}));
 R.drops=G.drops;R.loose=G.souls;
 R.crowd=G.enemies.filter(e=>!e.dead).map(e=>[e.kind,Math.round(e.x),Math.round(e.y),e.hp,e.max,
  +e.elite,+e.boss,e.phase,e.index,+!!e.hoard,+!!e.shade,e.mutant||'',e.name,e.power,e.speed,e.size,e.variant||0,e.role4??null,e.job??null,e.shell||0,!!e.child,!!e.runner]);
 R.chest=G.chest.opened;R.storm=G.storm;
 if(R.endless)S.longest=Math.max(S.longest||0,R.t);
 S[key]=R
}
function deployTrial(){
 Object.assign(G,{active:true,cleared:R.status==='won',souls:R.loose,fxFlow:[],spells:[],circles:[],lines:[],trails:[],storm:R.storm||0,
  nextCast:0,autoIndex:0,ready:0,heat:0,grid:new Map(),alert:0,thrill:0,pickSound:0,saved:0});
 const x=1018,y=1148;
 Object.assign(P,R.at||{x,y}, {inv:1.7});
 P.cd=R.cd||P.cd;P.cool=R.recharge||P.cool;
 Object.assign(G.lights[0],{x:x-418,y:y-239});
 Object.assign(G.merchant,{x:x-489,y:y-332,w:84});
 let coords=[[862,1162],[1448,854],[650,1432],[1372,1411]];
 for(let i=0;i<4;i++)Object.assign(G.lights[i+1],pt(...coords[i]),R.flames[i]||{});
 if(!R.t&&!R.flames.length)G.lights[1].t=26;
 G.chest.opened=!!R.chest;G.active=!G.cleared;P.lit=!!inLight(P);
 G.props=G.props.filter(o=>o.id===9||dist(o,P)>110);
 G.intro=R.t>0?0:2.4;
 for(let [k,xx,yy,hp,max,elite,boss,phase,index,hoard,shade,mutant,name,power,speed,size,variant,role4,job,shell,child,runner] of R.crowd){
  const e=enemy(k,pt(xx,yy),!!elite,!!boss);
  Object.assign(e,{hp,max,phase,index,hoard:!!hoard,shade:!!shade,mutant,name,power,speed,size,variant,role4,job,shell,child,runner});
  if(boss)G.boss=e;
 }
 if(R.t===0&&!G.enemies.length){
  for(let i=0;i<14;i++)summon(i%5?0:1,i*TAU/14+rand(-.12,.12),rand(264,480));
  R.spawned=14
 }
 // v4.7.0 — 서바이벌 진입 즉시 모바일 DPR 상한(1.25)을 적용한다(타이틀의 DPR 2가 남지 않게).
 if(typeof resize==='function')resize();
 if(typeof juiceDeploy==='function')juiceDeploy();
}
function afterDeploy(){
 if(R.status==='won')return trialWin();
 if(S.pending)return perkPanel();
 if(R.cards)return draft();
 if(R.t>1)announce('다시 밝힌 등불  ·  '+timeText(R.t),1.5)
}
function onReturn(){
 if(R.status==='won')return trialWin();
 if(R.status==='lost')return trialLoss();
 if(S.pending)return perkPanel();
 if(R.cards)return draft();
 if(R.award){const t=R.award;delete R.award;announce(t,2);sound.play('legend')}
}
function announce(t,d=1.55){G.callout=t;G.callT=d}
function risk(){return 1+S.zone*.28+S.cycle*1.3+Math.pow(S.cycle,1.55)*.31}
function depth(){return R.endless?Math.floor(R.t/300):0}
function minute(){return Math.min(4,Math.floor((R.endless?R.t%300:R.t)/60))}
function scaleMob(e){
 const k=e.kind,t=minute(),deep=depth(),early=R.t<30?.8:1;
 const base=(e.boss?[14880,18100,20700,23800,27000,31600][S.zone]:e.elite?368:[36,26,32][k]);
 // v4.7.0 — 1~3분 적 HP 성장 곡선 완화(5분 돌파). 빌드가 맞물리면 잡몹이 시원하게 갈려 나가는 무쌍 구간을 만든다.
 // 수문장(e.boss)은 성장 1 그대로, 무한 심연은 기존 0.154 곡선을 유지해 도전성을 보존한다.
 const growth=e.boss?1:early*(1+.30*t+(R.endless?.154:.105)*t*t);
 e.max=e.hp=Math.round(base*risk()*growth*Math.pow(1.67,deep));
 e.power=(e.boss?39:e.elite?18:k===2?7:10)*(1+S.zone*.25+S.cycle*.56)*(1+t*.12)*Math.pow(1.34,deep);
 e.speed=(e.boss?116:e.elite?98:[91,157,81][k])*(1+t*.075+S.zone*.03+Math.min(.6,deep*.07));
 e.r=e.boss?52:e.elite?32:k===1?14:16;
 if(!e.boss&&!e.elite)e.size=[75,74,71][k]*rand(.92,1.06);
 e.weave=rand(-.12,.12);
}
function summon(k,a=rand(0,TAU),r=rand(484,717),elite=false){
 let p=bound(pos(P,a,r));
 // Do not drop an enemy onto the player if they are against the wall.
 for(let j=0;j<7&&dist(P,p)<Math.min(280,r*.79);j++)p=bound(pos(P,a+1.73*(j+1),r));
 return enemy(k,p,elite)
}
function mobKind(index){
 const a=Math.random(),m=minute();
 // Each territory weights the pack differently.
 const ranged=[.015,.09,.065,.13,.04,.105][S.zone]+[0,.024,.074,.038,.072][m];
 const fast=[.18,.27,.23,.21,.44,.36][S.zone]+[0,.22,.04,.15,.11][m];
 if(a<ranged&&R.t>13&&G.ranged<9)return 2;
 return a<ranged+fast?1:0
}
function packTick(){
 const m=minute(),cap=36+5*m+Math.min(8,depth()*3),k=[3,4,5,6,7][m]+Math.min(3,depth());   // v4.7.0 몹 수 다이어트 — 91~135+ → 36~56
 let a=rand(0,TAU);
 G.ranged=G.enemies.filter(e=>e.kind===2).length;
 for(let j=0;j<(G.boss?1:k)&&G.enemies.length<cap;j++){
  let kind=mobKind(j);
  let ang=[a+j*2.4,Math.PI*(j%2)+Math.PI/2*(R.sequence%2)+rand(-.22,.22),a+j*.47,Math.PI*.5*(j%4)+a,a+Math.PI*(j%2)+j*.15,a+j*TAU/k][S.zone];
  if(m===3)ang=a+j*TAU/k;
  if(m===1&&j===0)kind=1;
  // 몹이 줄어든 만큼 특수 몹 비중을 살짝 올려 한 마리 한 마리의 존재감을 높인다.
  const special=R.t>8&&(Math.random()<.30+m*.03||j===1&&R.sequence%2===0);
  if(special)kind=0;
  const e=summon(kind,ang);
  if(special)specialize4(e,S.zone*3+(R.sequence+j+S.zone)%3);
  if(kind===2)G.ranged++;
  if(S.zone===2&&j%2)e.leap=true;
  R.spawned++
 }
 R.sequence++;
 R.next+=G.boss?1.7:[1.14,1.05,1.01,.92,.86][m]/(1+.05*Math.min(5,depth()));
}
function enclosure(){
 const a=rand(0,TAU),m=minute(),n=10+m*2,cap=36+5*m+Math.min(8,depth()*3)+4;
 for(let j=0;j<n&&G.enemies.length<cap;j++){
  // One opening between the two horns of the encirclement.
  const angle=a+j*TAU/(n+2);
  let e=summon((j+S.zone)%3===0?1:0,angle,rand(357,415));
  e.speed*=1.12;
  if(!opts.low&&j%3===0)effect(e,7,83,.42,0,true)
 }
 if(!G.callT)announce(waveTitles[m]+'  ·  포위망',1.25);
 R.surround=R.t+rand(22,29)-m*1.5
}
function spawnElite(chest=false){
 const e=summon(3,rand(0,TAU),chest?316:426,true);
 if(chest){
  e.hoard=true;e.variant=(R.min+S.zone)%4;
  e.name=['철갑 대장','보물 도깨비','흑월 추격자','황금 파수꾼'][e.variant];e.size=176;
  e.max=e.hp=Math.round(e.max*(3.55+R.min%5*.26));e.power*=1.31;e.speed*=1.15;
  announce(e.name+'  ·  전리품 사냥',2.05);sound.play('warn');
  effect(e,7,360,.9,0,true);spark(e,'#ffda88',31)
 }else{
  const dark=!P.lit||S.mind<50;
  e.mutant=dark?pick(['분열','질주','폭발']):pick(['질주','폭발']);
  e.name=e.mutant+' · '+Z.elite;
  if(e.mutant==='질주')e.speed*=1.7;
  if(dark){e.max=e.hp=Math.round(e.hp*1.2);e.power*=1.23}
  if(!G.callT)announce((dark?'어둠의 변이  ·  ':'변이 정예  ·  ')+e.mutant,1.4)
 }
 return e
}
function wardenMove(e,a){
 e.wind=.9;e.atk=3.08;sound.play('warn');
 if(e.variant===0)warning(e,e,160,.79,e.power,8,{a,fan:8});
 if(e.variant===1)for(let j=-1;j<=1;j++)warning(e,pos(P,a+Math.PI/2,j*112),73,.87+.11*j,e.power,3);
 if(e.variant===2)warning(e,e,61,.79,e.power,1,{line:385,a,charge:true});
 if(e.variant===3)warning(e,e,305,.83,e.power,7,{inner:112,a,fan:10})
}
function summonGuardian(){
 if(G.boss&&!G.boss.dead){G.boss.power*=1.32;G.boss.speed*=1.09;return}
 const p=bound(pos(P,-1.37,288));
 if(dist(P,p)<166)Object.assign(p,bound(pos(P,dir(P,pt(1020,1095)),295)));
 const e=G.boss=enemy(3,p,false,true);
 if(R.endless){e.max=e.hp=Math.round(e.max/1.67)}
 e.hp=e.max=Math.round(e.max*1.28);
 G.storm=0;G.danger=[];G.shots=G.shots.filter(b=>b.friendly);
 announce(Z.title,2.3);sound.fight(true);sound.play('boss');impact(8);effect(e,7,562,1,0,true);
 if(typeof storyBossEnter==='function')storyBossEnter(S.zone)
}
const rageAt=[.62,.7,.48,.55,.66,.73];
function rageShift(e){
 if(e.phase!==1||e.hp>e.max*rageAt[S.zone])return;
 e.phase=2;e.atk=.33;e.index=[1,1,2,0,1,2][S.zone];e.wind=0;
 G.danger=G.danger.filter(w=>w.owner!==e);
 effect(e,7,510,.73,0,true);sound.play('boss');impact(7);
 if(S.zone===0)e.speed*=1.24;
 if(S.zone===1)e.power*=1.27;
 if(S.zone===2)G.storm=6;
 if(S.zone===3)G.circles.push({...pt(e.x,e.y),kind:'undertow',t:8,r:310});
 if(S.zone===4)for(let j=0;j<3;j++)warning(e,pos(P,j*TAU/3,104),106,.95+j*.39,e.power,3);
 if(S.zone===5){G.storm=12;S.mind=Math.max(0,S.mind-20)}
 announce(Z.rage+'  ·  2단계',1.7);
 if(typeof storyBossRage==='function')storyBossRage(S.zone)
}
function bossEcho(e,n,t){
 const a=dir(e,P);
 if(S.zone===0&&n===2)warning(e,P,95,t+.54,e.power,8);
 if(S.zone===1&&n===1)warning(e,pos(e,a,215),50,t+.63,e.power,3,{a:a+Math.PI/2,line:302});
 if(S.zone===2&&n===2)warning(e,P,87,t+.62,e.power,4,{fan:8,a});
 if(S.zone===3&&n===1)warning(e,e,366,t+.53,e.power,7,{inner:235});
 if(S.zone===4&&n===0)warning(e,e,40,t+.62,e.power,3,{line:490,a:a+.57});
 if(S.zone===5&&n===1)warning(e,P,125,t+1.21,e.power,4)
}
function zoneEvent(){
 const z=S.zone,m=minute(),w={power:14*(1+.12*m+z*.24+.6*S.cycle)*Math.pow(1.25,depth())};
 const hit=(p,r,t,fx,ex={})=>warning(w,p,r,t,w.power,fx,ex);
 const a=rand(0,TAU);
 if(!G.callT)announce(hazards[z][0],1.35);
 switch(z){
 case 0:
  for(let l of [...G.pools,P]){hit(l,l===P?90:135,1.39,4);
   G.circles.push({...pt(l.x,l.y),t:4.8,r:l===P?89:137,kind:'bramble',delay:1.36})}
  break;
 case 1:
  for(let j=0;j<2;j++){
   const b=a+j*Math.PI/2;
   hit(pos(P,b,-430),55,1.19+j*.42,3,{a:b,line:860});
   for(let i=-2;i<3;i++)summon(0,b+i*.16,384)
  }break;
 case 2:
  for(let i=0;i<3;i++)hit(P,(i+1)*126,1.1+i*.49,1,i?{inner:i*126-12}:{});
  break;
 case 3:{
  let gap=pick([-1,1]),angle=R.sequence%2?0:Math.PI/2;
  for(let i=-3;i<=3;i++)if(i!==gap)hit(pos(pos(P,angle+Math.PI/2,i*123),angle,-460),61,1.52,7,{line:920,a:angle});
  break}
 case 4:for(let j=0;j<3;j++)later(j*.78,()=>hit(P,122,1.07,3,{a:a+j,fan:6}));break;
 case 5:
  G.storm=9;S.mind=Math.max(0,S.mind-(P.lit?4:18));
  for(let j=0;j<9;j++)hit(j?pos(P,j*TAU/8,200):P,94,1.21+j*.15,4);
  break
 }
 R.hazard=R.t+[26,23,19,21,24,22][z]-m
}
// v4.4.0 쾌속 — 5분 돌파에서 최근 8초 처치 속도가 빠르면 진행(스폰·돌발·정예·수문장 도착)을 1.0×~2.2×로 당긴다.
// 무한 심연(R.endless)은 생존 시간 기록을 부풀리지 않게 항상 1.0× 그대로 둔다.
const PACE_WINDOW=8,PACE_MIN_KPS=1.6,PACE_MAX_KPS=5.4,PACE_MAX=2.2;
function killPace(){
 if(!R||R.endless||R.t<8)return 1;
 const kps=(R.recentKills?.length||0)/PACE_WINDOW;
 return Math.min(PACE_MAX,1+clamp((kps-PACE_MIN_KPS)/(PACE_MAX_KPS-PACE_MIN_KPS),0,1)*(PACE_MAX-1))
}
function paceTick(dt){
 if(!R||R.endless){if(R)R.pace=1;return 1}
 R.recentKills??=[];while(R.recentKills.length&&G.t-R.recentKills[0]>PACE_WINDOW)R.recentKills.shift();
 const target=killPace();R.pace=(R.pace??1)+(target-(R.pace??1))*Math.min(1,dt*2.2);
 if(R.pace<1.0005)R.pace=1;
 return R.pace
}
function waveTick(dt){
 if(G.cleared)return;
 const pace=paceTick(dt);
 R.t+=dt*pace;if(Math.abs(R.t-Math.round(R.t))<1e-7)R.t=Math.round(R.t);
 if(!R.endless){S.routeTime+=dt*pace;S.seconds+=dt*pace}
 const m=Math.floor((R.t+.0000001)/60);
 if(m>R.min&&(m<=5||R.endless)){
  R.min=m;
  if(m%5===0)summonGuardian();else spawnElite(true);
  R.hazard=Math.max(R.hazard,R.t+6);
  R.surround=Math.max(R.surround,R.t+8)
 }
 if(R.t>=R.next)packTick();
 if(!G.boss&&R.t>=R.surround)enclosure();
 if(R.t>=R.hazard&&(!G.boss||R.endless))zoneEvent();
 if(R.t>=R.elite&&!G.boss&&R.t%60>8&&R.t%60<53){
  spawnElite();R.elite=R.t+(G.haunt?17:rand(24,34))
 }
 if(R.minibox&&R.t>=R.minibox){R.minibox=0;spawnMiniBox()}
 if(R.t>=R.magnet){soul(bound(pos(P,rand(0,TAU),rand(150,207))),'magnet');R.magnet=R.t+rand(46,58)}
 R.peaks=Math.max(R.peaks,G.enemies.length)
}
// v4.7.0 — 첫 판 18초 미니 보물함: 초반 30초 훅(보물함 → 별철·다시 뽑기·포효 연출).
function spawnMiniBox(){
 const p=bound(pos(P,rand(0,TAU),rand(148,192)));
 soul(p,'box',1,6);
 const o=G.souls.at(-1);if(o){o.sx=p.x;o.sy=p.y;o.pull=false}
 effect(p,7,236,.62,0,true);spark(p,'#ffda88',22,180);
 announce('보물함 등장  ·  다가가 열기',1.7);sound.play('rune')
}
function hashGrid(){
 const g=G.grid;g.clear();
 for(let e of G.enemies)if(!e.dead){
  let k=(e.x>>6)+64*(e.y>>6);
  if(!g.has(k))g.set(k,[]);g.get(k).push(e)
 }
}
function separate(e){
 const key=(e.x>>6)+64*(e.y>>6);
 for(const n of [-65,-64,-63,-1,0,1,63,64,65]){
  const cells=G.grid.get(key+n);if(!cells)continue;
  for(let o of cells)if(o.uid<e.uid&&!o.dead){
   let x=e.x-o.x,y=e.y-o.y,sum=e.r+o.r;
   const dd=x*x+y*y;if(dd>=sum*sum)continue;
   if(dd<.01){x=.1;y=.1}
   let d=Math.sqrt(dd)||.15,f=(sum-d)*.31/d;
   if(!e.boss){e.x+=x*f;e.y+=y*f;bound(e)}
   if(!o.boss){o.x-=x*f;o.y-=y*f;bound(o)}
  }
 }
}
function fieldSlow(e){
 return P.lit&&!e.boss&&dist(e,P)<178?.80:1
}
function tickTrial(dt){
 metaTickTrial(dt);
 if(typeof juiceTick==='function')juiceTick(dt);
 G.storm=Math.max(0,G.storm-dt);G.thrill=Math.max(0,G.thrill-dt);
 G.pickSound-=dt;
 if(!G.chest.opened&&dist(P,G.chest)<96)openChest();
 if(!G.cleared){
  hashGrid();incidentTick(dt);castClock(dt);
  for(const e of G.enemies)if(e.leap&&e.atk<.25&&dist(P,e)>168&&dist(P,e)<330){e.leap=false;e.speed*=1.48}
 }
 collect(dt);tickSpells(dt);
}
function endTick(dt){
 if(R.status==='won'){if((G.victory-=dt)<=0){gatherAll();save();trialWin()}return}
 if(S.pending)return perkPanel();
 if(R.xp>=xpGoal())return draft();
 if(G.t-G.saved>4){G.saved=G.t;save()}
}

// Experience drops have separate flight, vacuum and collection phases.
// Merging old shards bounds idle saves without losing the stored experience.
function soul(p,type='xp',value=1,r=18){
 let q=bound(pos(p,rand(0,TAU),rand(4,r)));
 if(type==='xp'&&G.souls.length>225){
  const old=G.souls.find(o=>o.type==='xp'&&!o.pull);
  if(old){old.value+=value;return}
 }
 G.souls.push({...q,type,value,t:0,pull:false,sx:p.x,sy:p.y,seed:rand(0,TAU)})
}
function vacuum(){
 R.magTime=2.5;G.thrill=.74;
 for(let o of G.souls)if(o.type==='xp')o.pull=true;
 spark(P,'#b7f7ff',32,225);effect(P,7,541,.64,.5,true);
 sound.play('inscribe');pop(P,'전장 흡수','#c4eaff',true,139)
}
function gainSoul(o){
 switch(o.type){
 case 'xp':R.xp+=o.value*(hasSeal(7)?1.15:1)*(1+metaXpBonus()/100);R.gain+=o.value;
  if(G.pickSound<=0){sound.play('take');G.pickSound=R.magTime?.14:.24}break;
 case 'ore':S.ore+=o.value;R.gold+=o.value;pop(P,'별철 +'+o.value,'#ffc677',false,107);break;
 case 'heal':heal(A.hp*.30,true);S.potions=Math.min(3,S.potions+1);sound.play('drink');break;
 case 'magnet':vacuum();break;
 case 'box':
  R.boxes++;S.ore+=4+blessing(14)*4;R.gold+=4+blessing(14)*4;R.reroll+=1+blessing(14);
  effect(P,7,242,.53,0,true);sound.play('forge');
  if(!G.cleared)announce('보물함  ·  별철 '+(4+blessing(14)*4)+'개와 다시 뽑기 +'+(1+blessing(14)),1.8);break
 }
}
function collect(dt){
 R.magTime=Math.max(0,R.magTime-dt);
 const reach=137+R.passives[1]*62+(P.lit?24:0)+metaMagnet();
 for(let o of G.souls){
  o.t+=dt;if(o.t<.31)continue;
  let xp=o.type==='xp',d=dist(P,o);
  if(d<(xp?reach:116)||xp&&R.magTime>0||o.type!=='magnet'&&!xp&&o.t>3.3||G.cleared&&o.t>.85)o.pull=true;
  if(!o.pull)continue;
  const v=(xp&&R.magTime?1100:707)+d*1.28;
  if(d<dt*v+19){o.t=-1;gainSoul(o)}
  else{const a=dir(o,P);o.x+=Math.cos(a)*v*dt;o.y+=Math.sin(a)*v*dt}
 }
 G.souls=G.souls.filter(o=>o.t>=0);
 for(let d of [...G.drops]){
  if(d.t<(isStone(d)||d.it.grade===3?1.19:.54))continue;
  const v=dist(d,P);
  if(v<125||d.t>5.6||G.cleared&&d.t>1.34){
   if(isStone(d)||S.bag.length<48)pickup(d,true);
   else if(d.t>8){S.archive.push(d.it);G.drops.splice(G.drops.indexOf(d),1);
    if(S.archive.length===1)say('가방이 가득 차서 예비 보관함에 넣었습니다.')}
  }
 }
}
function gatherAll(){
 for(let o of G.souls)gainSoul(o);
 G.souls=[];
 for(let d of G.drops.sort((a,b)=>priority(b)-priority(a))){
  if(isStone(d))stoneEvent(d.stone,d.origin);
  else if(S.bag.length<48)S.bag.unshift(d.it);
  else S.archive.push(d.it)
 }
 G.drops=[];
}
function fountain(e){
 const boss=e.boss;
 dropItem(e,3);
 if(boss)dropItem(e,2);
 stoneDrop(e,boss?1:0);
 const a=rand(0,TAU);
 for(let [j,k] of ['magnet','box','ore','heal'].entries()){
  const p=bound(pos(e,a+Math.PI*.5*j,116));
  soul(p,k,k==='ore'?(boss?20:11):1,5);
  const o=G.souls.at(-1);o.sx=e.x;o.sy=e.y
 }
 for(let j=0;j<9;j++)soul(e,'xp',6,165);
 // v4.7.0 — 보물 정예 처치의 임팩트 파동·전설/제련 음을 확실히 살린다.
 effect(e,7,380,.71,0,true);effect(e,8,492,.66,0,true);effect(e,4,264,.5);
 spark(e,'#f7c375',46,277);impact(9);G.flash=Math.max(G.flash,.27);hitstop(.034);
 sound.play('forge');sound.play('legend');
 if(!boss)announce('보물 정예 처치  ·  전설 발견',1.82)
}
function harvest(e){
 if(e.dead)return;
 e.dead=true;corpse(e);if(typeof synOnKill==='function')synOnKill(e);S.kills++;R.kills++;G.combo++;G.comboT=2.5;sunKill(e);kill4(e);
 if(typeof juiceOnKill==='function')juiceOnKill(e);   // v4.7.0 연쇄 열기(Fever) 15/35/60/100
 if(!R.endless){R.recentKills??=[];R.recentKills.push(G.t);if(R.recentKills.length>400)R.recentKills.shift()}
 R.score+=e.boss?200:e.elite?30:2;
 if(e.boss){if(typeof storyOnBoss==='function')storyOnBoss(e)}
 else if(typeof storyBump==='function')storyBump('kill',1);
 if(e.boss){
  R.guardians++;S.bosses++;metaBoss(S.zone);if(R.event&&!R.endless)R.event=null;S.cinders4+=R.endless?2:1;G.danger=[];G.shots=[];G.fields=[];G.storm=0;
  sound.fight(false);fountain(e);impact(11);P.inv=2.2;heal(A.hp*.55,true);
  if(R.endless){
   G.boss=null;R.cycle++;R.affixes=sorted4(seals.map((_,i)=>i)).slice(0,3);R.elite=R.t+22;R.hazard=R.t+14;R.surround=R.t+18;
   announce('심장석 +2  ·  무한 심연 '+(R.cycle+1)+'층',2.8)
  }else{
   R.status='won';G.cleared=true;G.active=false;G.victory=2.18;S.trialWins++;
   for(const f of G.enemies)if(!f.dead){f.dead=true;corpse(f)}
   if(S.zone===5){
    S.totalRuns++;S.wins++;S.bestSurvival=Math.min(S.bestSurvival||Infinity,S.routeTime)
   }
   announce(Z.boss+' 격파',2.16)
  }
  save();return
 }
 if(e.elite){
  S.elites++;
  if(e.hoard){R.hoards++;metaHoard();if(typeof storyBump==='function'){storyBump('hoard',1);if(e.variant===1)storyBump('goblin',1)}fountain(e)}
  else{
   if(e.mutant==='분열')for(let i=0;i<5;i++){
    const o=enemy(1,bound(pos(e,i*TAU/5,92)));o.size*=.83;o.speed*=1.35
   }
   if(e.mutant==='폭발')warning({},e,132,.95,e.power,3);
   if(!R.stone||Math.random()<.22){stoneDrop(e,0);R.stone=true}
   soul(e,'ore',5);soul(e,'xp',18);if(Math.random()<.56)dropItem(e,2);
  }
 }else{
  // v4.7.0 — 몹 수가 절반으로 줄어든 만큼 경험치·별철 가치를 2배로 보정해 레벨업·열기 템포를 유지한다.
  soul(e,'xp',e.shade?8:e.kind===2?4:2,38);
  if(R.kills===1)dropItem(e,1,0);
  else if(Math.random()<.0044)dropItem(e,1);
  if(R.kills%55===0&&S.potions<3){S.potions++;pop(P,'물약 +1','#ffbbb0')}
  if(R.kills%54===0)soul(e,'ore',1);
  if(R.kills%160===0)soul(e,'magnet',1,44);
  if(R.kills%140===0)soul(e,'heal');
  if(S.id===2&&e.dot>0){
   for(let o of G.enemies)if(!o.dead&&dist(o,e)<117)o.dot=Math.max(1.48,o.dot)
  }
 }
}
function settleTrial(){
 // Permanent progress accrues only on a new defeat or a completed territory.
 if(R.paid)return;
 R.paid=true;gatherAll();
 S.xp+=Math.floor(Math.min(R.kills,1600)*.16)+R.guardians*70;
 while(S.xp>=need()){S.xp-=need();S.lv++;S.pending++}
 recalc();save()
}
function goForward(){
 if(!R||R.endless||R.status!=='won')return;
 settleTrial();S.trial=null;S.step=0;S.legacyPass=false;
 if(S.zone===5){S.zone=0;S.cycle++;S.routeTime=0;S.opened=[]}else S.zone++;
 S.routeZone=S.zone;S.routeCycle=S.cycle;
 launch(false)
}
function takeReserve(){
 if(!S.archive?.length)return;
 const n=Math.min(S.archive.length,48-S.bag.length);
 if(n===0)return say('가방에 빈칸을 만드세요.');
 S.bag.unshift(...S.archive.splice(0,n));save();inventory(true);say('보관 장비 '+n+'개를 꺼냈습니다.')
}

