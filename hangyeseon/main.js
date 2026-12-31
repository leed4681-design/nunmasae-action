'use strict';
let stickId=null,stickBase,attackId=null,frameLast=0,paintedPanel=null,paintW=0,paintH=0;
function aimAt(x,y){
 const l=hitLabels.find(l=>Math.abs(x-l.x)<l.w/2+5&&Math.abs(y-l.y)<15);
 if(l){if(l.kind==='loot'&&dist(P,l.p)<170)pickup(l.p);else go(l.p,l.kind);return}
 let t=worldAt(x,y);
 if(S.step===4&&Math.abs(t.x-G.gate.x)<110&&t.y<G.gate.y+35&&t.y>G.gate.y-320)return go(G.gate,'gate');
 if(!G.chest.opened&&dist(t,G.chest)<81)return go(G.chest,'chest');
 let e=G.enemies.filter(e=>!e.dead&&Math.abs(t.x-e.x)<Math.max(43,e.size*.45)&&t.y>e.y-e.size*1.44&&t.y<e.y+38).sort((a,b)=>dist(t,a)-dist(t,b))[0];
 if(e){P.lock=e;P.goal=null;return}
 if(dist(t,G.merchant)<73&&(R||!G.active))return visitMerchant();
 for(let f of G.lights.slice(1))if(dist(f,t)<51)return lightUp(f);
 let d=G.drops.find(d=>dist(d,t)<41);
 if(d)return go(d,'loot');
 go(bound(t))
}
let stickTouch=null,latched=null;
const touchCommands=new Map();
function releasePad(){
 resetStick();touchCommands.clear();latched=null;
 document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'))
}
function resetStick(){
 const ring=$('stick'),knob=$('knob');
 if(ring){ring.classList.remove('engaged');ring.style.removeProperty('left');ring.style.removeProperty('top')}
 if(knob)knob.style.transform='none';
 stick=pt(0,0);stickId=stickTouch=stickBase=null
}
function mobileArea(x,y){
 if(R)return small&&opts.floating&&x<width*(portrait?.51:.5)&&y>=height*(portrait?.33:.35);
 return small&&opts.floating&&x<width*(portrait?.455:.46)&&y>=height*(portrait?.46:.395)
}
function startStick(e,ring){
 if(stickId!==null)return;
 const node=$('stick'),r=node.getBoundingClientRect();
 stickId=e.pointerId;
 if(R){P.lock=P.goal=null;P.slide=0}
 // Track from the actual touch even when the thumb starts near the screen edge.
 stickTouch={x:e.clientX,y:e.clientY,t:performance.now(),drag:!opts.floating,tap:!R&&!ring,w:r.width,h:r.height};
 stickBase=opts.floating?pt(e.clientX,e.clientY):pt(r.left+r.width/2,r.top+r.height/2);
 if(opts.floating){
  node.style.left=(stickBase.x-r.width/2)+'px';
  node.style.top=(stickBase.y-r.height/2)+'px'
 }
 node.classList.add('engaged');
 if(e.buttons||e.pressure)try{e.target.setPointerCapture(e.pointerId)}catch{}
 joy(e)
}
function joy(e){
 const x=e.clientX-stickBase.x,y=e.clientY-stickBase.y,d=Math.hypot(x,y);
 const radius=R?(opts.quickStick?22:portrait?32:30):portrait?37:34;
 if(R&&opts.floating&&d>radius+9){
  const n=(d-radius-9)/d;
  stickBase.x+=x*n;stickBase.y+=y*n;
  const ring=$('stick');
  ring.style.left=(stickBase.x-stickTouch.w/2)+'px';
  ring.style.top=(stickBase.y-stickTouch.h/2)+'px'
 }
 if(d>7)stickTouch.drag=true;
 const pressure=stickTouch.drag?clamp((d-5)/(radius-5),0,1):0;
 const v=pressure/Math.max(d,1);
 stick=pt(x*v,y*v);
 if(R&&d>9){
  // Undo the foreshortening of the projected ground for diagonal gestures.
  const aim=Math.atan2(y/ISO,x);stick=pt(Math.cos(aim)*pressure,Math.sin(aim)*pressure);
  P.steer=aim;P.steerUntil=G.t+.135;
 }
 if(R){$('knob').style.transform='translate3d('+x*v*32+'px,'+y*v*32+'px,0)';return}
 $('knob').style.transform='translate('+stick.x*radius+'px,'+stick.y*radius+'px)'
}
function hit(i,e){
 if(R&&i===8){lightAction();return}
 if(i<6)tapSkill(i);
 if(i===6){holding=true;attackId=e.pointerId;P.attackHold=.19;P.goal=null}
 if(i===7)lootAround()
}
document.addEventListener('pointerdown',e=>{
 sound.unlock();
 if(mode!=='play')return;
 if(e.pointerType==='touch'&&((R&&modal==='draft')||(!modal&&e.target.closest('#hud [data-do]')))){
  const button=e.target.closest('[data-do]');
  if(button&&!button.disabled){latched={id:e.pointerId,x:e.clientX,y:e.clientY,button,from:modal};e.preventDefault()}
  return
 }
 if(modal)return;
 let key=e.target.closest('[data-hit]'),joystick=e.target.closest('#stick');
 if(joystick||e.target===canvas&&mobileArea(e.clientX,e.clientY)&&e.button===0){
  startStick(e,joystick);return
 }
 if(key){if(R){e.preventDefault();key.classList.add('held');touchCommands.set(e.pointerId,key)}
  if(key.hasPointerCapture(e.pointerId)||e.buttons)try{key.setPointerCapture(e.pointerId)}catch{}hit(+key.dataset.hit,e);return}
 if(e.target!==canvas)return;
 if(R&&small&&e.pointerType==='touch'&&(stickId!==null||e.clientY>height*.7))return;
 if(e.button===2){hit(6,e);return}
 aimAt(e.clientX,e.clientY)
});
document.addEventListener('pointermove',e=>{if((!modal||modal==='draft')&&mode==='play'&&e.pointerId===stickId)joy(e)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,e=>{
 const key=touchCommands.get(e.pointerId);
 if(key){key.classList.remove('held');touchCommands.delete(e.pointerId)}
 if(latched&&latched.id===e.pointerId){
  const prior=latched;latched=null;
  if(ev==='pointerup'&&modal===prior.from&&prior.button.isConnected&&Math.hypot(e.clientX-prior.x,e.clientY-prior.y)<17){
   e.preventDefault();action(prior.button.dataset.do)
  }
 }
 if(e.pointerId===stickId){
  const start=stickTouch;resetStick();
  if(ev==='pointerup'&&start.tap&&!start.drag&&performance.now()-start.t<235&&!modal&&mode==='play')aimAt(start.x,start.y)
 }
 if(e.pointerId===attackId){attackId=null;holding=false}
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(b&&!b.disabled){if((modal==='draft'||b.closest('#hud'))&&e.pointerType==='touch')return;e.preventDefault();action(b.dataset.do)}
});
document.addEventListener('input',e=>{
 let n=e.target.dataset.opt;if(n){opts[n]=+e.target.value;set(n+'Num',opts[n]);sound.mix();write(settingsKey,opts)}
});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 let k=e.code;sound.unlock();
 if(k==='Escape'){if(!e.repeat)escape();return}
 if(mode==='title'&&!modal&&k==='Enter'){e.preventDefault();if(!e.repeat)action('heroes');return}
 if(mode==='select'&&!modal){
  if(k==='Enter'){e.preventDefault();if(!e.repeat)action('start')}
  if(k==='ArrowRight'||k==='ArrowLeft'){bookMove=-1;selectHero((choice+(k==='ArrowLeft'?3:1))%4);heroVoice(choice)}
  return
 }
 if(mode!=='play')return;
 if(modal==='draft'){if(!e.repeat&&/^Digit[123]$/.test(k))chooseCard(+k[5]-1);return}
 if(k==='KeyI'&&!e.repeat&&(!modal||modal==='bag')){modal?hide():inventory(true);return}
 if(modal){if(modal==='perk'&&/^Digit[123]$/.test(k)&&!e.repeat)pickPerk(+k[5]-1);return}
 if(k==='KeyK'&&!e.repeat){openSanctum();return}
 if(['Space','Tab','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter'].includes(k))e.preventDefault();
 keys[k]=true;if(e.repeat)return;
 if(k==='KeyJ'){P.attackHold=.18;P.goal=null}
 if(k==='Space')tapSkill(4);
 if(k==='KeyF')tapSkill(5);
 if(k==='KeyG')lootAround();
 if(R&&k==='KeyC')buildBook();
 if(R&&k==='KeyR'&&!opts.alt)tapSkill(3);
 if(k==='KeyB')lightAction();
 if(k==='KeyU')runePanel();
 if(k==='KeyM')visitMerchant();
 if(k==='KeyT'&&S.pending&&!R)perkPanel();
 if(k==='Tab')seek();
 if(/^Digit[1234]$/.test(k))tapSkill(+k[5]-1);
 if(opts.alt&&['KeyQ','KeyW','KeyE','KeyR'].includes(k))tapSkill('QWER'.indexOf(k[3]))
});
document.addEventListener('keyup',e=>{keys[e.code]=false});
window.addEventListener('resize',()=>{release();resize();paintedPanel=null});
function backgroundPause(){
 release();if(mode==='play'){if(!modal)pause();else save()}
 sound.background(true)
}
function foreground(){
 if(document.hidden)return;
 frameLast=performance.now();sound.background(false);resize();paintedPanel=null
}
window.addEventListener('blur',backgroundPause);
window.addEventListener('focus',foreground);
window.addEventListener('pageshow',foreground);
window.addEventListener('pagehide',backgroundPause);
document.addEventListener('visibilitychange',()=>document.hidden?backgroundPause():foreground());
function frame(t){
 let dt=Math.max(0,Math.min(R?.16:.085,(t-frameLast)/1000));frameLast=t;visualT+=dt;
 if(small&&R&&!modal&&!opts.low&&dt>0){
  G.slowFrames=clamp((G.slowFrames||0)+(dt>.042?1:-.32),0,48);
  if(G.slowFrames>=30&&!G.adapt&&dpr>1.1){G.adapt=true;resize()}
 }
 if(mode==='play'&&!modal){
  let n=Math.ceil(dt*60);for(let j=0;j<n&&!modal;j++)tick(dt/n);
  camera(dt);if(t-lastHud>75){updateHUD();lastHud=t}
 }
 if(!modal||modal!==paintedPanel||paintW!==width||paintH!==height)render();
 paintedPanel=modal;paintW=width;paintH=height;
 requestAnimationFrame(frame)
}
async function boot(){
 resize();let images='cover logo portraits back enemy lunge boss props pool terrain items skills magic utility marsh fort heart cloister belfry altar relics paving fiends raid titans runes legendary sword hammer flame fang idle retreat abyss newfoes invocations vault stones ink-combat-vfx'.split(' '),done=0;
 try{
  await Promise.all(images.map(k=>new Promise((ok,fail)=>{
   let m=new Image();pics[k]=m;m.onload=()=>{$('progress').value=++done/images.length;ok()};m.onerror=()=>fail(k);m.src=art(k)
  })));
  $('loading').hidden=true;title();publish4();requestAnimationFrame(frame)
 }catch(e){$('loading').innerHTML='<h2>그림을 불러오지 못했습니다.</h2><p>압축 파일을 모두 푼 뒤 다시 실행해 주세요.</p><p>'+e+'.webp</p>'}
}

