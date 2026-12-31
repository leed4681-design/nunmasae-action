'use strict';
// v4.7.0 — 도파민 · 온보딩 · 성장체감 · 저스트 대시 통합 모듈.
// 기존 전투(strike/area/harvest/chooseCard/tickTrial)에 최소 훅만 걸고,
// 연쇄 열기(Fever) · 3초 평균 DPS · 카드 선택 파워업 버스트 · 첫 판 4단계 길잡이 ·
// 초반 45초 보호막 · 저스트 대시(완벽 회피)를 이 파일 하나에서 돌린다.
const FEVER_STEPS=[15,35,60,100];
const FEVER_PCT=[0,.08,.15,.22,.30];
const FEVER_NAMES=['','열기 1단','열기 2단','열기 3단','열기 4단'];
const ONBOARD_KEY='hangyeseon_onboard_v1';
const ONBOARD_LABELS=['','이동해서 푸른 구슬 모으기','레벨업 카드 고르기','각성 또는 원소 반응 1회 만들기','수문장 격파'];
let onboardState=null,onboardTimer=0;

// ── 런Transient 상태 ────────────────────────────────────────────────
function juiceEnsure(){
 if(!R||!G||!P)return null;
 R.peakDps??=0;R.maxCombo??=0;R.feverLv??=0;R.feverPeak??=0;R.feverUntil??=0;
 R.boostUntil??=0;R.justCrit??=0;R.justNext??=0;R.dps??=0;
 R.dmgLog??=[];R.dmgSum??=0;
 if(R.legendBase==null)R.legendBase=S?.legends||0;
 return R
}
function juiceDeploy(){
 juiceEnsure();
 if(R){
  R.dmgLog=[];R.dmgSum=0;R.dps=0;R.feverLv=0;R.feverPeak=0;R.feverUntil=0;
  R.boostUntil=0;R.justCrit=0;R.justNext=0;R.legendBase=S?.legends||0;
  R._juiceT=-1;
 }
 if(G)G.jvfx=[];
 if(P)P.justUntil=0;
 const frame=document.getElementById('feverFrame');if(frame)frame.classList.remove('on');
 onboardTimer=0;
 const chip=document.getElementById('onboardChip');if(chip){chip.classList.remove('done');chip.dataset.bound=''}
}

// ── 수목 전투 VFX 시트(ink-combat-vfx.webp, 4×4 · 320셀) 연결 ─────────────
// 1행 0~3 저스트 대시 · 2행 4~7 정예/보스 전조 링 · 3행 8~11 열기 단계 인장 · 4행 12~15 보상 기둥/폭발
const JVFX_REWARD={levelUp:{durs:[.065,.1,.145,.21],size:196},awakening:{durs:[.08,.145,.215,.285],size:264},legendaryDrop:{durs:[.095,.205,.38,.27],size:180}};
function jvfxSeq(frames,durs,x,y,size,ax,ay,rot,delay=0){
 if(typeof G==='undefined'||!G)return;
 G.jvfx??=[];
 let t=delay;
 for(let k=0;k<frames.length;k++){
  const d=durs[k];
  G.jvfx.push({i:frames[k],x,y,t:d,life:d,delay:t,size,ax,ay,rot:rot||0,fade:k===frames.length-1});
  t+=d
 }
 if(G.jvfx.length>48)G.jvfx.splice(0,G.jvfx.length-48)
}
function juiceReward(kind,p){
 if(typeof G==='undefined'||!G||!R||!P)return;
 const v=JVFX_REWARD[kind];if(!v)return;
 const at=p&&p.x!=null?p:P;
 jvfxSeq([12,13,14,15],v.durs,at.x,at.y,v.size,.5,.8625,0);
 if(kind==='legendaryDrop')G.jvfx.push({i:13,x:at.x,y:at.y,t:3.6,life:3.6,delay:0,size:v.size*.86,ax:.5,ay:.8625,rot:0,fade:true})
}
function juiceFeverVfx(tier){
 if(typeof G==='undefined'||!G||!P)return;
 jvfxSeq([8+(tier-1)],[.34],P.x,P.y,[0,118,132,148,168][tier],.5,.83125,P.a||0)
}

