'use strict';
/* 《한계선 · 심장이 내리는 밤》 v4.1.0 — 던전 지도 · 스토리 · 퀘스트
   모든 기록은 전용 키(hangyeseon_story_v1)에만 남긴다.
   캐릭터 저장(border.rain.survival.3.*)과 성소(hangyeseon_meta_v1)는 읽기만 하고 형식을 바꾸지 않는다. */
const STORY_KEY='hangyeseon_story_v1', STORY_VER=1;

// ── 선민의 서 (프롤로그: 종족마다 세 박자) ──────────────────────────────
const STORY_PROLOGUE=[
 {title:'목소리를 잃은 칼',beats:[
  ['하인샤의 심장 북이 사라진 밤, 비가 내리기 시작했다.','아무도 치지 않은 북소리가 숲에서 들렸다.'],
  ['목소리는 잊었다. 그런데도 귓가에 발소리가 남아 있다.','그 애의 발소리만은 기억한다.'],
  ['한계선 너머, 늪의 안개 속에서 무언가가 사슴의 탈을 썼다.','이번에는 이 칼이 답한다.']
 ]},
 {title:'길이 되마',beats:[
  ['별철을 캐던 산이 무너진 뒤, 레콘은 이 땅을 떠나지 못했다.','무너진 초소와 굳은 맹세만 남았다.'],
  ['북이 사라지고 길이 끊기자, 지나는 자마다 방향을 잃었다.','길을 아는 이는 이제 아무도 없다.'],
  ['“발을 딛는 곳마다 길이 무너진다면, 내가 길이 되마.”','망치를 어깨에 얹고 잿빛 초소로 걸어간다.']
 ]},
 {title:'첫불의 장난',beats:[
  ['도깨비는 무서운 것을 모른다. 다만, 불이 꺼지는 꼴은 싫어한다.','하인샤의 등불이 하나씩 꺼지기 시작했다.'],
  ['숲의 주술사들이 몸을 숨겼다. 남아 있는 건 이 늙은 도깨비 하나.','“무서워? 그럼 내 뒤에 붙어.”'],
  ['“그림자까지 태워 줄게.”','불씨 하나면, 이 밤에 첫 균열을 낼 수 있다.']
 ]},
 {title:'빈 가슴의 노래',beats:[
  ['가슴이 빈 자들은 강을 따라 내려와 이 땅에 남았다.','비가 오면 물 냄새가 따라온다. 누가 부르는 소리처럼.'],
  ['“가슴은 비었는데, 왜 그 소리는 나를 따라오는가.”','비늘 쌍도를 고쳐 쥔다.'],
  ['그 소리의 주인은 끝없는 밤의 제단에 있다.','허물을 벗는 달이 오르면, 그곳까지 닿는다.']
 ]}
];

// ── 구역 첫 진입 한 줄기 ─────────────────────────────────────────────────
const STORY_ENTRY=[
 ['하인샤의 북이 사라진 날, 비가 내리기 시작했다.','안개 속에서 발굽 소리가 들린다 — 늪의 산군.'],
 ['초소를 지키던 병사들은 아직도 줄을 맞춰 서 있다.','잿빛 도독이 닳은 검을 끌며 문 앞에 섰다.'],
 ['탑이 뛴다. 천 개의 박동이 한 번씩 어긋난다.','가장 높은 곳에서, 탑의 어미가 아이를 부른다.'],
 ['물에 잠긴 향로 밑에서 젖은 발원문이 손등에 감겼다.','“내 아이의 심장이 그치는 날, 이 땅의 아침도 멈추게 하소서.”'],
 ['종은 깨진 지 오래다. 그런데도 아직 누군가 그것을 멘다.','백 년째 울리는 장송곡이 핏빛 황무지를 적신다.'],
 ['왕은 무릎에 빈 강보를 안고 있었다.','“한 번만 더 뛰면 된단다.” 천 개의 심장이 그 말에 맞춰 뛴다.']
];

// ── 수문장 대사 (등장 · 2단계 · 격파) ────────────────────────────────────
const STORY_BOSS=[
 {enter:'“북소리가 들렸느냐. 네 심장이 바로 그 북이다.”',rage:'사슴의 탈이 찢어지고, 늪의 뿌리가 발목을 옥죈다.',win:'산군이 무너지자, 늪의 물이 잠시 맑아졌다.'},
 {enter:'“이 문은 동무들이 지킨다. 나는 그 줄의 끝일 뿐.”',rage:'불탄 군기가 찢어지며, 잿빛 갑주가 달아오른다.',win:'도독이 쓰러진 자리에, 길이 그려진 검집이 남았다.'},
 {enter:'“천 명의 심장이 내 안에서 뛴다. 네 것은 몇 번째일까.”',rage:'탑의 맥박이 폭주한다. 붉은 비가 거세진다.',win:'갇혔던 박동들이 빗방울이 되어 돌아가기 시작했다.'},
 {enter:'“기도는 젖지 않는다. 그러니 아직 문을 닫을 수 없다.”',rage:'회랑의 물이 역류하며, 사천왕의 눈이 번쩍인다.',win:'젖은 발원문의 마지막 문장이 손등에 떠올랐다.'},
 {enter:'“종이 울려야 그 아이가 잠든다. 비켜라.”',rage:'끊어진 사슬이 다시 감기며, 종소리가 십자로 퍼진다.',win:'마지막 사슬이 끊겼다. 종 안쪽에서 검은 해가 떠올랐다.'},
 {enter:'“한 번만 더 뛰면 된단다. 그러니 오늘은 해가 지지 않는다.”',rage:'일식 — 별자리가 무너지며 제단이 어둠에 잠긴다.',win:'왕이 빈 강보를 내려놓았다. 새벽빛이 한계선을 넘었다.'}
];

