'use strict';
// Logical coordinates are on the ground. The renderer foreshortens the y axis.
const MW=2040,MH=2040,ISO=2/3,limits=[235,1805,444,1708];
const camps=[[pt(654,1250),pt(802,675),pt(1508,983),pt(1030,1094),pt(1040,530)],
 [pt(730,1215),pt(1420,1350),pt(1300,630),pt(935,960),pt(1020,520)],
 [pt(678,1270),pt(1450,1040),pt(676,674),pt(1040,997),pt(1030,507)],
 [pt(681,1237),pt(1512,1330),pt(560,678),pt(1157,847),pt(1022,470)],
 [pt(682,1262),pt(841,673),pt(1539,1342),pt(1160,966),pt(1011,470)],
 [pt(724,1248),pt(1478,727),pt(510,715),pt(1031,1040),pt(1012,496)]];
let keys={},stick=pt(0,0),holding=false,queue=[],cam={x:0,y:0,zoom:1};
// v4.4.0 · 하데스식 손맛 상수 — 대시 직후 공격 보강 · 입력 버퍼 · 짧은 히트스톱
const HADES={dashWindow:.28,dashStrike:1.35,dashLunge:58,dashArc:2.3,buffer:.16,stopCrit:.03,stopCritElite:.038,stopDash:.046,stopHeavy:.04,stopMax:.05};
function release(){keys={};releasePad();attackId=null;holding=false;queue=[];if(P){P.goal=null;P.lock=null;P.vx=P.vy=0;P.attackHold=0;P.running=false;P.dashArmed=false;P.dashUntil=0;P.dashStrikeT=-9;P.bufAtk=0;P.bufSkill=null}}
function bound(p){p.x=clamp(p.x,limits[0],limits[1]);p.y=clamp(p.y,limits[2],limits[3]);return p}
function move(p,a,d){p.x+=Math.cos(a)*d;p.y+=Math.sin(a)*d;bound(p)}
function vector(){
 let x=stick.x+!!keys.ArrowRight-!!keys.ArrowLeft,y=stick.y+!!keys.ArrowDown-!!keys.ArrowUp;
 if(!opts.alt){x+=!!keys.KeyD-!!keys.KeyA;y+=!!keys.KeyS-!!keys.KeyW}
 return Math.hypot(x,y)>.12?Math.atan2(y,x):null
}
function near(p=P,max=Infinity,skip=[]){
 let best=null;for(let e of G.enemies){let d=dist(e,p)-e.r;if(!e.dead&&!skip.includes(e)&&d<max){best=e;max=d}}return best
}
function target(){return P.lock&&!P.lock.dead?P.lock:near()}
function spot(){return camps[S.zone][S.step]}
function later(t,run){G.timers.push({t,run})}
// v4.7.0 성능 — 대형 스킬 포함 이펙트 하드캡(36 · 절전 22). 가득 차면 오래된/작은 것부터 교체한다.
function effect(p,id,r,life=.4,a=0,ground=false){
 if(R){
  const cap=opts.low?22:36;
  if(G.fx.length>=cap){
   let idx=0,worst=Infinity;
   for(let i=0;i<G.fx.length;i++){const f=G.fx[i],score=f.r+(f.t/Math.max(.01,f.life))*24;if(score<worst){worst=score;idx=i}}
   const old=G.fx[idx];
   if(old.r>r*1.7&&old.t>life)return;
   G.fx.splice(idx,1)
  }
 }
 G.fx.push({x:p.x,y:p.y,id,r,t:life,life,a,ground})
}
function spark(p,c,n=12,force=110){
 if(opts.low)n=Math.floor(n*.5);
 const cap=opts.low?70:130;
 for(let i=0;i<n&&G.dust.length<cap;i++){
  const a=rand(0,TAU),speed=rand(.3,1)*force;
  G.dust.push({x:p.x,y:p.y,h:rand(20,55),vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,vz:rand(20,175),t:rand(.18,.47),c})
 }
}
// v4.7.0 — 데미지 숫자 하드캡 18(절전 10). 틱 피해 같은 낮은 중요도 숫자는 자리가 없으면 합치지 않고 건너뛴다.
function pop(p,str,c='#fff1d5',big=false,h=74,low=false){
 if(R){
  const cap=opts.low?10:18;
  if(G.nums.length>=cap){
   if(typeof str==='string'&&!/^\d/.test(str))G.nums.shift();
   else if(low&&!big)return;
   else{
    const weak=G.nums.findIndex(n=>n.small);
    if(weak>=0)G.nums.splice(weak,1);
    else if(!big)return;
    else G.nums.shift()
   }
  }
 }
 G.nums.push({x:p.x+rand(-18,18),y:p.y,h,str,c,big,t:big?.98:.76,small:!!low})
}
function impact(power){G.shake=Math.max(G.shake,power);if(!R||power>=7)G.stop=Math.max(G.stop,Math.min(R?HADES.stopMax:.075,power*(R?.0042:.006)))}
// 하데스식 마이크로 히트스톱 — 28~50ms만 멈춰 타격의 무게를 남기고 모바일 프레임은 지킨다.
function hitstop(sec){if(G&&sec>0)G.stop=Math.max(G.stop,Math.min(HADES.stopMax,sec))}
function scenery(){
 const z=S.zone;
 let decor=[
 [[2,265,525,296],[1,435,1005,104],[0,1380,504,195],[1,1212,1370,109],[4,1715,1633,252],[3,362,706,134],[7,1155,766,94],[4,93,1497,322],[2,855,1910,320],[7,450,1630,128],[1,1575,1500,126],[2,1825,775,241],[9,809,1060,175],[9,1293,1520,205],[9,505,810,169]],
 [[5,480,760,203],[5,1546,548,162],[6,600,855,100],[6,1296,1522,96],[0,1830,920,232],[5,1130,1740,167],[6,1559,877,101],[3,358,1327,125],[5,250,1520,153],[7,1205,777,100],[2,170,774,240],[9,931,1435,188]],
 [[11,735,501,211],[11,1350,496,211],[2,1675,637,287],[2,203,959,272],[3,1580,1462,153],[0,478,1617,210],[6,1303,1444,109],[1,645,985,110],[7,998,1544,102],[11,1792,1130,197],[1,1395,837,112],[9,506,1165,172],[9,1124,722,165]],
 [[9,846,1360,176],[9,1310,710,178],[9,650,846,244]],[],[]][z];
 G.props=decor.filter(([id])=>![1,3,6].includes(id)).map(([id,x,y,w])=>({id,x,y,w}));
 G.pools=G.props.filter(t=>t.id===9);
 G.chest=[pt(1425,1434),pt(458,611),pt(1635,1554),pt(1670,738),pt(1650,660),pt(1531,1439)][z];
 G.chest={...G.chest,id:10,w:77,opened:S.opened.includes(z)};
}
function loadZone(retry=false){
 if(!expedition){enterTrial(retry);return}
 R=null;initWorld(retry)
}
function initWorld(retry=false){
 saveV2(S);heritage4();H=heroes[S.id];Z=zones[S.zone];A=values();
 let base=spot(),where=S.step===0?pt(534,1470):bound(pos(base,Math.PI*.65,280));
 G={t:0,elapsed:0,enemies:[],dust:[],fx:[],shots:[],danger:[],pools:[],nums:[],drops:S.ground||[],timers:[],corpses:[],fields:[],ghosts:[],lights:[],
  shake:0,stop:0,flash:0,red:0,active:false,stageDelay:.45,wave:0,boss:null,combo:0,comboT:0,callout:'',callT:0,serial:0,
  gate:{...camps[S.zone][4],id:8,w:205},intro:S.step?0:4,skillT:0,skillName:'',saved:0,autoLoot:false};
 P={...where,hp:retry?A.hp:clamp(S.hp,1,A.hp),a:-.8,r:20,cd:[0,0,0,0,0,0],cool:[0,0,0,0,0,0],
  lock:null,goal:null,walk:0,running:false,inv:1.4,swing:0,wind:0,swingTotal:0,atk:0,chain:0,dash:0,guard:0,hide:0,wet:false,
  hurt:0,spell:0,lastHit:10,attackHold:0,hitType:0,dashUntil:0,dashArmed:false,dashStrikeT:-9,bufAtk:0,bufSkill:null};
 if(retry){S.potions=3+metaSeedPotions();S.mind=100;S.flint=Math.max(S.flint,1+metaSeedFlint())}
 release();scenery();setupNight();ready4();if(R)deployTrial();initMotion();mode='play';modal='';sound.fight(!!G.boss);buildHUD();camera(1,true);save();if(R){afterDeploy();if(typeof storyOnDeploy==='function')storyOnDeploy();return}
 if(typeof storyOnDeploy==='function')storyOnDeploy();
 if(S.step===4)G.cleared=true;
 if(S.done)ending();else if(S.pending)perkPanel();
}
function start(id){if(typeof voiceStop==='function')voiceStop();resumeV2(id)}
function enemy(kind,p,elite=false,boss=false){
 const z=S.zone,tier=1+z*.63+z*z*.17;
 const max=Math.round((boss?[2560,5700,9600,14500,21700,30600][z]:elite?465:[72,54,57][kind])*(boss?1:tier)*(1+S.cycle*(boss?2.15:1.7)+S.cycle*S.cycle*.42));
 let e={...bound(p),uid:++G.serial,hp:max,max,kind,boss,elite,r:boss?57:elite?37:20,walk:Math.random()*5,running:false,
  size:boss?[241,218,235,249,255,276][z]:elite?150:[80,88,78][kind],hurt:0,dead:false,knock:0,stun:0,
  atk:boss?1.15:rand(.23,1.36),wind:0,swing:0,phase:1,index:0,right:p.x<P.x,
  speed:(boss?103:elite?96:[119,169,89][kind])*(1+z*.075+Math.min(.25,S.cycle*.05)),dot:0,tick:0,
  power:(boss?46:elite?25:[11,9,13][kind])*(1+z*.36)*(1+.48*S.cycle),a:dir(p,P),
  name:boss?Z.boss:elite?Z.elite:Z.foes[kind]};
 if(R){scaleMob(e);variant4(e)}G.enemies.push(e);return e
}
function spawnPack(){
 let n=7+S.zone+(S.step===1?1:0),center=spot();
 for(let i=0;i<n;i++){
  const kind=i<2?2:i%2;
  let p=pos(center,i*TAU/n+G.wave*.75,rand(88,215));
  if(dist(p,P)<120)p=pos(P,dir(P,p),146);
  enemy(kind,p)
 }
 if(S.step===2&&G.wave===2)enemy(3,{...center},true);
}
function encounter(){
 G.active=true;G.wave=1;G.intro=0;if(P.goal?.what==='seek')P.goal=null;
 if(S.step===3){
  G.boss=enemy(3,{...spot()},false,true);sound.fight(true);sound.play('boss');impact(6);
  effect(spot(),7,468,1.12,0,true);G.callout=Z.title;G.callT=2;if(typeof voicePlay==='function')voicePlay('boss',S.zone)
 }else spawnPack()
}
function dropItem(p,min=0,slot){
 const it=item(min,slot);
 let pos0=bound(pos(p,rand(0,TAU),rand(24,68)));
 for(let j=0;j<8&&G.drops.some(d=>dist(d,pos0)<72);j++)pos0=bound(pos(p,j*2.4,75+j*11)); G.drops.push({...pos0,it,t:0});sound.play(it.grade===3?'legend':'loot',it.grade);
 spark(pos0,colors[it.grade],it.grade===3?35:9,85);
 if(it.grade===3){
  S.legends++;if(typeof metaLegend==='function')metaLegend(it);say('전설 발견   ·   '+it.name,colors[3]);
  // v4.7.0 — 전설 드랍 시 짧은 임팩트 파동과 전설 음을 확실히 남긴다.
  if(R){
   effect(pos0,8,436,.58,0,true);effect(pos0,4,244,.46);spark(pos0,'#ffd27a',28,220);impact(6);G.flash=Math.max(G.flash,.2);
   if(typeof juiceReward==='function')juiceReward('legendaryDrop',pos0);   // 수목 VFX 4행 — 전설 빛기둥·한지 파편
   juicePop({name:'전설 발견',sub:it.name,color:'#e0a34e'})
  }
 }
}
function pickup(d,quiet=false){
 if(!d||!G.drops.includes(d))return false;
 if(isStone(d))return takeStone(d,quiet);
 if(S.bag.length>=48){say('가방이 가득 찼습니다. 장비를 분해하세요.');return false}
 S.bag.unshift(d.it);G.drops.splice(G.drops.indexOf(d),1);sound.play('take');
 if(!quiet)say(d.it.name+'   ·   가방에서 비교',colors[d.it.grade]);save();return true
}
function lootAround(){
 let list=G.drops.filter(d=>dist(P,d)<215).sort((a,b)=>priority(b)-priority(a));
 if(list.length){
  const result=[];
  let gear=0;
  for(const d of list){
   if(!isStone(d)&&S.bag.length>=48)break;
   if(pickup(d,true)){if(isStone(d))result.push(stoneMessage(S.runeLog[0]));else gear++}
  }
  if(result.length)say(result[0]+(result.length>1?' 외 룬 '+(result.length-1)+'개':'')+(gear?'  ·  장비 '+gear+'개':''),'#d4c1ff');
  else if(gear)say((gear===1?list[0].it.name:'장비 '+gear+'개 획득')+'  ·  가방에서 비교',colors[list[0].it.grade]);
  else{
   const stone=G.drops.find(isStone);
   if(stone)go(stone,'loot');else say('가방이 가득 찼습니다. 장비를 분해하세요.')
  }
  return
 }
 if(!G.chest.opened&&dist(P,G.chest)<135)return openChest();
 if(S.step===4&&dist(P,G.gate)<195)return passage();
 let first=G.drops.find(isStone)||G.drops.slice().sort((a,b)=>dist(P,a)-dist(P,b))[0];
 if(first)go(first,'loot');else if(!G.chest.opened&&dist(P,G.chest)<380)go(G.chest,'chest');else seek()
}
function openChest(){
 if(G.chest.opened)return;
 G.chest.opened=true;if(!R)S.opened.push(S.zone);S.ore+=6;S.potions=Math.min(3,S.potions+1);
 dropItem(G.chest,2);stoneDrop(G.chest,2);sound.play('forge');spark(G.chest,'#ffdc83',38);
 say('봉인함 개방   ·   룬 · 별철 6개 · 희귀 이상 장비');save()
}
function heal(n,show=false){
 const a=Math.min(A.hp-P.hp,n);P.hp+=a;
 if(show&&a>=1)pop(P,'+'+Math.round(a),'#a6f4ae',true,110)
}
function earn(n){
 S.xp+=n*(1+metaXpBonus()/100);while(S.xp>=need()){S.xp-=need();S.lv++;S.pending++;recalc();heal(A.hp);sound.play('level');effect(P,7,342,.9,0,true);pop(P,'레벨 '+S.lv,'#ffe49b',true,145)}
}
function corpse(e){
 G.corpses.push({...e,t:e.boss?2.4:1.1});spark(e,e.boss?'#ffb45a':'#dd6341',e.boss?48:10);
}
function fallen(e){
 if(e.dead)return;recordMob4(e);
 if(R)return harvest(e);
 e.dead=true;corpse(e);G.combo++;G.comboT=3.4;S.kills++;sunKill(e);kill4(e);
 if(e.boss){
  S.bosses++;metaBoss(S.zone);G.danger=[];G.shots=[];G.fields=[];G.flash=.45;impact(12);sound.fight(false);
  for(const m of G.enemies)if(!m.dead){m.dead=true;corpse(m)}
  dropItem(e,3);dropItem(e,2);stoneDrop(e,1);S.ore+=12;S.step=4;G.cleared=true;G.active=false;
  if(S.zone===5){S.wins++;S.totalRuns++;S.best=S.best?Math.min(S.best,S.seconds):S.seconds}
  G.callout=Z.boss+' 처치';G.callT=3;heal(A.hp);S.potions=3+metaSeedPotions();
  later(.63,()=>sound.play('level'));
 }else{
  if(e.elite){if(!S.eliteStones.includes(S.zone)){stoneDrop(e,0);S.eliteStones.push(S.zone)}S.elites++;S.ore+=5;dropItem(e,2);S.potions=Math.min(3,S.potions+1)}
  else if(S.kills===1)dropItem(e,1,0);
  else if(Math.random()<.157||G.wave===2&&!G.enemies.some(m=>!m.dead))dropItem(e);
  if(S.kills%12===0&&S.potions<3){S.potions++;pop(P,'물약 +1','#ffbbb0')}
  if(S.id===2&&e.dot>0){
   effect(e,3,132,.34);for(const o of G.enemies)if(!o.dead&&dist(o,e)<148)o.dot=Math.max(2,o.dot)
  }
 }
 earn(e.boss?155:e.elite?65:11+S.zone*2);if(e.boss||e.elite||S.pending)save()
}
function strike(e,mult,extra={}){
 if(e.dead||e.transition>0)return;
 if(R&&typeof synPreStrike==='function')synPreStrike(e);   // v4.6.0 — 타격 전 원소 상태 스냅숏(이번 타격이 붙인 상태로 제 반응이 터지지 않게)
 extra={...extra};const bonus=runeDamage(e,extra,mult);
 const jc=R&&!extra.tick&&!extra.rx&&typeof juiceJustCrit==='function'&&juiceJustCrit();   // v4.7.0 저스트 대시 — 다음 일격 확정 치명 ×1.6
 let crit=jc||!extra.tick&&!synNoCrit()&&(extra.crit||Math.random()<(A.crit+(extra.sun||0)+(extra.critBonus||0)+(wornPower(28)&&P.lit?15:0)+(branch(0,2,2)&&e.elite?18:0)+(S.id===0&&e.dot>0?18:0))/100);
 let f=A.atk*mult*(P.wet?.8:1)*rand(.91,1.09)*(crit?1.82+talent(15)*.28+(R?R.passives[3]*.2:0):1)*bonus;
 if(jc)f*=1.6;
 f*=battleFactor(e,extra,crit);if(R)f*=trialDamage(e,extra);
 if(R)f*=synDamageMul(e,extra);   // v4.6.0 — 배수진·서리 봉인·반응·규칙 파괴 배율
 if(P.lit)f*=1+.22*talent(10);
 if(S.mind<50)f*=1+.35*talent(11)+(wornPower(11)?.24:0);
 if(wornPower(8)&&(e.cut>0||e.toxin>0||e.ash>0||e.dot>0))f*=1.36;
 if(wornPower(12)&&extra.skill&&(e.elite||e.boss))f*=1.35+(e.hp<=e.max*.35?.25:0);
 if(extra.tick&&wornPower(10))f*=1.7;
 if(extra.skill)f*=1+A.amp/100;
 if(extra.tick&&!extra.affliction||S.id===1&&extra.skill)f*=1+A[H.element]/100;
 if(!extra.tick&&extra.skill&&hasLeg(0)&&Math.random()<.18){f+=1.2*A.atk;effect(e,2,145)}
 if(crit&&hasLeg(2))reduceCD(.18);
 if(extra.dot)e.dot=Math.max(e.dot,extra.dot);
 if(!extra.tick){
  const amount=Math.min(A.hp-P.hp, G.siphon, Math.min(e.hp,f)*(A.leech+(extra.drain||0)+(wornPower(11)&&S.mind<50?12:0)+(S.id===3&&e.dot>0?6:0))/100);
  if(amount>0){heal(amount);G.siphon-=amount}
 }
 if(extra.dashStrike&&!extra.tick)f*=HADES.dashStrike;   // 대시 일격 +35%
 if(!e.boss&&!extra.tick){
  // 방향 넉백 + 일반 적 짧은 경직(보스는 절대 경직·밀치기 없음)
  const kBase=extra.dashStrike?205:extra.skill?34:crit?82:24;
  const k=Math.max(extra.force||0,kBase*(S.id===1?1.45:1));
  if(k>0){e.knock=Math.max(e.knock,k*(e.elite?.36:1));e.ka=dir(P,e)}
  const st=extra.dashStrike?(e.elite?.05:.12):crit?(e.elite?0:.07):extra.skill?(e.elite?0:.045):0;
  if(st>0)e.stun=Math.max(e.stun,st);
  if(extra.stun)e.stun=Math.max(e.stun,extra.stun*(e.elite?.45:1))
 }else if(!e.boss){
  if(extra.force){e.knock=extra.force*(e.elite?.33:1);e.ka=dir(P,e)}
  if(extra.stun)e.stun=Math.max(e.stun,extra.stun*(e.elite?.45:1))
 }
 let amount=Math.max(1,Math.round(f));const dealt=Math.min(amount,Math.max(1,e.hp));e.hp-=amount;
 if(R&&typeof juiceDamage==='function')juiceDamage(dealt);   // v4.7.0 — 3초 평균 DPS 계측(오버킬 제외)
 // 틱 피해는 숫자가 북적일 때 건너뛰어 캔버스 텍스트 렌더를 줄인다.
 if(!extra.tick||crit||amount>=120||G.nums.length<(opts.low?7:12))
  pop(e,amount+(crit?'!':''),extra.affliction?({bleed:'#f1877f',burn:'#ffb26e',poison:'#91de93'})[extra.affliction]:extra.tick?H.color:crit?'#ffdc72':'#f8f5e9',crit||amount>=250,e.size*.83+rand(0,20),!!extra.tick);
 if(!extra.tick){
  e.hurt=.125;e.hitFlash=Math.max(e.hitFlash||0,extra.dashStrike?.16:crit?.12:.085);
  spark(e,H.color,crit?11:5);effect(e,2,crit?112:73,.21,rand(-.8,.8));
  sound.play('hit');
  if(!R)impact(crit?4:1.7);
  else{
   if(extra.dashStrike)hitstop(crit?HADES.stopDash+.004:HADES.stopDash);
   else if(crit)hitstop(e.elite||e.boss?HADES.stopCritElite:HADES.stopCrit);
   else if(extra.heavy)hitstop(HADES.stopHeavy);
   // v4.7.0 — 서바이벌에서도 치명타·대시 일격·강타의 미세 화면 흔들림을 복원(과하지 않게 2~3.4)
   if(opts.shake&&!opts.low){
    if(extra.dashStrike)impact(3.4);
    else if(crit)impact(2.3);
    else if(extra.heavy)impact(2.5)
   }
  }
  if(jc&&typeof juiceJustCritDone==='function')juiceJustCritDone(e)
 }
 if(R){if(typeof synOnStrike==='function')synOnStrike(e,extra);if(e.hp<=0)fallen(e);else if(e.boss)rageShift(e);return}
 if(e.boss&&e.phase===1&&e.hp<=e.max*.5){
  e.hp=Math.ceil(e.max*.5);e.phase=2;e.transition=1.35;e.index=1;e.atk=1.54;e.wind=0;
  G.danger=[];G.shots=[];G.callT=2;G.callout='2단계   ·   '+Z.rage;impact(9);effect(e,7,500,1.15,0,true);sound.play('boss');
  for(let i=0;i<3;i++)enemy(i%2,pos(e,i*TAU/3,182));return
 }
 if(e.hp<=0)fallen(e)
}
function area(p,r,m,o={},a=null,arc=Math.PI){
 r*=o.cast?.sz||1;let hits=0;
 for(const e of G.enemies)if(!e.dead&&dist(e,p)<r+e.r&&(a===null||dist(p,e)<47||Math.cos(dir(p,e)-a)>Math.cos(arc))){
  strike(e,m,o);hits++
 }
 return hits
}
function reduceCD(t){for(let j=0;j<4;j++)P.cd[j]=Math.max(0,P.cd[j]-t)}
function hurt(amount){
 if(P.inv>0||P.hide>0||P.hp<=0||G.cleared){
  // v4.7.0 저스트 대시(완벽 회피) — 대시 무적/대시 직후 창에 위험을 아슬아슬하게 비끼면 발동
  if(R&&P.dash>0&&P.hp>0&&!G.cleared&&typeof justDash==='function')justDash();
  return;
 }
 let v=Math.round(amount*(wornPower(21)&&P.hp<A.hp*.45?.60:1)*(wornPower(25)&&!P.lit?.8:1)*(R?wardFactor():1)*rampage()*(P.guard>0?.5:1)*(1-A.armor/100)*(1-metaGuard())*(P.lit?(wornPower(5)?.69:.88):1)*(R?synHurtMul():1));   // v4.6.0 유리칼의 맹세 +35%
 if(P.hp<=v&&wornPower(13)&&!S.spent){
  S.spent=true;P.hp=A.hp*.5;S.mind=Math.max(S.mind,50);P.inv=2;effect(P,3,324);say('불사조의 깃갑 · 다시 타오른 생명');sound.play('ignite');save();return
 }
 P.hp=Math.max(0,P.hp-v);P.hurt=.18;P.inv=R?.39:.24;P.lastHit=0;counter4();G.red=.32;impact(4);
 // 피격 정지의 첫 화면부터 충격 자세로 바꾼다.
 if(!P.dash){P.pose=heroPose(P);P.old=null;P.animType=P.pose.type;P.animAge=0}
 sound.play('hurt');pop(P,'−'+v,'#ff8075',true,100);
 if(R&&typeof synOnHurt==='function')synOnHurt(v);   // v4.6.0 원혼의 메아리
}
function attackAnim(a,t=.28,wind=.07){
 P.a=a;P.swing=t;P.swingTotal=t;P.wind=wind;P.running=false;startSwing(t,wind,a);P.pose=heroPose(P);P.animType=P.pose.type;P.animAge=.022;P.old=null
}
function shoot(src,tgt,friendly,power,speed=365,a=dir(src,tgt)){
 G.shots.push({x:src.x,y:src.y,a,t:1.74,friendly,power,speed,target:tgt})
}
function attack(){
 if(P.atk>0||P.spell>0||P.dash>0){
  // 입력 버퍼 — 공격 막이 끝나기 0.16초 안에 누른 공격은 첫 준비 프레임에 바로 나간다.
  const w=P.atk>0?P.atk:P.dash>0?P.dash:P.spell;
  if(w<=HADES.buffer)P.bufAtk=G.t+HADES.buffer;
  return
 }
 let e=target(),a=e?dir(P,e):P.a;
 if(P.hide>0&&e&&dist(P,e)<500*(P.hiddenCast?.sz||1))return ambush(e);
 // 대시 일격 — 대시가 끝난 뒤 0.28초 안의 첫 공격
 const ds=P.dashArmed&&G.t<=P.dashUntil;
 P.dashArmed=false;P.bufAtk=0;P.dashStrikeT=ds?G.t:-9;
 P.atk=H.delay/(1+(A.haste+(R?synAtkSpeed():0)+(R&&typeof juiceHaste==='function'?juiceHaste():0))/100);P.chain=(P.chain+1)%3;
 const t=Math.min(.42,P.atk*.92),w=t*.29;attackAnim(a,t,w);
 sound.play(['blade','heavy','fire','blade'][S.id]);
 if(ds)sound.play('dash');
 later(w,()=>{
  if(ds){move(P,a,HADES.dashLunge);ghost()}
  if(S.id===2){
   shoot(P,e||pos(P,a,240),true,1.14*(ds?HADES.dashStrike:1),ds?705:575,a);
   if(ds){effect(pos(P,a,70),3,300,.4);pop(P,'대시 일격','#ff8075',true,122)}
   return
  }
  let fin=P.chain===0,r=H.reach;
  effect(pos(P,a,50),S.id===1?5:S.id===0&&fin?1:0,(S.id===1?193:191)*(ds?1.25:1),ds?.29:.22,a+Math.PI);
  area(P,r*(ds?1.28:1),(fin?1.32:1)*(ds?HADES.dashStrike:1),{force:S.id===1?225:28,dot:S.id===0&&fin?3:S.id===3&&fin?2:0,dashStrike:ds},a,ds?HADES.dashArc:1.46);
  if(ds){pop(P,'대시 일격','#ff8075',true,122);impact(4);spark(P,'#e57755',12,180)}
 })
}
function rush(a,len,force,stun,m,cast){
 if(cast.auto){const p=pos(P,a,len*.42);effect(p,S.id===1?5:1,len*1.26,.34,a+Math.PI);area(p,177,m,{skill:true,cast,force,stun,dot:S.id===0?3:0});return}
 const begin=pt(P.x,P.y);
 for(let i=0;i<5;i++){move(P,a,len/5);ghost()}
 P.inv=.35;impact(4);
 for(let e of G.enemies){
  let d=dist(begin,e),da=dir(begin,e)-a;
  if(Math.abs(Math.sin(da)*d)<82*cast.sz+e.r&&Math.cos(da)*d>=-38&&Math.cos(da)*d<len+48)
   strike(e,m,{skill:true,cast,force,stun,dot:S.id===0?3:0})
 }
 effect(pos(begin,a,len*.5),S.id===1?5:1,len+90,.31,a+Math.PI)
}
function ambush(e){
 const keep=R&&P.hiddenCast?.auto&&(vector()!==null||P.goal);
 P.hide=0;P.inv=.52;P.spell=.26;ghost();if(!keep)Object.assign(P,bound(pos(e,dir(P,e),44)));ghost();let a=dir(P,e);
 attackAnim(a);sound.play('venom');effect(P,4,213);effect(P,0,241,.31,a+Math.PI);
 area(keep?e:P,128,2.7,{skill:true,cast:P.hiddenCast,dot:4,crit:true});P.hiddenCast=null
}
function ghost(){
 const pose=heroPose(P);
 G.ghosts.push({x:P.x,y:P.y,pose,facing:P.facing,t:P.dash?.214:.175,hurt:0,hide:0,swing:0})
}
function tapSkill(k,auto=false){
 if(modal||mode!=='play')return;
 if(k===5){
  if(P.cd[5]>0)return;
  if(!S.potions||P.hp>=A.hp)return say(!S.potions&&R?'적 110마리마다 물약 충전':!S.potions?'적 12마리를 처치하면 물약 충전':'생명력이 가득 찼습니다.');
  S.potions--;heal(A.hp*(.5+metaPotionBonus()),true);if(wornPower(30)){P.inv=Math.max(P.inv,3);P.cd[3]=Math.max(0,P.cd[3]-8)}sound.play('drink');P.cd[5]=P.cool[5]=3.5;spark(P,'#98ff93',22);if(hasLeg(3))reduceCD(4);save();return
 }
 if(k===4){
  if(P.cd[4]>0){if(!auto&&P.cd[4]<=HADES.buffer)P.bufSkill={k:4,exp:G.t+HADES.buffer};return}
  if(P.spell>0||P.dash>0){if(!auto)P.bufSkill={k:4,exp:G.t+HADES.buffer};return}
  P.bufSkill=null;
  let e=near(P,235);
  P.a=vector()??(R&&P.steerUntil>=G.t?P.steer:P.goal?dir(P,P.goal):e?dir(e,P):P.a);
  P.dash=.2;P.dashAngle=P.a;P.inv=Math.max(P.inv,.43);P.slide=0;P.vx=P.vy=0;P.dashCD=0;P.bearing=P.a;P.flip=P.facing=Math.cos(P.a)<0?-1:1;footprint(P,1.8);P.swing=P.wind=0;P.pose=heroPose(P);P.animType='evade';P.old=null;P.goal=null;P.lock=null;P.cd[4]=P.cool[4]=H.dodge*(1-.12*blessing(10))*synDashCdMul();dash4();if(R)synDashMark();
  // 대시 직후 0.28초 안의 첫 공격은 대시 일격으로 보강된다.
  P.dashUntil=G.t+.2+HADES.dashWindow;P.dashArmed=true;
  if(R)P.justUntil=G.t+.32;   // v4.7.0 — 대시 직후 짧은 완벽 회피 창
  if(hasLeg(1))heal(A.hp*.05,true);G.dodgeBlast=wornPower(9);if(R)dashArt();sound.play('dash');return
 }
 if(S.id===3&&P.hide>0&&k===2){const e=near(P,476*(P.hiddenCast?.sz||1));if(e)ambush(e);return}
 if(P.cd[k]>0){if(!auto&&P.cd[k]<=HADES.buffer)P.bufSkill={k,exp:G.t+HADES.buffer};return}
 if(P.spell>0||P.dash>0){if(!auto)P.bufSkill={k,exp:G.t+HADES.buffer};return}
 P.bufSkill=null;
 let e=target(),a=e?dir(P,e):P.a,d=e?dist(e,P):Infinity,center=e&&d<440?pt(e.x,e.y):pos(P,a,138);
 const cast=attachCast(k);cast.auto=auto;if(R)cast.sz*=1+R.mods[k]*.10;P.cd[k]=P.cool[k]=H.moves[k][1]*(1-A.cdr/100)*runeCD(cast.r)*(R?1-R.mods[k]*.1:1)*synSkillCdMul();P.autoSpell=auto;P.spell=k===3?.46:.24;if(!auto)P.goal=null;
 attackAnim(a,k===3?.52:.32,.046);
 if(k===1&&S.id<=1||k===3&&S.id===3)P.slide=0;G.skillName=H.moves[k][0];G.skillT=auto?0:.67;
 let o={skill:true,cast};sound.play(['blade','heavy','fire','venom'][S.id]);
 if(k===3){if(R)ultArt();impact(7);G.flash=.17;P.inv=Math.max(P.inv,.46)}
 switch(S.id*4+k){
 case 0:
  effect(P,1,383,.34,a+Math.PI);effect(P,0,339,.33,a);area(P,185,2.2,{...o,dot:3.5});break;
 case 1:rush(a,258,75,.3,2.6,cast);break;
 case 2:
  P.spell=.52;for(let j=0;j<4;j++)later(j*.133,()=>{
   let t=near(P,230),b=t?dir(P,t):a;if(!P.dash)attackAnim(b,.16,0);sound.play('blade');
   effect(pos(P,b,53),j%2,281,.24,b+Math.PI+rand(-.45,.45));area(P,199,1.08,{...o,dot:3},b,1.95)
  });break;
 case 3:{
  if(e&&d<405&&d>92)move(P,a,d-64);
  effect(P,1,437,.54,a+Math.PI);effect(P,2,325,.4);
  let count=S.kills;for(let t of G.enemies)if(!t.dead&&dist(t,P)<230*cast.sz+t.r)strike(t,t.hp<=t.max*.35?10.8:5.4,{...o,dot:3});
  if(count<S.kills)P.cd[3]=Math.max(0,P.cd[3]-6);break}
 case 4:{
  let p=pos(P,a,76);effect(p,8,392,.48,0,true);effect(p,5,329);area(p,178,2.65,{...o,force:570,stun:.72});impact(7);break}
 case 5:rush(a,272,457,1.3,2.25,cast);break;
 case 6:P.guard=6;effect(P,7,480,.63,0,true);area(P,251,.8,{...o,stun:2});break;
 case 7:{
  const p=pt(P.x,P.y);effect(p,5,569,.68);effect(p,8,716,.93,0,true);
  area(p,331,6.5,{...o,force:310,stun:1});impact(10);later(.52,()=>{effect(p,5,435);area(p,383,2.3,o);sound.play('heavy');impact(7)});break}
 case 8:effect(center,3,293,.5);area(center,142,2.25,{...o,dot:4});break;
 case 9:{
  let visited=[],from=pt(P.x,P.y);
  for(let j=0;j<8;j++){
   let t=near(from,(j===0?450:280)*cast.sz,visited);if(!t)break;
   let start=from;visited.push(t);from=t;
   later(.085*j,()=>{G.fx.push({id:10,x:start.x,y:start.y,x2:t.x,y2:t.y,t:.24,life:.24});effect(t,3,130);strike(t,1.9,{...o,dot:4});sound.play('fire')})
  }break}
 case 10:G.fields.push({...center,r:196*cast.sz,cast,t:5,tick:0});effect(center,3,242);break;
 case 11:{
  let p=pos(P,a,Math.min(110,d*.45));
  for(let j=0;j<2;j++)later(j*.46,()=>{
   sound.play('fire');area(p,397,3.6,{...o,dot:4});effect(p,6,784,.62,0,true);
   for(let i=0;i<7;i++)effect(pos(p,TAU*i/7+2*j,145),3,310,.6);impact(8)
  });break}
 case 12:for(let j=0;j<2;j++)later(.105*j,()=>{effect(pos(P,a,57),0,231,.22,a+Math.PI+(.5-j));area(P,168,1.42,{...o,dot:4},a,1.9)});break;
 case 13:effect(P,4,483,.8);area(P,227,1.85,{...o,dot:5});heal(A.hp*.12,true);break;
 case 14:P.hiddenCast=cast;P.hide=2.5;effect(P,4,236);break;
 case 15:
  P.inv=1.23;P.spell=1.13;P.hide=0;
  for(let j=0;j<9;j++)later(.125*j,()=>{
   let t=near(P,414*cast.sz);if(!t||R&&P.dash)return;ghost();
   Object.assign(P,bound(pos(t,j*2.65,53)));let b=dir(P,t);attackAnim(b,.15,0);effect(t,j%2?0:4,204,.25,b+Math.PI);sound.play('blade');area(t,106,1.45,{...o,dot:3})
  });break;
 }
}