'use strict';
// 제4판 · 배열 뒤에만 추가하여 기존 저장의 번호를 유지한다.
chants.push(
 ['서리 창','백두 빙벽',16,'부채꼴로 얼음창을 뻗어 관통하고 느리게 한다.','사방으로 창을 쏘고 얼어붙은 적을 산산이 부순다.'],
 ['산군의 혼','쌍호 출진',17,'백호가 전장에 내려와 가까운 적을 사냥한다.','두 백호가 갈라져 적을 덮치고 충격파를 낸다.'],
 ['액막이','귀문 개방',18,'부적으로 적을 묶어 받는 피해를 늘린다.','저주가 퍼지고 표식이 폭발하여 이웃을 덮친다.'],
 ['해 기둥','여명의 날개',19,'빛이 강한 적을 찾아 떨어진다. 생명을 회복한다.','빛이 적을 추적해 다섯 번 작렬하고 생명을 돌려준다.'],
 ['까마귀바람','검은 태풍',20,'회오리가 앞으로 나아가 적을 중심으로 끌어온다.','세 회오리가 부채꼴로 이동하며 모인 적을 찢는다.'],
 ['화로 사슬','업화의 수레',21,'불붙은 쇠사슬이 양쪽으로 회전해 화상을 남긴다.','세 갈래 사슬의 끝이 터지며 불길을 남긴다.']
);
blessings.push(
 ['설화','냉기 피해 +25% · 빙결 지속 +0.4초',16],
 ['산신제','소환 피해 +28% · 소환수 지속 +1초',17],
 ['금줄','저주받은 적에게 피해 +18% · 표식 +1초',18],
 ['해맞이','성광 피해 +25% · 정신력 초당 +0.6',19],
 ['돌개','바람 피해 +25% · 대시 대기 −12%',20],
 ['가마터','화상 피해 +38% · 화염 피해 +15%',21],
 ['먼 사냥','거리 220 이상에서 주는 피해 +24%',22],
 ['쇠못','체력 35% 이하인 적에게 피해 +30%',27],
 ['별자리','보물함마다 다시 뽑기 +1회 · 별철 +4',28],
 ['결전','정예와 수문장에게 피해 +19%',29]
);
arts.push(
 ['살얼음','출발 지점과 착지 지점을 얼린다.',0],
 ['호랑이 걸음','백호 한 마리를 3초간 부른다.',1],
 ['검은 날개','착지할 때 소용돌이가 적을 끌어당긴다.',4],
 ['황천문','가까운 적들에게 저주를 새기고 폭파한다.',2],
 ['동녘의 빛','빛 세 줄기가 적을 추적한다.',3],
 ['불바퀴','4초 동안 불붙은 사슬 두 개를 두른다.',5]
);
glowColors.push('#a2defe','#a7ecd9','#d8a1ff','#ffdf91','#b2dedc','#ff9f79');
const paths4=['물리','번개','화염','달 · 출혈','독','음파','냉기','소환','저주','성광','바람','화염 · 사슬'];
const extraRunes=[
 ['겨울못','냉기 전환',n=>'냉기로 전환해 '+(1+n*.5)+'초간 둔화. 둔화된 적 피해 +'+(20+10*n)+'%.'],
 ['백호','소환',n=>'시전하면 백호 한 마리가 '+(2+n)+'초간 싸운다.'],
 ['귀문','저주',n=>'적중한 적이 '+(3+n)+'초간 받는 모든 피해 +22%.'],
 ['새벽','성광 전환',n=>'성광으로 전환한다. 첫 타격에 최대 생명의 '+(3+n*2)+'%를 회복한다.'],
 ['날갯짓','회오리',n=>'첫 타격 지점에 '+(1+n*.5)+'초간 적을 끄는 돌풍을 만든다.'],
 ['불고리','화염 전환',n=>'화염으로 전환해 화상 3초. 첫 타격에 사슬을 '+(1+n)+'초간 두른다.'],
 ['파편','치명 폭발',n=>'첫 치명타가 반경 142에 '+(120+n*55)+'% 폭발 피해를 준다.'],
 ['녹옥','독 전환',n=>'독으로 전환하고 첫 타격에 '+(2+n)+'초간 독안개를 만든다.'],
 ['낫달','출혈 연쇄',n=>'첫 적중 시 주변 '+(2+n)+'명에게 출혈과 115% 피해를 준다.'],
 ['벼락','번개 전환',n=>'번개로 전환해 첫 타격에서 '+(2+n)+'명에게 125%씩 튕긴다.'],
 ['윤회','되감기',n=>'첫 적중 시 다른 종족 기술의 대기를 '+(.4*n).toFixed(1)+'초 줄인다.'],
 ['귀살','처형 폭발',n=>'목표의 체력이 40% 이하면 한 번 '+(180+70*n)+'%의 폭발을 남긴다.'],
 ['연밥','불빛 공명',n=>'빛 안에서 처음 적중하면 정신 +'+(5*n)+', 주위에 성광 폭발을 일으킨다.'],
 ['철가면','반격',n=>'시전 후 '+(1+n)+'초 안에 피격 시 '+(160+n*65)+'% 충격파로 반격한다.'],
 ['산들','질주',n=>'첫 적중 시 대시 대기 −'+(.3*n).toFixed(1)+'초. 대시 직후 피해 +35%.'],
 ['악귀','배수진',n=>'생명이 절반 미만이면 주는 피해 +'+(30+n*18)+'%, 흡혈 +8%.']
];
sigils.push(...extraRunes.map(([n,t,desc])=>[n,t,desc(1)]));
runePools.forEach((p,i)=>p.push(...extraRunes.map((_,j)=>16+j).filter(n=>n%3===i)));
relics.push(
 ['얼음비','냉기 피해 +40%. 직접 타격으로 적을 1초간 둔화시킨다.'],
 ['눈밭의 망자','피격 시 냉기 폭발과 1.2초 수호를 얻는다. 5초마다 한 번.'],
 ['대호의 이빨','백호가 덮칠 때 피해 +55%. 소환 시간 +2초.'],
 ['첫눈의 목걸이','대시할 때마다 출발 지점에 얼음꽃을 피운다.'],
 ['심장 톱','체력이 30% 미만인 대상에게 타격 피해 +65%.'],
 ['붉은 갑주','생명력 45% 미만일 때 받는 피해 40% 감소.'],
 ['살점 고리','직접 치명타가 주위에 140% 피해를 남긴다. 0.8초마다 한 번.'],
 ['흑단 염주','50명 처치마다 최대 생명력 15%와 정신력 10 회복.'],
 ['상여의 방울','직접 적중 시 저주 3초. 저주받은 적에게 피해 +15%.'],
 ['깃의 장막','어둠에서 받는 피해 20% 감소. 정신력 소모 40% 감소.'],
 ['검은 해','저주받은 적이 죽으면 근처에 105% 피해. 0.4초마다 한 번.'],
 ['쌍둥이 부적','궁극기로 백호 두 마리를 6초간 소환한다.'],
 ['찬란한 추','화염과 성광 피해 +45%. 빛 안에서는 치명타 확률 +15%p.'],
 ['빛살 비늘','점화 시 생명력 25% 회복. 수호 3초.'],
 ['한낮의 맹세','물약으로 궁극기 대기 8초 감소. 3초간 무적.'],
 ['연등의 심장','대시가 끝나면 가까운 적 위로 빛 두 줄기가 떨어진다.']
);
const weaves=[
 ['핏물든 수렵','치명타 확률 +12%p · 출혈 피해 +35%','직접 치명타가 출혈을 남기고 주위에 검기를 보낸다.',3],
 ['겨울 산군','냉기·소환 피해 +30%','8초마다 백호 한 쌍을 불러 얼음꽃을 피운다.',7],
 ['사그라진 해','화염·성광 피해 +32%','3초마다 시야 안에서 가장 강한 적에게 불기둥을 내린다.',2],
 ['검은 비늘','독 피해 +45% · 저주 피해 +30%','중독시킨 적에게 저주를 새긴다. 처치 시 독안개가 남는다.',4],
 ['우레의 종','번개·음파 피해 +35%','대시·궁극기로 주변 여덟 적에게 번개를 잇는다.',1],
 ['풍백의 갑주','이동 속도 +14% · 재사용 단축 +10%p','피격 시 소용돌이가 생기고 대시가 즉시 준비된다.',10]
];
const roads=[
 [['피바람','직접 적중 시 출혈 3초','출혈 피해 +55%','출혈 처치 시 칼날 폭발',3],
 ['백 번 벤 칼','공격 속도 +22%','평타 세 번마다 잔격','잔격이 주변 네 명에게 튄다',0],
 ['무덤지기','적 생명 40% 이하에 피해 +35%','정예에게 치명 +18%p','처치 12회마다 궁극기 대기 −2초',5]],
 [['갈라진 대지','대시 착지에 충격파','밀쳐내기 피해 +32%','충격파가 한 번 더 퍼진다',5],
 ['철벽','피격 시 반격','피해 감소 +12%p','반격 시 주위 1초 기절',0],
 ['야수의 피','생명 70% 미만에 피해 +32%','공격 속도 +24%','궁극기 시 두 백호 소환',7]],
 [['불밭','기술 시전 시 발밑에 불밭','화상 피해 +50%','불밭에 닿으면 저주',2],
 ['불씨 무리','시전 시 폭탄 도깨비 소환','폭발 피해 두 배','폭탄이 두 번 터진다',7],
 ['뇌우','시전 시 번개가 셋에게 튄다','번개 피해 +45%','번개가 일곱 명까지 튄다',1]],
 [['녹무','대시 출발점에 독무','독 피해 +60%','독무 안에서 적 이동 속도 추가 감소',4],
 ['무심','기술로 저주 4초','저주받은 적에게 피해 +30%','저주 대상 처치 시 궁극기 대기 −0.15초',8],
 ['동면','피격 시 얼음꽃','최대 생명력 +22%','대시 시 수호 1초',6]]
];
const extraFoes=[
 ['알 품은 늪귀','청등 여우','등껍질 수호자'],
 ['쌍두 망병','기름독 시종','탑문 근위'],
 ['갈림 거미','백린 의술사','불가시 포자'],
 ['물문지기','쌍면 수귀','연꽃 법사'],
 ['잿불 나르는 자','종각 방패병','잿빛 약사'],
 ['쌍생 이무기','월식의 불씨','밤의 치유사']
];
const enemyJobs=['자폭','치유','수호','분열','자폭','수호','분열','치유','자폭','수호','분열','치유','자폭','수호','치유','분열','자폭','치유'];
const jobNames=['근접','돌진','저격'];
const disturbances=[
 ['운석 낙하','붉은 예고를 피해 살아남기','전장 자석 · 별철 9개'],
 ['황금 도깨비','도망가는 도깨비를 쓰러뜨리기','전설 · 별철 15개'],
 ['저주받은 성소','보랏빛 원 안에서 5초 버티기','룬 · 다시 뽑기 1회'],
 ['피의 제단','제단 안에서 18명 처치하기','세트 전설 · 생명 회복']
];
const seals=[
 ['질주','적 이동 속도 +17%'],['분열','일부 적이 둘로 나뉜다'],['잿불','일부 적이 불웅덩이를 남긴다'],
 ['철벽','일부 적이 보호막을 두른다'],['긴 밤','어둠에서 적이 32% 빨라진다'],['금맥','별철과 희귀 장비가 더 자주 떨어진다'],
 ['역풍','정예 생명력 +28% · 처치 시 룬 추가'],['굶주림','정신력 소모 +32% · 경험치 획득 +15%']
];
const spirit4=(i,awake=false)=>i<6?icon('abyss',i+(awake?6:0)):icon('invocations',i-6+(awake?6:0));
const isDashArt=i=>i<2||i>=4&&i<=6;
const hasSeal=i=>R?.affixes?.includes(i);
const hasSet=(i,n=2)=>G?.kits?.[i]>=n;
const countSet=i=>S.gear.filter(t=>t?.setId===i).length;
const branch=(h,b,t=1)=>S.id===h&&S.branches?.[b]>=t;
const blessing=i=>R?.passives[i]||0;
const sorted4=arr=>{let a=arr.slice();for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a};
const chanceSet=[1,4,3,5,2,0];
function imprint4(it,i){
 it.setId=i;return it
}
function series4(it){
 if(it.grade>=2&&(it.grade===3||Math.random()<.56))imprint4(it,Math.random()<.43?chanceSet[S.zone]:Math.floor(Math.random()*6));
 return it
}
function normalize4(){
 const grow=(k,n)=>{R[k]??=[];while(R[k].length<n)R[k].push(k==='awake'?false:0)};
 for(const k of ['spells','cool','awake'])grow(k,chants.length);
 grow('passives',blessings.length);grow('arts',arts.length);
 R.lock??=null;R.bans??=[];R.reroll??=3;
 R.affixes??=sorted4(seals.map((_,i)=>i)).slice(0,S.cycle||Math.random()<.5?3:2);
 R.encounters??=sorted4([0,1,2,3]);R.nextEvent??=Math.max(25,Math.ceil((R.t-25)/70)*70+25);
 R.finished??=[0,0,0,0];
 if(typeof synInitRun==='function')synInitRun(R);
}
function heritage4(){
 S.branches??=[0,0,0];S.eventWins??=[0,0,0,0];S.cinders4??=0;
 if(R)normalize4()
}
function stats4(a){
 if(countSet(0)>=2){a.crit+=12;a.bleed+=35}
 if(countSet(3)>=2)a.poison+=45;
 if(countSet(5)>=2){a.speed+=14;a.cdr+=10}
 if(branch(0,0,2))a.bleed+=55;
 if(branch(0,1))a.haste+=22;
 if(branch(1,1,2))a.armor+=12;
 if(branch(1,2,2))a.haste+=24;
 if(branch(2,0,2))a.burn+=50;
 if(branch(3,0,2))a.poison+=60;
 if(branch(3,2,2))a.hp=Math.round(a.hp*1.22);
 a.burn+=38*blessing(11)
}
function ready4(){
 G.kits=weaves.map((_,i)=>countSet(i));G.wards=[];G.imprints=[];G.nextPack=G.nextSolar=0;
 G.echoes=[];G.ruin=0;G.plumes=0;G.strikeNum=0;
 G.wardTimer=0;G.nextSurge=0;G.pulse=0;
}