const STORY_ENDING={
 kicker:'여섯 구역 · 끝',
 title:'새벽이 한계선을 넘다',
 beats:[
  '해를 가린 왕이 빈 강보를 내려놓았다. 천 개의 박동이 제 주인을 찾아 흩어졌다.',
  '하인샤의 심장 북이 다시 울렸다. 이번에는 아무도 치지 않았는데도, 소리는 멈추지 않았다.',
  '새벽빛이 한계선을 넘었을 때 — 처마에서 마지막 빗방울이 떨어졌다.'
 ],
 foot:'여섯 구역의 밤이 끝났다. 악몽과 무한 심연은 여전히 새벽 너머에서 기다린다.'
};

// ── 구역 첫 돌파 보상 ────────────────────────────────────────────────────
const STORY_FIRST=[
 {ore:12},
 {ore:16,pouch:1},
 {ore:20,cinders:1},
 {ore:24,pouch:1},
 {ore:28,cinders:1},
 {ore:40,cinders:2,pouch:1}
];
const STORY_NUM=['一','二','三','四','五','六'];

// ── 주요 여정 (7단계) ────────────────────────────────────────────────────
const STORY_MAIN=[
 {id:'m0',name:'첫 불씨',desc:'한계선 늪지의 수문장 「늪의 산군」을 넘어뜨린다.',reward:{ore:14},
  goal:()=>({cur:storyZoneCleared(0)?1:0,max:1})},
 {id:'m1',name:'잿빛 초소',desc:'버려진 전초기지의 「잿빛 도독」을 넘어뜨린다.',reward:{ore:18},
  goal:()=>({cur:storyZoneCleared(1)?1:0,max:1})},
 {id:'m2',name:'겹친 맹세',desc:'룬 2종 해금 · 같은 세트 2부위 · 종족 특성 1점 중 하나를 이룬다.',reward:{ore:20},
  goal:()=>{const n=Math.max(Math.min(2,storyRuneCount()),Math.min(2,storySetBest()),storyBranchPoints()>0?2:0);return {cur:Math.min(2,n),max:2}}},
 {id:'m3',name:'심장탑의 박동',desc:'키보렌 심부의 「탑의 어미」를 넘어뜨린다.',reward:{ore:26,cinders:1},
  goal:()=>({cur:storyZoneCleared(2)?1:0,max:1})},
 {id:'m4',name:'잠긴 기도',desc:'침수된 하인샤 회랑의 「수몰된 사천왕」을 넘어뜨린다.',reward:{ore:30},
  goal:()=>({cur:storyZoneCleared(3)?1:0,max:1})},
 {id:'m5',name:'끊어진 사슬',desc:'핏빛 황무지의 「종을 메는 자」를 넘어뜨린다.',reward:{ore:36},
  goal:()=>({cur:storyZoneCleared(4)?1:0,max:1})},
 {id:'m6',name:'해를 가린 왕',desc:'끝없는 밤의 제단의 「해를 가린 왕」을 넘어뜨려 새벽을 부른다.',reward:{ore:50,cinders:2},
  goal:()=>({cur:storyZoneCleared(5)?1:0,max:1})}
];

// ── 반복 의뢰 (수령하면 처음부터 다시) ───────────────────────────────────
const STORY_BOUNTY=[
 {id:'kill',name:'백귀 사냥',desc:'적 150명 처치',target:150,reward:10},
 {id:'event',name:'돌발 해결사',desc:'돌발 이벤트 성공 2회',target:2,reward:14},
 {id:'goblin',name:'도깨비의 보물',desc:'황금 도깨비 · 보물 도깨비 처치 2회',target:2,reward:12},
 {id:'craft',name:'대장간의 맹세',desc:'재련 또는 전설 계승 2회',target:2,reward:12},
 {id:'deep',name:'무한의 등불',desc:'무한 심연에서 300초 버티기 (여러 도전 누적)',target:300,reward:16},
 {id:'zone',name:'구역 돌파',desc:'구역 수문장 격파 3회',target:3,reward:18}
];

// ── 상태 ─────────────────────────────────────────────────────────────────
function storyDefault(){
 return {v:STORY_VER,cleared:{},first:{},entry:{},boss:{},rage:{},prologue:{},ending:0,endingAt:0,
  main:0,cf:0,b:{kill:0,event:0,goblin:0,craft:0,deep:0,zone:0},bDone:{kill:0,event:0,goblin:0,craft:0,deep:0,zone:0}};
}
let storyState=null, storyReachMax=0, storyTab=0, storySelHero=0, storyConfirm=null;
let storyPrologueRace=null, storyPrologueBeat=0, storyPrologueReplay=false, storyPendingPrologue=null;
let storyEndReplay=false, storyRibbonQ=[], storyRibbonOn=false, storyRibbonT1=0, storyRibbonT2=0;
let storyLastHud=0, storyDeepCarry=0;

function storyLoad(){
 const d=storyDefault(), raw=read(STORY_KEY);
 if(raw&&typeof raw==='object'){
  for(const k of ['cleared','first','entry','boss','rage','prologue']){
   if(raw[k]&&typeof raw[k]==='object')for(const z in raw[k])if(raw[k][z])d[k][z]=1;
  }
  if(raw.ending)d.ending=1;d.endingAt=Math.max(0,Math.floor(Number(raw.endingAt)||0));
  d.main=clamp(Math.floor(Number(raw.main)||0),0,STORY_MAIN.length);
  d.cf=Math.max(0,Math.floor(Number(raw.cf)||0));
  for(const k in d.b){
   d.b[k]=Math.max(0,Math.floor(Number(raw.b&&raw.b[k])||0));
   d.bDone[k]=Math.max(0,Math.floor(Number(raw.bDone&&raw.bDone[k])||0));
  }
 }
 storyState=d;
 storyRecomputeReach();
 storySave();
}
function storySave(){if(storyState)write(STORY_KEY,storyState)}

