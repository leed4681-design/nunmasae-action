// Original orchestral recording + sampled steel and roar. Every impact has a short dry
// transient and a separate send into a synthesized stereo stone-vault impulse response.
export class Sound {
 constructor(){
  this.buffers={};this.on=true;this.volume=.57;this.music=.47;this.running=false;this.stage=0
  this.files=['steel','roar','eclipse'].map(n=>fetch('audio/'+n+'.mp3').then(r=>r.arrayBuffer()).then(ab=>({n,ab})).catch(()=>null))
 }
 init(){
  if(this.c){if(this.c.state==='suspended')this.c.resume().catch(()=>{});return}
  if(!(window.AudioContext||window.webkitAudioContext))return
  const c=this.c=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
  this.c.resume().catch(()=>{})
  const end=c.createDynamicsCompressor()
  end.threshold.value=-9;end.knee.value=14;end.attack.value=.003;end.release.value=.16;end.ratio.value=6;end.connect(c.destination)
  this.master=this.gain(this.on?this.volume:0,end);this.fx=this.gain(.82,this.master);this.bgm=this.gain(0,this.master)
  const impulse=c.createBuffer(2,Math.floor(c.sampleRate*1.75),c.sampleRate)
  for(let j=0;j<2;j++){
   let a=impulse.getChannelData(j)
   for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,4.1)*(i<.019*c.sampleRate?.05:1)
  }
  this.room=c.createConvolver();this.room.buffer=impulse;this.room.connect(this.gain(.35,this.fx))
  this.noise=c.createBuffer(2,Math.floor(c.sampleRate*3.71),c.sampleRate)
  for(let j=0;j<2;j++){let a=this.noise.getChannelData(j);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  this.files.forEach(async promise=>{
   const data=await promise
   if(!data)return
   try{
    let b=await c.decodeAudioData(data.ab);this.buffers[data.n]=b
    if(data.n==='eclipse'){
     // Equal-power overlap at the seam eliminates the click of a hard cut.
     const l=Math.floor(b.sampleRate*.21),n=b.length-l
     for(let j=0;j<b.numberOfChannels;j++){
      const v=b.getChannelData(j)
      for(let i=0;i<l;i++){const p=i/l*Math.PI*.5;v[n+i]=v[n+i]*Math.cos(p)+v[i]*Math.sin(p)}
     }
     const s=this.track=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=l/b.sampleRate;s.loopEnd=b.duration;s.connect(this.bgm);s.start();this.mix()
    }
   }catch{}
  })
  for(let i=0;i<2;i++){
   const src=c.createBufferSource(),filter=c.createBiquadFilter()
   src.buffer=this.noise;src.loop=true;src.playbackRate.value=i?.71:1;filter.type=i?'bandpass':'lowpass';filter.frequency.value=i?4280:240
   src.connect(filter);filter.connect(this.gain(i?.021:.145,this.fx));src.start()
  }
 }
 gain(v,dest){let g=this.c.createGain();g.gain.value=v;g.connect(dest);return g}
 mix(running=this.running,stage=this.stage,phase=this.phase||1){
  Object.assign(this,{running,stage,phase});if(!this.c)return
  const t=this.c.currentTime
  this.master.gain.setTargetAtTime(this.on?this.volume:0,t,.045)
  this.bgm.gain.setTargetAtTime(this.running?this.music*(phase===2?1.17:1):0,t,.26)
  if(this.track)this.track.playbackRate.setTargetAtTime([.934,1,1.049][stage]+(phase-1)*.042,t,.72)
 }
 // Millisecond transients are scheduled on the Web Audio clock, independent of frames.
 burst(type,hz,to,amp,delay,dur,pan=0,attack=.005,verb=.24){
  let c=this.c,t=c.currentTime+delay,src=c.createBufferSource(),filter=c.createBiquadFilter()
  if(type==='sine'||type==='triangle'){src=c.createOscillator();src.type=type;filter=src}
  else{src.buffer=this.noise;filter.type=type;filter.Q.value=.92;src.connect(filter)}
  filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(to,t+dur)
  const stereo=c.createStereoPanner();stereo.pan.value=pan;stereo.connect(this.fx);stereo.connect(this.gain(verb,this.room))
  const ampNode=this.gain(0,stereo);filter.connect(ampNode)
  const v=ampNode.gain;v.setValueAtTime(0,t);v.linearRampToValueAtTime(amp,t+attack);v.exponentialRampToValueAtTime(.00012,t+dur)
  src.start(t,src.buffer?Math.random():0);src.stop(t+dur+.004)
 }
 sample(n,amp,rate=1,delay=0){
  const b=this.buffers[n];if(!b)return
  const s=this.c.createBufferSource();s.buffer=b;s.playbackRate.value=rate
  const out=this.gain(amp,this.fx);out.connect(this.room);s.connect(out);s.start(this.c.currentTime+delay)
 }
 play(event,detail,g){
  if(!this.c||!this.on)return
  const b=this.burst.bind(this),pan=Math.random()*.58-.29,x=.89+.22*Math.random()
  const thud=(amp=.7,spd=1)=>{
   b('sine',159*spd,31*spd,amp,0,.49,0,.006,.28)
   b('lowpass',2550,84,amp*.94,0,.26,pan,.001)
   b('lowpass',348,105,amp*.82,.04,.65,0,.025)
  }
  const chime=(hz,amp,dur=1)=>{
   for(let [i,r] of [1,1.51,2.61,3.84,5.12,6.4].entries())b('sine',r*hz,r*hz*.994,amp/(1+i*.53),0,dur/(1+i*.24),pan,.002,.94)
  }
  const wind=(speed=1,v=.7,delay=0)=>{
   b('bandpass',530*speed,2750*speed,v*.57,delay,.28,-pan,.084)
   b('bandpass',1640*speed,116*speed,v,delay+.066,.31,pan,.045)
   b('lowpass',368*speed,46,v*.62,delay+.03,.39,0,.08)
  }
  switch(event){
   case 'ui':chime(629,.068,.43);b('highpass',3450,6600,.065,0,.072);break
   case 'start':thud(.7,.74);chime(114,.22,2.6);this.sample('steel',.51,.56,.16);if(g.index===2)this.sample('roar',.5,.8,.39);break
   case 'step':b('lowpass',563,108,.46,0,.16,pan);b('bandpass',4332,770,.145,.013,.19,pan);break
   case 'warn':wind(detail.gold?.77:.53,.46,detail.time*.42);chime(detail.gold?495:115,.077,.39);break
   case 'action':
    if(detail==='dodge')wind(1.04,.64)
    if(detail==='charge')b('bandpass',163,3048,.32,0,.93,0,.62,.63)
    if(detail==='parry'){chime(1010,.078,.26);wind(1.6,.27)}
    if(detail.startsWith('light')||detail==='heavy'||detail==='counter')wind(detail==='heavy'?.71:x,detail==='heavy'?.9:.65,detail==='heavy'?.135:.028)
    if(detail==='special'||detail==='execute'){chime(280,.14,1.31);wind(.71,1.2,.27)}
    break
   case 'hit':
    thud(detail.crit?1.51:detail.heavy?.96:.53,detail.heavy?.77:1.23)
    if(detail.a!=='parry'){chime(447*x,detail.crit?.18:.076,.51);this.sample('steel',detail.crit?.67:.24,detail.heavy?x*.66:x*1.2)}
    break
   case 'hurt':thud(1.38,.77);b('bandpass',1200,132,.72,0,.51,pan);break
   case 'strike':thud(detail.gold?.63:1.1,.69);if(detail.key==='breath'){this.sample('roar',.56,1.14);wind(.51,1.21)}break
   case 'perfect':wind(.58,1.1);b('bandpass',4200,94,.47,0,1.12,pan,.074,.88);chime(872,.144,1.12);break
   case 'parry':this.sample('steel',1.21,.91);chime(998,.25,1.63);thud(.9);break
   case 'break':thud(1.31,.89);this.sample('steel',.63,.44,.09);break
   case 'fall':case 'awaken':chime(105,.31,3);thud(1.53,.69);wind(.7,1.2);if(g.index!==1)this.sample('roar',.47,g.index===0?.69:.89,.073);break
  }
 }
}
