'use strict';
// 《한계선 · 심장이 내리는 밤》 v3.1.0 — 업적 · 도감 · 영구 제단
// 모든 선민과 모든 도전이 함께 쓰는 계정 단위 영구 기록. 캐릭터 저장(border.rain.survival.3.*)과 분리된
// 전용 키(hangyeseon_meta_v1)에 남기므로 캐릭터를 초기화해도 업적·칭호·도감·제단은 지워지지 않는다.
const META_KEY='hangyeseon_meta_v1', META_VER=1;

// ── 칭호 ────────────────────────────────────────────────
const META_TITLES={
 t_slayer500:{name:'백귀를 베는 검',desc:'오백의 백귀를 베어 세운 이름.'},
 t_slayer4000:{name:'불멸의 사냥꾼',desc:'사천의 목을 베고도 숨을 고른다.'},
 t_awake3:{name:'천륜의 주인',desc:'세 갈래 각성을 한 몸에 새겼다.'},
 t_awake6:{name:'육도의 주인',desc:'여섯 기술 모두 각성의 경지에 올렸다.'},
 t_zone3:{name:'경계선의 파수꾼',desc:'세 구역의 어둠을 걷어 냈다.'},
 t_zone6:{name:'새벽의 주인',desc:'여섯 구역을 모두 넘어 새벽을 불렀다.'},
 t_deep15:{name:'심연의 생존자',desc:'무한 심연에서 십오 분을 버텼다.'},
 t_guardian:{name:'문지기의 재앙',desc:'열다섯 수문장을 넘어뜨렸다.'},
 t_races:{name:'네 얼굴의 방랑자',desc:'네 선민 모두의 길을 걸었다.'},
 t_dark:{name:'불을 다스리는 자',desc:'정신력이 꺾인 어둠 속에서도 불을 지켰다.'},
 t_nightmare:{name:'악몽을 건넌 자',desc:'악몽의 문턱을 넘어섰다.'}
};

// ── 영구 제단 (Lv.0 → Lv.5) ────────────────────────────
const META_ALTAR=[
 {id:'hp',name:'강철 혈맥',sheet:'abyss',icon:14,brief:'최대 생명력 +5% / 단계',cost:[5,9,14,21,30],fmt:l=>'최대 생명력 +'+(5*l)+'%'},
 {id:'atk',name:'예리한 살의',sheet:'utility',icon:1,brief:'공격력 +5% / 단계',cost:[5,9,14,21,30],fmt:l=>'공격력 +'+(5*l)+'%'},
 {id:'spd',name:'질풍의 숨결',sheet:'utility',icon:2,brief:'이동·공격 속도 +3% / 단계',cost:[6,10,16,24,34],fmt:l=>'이동·공격 속도 +'+(3*l)+'%'},
 {id:'crit',name:'천명의 눈',sheet:'runes',icon:15,brief:'치명타 확률 +2%p / 단계',cost:[6,10,16,24,34],fmt:l=>'치명타 확률 +'+(2*l)+'%p'},
 {id:'magnet',name:'자석의 부적',sheet:'abyss',icon:13,brief:'경험치 구슬 획득 반경 +18 / 단계',cost:[4,7,11,16,23],fmt:l=>'구슬 획득 반경 +'+(18*l)},
 {id:'xp',name:'깨달음의 등불',sheet:'runes',icon:9,brief:'경험치 획득량 +6% / 단계',cost:[5,8,13,19,28],fmt:l=>'경험치 획득 +'+(6*l)+'%'},
 {id:'luck',name:'행운의 주사위',sheet:'abyss',icon:15,brief:'다시 뽑기 +1 (1·3·5단계) · 전설 가중치 +1.2%p / 단계',cost:[8,13,20,29,40],fmt:l=>'다시 뽑기 +'+((l>=1?1:0)+(l>=3?1:0)+(l>=5?1:0))+' · 전설 가중 +'+(1.2*l).toFixed(1)+'%p'},
 {id:'guard',name:'수호의 껍질',sheet:'runes',icon:13,brief:'받는 피해 −3% / 단계',cost:[6,10,16,24,34],fmt:l=>'받는 피해 −'+(3*l)+'%'},
 {id:'seed',name:'불씨의 계승',sheet:'abyss',icon:2,brief:'시작 부싯돌·물약 · 물약 회복량 증가',cost:[6,10,15,22,32],fmt:l=>'시작 부싯돌 +'+Math.ceil(l/2)+' · 시작 물약 +'+Math.floor(l/2)+' · 물약 회복 +'+(2*l)+'%p'}
];