// 기존 v4.0 이하 저장(캐릭터 routeZone · 성소 도감)에서도 이미 닿은 구역은 열어 둔다.
function storyRecomputeReach(){
 let r=0;
 for(let i=0;i<4;i++){
  const s=read('border.rain.survival.3.'+i)||read('border.rain.hero.1.'+i);
  if(!s||typeof s!=='object')continue;
  let z=Number.isInteger(s.routeZone)?s.routeZone:(Number(s.zone)||0);
  if((s.cycle||0)>0)z=5;
  else if(s.done&&(Number(s.zone)||0)<5)z=Math.max(z,(Number(s.zone)||0)+1);
  if(s.trial&&s.trial.status==='won')z=Math.max(z,Math.min(5,(Number(s.trial.zone)||0)+1));
  r=Math.max(r,clamp(z,0,5));
 }
 if(typeof M!=='undefined'&&M&&M.codex){
  for(let z=0;z<6;z++){if(M.codex['z'+z])r=Math.max(r,z);if(M.codex['b'+z])r=Math.max(r,Math.min(5,z+1))}
 }
 if(typeof S!=='undefined'&&S){
  if((S.cycle||0)>0)r=5;
  else if(Number.isInteger(S.routeZone))r=Math.max(r,clamp(S.routeZone,0,5));
  else if(Number.isInteger(S.zone))r=Math.max(r,clamp(S.zone,0,5));
  if(S.trial&&S.trial.status==='won')r=Math.max(r,Math.min(5,(Number(S.trial.zone)||0)+1));
 }
 if(storyState)for(let z=0;z<5;z++)if(storyState.cleared[z])r=Math.max(r,z+1);
 storyReachMax=clamp(r,0,5);
 if(storyState)for(let z=0;z<storyReachMax;z++)storyState.cleared[z]=1;
 return storyReachMax;
}
function storyZoneCleared(z){z=+z;return !!(storyState.cleared[z]||z<storyReachMax)}
function storyUnlocked(z){z=+z;return z<=storyReachMax}
function storyRuneCount(){
 if(typeof S!=='undefined'&&S&&S.stars)return S.stars.filter(v=>v>0).length;
 try{return metaCodexStats().runes}catch(e){return 0}
}
function storySetBest(){
 if(typeof S!=='undefined'&&S&&S.gear){let m=0;for(let i=0;i<weaves.length;i++)m=Math.max(m,S.gear.filter(t=>t&&t.setId===i).length);return m}
 return 0;
}
function storyBranchPoints(){return (typeof S!=='undefined'&&S&&S.branches)?S.branches.reduce((a,b)=>a+(b||0),0):0}

// ── 작은 보상 도우미 ─────────────────────────────────────────────────────
function storyRewardHtml(rw){
 if(!rw)return '';
 const a=[];
 if(rw.ore)a.push('<span class="rw ore">'+icon('utility',7)+'별철 +'+rw.ore+'</span>');
 if(rw.cinders)a.push('<span class="rw heart">'+icon('abyss',14)+'심장석 +'+rw.cinders+'</span>');
 if(rw.pouch)a.push('<span class="rw pouch">'+icon('utility',4)+'룬 주머니'+(rw.pouch>1?' ×'+rw.pouch:'')+'</span>');
 return a.join('');
}
function storyRewardText(rw){
 const a=[];if(!rw)return '';
 if(rw.ore)a.push('별철 +'+rw.ore);
 if(rw.cinders)a.push('심장석 +'+rw.cinders);
 if(rw.pouch)a.push('룬 주머니 ×'+rw.pouch);
 return a.join(' · ');
}
function storyGrantRune(){
 if(typeof rollStone!=='function'||typeof S==='undefined'||!S||!S.stars)return null;
 const r=stoneEvent(rollStone(3),3);
 S.pouches=(S.pouches||0)+1;
 return r;
}
function storyCredit(rw){
 if(typeof S==='undefined'||!S||!rw)return;
 if(rw.ore)S.ore=(S.ore||0)+rw.ore;
 if(rw.cinders)S.cinders4=(S.cinders4||0)+rw.cinders;
 if(rw.pouch)for(let i=0;i<rw.pouch;i++)storyGrantRune();
 if(typeof markSockets==='function')markSockets();
}
function storyBump(key,n=1){
 if(!storyState||!n||storyState.b[key]==null)return;
 storyState.b[key]=Math.max(0,(storyState.b[key]||0)+n);storySave();
}

