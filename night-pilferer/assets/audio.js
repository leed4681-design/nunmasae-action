'use strict';
// Original instrumental cues and effect assets; no external playback dependencies.
const Sound=(()=>{
 let ctx=null,master=null,limiter=null,activated=false,sfxOn=true,musicOn=true,bgm=null,nativeMusic=null,sfxLevel=1,musicLevel=1;
 let buffers={},loads={},nativePools={},musicBuffers={},musicLoads={},desired='menu',playing='',pending='',generation=0;
 let lastError='',effectsPlayed=0,cueChanges=0,musicLRU=[],musicSeen=new Set(),peakDecodedBytes=0;
 const names=['select','chain','attack','block','coin','heal','bomb','hurt','win','lose','click','phase','skill','synergy'];
 const cues={menu:'music-menu.mp3',combat:'music.mp3',boss:'music-boss.mp3',deep:'music-deep.mp3'},viaFile=location.protocol==='file:';
 function init(){
  if(!activated||(!sfxOn&&!musicOn))return;
  try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=.72;if(ctx.createDynamicsCompressor){limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-11;limiter.knee.value=12;limiter.ratio.value=7;limiter.attack.value=.004;limiter.release.value=.15;master.connect(limiter);limiter.connect(ctx.destination)}else master.connect(ctx.destination)}
   if(ctx.state!=='running')ctx.resume().catch(e=>{lastError=String(e?.name||'resume')});
  }catch(e){lastError=String(e?.name||'context')}
 }
 function activate(){activated=true;init();if(sfxOn)preload();if(musicOn)music(desired)}
 function file(n){return 'assets/sfx/'+n+'.mp3'}
 async function decode(url){let r=await fetch(url,{cache:'force-cache'});if(!r.ok)throw Error(String(r.status));return ctx.decodeAudioData(await r.arrayBuffer())}
 function load(n){if(viaFile||!ctx)return Promise.resolve(null);if(buffers[n])return Promise.resolve(buffers[n]);if(!loads[n])loads[n]=decode(file(n)).then(b=>buffers[n]=b).catch(e=>{lastError='effect:'+n+':'+(e?.name||'load');delete loads[n];return null});return loads[n]}
 function nativeEffect(n,rate){try{let pool=nativePools[n]||(nativePools[n]=Array.from({length:n==='select'?5:3},()=>{let a=new Audio(file(n));a.preload='auto';return a}));let a=pool.find(x=>x.paused||x.ended)||pool[0];a.currentTime=0;a.playbackRate=rate;a.volume=(n==='select'?.28:.46)*sfxLevel;a.play().then(()=>effectsPlayed++).catch(e=>lastError='effect:'+n+':'+(e?.name||'native'))}catch(e){lastError='effect:'+n+':'+(e?.name||'native')}}
 function play(n,rate=1){if(!activated||!sfxOn||!names.includes(n)||document.hidden)return;init();if(!ctx||viaFile){nativeEffect(n,rate);return}let b=buffers[n];if(!b){load(n);nativeEffect(n,rate);return}try{let source=ctx.createBufferSource(),g=ctx.createGain();source.buffer=b;source.playbackRate.value=rate;g.gain.value=(n==='select'?.56:n==='chain'?.82:1)*sfxLevel;source.connect(g);let pan=null;if(ctx.createStereoPanner){pan=ctx.createStereoPanner();pan.pan.value=n==='attack'?.24:n==='hurt'?-0.23:n==='block'?-0.14:n==='coin'?.10:0;g.connect(pan);pan.connect(master)}else g.connect(master);source.onended=()=>{try{source.disconnect();g.disconnect();pan?.disconnect()}catch{}};source.start();effectsPlayed++}catch{nativeEffect(n,rate)}}
 function preload(){if(!activated||!sfxOn||viaFile)return;names.forEach(load)}
 function decodedBytes(){return [...Object.values(buffers),...Object.values(musicBuffers)].reduce((n,b)=>n+b.length*b.numberOfChannels*4,0)}
 function touchCue(k){musicLRU=musicLRU.filter(x=>x!==k);musicLRU.push(k)}
 function trimCues(){peakDecodedBytes=Math.max(peakDecodedBytes,decodedBytes());while(Object.keys(musicBuffers).length>2){let k=musicLRU.find(x=>musicBuffers[x]&&x!==playing&&x!==desired);if(!k)break;delete musicBuffers[k];delete musicLoads[k];musicLRU=musicLRU.filter(x=>x!==k)}}
 function loadCue(kind){if(musicBuffers[kind]){touchCue(kind);return Promise.resolve(musicBuffers[kind])}if(!musicLoads[kind])musicLoads[kind]=decode('assets/'+cues[kind]).then(b=>{musicBuffers[kind]=b;musicSeen.add(kind);touchCue(kind);delete musicLoads[kind];trimCues();return b}).catch(e=>{lastError='music:'+kind+':'+(e?.name||'load');delete musicLoads[kind];return null});return musicLoads[kind]}
 function stopWeb(fade=.22){if(!bgm)return;try{let old=bgm,now=ctx.currentTime;old.gain.gain.cancelScheduledValues(now);old.gain.gain.setValueAtTime(old.gain.gain.value,now);old.gain.gain.linearRampToValueAtTime(0,now+fade);old.source.stop(now+fade+.03)}catch{}bgm=null}
 function stopNative(){if(nativeMusic)try{nativeMusic.pause();nativeMusic.removeAttribute('src');nativeMusic.load()}catch{}nativeMusic=null}
 function fallbackCue(kind,token){if(token!==generation||!musicOn||!activated)return;pending=kind;try{let a=nativeMusic||new Audio();a.pause();a.src='assets/'+cues[kind];nativeMusic=a;a.loop=true;a.preload='auto';a.volume=(kind==='menu'?.28:.32)*musicLevel;a.play().then(()=>{if(a===nativeMusic&&token===generation){playing=kind;pending='';cueChanges++}}).catch(e=>{if(a===nativeMusic&&token===generation){pending='';playing='';lastError='music:'+kind+':'+(e?.name||'native')}})}catch(e){pending='';lastError='music:'+kind+':'+(e?.name||'native')}}
 function music(kind=desired){
  if(!cues[kind])kind='combat';if(kind!==desired){desired=kind;generation++;pending=''}
  if(!activated||!musicOn||document.hidden)return;
  init();if((playing===kind&&(bgm||nativeMusic))||pending===kind)return;
  const token=++generation;
  if(!ctx||viaFile){fallbackCue(kind,token);return}
  pending=kind;loadCue(kind).then(b=>{
   if(token!==generation||!musicOn)return;pending='';
   if(!b){fallbackCue(kind,token);return}if(playing===kind&&bgm)return;
   try{stopWeb(.38);stopNative();let source=ctx.createBufferSource(),g=ctx.createGain();source.buffer=b;source.loop=true;let now=ctx.currentTime;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(cueGain(kind),now+.42);source.connect(g);g.connect(master);source.onended=()=>{try{source.disconnect();g.disconnect()}catch{}};source.start();bgm={source,gain:g};playing=kind;touchCue(kind);trimCues();cueChanges++}catch(e){lastError='music:'+kind+':'+(e?.name||'start');fallbackCue(kind,token)}
  })
 }
 function cueGain(k){return (k==='menu'?.36:k==='boss'?.45:.40)*musicLevel}
 function levels(s,m){sfxLevel=Math.max(0,Math.min(1,Number.isFinite(s)?s/100:1));musicLevel=Math.max(0,Math.min(1,Number.isFinite(m)?m/100:1));if(bgm&&ctx)try{let g=bgm.gain.gain,now=ctx.currentTime;g.cancelScheduledValues(now);g.setTargetAtTime(cueGain(playing),now,.035)}catch{}if(nativeMusic)try{nativeMusic.volume=(playing==='menu'?.28:.32)*musicLevel}catch{}for(let [k,pool] of Object.entries(nativePools))for(let a of pool)try{a.volume=(k==='select'?.28:.46)*sfxLevel}catch{}}
 function settings(s,m,doActivate=false){sfxOn=!!s;musicOn=!!m;if(doActivate)activated=true;
  if(!musicOn){generation++;pending='';stopWeb(.13);stopNative();playing=''}
  if(!sfxOn)for(let pool of Object.values(nativePools))for(let a of pool)try{a.pause()}catch{}
  if(activated&&(sfxOn||musicOn)){init();if(sfxOn)preload();if(musicOn)music(desired)}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){ctx?.suspend?.().catch(()=>{});nativeMusic?.pause();for(let pool of Object.values(nativePools))for(let a of pool)try{a.pause()}catch{}}else if(activated){init();if(musicOn){if(nativeMusic)nativeMusic.play().catch(()=>{});else music(desired)}}});
 function status(){return {activated,sfxOn,musicOn,sfxVolume:Math.round(sfxLevel*100),musicVolume:Math.round(musicLevel*100),context:ctx?.state||'none',backend:viaFile||!ctx?'native':'web-audio',playing,pending,desired,effectsDecoded:Object.keys(buffers).length,cuesDecoded:musicSeen.size,cuesResident:Object.keys(musicBuffers).length,decodedBytes:decodedBytes(),peakDecodedBytes,effectsPlayed,cueChanges,lastError}}
 return{init,activate,play,music,preload,settings,levels,status};
})();
globalThis.Sound=Sound;
