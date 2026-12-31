'use strict';
// 제2막과 공통 저장 확장. v1 아이템의 고유 번호와 기존 특성 번호는 변경하지 않는다.
zones[2].end='북가죽이 찢어지자 박동이 빗방울이 되어 돌아갔다. 그러나 한 방울이 하늘로 솟구쳐 하인샤의 처마 밑으로 사라졌다.';
zones.push(
 {name:'침수된 하인샤 회랑',land:'잠긴 기도',map:'cloister',boss:'수몰된 사천왕',title:'물 아래에서 문을 닫는 자',elite:'등에 절을 진 귀갑',foes:['물에 잠긴 승병','우물 아귀','연등 혼령'],hue:'#8fdcd6',story:'회랑을 따라 등불이 하나씩 꺼진다. 물에 잠긴 향로 밑에서 젖은 종잇장이 손등에 감겼다.',end:'젖은 발원문에는 한 문장만 남았다. “내 아이의 심장이 그치는 날, 이 땅의 아침도 멈추게 하소서.” 붉은 황무지에서 종이 울렸다.',rage:'역류하는 회랑',warnings:['해일의 세 갈래','일곱 물기둥','밀물과 썰물']},
 {name:'핏빛 황무지',land:'부서진 종루',map:'belfry',boss:'종을 메는 자',title:'백 년째 울리는 장송곡',elite:'녹슨 종지기',foes:['숯가면 칼잡이','불갈기 승냥이','눈먼 화살귀'],hue:'#ff9c65',story:'종은 깨진 지 오래였다. 갈라진 틈에 매달린 사슬을 타고 사람의 심장 소리가 번졌다.',end:'마지막 사슬이 끊겼다. 종 안쪽에서 어린 손바닥만 한 검은 해가 떠올랐다. 그 뒤에 제단이 있었다.',rage:'끊어진 사슬',warnings:['쇠사슬 십자','세 번의 종소리','낙화와 돌진']},
 {name:'끝없는 밤의 제단',land:'새벽을 삼킨 자리',map:'altar',boss:'해를 가린 왕',title:'한 아이를 위해 밤을 택한 자',elite:'금익 파수꾼',foes:['별빛 수확자','그늘 이리','월식의 사제'],hue:'#c3adff',story:'왕은 무릎에 빈 강보를 안고 있었다. “한 번만 더 뛰면 된단다.” 천 개의 심장이 그 말에 맞춰 뛰었다.',end:'왕이 강보를 내려놓았다. 천 개의 박동이 제 주인을 찾아 흩어졌다. 새벽빛이 한계선을 넘었을 때, 하인샤의 처마에서 마지막 빗방울이 떨어졌다.',rage:'일식 · 별이 무너지는 밤',warnings:['검은 해의 낫','추락하는 별자리','밤의 심장']}
);
talents.push(
 ['등지기의 손','불빛 반경 +18%, 점화 시간 +10초',{},9],
 ['고요한 호흡','정신력 소모 −20%, 회복 +25%',{},14],
 ['불꽃의 맹세','빛 안에서 공격 피해 +22%',{},8],
 ['그림자 사냥','정신력 50 미만일 때 피해 +35%',{},15],
 ['새기는 손','룬 두 개를 꽂은 기술 피해 +16%',{},10],
 ['흑철 갑주','피해 감소 +6%, 생명력 +35',{armor:6,hp:35},6],
 ['죽음의 추격','이동 속도 +10%, 공격력 +5',{speed:10,atk:5},1],
 ['새벽의 일격','치명타 피해 +28%p',{},3]
);
const sigils=[
 ['분광','다중 타격','첫 적중 대상에게 0.13초 간격으로 원래 위력의 32%씩 두 번 더 타격한다.'],
 ['뇌맥','연쇄','첫 적중 지점에서 주변 적 최대 4명에게 공격력 105%의 번개가 튄다.'],
 ['파문','범위 확대','기술 범위와 연쇄 거리, 돌진 폭이 38% 넓어진다.'],
 ['심혈','흡혈','직접 입힌 기술 피해의 9%를 흡수한다. 연속 흡혈 한도는 모든 기술이 공유한다.'],
 ['붉은 실','출혈','3초간 출혈을 남긴다. 이미 피 흘리는 적에게 기술 피해가 32% 증가한다.'],
 ['불새','화상','3초간 불을 붙인다. 타고 있는 적이 죽으면 주변에도 화상이 번진다.'],
 ['청사','중독','4초간 독을 남긴다. 중독된 적은 느려지며 이 기술에 25% 더 큰 피해를 입는다.'],
 ['물시계','냉각','기술의 재사용 시간이 24% 줄어든다.'],
 ['참수','처형','남은 생명력이 35% 이하인 대상에게 기술 피해가 70% 증가한다.'],
 ['심지','등불 회복','첫 적중 시 정신력 9를 회복하고 가장 가까운 불빛을 7초 연장한다.'],
 ['깃털','순풍','시전 직후 3초간 이동 속도가 30% 빨라지고 회피 대기가 0.8초 줄어든다.'],
 ['소용돌이','끌어당기기','첫 적중 지점으로 반경 295 안의 일반 적과 정예를 끌어당긴다.'],
 ['금간 별','분쇄','기술이 첫 적중하면 바닥이 갈라져 주위에 155% 피해와 기절을 준다.'],
 ['비취','수호','시전 시 1.5초간 받는 피해가 절반이 된다.'],
 ['일광','빛의 치명타','빛 안에서 시전하면 치명타 확률이 40%p 오른다.'],
 ['밤눈','광기','어둠 속에서 기술 피해 +30%. 정신력 35 미만이면 대신 +65%.']
];
const relics=[
 ['',legendary[0]],['매미의 허물',legendary[1]],['새벽의 눈',legendary[2]],['대사원의 맥박',legendary[3]],
 ['물결을 베는 이','분광의 두 추가타가 각각 28%p 강해진다. 룬 없이도 첫 타격에 40% 추가타를 준다.'],
 ['불침번의 두정갑','광원 반경 +30%. 불빛 안에서 받는 피해가 추가로 22% 줄어든다.'],
 ['폭풍이 도는 고리','뇌맥이 두 명 더 튕기고 번개 피해가 70% 오른다. 룬이 없는 기술도 한 명에게 튕긴다.'],
 ['해를 품은 심지','처치할 때마다 정신력 2 회복. 심지 룬의 정신력 회복이 두 배가 된다.'],
 ['피로 쓴 기도','출혈·화상·중독·종족 지속 피해가 남은 적에게 모든 피해가 36% 증가한다.'],
 ['용솟음치는 뼈','회피가 끝나는 곳에서 200% 분쇄 피해를 주고 적을 밀어낸다.'],
 ['세 개의 혀','룬의 출혈·화상·중독과 종족 고유 지속 피해가 70% 증가한다.'],
 ['어둠을 먹는 이','정신력 50 미만에서 흡혈 +12%p, 공격 피해 +24%.'],
 ['검은 종의 추','정예·수문장에게 기술 피해 +35%. 적 생명력이 35% 이하면 추가로 +25%.'],
 ['불사조의 깃갑','구역당 한 번 치명상을 견디며 생명력과 정신력 50%를 회복하고 2초 무적이 된다.'],
 ['두 줄의 서약','두 칸 모두 룬을 꽂은 기술 피해 +30%.'],
 ['다섯 번째 계절','네 번째 기술을 사용하면 나머지 세 기술의 대기 시간이 즉시 5초 줄어든다.']
];
function relicId(i){return i?.grade===3?(i.relic??i.slot):-1}
function wornPower(n){return relicId(S.gear[n%4])===n}
function talent(n){return S.perks.filter(i=>i===n).length}
function saveV2(s){
 if(s.v!==2){
  s.oldBest=s.best||0;s.oldWins=s.wins||0;s.best=0;s.v=2;
  s.legacyPass=s.cycle>0||s.done||s.wins>0;
  if(s.done&&s.zone===2){advanceAct(s)}
 }
 s.runes??=[[],[],[],[]];s.mind??=100;s.flint??=3+metaSeedFlint();s.embers??=0;
 initStones(s);s.draws??=0;s.dry??=0;s.totalRuns??=0;s.fires??=[];s.shades??=0;s.lit??=0;
 return s
}
function advanceAct(s){
 s.legacyPass=false;s.done=false;s.zone=3;s.step=0;s.ground=[];s.fires=[];s.spent=false;s.potions=3;s.mind=100;
 s.hp=Number.MAX_SAFE_INTEGER;s.flint=Math.max(s.flint||0,3)
}
function resumeV2(id,jump=false){
 if(!expedition)return resumeTrial(id,false,jump);
 R=null;let raw=read(slotKey(id));
 if(raw&&!raw.v&&!read(slotKey(id)+'.backup'))write(slotKey(id)+'.backup',raw);
 if(raw?.v===2&&!raw.stars&&!read(slotKey(id)+'.v2backup'))write(slotKey(id)+'.v2backup',raw);
 S=saveV2(raw||newRun(id));
 if(jump&&S.legacyPass&&S.zone<3){
  for(const d of S.ground||[])if(isStone(d))stoneEvent(d.stone,d.origin);
  const drops=(S.ground||[]).filter(d=>!isStone(d)).map(d=>d.it).sort((a,b)=>b.grade-a.grade);
  const room=Math.max(0,48-S.bag.length);
  S.bag.unshift(...drops.slice(0,room));
  advanceAct(S);
  S.ground=drops.slice(room).map((it,j)=>({it,t:0,x:535+Math.cos(j*2.51)*65,y:1495+Math.sin(j*2.51)*65}));
 }
 loadZone()
}
function tier(c){return c===0?'보통':c===1?'악몽':'심연 '+(c-1)+'단계'}
function tradePrice(){return 16}
function trialItem(slot){
 const r=Math.random(),grade=S.dry>=4||r<.24?3:r<.90?2:1;
 const it=item(grade,slot,grade);if(grade>=2&&S.focusSet!=null)imprint4(it,S.focusSet);S.draws++;S.dry=grade===3?0:S.dry+1;
 if(grade===3)S.legends++;
 return it
}

