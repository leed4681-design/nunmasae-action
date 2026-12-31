'use strict';
const chants=[
 ['공전 칼날','천륜검진',0,'칼날이 주위를 돌며 닿은 적을 벤다.','두 겹으로 교차하는 여덟 검이 적진을 가른다.'],
 ['연쇄 번개','청룡 강림',1,'번개가 가까운 적들을 옮겨 다닌다.','청룡 두 줄기가 번개를 잇고 매 타격에 낙뢰를 남긴다.'],
 ['화염 폭풍','불사조의 날개',5,'적이 밀집한 곳에 불기둥을 일으킨다.','불새를 중심으로 불기둥이 연속으로 폭발한다.'],
 ['달낫','쌍월참',4,'돌아오는 낫을 던져 한 줄로 벤다.','붉은 달을 향해 네 자루의 낫이 왕복한다.'],
 ['독 안개','삼두사',6,'발밑에 적을 느리게 하는 독을 풀어 놓는다.','독사가 세 곳에 독무를 토하고 맹독이 번진다.'],
 ['파열종','만파의 종',12,'울리는 종이 주위의 적을 밀어내고 기절시킨다.','종소리가 세 차례 울려 먼 곳까지 대지를 가른다.']
];
const blessings=[
 ['순풍','공격 속도 +16% · 이동 속도 +8%',10],
 ['인력','구슬 획득 반경 +62 · 자동 기술 대기 −8%',11],
 ['불씨','모든 기술 피해 +16% · 모닥불 안에서 추가 피해 +10%',9],
 ['핏빛 서약','치명타 +9%p · 치명타 피해 +20%p',3],
 ['영약','최대 생명 +16% · 초당 생명 0.5% 회복',13],
 ['금강','받는 피해 −10% · 자동 기술 범위 +12%',14]
];
const arts=[
 ['그믐 질주','대시로 지나간 자리에 칼날을 남겨 240% 피해를 준다.',0],
 ['우레 걸음','대시가 끝나면 착지점에서 낙뢰가 퍼진다.',1],
 ['화신','궁극기 시전 시 여섯 불기둥이 솟는다.',8],
 ['혼백 회귀','궁극기로 구슬을 끌어오고 생명 35%를 회복한다.',13]
];
const glowColors=['#f2ce83','#90cff5','#f8955d','#ff908a','#b1df84','#83e2d8'];
const countAwake=()=>R.awake.filter(Boolean).length;
const spellName=i=>chants[i][+R.awake[i]];
const spellIcon=i=>spirit4(i,R.awake[i]);
const matchingRune=i=>S.runes.some(a=>a.includes(chants[i][2]));
const qualifies=i=>R.passives[i]>0||matchingRune(i);
// v4.7.0 — 초반 템포 압축: Lv.1~5는 완만하게(첫 판 15~20초 안에 여러 번 레벨업), Lv.6부터 기존 곡선.
const xpGoal=()=>{const l=R.level;if(l<=5)return Math.floor(2.5+l*3.4+l*l*.46);return Math.floor(4+l*5.4+l*l*.59)};
function trialStats(a){
 const b=R.passives;
 a.haste+=16*b[0];a.speed+=8*b[0];a.amp+=16*b[2];a.crit+=9*b[3];a.hp=Math.round(a.hp*(1+.16*b[4]));
 a.atk=Math.round(a.atk*(1+.02*Math.min(R.level-1,28)));
}
function trialDamage(e,x){
 let f=1+Math.min(.6,R.level*.012);
 if(x.cast)f*=1+.25*R.mods[x.cast.k];
 if(x.skill&&P.lit&&inLight(P)?.index>0)f*=1+.1*R.passives[2];
 if(P.lit&&inLight(P)?.index>0)f*=1.18;
 if(e.boss)f*=x.cast?.58:.42;
 else if(e.hoard)f*=.78;
 return f
}
function wardFactor(){return (1-.10*R.passives[5])*(P.lit&&G.storm>0?.95:1)}
function autoFight(e){
 if(P.spell||P.dash||G.nextCast>G.t||G.cleared)return;
 const d=dist(P,e)-e.r;
 if(S.id===3&&P.hide>0&&d<310){attack();return}
 const reach=[[168,252,194],[221,246,241],[424,443,365],[159,212,246]][S.id];
 for(let k=0;k<3;k++){
  const j=(G.autoIndex+k)%3;
  if(!P.cd[j]&&d<reach[j]&&(S.id!==3||j!==2||!P.hide)){
   G.autoIndex=(j+1)%3;G.nextCast=G.t+.49;tapSkill(j,true);return
  }
 }
}
function upgradeText(i,n){
 if(i>=6)return [
  '얼음창 '+(2+n)+'개 · '+(117+n*31)+'%',
  '사냥 '+(3.6+.55*n).toFixed(1)+'초 · '+(103+33*n)+'%',
  '저주 4초 · '+(123+45*n)+'%',
  (1+Math.floor(n/2))+'회 · '+(190+n*38)+'%',
  '반경 '+(105+n*12)+' · '+Math.round(31+n*11.8)+'%',
  (2.4+.36*n).toFixed(1)+'초 · '+Math.round(69+21.5*n)+'%'
 ][i-6];
 return [
  '칼날 '+(n+1)+'자루 · 접촉 피해 '+(52+17*n)+'%',
  '최대 '+(3+2*n)+'명 · 피해 '+(92+24*n)+'%',
  '폭발 반경 '+(117+n*24)+' · 피해 '+(143+44*n)+'%',
  '낫 '+(n<3?1:2)+'자루 · 편도 피해 '+(105+23*n)+'%',
  '독무 '+(3+n*.5)+'초 · 0.5초마다 '+(31+9*n)+'%',
  '반경 '+(193+n*32)+' · 피해 '+(139+30*n)+'%'
 ][i]
}
function cardInfo(id){
 const i=+id.slice(1),type=id[0],n=R.spells[i]+1;
 if(type==='s'){
  const awake=n===4&&qualifies(i);
  const sub=R.awake[i]?'각성':qualifies(i)?'조합 완성':blessings[i][0]+' 또는 '+stoneName(chants[i][2])+' 룬';
  return [awake?'각성':n===1?'새 자동 기술':'기술 강화',awake?chants[i][1]:chants[i][0],
   awake?chants[i][4]:chants[i][3],awake?'즉시 각성 · '+chants[i][0]:upgradeText(i,n),
   awake?'각성 완료':n+'/4  ·  '+sub,spirit4(i,awake),glowColors[i],awake]
 }
 if(type==='p'&&i>=12)return ['지속 효과',blessings[i][0],blessings[i][1],'모든 기술에 적용',(R.passives[i]+1)+'/2  ·  지속 강화',icon('runes',blessings[i][2]),'#d9bc84'];
 if(type==='p'){
  const awake=R.spells[i]===4&&!R.awake[i];
  return [awake?'각성 조건 완성':'지속 효과',blessings[i][0],blessings[i][1],awake?'즉시 각성 · '+chants[i][1]:chants[i][0]+'의 짝 효과',
   (R.passives[i]+1)+'/2  ·  지속 강화',icon('runes',blessings[i][2]),'#8ed0b1',awake]
 }
 if(type==='m')return ['종족 기술 강화',H.moves[i][0],'피해 +25% · 범위 +10% · 재사용 시간 −10%','현재 '+(R.mods[i]+1)+'/2 단계',i===3?'직접 발동 · 궁극기':'자동 발동 · '+H.name,icon('skills',S.id*4+i),'#ffb78a'];
 if(type==='r'&&typeof SYN_RULES!=='undefined'&&SYN_RULES[i]){
  const d=SYN_RULES[i];
  return ['규칙 파괴',d.name,d.desc,d.stat,'한 번 각인 · 이번 도전 한정',icon('runes',d.icon),'#b23a2c']
 }
 if(type==='a')return ['연계 기술',arts[i][0],arts[i][1],isDashArt(i)?'대시 연계':'궁극기 연계','한 번 습득 · 중첩 가능',icon(i<4?'abyss':'invocations',arts[i][2]),'#d0aff0'];
 return ['야영 보급',['생명의 샘','별철 광맥','해 뜨는 약속'][i],['생명력과 물약을 모두 채운다.','별철 15개를 얻는다.','정신력을 채우고 모든 기술을 즉시 준비한다.'][i],'즉시 적용','무한 심연',icon('utility',[0,7,8][i]),'#e8ca86']
}
function deal(){return deal4()}
function draft(){
 if(!R.cards){
  R.xp-=xpGoal();R.level++;R.cards=deal();recalc();
  heal(A.hp*.06);sound.play('level');
  if(typeof juiceReward==='function')juiceReward('levelUp',P);   // 수목 VFX 4행 — 레벨업 인장 폭발·빛기둥
  save()
 }
 drawDraft()
}
function chooseCard(j){
 if(modal!=='draft'||!R.cards?.[j])return;
 const id=R.cards[j],i=+id.slice(1);R.cards=null;R.lock=null;
 const before=typeof juiceCardBefore==='function'?juiceCardBefore():null;
 if(id[0]==='s'){R.spells[i]++;R.cool[i]=0}
 if(id[0]==='p')R.passives[i]++;
 if(id[0]==='m'){R.mods[i]++;P.cd[i]=0}
 if(id[0]==='r'&&typeof synTakeRule==='function')synTakeRule(i);
 if(id[0]==='a'){R.arts[i]=1;P.cd[isDashArt(i)?4:3]=0}
 if(id==='b0'){P.hp=A.hp;S.potions=3+metaSeedPotions()}
 if(id==='b1'){S.ore+=15;R.gold+=15}
 if(id==='b2'){S.mind=100;P.cd.fill(0);R.cool.fill(0)}
 recalc();evolveAll();P.inv=Math.max(P.inv,.76);
 effect(P,7,281,.55,0,true);spark(P,'#ffe3ac',18);sound.play('inscribe');
 if(typeof juiceCardPick==='function')juiceCardPick(id,before);   // v4.7.0 — 전→후 변화 + 강화 열기 버스트
 save();updateBar();hide();
}
function rerollDraft(){
 if(!R.reroll||modal!=='draft')return;
 const old=R.cards;let keys;
 for(let i=0;i<6;i++){keys=deal4(old);if(keys.some(v=>!old.includes(v)))break}
 if(keys.every(v=>old.includes(v)))return say('남은 선택지를 모두 보고 있습니다.');
 R.reroll--;R.cards=keys;save();drawDraft()
}
function evolveAll(){
 for(let i=0;i<chants.length;i++){
  if(R.spells[i]!==4||R.awake[i]||!qualifies(i))continue;
  R.awake[i]=true;R.cool[i]=0;R.award='각성  ·  '+chants[i][1];G.thrill=1.14;
  G.flash=.38;P.inv=Math.max(P.inv,1.75);effect(P,7,777,1.04,.1,true);effect(P,8,560,.7,0,true);effect(P,4,300,.55);spark(P,glowColors[i],75,343);
  sound.play('legend');
  if(typeof juiceReward==='function')juiceReward('awakening',P);   // 수목 VFX 4행 — 각성 절정
  if(typeof juicePop==='function')juicePop({name:'각성! · '+chants[i][1],sub:chants[i][0]+' → '+chants[i][1],color:glowColors[i]});
  if(i<6)sigilFlash(P,i+6,341,.96);else emblem4(P,i,318,.96);
  for(let j=0;j<9;j++)later(j*.06,()=>{
   const p=pos(P,j*TAU/9,221);
   effect(p,[0,5,3,1,4,8,5,7,4,7,0,3][i],298,.55,j/9*TAU,true);
   area(p,144,1.4,{skill:true,stun:.7})
  });
  later(.12,()=>{impact(10);sound.play('heavy');area(P,418,2,{skill:true,force:330})});
  updateBar()
 }
}
function sigilFlash(p,i,size,t){G.fxFlow.push({...pt(p.x,p.y),i,size,t,life:t})}
function dashArt(){
 const a=P.a;
 if(R.arts[0])for(let j=0;j<4;j++)later(j*.05,()=>{
  effect(P,1,194,.33,a+j*.8);area(P,95,2.4,{skill:true,tag:3,dot:3})
 });
 if(R.arts[1])later(.2,()=>{stormFork(P,5,1.8,320,true);area(P,167,1.35,{skill:true,tag:1,stun:.65});effect(P,5,260)})
}
function ultArt(){
 ultimate4();
 if(R.arts[2])for(let j=0;j<6;j++)later(j*.11,()=>{
  const p=pos(P,j*TAU/6,180);area(p,150,2.35,{skill:true,tag:2,dot:4});effect(p,3,316,.54)
 });
 if(R.arts[3]){vacuum();heal(A.hp*.35,true)}
}
function stormFork(p,count,damage,reach,dragon=false,skip=[]){
 let last=p;
 for(let j=0;j<count;j++){
  const prev=last,t=near(prev,reach,skip);if(!t)break;
  last=t;skip.push(t);
  later(j*.046,()=>{
   const to=t.dead?near(t,175)||t:t;
   G.fx.push({id:10,blue:true,x:prev.x,y:prev.y,x2:to.x,y2:to.y,t:.25,life:.25});
   if(!to.dead)strike(to,damage,{skill:true,tag:1});
   if(dragon){effect(to,5,154,.35);area(to,84,.66,{skill:true,tag:1})}
   else spark(to,'#a7dcff',5);
  })
 }
}
function castClock(dt){
 if(R.passives[4])heal(A.hp*R.passives[4]*dt*.005);
 if(G.storm>0&&!P.lit)S.mind=Math.max(0,S.mind-1.1*dt);
 R.orbit=(R.orbit+dt*(2.8+.27*R.spells[0]+A.haste*.014))%TAU;
 const rad=1+R.passives[5]*.12;
 for(let i=0;i<chants.length;i++)if(R.spells[i]){
  const n=R.spells[i],aw=R.awake[i];
  if((R.cool[i]-=dt)>0)continue;
  let e=near(P,560*rad);if(!e)continue;
  if(i>=6){R.spellCount++;castNovel(i,n,aw,rad,e);continue}
  R.cool[i]=i===0?.045:[0,2.95,3.95,2.88,5.6,4.05][i]*(1-A.cdr*.006)*(1-R.passives[1]*.08)*(1-(n-1)*.052)*(aw?.81:1)*synSkillCdMul();
  if(i!==0)R.spellCount++;
  if(i===0){
   for(const blade of blades()){
    for(const o of G.enemies)if(!o.dead&&!(o.bladeCD>G.t)&&dist(o,blade)<o.r+39*rad){
     o.bladeCD=G.t+(aw?.23:.3);strike(o,.52+n*.17,{skill:true,tag:0});
     effect(blade,0,112,.19,blade.a+1.6);
    }
   }
  }
  if(i===1){
   stormFork(P,3+2*n,.92+.24*n,346*rad,aw);
   if(aw){sigilFlash(e,7,213,.53);later(.28,()=>stormFork(P,9,1.64,388*rad,true))}
   sound.play('blade')
  }
  if(i===2){
   let aim=e,best=0;
   for(let t of G.enemies.slice(0,32))if(!t.dead&&dist(P,t)<490){
    let score=t.boss?13:t.elite?4:0;for(let o of G.enemies)if(dist(t,o)<170)score++;
    if(score>best){best=score;aim=t}
   }
   const target=pt(aim.x,aim.y),r=(117+24*n)*rad;
   for(let j=0;j<(aw?7:1);j++)later(j*.092,()=>{
    const p=j?pos(target,j*TAU/6,157):target;
    effect(p,3,r*(j?1.38:2.21),.58);
    if(!j){sound.play('fire');if(aw)sigilFlash(p,8,320,.82)}
    area(p,r*(j?.72:1),j?1.53:1.43+.44*n,{skill:true,tag:2,dot:3})
   })
  }
  if(i===3){
   const a=dir(P,e),count=aw?4:n<3?1:2;
   for(let j=0;j<count;j++)G.spells.push({a:a+j*TAU/count,t:0,origin:pt(P.x,P.y),x:P.x,y:P.y,rad,
    hit:new Set(),back:false,n,aw});
   sound.play('blade')
  }
  if(i===4){
   for(let j=0;j<(aw?3:1);j++){
    const p=j?pos(P,dir(P,e)+j*2.1,199):P;
    G.circles.push({...pt(p.x,p.y),kind:'mist',t:3+n*.5,r:(128+20*n)*rad,n,aw,tick:0});
   }
   if(aw)sigilFlash(P,10,281,.68);sound.play('venom')
  }
  if(i===5){
   for(let j=0;j<(aw?3:1);j++)later(j*.32,()=>{
    const r=(193+n*32+j*85)*rad;
    if(j===0){sound.play('heavy');if(aw)sigilFlash(P,11,259,.63)}
    effect(P,8,r*2.1,.52,0,true);G.lines.push({...pt(P.x,P.y),r,t:.49});
    area(P,r,j?1.19:1.39+n*.30,{skill:true,tag:5,force:337,stun:.74})
   })
  }
 }
}
function blades(){
 const aw=R.awake[0],n=R.spells[0];if(!n)return [];
 const list=[],count=aw?5:n+1;
 for(let j=0;j<(aw?8:count);j++){
  const inner=j>=count,a=inner?-R.orbit*1.36+j*TAU/3:R.orbit+j*TAU/count;
  list.push({...pos(P,a,(inner?93:aw?208:139)*(1+.12*R.passives[5])),a,inner,aw})
 }
 return list
}
function tickSpells(dt){
 for(const m of G.spells){
  m.t+=dt;const u=Math.min(1,m.t/1.09),r=409*m.rad*Math.sin(Math.PI*u);
  const p=pos(pt(m.origin.x+(P.x-m.origin.x)*u,m.origin.y+(P.y-m.origin.y)*u),m.a,r);
  Object.assign(m,p);
  if(u>=.5&&!m.back){m.hit.clear();m.back=true}
  for(let o of G.enemies)if(!o.dead&&!m.hit.has(o.uid)&&dist(m,o)<o.r+58*m.rad){
   m.hit.add(o.uid);strike(o,1.05+.23*m.n,{skill:true,tag:3,dot:2.5})
  }
 }
 G.spells=G.spells.filter(m=>m.t<1.09);
 for(const s of G.circles){
  if(s.delay>0){s.delay-=dt;continue}
  if(s.kind==='mist'&&(s.tick-=dt)<=0){
   s.tick=.5;
   for(let e of G.enemies)if(!e.dead&&dist(e,s)<=s.r+e.r){
    e.toxin=Math.max(e.toxin||0,s.aw?2.6:.56);strike(e,.31+.09*s.n,{skill:true,tick:true,affliction:'poison'});
    if(s.aw)for(let t of G.enemies)if(!t.dead&&dist(e,t)<92)t.toxin=Math.max(1,t.toxin||0)
   }
  }
  if(!G.cleared&&dist(P,s)<s.r&&!P.dash){
   if(s.kind==='bramble'){P.vx*=Math.pow(.85,dt*60);P.vy*=Math.pow(.85,dt*60)}
   if(s.kind==='undertow')move(P,dir(P,s),dt*66)
  }
 }
 for(const k of ['circles','fxFlow','lines'])G[k]=G[k].filter(x=>(x.t-=dt)>0)
}