'use strict';
// Combat effects share the same strike/status pipeline as the original skills.
const put4=(p,kind,t,r=0,extra={})=>{
 if(G.wards.length>=48)G.wards.shift();
 const v={x:p.x,y:p.y,kind,t,life:t,r,clock:0,...extra};G.wards.push(v);return v
};
const copy4=p=>pt(p.x,p.y);
function emblem4(p,i,size=154,t=.52){
 if(G.imprints.length>=12)G.imprints.shift();
 G.imprints.push({x:p.x,y:p.y,i,size,life:t,t})
}
function mark4(e,n){e.mark=Math.max(e.mark||0,n+blessing(8))}
function freeze4(e,t){
 e.frozen=Math.max(e.frozen||0,t+.4*blessing(6));
 if(!e.elite&&!e.boss)e.stun=Math.max(e.stun,.32)
}
function frost4(p,r,f){
 effect(p,5,r*2,.5,0,true);emblem4(p,0,r*1.3);spark(p,'#a5eeff',15);
 area(p,r,f,{skill:true,tag:6,ice:1.6})
}
function summon4(n,t,p=P,rank=1,awake=false,bomb=false){
 for(let j=0;j<n;j++){
  if(G.echoes.length>=8)G.echoes.shift();
  G.echoes.push({...bound(pos(p,j*TAU/n+G.t,75)),t:t+blessing(7)+(wornPower(18)?2:0),atk:0,rank,awake,bomb,a:j*TAU/n,jump:0});
 }
 spark(p,'#bbe7d0',14);
}
function strongest4(p,reach){
 let best=0,out;
 for(let e of G.enemies)if(!e.dead&&dist(e,p)<reach){
  let v=e.hp*(e.boss?10:e.elite?4:1)/(100+dist(p,e));if(v>best){best=v;out=e}
 }
 return out
}
function sunrise4(n,f,tag=9){
 for(let j=0;j<n;j++)later(.2*j,()=>{
  let e=strongest4(P,593);if(!e)return;
  const where=copy4(e);put4(where,'beam',.44,104,{tag});
  effect(where,tag===9?7:3,217,.51,0,true);area(where,116,f,{skill:true,tag});
  if(!j&&tag===9)heal(A.hp*.045,true)
 })
}
function malison4(p,r,f,aw){
 let victims=[];
 for(let e of G.enemies)if(!e.dead&&dist(e,p)<=r+e.r){mark4(e,aw?6:4);victims.push(e)}
 effect(p,4,2*r,.58,0,true);emblem4(p,aw?8:2,186);
 for(let e of victims)strike(e,f,{skill:true,tag:8});
 if(aw)victims.slice(0,8).forEach((e,j)=>later(.29+j*.048,()=>{
  const p=copy4(e);effect(p,4,187,.3);for(const t of G.enemies)if(!t.dead&&dist(t,p)<113)mark4(t,3);
  area(p,107,1.18,{skill:true,tag:8,stun:.23})
 }))
}
function wind4(p,a,r=113,t=2.5,force=.65,v=0){put4(p,'wind',t,r,{a,force,v})}
function chain4(t,rank=1,aw=false){put4(P,'chain',t,147+rank*19,{a:G.t,rank,aw,hits:{}})}
function castNovel(i,n,aw,rad,e){
 let a=dir(P,e);const center=copy4(e);
 R.cool[i]=[3.42,6.25,4.18,4.92,4.33,5.7][i-6]*(1-A.cdr*.006)*(1-R.passives[1]*.08)*(1-(n-1)*.052)*(aw?.81:1);
 if(aw)emblem4(P,i,212,.72);
 switch(i){
  case 6:{
   const total=aw?14:2+n;
   for(let j=0;j<total;j++)put4(P,'spear',.73,30*rad,{a:a+(aw?j*TAU/total:(j-(total-1)/2)*.22),rank:n,aw,hits:new Set()});
   sound.play('blade');break
  }
  case 7:summon4(aw?2:1,3.6+n*.55,P,n,aw);sound.play('heavy');break;
  case 8:malison4(center,(177+24*n)*rad,1.23+n*.45,aw);sound.play('whisper');break;
  case 9:sunrise4(aw?5:1+Math.floor(n/2),1.9+n*.38);sound.play('ignite');break;
  case 10:for(let j of aw?[-.79,0,.79]:[0])wind4(P,a+j,(105+n*12)*rad,2.75,.31+n*.118,151);sound.play('dash');break;
  case 11:chain4(2.4+.36*n,n,aw);sound.play('fire');break
 }
}
function touch4(v){
 if(v.kind==='wind'||v.kind==='spear'){
  const distance=v.kind==='wind'?v.v:815;v.x+=Math.cos(v.a)*distance*v.dt;v.y+=Math.sin(v.a)*distance*v.dt
 }
 if(v.kind==='spear'){
  for(let e of G.enemies)if(!e.dead&&!v.hits.has(e.uid)&&dist(e,v)<=e.r+v.r){
   v.hits.add(e.uid);strike(e,1.17+.31*v.rank,{skill:true,ice:1.45,tag:6});
   if(v.aw){effect(e,5,153,.32);area(e,83,.83,{skill:true,tag:6})}
  }return
 }
 if(v.kind==='chain'){
  Object.assign(v,copy4(P));v.a+=v.dt*3.86;
  let links=v.aw?3:2;
  for(let j=0;j<links;j++){
   let a=v.a+TAU*j/links;
   for(let e of G.enemies){
    if(e.dead||v.hits[e.uid]>G.t)continue;
    const d=dist(P,e),b=dir(P,e)-a;
    if(d<v.r+e.r&&Math.cos(b)>0&&Math.abs(Math.sin(b)*d)<e.r+26){
     v.hits[e.uid]=G.t+.37;e.ash=3;strike(e,.69+.215*v.rank,{skill:true,tag:11})
    }
   }
   if(v.aw&&v.clock<=0){let p=pos(P,a,v.r);effect(p,3,169,.36);area(p,88,.8,{skill:true,tag:11})}
  }
  if(v.clock<=0)v.clock=.38;return
 }
 if(v.kind==='wind'){
  for(let e of G.enemies)if(!e.dead&&!e.boss&&dist(v,e)<v.r+e.r&&dist(v,e)>27)move(e,dir(e,v),v.dt*(e.elite?95:266));
  if(v.clock<=0){v.clock=.32;area(v,v.r,v.force,{skill:true,tag:10})}
 }
 if(v.kind==='pool'&&v.clock<=0){
  v.clock=.46;
  for(let e of G.enemies)if(!e.dead&&dist(v,e)<v.r+e.r){
   if(v.tag===2){e.ash=2.4;if(branch(2,0,3))mark4(e,2.5)}
   else{e.toxin=2.4;if(branch(3,0,3))e.vine=1}
   strike(e,.56,{skill:true,tag:v.tag,tick:true})
  }
 }
 if(v.kind==='firepit'&&v.life-v.t>.76&&dist(P,v)<v.r&&v.clock<=0){hurt(v.power);v.clock=.72}
}
function spiritTick4(dt){
 for(let a of G.echoes){
  a.t-=dt;a.atk-=dt;a.jump=Math.max(0,a.jump-dt);
  let e=near(a,486);const target=e||P;a.a=dir(a,target);const d=dist(a,target);
  if(d>65)move(a,a.a,Math.min(d-59,dt*(a.bomb?375:460)));
  if(a.bomb&&(d<77&&e||a.t<.2)){
   let p=copy4(a);a.t=-1;
   const explode=()=>{effect(p,3,298,.51);sound.play('fire');area(p,147,branch(2,1,2)?3.8:1.9,{skill:true,tag:7})};
   explode();if(branch(2,1,3))later(.41,explode)
  }else if(!a.bomb&&e&&a.atk<=0&&d<119){
   a.atk=a.awake?.6:.78;a.jump=.31;
   effect(e,a.awake?8:0,a.awake?252:159,.29,a.a);
   area(e,a.awake?133:88,(1.03+.33*a.rank)*(wornPower(18)?1.55:1),{skill:true,tag:7,force:86});
  }
 }
 G.echoes=G.echoes.filter(a=>a.t>0);
 for(let v of G.wards.slice()){v.t-=dt;v.clock-=dt;v.dt=dt;touch4(v)}
 G.wards=G.wards.filter(v=>v.t>0);
 G.imprints=G.imprints.filter(v=>(v.t-=dt)>0);
 if(hasSet(1,4)&&G.t>G.nextPack){G.nextPack=G.t+8;summon4(2,4);frost4(P,188,1.78)}
 if(hasSet(2,4)&&G.t>G.nextSolar&&near(P,490)){G.nextSolar=G.t+3;sunrise4(1,3.9,2)}
 S.mind=Math.min(100,S.mind+blessing(9)*.6*dt)
}
function cast4(cast){
 const {r,rank}=cast;
 if(r.includes(17))summon4(1,2+rank[17]);
 if(r.includes(29)){G.counter=G.t+1+rank[29];G.counterScale=1.6+rank[29]*.65}
 if(branch(2,0))put4(P,'pool',3,149,{tag:2});
 if(branch(2,1))summon4(1,2.4,P,1,false,true);
 if(branch(2,2))stormFork(P,branch(2,2,3)?7:3,1.09,284);
 if(cast.k===3){
  if(wornPower(27)||branch(1,2,3))summon4(2,6);
  if(hasSet(4,4))stormFork(P,8,1.53,369,true)
 }
}
function dash4(){
 G.swiftness=G.t+1.3;
 if(wornPower(19))frost4(P,167,2.04);
 if(branch(3,0))put4(P,'pool',4,174,{tag:4});
 if(branch(3,2,3))P.guard=Math.max(P.guard,1);
 if(hasSet(4,4))stormFork(P,8,1.42,348,true);
 if(R?.arts[4])frost4(P,171,1.49);
 if(R?.arts[5])summon4(1,3);
 later(.2,()=>{
  if(wornPower(31))sunrise4(2,1.65);
  if(R?.arts[4])frost4(P,194,2.04);
  if(R?.arts[6])wind4(P,0,196,2.5,.84);
  if(branch(1,0)){
   const pulse=()=>{effect(P,8,404,.41,0,true);area(P,202,2.15,{skill:true,force:365,tag:5})};
   pulse();if(branch(1,0,3))later(.39,pulse)
  }
 })
}
function ultimate4(){
 if(R.arts[7])malison4(P,389,2.72,true);
 if(R.arts[8])sunrise4(3,2.42);
 if(R.arts[9])chain4(4,2)
}
function strikeRune4(cast,e,x){
 const {r,rank}=cast;
 let f=1;
 for(let k of r)switch(k){
  case 16:x.tag=6;if(e.frozen>0)f*=1.2+.10*rank[k];x.ice=1+rank[k]*.5;break;
  case 18:mark4(e,3+rank[k]);break;
  case 19:x.tag=9;if(!cast.once)heal(A.hp*(.03+.02*rank[k]));break;
  case 20:if(!cast.once)wind4(e,0,153,1+rank[k]*.5);break;
  case 21:x.tag=2;e.ash=3;if(!cast.once)chain4(1+rank[k]);break;
  case 23:x.tag=4;if(!cast.once)put4(e,'pool',2+rank[k],157,{tag:4});break;
  case 24:if(!cast.once){
   let list=[e];for(let j=0;j<2+rank[k];j++){
    let t=near(e,295,list);if(!t)break;list.push(t);t.cut=3;
    later(.06*j,()=>{effect(t,1,152,.31);strike(t,1.15,{skill:true,tag:3})})
   }
  }break;
  case 25:x.tag=1;if(!cast.once)stormFork(e,2+rank[k],1.25,317,false,[e]);break;
  case 26:if(!cast.once)for(let i=0;i<4;i++)if(i!==cast.k)P.cd[i]=Math.max(0,P.cd[i]-.4*rank[k]);break;
  case 27:if(e.hp<=e.max*.4&&!cast.expel){cast.expel=true;blast4(e,157,1.8+.7*rank[k],1)}break;
  case 28:if(cast.luminous&&!cast.once){S.mind=Math.min(100,S.mind+rank[k]*5);blast4(e,169,1.68,7,9)}break;
  case 30:if(!cast.once)P.cd[4]=Math.max(0,P.cd[4]-.3*rank[k]);if(G.swiftness>G.t)f*=1.35;break;
  case 31:if(P.hp<A.hp*.5){f*=1.30+.18*rank[k];x.drain=(x.drain||0)+8}break
 }
 return f
}
function blast4(e,r,f,fx,tag=0){
 const p=copy4(e);later(.09,()=>{effect(p,fx,2*r,.45);area(p,r,f,{skill:true,echo:true,tag})})
}
function battleFactor(e,x,crit){
 let f=1;
 const tag=x.tag??(x.affliction?{burn:2,poison:4,bleed:3}[x.affliction]:[3,0,2,4][S.id]);
 if(x.ice)freeze4(e,x.ice);
 if(!x.tick){
  if(wornPower(16))freeze4(e,1);
  if(wornPower(24)||branch(3,1)&&x.skill)mark4(e,branch(3,1)?4:3);
  if(branch(0,0)||hasSet(0,4)&&crit)e.cut=3;
  if(crit&&x.cast?.r.includes(22)&&!x.cast.frag){x.cast.frag=true;blast4(e,142,1.2+x.cast.rank[22]*.55,3,2)}
  if(crit&&!x.echo&&G.t>=G.pulse&&(wornPower(22)||hasSet(0,4))){
   G.pulse=G.t+.8;if(wornPower(22))blast4(e,136,1.4,3,2);
   if(hasSet(0,4))blast4(e,168,1.8,1,3)
  }
  if(branch(0,1,2)&&!x.skill&&!x.echo&&++G.strikeNum%3===0){
   blast4(e,92,1.5,0);if(branch(0,1,3))stormFork(e,4,1.3,231,false,[e])
  }
 }
 if(branch(0,2)&&e.hp<=e.max*.4)f*=1.35;
 if(branch(1,0,2)&&x.force)f*=1.32;
 if(branch(1,2)&&P.hp<A.hp*.7)f*=1.32;
 if(tag===1&&branch(2,2,2))f*=1.45;
 if(hasSet(3,4)&&e.toxin>0)mark4(e,3);
 if(e.mark>0)f*=1.22+blessing(8)*.18+(wornPower(24)?.15:0)+(branch(3,1,2)?.30:0);
 if(tag===6)f*=1+.25*blessing(6)+(wornPower(16)?.4:0);
 if(tag===7)f*=1+.28*blessing(7);
 if(tag===9)f*=1+.25*blessing(9);
 if(tag===10)f*=1+.25*blessing(10);
 if(tag===2||tag===11)f*=1+.15*blessing(11);
 if(tag===6||tag===7)f*=hasSet(1)?1.30:1;
 if([2,9,11].includes(tag))f*=1+(hasSet(2)?.32:0)+(wornPower(28)?.45:0);
 if(tag===8)f*=hasSet(3)?1.30:1;
 if((tag===1||tag===5)&&hasSet(4))f*=1.35;
 if(wornPower(20)&&e.hp<=e.max*.30)f*=1.65;
 if(blessing(12)&&dist(e,P)>=220)f*=1+blessing(12)*.24;
 if(e.hp<=e.max*.35)f*=1+blessing(13)*.30;
 if(e.elite||e.boss)f*=1+blessing(15)*.19;
 if(e.elite||e.boss)f*=1+A.elite/100;
 if(tag===1)f*=1+A.thunder/100;
 if(tag===6)f*=1+A.frost/100;
 if(tag===7)f*=1+A.beast/100;
 if(tag===8)f*=1+A.curse/100;
 if(tag===9)f*=1+A.astral/100;
 if(e.shell>0)f*=.36;
 return f
}
function counter4(){
 if(P.hp<=0)return;
 if(G.counter>G.t||branch(1,1)){
  let f=G.counter>G.t?G.counterScale:2;G.counter=0;
  later(.06,()=>{effect(P,8,356,.4);area(P,181,f,{skill:true,tag:5,stun:branch(1,1,3)?1:0})})
 }
 if((wornPower(17)||branch(3,2))&&G.t>=G.wardTimer){
  G.wardTimer=G.t+(wornPower(17)?5:2.5);if(wornPower(17))P.guard=Math.max(P.guard,1.2);later(.03,()=>frost4(P,180,2.2))
 }
 if(hasSet(5,4)){wind4(P,0,177,2.2);P.cd[4]=0}
}
function kill4(e){
 if(wornPower(23)&&S.kills%50===0){heal(A.hp*.15);S.mind=Math.min(100,S.mind+10)}
 if(branch(0,2,3)&&S.kills%12===0)P.cd[3]=Math.max(0,P.cd[3]-2);
 if(branch(3,1,3)&&e.mark>0)P.cd[3]=Math.max(0,P.cd[3]-.15);
 if(e.mark>0&&wornPower(26)&&G.t>=G.ruin){G.ruin=G.t+.4;blast4(e,136,1.05,4,8)}
 if(e.cut>0&&branch(0,0,3)&&G.t>G.plumes){G.plumes=G.t+.25;blast4(e,119,1.19,1,3)}
 if(e.toxin>0&&hasSet(3,4)&&G.t>=G.nextSurge){G.nextSurge=G.t+.64;put4(e,'pool',2.3,125,{tag:4})}
 if(R)reward4(e)
}

