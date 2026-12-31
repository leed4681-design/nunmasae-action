'use strict';
// Every audible voice uses AudioBufferSourceNode. Set the ambient policy before starting the graph.
const sound=(()=>{
 const music=['road','night','flood','boss'];
 const sfx=['blade','heavy','hit','fire','ignite','whisper','loot','legend','bosscry','dash'];
 const bank=new Map(), pending=new Map(),last={},failures=new Set(),voices=new Set();
 const local=location.protocol==='file:';
 let ctx,master,fx,ambience,current,weather,activeBoss=false,away=document.hidden,pack,stamp=0,duck=false;
 function policy(){
  try{if(navigator.audioSession&&navigator.audioSession.type!=='ambient')navigator.audioSession.type='ambient'}catch{}
 }
 policy();
 function localBank(){
  if(pack)return pack;
  return pack=new Promise((resolve,reject)=>{
   const el=document.createElement('script');el.src='./assets/file-playback.js';
   el.onload=()=>resolve(window.fileAudio);el.onerror=reject;document.head.append(el)
  })
 }
 async function get(name){
  if(bank.has(name))return bank.get(name);
  if(pending.has(name))return pending.get(name);
  const promise=(async()=>{
   try{
    const url=local?'data:audio/mpeg;base64,'+(await localBank())[name]:'./assets/mix/'+name+'.mp3';
    const response=await fetch(url);
    if(!response.ok)throw Error('audio');
    const data=await response.arrayBuffer();
    const buf=await ctx.decodeAudioData(data);
    bank.set(name,buf);failures.delete(name);
    return buf
   }catch{failures.add(name);return null}finally{pending.delete(name)}
  })();
  pending.set(name,promise);return promise
 }
 function chosen(){return activeBoss?'boss':mode==='play'&&G?.darkMusic?'night':mode==='play'&&S?.zone>=3?'flood':'road'}
 function gain(param,v,t=.1){param.setTargetAtTime(v,ctx.currentTime,t)}
 function loop(name,buffer,dest){
  let src=ctx.createBufferSource(),out=ctx.createGain();
  src.buffer=buffer;src.loop=true;src.connect(out);out.gain.value=0;out.connect(dest);
  src.onended=()=>{src.disconnect();out.disconnect()};
  src.start();return {src,out,name}
 }
 function musicLevel(){
  if(!current)return;
  const base=opts.music*.008*(modal?.51:1)*(current.name==='boss'?1.13:current.name==='night'?.75:1);
  gain(current.out.gain,base*(duck?.36:1),duck?.14:.34)
 }
 function mix(){
  if(!ctx)return;
  const tok=++stamp,want=chosen();
  gain(fx.gain,opts.sound*.01,.04);
  gain(ambience.gain,opts.sound*.0017*(modal?.45:1),.33);
  if(!weather)get('wind').then(buf=>{
   if(!buf||weather)return;
   weather=loop('wind',buf,ambience);gain(weather.out.gain,1,.75)
  });
  if(current?.name===want){musicLevel();return}
  get(want).then(buf=>{
   if(!buf||tok!==stamp||want!==chosen()||current?.name===want)return;
   const old=current;current=loop(want,buf,master);musicLevel();
   if(old){
    gain(old.out.gain,0,.25);old.src.stop(ctx.currentTime+1.8);
    for(let n of music)if(n!==want&&n!==old.name)bank.delete(n)
   }
  })
 }
 function background(v){
  away=!!v;if(!ctx)return;
  if(away){
   master.gain.cancelScheduledValues(ctx.currentTime);master.gain.value=0;
   voices.forEach(s=>{try{s.stop()}catch{}});
   ctx.suspend().catch(()=>{})
  }else{
   policy();if(ctx.state!=='running')ctx.resume().catch(()=>{});
   gain(master.gain,1,.09);mix()
  }
 }
 function unlock(){
  if(ctx){
   if(!document.hidden&&(away||ctx.state!=='running'))background(false);
   return
  }
  policy();
  try{
   ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
   const comp=ctx.createDynamicsCompressor();comp.threshold.value=-13;comp.knee.value=14;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;
   master=ctx.createGain();master.connect(comp);comp.connect(ctx.destination);
   fx=ctx.createGain();fx.connect(master);ambience=ctx.createGain();ambience.connect(master);
   if(!document.hidden)ctx.resume().catch(()=>{});
   for(let n of sfx)get(n);mix()
  }catch{ctx=null}
 }
 function one(name,vol=1,rate=1,pan=0,delay=0,offset=0,len=0){
  const buf=bank.get(name);if(!buf||away||document.hidden||voices.size>33)return;
  const node=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime+delay;
  node.buffer=buf;node.playbackRate.value=rate;node.connect(g);
  let stereo=ctx.createStereoPanner?.();
  if(stereo){stereo.pan.value=pan;g.connect(stereo);stereo.connect(fx)}else g.connect(fx);
  const duration=Math.min((buf.duration-offset)/rate,len||999);
  if(duration<=0)return;
  g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+duration*.69);g.gain.linearRampToValueAtTime(0,t+duration);
  voices.add(node);node.onended=()=>{voices.delete(node);g.disconnect();stereo?.disconnect();node.disconnect()};
  node.start(t,offset);node.stop(t+duration+.01)
 }
 function play(n,k=0){
  if(!ctx||!opts.sound||away||document.hidden)return;
  let t=ctx.currentTime;
  if((last[n]??-5)+(n==='hit'?.059:n==='legend'?.55:.04)>t)return;
  last[n]=t;
  const p=rand(-.38,.38),v=rand(.94,1.09);
  switch(n){
   case 'ui':one('loot',.27,1.25,0,0,0,.115);break;
   case 'blade':one('blade',.89,v,p);one('dash',.42,.88,-p,.027,0,.25);break;
   case 'heavy':one('heavy',.82,v*.83,p);one('fire',.55,.67,-p,.018,0,.74);one('hit',.67,.62);break;
   case 'hit':one('hit',.75,v,p,0,0,.29);break;
   case 'venom':one('dash',.54,.73,p);one('hit',.68,1.18,-p,.052);one('ignite',.86,1.27,p,.09,0,.43);one('whisper',.26,2.18,-p,.025,.68,.43);break;
   case 'fire':one('fire',.84,v,p);one('dash',.44,.64,-p);break;
   case 'ignite':one('ignite',1,.97);one('fire',.54,1.44,0,.12,0,.94);break;
   case 'whisper':one('whisper',opts.relax?.22:.54,.95,p);one('whisper',.26,.74,-p,.61);break;
   case 'boss':one('bosscry',1.1,.92);one('fire',.49,.7,0,.12);break;
   case 'warn':one('bosscry',.38,1.55,0,0,0,.54);break;
   case 'legend':one('legend',1.14);one('bosscry',.73,1.26,0,.02);one('legend',.47,.72,-.33,.13);break;
   case 'hurt':one('hit',.96,.64);one('dash',.61,.65,p);break;
   case 'rune':one('loot',.54,1.3,-.18);one('legend',.46,1.44,.15,.09,.24,.99);break;
   case 'inscribe':one('ignite',.38,1.42);one('loot',.54,.94,-.23,.04);one('legend',.52,1.23,.19,.16,.43,1.1);break;
   case 'forge':one('heavy',.79,1.17);one('loot',.37,.77,0,.14);break;
   case 'dash':one('dash',.92,v,p);break;
   case 'loot':one('loot',.47,.79+.22*k,p);break;
   case 'take':one('loot',.37,1.49,p,0,0,.28);break;
   case 'drink':one('ignite',.68,.71);one('legend',.27,1.32,0,.14,.39,1);break;
   case 'level':one('legend',.6,1.31);one('loot',.46,1.13);break
  }
 }
 function status(){return {track:current?.name,ambient:weather?.name,state:ctx?.state,ready:bank.size,errors:[...failures]}}
 // v4.2.0 성우 음성(voice.js) — 같은 그래프의 master로 내보내고, 재생 동안 배경 음악만 잠시 낮춘다.
 function voice(on=true){duck=!!on;musicLevel()}
 return {unlock,play,mix,status,background,fight(b){activeBoss=b;mix()},voice,voiceBus(){return master||null},context(){return ctx||null}}
})();