// ── 게임 루프에서 부르는 훅 ──────────────────────────────────────────────
// initWorld 끝에서 한 번
function storyOnDeploy(){
 if(!storyState)return;
 if(typeof S==='undefined'||!S)return;
 if(R){
  storyQueueEntry(S.zone);
  if(!storyState.prologue[S.id]&&STORY_PROLOGUE[S.id])storyPendingPrologue=S.id;
 }
}
function storyQueueEntry(z){
 if(storyState.entry[z]||!STORY_ENTRY[z])return;
 storyState.entry[z]=1;storySave();
 storyRibbon(zones[z].name,STORY_ENTRY[z],4700);
}
// 수문장 등장 · 2단계 (구역마다 처음 한 번)
function storyBossEnter(z){
 if(!storyState||storyState.boss[z]||!STORY_BOSS[z])return;
 storyState.boss[z]=1;storySave();
 storyRibbon(zones[z].boss+' · '+zones[z].title,[STORY_BOSS[z].enter],3300);
 if(typeof voicePlay==='function')voicePlay('boss',+z)
}
function storyBossRage(z){
 if(!storyState||storyState.rage[z]||!STORY_BOSS[z])return;
 storyState.rage[z]=1;storySave();
 storyRibbon(zones[z].boss+' · 2단계',[STORY_BOSS[z].rage],3000);
}
// 수문장 격파 (harvest 안)
function storyOnBoss(e){
 if(!storyState||!R)return;
 if(R.endless)return;
 const z=S.zone;
 storyState.cleared[z]=1;
 if(storyReachMax<Math.min(5,z+1))storyReachMax=Math.min(5,z+1);
 storyBump('zone',1);
 const fc=STORY_FIRST[z];
 if(fc&&!storyState.first[z]&&S){
  storyState.first[z]=1;
  if(fc.ore)S.ore=(S.ore||0)+fc.ore;
  if(fc.cinders)S.cinders4=(S.cinders4||0)+fc.cinders;
  const got=[];
  for(let i=0;i<(fc.pouch||0);i++){const r=storyGrantRune();if(r)got.push(stoneName(r.i)+' '+r.title)}
  R.fcLog={ore:fc.ore||0,cinders:fc.cinders||0,pouch:fc.pouch||0,runes:got};
  if(typeof markSockets==='function')markSockets();
 }
 storySave();
}
// 격파 창에 들어가는 한 줄 (trialWin)
function storyVictoryExtra(){
 let h='';
 if(typeof S!=='undefined'&&S&&R&&STORY_BOSS[S.zone])h+='<p class="storyQuote">'+STORY_BOSS[S.zone].win+'</p>';
 if(R&&R.fcLog){
  h+='<p class="storyFc"><b>첫 돌파 보상</b>　'+storyRewardText(R.fcLog)+(R.fcLog.runes&&R.fcLog.runes.length?'<br><small>'+R.fcLog.runes.join('　·　')+'</small>':'')+'</p>';
 }
 return h;
}
// 여섯 구역 완주 → 에필로그 관문 (trialWin 맨 앞)
function storyEndingGate(){
 if(!(R&&R.status==='won'&&!R.endless&&S&&S.zone===5))return false;
 if(storyState.ending)return false;
 storyState.ending=1;storyState.endingAt=Date.now();storySave();
 storyEndReplay=false;storyShowEnding();
 return true;
}
function storyShowEnding(){
 const e=STORY_ENDING;
 if(typeof voicePlay==='function')voicePlay('ending');
 const html='<div class="sceneKicker">'+e.kicker+'</div><h1>'+e.title+'</h1><div class="sceneRule"><i>◆</i></div>'+
  '<div class="endingBeats">'+e.beats.map(p=>'<p>'+p+'</p>').join('')+'</div>'+
  '<p class="endingFoot">'+e.foot+'</p>'+
  '<button type="button" class="primary wide" data-do="storyEndClose">'+(storyEndReplay?'연대기로 돌아가기':'새벽을 맞이하다')+'</button>';
 show('storyEnd',html,'storySceneWindow endingWindow');
}
function storyEndClose(){
 if(typeof voiceStop==='function')voiceStop();
 if(storyEndReplay){storyEndReplay=false;openStoryMap(2);return}
 storyHide();
 if(typeof R!=='undefined'&&R&&R.status==='won'&&!R.endless&&S&&S.zone===5&&typeof trialWin==='function')trialWin();
}

// updateTrialHUD / updateHUD 끝에서 매 갱신
function storyTickHUD(){
 storyTryPrologue();
 if(mode==='play'&&typeof R!=='undefined'&&R&&R.status==='play'){
  const now=performance.now();
  const dt=storyLastHud?Math.min(.3,Math.max(0,(now-storyLastHud)/1000)):0;
  storyLastHud=now;
  if(R.endless&&dt>0){
   const aim=STORY_BOUNTY[4].target;
   if((storyState.b.deep||0)<aim){
    storyDeepCarry+=dt;const n=Math.floor(storyDeepCarry);
    if(n>0){storyDeepCarry-=n;storyBump('deep',n)}
   }else storyDeepCarry=0;
  }
  if(storyCanCampfire())storyOpenCampfire();
 }else storyLastHud=0;
 storyPumpRibbon();
 storyUpdateTracker();
}
function storyTryPrologue(){
 if(storyPendingPrologue==null)return;
 if(mode!=='play'||!R||modal)return;
 const id=storyPendingPrologue;storyPendingPrologue=null;
 if(!storyState.prologue[id])storyPrologueOpen(id,false);
}

// ── 스토리 리본 (전투를 멈추지 않는 한 줄기) ─────────────────────────────
function storyRibbonEl(){
 let n=document.getElementById('storyRibbon');
 if(!n){n=document.createElement('div');n.id='storyRibbon';n.setAttribute('role','status');n.setAttribute('aria-live','polite');n.hidden=true;document.body.appendChild(n)}
 return n;
}
function storyRibbon(label,lines,hold=3900){
 if(!lines||!lines.length)return;
 storyRibbonQ.push({label:label||'',lines:lines.slice(0,2),hold});
 if(storyRibbonQ.length>5)storyRibbonQ.splice(0,storyRibbonQ.length-5);
}
function storyPumpRibbon(){
 if(storyRibbonOn||!storyRibbonQ.length)return;
 if(mode!=='play'||modal)return;
 const it=storyRibbonQ.shift(),n=storyRibbonEl();
 storyRibbonOn=true;
 n.innerHTML=(it.label?'<small>'+it.label+'</small>':'')+it.lines.map(l=>'<span>'+l+'</span>').join('');
 n.hidden=false;
 clearTimeout(storyRibbonT1);clearTimeout(storyRibbonT2);
 requestAnimationFrame(()=>{n.classList.add('show')});
 storyRibbonT1=setTimeout(()=>{
  n.classList.remove('show');
  storyRibbonT2=setTimeout(()=>{n.hidden=true;storyRibbonOn=false;storyPumpRibbon()},430);
 },it.hold);
}

