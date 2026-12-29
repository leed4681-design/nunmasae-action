// Original pre-rendered sample bank + synchronized two-layer procedural score.
// No external audio requests, works under file:// and normal static hosting.
const AUDIO=(()=>{
let ac,master,fxgain,ambience,musicGain,driveGain,buffers={},loops={},musicStarted=false,muted=false,musicOn=true,last={},vol=.8,playing=0,mood='title',intensity=0,duckUntil=0,lastBase=-1,lastDrive=-1;
try{let p=JSON.parse(localStorage.getItem('rico-audio-v1')||'{}');muted=!!p.muted;musicOn=p.musicOn!==false}catch{}
function prefs(){try{localStorage.setItem('rico-audio-v1',JSON.stringify({muted,musicOn}))}catch{}}
function decode(v){let bytes=Uint8Array.from(atob(v),c=>c.charCodeAt(0));return ac.decodeAudioData(bytes.buffer)}
function prepareLoop(b){let n=Math.min(b.length,Math.round(27.6923076923*b.sampleRate));let off=Math.max(0,Math.min(b.length-n,Math.round(.025*b.sampleRate)));let out=ac.createBuffer(b.numberOfChannels,n,b.sampleRate);let fade=Math.round(.009*b.sampleRate);for(let i=0;i<b.numberOfChannels;i++){let src=b.getChannelData(i),dst=out.getChannelData(i);dst.set(src.slice(off,off+n));for(let j=0;j<fade;j++){let mix=j/fade,a=dst[j],z=dst[n-fade+j];dst[j]=a*mix+z*(1-mix)}}return out}
function startMusic(){if(musicStarted||!loops.core||!loops.drive)return;musicStarted=true;let t=ac.currentTime+.04;for(let [id,g] of [['core',musicGain],['drive',driveGain]]){let src=ac.createBufferSource();src.buffer=loops[id];src.loop=true;src.loopEnd=loops[id].duration;src.connect(g);src.start(t)}updateMusic()}
function updateMusic(){if(!ac||!musicGain)return;let base=musicOn?(mood==='play'?.31:mood==='title'?.18:mood==='pause'?.055:0):0;let drive=musicOn&&mood==='play'?.32*intensity:0;let t=ac.currentTime;if(t<duckUntil)base*=.63;if(Math.abs(base-lastBase)>.007){musicGain.gain.cancelScheduledValues(t);musicGain.gain.setTargetAtTime(base,t,.18);lastBase=base}if(Math.abs(drive-lastDrive)>.012){driveGain.gain.cancelScheduledValues(t);driveGain.gain.setTargetAtTime(drive,t,.2);lastDrive=drive}}
function init(){try{
 if(ac){if(ac.state==='suspended')ac.resume();return}
 ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=muted?0:vol;let comp=ac.createDynamicsCompressor();comp.threshold.value=-13;comp.ratio.value=3.2;comp.attack.value=.008;comp.release.value=.16;master.connect(comp);comp.connect(ac.destination);fxgain=ac.createGain();fxgain.gain.value=.9;fxgain.connect(master);musicGain=ac.createGain();driveGain=ac.createGain();musicGain.gain.value=0;driveGain.gain.value=0;musicGain.connect(master);driveGain.connect(master);
 ac.resume();for(let [k,v] of Object.entries(SOUND_BANK))decode(v).then(b=>buffers[k]=b).catch(()=>{});for(let [k,v] of Object.entries(MUSIC_BANK))decode(v).then(b=>{loops[k]=prepareLoop(b);startMusic()}).catch(()=>{});
 // Quiet non-musical machine-room ambience: low moving air, not a test oscillator.
 let n=ac.sampleRate*2,buf=ac.createBuffer(1,n,ac.sampleRate),a=buf.getChannelData(0),z=0;for(let i=0;i<n;i++){z=(z+.02*(Math.random()*2-1))/.99;z*=.985;a[i]=Math.max(-1,Math.min(1,z*4))}let src=ac.createBufferSource();src.buffer=buf;src.loop=true;let f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=180;let g=ac.createGain();g.gain.value=.028;src.connect(f);f.connect(g);g.connect(master);src.start();ambience=g;
 }catch(e){}}
function play(k,opts={}){if(!ac||!buffers[k]||muted||ac.state==='suspended'||playing>24)return;let t=ac.currentTime;if(last[k]&&t-last[k]<(k==='wall'?.085:k==='hit'?.043:.04))return;last[k]=t;let source=ac.createBufferSource(),g=ac.createGain();source.buffer=buffers[k];source.playbackRate.value=opts.rate||(.94+Math.random()*.12);g.gain.value=opts.gain??1;source.connect(g);g.connect(fxgain);playing++;source.onended=()=>playing--;source.start();if(['blast','jackpot','vault','damage'].includes(k)){duckUntil=t+.2;updateMusic()}return true}
function toggle(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:vol,ac.currentTime,.02);prefs();return !muted}
function toggleMusic(){musicOn=!musicOn;prefs();updateMusic();return musicOn}
function setMood(v){if(mood!==v){mood=v;updateMusic();if(ambience)ambience.gain.setTargetAtTime(v==='silence'?0:.028,ac.currentTime,.15)}}
function tension(value){value=Math.max(0,Math.min(1,value));intensity=intensity*.6+value*.4;updateMusic()}
function state(){return {initialized:!!ac,decoded:Object.keys(buffers).length,musicDecoded:Object.keys(loops).length,musicStarted,context:ac?.state||'none',muted,musicOn,mood,playing}}
return{init,play,toggle,toggleMusic,setMood,tension,state}
})();