// ── 업적 24종 (다단계 업적은 stages/rewards 배열) ───────
const META_ACH=[
 // 처치
 {id:'kill100',cat:'처치',glyph:'刃',name:'첫 수확',desc:'누적 100 처치',stat:'kills',stages:[100],rewards:[{shards:3}]},
 {id:'kill500',cat:'처치',glyph:'刃',name:'백귀를 베는 검',desc:'누적 500 처치',stat:'kills',stages:[500],rewards:[{shards:6,title:'t_slayer500'}]},
 {id:'kill1500',cat:'처치',glyph:'刃',name:'밤을 가르는 칼날',desc:'누적 1500 처치',stat:'kills',stages:[1500],rewards:[{shards:9}]},
 {id:'kill4000',cat:'처치',glyph:'刃',name:'천의 심장을 멈춘 손',desc:'누적 4000 처치',stat:'kills',stages:[4000],rewards:[{shards:14,title:'t_slayer4000'}]},
 // 각성
 {id:'awake1',cat:'각성',glyph:'覺',name:'눈을 뜬 기술',desc:'자동 기술 각성 1회',stat:'awakeMax',stages:[1],rewards:[{shards:3}]},
 {id:'awake3',cat:'각성',glyph:'覺',name:'세 갈래 불꽃',desc:'한 도전에서 각성 3개 동시',stat:'awakeMax',stages:[3],rewards:[{shards:8,title:'t_awake3'}]},
 {id:'awake6',cat:'각성',glyph:'覺',name:'육도의 끝',desc:'한 도전에서 6종 모두 각성',stat:'awakeMax',stages:[6],rewards:[{shards:15,title:'t_awake6'}]},
 // 생존 · 탐험
 {id:'guard1',cat:'생존 · 탐험',glyph:'燭',name:'첫 문지기',desc:'수문장 첫 격파 · 5분 돌파',stat:'guards',stages:[1],rewards:[{shards:4}]},
 {id:'zone3',cat:'생존 · 탐험',glyph:'燭',name:'경계의 너머',desc:'구역 3개 돌파',stat:'zones',stages:[3],rewards:[{shards:6,title:'t_zone3'}]},
 {id:'zone6',cat:'생존 · 탐험',glyph:'燭',name:'새벽을 부르는 자',desc:'6구역 전구역 돌파',stat:'zones',stages:[6],rewards:[{shards:12,title:'t_zone6'}]},
 {id:'deep',cat:'생존 · 탐험',glyph:'燭',name:'심연의 생존자',desc:'무한 심연 7분 · 10분 · 15분',stat:'deep',stages:[420,600,900],rewards:[{shards:4},{shards:6},{shards:10,title:'t_deep15'}]},
 {id:'dark',cat:'생존 · 탐험',glyph:'燭',name:'불을 다스리는 자',desc:'정신력 35 미만인 어둠 속에서 30초 생존',stat:'darkMax',stages:[30],rewards:[{shards:6,title:'t_dark'}]},
 {id:'races',cat:'생존 · 탐험',glyph:'燭',name:'네 얼굴',desc:'4종족 모두 플레이',stat:'races',stages:[4],rewards:[{shards:5,title:'t_races'}]},
 {id:'trial5',cat:'생존 · 탐험',glyph:'燭',name:'다섯 번의 새벽',desc:'심연 서바이벌 5회 돌파',stat:'trialWins',stages:[5],rewards:[{shards:8}]},
 {id:'nightmare',cat:'생존 · 탐험',glyph:'燭',name:'악몽의 문턱',desc:'악몽 이상 난이도 돌파',stat:'nightmare',stages:[1],rewards:[{shards:10,title:'t_nightmare'}]},
 // 전투 · 빌드
 {id:'level',cat:'전투 · 빌드',glyph:'戰',name:'성장의 기록',desc:'한 도전에서 전투 레벨 10 · 20 · 30',stat:'levelMax',stages:[10,20,30],rewards:[{shards:2},{shards:4},{shards:6}]},
 {id:'hoard',cat:'전투 · 빌드',glyph:'戰',name:'보물 사냥꾼',desc:'보물 정예 5 · 20 처치',stat:'hoards',stages:[5,20],rewards:[{shards:4},{shards:8}]},
 {id:'guardian',cat:'전투 · 빌드',glyph:'戰',name:'문지기의 재앙',desc:'수문장 누적 6 · 15 처치',stat:'guards',stages:[6,15],rewards:[{shards:6},{shards:10,title:'t_guardian'}]},
 {id:'elite100',cat:'전투 · 빌드',glyph:'戰',name:'정예 사냥꾼',desc:'정예 100 처치',stat:'elites',stages:[100],rewards:[{shards:4}]},
 {id:'elite300',cat:'전투 · 빌드',glyph:'戰',name:'변이의 지배자',desc:'정예 300 처치',stat:'elites',stages:[300],rewards:[{shards:10}]},
 // 수집
 {id:'legend1',cat:'수집',glyph:'寶',name:'전설의 시작',desc:'전설 장비 1종 수집',stat:'legends',stages:[1],rewards:[{shards:3}]},
 {id:'legend5',cat:'수집',glyph:'寶',name:'전설 수집가',desc:'전설 장비 5종 수집',stat:'legends',stages:[5],rewards:[{shards:6}]},
 {id:'legend12',cat:'수집',glyph:'寶',name:'유물의 군주',desc:'전설 장비 12종 수집',stat:'legends',stages:[12],rewards:[{shards:12}]},
 {id:'rune',cat:'수집',glyph:'寶',name:'룬의 탐구자',desc:'룬 8 · 16개 해금',stat:'runes',stages:[8,16],rewards:[{shards:5},{shards:10}]}
];