// ── 프롤로그 (종족마다 처음 한 번 · 다시 보기 가능) ──────────────────────
function storyPrologueOpen(race,replay=false){
 if(!STORY_PROLOGUE[race])return;
 storyPrologueRace=race;storyPrologueBeat=0;storyPrologueReplay=!!replay;
 if(typeof voicePlay==='function')voicePlay('hero',+race);
 storyPrologueDraw();
}
function storyPrologueDraw(){
 const r=storyPrologueRace;if(r==null)return;
 const p=STORY_PROLOGUE[r],b=p.beats[storyPrologueBeat],last=storyPrologueBeat>=p.beats.length-1;
 const dots=p.beats.map((_,i)=>'<i class="'+(i===storyPrologueBeat?'on':i<storyPrologueBeat?'past':'')+'"></i>').join('');
 const html='<div class="sceneKicker">'+heroes[r].name+' · '+heroes[r].job+'　—　프롤로그</div>'+
  '<h1>'+p.title+'</h1><div class="sceneRule"><i>◆</i></div>'+
  '<div class="sceneBeat"><p>'+b[0]+'</p>'+(b[1]?'<p>'+b[1]+'</p>':'')+'</div>'+
  '<div class="sceneDots">'+dots+'</div>'+
  '<footer class="sceneFoot">'+
   '<div class="sceneLeft">'+
    '<button type="button" class="bare sceneVoice" data-do="voiceToggle">'+(typeof voiceLabel==='function'?voiceLabel():'성우')+'</button>'+
    '<button type="button" class="bare sceneSkip" data-do="storySkip">건너뛰기</button>'+
   '</div>'+
   '<span class="sceneCount">'+(storyPrologueBeat+1)+' / '+p.beats.length+'</span>'+
   '<button type="button" class="primary sceneNext" data-do="storyNextBeat">'+(last?'길을 떠난다':'다음')+'</button>'+
  '</footer>';
 show('storyScene',html,'storySceneWindow prologueWindow');
}
function storyPrologueNext(){
 const p=STORY_PROLOGUE[storyPrologueRace];if(!p)return;
 if(storyPrologueBeat>=p.beats.length-1)return storyPrologueFinish(false);
 storyPrologueBeat++;if(typeof sound!=='undefined'&&sound.play)sound.play('ui');
 storyPrologueDraw();
}
function storyPrologueFinish(skipped){
 const r=storyPrologueRace,rep=storyPrologueReplay;
 if(typeof voiceStop==='function')voiceStop();
 if(r!=null){storyState.prologue[r]=1;storySave()}
 storyPrologueRace=null;storyPrologueReplay=false;
 if(rep){openStoryMap(2);return}
 storyHide();
}

// ── 모닥불 곁의 선택 (도전마다 한 번) ────────────────────────────────────
function storyCanCampfire(){
 if(mode!=='play'||typeof R==='undefined'||!R||R.status!=='play'||R.cfDone||modal)return false;
 if(R.t<42||G.boss||G.cleared||S.pending||R.cards)return false;
 return !!inLight(P);
}
function storyOpenCampfire(){
 if(typeof sound!=='undefined'&&sound.play)sound.play('whisper');
 const html='<div class="sceneKicker">모닥불 곁에서　·　'+zones[S.zone].name+'</div>'+
  '<h1>불빛 앞의 선택</h1>'+
  '<p class="cfNarr">불씨가 낮게 깜빡인다. 길고 긴 밤이 잠시 숨을 고른다.</p>'+
  '<div class="cfChoices">'+
   '<button type="button" class="cfChoice" data-do="storyFire0"><b>피로 별을 바치다</b><em>생명력 −25%　·　정신력 −10　·　별철 +16</em><span>상처에서 검은 피가 한 방울 흘러내렸다. 불씨가 붉게 피어오른다.</span></button>'+
   '<button type="button" class="cfChoice" data-do="storyFire1"><b>불빛을 나누다</b><em>정신력 +35　·　생명력 18% 회복　·　물약 +1</em><span>어둠 속 누군가의 숨소리가 조금 편해졌다.</span></button>'+
   '<button type="button" class="cfChoice" data-do="storyFire2"><b>맹세를 지키다</b><em>전설 장비 1개　·　정신력 +10</em><span>떨어진 별조각 하나가 손안에 무게로 남았다.</span></button>'+
  '</div><p class="cfFoot">이번 도전에서 한 번만 찾아옵니다.</p>';
 show('storyFire',html,'storySceneWindow campfireWindow');
}
function storyCampfirePick(i){
 if(modal!=='storyFire'||typeof R==='undefined'||!R)return;
 let msg='';
 if(i===0){P.hp=Math.max(1,Math.round(P.hp*.75));S.mind=Math.max(0,S.mind-10);S.ore=(S.ore||0)+16;R.gold=(R.gold||0)+16;msg='별철 +16　·　생명력 −25%'}
 else if(i===1){S.mind=Math.min(100,S.mind+35);heal(A.hp*.18,true);S.potions=Math.min(3,(S.potions||0)+1);msg='정신력 +35　·　물약 +1'}
 else if(i===2){S.mind=Math.min(100,S.mind+10);dropItem(P,3);msg='전설 장비 1개　·　정신력 +10'}
 R.cfDone=1;storyState.cf=(storyState.cf||0)+1;storySave();
 if(typeof save==='function'&&S&&P)save();
 if(typeof sound!=='undefined'&&sound.play)sound.play('legend');
 storyRibbon('모닥불 곁에서',[msg],2400);
 storyHide();
}

