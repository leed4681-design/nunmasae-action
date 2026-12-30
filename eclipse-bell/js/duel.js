// Simulation is independent of rendering. Every collision is resolved in arena coordinates.
export const bosses=[
 {name:'철관왕 발테르',place:'가라앉은 왕좌',omen:'왕의 검이 황금빛을 띨 때, 그 칼날을 받아쳐라.',change:'녹아내리는 왕관',max:1170,walk:2.65,radius:1.75,reach:3.6,sets:[['sweep','slam','sweep','return','nova','rush'],['slam','return','nova','rush','sweep','return','slam']]},
 {name:'침묵의 사제 이셀',place:'잊힌 성가대',omen:'쏟아지는 검을 피해 달려라. 사제의 곁이 가장 안전하다.',change:'여섯 자루의 기도',max:1540,walk:2.9,radius:1.55,reach:3.35,sets:[['rain','rush','sweep','halo','return','slam'],['rain','halo','sweep','return','rush','rain','nova']]},
 {name:'종말룡 모르간',place:'재의 종탑',omen:'화염은 옆으로 흘리고, 앞발이 번쩍이면 받아쳐라.',change:'태양을 삼킨 자',max:1990,walk:3.55,radius:2.3,reach:4.1,sets:[['rush','sweep','breath','slam','return','nova'],['breath','rush','return','slam','nova','sweep','return','breath','rain']]}
]
export const gifts=[
 [{name:'피의 맹세',desc:'모든 공격의 피해가 25% 증가한다.',mark:'칼날',id:'fang'},{name:'성자의 심장',desc:'최대 생명이 45 증가하고 처형 시 30을 회복한다.',mark:'심장',id:'heart'},{name:'거울 갑옷',desc:'패링 판정이 길어지고 성공할 때마다 생명을 16 회복한다.',mark:'수호',id:'guard'}],
 [{name:'벼락의 문장',desc:'특수기의 위력이 55% 증가하고 기력이 두 배로 찬다.',mark:'번개',id:'storm'},{name:'밤의 추격자',desc:'반격과 처형의 피해가 75% 증가한다.',mark:'추격',id:'fang2'},{name:'파쇄의 인장',desc:'모든 공격으로 쌓는 체간 피해가 65% 증가한다.',mark:'파쇄',id:'break'}]
]
export const patterns={
 sweep: {name:'가로베기',shape:'sector',angle:1.74,r:5.6,time:1.04,dmg:20,gold:true},
 return:{name:'되돌려 베기',shape:'sector',angle:2.15,r:5.95,time:.77,dmg:18,gold:true},
 slam:{name:'내려찍기',shape:'line',len:8,w:1.85,time:1.16,dmg:28,gold:true},
 rush:{name:'돌진',shape:'line',len:13.5,w:1.65,time:1.25,dmg:25,gold:true},
 nova:{name:'대지 파열',shape:'circle',r:6.55,time:1.53,dmg:32},
 rain:{name:'낙검',shape:'spots',r:2.35,time:1.24,dmg:23},
 halo:{name:'침묵의 고리',shape:'ring',r:32,inner:3.7,time:1.56,dmg:30},
 breath:{name:'용의 숨결',shape:'sector',angle:.69,r:18,time:1.4,dmg:30}
}
export const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
export const ease=t=>(t=clamp(t),t*t*(3-2*t))
export const TAU=Math.PI*2
export const diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
const hyp=Math.hypot
const hold=(p,r)=>{const len=hyp(p.x,p.z);if(len>r){p.x*=r/len;p.z*=r/len}}
export function inArea(a,p){
 if(!a)return false
 const dx=p.x-a.x,dz=p.z-a.z,d=hyp(dx,dz),f=dx*a.fx+dz*a.fz,l=Math.abs(dx*a.fz-dz*a.fx)
 switch(a.shape){
 case 'sector':return d<a.r&&f>d*Math.cos(a.angle)
 case 'line':return f>-.65&&f<a.len&&l<a.w
 case 'spots':return a.spots.some(k=>hyp(p.x-k.x,p.z-k.z)<a.r)
 case 'ring':return d>a.inner&&d<a.r
 default:return d<a.r
 }
}
const tenths=s=>Math.floor(s*10+1e-7)
export const stamp=s=>{
 const n=tenths(s)
 return String(Math.floor(n/600)).padStart(2,'0')+':'+String(Math.floor(n/10)%60).padStart(2,'0')+'.'+n%10
}
export class Duel{
 constructor(emit=()=>{}){this.emit=emit;this.mode='title';this.hard=false;this.paused=false;this.axis=[0,0];this.flags={};this.index=0}
 start(hard=false){
  this.hard=hard;this.flags={};this.clock=0;this.stats={parry:0,dodge:0,hits:0,execute:0,deaths:0};this.times=[];this.enter(0)
 }
 enter(i){
  this.index=i;this.cfg=bosses[i];this.paused=false;this.world=0;this.stop=this.slow=this.flash=this.shake=0
  const max=125+(this.flags.heart?45:0),hp=Math.round(this.cfg.max*(this.hard?1.32:1))
  this.p={x:0,z:5,hp:max,max,energy:35,action:'idle',u:0,t:0,hurt:0,move:0,side:0,forward:0,face:Math.PI,inv:0,dodge:0,parry:0,counter:0,combo:0,chain:0,foot:0}
  this.b={x:0,z:-4,hp,max:hp,posture:0,phase:1,face:0,action:'intro',u:0,t:0,hurt:0,move:0,seq:0,delay:.36,stun:0}
  this.clear();this.area=null;this.field=null;this.split=this.times.reduce((total,t)=>total+t,0);this.setMode('intro');this.emit('start')
 }
 setMode(m){this.mode=m;this.timer=0;this.emit('mode',m)}
 clear(){this.axis=[0,0];this.held=false;this.charging=false;this.queue=null}
 pause(on){if(!['play','phase','intro'].includes(this.mode))return;this.paused=on;this.clear();this.emit('pause',on)}
 skip(){if(this.mode==='intro'||this.mode==='phase'){this.b.action='idle';this.b.u=0;this.clear();this.setMode('play')}}
 reward(n){if(this.mode!=='reward')return;this.flags[gifts[this.index][n].id]=true;this.enter(this.index+1)}
 retry(){if(this.mode!=='loss')return;this.stats.deaths++;this.enter(this.index)}
 get distance(){return hyp(this.b.x-this.p.x,this.b.z-this.p.z)}
 // Attribute the fractional carry to the next split so displayed times always add up.
 get shownTimes(){
  let total=0
  return this.times.map(s=>{let prev=tenths(total);total+=s;return (tenths(total)-prev)/10})
 }
 get rank(){let score=(this.hard?172:143)-this.clock*.56-this.stats.hits*3.2-this.stats.deaths*16+this.stats.parry*1.14+this.stats.dodge*1.25;return score>=105?'S':score>=78?'A':score>=48?'B':'C'}
 get goal(){return Math.atan2(this.b.x-this.p.x,this.b.z-this.p.z)}
 input(key,pressed=true){
  if(this.paused||this.mode!=='play')return
  if(key==='light')this.held=pressed
  if(key==='heavy')this.charging=pressed
  if(!pressed)return
  this.queue={key,life:key==='heavy'?.49:.24}
  this.consume()
 }
 consume(){
  const p=this.p,b=this.b;if(!this.queue)return
  let key=this.queue.key
  const defend=key==='dodge'||key==='parry'
  const normal=p.action.startsWith('light')||p.action==='heavy'||p.action==='counter'
  if(p.action!=='idle'&&!(defend&&(normal||p.action==='charge'))&&!(normal&&p.u>.78))return
  const [side,forward]=this.axis
  if(defend){
   if(key==='dodge'){
    if(p.dodge>0)return
    const len=hyp(side,forward)
    p.side=len>.1?side/len:1;p.forward=len>.1?forward/len:0
    p.dx=Math.sin(p.face)*p.forward-Math.cos(p.face)*p.side;p.dz=Math.cos(p.face)*p.forward+Math.sin(p.face)*p.side
    p.dodge=.68;p.inv=.38;this.act('dodge',.46)
   }else{
    if(p.parry>0)return
    p.parry=.56;this.act('parry',.43)
   }
  }else if(b.stun>0&&this.distance<6.6&&(key==='light'||key==='heavy')){
   this.act('execute',1.03);p.inv=1.15;b.stun=1.17;this.stats.execute++;this.impact(.24,.02,.40);this.emit('text','처형')
  }else if(key==='light'&&p.counter>0){
   p.counter=0;p.inv=.56;this.act('counter',.51)
  }else if(key==='light'){
   const idx=p.chain>0?p.combo%3+1:1
   p.combo=idx;p.chain=.92;this.act('light'+idx,[0,.385,.415,.57][idx])
  }else if(key==='heavy'){p.power=0;this.act('charge',1.07)}
  else if(key==='special'){
   if(p.energy<100){this.emit('tip','공격과 패링으로 기력을 모으세요');this.queue=null;return}
   p.energy=0;p.inv=1.04;this.act('special',.97)
  }
  this.queue=null
 }
 act(a,duration){let p=this.p;p.action=a;p.t=p.u=0;p.dur=duration;p.hit=false;p.face=this.goal;this.emit('action',a)}
 impact(shake,stop,slow=0){this.stop=Math.max(stop,this.stop);this.shake=Math.max(shake,this.shake);this.slow=Math.max(this.slow,slow)}
 energy(v){this.p.energy=clamp(this.p.energy+v*(this.flags.storm?2:1),0,100)}
 tick(dt){
  if(this.paused||!this.p)return
  while(dt>.000001){let h=Math.min(.012,dt);dt-=h;this.step(h)}
 }
 step(real){
  const p=this.p,b=this.b
  if(!['intro','phase','play','victory','dead'].includes(this.mode))return
  if(this.mode==='play')this.clock+=real
  this.shake=Math.max(0,this.shake-real*1.7);this.flash=Math.max(0,this.flash-real*3)
  if(this.stop>0){this.stop-=real;return}
  this.slow=Math.max(0,this.slow-real)
  let dt=real*(this.slow>0?.32:1)
  this.world+=dt;this.timer+=dt
  p.hurt=Math.max(0,p.hurt-4*dt);b.hurt=Math.max(0,b.hurt-5*dt)
  if(this.mode!=='play'){
   const m=this.mode,d={intro:3.25,phase:2.32,victory:2.22,dead:1.66}[m]
   b.u=clamp(this.timer/d)
   if(m==='dead'||m==='victory')p.u=b.u
   if(this.timer>=d){
    if(m==='dead')this.setMode('loss')
    else if(m==='victory')this.setMode(this.index<2?'reward':'result')
    else this.skip()
   }
   return
  }
  if(this.queue&&(this.queue.life-=dt)<0)this.queue=null
  if(!this.queue&&this.held)this.queue={key:'light',life:.06}
  this.consume();this.player(dt)
  if(this.mode!=='play')return
  this.enemy(dt)
  if(this.mode!=='play')return
  hold(b,12.3);hold(p,14.55)
  const sep=this.cfg.radius-this.distance
  if(sep>0){const theta=this.goal;p.x-=Math.sin(theta)*sep;p.z-=Math.cos(theta)*sep;hold(p,14.55)}
  if(p.action!=='dodge')p.face=this.goal
 }
 player(dt){
  const p=this.p,a=p.action
  for(const k of ['inv','dodge','parry','counter','chain'])p[k]=Math.max(0,p[k]-dt)
  p.t+=dt;p.u=a==='idle'?0:clamp(p.t/p.dur)
  const d=this.distance,angle=this.goal
  let [side,fwd]=this.axis,mag=hyp(side,fwd)
  if(mag>1){side/=mag;fwd/=mag;mag=1}
  if(a==='dodge'){
   const l=dt*14.5*Math.pow(1-p.u,.68)
   p.x+=p.dx*l;p.z+=p.dz*l;p.move=0
  }else{
   p.side=side;p.forward=fwd
   let speed=(a==='idle'?6.4:a==='charge'?3:a==='hurt'?0:a==='parry'?1:2.15)
   p.move=mag*speed/6.4
   p.x+=dt*speed*(Math.sin(angle)*fwd-Math.cos(angle)*side)
   p.z+=dt*speed*(Math.cos(angle)*fwd+Math.sin(angle)*side)
   p.foot+=p.move*dt
   if(p.foot>.27){this.emit('step');p.foot=0}
  }
  if(a==='idle')return
  if(a==='charge'){
   p.power=clamp(p.t/.8)
   if(!this.charging||p.u>=1)this.act('heavy',.68)
   return
  }
  if(['light1','light2','light3','special','heavy','counter','execute'].includes(a)){
   const hit=a==='execute'?.65:.45
   if(p.u<hit&&d>this.cfg.radius+.45){
    const l=Math.min(d-this.cfg.radius-.42,dt*({special:17,counter:23,heavy:7,execute:13}[a]||5.5))
    p.x+=Math.sin(angle)*l;p.z+=Math.cos(angle)*l
   }
   if(!p.hit&&p.u>=hit){
    p.hit=true
    const reach=this.cfg.reach+(a==='special'?5.4:a==='heavy'?.68:a==='counter'?1.2:0)
    if(d<reach){
     let [damage,posture,ki]=({light1:[15,4,7],light2:[18,5,8],light3:[30,8,12],heavy:[34+p.power*58,14+20*p.power,15],special:[105*(this.flags.storm?1.55:1),27,0],counter:[66*(this.flags.fang2?1.75:1),20,18],execute:[142*(this.flags.fang2?1.75:1),0,24]})[a]
     this.energy(ki)
     if(a==='execute'){this.b.stun=0;this.b.posture=0;this.b.action='idle';this.b.delay=1;if(this.flags.heart)p.hp=Math.min(p.max,p.hp+30)}
     this.hitBoss(damage,posture,a)
    }
   }
  }
  if(p.u>=1){p.action='idle';p.u=p.t=0}
 }
 hitBoss(damage,posture,a){
  const p=this.p,b=this.b
  damage=Math.round(damage*(this.flags.fang?1.25:1))
  const heavy=damage>=30,crit=a==='execute'||a==='special'
  b.hp=Math.max(0,b.hp-damage);b.hurt=1
  if(!b.stun)b.posture+=posture*(this.flags.break?1.65:1)
  this.impact(crit?.38:heavy?.18:.095,crit?.125:heavy?.067:.038,crit?.31:0)
  this.emit('hit',{damage,heavy,crit,a})
  if(b.phase===1&&b.hp<=b.max*.5){
   b.hp=Math.max(b.hp,1);b.phase=2;b.action='phase';b.posture=b.stun=b.u=b.seq=b.move=0;b.delay=.74
   this.field=this.area=null;p.action='idle';p.u=p.move=0;p.inv=.38;this.clear();this.setMode('phase');this.emit('awaken');return
  }
  if(b.hp<=0){
   this.area=this.field=null;this.clear();this.times.push(this.clock-this.split)
   b.action='death';b.stun=b.move=b.u=0;p.action='win';p.move=p.u=0;this.setMode('victory');this.impact(.34,.16,.47);this.emit('fall');return
  }
  if(b.posture>=100&&!b.stun){
   this.area=this.field=null;b.stun=3.8;b.action='stun';b.u=b.move=0;b.posture=100;this.emit('break')
  }
 }
 enemy(dt){
  const b=this.b,p=this.p,d=this.distance,c=this.cfg,face=this.goal+Math.PI
  b.move=0
  if(b.stun>0){
   b.stun-=dt;b.u=clamp(b.u+dt*1.4)
   if(b.stun<=0){b.stun=0;b.delay=.55;b.action='idle';b.posture=0}
   return
  }
  if(this.field){
   let f=this.field;f.left-=dt
   if(f.left<=0)this.field=null
   else if(!f.used&&inArea(f,p)&&p.inv<=0){f.used=true;this.hurt(f)}
  }
  if(this.mode!=='play')return
  if(b.action==='idle'){
   b.face+=diff(face,b.face)*Math.min(1,dt*9)
   b.delay-=dt
   const moves=c.sets[b.phase-1];let a=moves[b.seq%moves.length]
   if(d>7.8&&['sweep','return','slam'].includes(a)&&b.delay<-.9)a=this.index===1?'rain':'rush'
   const limit=['rush','breath','halo','rain'].includes(a)?50:(a==='slam'?6.1:4.45)
   if(b.delay<=0&&d<limit){
    b.seq++;b.face=face;this.begin(a)
   }else if(d>Math.min(3.5,limit-.4)&&b.delay<.18){
    const sp=c.walk*(b.phase===2?1.28:1);b.move=1;b.x+=Math.sin(face)*dt*sp;b.z+=Math.cos(face)*dt*sp
   }else if(this.index===1&&b.delay>.05&&d<8){
    let k=b.seq%2?-1:1
    b.x-=Math.sin(face+k*.5)*dt*4;b.z-=Math.cos(face+k*.5)*dt*4
   }
   return
  }
  const a=this.area
  if(!a)return
  b.t+=dt;b.u=clamp(b.t/b.dur);a.progress=clamp(b.u/.58)
  if(b.u<.24&&a.shape!=='spots'){
   b.face+=diff(face,b.face)*dt*5;a.fx=Math.sin(b.face);a.fz=Math.cos(b.face)
  }
  if(!a.done&&b.u>=.58){
   a.done=true;const hit=inArea(a,p)
   this.emit('strike',a)
   if(hit)this.hurt(a)
   else this.impact(.078,0)
   if(this.mode!=='play'||b.stun>0||!this.area)return
   if(b.action==='breath')this.field={...a,left:.64,used:hit&&p.action!=='dodge'}
  }
  if(b.action==='rush'){
   let l=Math.min(a.len-1.1,a.distance-.3)*ease((b.u-.43)/.25)
   b.x=a.x+l*a.fx;b.z=a.z+l*a.fz
  }
  if(b.u>=1){
   this.area=null;b.action='idle';b.u=0
   const list=c.sets[b.phase-1]
   b.delay=(list[b.seq%list.length]==='return'?.05:b.phase===2?.38:.59)*(this.hard?.7:1)
  }
 }
 begin(a){
  const b=this.b,p=this.p; b.action=a;b.t=b.u=0
  const def=patterns[a],time=def.time*(b.phase===2?.86:1)*(this.hard?.88:1)
  b.dur=time/.58
  const area=this.area={...def,x:b.x,z:b.z,fx:Math.sin(b.face),fz:Math.cos(b.face),distance:this.distance,progress:0,key:a,time,done:false}
  if(this.index===2&&area.r&&area.shape!=='spots')area.r+=.68
  if(a==='rain'){
   area.spots=[{x:p.x,z:p.z}]
   let n=b.phase===2?6:3
   for(let i=0;i<n;i++){let th=i*TAU/n+b.seq*.86;area.spots.push({x:p.x+Math.sin(th)*5.45,z:p.z+Math.cos(th)*5.45})}
  }
  this.emit('warn',area)
 }
 hurt(area){
  const b=this.b,p=this.p
  if(p.inv>0){
   if(p.action==='dodge'&&p.t<.285&&p.counter<=0){
    this.stats.dodge++;p.counter=1.45;p.dodge=0;this.impact(.11,.045,.57);this.energy(18);this.emit('perfect')
   }
   return
  }
  if(area.gold&&p.action==='parry'&&p.t<.24+(this.flags.guard?.125:0)){
   this.stats.parry++;this.impact(.28,.095,.36);p.inv=.43;p.parry=0;this.energy(28)
   if(this.flags.guard)p.hp=Math.min(p.max,p.hp+16)
   this.emit('parry');this.hitBoss(24,43,'parry');return
  }
  this.stats.hits++;p.hurt=1;p.combo=p.chain=0;p.inv=.72;this.flash=1
  p.hp=Math.max(0,p.hp-Math.round(area.dmg*(this.hard?1.42:1)*(b.phase===2?1.13:1)))
  this.impact(.32,.083);this.act('hurt',.37);this.emit('hurt')
  p.x-=Math.sin(p.face)*.86;p.z-=Math.cos(p.face)*.86
  if(!p.hp){
   this.clear();p.action='death';p.move=p.u=0;b.action='idle';b.u=0;this.area=this.field=null;this.setMode('dead')
  }
 }
}