// ── 상태 ───────────────────────────────────────────────
function metaDefault(){
 return {v:META_VER,ach:{},claim:{},titles:[],title:'',codex:{},
  altar:{hp:0,atk:0,spd:0,crit:0,magnet:0,xp:0,luck:0,guard:0,seed:0},
  bank:0,starter:0,starterBonus:0,races:0,best:{awake:0,level:0,dark:0},life:{hoards:0}};
}
function metaLoad(){
 const d=metaDefault(),raw=read(META_KEY);
 if(raw&&typeof raw==='object'){
  if(raw.ach&&typeof raw.ach==='object')d.ach=raw.ach;
  if(raw.claim&&typeof raw.claim==='object')d.claim=raw.claim;
  if(Array.isArray(raw.titles))d.titles=raw.titles.filter(t=>META_TITLES[t]);
  if(META_TITLES[raw.title]&&d.titles.includes(raw.title))d.title=raw.title;
  if(raw.codex&&typeof raw.codex==='object')d.codex=raw.codex;
  if(raw.altar&&typeof raw.altar==='object')for(const k in d.altar)d.altar[k]=clamp(Math.floor(Number(raw.altar[k])||0),0,5);
  d.bank=Math.max(0,Math.floor(Number(raw.bank)||0));
  d.starter=raw.starter?1:0;d.starterBonus=Math.max(0,Math.floor(Number(raw.starterBonus)||0));
  d.races=Number(raw.races)||0;
  if(raw.best&&typeof raw.best==='object')Object.assign(d.best,raw.best);
  if(raw.life&&typeof raw.life==='object')Object.assign(d.life,raw.life);
 }
 return d;
}
function metaSave(){if(typeof M!=='undefined'&&M)write(META_KEY,M)}
let M=metaLoad();
let metaDirty=false, metaNextAt=0, metaFrom='', metaTab='ach', metaCodexFilter='all';

// 기존 기록(원정·서바이벌 어느 쪽이든)을 읽어 종족별 플레이 여부와 첫 베테랑 보상을 계산한다.
function metaSlotRead(i){
 return read('border.rain.survival.3.'+i)||read('border.rain.hero.1.'+i);
}
function metaScanRaces(){
 let mask=0;
 for(let i=0;i<4;i++){
  const s=metaSlotRead(i);
  if(s&&((s.kills||0)>0||(s.lv||1)>1||(s.seconds||0)>0||s.trial||s.deep||(s.wins||s.oldWins||0)>0))mask|=1<<i;
 }
 M.races=mask;return mask;
}
function metaRaceCount(){let n=0;for(let i=0;i<4;i++)if(M.races&(1<<i))n++;return n}
function metaVeteranBonus(){
 let kills=0,bosses=0,zones=0,wins=0,runes=0;
 for(let i=0;i<4;i++){
  const s=metaSlotRead(i);if(!s)continue;
  kills+=s.kills||0;bosses+=s.bosses||0;
  zones+=Math.max(0,(s.cycle||0)*6+(s.zone||0)+(s.done?1:0));
  wins+=(s.wins||0)+(s.totalRuns||0)+(s.oldWins||0);
  runes+=(s.stars||[]).filter(Boolean).length;
 }
 return Math.min(120,Math.round(kills*.015+bosses*5+zones*6+wins*8+runes*1));
}
(function metaFirstBoot(){
 if(M.starter)return;
 M.starter=1;
 const b=metaVeteranBonus();
 if(b>0){M.starterBonus=b;M.bank=(M.bank||0)+b}
 metaSave();
})();

// ── 별철 은행: 수령한 보상은 은행에 쌓이고, 캐릭터가 있으면 즉시 S.ore로 옮긴다 ──
function metaFlush(){
 if(!M||!M.bank)return 0;
 if(typeof S==='undefined'||!S)return 0;
 const n=M.bank;M.bank=0;S.ore=(S.ore||0)+n;metaSave();return n;
}
// save() 안에서 호출된다(world.js). 코드 발견·업적 판정·은행 정산을 한 번에 처리.
function metaSyncOnSave(){
 if(!M)return;
 metaObserve();
 metaFlush();
 if(metaDirty){metaDirty=false;metaSave()}
 metaCheck();
}