// ── 던전 지도 창 ─────────────────────────────────────────────────────────
function openStoryMap(tab=0){
 if(typeof sound!=='undefined'&&sound.unlock)sound.unlock();
 if(mode==='play'&&R&&R.status==='play'&&!modal&&typeof save==='function'&&S)save();
 if(typeof storyRecomputeReach==='function')storyRecomputeReach();
 storyTab=clamp(+tab||0,0,2);storyConfirm=null;
 storySelHero=(mode==='play'&&S)?S.id:clamp(choice||0,0,3);
 storyRender();
}
function storyHide(){
 $('note').classList.remove('show');
 if(typeof voiceStop==='function')voiceStop();
 panel.hidden=true;panel.innerHTML='';modal='';
 if(typeof sound!=='undefined'&&sound.mix)sound.mix();
 if(typeof release==='function')release();
}
function storyRender(){
 if(!storyState)return;
 const ore=S?'<div class="storyOre"><span class="rw ore">'+icon('utility',7)+'별철 '+(S.ore||0)+'</span><span class="rw heart">'+icon('abyss',14)+'심장석 '+(S.cinders4||0)+'</span></div>':'';
 const hot=storyNoticeCount();
 const tabs='<nav class="storyTabs">'+
  '<button type="button" data-do="storyTab0" class="'+(storyTab===0?'on':'')+'">던전 지도</button>'+
  '<button type="button" data-do="storyTab1" class="'+(storyTab===1?'on':'')+(hot?' notif':'')+'">퀘스트'+(hot?'<b>'+hot+'</b>':'')+'</button>'+
  '<button type="button" data-do="storyTab2" class="'+(storyTab===2?'on':'')+'">연대기</button></nav>';
 const body=storyTab===0?storyMapHtml():storyTab===1?storyQuestsHtml():storyCodexHtml();
 const html='<header><h2>던전 지도</h2>'+ore+'<button type="button" aria-label="닫기" class="close" data-do="storyClose">×</button></header>'+tabs+
  '<div class="storyBody">'+body+'</div>';
 show('storyMap',html,'storyWindow mapWindow');
}
function storyNoticeCount(){
 let n=0;
 if(S){
  const q=STORY_MAIN[storyState.main];
  if(q){const g=q.goal();if(g.cur>=g.max)n++}
  for(const b of STORY_BOUNTY)if((storyState.b[b.id]||0)>=b.target)n++;
 }
 return n;
}
function storyMapHtml(){
 const h0=storySelHero;
 let h='<div class="mapHeroBar"><span class="mapHeroLabel">선민</span><div class="mapHeroChips">';
 for(let i=0;i<4;i++){
  const on=h0===i;
  h+='<button type="button" class="heroChip'+(on?' on':'')+'" data-do="storyHero:'+i+'" aria-pressed="'+on+'"><span class="heroChipFace">'+face(i)+'</span>'+heroes[i].name+'</button>';
 }
 h+='</div></div>';
 if(storyConfirm)h=storyConfirmHtml()+h;
 h+='<div class="mapPath">';
 for(let z=0;z<6;z++){
  const zn=zones[z], cleared=storyZoneCleared(z), open=storyUnlocked(z);
  const st=cleared?'cleared':open?'open':'locked';
  const badge=cleared?'돌파 완료':open?'도전 가능':'잠금';
  const fc=STORY_FIRST[z]||{};
  const rwHtml=(cleared&&storyState.first[z])?'<span class="mapReward done">첫 돌파 보상 수령</span>':'<span class="mapReward"><i>첫 돌파 보상</i>'+storyRewardHtml(fc)+'</span>';
  const cur=(S&&((S.routeZone??S.zone)===z)&&(S.cycle||0)===0)?'<em class="mapCur">현재 여정</em>':'';
  let foot='';
  if(open){
   foot='<div class="mapBtns">'+
    button('storyGo:'+h0+':'+z+':s',cleared?'5분 돌파 다시':'5분 돌파','mapBtn s')+
    button('storyGo:'+h0+':'+z+':d','무한 심연','mapBtn d')+
    button('storyGo:'+h0+':'+z+':e','원정 모드','mapBtn e')+'</div>';
  }else{
   foot='<span class="mapLockNote">'+zones[z-1].name+'의 수문장을 넘어야 열린다</span>';
  }
  h+='<div class="mapNode '+st+'" style="--zh:'+zn.hue+'">'+
   '<div class="mapSpine"><span class="mapMark"><i>'+STORY_NUM[z]+'</i>'+(cleared?'<b>✓</b>':'')+'</span></div>'+
   '<article class="mapCard">'+
    '<div class="mapHead">'+
     '<span class="mapBoss" style="background-image:url('+art(z<3?'boss':'titans')+');background-size:300% 300%;background-position:0% '+((z%3)*50)+'%"></span>'+
     '<div class="mapTitle"><h3><em>0'+(z+1)+'</em>'+zn.name+'</h3><small>'+zn.land+'　·　수문장 '+zn.boss+'</small></div>'+
     '<span class="mapState">'+badge+'</span>'+
    '</div>'+
    '<div class="mapLine"><span>집중 세트 <b>'+weaves[chanceSet[z]][0]+'</b></span><i>·</i><span>전장 변화 <b>'+hazards[z][0]+'</b></span>'+cur+'</div>'+
    '<div class="mapFoot">'+rwHtml+foot+'</div>'+
   '</article></div>';
 }
 h+='</div>';
 return h;
}
function storyConfirmHtml(){
 const c=storyConfirm,zn=zones[c.zone],label=c.kind==='d'?'무한 심연':c.kind==='e'?'원정 모드':'5분 돌파';
 return '<div class="mapConfirm"><p>진행 중인 도전을 접고 <b>'+zn.name+' · '+label+'</b>(으)로 이동한다.<br><small>이번 도전의 카드 빌드와 시간은 사라진다.</small></p>'+
  '<div class="pair"><button type="button" data-do="storyConfirmNo">계속 도전</button><button type="button" class="primary" data-do="storyConfirmYes">접고 이동</button></div></div>';
}
function storyQuestsHtml(){
 const main=storyState.main,len=STORY_MAIN.length;
 let h='<div class="qSection"><h3 class="qGroup">주요 여정 <small>'+main+' / '+len+'</small></h3><ol class="qList">';
 for(let i=0;i<len;i++){
  const q=STORY_MAIN[i],g=q.goal(),done=g.cur>=g.max;
  const state=i<main?'done':i===main?(done?'claim':'active'):'idle';
  let side='';
  if(state==='done')side='<span class="qDone">✓ 수령</span>';
  else if(state==='claim')side=storyRewardHtml(q.reward)+(S?button('storyClaimMain:'+i,'수령','claimBtn'):'<span class="qNeed">선민 선택 후</span>');
  else if(state==='active')side=storyRewardHtml(q.reward)+'<span class="qProgNum">'+g.cur+' / '+g.max+'</span>';
  else side='<span class="qLockMark">—</span>';
  h+='<li class="qRow '+state+'">'+
   '<span class="qSeal">'+(state==='done'?'✓':(i+1))+'</span>'+
   '<div class="qInfo"><b>'+q.name+'</b><p>'+q.desc+'</p>'+
   (state==='active'&&g.max>1?'<div class="qBar"><i style="width:'+Math.round(g.cur/g.max*100)+'%"></i></div>':'')+
   '</div><div class="qSide">'+side+'</div></li>';
 }
 h+='</ol></div><div class="qSection"><h3 class="qGroup">반복 의뢰 <small>수령하면 처음부터 다시</small></h3><div class="qList qBounties">';
 for(const b of STORY_BOUNTY){
  const cur=storyState.b[b.id]||0,ratio=Math.min(1,cur/b.target),done=cur>=b.target,times=storyState.bDone[b.id]||0;
  const prog=b.id==='deep'?timeText(Math.min(b.target,cur))+' / 05:00':cur+' / '+b.target;
  h+='<div class="qRow bounty'+(done?' claim ':' ')+'">'+
   '<div class="qInfo"><b>'+b.name+(times?'<small>완료 '+times+'회</small>':'')+'</b><p>'+b.desc+'</p>'+
   '<div class="qBar"><i style="width:'+Math.round(ratio*100)+'%"></i></div></div>'+
   '<div class="qSide">'+storyRewardHtml({ore:b.reward})+(done?(S?button('storyClaimBounty:'+b.id,'수령','claimBtn'):'<span class="qNeed">선민 선택 후</span>'):'<span class="qProgNum">'+prog+'</span>')+'</div></div>';
 }
 h+='</div></div>';
 return h;
}
function storyCodexHtml(){
 let h='<div class="qSection"><h3 class="qGroup">선민의 서 <small>프롤로그</small></h3><div class="cxStoryList">';
 for(let i=0;i<4;i++){
  const p=STORY_PROLOGUE[i],seen=!!storyState.prologue[i];
  h+='<div class="codexHero'+(seen?' seen':'')+'"><span class="heroChipFace">'+face(i)+'</span><div><b>'+heroes[i].name+' <small>'+heroes[i].job+'</small></b><p>'+(seen?'「'+p.title+'」':'아직 그 길을 읽지 않았다.')+'</p></div>'+
   button('storyReplay:'+i,seen?'다시 보기':'읽기','slim'+(seen?'':' claimBtn'))+'</div>';
 }
 h+='</div></div><div class="qSection"><h3 class="qGroup">여섯 구역 <small>'+STORY_NUM.filter((_,z)=>storyZoneCleared(z)).length+' / 6 돌파</small></h3><div class="cxStoryList">';
 for(let z=0;z<6;z++){
  const zn=zones[z],open=storyUnlocked(z),cleared=storyZoneCleared(z);
  h+='<div class="codexZone '+(cleared?'cleared':open?'open':'locked')+'">'+
   '<div class="codexZoneHead"><span class="codexNum">'+STORY_NUM[z]+'</span><b>'+zn.name+'</b><small>'+(cleared?'돌파 완료':open?'도전 가능':'잠금')+'</small></div>';
  h+=open?('<p>'+zn.story+'</p>'):('<p class="dim">'+zn.name+'의 이야기는 아직 안개 속에 있다.</p>');
  if(cleared)h+='<p class="end">'+zn.end+'</p>';
  h+='</div>';
 }
 h+='</div></div>';
 if(storyState.ending)h+='<div class="qSection"><h3 class="qGroup">끝 <small>'+STORY_ENDING.title+'</small></h3><div class="codexEnd"><p>'+STORY_ENDING.beats[0]+'</p>'+button('storyReplayEnd','에필로그 다시 보기','slim')+'</div></div>';
 return h;
}