'use strict';
// Special enemies keep the original visual/AI indices (0,1,2; 3 for elites).
// role4 is extra information and is saved on the crowd record.
function variant4(e,restore=false){
 if(!R||e.boss)return;
 if(e.elite){if(hasSeal(6))e.max=e.hp=Math.round(e.max*1.28);return}
 if(hasSeal(0))e.speed*=1.17;
 if(hasSeal(3)&&Math.random()<.22)e.shell=2.8;
}
function specialize4(e,j){
 e.role4=j;e.job=enemyJobs[j];e.name=extraFoes[S.zone][j%3];e.size=87;
 e.max=e.hp=Math.round(e.max*({자폭:.83,수호:1.5,치유:1.18,분열:1.05})[e.job]);
 if(e.job==='수호')e.shell=3.8;
 if(e.job==='자폭')e.speed*=1.38;
 if(e.job==='치유')e.speed*=.93;
 e.atk=rand(.28,1.08);
}
function ai4(e,dt,d,a){
 if(e.elite||e.boss||e.shade||e.child)return false;
 if(e.runner){
  e.a=a+Math.PI+Math.cos(G.t*3)*.69;
  const next=pos(e,e.a,60);
  if(next.x<250||next.x>1790||next.y<455||next.y>1697)e.a=dir(e,pt(1020,1078))+Math.sin(G.t)*1.13;
  e.right=Math.cos(e.a)>0;e.walk+=dt*19;e.running=true;
  move(e,e.a,(d>385?15:148)*dt*(e.frozen>0?.6:1));return true
 }
 if(e.job==='자폭'&&d<115&&!e.armed){
  e.armed=true;e.wind=.85;e.atk=.9;warning(e,e,136,.78,e.power*1.52,3);
  later(.81,()=>{if(!e.dead){e.dead=true;corpse(e)}});return true
 }
 if(e.job==='치유'&&d<330){
  if(!e.atk){
   e.wind=.58;e.atk=3.16;
   later(.57,()=>{
    if(e.dead||e.stun>0)return;
    let allies=G.enemies.filter(o=>!o.boss&&!o.dead&&o.hp<o.max&&dist(o,e)<245).slice(0,7);
    for(let t of allies){
     t.hp=Math.min(t.max,t.hp+Math.round(t.max*.25));spark(t,'#94f0af',10);effect(t,7,92,.46)
    }
    if(!allies.length)shoot(e,P,false,e.power,205);
    effect(e,7,335,.58,0,true);pop(e,'회복','#b1f3af',false,79)
   })
  }
  if(d<160)move(e,a,-42*dt);return true
 }
 if(e.job==='수호'&&d<248&&(e.wall||0)<=G.t){
  e.wall=G.t+4.8;
  for(let t of G.enemies)if(!t.dead&&!t.elite&&!t.boss&&dist(t,e)<154)t.shell=1.75;
  effect(e,7,304,.54,0,true)
 }
 if(e.role4==null&&e.kind===1&&!e.atk&&d>112&&d<259&&!e.rushed){
  e.rushed=true;e.wind=.53;e.atk=1.9;warning(e,e,32,.56,e.power*1.13,1,{line:d+37,a,charge:true});return true
 }
 if(e.role4==null&&e.kind===2&&!e.atk&&d<444&&e.index++%2===0){
  e.wind=.94;e.atk=2.74;warning(e,e,24,.88,e.power*1.51,5,{line:555,a});return true
 }
 return false
}
function reward4(e){
 if(e.runner){if(R.event?.id===1)finish4(true);return}
 const z=R.event;
 if(z?.id===3&&dist(P,z)<=z.r)z.amount++;
 if(e.elite&&hasSeal(6))stoneDrop(e,0);
 if(e.elite||e.boss||e.child)return;
 if(!e.shade&&(e.job==='분열'||hasSeal(1)&&Math.random()<.063)&&G.enemies.length<142){
  for(let j of [-1,1]){
   let f=enemy(1,bound(pos(e,j*1.57,40)));f.size=54;f.max=f.hp=Math.round(f.hp*.47);f.child=true;f.speed*=1.21
  }
 }
 if(hasSeal(2)&&Math.random()<.042)put4(e,'firepit',3.74,75,{power:e.power*.9});
 if(hasSeal(5)){if(R.kills%58===0)soul(e,'ore',2);if(Math.random()<.00095)dropItem(e,2)}
}
function nextDisturbance(){
 const j=R.encounters.shift();if(!R.encounters.length)R.encounters=sorted4([0,1,2,3]);
 start4(j);
 R.nextEvent=R.t+(R.t%300<225?70:90)
}
function start4(i){
 const p=bound(pos(P,dir(P,pt(1020,1078))+rand(-1.52,1.52),i===1?228:157));
 R.event={...p,id:i,r:164,until:R.t+[13,21,19,25][i],amount:0,next:R.t,step:0};
 if(i===1){
  const e=enemy(1,p);e.runner=true;e.name='황금 도깨비';e.size=98;
  e.max=e.hp=Math.round(745*risk()*(1+minute()*.61)*Math.pow(1.67,depth()));e.atk=99
 }
 announce('돌발  ·  '+disturbances[i][0],1.64);sound.play('warn');
}
function finish4(won){
 const z=R.event;if(!z)return;
 R.event=null;
 if(z.id===1)for(let e of G.enemies)if(e.runner&&!e.dead){e.dead=true;effect(e,7,173,.46)}
 if(!won){announce(disturbances[z.id][0]+'  ·  기회 종료');return}
 R.finished[z.id]++;S.eventWins[z.id]++;
 if(typeof storyBump==='function'){storyBump('event',1);if(z.id===1)storyBump('goblin',1)}
 R.score+=115;
 switch(z.id){
  case 0:vacuum();S.ore+=9;R.gold+=9;break;
  case 1:dropItem(P,3);S.ore+=15;R.gold+=15;break;
  case 2:stoneDrop(P,2);R.reroll++;break;
  case 3:dropItem(P,3);imprint4(G.drops.at(-1).it,S.focusSet??chanceSet[S.zone]);heal(A.hp*.5,true);break
 }
 announce('돌발 달성  ·  '+disturbances[z.id][2],2.2);
 effect(P,7,427,.61);sound.play('legend')
}
function incidentTick(dt){
 if(!R.event&&R.t>=R.nextEvent&&(R.endless||R.t<283)&&!G.boss)nextDisturbance();
 let z=R.event;if(!z)return;
 const within=dist(P,z)<=z.r;
 if(z.id===0){
  if(R.t>=z.next&&R.t<z.until-1.1){
   z.next=R.t+1.32;z.step++;
   for(let j=0;j<3;j++){
    const q=j?pos(P,z.step*1.7+j*2.73,rand(98,291)):copy4(P);
    warning({},q,96,.97,(24+S.zone*5)*(1+S.cycle*.42),3,{meteor:true});
   }
  }
 }
 if(z.id===2&&within){z.amount+=dt;S.mind=Math.max(0,S.mind-dt*8);if(z.amount>=5)return finish4(true)}
 if(z.id===3&&z.amount>=18)return finish4(true);
 if(R.t>=z.until)finish4(z.id===0&&P.hp>0)
}
function eventLine(){
 if(!R?.event)return '';
 let z=R.event;
 return ['운석 피하기','황금 도깨비 추격','성소 안에서 버티기 '+Math.min(5,z.amount).toFixed(1)+'/5','제단 안에서 처치 '+z.amount+'/18'][z.id]+'  ·  '+Math.max(0,Math.ceil(z.until-R.t))+'초'
}
function activePoint(){
 let z=R?.event;
 return z?.id===1?G.enemies.find(e=>e.runner&&!e.dead):z?.id>=2?z:null
}
function paintPlace4(){
 const z=R?.event;
 if(z?.id>=2){
  const b=z.id===3,x=z.x,y=z.y*ISO;
  c.save();c.translate(x,y);c.scale(1,ISO);c.globalCompositeOperation='lighter';
  glow(0,0,z.r*1.32,b?'204,26,16':'106,42,197',.66);
  cell('magic',b?1:7,0,0,2*z.r,2*z.r,false,.5,G.t*.38);
  c.strokeStyle=b?'#fb8c68':'#e6bcfb';c.lineWidth=2.4;c.beginPath();c.arc(0,0,z.r,0,TAU);c.stroke();c.restore();
  cell('relics',b?8:4,x,y,91,111,false,.86);
  txt(b?'피의 제단':'저주받은 성소',x,y-110,17,b?'#ffd4ac':'#f3dcff')
 }
 for(let h of G.danger)if(h.meteor){
  const v=h.t/h.life;c.save();c.globalCompositeOperation='lighter';
  cell('invocations',12,h.x+181*v,h.y*ISO-401*v,133,133);c.restore()
 }
 for(let v of G.wards){
  const x=v.x,y=v.y*ISO,r=v.r;c.save();c.translate(x,y);
  if(v.kind==='pool'||v.kind==='firepit'){
   const green=v.tag===4;c.scale(1,ISO);c.globalAlpha=Math.min(.76,v.t);
   if(v.kind==='firepit'){c.strokeStyle='#fe9368';c.lineWidth=3;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
   c.globalCompositeOperation='lighter';
   glow(0,0,r*1.35,green?'86,209,97':'211,56,13',.49);cell('magic',green?4:3,0,0,r*2,r*2,false,.5,G.t*.57)
  }
  c.restore()
 }
}
function paintMagic4(){
 for(let a of G.echoes){
  let x=a.x,y=a.y*ISO,j=Math.sin(Math.PI*a.jump/.31);
  fastShadow(x,y,a.bomb?69:106);c.save();c.globalAlpha=Math.min(.96,a.t*2);glow(x,y-32,74,a.bomb?'241,93,32':'92,192,230',.29);
  cell('newfoes',a.bomb?12:19,x,y-18*j-5*Math.abs(Math.sin(G.t*12)),a.bomb?64:101+j*13,a.bomb?68:94-j*11,Math.cos(a.a)>0,.95);c.restore()
 }
 c.save();c.globalCompositeOperation='lighter';
 for(let v of G.wards){
  let x=v.x,y=v.y*ISO,r=v.r;
  c.save();c.translate(x,y-30);c.globalAlpha=Math.min(.8,v.t*3);
  if(v.kind==='wind'){
   for(let j=0;j<3;j++)cell('invocations',4,0,-j*38,r*(1.4+.26*j),r*(.78+.22*j),false,.5,visualT*5+j*1.8)
  }
  if(v.kind==='spear'){
   c.rotate(Math.atan2(Math.sin(v.a)*ISO,Math.cos(v.a)));glow(0,0,101,'45,196,255',.51,.18);
   cell('magic',0,0,0,135,36,false,.5,.12);cell('invocations',0,27,0,99,31)
  }
  if(v.kind==='chain'){
   c.scale(1,ISO);
   for(let j=0;j<(v.aw?3:2);j++){
    c.save();c.rotate(v.a+j*TAU/(v.aw?3:2));
    for(let k=1;k<9;k++){let q=k*r/8;cell('invocations',5,q,0,52,k%2?23:38,false,.5,-.7)}
    cell('magic',3,r,0,v.aw?156:85,v.aw?156:85);c.restore()
   }
  }
  if(v.kind==='beam'){glow(0,-117,56,v.tag===9?'243,204,102':'236,87,20',.81,5);cell('invocations',v.tag===9?3:5,0,-147,132,397,false,.5,-.06)}
  c.restore()
 }
 for(let v of G.imprints){
  c.globalAlpha=.63*Math.sin(Math.PI*v.t/v.life);cell('invocations',v.i,v.x,v.y*ISO-71,v.size,v.size)
 }
 c.restore()
}
function aura4(e,x,y,h){
 if(e.shell>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.63;cell('magic',7,x,y-h*.49,h*1.14,h*1.21,false,.5,G.t*1.4);c.restore()}
 if(e.runner)glow(x,y-50,104,'255,187,45',.63);
 if(e.mark>0||e.frozen>0){c.save();c.globalCompositeOperation='lighter';cell('invocations',e.mark>0?2:0,x,y-h-11,32,38);c.restore()}
 if(e.job==='치유'||e.job==='자폭'&&e.wind||e.runner)txt(e.runner?'황금 도깨비':e.job,x,y-h-7,13,e.runner?'#ffda6f':e.job==='치유'?'#b0fcbd':'#ff8966')
}

'use strict';
function tag4(id){
 const j=+id.slice(1);
 if(id[0]==='r')return '각인';
 if(id[0]==='s')return paths4[j];
 if(id[0]==='p')return paths4[j]||['원거리','처형','보물','정예'][j-12];
 if(id[0]==='a')return paths4[[3,1,2,9,6,7,10,8,9,11][j]];
 return id[0]==='m'?['출혈','분쇄','화염','독'][S.id]:'보급'
}
function deal4(avoid=[],pinned=R.lock){
 const pool=[],slots=R.spells.filter(Boolean).length,out=[];
 function add(k,w){
  if(!R.bans.includes(k)&&k!==pinned)pool.push({k,w:w*(avoid.includes(k)?.03:1)})
 }
 chants.forEach((t,i)=>{
  if(R.spells[i]<4&&(slots<3||R.spells[i]))add('s'+i,R.spells[i]?9:R.passives[i]||matchingRune(i)?5:2.4)
 });
 if(slots||pool.length+(pinned?1:0)<3){
  blessings.forEach((_,i)=>{if(R.passives[i]<2)add('p'+i,R.spells[i]&&!qualifies(i)?7:1.27)});
  for(let i=0;i<4;i++)if(R.mods[i]<2)add('m'+i,1.86);
  if(R.level>=3)arts.forEach((_,i)=>{if(!R.arts[i])add('a'+i,1.19)})
  // v4.6.0 규칙 파괴(Rule-Breaker) — 한 번씩만 각인, 레벨 2부터 카드 풀에 섞인다.
  if(R.level>=2&&typeof SYN_RULES!=='undefined')SYN_RULES.forEach(d=>{if(!R.rules?.[d.id])add('r'+d.id,1.35)})
 }
 for(let j=0;j<3&&pool.length+(pinned?1:0)<3;j++)add('b'+j,1);
 if(pinned)out.push(pinned);
 while(out.length<3&&pool.length){
  let row=pool;
  if(slots&&!out.length){
   const full=pool.filter(o=>o.k[0]==='p'&&R.spells[+o.k.slice(1)]===4&&!R.awake[+o.k.slice(1)]);
   const grown=pool.filter(o=>o.k[0]==='s'&&R.spells[+o.k.slice(1)]);
   if(full.length)row=full;else if(grown.length)row=grown
  }
  const val=o=>o.w*(out.some(k=>k[0]===o.k[0])?.73:1);
  let n=Math.random()*row.reduce((a,o)=>a+val(o),0);
  const v=row.find(o=>(n-=val(o))<=0)||row.at(-1);
  out.push(v.k);pool.splice(pool.indexOf(v),1)
 }
 if(pinned&&R.cards){
  const j=R.cards.indexOf(pinned);if(j>0&&out[j])[out[0],out[j]]=[out[j],out[0]]
 }
 return out
}
function pickControl4(j,ban){
 if(!R?.cards||modal!=='draft'||!R.cards[j])return;
 const id=R.cards[j];
 if(!ban){
  R.lock=R.lock===id?null:id
 }else{
  if(R.bans.length>=3||id[0]==='b'||id===R.lock)return;
  R.bans.push(id);
  const another=deal4(R.cards).find(k=>!R.cards.includes(k));
  if(!another){R.bans.pop();return say('다른 후보가 없습니다.')}
  R.cards[j]=another
 }
 save();drawDraft()
}
function lockPreview4(){
 if(!R.lock)return '';
 return cardInfo(R.lock)[1]+' 고정'
}
// v4.7.0 — 레벨업 드래프트 추천 배지. 카드마다 한 단어 배지로 선택 피로를 줄인다.
const BADGE_TAG=[0,1,2,3,4,5,6,7,8,9,10,11];
const BADGE_ELEM=['','shock','burn','bleed','poison','sound','chill','','curse','','','burn'];
function badgeOwnedElems(){
 const set={};
 const heroElem=[ 'bleed','', 'burn','poison'][S.id];if(heroElem)set[heroElem]=1;
 for(let i=0;i<R.spells.length;i++)if(R.spells[i]>0){const e=BADGE_ELEM[BADGE_TAG[i]];if(e)set[e]=1}
 return set
}
function badgeSynergy(i){
 const el=BADGE_ELEM[BADGE_TAG[i]];if(!el)return false;
 const own=badgeOwnedElems();
 if(el==='curse')return true;
 if(el==='burn')return !!(own.poison||own.sound);
 if(el==='poison')return !!own.burn;
 if(el==='shock')return !!own.chill;
 if(el==='chill')return !!(own.shock||own.bleed);
 if(el==='bleed')return !!(own.chill||S.id===0);
 if(el==='sound')return !!own.burn;
 return false
}
function cardBadge4(id){
 const type=id[0],i=+id.slice(1),n=R.spells[i]||0;
 if(type==='s'){
  if(n+1===4&&qualifies(i))return {text:'★ 즉시 각성',cls:'awake',kind:'awake'};
  if(qualifies(i))return {text:'⚡ 각성 짝',cls:'pair',kind:'pair'};
  if(badgeSynergy(i))return {text:'🔥 시너지',cls:'syn',kind:'syn'};
  return {text:'추천',cls:'pick',kind:'pick'}
 }
 if(type==='p'){
  if(n===4&&!R.awake[i])return {text:'★ 즉시 각성',cls:'awake',kind:'awake'};
  if(n>0)return {text:'⚡ 각성 짝',cls:'pair',kind:'pair'};
  return {text:'추천',cls:'pick',kind:'pick'}
 }
 if(type==='r')return {text:'💥 규칙 파괴',cls:'rule',kind:'rule'};
 return {text:'추천',cls:'pick',kind:'pick'}
}
function cardScore4(id){
 const type=id[0],i=+id.slice(1),slots=R.spells.filter(Boolean).length;
 if(type==='s')return slots<3&&!R.spells[i]?5:3.4+(R.spells[i]||0)*.3;
 if(type==='p')return R.spells[i]?3.2:1.1;
 if(type==='m')return 2+(R.mods[i]||0)*-.5;
 if(type==='a')return 1.7;
 if(type==='r')return 2.4;
 return .6
}
function hand4(){
 const badges=R.cards.map(id=>cardBadge4(id));
 let best=-1,bestScore=-1;
 R.cards.forEach((id,j)=>{if(badges[j].kind==='pick'){const s=cardScore4(id);if(s>bestScore){bestScore=s;best=j}}});
 const curr=R.cards.map((id,j)=>{
  let [type,name,desc,stat,link,img,tone,aw]=cardInfo(id);
  const pinned=R.lock===id;
  const bd=badges[j],top=j===best;
  const badge='<span class="cardBadge '+bd.cls+(top?' top':'')+'">'+(top&&bd.kind==='pick'?'★ ':'')+bd.text+'</span>';
  const lock=button('hold4'+j,pinned?'고정 해제':'고정',pinned?'kept':'').replace('type="button"','type="button" aria-pressed="'+pinned+'" aria-label="'+name+' 고정"');
  let ban=button('ban4'+j,'금지').replace('type="button"','type="button" aria-label="'+name+' 금지"');
  if(id[0]==='b'||R.bans.length>=3||pinned)ban=ban.replace('<button','<button disabled');
  return '<div class="drawPart'+(pinned?' pinned':'')+'">'+button('draft'+j,'<div class="aura" style="--tone:'+tone+'"><div class="frameArt">'+img+'</div><div class="poem">'+badge+'<small>'+type+'　·　'+tag4(id)+'</small><h2>'+name+'</h2><p>'+desc+'</p><strong>'+stat+'</strong></div><div class="recipe">'+link+'</div><kbd>'+(j+1)+'</kbd></div>','drawCard'+(aw?' evolve':'')+(id[0]==='r'?' ruleBreak':'')).replace('type="button"','type="button" data-card="'+id+'"')+'<div class="fateBtns">'+lock+ban+'</div></div>'
 }).join('');
 show('draft','<div class="draftHead"><small>'+timeText(R.t)+'　·　'+R.kills+' 처치</small><h1>레벨 '+R.level+'　<span>힘을 고르세요</span></h1></div><div class="drawThree">'+curr+'</div>'+
 '<footer><small><b>금지 '+(3-R.bans.length)+'회</b>　'+(lockPreview4()||'고정은 다시 뽑을 때 유지')+'</small>'+button('reshuffle','다시 뽑기 '+R.reroll+'회','slim')+'</footer>','draftWindow fateWindow');
 panel.querySelector('[data-do="reshuffle"]').disabled=!R.reroll
}
function weavePanel4(it){
 if(it.setId==null)return '';
 const n=it.setId,[name,a,b]=weaves[n],q=countSet(n),v=q+(S.gear[it.slot]?.setId===n?0:1);
 return '<div class="setStory"><b>'+name+'　'+q+(q!==v?' → '+v:'')+' / 4</b><span class="'+(v>=2?'lit4':'')+'">둘　'+a+'</span><span class="'+(v>=4?'lit4':'')+'">넷　'+b+'</span></div>'
}
function forgePanel4(it){
 const keys=Object.keys(it.stats).slice(1);
 if(!forgeView||!keys.length)return '';
 if(keys.length===1)return '<div class="fixline">추가 옵션 두 줄부터 한 줄을 보존할 수 있습니다.</div>';
 return '<div class="fixline"><b>재련 시 보존할 한 줄</b><div>'+keys.map((k,j)=>button('fix4'+j,(it.keep===k?'✓ ':'')+attrs[k]+' '+stat(k,it.stats[k]),it.keep===k?'kept':'')).join('')+'</div></div>'
}
function mill4(it){
 let cost=reforgeCost(it),keys=Object.keys(it.stats),k=it.keep;
 if(!it.grade||keys.length<2)return say('마법 등급부터 재련할 수 있습니다.');
 if(S.ore<cost)return say('별철이 부족합니다.');
 let before=it.stats,base=keys[0],limit=16,next;
 do{
  next=rollStats(it);next[base]=before[base];
  if(keys.length>2&&k&&keys.slice(1).includes(k)){
   if(!Object.hasOwn(next,k))delete next[Object.keys(next).at(-1)];
   next[k]=before[k]
  }
 }while(--limit&&keys.every(key=>before[key]===next[key]));
 if(keys.every(key=>before[key]===next[key]))return say('옵션이 같아 비용을 돌려드립니다.');
 it.stats=next;S.ore-=cost;if(typeof storyBump==='function')storyBump('craft',1);sound.play('forge');say(k?attrs[k]+' 유지 · 나머지 옵션 변경':'추가 옵션 변경 완료')
}
const points4=()=>Math.min(6,1+Math.floor((S.lv-1)/2)+(S.trialWins>=2?1:0)+Number(S.cycle>0));
const left4=()=>points4()-S.branches.reduce((a,b)=>a+b,0);
function tree4(){
 const cards=roads[S.id].map(([name,l,m,h,ic],j)=>{
  const lvl=S.branches[j];
  return '<article class="path4"><div>'+spirit4(ic)+'<h3>'+name+'</h3><small>'+lvl+' / 3</small></div><ol>'+[l,m,h].map((v,k)=>'<li class="'+(lvl>k?'learned':lvl===k?'future':'')+'"><b>'+(k+1)+'</b> '+v+'</li>').join('')+'</ol><section>'+
   '<button data-do="refund4'+j+'" '+(lvl?'':'disabled')+'>회수</button><button class="primary" data-do="learn4'+j+'" '+(left4()&&lvl<3?'':'disabled')+'>'+(lvl===3?'완성':'배우기')+'</button></section></article>'
 }).join('');
 show('tree4',head(H.name+'의 길','pause')+'<div class="point4"><b>남은 점수 '+left4()+' / '+points4()+'</b><span>종족 레벨 '+S.lv+'　·　무료 회수</span></div><div class="trees4">'+cards+'</div><p class="muted">첫 점수는 즉시 획득합니다. 이후 홀수 종족 레벨마다 1점, 두 구역 돌파와 악몽 진입 시 각 1점이 추가됩니다. 최대 6점입니다.</p>','wide4')
}
function learn4(i,dir){
 if(!S||modal!=='tree4'||dir===1&&!left4())return;
 let life=P.hp/A.hp;
 S.branches[i]=clamp(S.branches[i]+dir,0,3);A=values();P.hp=clamp(life*A.hp,1,A.hp);save();tree4();sound.play('inscribe')
}
function details4(){
 const z=R.event;
 show('map4',head('전장 기록','pause')+'<div class="point4"><b>'+Z.name+'</b><span>집중 드롭 · '+weaves[chanceSet[S.zone]][0]+'</span></div><div class="seals4">'+R.affixes.map(n=>'<p><b>'+seals[n][0]+'</b>　'+seals[n][1]+'</p>').join('')+'</div><div class="list4">'+disturbances.map(([n,desc,bonus],j)=>'<article class="'+(j===z?.id?'glint4':'')+'">'+icon('invocations',12+j)+'<div><h3>'+n+' <small>'+(j===z?.id?'진행 중':S.eventWins[j]+'회 성공')+'</small></h3><p>'+desc+'<br>'+bonus+'</p></div></article>').join('')+'</div><p class="muted">'+(eventLine()||'금빛 표식은 돌발 목표입니다. 검은 밤이 깊어져도 매번 다른 순서로 찾아옵니다.')+'</p>','wide4')
}
function focus4(){
 let rows=weaves.map(([title,two,four,i],j)=>{
  const count=countSet(j);
  return '<article class="weave4">'+spirit4(i)+'<div><h3>'+title+' <small>'+count+' / 4</small></h3><p class="'+(count>=2?'lit4':'')+'">둘　'+two+'</p><p class="'+(count>=4?'lit4':'')+'">넷　'+four+'</p></div>'+button('chooseSet'+j,S.focusSet===j?'집중 중':'선택',S.focusSet===j?'kept':'')+'</article>'
 }).join('');
 show('sets4',head('세트 추적','shopBack')+'<p class="muted">추적할 세트를 고르세요. 상인의 희귀·전설 뽑기와 피의 제단에서 해당 세트 장비를 얻습니다. 같은 세트를 다시 누르면 무작위로 돌아갑니다.</p><div class="list4">'+rows+'</div>','wide4')
}
function action4(a){
 if(a==='inherit4'&&['bag','inheritConfirm4'].includes(modal))inherit4();
 else if(/^markRelic4[0-9]+$/.test(a)&&modal==='inherit4')inherit4(+a.slice(10));
 else if(/^payRelic4[0-9]+$/.test(a)&&modal==='inheritConfirm4')inherit4(+a.slice(9),true);
 else if(/^hold4[012]$/.test(a))pickControl4(+a.at(-1),false);
 else if(/^ban4[012]$/.test(a))pickControl4(+a.at(-1),true);
 else if(a==='catalog4')openCatalog4();
 else if(a.startsWith('folio4'))openCatalog4(+a.slice(6));
 else if(a.startsWith('vow4'))vow4(+a.slice(4));
 else if(a.startsWith('focus4'))focus4();
 else if(/^chooseSet[0-5]$/.test(a)&&modal==='sets4'){
  const j=+a.at(-1);S.focusSet=S.focusSet===j?null:j;save();focus4()
 }
 else if(a==='roads4')tree4();
 else if(a==='map4')details4();
 else if(/^learn4[012]$/.test(a))learn4(+a.at(-1),1);
 else if(/^refund4[012]$/.test(a))learn4(+a.at(-1),-1);
 else if(/^fix4[012]$/.test(a)&&selected&&modal==='bag'&&forgeView){
  const k=Object.keys(selected.stats)[+a.at(-1)+1];if(!k)return true;
  selected.keep=selected.keep===k?null:k;save();inventory()
 }
 else return false;
 return true
}
// 심장석은 서바이벌 캐릭터별로 두 도전이 공유한다.
function inherit4(index=-1,apply=false){
 const it=selected;
 if(!forgeView||it?.grade!==3||(!S.bag.includes(it)&&!S.gear.includes(it)))return;
 const title=i=>relics[i][0]||H.epic;
 const known=i=>bookState4.known['l'+i]&&relics[i]&&it.slot===i%4&&i!==relicId(it);
 const cost=3;
 if(index>=0){
  if(!known(index)||S.cinders4<cost)return;
  if(apply){
   S.cinders4-=cost;it.relic=index;it.name=title(index);
   if(typeof storyBump==='function')storyBump('craft',1);
   recalc();save();inventory();sound.play('legend');say('계승 완료 · '+it.name);return
  }
  show('inheritConfirm4',head('전설 계승','inherit4')+'<h3>'+it.name+' → '+title(index)+'</h3><p class="lit4">'+relics[index][1]+'</p><p>기존 고유 효과를 교체합니다. 다시 바꾸려면 심장석이 필요합니다.</p><div class="pair">'+button('inherit4','뒤로')+button('payRelic4'+index,'심장석 3개 사용','primary')+'</div>','middle');return
 }
 const items=relics.map(([,effect],i)=>{
  if(i%4!==it.slot)return '';
  let own=relicId(it)===i,seen=known(i);
  return '<article class="weave4 '+(own?'glint4':seen?'':'lost4')+'">'+icon(...equipImage({slot:i%4,relic:i,grade:3}))+'<div><h3>'+title(i)+'</h3><p>'+effect+'</p></div>'+(own?'<small>현재</small>':!seen?'<small>미발견</small>':button('markRelic4'+i,'계승').replace('<button',S.cinders4>=cost?'<button':'<button disabled'))+'</article>'
 }).join('');
 show('inherit4',head('전설 계승 · '+slots[it.slot],'bagBack')+'<div class="point4"><b>심장석 '+S.cinders4+' / '+cost+'개</b><span>돌파 수문장 +1　무한 심연 수문장 +2</span></div><p class="muted">발견한 같은 부위 전설의 이름과 고유 효과를 가져옵니다. 강화 단계, 세트, 모든 능력치와 잠금은 유지됩니다.</p><div class="list4 scroll4">'+items+'</div>','wide4')
}

'use strict';
// Additional catalogue. No writes, migrations or field assumptions for the deployed sanctuary.
const bookKey4='hangyeseon_roster_v4';
let bookState4=read(bookKey4)||{known:{},claimed:[],best:0},bookDirty4=false;
function learnEntry4(k){
 if(bookState4.known[k])return;
 bookState4.known[k]=true;bookDirty4=true;
 window.dispatchEvent(new CustomEvent('hangyeseon:discovered',{detail:{id:k}}))
}
function scanBook4(){
 if(!S)return;
 for(let it of [...S.gear,...S.bag,...(S.archive||[])])if(it){
  if(it.grade===3)learnEntry4('l'+relicId(it));
  if(it.setId!=null)learnEntry4('w'+it.setId+'-'+it.slot)
 }
 S.stars.forEach((v,i)=>{if(v)learnEntry4('r'+i)});
 S.eventWins?.forEach((v,i)=>{if(v)learnEntry4('e'+i)});
 for(let run of [S.trial,S.deep,R])if(run){
  run.spells.forEach((v,i)=>{if(v)learnEntry4('s'+i)});
  run.awake.forEach((v,i)=>{if(v)learnEntry4('x'+i)});
  run.passives.forEach((v,i)=>{if(v)learnEntry4('p'+i)});
  run.arts.forEach((v,i)=>{if(v)learnEntry4('a'+i)});
  if(run.endless&&run.t>bookState4.best){bookState4.best=run.t;bookDirty4=true}
 }
 if(bookDirty4){write(bookKey4,bookState4);bookDirty4=false}
}
const shelf4=['기술','축복','변형','전설','룬','마물','세트','돌발','서약'];
function registry4(){
 const lists=shelf4.map(()=>[]);
 function add(j,k,n,t,img){lists[j].push({id:k,name:n,text:t,img,found:!!bookState4.known[k]})}
 chants.forEach((t,i)=>{
  add(0,'s'+i,t[0],paths4[i]+' · '+t[3],spirit4(i));
  add(0,'x'+i,t[1],t[0]+' 4단계 + '+blessings[i][0]+' 또는 '+stoneName(t[2]),spirit4(i,true))
 });
 blessings.forEach(([n,t,ic],i)=>add(1,'p'+i,n,t,icon('runes',ic)));
 arts.forEach(([n,t,ic],i)=>add(2,'a'+i,n,(isDashArt(i)?'대시 · ':'궁극기 · ')+t,icon(i<4?'abyss':'invocations',ic)));
 relics.forEach(([n,t],i)=>add(3,'l'+i,n||'선민의 무기',slots[i%4]+' · '+t,icon(...equipImage({grade:3,relic:i,slot:i%4}))));
 sigils.forEach(([n,t,desc],i)=>add(4,'r'+i,n,t+' · '+desc,icon('runes',i)));
 zones.forEach((zone,z)=>{
  const row=(k)=>'<i class="icon" style="background-image:url('+art(z<3?'enemy':'fiends')+');background-size:400% 300%;background-position:'+k*100/3+'% '+(z%3)*50+'%"></i>';
  zone.foes.forEach((n,k)=>add(5,'f'+z+'-'+k,n,zone.name+' · '+jobNames[k],row(k)));
  extraFoes[z].forEach((n,k)=>add(5,'f'+z+'-'+(k+3),n,zone.name+' · '+enemyJobs[z*3+k],beastIcon4(z*3+k)));
  add(5,'h'+z,zone.elite,zone.name+' · 정예',row(3));
  add(5,'g'+z,zone.boss,zone.name+' · 수문장','<i class="icon" style="background-image:url('+art(z<3?'boss':'titans')+');background-size:300% 300%;background-position:0% '+(z%3)*50+'%"></i>')
 });
 add(5,'thief','황금 도깨비','추격전 · 도주',beastIcon4(18));
 weaves.forEach(([n,t,f,ic],j)=>slots.forEach((v,k)=>add(6,'w'+j+'-'+k,n+' · '+v,'둘 '+t+' / 넷 '+f,spirit4(ic))));
 disturbances.forEach(([n,t,d],i)=>add(7,'e'+i,n,t+' · '+d,icon('invocations',12+i)));
 return lists
}
function beastIcon4(i){return '<i class="icon" style="background-image:url('+art('newfoes')+');background-size:500% 400%;background-position:'+i%5*25+'% '+Math.floor(i/5)*100/3+'%"></i>'}
function recordMob4(e){
 if(e.shade||e.child)return;
 learnEntry4(e.runner?'thief':e.boss?'g'+S.zone:e.elite?'h'+S.zone:'f'+S.zone+'-'+(e.role4==null?e.kind:e.role4%3+3))
}
function vows4(){
 let n=prefix=>Object.keys(bookState4.known).filter(k=>k.startsWith(prefix)).length;
 return [['봄을 부르는 이','서로 다른 각성',n('x'),3,20],['열두 개의 밤','서로 다른 각성',n('x'),12,80],
 ['쇠를 모으는 자','전설 장비 발견',n('l'),12,32],['별의 수집가','룬 발견',n('r'),24,42],
 ['네 번의 위기','돌발 사건 성공 종류',n('e'),4,36],['사냥 일지','마물 처치 종류',n('f'),36,56],
 ['바다 끝의 종','수문장 격파 종류',n('g'),6,70],['쇠락하지 않는 불','무한 심연 생존 초',Math.floor(bookState4.best),600,100]]
}
function vow4(i){
 const v=vows4()[i];if(modal!=='catalog4'||!S||!v||v[2]<v[3]||bookState4.claimed.includes(i))return;
 S.ore+=v[4];bookState4.claimed.push(i);bookDirty4=true;save();sound.play('legend');openCatalog4(8)
}
function openCatalog4(tab=0){
 scanBook4();const lists=registry4(),all=lists.flat();
 const tabs=shelf4.map((n,j)=>button('folio4'+j,n,j===tab?'kept':'')).join('');
 let html=tab!==8?lists[tab].map(({found,name,text,img})=>'<article class="'+(found?'learned':'lost4')+'">'+img+'<div><h3>'+name+'</h3><p>'+text+'</p></div></article>').join(''):vows4().map(([n,t,val,max,reward],i)=>{
  const paid=bookState4.claimed.includes(i);
  return '<article><div><h3>'+n+'</h3><p>'+t+' '+Math.min(max,val)+' / '+max+'</p></div>'+(paid?'<small>수령 완료</small>':val>=max&&S?button('vow4'+i,'별철 +'+reward,'kept'):'<small>별철 '+reward+'</small>')+'</article>'
 }).join('');
 show('catalog4',head('밤의 도감',S?'pause':'close')+'<div class="point4"><b>발견 '+all.filter(t=>t.found).length+' / '+all.length+'</b><span>'+(tab===8?'전투 중 멈춤 메뉴에서 한 번씩 수령':'빛을 되찾은 그림이 발견한 항목입니다.')+'</span></div><nav class="book4">'+tabs+'</nav><div class="list4 scroll4">'+html+'</div>','wide4')
}
function publish4(){
 const api=Object.freeze({version:'4.7.0',catalog:registry4,openBook:openCatalog4,known:id=>!!bookState4.known[id]});
 window.HangyeseonV4=api;
 window.dispatchEvent(new CustomEvent('hangyeseon:catalog',{detail:api}));
 // Attach to the existing sanctuary only where an independent overlay is present.
 const wrappers='#metaPanel,#metaOverlay,.meta-panel,.meta-modal,[data-meta-panel],#metaRoot,#sanctuary,#meta,.meta-window,.sanctuary,[data-meta-overlay],.meta-overlay';
 const adapt=()=>{
  for(let el of [...document.querySelectorAll(wrappers+',#panel .window,[role=dialog],dialog')].reverse()){
   if(!el.offsetWidth||el.querySelector('.extension4')||el.closest('.wide4,.extensionWindow4')||el.querySelector('.wide4'))continue;
   if(!el.matches(wrappers)&&!/성소|영구 제단|업적 보상/.test(el.querySelector('header,h1,h2,h3')?.textContent||''))continue;
   if(el.matches('#meta,#metaRoot,#sanctuary')&&!el.querySelector('header,nav,h2,h3,.meta-tabs,.metaTabs,[data-meta-codex]'))continue;
   const dest=el.querySelector('[data-meta-codex],.meta-tabs,.metaTabs,nav')||el;
   const link=document.createElement('button');link.type='button';link.className='extension4';link.textContent='밤의 도감';
   link.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();externalBook4(el)});dest.appendChild(link)
  }
 };
 let busy=false;const ob=new MutationObserver(records=>{
  if(busy||!records.some(r=>r.type==='attributes'||[...r.addedNodes].some(n=>n.nodeType===1&&n.matches?.('div,section,nav,article,main,aside,dialog,header'))))return;
  if(mode==='play'&&!modal&&!document.querySelector(wrappers))return;
  busy=true;requestAnimationFrame(()=>{busy=false;adapt()})
 });
 ob.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','aria-hidden']});adapt()
}
function externalBook4(host){
 // Use a separate layer so the deployed overlay and its listeners stay mounted.
 const win=document.createElement('dialog');win.className='extensionWindow4';
 const renderPage=j=>{
  const list=registry4()[j];
  win.innerHTML='<div class="window wide4">'+head('밤의 도감','exit4')+'<nav class="book4">'+shelf4.slice(0,8).map((n,i)=>button('see4'+i,n,i===j?'kept':'')).join('')+'</nav><div class="list4 scroll4">'+list.map(v=>'<article class="'+(v.found?'learned':'lost4')+'">'+v.img+'<div><h3>'+v.name+'</h3><p>'+v.text+'</p></div></article>').join('')+'</div></div>'
 };
 win.addEventListener('close',()=>win.remove());
 win.addEventListener('click',e=>{e.stopPropagation();const a=e.target.closest('button')?.dataset.do;if(a==='exit4')win.close();else if(a?.startsWith('see4'))renderPage(+a.at(-1))});
 win.addEventListener('keydown',e=>e.stopPropagation());renderPage(0);document.body.appendChild(win);win.showModal()
}

boot();