// ── 도감 기록 ───────────────────────────────────────────
function metaDiscover(key){
 if(!key||M.codex[key])return false;
 M.codex[key]=1;metaDirty=true;return true;
}
function metaObserve(){
 if(typeof S==='undefined'||!S)return;
 if(typeof R!=='undefined'&&R){
  for(let i=0;i<6;i++){
   if(R.spells&&R.spells[i]>0)metaDiscover('s'+i);
   if(R.awake&&R.awake[i])metaDiscover('a'+i);
   if(R.passives&&R.passives[i]>0)metaDiscover('p'+i);
  }
  for(let i=0;i<4;i++)if(R.arts&&R.arts[i])metaDiscover('r'+i);
 }
 if(S.stars)S.stars.forEach((v,i)=>{if(v>0)metaDiscover('u'+i)});
 if(S.gear)for(const it of S.gear)if(it&&it.grade===3)metaDiscover('l'+relicId(it));
 if(S.bag)for(const it of S.bag)if(it&&it.grade===3)metaDiscover('l'+relicId(it));
 if(typeof S.zone==='number'&&typeof zones!=='undefined'&&zones[S.zone])metaDiscover('z'+S.zone);
 if(typeof S.zone==='number'){
  const won=(typeof R!=='undefined'&&R&&R.status==='won')||S.trial?.status==='won'||S.deep?.status==='won';
  if(won||S.done||S.step===4)metaDiscover('b'+S.zone);
 }
 if((S.cycle||0)>0)for(let i=0;i<6;i++){metaDiscover('z'+i);metaDiscover('b'+i)}
}
function metaRune(i){if(metaDiscover('u'+i)){metaDirty=true}}
function metaLegend(it){if(it&&it.grade===3&&metaDiscover('l'+relicId(it)))metaDirty=true}
function metaBoss(z){
 const d=metaDiscover('z'+z)|metaDiscover('b'+z);
 if(d){metaDirty=true;metaSave()}
}
function metaHoard(){M.life.hoards=(M.life.hoards||0)+1;metaDirty=true}
function metaCodexStats(){
 let casts=0,awake=0,passives=0,arts=0,legends=0,runes=0,zonesN=0;
 for(let i=0;i<6;i++){
  if(M.codex['s'+i])casts++;if(M.codex['a'+i])awake++;
  if(M.codex['p'+i])passives++;if(M.codex['z'+i])zonesN++;
 }
 for(let i=0;i<4;i++)if(M.codex['r'+i])arts++;
 for(let i=0;i<16;i++){if(M.codex['l'+i])legends++;if(M.codex['u'+i])runes++}
 return {casts,awake,passives,arts,legends,runes,zones:zonesN,
  found:casts+awake+passives+arts+legends+runes+zonesN,total:60};
}
function metaLegendsFound(){let n=0;for(let i=0;i<16;i++)if(M.codex['l'+i])n++;return n}

// ── 제단 효과 (다른 스크립트가 직접 호출) ────────────────
function metaApply(a){
 if(!M||!a)return a;
 const al=M.altar;
 if(al.hp)a.hp=Math.round(a.hp*(1+.05*al.hp));
 if(al.atk)a.atk=Math.round(a.atk*(1+.05*al.atk));
 if(al.spd){a.speed=(a.speed||0)+3*al.spd;a.haste=(a.haste||0)+3*al.spd}
 if(al.crit)a.crit=(a.crit||0)+2*al.crit;
 return a;
}
function metaMagnet(){return 18*((M&&M.altar.magnet)||0)}
function metaXpBonus(){return 6*((M&&M.altar.xp)||0)}        // %
function metaReroll(){const l=(M&&M.altar.luck)||0;return (l>=1?1:0)+(l>=3?1:0)+(l>=5?1:0)}
function metaLuck(){return .012*((M&&M.altar.luck)||0)}       // item() 등급 가중치
function metaGuard(){return .03*((M&&M.altar.guard)||0)}      // 받는 피해 0~15% 감소
function metaSeedFlint(){return Math.ceil(((M&&M.altar.seed)||0)/2)}
function metaSeedPotions(){return Math.floor(((M&&M.altar.seed)||0)/2)}
function metaPotionBonus(){return .02*((M&&M.altar.seed)||0)} // 물약 회복 +0~10%p

// ── 업적 판정 ───────────────────────────────────────────
function metaZonesCleared(s){return Math.max(0,(s.cycle||0)*6+(s.zone||0)+(s.done?1:0))}
function metaProgress(){
 const s=(typeof S!=='undefined'&&S)||{}, r=(typeof R!=='undefined'&&R)||null, b=M.best||{};
 return {
  kills:s.kills||0,
  awakeMax:Math.max(b.awake||0,r&&r.awake?r.awake.filter(Boolean).length:0),
  guards:s.bosses||0,
  zones:metaZonesCleared(s),
  deep:Math.max(s.longest||0,r&&r.endless?r.t:0),
  darkMax:Math.max(b.dark||0,r?(r.darkT||0):0),
  races:metaRaceCount(),
  trialWins:s.trialWins||0,
  nightmare:(s.cycle||0)>=1?1:0,
  levelMax:Math.max(b.level||0,r?r.level:0),
  hoards:(M.life&&M.life.hoards)||0,
  elites:s.elites||0,
  legends:metaLegendsFound(),
  runes:(s.stars||[]).filter(Boolean).length
 };
}
function metaCheck(){
 if(typeof M==='undefined'||!M||typeof S==='undefined'||!S)return;
 metaObserve();
 const b=M.best||(M.best={awake:0,level:0,dark:0});
 if(typeof R!=='undefined'&&R){
  const aw=R.awake?R.awake.filter(Boolean).length:0;
  if(aw>b.awake)b.awake=aw;
  if((R.level||0)>b.level)b.level=R.level||0;
  if((R.darkT||0)>b.dark)b.dark=R.darkT||0;
 }
 const prog=metaProgress();
 const fresh=[];
 for(const a of META_ACH){
  const v=prog[a.stat]||0;
  let st=0;while(st<a.stages.length&&v>=a.stages[st])st++;
  const had=M.ach[a.id]||0;
  if(st>had){M.ach[a.id]=st;for(let k=had;k<st;k++)fresh.push([a,k])}
 }
 if(fresh.length){
  metaDirty=false;metaSave();
  for(const [a,k] of fresh)metaToastAch(a,k);
 }
 metaRefreshBadge();
}
// 도전 중 시간이 흐르며 판정해야 하는 업적(무한 심연 시간·어둠 생존)
function metaTickTrial(dt){
 if(!M||!R)return;
 if(typeof G!=='undefined'&&G&&G.haunt)R.darkT=(R.darkT||0)+dt;
 if(G.t>=metaNextAt||G.t<metaNextAt-1){metaNextAt=G.t+.5;metaCheck()}
}

