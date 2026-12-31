'use strict';
/* 《한계선 · 심장이 내리는 밤》 v4.2.0 — 성우 음성 (선민 프롤로그 · 수문장 등장 · 엔딩)
   sound.js가 만든 Web Audio 그래프(AudioContext · master gain · ambient 정책)를 그대로 쓴다.
   AudioBufferSourceNode만 사용하며 new Audio()나 <audio> 요소는 쓰지 않는다(iPhone 무음 스위치 호환).
   오디오가 아직 잠겨 있거나 파일을 읽지 못하면 아무 일 없이 조용히 지나간다.
   켜짐/꺼짐은 localStorage(hangyeseon_voice_v1)에 남고 기본은 켜짐이다. */
const voice=(()=>{
 const VOICE_KEY='hangyeseon_voice_v1';
 const tracks={hero:[0,1,2,3],boss:[0,1,2,3,4,5],ending:['ending']};
 const bank=new Map(),pending=new Map(),failed=new Set();
 let saved=read(VOICE_KEY);
 let enabled=!(saved&&saved.on===false);     // 기본 ON
 let current=null,seq=0;
 function remember(){try{write(VOICE_KEY,{on:enabled})}catch{}}
 function audio(){try{return typeof sound!=='undefined'&&sound.context?sound.context():null}catch{return null}}
 function trackName(kind,index){
  if(kind==='ending')return 'ending';
  const list=tracks[kind];
  return list&&list.includes(index)?kind+'_'+index:null
 }
 function load(n){
  if(bank.has(n))return Promise.resolve(bank.get(n));
  if(pending.has(n))return pending.get(n);
  const job=(async()=>{
   try{
    const ctx=audio();if(!ctx||typeof fetch!=='function')return null;
    const res=await fetch('./assets/voice/'+n+'.mp3');
    if(!res.ok)throw Error('voice '+res.status);
    const data=await res.arrayBuffer();
    const buf=await ctx.decodeAudioData(data);
    bank.set(n,buf);failed.delete(n);return buf
   }catch{failed.add(n);return null}
   finally{pending.delete(n)}
  })();
  pending.set(n,job);return job
 }
 function duck(on){try{if(typeof sound!=='undefined'&&sound.voice)sound.voice(on)}catch{}}
 function stop(fade=.06){
  if(!current)return;
  const node=current;current=null;
  try{
   const ctx=audio();
   if(ctx&&node.gain){node.gain.gain.cancelScheduledValues(ctx.currentTime);node.gain.gain.setTargetAtTime(0,ctx.currentTime,.035)}
   node.src.stop(ctx?ctx.currentTime+fade:0)
  }catch{}
  duck(false)
 }
 async function play(kind,index=0){
  const mine=++seq;
  try{
   if(!enabled)return false;
   const n=trackName(kind,index);if(!n)return false;
   const ctx=audio();if(!ctx||ctx.state!=='running')return false;   // 사용자 제스처로 열리기 전에는 조용히 지나간다
   if(typeof document!=='undefined'&&document.hidden)return false;
   stop(0);                                                          // 앞 음성이 남아 있으면 끊고 새로 읽는다(겹침 방지)
   const buf=await load(n);
   if(!buf||mine!==seq||!enabled)return false;
   const live=audio();if(!live||live!==ctx||live.state!=='running')return false;
   const bus=typeof sound.voiceBus==='function'?sound.voiceBus():null;if(!bus)return false;
   const src=live.createBufferSource(),gainNode=live.createGain();
   src.buffer=buf;src.connect(gainNode);gainNode.connect(bus);gainNode.gain.value=.86;
   const node={src,gain:gainNode,name:n};current=node;
   src.onended=()=>{
    if(current===node){current=null;duck(false)}
    try{src.disconnect();gainNode.disconnect()}catch{}
   };
   duck(true);src.start();
   return true
  }catch{return false}
 }
 function toggle(force){
  enabled=typeof force==='boolean'?force:!enabled;
  remember();
  if(!enabled)stop(0);
  return enabled
 }
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(0)});
 return {play,stop,toggle,on:()=>enabled,label:()=>enabled?'성우 켜짐':'성우 꺼짐',
  status:()=>({on:enabled,playing:!!current,ctx:audio()?.state||'none',bus:!!(typeof sound!=='undefined'&&sound.voiceBus&&sound.voiceBus()),
   loaded:[...bank.keys()],failed:[...failed],pending:[...pending.keys()]})}
})();
function voicePlay(kind,index=0){try{return voice.play(kind,index)}catch{return false}}
function voiceStop(){try{voice.stop(0)}catch{}}
function voiceOn(){return typeof voice!=='undefined'&&voice.on()}
function voiceLabel(){return voiceOn()?'성우 켜짐':'성우 꺼짐'}
function voiceAction(a){
 if(a!=='voiceToggle')return false;
 if(typeof voice!=='undefined'){
  voice.toggle();
  if(modal==='config')config();
  else if(modal==='storyScene'&&typeof storyPrologueDraw==='function'&&storyPrologueRace!=null)storyPrologueDraw()
 }
 return true
}