// ── 1. 연쇄 처치 열기(Fever) — 15 / 35 / 60 / 100 ─────────────────
function feverActive(){return !!(R&&G&&R.feverLv>0&&G.t<R.feverUntil)}
function feverPct(){return feverActive()?FEVER_PCT[R.feverLv]:0}
function juiceHaste(){ // 공격 속도 가산(%p)
 if(!R||!G||!P)return 0;
 let h=feverActive()?FEVER_PCT[R.feverLv]*100:0;
 if(G.t<(R.boostUntil||0))h+=18;
 return h
}
function juiceMoveMul(){
 if(!R||!G||!P)return 1;
 let m=1;
 if(feverActive())m*=1+FEVER_PCT[R.feverLv];
 if(G.t<(R.boostUntil||0))m*=1.22;
 return m
}
function juiceXpMul(){return feverActive()?1+FEVER_PCT[R.feverLv]:1}
function ensureFeverFrame(){
 let el=document.getElementById('feverFrame');
 if(!el){el=document.createElement('div');el.id='feverFrame';el.setAttribute('aria-hidden','true');document.body.appendChild(el)}
 return el
}
function feverTrigger(tier){
 if(!R||!G||!P)return;
 R.feverLv=tier;R.feverPeak=Math.max(R.feverPeak||0,tier);R.feverUntil=G.t+(9+2*tier);
 const pct=Math.round(FEVER_PCT[tier]*100);
 effect(P,8,360+tier*34,.52,0,true);effect(P,4,220+tier*16,.44,0);
 effect(P,1,250+tier*18,.4,0);
 spark(P,'#ef6a4f',18+tier*5,270);
 hitstop(.036);
 sound.play(tier>=3?'legend':'heavy');
 const rad=205+tier*24;
 for(const e of G.enemies){
  if(e.dead)continue;
  const d=dist(P,e);
  if(d<rad+e.r&&!e.boss){
   e.knock=Math.max(e.knock||0,(tier>=3?360:250)*(e.elite?.36:1));e.ka=dir(P,e);
   if(!e.elite)e.stun=Math.max(e.stun||0,.24)
  }
 }
 area(P,rad,1.05+tier*.2,{skill:true});
 for(let i=0;i<tier+1;i++)soul(bound(pos(P,rand(0,TAU),rand(44,126))),'ore',tier>=3?2:1,10);
 for(let i=0;i<2+tier;i++)soul(bound(pos(P,rand(0,TAU),rand(52,156))),'xp',2+tier,10);
 const frame=ensureFeverFrame();if(frame){frame.dataset.tier=tier;frame.classList.add('on')}
 juiceFeverVfx(tier);
 juicePop({name:FEVER_NAMES[tier],sub:'연쇄 '+G.combo+' 처치 · 공속·이속·경험치 +'+pct+'%',color:'#d4553d'});
 pop(P,FEVER_NAMES[tier]+'!','#ffb38f',true,152);
}
function juiceOnKill(e){
 if(!R)return;
 juiceEnsure();
 if(G.combo>(R.maxCombo||0))R.maxCombo=G.combo;
 let tier=0;
 for(let i=0;i<FEVER_STEPS.length;i++)if(G.combo>=FEVER_STEPS[i])tier=i+1;
 if(tier>(R.feverPeak||0))feverTrigger(tier)
}

// ── 2. 3초 평균 DPS ───────────────────────────────────────────────
function juiceDamage(amount){
 if(!R||!G||!amount)return;
 juiceEnsure();
 R.dmgLog.push({t:G.t,a:amount});R.dmgSum+=amount;
 if(R.dmgLog.length>900){const cut=R.dmgLog.length-600;for(let i=0;i<cut;i++)R.dmgSum-=R.dmgLog[i].a;R.dmgLog.splice(0,cut)}
}
function juiceDpsNow(){
 if(!R||!G)return 0;
 const cut=G.t-3;
 while(R.dmgLog.length&&R.dmgLog[0].t<cut)R.dmgSum-=R.dmgLog.shift().a;
 if(R.dmgSum<0)R.dmgSum=0;
 return Math.round(R.dmgSum/3)
}
function juiceLegendCount(){
 if(!R)return 0;
 const base=R.legendBase??(S?.legends||0);
 return Math.max(0,(S?.legends||0)-base)
}