// ── 토스트 ──────────────────────────────────────────────
let metaToastQ=[],metaToastBusy=false;
function metaToastNode(){
 let n=document.getElementById('metaToast');
 if(!n){n=document.createElement('div');n.id='metaToast';n.setAttribute('role','status');document.body.appendChild(n)}
 return n;
}
function metaToastText(html){
 metaToastQ.push(html);
 if(!metaToastBusy)metaPumpToast();
}
function metaPumpToast(){
 const n=metaToastNode();
 if(!metaToastQ.length){metaToastBusy=false;return}
 metaToastBusy=true;
 // 카드 선택·특성 선택·성소 창을 가리지 않도록 패널이 열려 있는 동안은 미룬다.
 if(typeof modal!=='undefined'&&modal){setTimeout(metaPumpToast,700);return}
 // v4.6.1 — 상단 안전 띠의 한 칸. 다른 알림이 떠 있는 동안은 비켜 기다린다.
 if(typeof railBusy==='function'&&railBusy('meta')){setTimeout(metaPumpToast,280);return}
 let html=metaToastQ.shift();
 if(metaToastQ.length>2){html+=' 외 '+(metaToastQ.length)+'개';metaToastQ.length=0}
 if(typeof railClaim==='function')railClaim('meta',1900+200);
 n.innerHTML=html;n.classList.add('show');
 if(typeof sound!=='undefined'&&sound&&sound.play)sound.play('rune');
 setTimeout(()=>{n.classList.remove('show');setTimeout(metaPumpToast,220)},1900);
}
function metaToastAch(a,k){
 metaToastText('<b>업적 달성</b>'+a.name+(a.stages.length>1?' <em>'+(k+1)+'/'+a.stages.length+'</em>':''));
}

// ── 보상 수령 · 제단 헌신 ───────────────────────────────
function metaUnclaimed(){
 let n=0;for(const a of META_ACH)n+=Math.max(0,(M.ach[a.id]||0)-(M.claim[a.id]||0));return n;
}
function metaAffordable(){
 if(typeof S==='undefined'||!S)return false;
 const ore=S.ore||0;
 for(const a of META_ALTAR){const lv=M.altar[a.id]||0;if(lv<5&&ore>=a.cost[lv])return true}
 return false;
}
function metaHasNotice(){return metaUnclaimed()>0||metaAffordable()}
function metaGrant(a,from,to,out){
 for(let k=from;k<to;k++){
  const rw=a.rewards[k]||{};out.shards+=rw.shards||0;
  if(rw.title&&!M.titles.includes(rw.title)){
   M.titles.push(rw.title);out.titles.push(rw.title);
   if(!M.title)M.title=rw.title;
  }
 }
}
function metaAfterClaim(out){
 M.bank=(M.bank||0)+(out.shards||0);
 metaSave();metaFlush();
 if(typeof save==='function'&&typeof S!=='undefined'&&S&&typeof P!=='undefined'&&P)save();
 if(out.titles.length){
  metaToastText('<b>보상 수령</b>별철 +'+out.shards+' · 칭호 '+out.titles.map(t=>'『'+META_TITLES[t].name+'』').join(' '));
 }else if(out.shards){
  metaToastText('<b>보상 수령</b>별철 +'+out.shards);
 }
}
function metaClaim(id){
 const a=META_ACH.find(x=>x.id===id);if(!a)return false;
 const un=M.ach[id]||0,cl=M.claim[id]||0;
 if(cl>=un)return false;
 const out={shards:0,titles:[]};
 metaGrant(a,cl,un,out);
 M.claim[id]=un;
 if(typeof sound!=='undefined'&&sound&&sound.play)sound.play('legend');
 metaAfterClaim(out);
 return true;
}
function metaClaimAll(){
 const out={shards:0,titles:[]};let any=false;
 for(const a of META_ACH){
  const un=M.ach[a.id]||0,cl=M.claim[a.id]||0;
  if(cl>=un)continue;
  any=true;metaGrant(a,cl,un,out);M.claim[a.id]=un;
 }
 if(!any)return false;
 if(typeof sound!=='undefined'&&sound&&sound.play)sound.play('legend');
 metaAfterClaim(out);
 return true;
}
function metaBuy(id){
 if(typeof mode==='undefined'||mode!=='play'||typeof S==='undefined'||!S)return;
 const a=META_ALTAR.find(x=>x.id===id);if(!a)return;
 const lv=M.altar[id]||0;
 if(lv>=5)return say('이미 최고 단계입니다.');
 const cost=a.cost[lv];
 if((S.ore||0)<cost)return say('별철이 '+(cost-(S.ore||0))+'개 부족합니다.');
 S.ore-=cost;M.altar[id]=lv+1;metaSave();
 if(typeof recalc==='function'&&typeof A!=='undefined'&&A&&typeof P!=='undefined'&&P)recalc();
 if(typeof save==='function')save();
 if(typeof sound!=='undefined'&&sound&&sound.play)sound.play('forge');
 say(a.name+'  '+(lv+1)+'단계  ·  '+a.fmt(lv+1));
 metaRefreshBadge();
}
function metaWear(tid){
 if(!tid||M.title===tid)M.title='';
 else if(M.titles.includes(tid))M.title=tid;
 else return;
 metaSave();
 if(typeof sound!=='undefined'&&sound&&sound.play)sound.play('ui');
}

