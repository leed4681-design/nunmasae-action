'use strict';
// Music and weather play via Web Audio buffers so iOS respects the hardware mute/silent switch.
const sound=(()=>{
 let ctx,fx,air,enabled=false,boss=false,tracks=[],last={},nodes=[];
 function setAmbient(){
  try{if('audioSession' in navigator)navigator.audioSession.type='ambient'}catch{}
 }
 setAmbient();
 function unlock(){
  setAmbient();
  if(enabled){if(ctx?.state==='suspended')ctx.resume().catch(()=>{});mix();return}
  enabled=true;
  try{
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   const comp=ctx.createDynamicsCompressor();comp.connect(ctx.destination);
   fx=ctx.createGain();fx.gain.value=opts.sound/100;fx.connect(comp);
   air=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
   let data=air.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }catch{ctx=null}
  const names=['road','tower','wind'];
  if(ctx&&location.protocol!=='file:'){
   tracks=names.map(name=>{
    const g=ctx.createGain();g.gain.value=0;g.connect(ctx.destination);
    const entry={name,g,src:null,buf:null,ready:false};
    fetch('./assets/audio/'+name+'.mp3')
     .then(r=>r.arrayBuffer())
     .then(ab=>ctx.decodeAudioData(ab))
     .then(buf=>{
      entry.buf=buf;entry.ready=true;
      if(!document.hidden){
       const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.connect(g);s.start(0);entry.src=s;
      }
      mix();
     }).catch(()=>{});
    return entry;
   });
  }else{
   // file:// fallback
   tracks=names.map(name=>{
    let a=new Audio('./assets/audio/'+name+'.mp3');a.loop=true;a.volume=0;
    a.play().catch(()=>{});return {name,el:a};
   });
  }
  mix();
 }
 function mix(){
  if(!enabled)return;
  if(ctx)fx.gain.value=opts.sound/100;
  const vol=opts.music/100*(modal?.5:1);
  tracks.forEach((t,i)=>{
   let v=[boss?0:vol,boss?vol*.68:0,opts.sound/100*.55][i];
   if(t.g&&ctx){
    if(document.hidden){
     t.g.gain.setTargetAtTime(0,ctx.currentTime,.08);
    }else{
     if(t.ready&&!t.src){
      try{const s=ctx.createBufferSource();s.buffer=t.buf;s.loop=true;s.connect(t.g);s.start(0);t.src=s;}catch{}
     }
     t.g.gain.setTargetAtTime(v,ctx.currentTime,.32);
    }
   }else if(t.el){
    t.el.volume=v;
    if(document.hidden)t.el.pause();else if(t.el.paused)t.el.play().catch(()=>{});
   }
  })
 }
 document.addEventListener('visibilitychange',()=>{
  if(!enabled)return;
  if(document.hidden){if(ctx?.state==='running')ctx.suspend().catch(()=>{})}
  else{setAmbient();if(ctx?.state==='suspended')ctx.resume().catch(()=>{})}
  mix();
 });
 function tone(hz,to,len,gain,type='sine',delay=0){
  const t=ctx.currentTime+delay,src=ctx.createOscillator(),env=ctx.createGain();
  src.type=type;src.frequency.setValueAtTime(hz,t);src.frequency.exponentialRampToValueAtTime(to,t+len);
  env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(gain,t+.006);env.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.connect(env);env.connect(fx);src.start(t);src.stop(t+len+.02)
 }
 function noise(start,end,len,v,delay=0,q=.8){
  const t=ctx.currentTime+delay,src=ctx.createBufferSource(),env=ctx.createGain(),f=ctx.createBiquadFilter();
  src.buffer=air;src.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(start,t);f.frequency.exponentialRampToValueAtTime(end,t+len);
  env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(v,t+Math.min(.035,len/4));env.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.connect(f);f.connect(env);env.connect(fx);src.start(t,Math.random()*.4);src.stop(t+len+.01)
 }
 function bell(base,duration,vol,delay=0){
  [1,2.012,2.74,4.07,5.16].forEach((n,i)=>tone(base*n,base*n*.999,duration/(1+i*.32),vol/(1+i*1.1),'sine',delay));
 }
 function play(s,k=1){
  if(!ctx||!opts.sound)return;
  if((last[s]??-1)+.045>ctx.currentTime)return;
  last[s]=ctx.currentTime;
  switch(s){
   case 'ui':tone(450,230,.08,.15);noise(3600,900,.12,.14);break;
   case 'blade':noise(rand(900,1700),6400,.18,.5);noise(5100,420,.22,.42,.043);tone(520,115,.16,.12,'triangle');break;
   case 'hit':tone(rand(140,200),43,.19,.63);noise(1630,120,.17,.8);noise(4500,2730,.065,.33);break;
   case 'heavy':tone(125,29,.51,.9);tone(220,48,.24,.38,'triangle');noise(1250,73,.58,1.25);noise(3800,520,.23,.52);break;
   case 'fire':noise(400,6200,.24,.55);noise(2100,170,.68,.93,.043);tone(290,47,.49,.38);break;
   case 'venom':noise(6530,960,.43,.44,0,3);tone(700,160,.32,.11,'triangle');break;
   case 'step':noise(1620,260,.26,.29);break;
   case 'dash':noise(3800,300,.38,.76);tone(255,52,.24,.18);break;
   case 'hurt':tone(104,31,.36,.47,'triangle');noise(1160,110,.29,.64);break;
   case 'loot':bell(575+k*145,.52,.16);if(k>=2)bell(1300,.74,.09,.08);break;
   case 'legend':noise(7300,1700,.48,.6);bell(1250,2.7,.45);bell(1875,2,.21,.07);bell(625,2.9,.28,.15);break;
   case 'take':bell(628,.32,.18);noise(2000,400,.12,.23);break;
   case 'drink':tone(420,850,.23,.22);tone(620,1150,.38,.18,'sine',.11);break;
   case 'forge':noise(4700,740,.39,.87);bell(385,1.45,.42);tone(125,51,.29,.44);break;
   case 'boss':bell(85,3,.64);noise(540,68,1.9,.55);break;
   case 'warn':tone(128,300,.42,.18,'triangle');noise(300,900,.6,.24);break;
   case 'level':bell(440,1.25,.26);bell(660,1.65,.18,.17);bell(882,1.9,.13,.29);break;
  }
 }
 return {unlock,play,mix,fight(b){boss=b;mix()}};
})();