// ── 3. 상단 안전 띠 공용 팝(반응 호출과 같은 칸을 rail.js 로 중재) ──
function juicePop(def){
 if(typeof G==='undefined'||!G)return;
 if(typeof railBusy==='function'&&railBusy('rx')){
  if(typeof synRailWait!=='undefined')synRailWait={def,echo:false};
  return
 }
 if(typeof synPopShow==='function')synPopShow(def,false);
 if(typeof railClaim==='function')railClaim('rx',1180)
}

// ── 4. 카드 선택 직후 전→후 변화 + 파워업 버스트 ─────────────────────
function juiceCardBefore(){
 if(!R||!A||!P)return null;
 const snap={atk:A.atk,hp:A.hp,crit:A.crit,haste:A.haste,amp:A.amp,speed:A.speed,cdr:A.cdr,leech:A.leech,armor:A.armor,
  el:A[H.element]||0,spells:R.spells.slice(),passives:R.passives.slice(),mods:R.mods.slice(),arts:R.arts.slice(),awake:R.awake.slice(),rules:(R.rules||[]).slice()};
 return snap
}
const JUICE_STATS=[['atk','공격력'],['hp','최대 생명력'],['haste','공격 속도'],['crit','치명타 확률'],['amp','기술 피해'],['speed','이동 속도'],['cdr','재사용 단축'],['leech','흡혈'],['armor','피해 감소'],['el','종족 피해']];
function juiceStatLine(before){
 if(!before||!A)return '';
 const rows=[];
 for(const [k,label] of JUICE_STATS){
  const b=k==='el'?before.el:before[k],a=k==='el'?(A[H.element]||0):A[k];
  if(a!==b&&b!=null){
   const pct=!['atk','hp'].includes(k);
   const p=b?Math.round((a-b)/Math.abs(b)*100):0;
   rows.push({k,label,d:Math.abs(a-b)/Math.max(1,Math.abs(b)),text:label+' '+b+(pct?'%':'')+' → '+a+(pct?'%':'')+(p?(' ('+(a>b?'+':'')+p+'%)'):'')})
  }
 }
 if(!rows.length)return '';
 rows.sort((x,y)=>y.d-x.d);
 let line=rows[0].text;
 if(rows[1]&&rows[1].d>.05&&line.length+rows[1].text.length<46)line+=' · '+rows[1].text;
 return line
}
function juiceCardChange(id,before){
 const i=+id.slice(1),type=id[0];
 let title='',sub='';
 if(type==='s'){
  const n=R.spells[i],name=chants[i][0];
  if(R.awake[i]&&!(before?.awake?.[i])){title='즉시 각성! · '+chants[i][1];sub=name+' '+n+'/4 · '+upgradeText(i,n)}
  else if(n===1){title='새 자동 기술 · '+name;sub=upgradeText(i,1)}
  else{title=name+' '+n+'/4';sub=upgradeText(i,n)}
 }else if(type==='p'){
  if(R.awake[i]&&!(before?.awake?.[i])){title='즉시 각성! · '+chants[i][1];sub=blessings[i][0]+' '+R.passives[i]+'/2'}
  else{title=blessings[i][0]+' '+R.passives[i]+'단계';sub=blessings[i][1]}
 }else if(type==='m'){
  title=H.moves[i][0]+' +'+R.mods[i]+'단계';sub='피해 +25% · 범위 +10% · 재사용 −10%'
 }else if(type==='r'&&typeof SYN_RULES!=='undefined'&&SYN_RULES[i]){
  title='규칙 파괴 · '+SYN_RULES[i].name;sub=SYN_RULES[i].stat
 }else if(type==='a'){
  title='연계 기술 · '+arts[i][0];sub=arts[i][1]
 }else{
  title=['생명의 샘','별철 광맥','해 뜨는 약속'][i]||'야영 보급';
  sub=['생명력과 물약을 모두 채운다.','별철 15개를 얻는다.','정신력을 채우고 모든 기술을 준비한다.'][i]||''
 }
 const diff=juiceStatLine(before);
 if(diff)sub=diff+(sub?' · '+sub:'');
 return {title,sub:sub||''}
}
function juiceCardPick(id,before){
 if(!R||!G||!P)return;
 juiceEnsure();
 R.boostUntil=G.t+2.5;
 effect(P,8,430,.54,0,true);effect(P,4,252,.44,0);effect(P,7,304,.5,0,true);effect(P,1,260,.36,0);
 spark(P,'#ef6a4f',24,260);
 hitstop(.03);sound.play('forge');sound.play('inscribe');
 G.flash=Math.max(G.flash,.16);
 for(const e of G.enemies){
  if(e.dead||e.boss)continue;
  const d=dist(P,e);
  if(d<250+e.r){
   e.knock=Math.max(e.knock||0,310*(e.elite?.34:1));e.ka=dir(P,e);
   if(!e.elite)e.stun=Math.max(e.stun||0,.22)
  }
 }
 pop(P,'강화 열기!','#ffcf9a',true,150);
 const change=juiceCardChange(id,before);
 juicePop({name:change.title,sub:change.sub,color:'#d4553d'});
 R.lastPick=change.title
}