function setupNight(){
 const z=S.zone, points=camps[z];
 const home={x:411,y:1518,permanent:true,t:1,index:0,rank:0};
 G.merchant={x:457,y:1389,decor:0,w:111,trader:true};
 G.lights=[home,...points.slice(0,4).map((p,i)=>{
  let spot=bound(pos(p,[.48,2.63,3.34,.82][i],i===3?245:191));
  return {...spot,index:i+1,t:S.fires[i]?.t||0,rank:S.fires[i]?.rank||0}
 })];
 G.dread=0;G.nextWhisper=0;G.glare=0;G.wind=0;G.windBoost=.3;G.torch=0;G.darkMusic=false;G.ward=0;G.dodgeBlast=false;
 G.haunt=false;G.shadeCD=0;G.siphon=A.hp*.14;G.battleLight=0;
 P.lit=!!inLight(P);
 if(z>=3){
  const main=z===3?4:z===4?6:8;
  const decor=[[main,283,642,219],[main+1,1710,534,268],[main,1600,1663,206],[main+1,201,1113,184],[main+1,1027,1830,235],[11,805,464,153],[main,1894,1036,223],[11,1275,1372,119]];
  if(z===3)decor.push([5,1100,575,156]);if(z===4)decor.push([7,587,1022,171]);
  G.props.push(...decor.map(([decor,x,y,w])=>({decor,x,y,w})))
 }
}
function radius(l){return (R&&G.storm>0&&l.rank<2?.69:1)*(l.permanent?247:217+57*l.rank)*(1+.18*talent(8)+(wornPower(5)?.3:0))}
function inLight(p){if(R){let best;for(const l of G.lights)if(l.t>0&&dist(l,p)<=radius(l)&&(!best||best.permanent||best.rank<l.rank))best=l;return best}return G.lights.find(l=>(l.permanent||l.t>0)&&dist(l,p)<=radius(l))}
function closestFire(p=P){return G.lights.slice(1).sort((a,b)=>dist(p,a)-dist(p,b))[0]}
function feedFire(l,n){if(l&&!l.permanent&&l.t>0)l.t=Math.min(115,l.t+n)}
function lightUp(l){
 if(!l||l.permanent)return;
 if(dist(l,P)>210)return go(l,'light');
 if(l.t>90&&l.rank>=2)return say('불빛이 가장 밝게 타오릅니다.');
 if(S.flint>0)S.flint--;else if(S.ore>=3)S.ore-=3;else return say('적을 처치해 부싯돌을 모으세요.');
 l.rank=l.t>0?Math.min(2,l.rank+1):0;l.t=Math.min(115,l.t+43+10*talent(8));
 const recovered=Math.floor(Math.min(18,100-S.mind));S.lit++;if(wornPower(29)){heal(A.hp*.25,true);P.guard=Math.max(P.guard,3)}S.mind=Math.min(100,S.mind+18);P.lit=true;G.glare=.65;G.shadeCD=8;
 spark(l,'#ffb049',45,152);effect(l,7,radius(l)*2,.69,0,true);sound.play('ignite');
 say((l.rank?'화력 강화':'불씨 점화')+(recovered?'  ·  정신력 +'+recovered:'')+'  ·  '+Math.ceil(l.t)+'초 유지');save()
}
function lightAction(){let l=closestFire();if(R&&dist(l,P)>210){if(!S.flint&&S.ore<3)return say('부싯돌이나 별철이 필요합니다.');l=G.lights.slice(1).sort((a,b)=>dist(b,P)-dist(a,P))[0];Object.assign(l,bound(pos(P,P.a+2.45,82)),{t:0,rank:0})}if(dist(l,P)>210){go(l,'light');say('가까운 불씨로 이동합니다.')}else lightUp(l)}
function sunKill(e){
 if(e.shade){S.shades++;S.mind=Math.min(100,S.mind+7)}
 if(++S.embers>=(R?58:6)){S.embers=0;S.flint=Math.min(12,S.flint+1);if(!R||S.flint<12)pop(P,'부싯돌 +1','#ffe19b',false,134)}
 if(wornPower(7))S.mind=Math.min(100,S.mind+2);
 const f=closestFire(e);if(dist(f,e)<radius(f)+70)feedFire(f,R?.042:2.8);
 if(e.boss){S.mind=100;S.flint=Math.min(12,S.flint+2)}
 if(e.ash>0)for(let t of G.enemies)if(!t.dead&&dist(t,e)<177){t.ash=Math.max(2,t.ash||0);t.burnStrength=Math.max(t.burnStrength||0,e.burnStrength||0);if(!R||G.fx.length<26)effect(t,3,89)}
}
function phantom(){
 let e=enemy(1,bound(pos(P,rand(0,TAU),276)));
 e.shade=true;e.name='밤의 환영';e.size=101;e.hp=e.max=Math.ceil(e.max*.83);e.speed*=1.14;
 e.power*=1.17;effect(e,4,184);G.shadeCD=opts.relax?34:14;
 pop(e,e.name,'#c9b9ff',false,118)
}
function nightTick(dt){
 for(let l of G.lights)if(!l.permanent)l.t=Math.max(0,l.t-dt);
 for(let k of ['glare','wind','shadeCD','nextWhisper'])G[k]=Math.max(0,G[k]-dt);
 G.siphon=Math.min(A.hp*.14,G.siphon+dt*A.hp*(S.zone<3?.089:.062));
 const lit=inLight(P);P.lit=!!lit;
 if(!G.cleared){
  // v4.7.0 초반 45초 보호막 — 첫 5분 돌파의 초반에는 어둠 정신력 소모를 75% 줄인다.
  const grace=typeof earlyGrace==='function'&&earlyGrace()?.25:1;
  const loss=(wornPower(25)?.6:1)*(hasSeal(7)?1.32:1)*(2.55+S.zone*.27+Math.min(1,S.cycle*.17))*Math.pow(.8,talent(9))*(opts.relax?.32:1)*grace;
  S.mind=clamp(S.mind+(lit?9*(1+.25*talent(9)):-loss)*dt,0,100);
  if(lit&&G.active)heal(A.hp*(R?(lit.permanent?.002:.006+lit.rank*.003):lit.permanent?.009:0)*dt);
 }
 let haunt=!lit&&S.mind<35&&!G.cleared&&!(typeof earlyGrace==='function'&&earlyGrace());
 if(haunt&&G.nextWhisper<=0){
  G.nextWhisper=12; sound.play('whisper');
  if(!G.haunt)say('정신력이 낮습니다. 불씨를 밝히세요.','#dbc6ff')
 }
 G.haunt=haunt;G.dread+=(clamp((70-S.mind)/65,0,1)*(lit?.24:1)-G.dread)*Math.min(1,dt*3);
 if(haunt&&G.active&&G.shadeCD<=0&&!G.enemies.some(e=>e.shade)&&!G.boss?.transition)phantom();
 const dark=!lit&&S.mind<(G.darkMusic?62:51)&&!G.cleared;
 if(dark!==G.darkMusic){G.darkMusic=dark;sound.mix()}
 if(G.dodgeBlast&&!P.dash){G.dodgeBlast=false;effect(P,8,400,.46,0,true);area(P,196,2,{force:335});sound.play('heavy')}
}
function rampage(){return G.haunt?(opts.relax?1.08:1.31):1}
function attachCast(k){
 let r=S.runes[k].filter(i=>gradeOf(i)>0),rank=S.stars.slice(),up=i=>rank[i]-1;
 const cast={k,r,rank,luminous:!!inLight(P),once:false,sz:r.includes(2)?1.38+.12*up(2):1};
 rankBurst(cast,P);cast4(cast);
 if(r.includes(10)){G.wind=3+up(10);G.windBoost=.30+.08*up(10);P.cd[4]=Math.max(0,P.cd[4]-.8-.3*up(10));ghost()}
 if(r.includes(13)){P.guard=Math.max(P.guard,1.5+.6*up(13));effect(P,7,181,.63,0,true)}
 if(r.includes(7))effect(P,7,105,.48,0,true);
 if(k===3&&wornPower(15))for(let i=0;i<3;i++)P.cd[i]=Math.max(0,P.cd[i]-5);
 return cast
}
function runeDamage(e,x,m){
 const cast=x.cast;if(!cast)return 1;
 const r=cast.r,up=i=>cast.rank[i]-1;let factor=1;
 if(r.length===2)factor*=1+.16*talent(12)+(wornPower(14)?.30:0);
 if(r.includes(3))x.drain=9+4*up(3);
 if(r.includes(4)){if(e.cut>0||S.id===0&&e.dot>0)factor*=1.32+.14*up(4);e.cut=3+up(4);effect(e,1,138,.34,1.4)}
 if(r.includes(5)){e.ash=3+up(5);e.burnStrength=.10*up(5);effect(e,3,123,.39)}
 if(r.includes(6)){if(e.toxin>0||S.id===3&&e.dot>0)factor*=1.25+.13*up(6);e.toxin=4+up(6);effect(e,4,142,.38)}
 if(r.includes(8)&&e.hp<=e.max*.35){factor*=1.7+.25*up(8);effect(e,1,215+28*up(8))}
 if(r.includes(14)&&cast.luminous)x.sun=40+15*up(14);
 if(r.includes(15)&&!cast.luminous)factor*=S.mind<35?1.65+.20*up(15):1.3+.10*up(15);
 factor*=strikeRune4(cast,e,x);
 if(!cast.once){
  cast.once=true;
  if(r.includes(9)){
   const restored=(9+5*up(9))*(wornPower(7)?2:1);S.mind=Math.min(100,S.mind+restored);feedFire(closestFire(),7+4*up(9));
   pop(P,'정신 +'+restored,'#8fedd6',false,121);effect(P,7,152)
  }
  if(r.includes(0)||wornPower(4)){
   let n=r.includes(0)?2:1,f=r.includes(0)?(wornPower(4)?.60:.32)+.12*up(0):.4;
   for(let j=0;j<n;j++)later(.13*(j+1),()=>{
    let t=e.dead?near(e,156):e;if(!t||t.dead)return;
    effect(t,0,198,.24,j*1.8+.6);sound.play('blade');strike(t,m*f,{skill:true,echo:true})
   })
  }
  if(r.includes(1)||wornPower(6)){
   let list=[e],from=e,n=r.includes(1)?(wornPower(6)?6:4)+up(1):1;
   for(let i=0;i<n;i++){let t=near(from,265*cast.sz,list);if(!t)break;
    const s=from;list.push(t);from=t;later(.067*i,()=>{
     if(t.dead)t=near(t,211)||t;
     G.fx.push({id:10,blue:true,x:s.x,y:s.y,x2:t.x,y2:t.y,t:.28,life:.28});
     if(t.dead)return;strike(t,(1.05+(r.includes(1)?.25*up(1):0))*(wornPower(6)?1.7:1),{skill:true,echo:true,tag:1});spark(t,'#9edfff')
    })
   }
  }
  if(r.includes(11)){
   const reach=(295+55*up(11))*cast.sz;effect(e,7,2*reach,.59,.5,true);sound.play('dash');
   for(let m of G.enemies)if(!m.dead&&!m.boss&&m!==e&&dist(m,e)<reach){
    move(m,dir(m,e),Math.max(0,dist(m,e)-52)*(m.elite?.5:.86));m.stun=.43
   }
  }
  if(r.includes(12)){const p=pt(e.x,e.y);later(.09,()=>{effect(p,8,350*cast.sz,.47,0,true);area(p,172*cast.sz,1.55+.5*up(12),{skill:true,stun:.85});impact(5);sound.play('heavy')})}
  if(r.includes(2))effect(e,7,325,.41,0,true);
  if(r.includes(3))spark(P,'#98e59e');if(r.includes(15))effect(e,4,159);
  if(r.includes(14)&&cast.luminous)spark(e,'#ffdf85',22)
 }
 return factor
}
function statusTick(e,dt){
 if(!e.cut&&!e.ash&&!e.toxin)return;
 e.statusCD=(e.statusCD||0)-dt;
 const fire=e.statusCD<=0;if(fire)e.statusCD=.5;
 for(let [key,k,base] of [['cut','bleed',.29],['ash','burn',.26],['toxin','poison',.25]]){
  if(e[key]>0&&!e.dead){e[key]=Math.max(0,e[key]-dt);
   if(fire)strike(e,(base+(k==='burn'?(e.burnStrength||0):0))*(1+A[k]/100),{tick:true,affliction:k})
  }
 }
}
function nextBoss(e,n,t,fast,blast){
 const a=e.a,pi=Math.PI;
 if(S.zone===3){
  if(n===0)for(let j=-1;j<=1;j++)blast(e,49,t+.12*Math.abs(j),0,{line:633,a:a+j*.64});
  if(n===1)for(let j=0;j<7;j++)blast(j?pos(P,j*TAU/6,154):P,fast?103:83,t+j*.14,7);
  if(n===2){blast(e,467,t,7,{inner:142});blast(e,172,t+.89,8,{a,fan:fast?14:6})}
 }else if(S.zone===4){
  if(n===0)for(let j=0;j<(fast?6:4);j++)blast(e,56,t,3,{a:a+j*TAU/(fast?6:4),line:607});
  if(n===1)for(let j=0;j<3;j++)blast(e,161+140*j,t+.49*j,3,{inner:j?66+140*j:0});
  if(n===2){blast(e,66,t,3,{charge:true,line:Math.min(495,dist(P,e)+100),a});for(let j=-2;j<=2;j++)blast(pos(P,a+pi/2,123*j),90,t+.61+.19*Math.abs(j),8)}
 }else{
  if(n===0)for(let j=-2;j<=2;j++)blast(e,fast?54:42,t+.16*(j+2),1,{a:a+j*.5,line:672});
  if(n===1){for(let j=0;j<8;j++)blast(pos(P,j*TAU/8,193),84,t+.09*j,7);blast(P,113,t+.78,4,{a,fan:fast?14:8})}
  if(n===2){blast(e,500,t,6,{inner:154});blast(e,194,t+.91,4,{a,fan:fast?18:10});if(fast)blast(e,526,t+1.94,7,{inner:168})}
 }
}
