'use strict';
// v4.6.1 — 전투를 멈추지 않는 알림 한 줄기.
// 화면 중앙(세로 35%~68%)을 비우고 상단 안전 띠에 한 번에 하나만 띄운다.
// 주인(owner)은 kind 문자열(intro · story · meta · rx)로, 시간이 지나면 스스로 비운다.
const uRail=(()=>{
 let owner='',until=0,timer=0;
 const now=()=>performance.now();
 function busy(kind){
  if(!owner||now()>=until){owner='';return false}
  return owner!==kind
 }
 function claim(kind,ms){
  const t=now();
  if(owner===kind&&t<until)until=Math.max(until,t+ms);
  else{owner=kind;until=t+ms}
  clearTimeout(timer);
  timer=setTimeout(()=>{if(now()>=until){owner='';until=0}},Math.max(0,until-t+20))
 }
 function release(kind){if(!kind||owner===kind){owner='';until=0;clearTimeout(timer)}}
 function ownerKind(){return now()<until?owner:''}
 return {busy,claim,release,owner:ownerKind,now}
})();
function railBusy(kind){return uRail.busy(kind)}
function railClaim(kind,ms){uRail.claim(kind,ms)}
function railRelease(kind){uRail.release(kind)}
function railOwner(){return uRail.owner()}
// 막이 열리면 알림 줄기는 비운다(패널 뒤로 숨은 알림이 다음 알림을 막지 않게).
function railReset(){uRail.release();railIntroPhase=0;railIntroUntil=0}
// ── 시작 문구(제1막 · 경계숲) ───────────────────────────────────────────
let railIntroPhase=0,railIntroUntil=0;
function railIntroReset(){railIntroPhase=0;railIntroUntil=0}
function railIntro(text){
 if(!text||railIntroPhase===2)return '';
 const t=performance.now();
 if(railIntroPhase===1&&t>=railIntroUntil){railIntroPhase=2;return ''}
 if(railIntroPhase===0){
  if(uRail.busy('intro'))return '';
  railIntroPhase=1;railIntroUntil=t+1500;uRail.claim('intro',1500)
 }
 return text
}
function railTick(){if(typeof synRailFlush==='function')synRailFlush()}