// ── 5. 저스트 대시(완벽 회피) ────────────────────────────────────────
function justDash(){
 if(!R||!G||!P)return false;
 juiceEnsure();
 if(G.t<(R.justNext||0))return false;
 if(!(P.dash>0||G.t<=(P.justUntil||0)))return false;
 if(P.hp<=0||G.cleared)return false;
 R.justNext=G.t+.55;
 R.justDodges=(R.justDodges||0)+1;
 hitstop(.045);
 if(typeof ghost==='function')ghost();
 jvfxSeq([0,1,2,3],[.035,.045,.055,.085],P.x,P.y,196,.8,.5,P.a||0);   // 수목 VFX 1행 — 완벽 회피 잔상
 effect(P,8,388,.48,0,true);effect(P,4,236,.46,0);effect(P,7,264,.44,0,true);effect(P,1,280,.38,0);
 spark(P,'#ef6a4f',22,270);
 pop(P,'완벽 회피!','#ffe0a8',true,142);
 sound.play('dash');sound.play('rune');
 const max=P.cool[4]||H.dodge;
 P.cd[4]=Math.max(0,(P.cd[4]||0)-max*.5);
 R.justCrit=G.t+2;
 juicePop({name:'완벽 회피!',sub:'대시 50% 회복 · 다음 일격 확정 치명 ×1.6',color:'#e0a34e'});
 return true
}
function juiceJustCrit(){return !!(R&&P&&(R.justCrit||0)>=G.t)}
function juiceJustCritDone(e){
 if(!R)return;
 R.justCrit=0;
 if(e&&!e.dead&&typeof pop==='function')pop(e,'완벽 일격','#ffd98a',true,Math.max(110,e.size*.9+18));
 effect(P,1,300,.34,0);
 sound.play('legend')
}

// ── 6. 초반 45초 친절 보호막 ─────────────────────────────────────────
function earlyGrace(){return !!(R&&!R.endless&&R.t<45)}