// ── HUD · 메뉴에 붙는 짧은 문구 ─────────────────────────
function metaTitleName(id){const t=META_TITLES[id||M.title];return t&&M.titles.includes(id||M.title)?t.name:''}
function metaHudTag(){const n=metaTitleName();return n?'『'+n+'』　':''}
function metaTitleLine(){const n=metaTitleName();return n?'　·　칭호 『'+n+'』':''}
function metaSanctumLabel(){
 const n=metaUnclaimed();
 if(n>0)return '성소 · 보상 대기 '+n;
 if(metaAffordable())return '성소 · 강화 가능';
 return '성소 · 업적과 제단';
}
function metaRefreshBadge(){
 const on=metaHasNotice();
 const list=document.querySelectorAll('.sanctumKey');
 for(const b of list)if(b.classList.contains('fresh')!==on)b.classList.toggle('fresh',on);
}

// ── 성소 화면 ───────────────────────────────────────────
function openSanctum(tab){
 if(mode!=='play'||typeof S==='undefined'||!S)return;
 if(tab&&['ach','codex','altar'].includes(tab))metaTab=tab;
 if(modal!=='meta')metaFrom=modal||'';
 metaScanRaces();metaObserve();metaFlush();metaCheck();
 renderSanctum();
}
function metaEscape(){
 const from=metaFrom;metaFrom='';
 if(from==='pause'){if(typeof pause==='function')pause()}
 else hide();
}
function metaAction(a){
 if(a==='sanctum'){openSanctum();return true}
 if(/^metaTab[0-2]$/.test(a)){metaTab=['ach','codex','altar'][+a.at(-1)];if(typeof sound!=='undefined'&&sound&&sound.play)sound.play('ui');renderSanctum();return true}
 if(a==='metaClaimAll'){if(metaClaimAll())renderSanctum();else say('수령할 보상이 없습니다.');return true}
 if(a.startsWith('metaClaim:')){metaClaim(a.slice(10));renderSanctum();return true}
 if(a.startsWith('metaBuy:')){metaBuy(a.slice(8));renderSanctum();return true}
 if(a.startsWith('metaWear:')){metaWear(a.slice(9));renderSanctum();return true}
 if(a==='metaClose'){metaEscape();return true}
 if(/^metaCf[012]$/.test(a)){metaCodexFilter=['all','found','locked'][+a.at(-1)];if(typeof sound!=='undefined'&&sound&&sound.play)sound.play('ui');renderSanctum();return true}
 return false;
}
const META_STAT_FMT={
 deep:v=>timeText(Math.floor(v)),
 darkMax:v=>Math.floor(v)+'초'
};
function metaFmtStat(stat,v){
 return META_STAT_FMT[stat]?META_STAT_FMT[stat](v):String(Math.floor(v));
}
function renderSanctum(){
 if(mode!=='play'||typeof S==='undefined'||!S)return;
 const un=metaUnclaimed(),aff=metaAffordable();
 const tabs='<div class="tabs metaTabs">'+
  button('metaTab0','업적'+(un?'<b>'+un+'</b>':''),metaTab==='ach'?'on'+(un?' notif':''):(un?'notif':''))+
  button('metaTab1','도감',metaTab==='codex'?'on':'')+
  button('metaTab2','영구 제단',metaTab==='altar'?'on'+(aff?' notif':''):(aff?'notif':''))+'</div>';
 const body=metaTab==='codex'?metaCodexHtml():metaTab==='altar'?metaAltarHtml():metaAchHtml();
 const closeAct=metaFrom==='pause'?'pause':'close';
 const html='<header><h2>성소</h2><div class="metaOre">'+icon('utility',7)+'<span>별철 '+((S.ore||0))+'</span></div>'+closeButton(closeAct)+'</header>'+
  tabs+'<div class="metaBody">'+body+'</div><footer class="metaFoot"><small>'+(small?'전투가 멈춰 있는 동안에만 열립니다.':'K 키 또는 일시정지 메뉴에서도 열 수 있습니다.')+'</small></footer>';
 show('meta',html,'metaWindow');
 const tn=document.getElementById('metaToast');if(tn&&tn.classList.contains('show'))tn.classList.remove('show');
 metaRefreshBadge();
}
function metaAchHtml(){
 const prog=metaProgress(),un=metaUnclaimed();
 let h='<div class="metaSub"><span>달성 <b>'+META_ACH.filter(a=>(M.ach[a.id]||0)>0).length+'</b> / '+META_ACH.length+'　·　수령 대기 <b>'+un+'</b></span>'+
  (un?'<button type="button" class="claimAll" data-do="metaClaimAll">모두 수령</button>':'')+'</div>';
 // 칭호
 h+='<div class="titleStrip"><small>칭호</small><div class="titleChips">';
 if(!M.titles.length)h+='<em>업적을 달성하면 칭호를 얻습니다.</em>';
 else for(const id of M.titles){
  const t=META_TITLES[id];
  h+='<button type="button" class="titleChip'+(M.title===id?' on':'')+'" data-do="metaWear:'+id+'" title="'+t.desc+'">『'+t.name+'』</button>';
 }
 h+='</div></div>';
 let lastCat='';
 for(const a of META_ACH){
  if(a.cat!==lastCat){lastCat=a.cat;h+='<h3 class="achGroup">'+a.cat+'</h3>'}
  const v=prog[a.stat]||0,got=M.ach[a.id]||0,cl=M.claim[a.id]||0,n=a.stages.length;
  const can=got>cl;
  const done=got>=n;
  const target=done?a.stages[n-1]:a.stages[got];
  const prev=got>0?a.stages[got-1]:0;
  const ratio=done?1:clamp((v-prev)/(target-prev),0,1);
  const cls=can?'can':done?'done':'locked';
  let side='';
  if(can){
   let sh=0,tt=0;
   for(let k=cl;k<got;k++){sh+=a.rewards[k].shards||0;if(a.rewards[k].title)tt++}
   side='<span class="achReward">'+icon('utility',7)+'+'+sh+(tt?' · 칭호':'')+'</span>'+button('metaClaim:'+a.id,'수령','claimBtn');
  }else if(done){
   side='<span class="achClaimed">✓ 완료</span>';
  }else{
   const r0=a.rewards[got]||{};
   side='<span class="achReward">'+icon('utility',7)+'+'+(r0.shards||0)+(r0.title?' · 칭호':'')+'</span>';
  }
  let pips='';
  if(n>1){pips='<span class="achPips">';for(let k=0;k<n;k++)pips+='<i class="'+(k<got?'on':'')+'"></i>';pips+='</span>'}
  const progress=done?'<span>모두 달성</span><span>'+a.desc+'</span>':'<span>'+metaFmtStat(a.stat,v)+' / '+metaFmtStat(a.stat,target)+'</span><span>'+(got&&n>1?('다음 '+metaFmtStat(a.stat,target)):a.desc)+'</span>';
  h+='<div class="achRow '+cls+'"><span class="achSeal">'+a.glyph+'</span><div class="achInfo"><b>'+a.name+pips+'</b>'+
   '<div class="achBar"><i style="width:'+Math.round(ratio*100)+'%"></i></div><div class="achProg">'+progress+'</div></div><div class="achSide">'+side+'</div></div>';
 }
 return h;
}
function metaCodexGroup(title,count,full,slots){
 if(!full.length&&!slots)return '';
 return '<h3 class="cxGroup">'+title+' <small>'+count+'</small></h3>'+
  (full.length?'<div class="cxGrid">'+full.join('')+'</div>':'')+
  (slots?'<div class="cxSlots">'+'<i>？？？</i>'.repeat(slots)+'</div>':'');
}
function metaCodexHtml(){
 const cs=metaCodexStats(),pct=Math.round(cs.found/cs.total*100),f=metaCodexFilter;
 const want=found=>f==='all'||(f==='found'?found:!found);
 let h='<div class="cxTop">'+
  '<div class="cxSummary"><b>수집률 '+pct+'%</b><div class="achBar"><i style="width:'+pct+'%"></i></div><span>'+cs.found+' / '+cs.total+'</span></div>'+
  '<div class="cxFilters">'+['전체','발견','미발견'].map((n,j)=>{
   const k=['all','found','locked'][j],c=j===0?cs.total:j===1?cs.found:cs.total-cs.found;
   return '<button type="button" data-do="metaCf'+j+'" class="'+(f===k?'on':'')+'">'+n+' <b>'+c+'</b></button>'}).join('')+'</div></div>';
 // 자동 기술 & 각성
 let full=[],slots=0;
 for(let i=0;i<6;i++){
  const base=!!M.codex['s'+i],aw=!!M.codex['a'+i],found=base||aw;
  if(!want(found))continue;
  if(!found){slots++;continue}
  const cls=aw?'evo':'owned';
  full.push('<div class="cxCard '+cls+'">'+icon('abyss',i+(aw?6:0))+'<div><b>'+(aw?chants[i][1]:chants[i][0])+'</b><small>'+(aw?'각성 · '+chants[i][0]:chants[i][0]+' 습득')+'</small></div></div>');
 }
 h+=metaCodexGroup('자동 기술 · 각성',(cs.casts+cs.awake)+' / 12',full,slots);
 // 지속 효과 & 연계
 full=[];slots=0;
 for(let i=0;i<6;i++){
  const on=!!M.codex['p'+i];if(!want(on))continue;
  if(on)full.push('<div class="cxCard owned">'+icon('runes',blessings[i][2])+'<div><b>'+blessings[i][0]+'</b><small>지속 효과</small></div></div>');
  else slots++;
 }
 for(let i=0;i<4;i++){
  const on=!!M.codex['r'+i];if(!want(on))continue;
  if(on)full.push('<div class="cxCard owned">'+icon('abyss',arts[i][2])+'<div><b>'+arts[i][0]+'</b><small>연계 기술</small></div></div>');
  else slots++;
 }
 h+=metaCodexGroup('지속 효과 · 연계',(cs.passives+cs.arts)+' / 10',full,slots);
 // 전설 장비
 full=[];slots=0;
 for(let i=0;i<16;i++){
  const on=!!M.codex['l'+i];if(!want(on))continue;
  if(on)full.push('<div class="cxCard legend">'+icon('legendary',i)+'<div><b>'+(relics[i][0]||'종족의 유물')+'</b><small>전설 · '+slots_name(i)+'</small></div></div>');
  else slots++;
 }
 h+=metaCodexGroup('전설 장비',cs.legends+' / 16',full,slots);
 // 룬
 full=[];slots=0;
 for(let i=0;i<16;i++){
  const on=!!M.codex['u'+i];if(!want(on))continue;
  if(on)full.push('<div class="cxCard owned">'+icon('runes',i)+'<div><b>'+sigils[i][0]+'</b><small>'+sigils[i][1]+'</small></div></div>');
  else slots++;
 }
 h+=metaCodexGroup('기술 룬',cs.runes+' / 16',full,slots);
 // 구역 & 수문장
 const kn=['一','二','三','四','五','六'];
 full=[];slots=0;
 for(let i=0;i<6;i++){
  const z=zones[i],seen=!!M.codex['z'+i],slain=!!M.codex['b'+i],found=seen||slain;
  if(!want(found))continue;
  if(!found){slots++;continue}
  full.push('<div class="cxCard cxZone '+(slain?'slain':'owned')+'"><span class="cxZoneNum" style="border-color:'+z.hue+';color:'+z.hue+'">'+kn[i]+'</span><div><b>'+z.name+'</b><small>'+(slain?z.boss+' 격파':z.land+' · 수문장 미격파')+'</small></div></div>');
 }
 h+=metaCodexGroup('구역 · 수문장',cs.zones+' / 6',full,slots);
 if(!h)h='';
 return h;
}
function slots_name(i){return ['무기','방어구','반지','목걸이'][i%4]}
// 영구 제단 한 줄 요약: [지금, 다음 단계에서 늘어나는 값]
const META_ALTAR_LINE={
 hp:l=>['최대 생명력 +'+(5*l)+'%','+'+(5*(l+1))+'%'],
 atk:l=>['공격력 +'+(5*l)+'%','+'+(5*(l+1))+'%'],
 spd:l=>['이동·공격 속도 +'+(3*l)+'%','+'+(3*(l+1))+'%'],
 crit:l=>['치명타 확률 +'+(2*l)+'%p','+'+(2*(l+1))+'%p'],
 magnet:l=>['구슬 획득 반경 +'+(18*l),'+'+(18*(l+1))],
 xp:l=>['경험치 획득 +'+(6*l)+'%','+'+(6*(l+1))+'%'],
 luck:l=>{
  const rr=x=>(x>=1?1:0)+(x>=3?1:0)+(x>=5?1:0),p=x=>'+'+String(+(1.2*x).toFixed(1))+'%p';
  const now='전설 가중 '+p(l)+(rr(l)?' · 다시 뽑기 +'+rr(l):'');
  const next='전설 가중 '+p(l+1)+(rr(l+1)>rr(l)?' · 다시 뽑기 +1':'');
  return [now,next]
 },
 guard:l=>['받는 피해 −'+(3*l)+'%','−'+(3*(l+1))+'%'],
 seed:l=>{
  const now='부싯돌 +'+Math.ceil(l/2)+' · 물약 +'+Math.floor(l/2)+' · 회복 +'+(2*l)+'%p';
  const next=[];if(Math.ceil((l+1)/2)>Math.ceil(l/2))next.push('부싯돌 +1');if(Math.floor((l+1)/2)>Math.floor(l/2))next.push('물약 +1');next.push('회복 +2%p');
  return [now,next.join(' · ')]
 }
};
function metaAltarHtml(){
 const ore=S.ore||0;
 let h='<p class="altarIntro">별철을 바쳐 선민의 핏줄에 영원한 축복을 새깁니다. 제단의 힘은 모든 선민과 모든 도전에 적용됩니다.</p>';
 if(M.starterBonus)h+='<p class="altarNote">지난 여정의 기록을 이어받아 별철 '+M.starterBonus+'개를 한 번 지급했습니다.</p>';
 for(const a of META_ALTAR){
  const lv=M.altar[a.id]||0,max=lv>=5,cost=max?0:a.cost[lv];
  let pips='';for(let k=0;k<5;k++)pips+='<i class="'+(k<lv?'on':'')+'"></i>';
  const line=(META_ALTAR_LINE[a.id]||(()=>['','']))(lv);
  const stat='<div class="altarStat"><span class="now">'+line[0]+'</span>'+(max?'':'<span class="next">→ '+line[1]+'</span>')+'</div>';
  h+='<div class="altarRow'+(max?' max':'')+'" title="'+a.brief+'">'+
   '<div class="altarArt">'+icon(a.sheet,a.icon)+'</div>'+
   '<div class="altarInfo"><div class="altarTop"><b>'+a.name+'</b><span class="pips">'+pips+'</span></div>'+stat+'</div>'+
   '<div class="altarSide">'+(max?'<b class="altarMax">최고 단계</b>':button('metaBuy:'+a.id,'헌신 · '+cost,ore>=cost?'canBuy':''))+'</div></div>';
 }
 return h;
}