// ── 지도에서 출발 ────────────────────────────────────────────────────────
function storyRequestLaunch(hero,zone,kind){
 if(!storyUnlocked(zone))return say('아직 잠긴 구역이다.');
 const active=mode==='play'&&R&&R.status==='play'&&R.t>2;
 const same=active&&S&&S.id===hero&&(S.routeZone??S.zone)===zone&&!!R.endless===(kind==='d');
 if(kind!=='e'&&active&&!same){storyConfirm={hero:+hero,zone:+zone,kind};storyRender();return}
 storyLaunch(+hero,+zone,kind);
}
function storyLaunch(hero,zone,kind){
 if(typeof sound!=='undefined'&&sound.play)sound.play('ui');
 storyHide();
 choice=hero;
 if(kind==='e'){
  expedition=true;bookMove=-1;
  if(typeof start==='function')start(hero);
  return;
 }
 expedition=false;bookMove=-1;
 if(typeof resumeTrial==='function')resumeTrial(hero,kind==='d',false,false,zone);
}

// ── 보상 수령 ────────────────────────────────────────────────────────────
function storyClaimMain(i){
 if(modal!=='storyMap'||i!==storyState.main)return;
 const q=STORY_MAIN[i];if(!q)return;
 const g=q.goal();if(g.cur<g.max)return;
 if(typeof S==='undefined'||!S)return say('선민을 선택하면 수령할 수 있다.');
 storyCredit(q.reward);
 storyState.main=i+1;storySave();
 if(mode==='play'&&S&&P&&typeof save==='function')save();
 if(typeof sound!=='undefined'&&sound.play)sound.play('legend');
 if(typeof metaToastText==='function')metaToastText('<b>주요 여정</b>'+q.name+'　'+storyRewardText(q.reward));
 storyRender();
}
function storyClaimBounty(id){
 if(modal!=='storyMap')return;
 const b=STORY_BOUNTY.find(x=>x.id===id);if(!b)return;
 const cur=storyState.b[id]||0;if(cur<b.target)return;
 if(typeof S==='undefined'||!S)return say('선민을 선택하면 수령할 수 있다.');
 storyState.b[id]=cur-b.target;
 storyState.bDone[id]=(storyState.bDone[id]||0)+1;
 storyCredit({ore:b.reward});
 storySave();
 if(mode==='play'&&S&&P&&typeof save==='function')save();
 if(typeof sound!=='undefined'&&sound.play)sound.play('legend');
 if(typeof metaToastText==='function')metaToastText('<b>의뢰 보상</b>'+b.name+'　별철 +'+b.reward);
 storyRender();
}