// ── 7. 첫 판 4단계 길잡이 ────────────────────────────────────────────
function onboardLoad(){
 if(onboardState)return onboardState;
 let s=null;try{s=JSON.parse(localStorage.getItem(ONBOARD_KEY)||'null')}catch{}
 onboardState=Object.assign({step:1,done:false,skipped:false,lock:false,since:0},s||{});
 if(onboardState.step<1||onboardState.step>4)onboardState.step=1;
 return onboardState
}
function onboardSave(){
 try{localStorage.setItem(ONBOARD_KEY,JSON.stringify({step:onboardState.step,done:onboardState.done,skipped:onboardState.skipped,since:onboardState.since||0}))}catch{}
}
function onboardBind(){
 const el=document.getElementById('onboardChip');
 if(!el||el.dataset.bound)return;
 el.dataset.bound='1';
 el.innerHTML='<i class="obMark" id="obMark"></i><b id="obText"></b><em id="obProg"></em><small id="obStep"></small><button type="button" id="onboardSkip" aria-label="길잡이 건너뛰기">×</button>';
 const b=document.getElementById('onboardSkip');
 if(b)b.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();onboardSkip()},true)
}
function onboardSkip(){
 const o=onboardLoad();o.skipped=true;o.done=true;o.lock=false;onboardSave();
 clearTimeout(onboardTimer);
 const el=document.getElementById('onboardChip');if(el)el.hidden=true;
 sound.play('ui')
}
function onboardStepDone(st){
 const o=onboardLoad();if(o.lock)return;
 o.lock=true;
 const el=document.getElementById('onboardChip');
 if(el)el.classList.add('done');
 const mark=document.getElementById('obMark');if(mark)mark.textContent='✓';
 sound.play('rune');
 clearTimeout(onboardTimer);
 onboardTimer=setTimeout(()=>{
  const oo=onboardLoad();oo.lock=false;
  if(st>=4){oo.done=true;oo.step=4;onboardSave();const c=document.getElementById('onboardChip');if(c)c.hidden=true}
  else{oo.step=st+1;oo.since=Date.now();onboardSave();const c=document.getElementById('onboardChip');if(c){c.classList.remove('done');c.dataset.step=oo.step}}
 },950)
}
function onboardWin(){
 const o=onboardLoad();
 if(o.done||o.skipped)return;
 o.done=true;o.step=4;o.lock=false;onboardSave();
 clearTimeout(onboardTimer);
 const c=document.getElementById('onboardChip');if(c)c.hidden=true
}
function juiceOnboardTick(){
 if(!R||!G||!P)return;
 const o=onboardLoad();
 const el=document.getElementById('onboardChip');if(!el)return;
 if(o.done||o.skipped||R.endless){el.hidden=true;return}
 onboardBind();
 el.hidden=false;
 if(o.lock)return;
 const st=o.step,mark=document.getElementById('obMark'),txt=document.getElementById('obText'),prog=document.getElementById('obProg'),sm=document.getElementById('obStep');
 if(mark)mark.textContent=st;
 if(txt)txt.textContent=ONBOARD_LABELS[st];
 if(prog)prog.textContent=st===1?(Math.min(4,Math.floor(R.gain||0))+'/4'):(st===2&&R.cards?'선택 중':'');
 if(sm)sm.textContent=st+'/4';
 el.dataset.step=st;
 // 단계가 바뀐 직후에는 최소 1.4초 읽을 시간을 주고, 게임 쪽 실제 달성을 폴링한다.
 if(st>1&&Date.now()-(o.since||0)<1400)return;
 let ok=false;
 if(st===1)ok=(R.gain||0)>=4;
 else if(st===2)ok=R.level>=2&&!R.cards;
 else if(st===3)ok=(typeof countAwake==='function'&&countAwake()>0)||((R.reactions?.total||0)>0);
 else if(st===4)ok=R.status==='won'||(R.guardians||0)>0;
 if(ok)onboardStepDone(st)
}

// ── 8. HUD · 틱 ─────────────────────────────────────────────────────
function juiceHud(){
 if(!R||!G)return;
 const dv=document.getElementById('dpsVal');
 if(dv){const d=Math.round(R.dps||0);if(dv.textContent!==String(d))dv.textContent=d}
 const dm=document.getElementById('dpsMeter');
 if(dm)dm.classList.toggle('hot',feverActive()||G.t<(R.boostUntil||0));
 const frame=document.getElementById('feverFrame');
 if(frame&&R.feverLv>0&&G.t<R.feverUntil)frame.classList.add('on')
}
function juiceTick(dt){
 if(!R||!G||!P)return;
 juiceEnsure();
 if(G.combo<=0&&(R.feverPeak||0)>0)R.feverPeak=0;
 if(R.feverLv>0&&G.t>=R.feverUntil){
  R.feverLv=0;
  const frame=document.getElementById('feverFrame');if(frame)frame.classList.remove('on')
 }
 R.dps=juiceDpsNow();
 if(R.dps>(R.peakDps||0))R.peakDps=R.dps;
 if(G.jvfx&&G.jvfx.length){
  for(const v of G.jvfx){if(v.delay>0){v.delay-=dt;continue}v.t-=dt}
  G.jvfx=G.jvfx.filter(v=>v.delay>0||v.t>0)
 }
 if(!(R._juiceT>=0)||G.t-R._juiceT>.1||G.t<R._juiceT){R._juiceT=G.t;juiceHud()}
 juiceOnboardTick();
}