function warning(e,p,r,time,power,style=0,extra={}){
 G.danger.push({owner:e,x:p.x,y:p.y,r,t:time,life:time,power,style,...extra})
}
function resolveDanger(z){
 let e=z.owner;if(e.dead||e.transition>0)return;
 const d=dist(P,z),a=dir(z,P)-z.a;
 let hit=z.line?Math.cos(a)*d>=-15&&Math.cos(a)*d<=z.line+15&&Math.abs(Math.sin(a)*d)<z.r:d<z.r&&d>=(z.inner||0);
 if(hit)hurt(z.power);
 if(z.line){
  for(let i=1;i<=5;i++)effect(pos(z,z.a,z.line*i/5),z.style,158,.34);
  if(z.charge)Object.assign(e,bound(pos(z,z.a,z.line)))
 }else{
  effect(z,z.style,z.r*2.12,.41,0,true);if(!z.inner)effect(z,2,z.r*1.6,.26)
 }
 if(z.fan)for(let i=0;i<z.fan;i++)shoot(z,P,false,z.power*.48,220,z.a+TAU*i/z.fan);
 e.attackLength=e.swing=.4;if(e.elite||e.boss){impact(4);sound.play(z.style===3?'fire':'heavy')}
}
function bossMove(e){
 const phase=e.phase,fast=phase===2,n=e.index++%3,z=S.zone,time=(fast?.97:1.22)*(S.cycle?.94:1);
 e.wind=time;e.atk=time+(fast?1.31:1.76);
 e.a=dir(e,P);e.right=P.x>e.x;
 G.callout=Z.warnings[n];G.callT=time; sound.play('warn');
 const blast=(p,r,t=time,style=[5,3,4][z],ex={})=>warning(e,p,r,t,e.power,style,ex);
 if(R&&fast)bossEcho(e,n,time);
 if(z>=3)return nextBoss(e,n,time,fast,blast);
 if(z===0){
  if(n===0)blast(e,207,time,8,{a:e.a,fan:fast?12:7});
  if(n===1)for(let i=0;i<(fast?6:4);i++)blast(i?pos(P,TAU*i/5,142):P,87,time+i*.125,5);
  if(n===2)blast(e,fast?396:348,time,6,{inner:116})
 }
 if(z===1){
  if(n===0)blast(pos(e,e.a,96),184,time,8,{a:e.a,fan:fast?12:0});
  if(n===1)blast(e,79,time,3,{a:e.a,line:Math.min(524,dist(P,e)+130),charge:true});
  if(n===2)for(let i=-2;i<=2;i++)blast(pos(P,e.a+Math.PI/2,i*107),96,time+Math.abs(i)*.19,3)
 }
 if(z===2){
  if(n===0)blast(P,146,time,3,{a:e.a,fan:fast?15:9});
  if(n===1){
   blast(e,419,time,6,{inner:128});
   if(fast)blast(e,136,time+.79,4)
  }
  if(n===2)for(let i=-1;i<=1;i++)blast(e,50,time+Math.abs(i)*.18,4,{a:e.a+.7*i,line:572})
 }
}
function tickFoe(e,dt){
 if(e.dead)return;
 e.running=false;
 for(let k of ['hurt','hitFlash','stun','atk','wind','swing','transition','mark','shell','frozen','vine'])if(e[k]>0)e[k]=Math.max(0,e[k]-dt);
 if(e.transition>0)return;
 statusTick(e,dt);if(R&&typeof synTick==='function')synTick(e,dt);if(e.dead||e.transition>0)return;
 if(e.dot>0){
  e.tick-=dt;e.dot-=dt;
  if(e.tick<=0){strike(e,S.id===3?.46:.37,{tick:true});e.tick=.5}
  if(e.dead)return
 }
 if(e.knock>0){move(e,e.ka,e.knock*dt);e.knock=Math.max(0,e.knock-900*dt)}
 if(e.stun>0||e.wind>0||P.hide>0||e.swing>.14)return;
 let d=dist(e,P),a=dir(e,P);
 e.a=a;e.right=Math.cos(a)>0;
 if(R)separate(e);else for(const o of G.enemies)if(o!==e&&!o.dead&&o.uid<e.uid){
  let gap=e.r+o.r+7-dist(o,e);
  if(gap>0){let push=dir(o,e);if(!e.boss)move(e,push,gap*.36);if(!o.boss)move(o,push,-gap*.36)}
 }
 if(R&&ai4(e,dt,d,a))return;
 const reach=e.boss?139:e.hoard?175:e.elite?109:e.kind===2?300:62;
 if(d>reach&&e.swing<.19){
  move(e,a,e.speed*(e.frozen>0?.5:1)*(e.vine>0?.52:1)*(R?fieldSlow(e):1)*(hasSeal(4)&&!P.lit?1.32:1)*(e.toxin>0?.67:1)*Math.sqrt(rampage())*(e.phase===2?1.4:1)*dt);e.running=true;e.walk+=dt*(e.kind===1?14:10)
 }else if(d<P.r+e.r)move(e,a,-(P.r+e.r-d)*.27);
 if(e.atk>0)return;
 if(e.boss){if(d<172||e.index%3!==0||S.zone>=2)bossMove(e);return}
 if(d>reach+20)return;
 if(R&&e.hoard)return wardenMove(e,a);
 if(e.elite){
  e.wind=.94;e.atk=2.58;   // v4.7.0 — 몹이 적어진 전장에서 전조를 읽을 시간을 조금 더 준다.
  if(S.zone===3)warning(e,P,145,.86,e.power,7,{fan:7,a});
  else if(S.zone===4)warning(e,e,79,.88,e.power,3,{line:340,a,charge:true});
  else if(S.zone===5)warning(e,e,262,.86,e.power,4,{inner:87,fan:9,a});
  else warning(e,e,139,.82,e.power,8,{fan:5+S.zone*2,a});sound.play('warn')
 }else{
  if(!e.shade&&S.zone===3&&e.kind===2){e.wind=.65;e.atk=2.15;warning(e,P,72,.73,e.power,7);return}
  if(!e.shade&&S.zone===4&&e.kind===1&&e.index++%2===0){e.wind=.54;e.atk=2;warning(e,e,37,.54,e.power,3,{line:188,a,charge:true});return}
  if(!e.shade&&S.zone===5&&e.kind===0&&e.index++%2===0){e.wind=.55;e.atk=2;warning(e,e,110,.55,e.power,1,{a,fan:4});return}
  let aim=pt(P.x,P.y),melee=e.kind!==2;
  e.wind=melee?.33:.59;e.atk=melee?rand(1.2,1.94):2.32;
  later(e.wind,()=>{
   if(e.dead||e.stun>0)return;
   e.attackLength=e.swing=.30;
   if(melee){
    let p=pos(e,a,44);effect(p,1,94,.21,a+Math.PI);
    if(dist(P,p)<63)hurt(e.power)
   }else for(let k=(S.zone===2||S.zone===5)?-1:0;k<=((S.zone===2||S.zone===5)?1:0);k++)shoot(e,aim,false,e.power,257+S.zone*33,a+k*.24)
  })
 }
}
function tickShot(b,dt){
 if(b.friendly&&!b.target.dead)b.a=dir(b,b.target);
 b.t-=dt;b.x+=Math.cos(b.a)*dt*b.speed;b.y+=Math.sin(b.a)*dt*b.speed;
 if(b.friendly){
  if(near(b,12)||dist(b.target,b)<24){
   area(b,79,b.power,{dot:1.65});effect(b,3,169);b.t=0
  }
 }else if(dist(P,b)<28){hurt(b.power);effect(b,2,110);b.t=0}
}
function go(p,what='walk'){
 P.lock=null;P.goal={x:p.x,y:p.y,what,p};effect(p,7,73,.34,0,true)
}
function seek(){
 if(R)return G.cleared?passage():buildBook();
 if(G.active){P.lock=near();P.goal=null}
 else if(S.step===4)go(G.gate,'gate');
 else go(spot(),'seek')
}
function tickPlayer(dt){
 for(let k of ['spell','inv','swing','atk','wind','dash','hurt','hide','guard','attackHold'])P[k]=Math.max(0,P[k]-dt);
 for(let j=0;j<6;j++)P.cd[j]=Math.max(0,P.cd[j]-dt);
 // 입력 버퍼: 막이 풀리는 첫 프레임에 미리 누른 기술(대시 포함)을 바로 발동
 if(P.bufSkill){const b=P.bufSkill;if(G.t>b.exp)P.bufSkill=null;else if(P.cd[b.k]<=0&&P.spell<=0&&P.dash<=0){P.bufSkill=null;tapSkill(b.k)}}
 if(P.bufAtk&&G.t>P.bufAtk)P.bufAtk=0;
 P.lastHit+=dt;P.running=false;moveThrough(dt);
 P.wet=!(typeof earlyGrace==='function'&&earlyGrace())&&S.id===1&&G.pools.some(z=>dist(z,P)<z.w*.53);   // v4.7.0 초반 45초 보호막 — 물가 페널티 면제
 if(!G.active&&P.lastHit>4)heal(A.hp*.023*dt);
 if(P.dash>0){
  if((P.dashCD-=dt)<=0){
   P.dashCD=opts.low?.061:.035;ghost();footprint(P,.92)
  }
  move(P,R?P.dashAngle:P.a,dt*(S.id===3?1100:899)*(.64+.56*Math.sin(Math.PI*P.dash/.2)));return
 }
 let v=vector(),man=v!==null,want=holding||keys.KeyJ||P.attackHold>0;
 if(man){P.goal=null;P.lock=null}
 if(P.lock?.dead)P.lock=null;
 if(P.goal){
  let g=P.goal,d=dist(P,g);
  if(d<({gate:161,loot:125,chest:117,light:150,trader:158}[g.what]||11)){
   P.goal=null;
   if(g.what==='loot')pickup(g.p);
   if(g.what==='chest')openChest();
   if(g.what==='light')lightUp(g.p);
   if(g.what==='trader'){visitMerchant();return}
   if(g.what==='gate'){passage();return}
  }else v=dir(P,g)
 }
 let e=target();if(P.lock)want=true;
 if(R&&small&&opts.oneHand&&!G.cleared){
  if(P.hp<A.hp*.39&&S.potions&&!P.cd[5])tapSkill(5);
  if(S.mind<38&&!P.lit&&(S.flint||S.ore>=3))lightAction();
  if(!P.cd[3]&&!P.spell&&e&&dist(e,P)<298&&(G.boss||e.elite||G.enemies.length>22))tapSkill(3)
 }
 if(P.bufAtk&&G.t<=P.bufAtk&&!P.atk&&!P.spell&&!P.dash){P.bufAtk=0;attack()}
 if(R&&e&&!P.dash){autoFight(e);if(!want&&dist(P,e)<=H.reach+e.r)attack()}
 if(!e&&!P.goal&&!man&&!G.active&&!G.cleared&&want&&!G.stageDelay){go(spot(),'seek');return}
 if(want&&e&&dist(P,e)>H.reach*.86+e.r&&!(P.hide>0&&dist(P,e)<455)){
  if(!man&&!P.goal)v=dir(P,e);
 }else if(want&&(e||!P.goal))attack();
 stride(dt,v,man)
}
function tick(dt){
 if(R){if(modal)return;waveTick(dt);if(modal)return}
 if(G.stop>0){G.stop-=dt;return}
 G.t+=dt;G.elapsed+=dt;if(!R&&!(S.zone===5&&S.step===4))S.seconds+=dt;
 for(const k of ['red','comboT','flash','intro','stageDelay','callT','skillT','rxT'])G[k]=Math.max(0,G[k]-dt);
 if(!G.comboT)G.combo=0;
 G.shake=Math.max(0,G.shake-dt*41);
 tickPlayer(dt);if(modal)return;motionStep(dt);nightTick(dt);if(!G.cleared)spiritTick4(dt);if(R)tickTrial(dt);
 const now=G.timers;G.timers=[];
 for(const timer of now){timer.t-=dt;if(timer.t<=0)timer.run();else G.timers.push(timer)}
 for(const e of G.enemies){const old=e.wind;tickFoe(e,dt);if(e.wind>old)e.windSpan=e.wind}
 G.enemies=G.enemies.filter(e=>!e.dead);
 for(const z of G.danger){z.t-=dt;if(z.t<=0&&!z.owner.dead)resolveDanger(z)}
 G.danger=G.danger.filter(z=>z.t>0&&!z.owner.dead);
 for(const b of G.shots)tickShot(b,dt);
 G.shots=G.shots.filter(b=>b.t>0);
 for(const f of G.fields){
  f.tick-=dt;if(f.tick<=0){f.tick=.5;area(f,196,.68,{skill:true,cast:f.cast,dot:1.7});effect(pos(f,rand(0,TAU),rand(0,130)),3,135)}
 }
 for(const p of G.dust){p.x+=p.vx*dt;p.y+=p.vy*dt;p.h+=p.vz*dt;p.vz-=610*dt}
 for(const n of G.nums)n.h+=dt*50;
 for(const d of G.drops)d.t+=dt;
 for(const key of ['dust','nums','corpses','fx','ghosts','fields'])G[key]=G[key].filter(e=>(e.t-=dt)>0);
 if(P.hp<=0&&!G.cleared){S.deaths++;P.hp=A.hp;S.potions=3+metaSeedPotions();defeat();return}
 if(R){endTick(dt);return}
 if(!G.stageDelay&&!G.cleared){
  if(!G.active&&P.goal?.what!=='trader'&&!(S.step===0&&dist(P,G.lights[0])<210)&&dist(P,spot())<(S.step===3?307:339))encounter();
  else if(G.active&&!G.enemies.length&&S.step<3){
   if(G.wave===1){G.wave=2;spawnPack()}
   else {
    S.step++;G.wave=0;G.active=false;G.stageDelay=1;G.shots=[];G.danger=[];heal(A.hp*.19,true);
    if(S.step===3)S.potions=3+metaSeedPotions();
    save();say(S.step===3?'봉인 해제   ·   수문장이 깨어납니다':'무리 격파   ·   다음 봉인으로 이동')
   }
  }
 }
 if(S.pending&&!G.active&&!G.callT)perkPanel();
 if(G.t-G.saved>5){G.saved=G.t;save()}
}