// ── HUD 한 줄 추적기 ─────────────────────────────────────────────────────
function storyTrackerText(){
 let hot=false,label='주요 여정',text='';
 const q=STORY_MAIN[storyState.main];
 if(q){
  const g=q.goal();
  if(g.cur>=g.max){hot=true;text=q.name+' · 보상 수령 대기'}
  else text=(storyState.main+1)+'/'+STORY_MAIN.length+' '+q.name+(g.max>1?'  '+g.cur+'/'+g.max:'');
 }else{
  for(const b of STORY_BOUNTY){
   const cur=storyState.b[b.id]||0;
   if(cur>=b.target){hot=true;label='의뢰';text=b.name+' · 보상 수령 대기';break}
  }
  if(!text){label='의뢰';text='수령할 의뢰가 없다'}
 }
 if(!hot){for(const b of STORY_BOUNTY){const cur=storyState.b[b.id]||0;if(cur>=b.target){hot=true;label='의뢰';text=b.name+' · 보상 수령 대기';break}}}
 return {hot,label,text};
}
function storyUpdateTracker(){
 const el=document.getElementById('storyTracker');if(!el)return;
 if(mode!=='play'||typeof S==='undefined'||!S||!storyState){el.hidden=true;return}
 const t=storyTrackerText();
 el.hidden=false;el.classList.toggle('hot',t.hot);
 el.innerHTML='<b>'+t.label+'</b><span>'+t.text+'</span>';
}

// ── action 분배 ──────────────────────────────────────────────────────────
function storyAction(a){
 if(!a||a.slice(0,5)!=='story')return false;
 if(typeof sound!=='undefined'&&sound.play)sound.play('ui');
 switch(a){
  case 'storyMap':openStoryMap(0);return true;
  case 'storyClose':storyHide();return true;
  case 'storyTab0':storyTab=0;storyConfirm=null;storyRender();return true;
  case 'storyTab1':storyTab=1;storyConfirm=null;storyRender();return true;
  case 'storyTab2':storyTab=2;storyConfirm=null;storyRender();return true;
  case 'storyNextBeat':storyPrologueNext();return true;
  case 'storySkip':storyPrologueFinish(true);return true;
  case 'storyConfirmNo':storyConfirm=null;storyRender();return true;
  case 'storyConfirmYes':{const c=storyConfirm;storyConfirm=null;if(c)storyLaunch(c.hero,c.zone,c.kind);return true}
  case 'storyFire0':storyCampfirePick(0);return true;
  case 'storyFire1':storyCampfirePick(1);return true;
  case 'storyFire2':storyCampfirePick(2);return true;
  case 'storyEndClose':storyEndClose();return true;
  case 'storyReplayEnd':if(storyState.ending){storyEndReplay=true;storyShowEnding()}return true;
 }
 let m=a.match(/^storyHero:([0-3])$/);
 if(m){storySelHero=+m[1];storyRender();return true}
 m=a.match(/^storyGo:([0-3]):([0-5]):([sde])$/);
 if(m){storyRequestLaunch(+m[1],+m[2],m[3]);return true}
 m=a.match(/^storyReplay:([0-3])$/);
 if(m){storyPrologueOpen(+m[1],true);return true}
 m=a.match(/^storyClaimMain:([0-6])$/);
 if(m){storyClaimMain(+m[1]);return true}
 m=a.match(/^storyClaimBounty:([a-z]+)$/);
 if(m){storyClaimBounty(m[1]);return true}
 return false;
}

storyLoad();
