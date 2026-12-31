'use strict';
const poses={"sword":[[0,0,314,314,154,299],[314,0,313,314,147,298],[627,0,314,314,149,297],[941,0,313,314,158,298],[0,314,314,313,162,286],[314,314,313,313,161,290],[627,314,314,313,156,290],[941,314,313,313,162,290],[0,627,314,314,144,293],[314,627,309,314,147,295],[623,627,321,314,162,292],[944,627,310,314,146,294],[0,941,314,313,149,292],[314,941,296,313,135,290],[610,941,331,313,156,286],[941,941,313,313,151,292]],
"hammer":[[0,0,314,314,160,294],[314,0,313,314,161,296],[627,0,314,314,169,296],[941,0,313,314,164,298],[0,314,314,313,151,291],[314,314,313,313,161,294],[627,314,314,312,167,295],[941,314,313,313,169,297],[0,627,314,314,166,286],[314,627,313,314,157,279],[627,626,312,315,146,288],[939,627,315,314,156,282],[0,941,314,313,155,289],[314,941,313,313,151,292],[627,941,314,313,159,286],[941,941,313,313,162,271]],
"flame":[[0,0,314,314,156,300],[314,0,313,314,138,300],[627,0,314,314,136,299],[941,0,313,314,142,299],[0,314,314,313,164,296],[314,314,313,313,155,300],[627,314,314,313,156,298],[941,314,313,313,156,298],[0,627,314,314,148,293],[314,627,313,314,141,289],[627,627,314,314,156,284],[941,627,313,314,157,289],[0,941,314,313,145,295],[314,941,311,313,140,295],[625,941,316,313,146,287],[941,941,313,313,154,285]],
"fang":[[0,0,314,314,158,295],[314,0,313,314,157,294],[627,0,314,314,149,295],[941,0,313,314,154,288],[0,314,314,313,159,294],[314,314,313,313,165,296],[627,314,314,313,161,295],[941,314,313,313,165,296],[0,627,314,314,157,296],[314,627,311,314,142,295],[625,627,318,314,159,297],[943,627,311,314,146,289],[0,941,314,313,159,295],[314,941,313,313,161,285],[627,941,314,313,156,283],[941,941,313,313,154,284]],
"idle":[[0,0,316,312,141,301],[316,0,297,312,137,301],[613,0,331,309,145,301],[944,0,318,312,137,301],[0,312,311,311,151,296],[311,312,306,305,154,296],[617,309,329,300,164,299],[946,312,316,311,154,296],[0,623,316,312,139,301],[316,617,310,318,138,307],[626,609,321,321,144,315],[947,623,315,312,137,301],[0,935,316,311,147,302],[316,935,307,311,144,302],[623,930,324,316,144,307],[947,935,315,311,146,302]],
"retreat":[[0,0,314,323,150,321],[314,0,313,314,150,310],[627,0,314,314,143,302],[941,0,313,316,143,313],[0,323,314,315,150,314],[314,314,313,313,158,310],[627,314,314,313,154,299],[941,316,313,313,149,308],[0,638,314,315,146,314],[314,627,313,315,156,312],[627,627,314,314,145,307],[941,629,313,316,146,313],[0,953,314,301,158,296],[314,942,313,312,157,301],[627,941,314,313,147,304],[941,945,313,309,152,302]]};

// Atlas metadata [left, top, width, height, horizontal pivot, foot line]. Distances use ground units.
const stanceFiles=['sword','hammer','flame','fang'];
const mass=[1,1.33,.98,.79];
const damp=(before,now,rate,dt)=>before+(now-before)*(1-Math.exp(-rate*dt));
const ease=u=>u*u*(3-2*u);
const unit=n=>clamp(n,0,1);
function initMotion(){
 Object.assign(P,{vx:0,vy:0,bearing:P.a,facing:1,tilt:0,step:0,startRun:0,
  brake:0,slide:0,slideMax:0,dashCD:0,back:false,speedBlend:0,animAge:0,timeAtk:0,animType:'idle',idleTime:0,old:null,flip:1});
 P.pose=heroPose(P)
}
function footprint(p,force=1){
 if(G.dust.length>(opts.low?60:112))return;
 const wet=P.wet||S.zone===3||G.pools.some(a=>dist(a,p)<a.w*.4);
 let start=pos(p,p.bearing+Math.PI*.5,Math.floor(p.step/4)%2?9:-9);
 if(wet)effect(start,7,67*force,.31,0,true);
 for(let i=0;i<(opts.low?2:6)*force;i++){
  const a=p.bearing+Math.PI+rand(-1,1),s=rand(30,90)*force;
  G.dust.push({...start,h:2,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:rand(38,96),t:rand(.14,.29),
   c:wet?'#bde1ed95':S.zone===4?'#ffab737d':'#d5c6a378',puff:i%3===0})
 }
}
function stride(dt,angle,manual=false){
 const v=Math.hypot(P.vx,P.vy);
 const speedFactor=manual&&Math.hypot(stick.x,stick.y)>.12?Math.min(1,.24+.76*Math.hypot(stick.x,stick.y)):1;
 let max=angle===null||P.spell>0&&!(R&&P.autoSpell)?0:H.speed*speedFactor*(1+G.windBoost*!!G.wind)*(1+A.speed/100)*(P.wet?.8:1)*(P.hide?1.58:1)*(P.swing>0?(R?.94:.56):1)*(R&&typeof juiceMoveMul==='function'?juiceMoveMul():1);
 if(!manual&&P.goal)max=Math.min(max,16*dist(P.goal,P));
 const response=R&&manual?28:(max?(v>10&&Math.cos(angle-Math.atan2(P.vy,P.vx))<-.1?26:17):26)/mass[S.id];
 P.vx=damp(P.vx,max*Math.cos(angle||0),response,dt);P.vy=damp(P.vy,max*Math.sin(angle||0),response,dt);
 const speed=Math.hypot(P.vx,P.vy);
 if(speed<3){P.vx=P.vy=0}
 if(speed>8){
  const bearing=Math.atan2(P.vy,P.vx);
  if(P.swing<=0&&!P.spell)P.a=bearing;
  const x=P.x,y=P.y;move(P,bearing,speed*dt);
  const travel=Math.hypot(P.x-x,P.y-y);
  if(travel>dt*12){
   P.running=true;P.startRun+=dt;
   const step=P.step;P.step+=8*travel/[128,143,132,119][S.id];P.walk=P.step*Math.PI/4;
   if(Math.floor(step/4)!==Math.floor(P.step/4))footprint(P)
  }
 }
 if(!P.running)P.startRun=0;
 if(v-speed>21)P.brake=Math.max(P.brake,unit(v/H.speed));
}
function moveThrough(dt){
 if(!P.slide)return;
 let prev=1-P.slide/P.slideMax;
 P.slide=Math.max(0,P.slide-dt);
 let end=1-P.slide/P.slideMax;
 let len=P.slideLen*(ease(end)-ease(prev));
 if(P.stepTarget&&!P.stepTarget.dead)len=Math.min(len,Math.max(0,dist(P,P.stepTarget)-P.stepTarget.r-20));
 move(P,P.stepAngle,len);
 if(!P.slide)P.stepTarget=null
}
function startSwing(t,wind,a){
 P.hitDelay=wind;P.timeAtk=0;
 const e=target();
 const len=[17,24,4,15][S.id];
 P.stepTarget=e;
 P.slideLen=R&&(vector()!==null||P.goal)?0:e?Math.max(0,Math.min(len,dist(P,e)-e.r-21)):len*.65;
 P.stepAngle=a;P.slideMax=P.slide=Math.max(.068,wind+.04);
 if(S.id===1)footprint(P,.75)
}
function motionStep(dt){
 P.animAge+=dt;P.timeAtk+=dt;P.idleTime+=dt;
 const delta=Math.atan2(Math.sin(P.a-P.bearing),Math.cos(P.a-P.bearing));
 P.bearing+=delta*(1-Math.exp(-dt*(P.swing>0||P.dash>0?46:23)));
 const vx=Math.cos(P.bearing),vy=Math.sin(P.bearing);
 if(Math.abs(vx)>.15)P.facing=Math.sign(vx);
 P.flip=damp(P.flip,P.facing,32,dt);
 P.back=vy<(P.back?-.59:-.76);
 P.brake=damp(P.brake,0,15,dt);
 P.speedBlend=damp(P.speedBlend,P.running?unit(Math.hypot(P.vx,P.vy)/H.speed):0,16,dt);
 P.tilt=damp(P.tilt,clamp(P.vx/H.speed,-1,1)*.055+clamp(delta,-1,1)*.047,22,dt);
 const current=heroPose(P);
 if(P.pose&&(P.pose.key!==current.key||P.pose.i!==current.i||P.pose.dir!==current.dir)){
  P.old=P.pose;P.animAge=dt*.52
 }
 P.pose=current;
 P.animType=current.type
}
function heroPose(p){
 const race=S.id,hand=stanceFiles[race],direction=p.flip>=0?1:-1;
 let key=hand,i=8,sx=1,sy=1,angle=p.tilt,lift=0,lean=0,type='idle',fade=.064;
 const t=p.idleTime;
 if(p.dash>0){
  const u=unit(1-p.dash/.2),force=Math.sin(u*Math.PI);
  type='evade';i=u<.19?14:u<.71?15:u<.89?14:13;
  sx=1+.105*force;sy=.99-.086*force;angle=direction*.064*force;lift=7*force;fade=.024
 }else if(p.hurt>.028){
  const u=unit(p.hurt/.18);
  type='hurt';i=u>.49?12:13;lean=-10*u;angle=-direction*.11*u;
  sx+=.059*u;sy-=.068*u;fade=.027;
 }else if(p.swing>0){
  type='attack';let q=unit(1-p.swing/p.swingTotal);
  const w=p.hitDelay/p.swingTotal,prep=p.wind>0;
  let release=unit((q-w)/(1-w));
  const uncoil=Math.sin(Math.PI*Math.pow(release,.73));
  if(prep){
   let windup=unit(q/Math.max(.01,w));
   i=race===1?(windup<.42?9:10):windup<.30?8:9;
   lean=-6*windup;sy=1-.05*windup;angle-=direction*.064*windup;
  }else{
   i=race===1?(release<.55?11:release<.85?8:9):release<.39?10:release<.76?11:8;
   if(p.back&&release<.5){key='back';i=race*4+3}
   lean=uncoil*[11,14,7,12][race];
   sx=1+.073*uncoil;sy=1-.048*uncoil;angle+=direction*.065*uncoil
  }
  fade=.028
 }else if(p.running){
  type='run';const step=p.step%8,leg=(step%4)/4,grounded=leg<.49;
  lift=(grounded?0:Math.sin((leg-.49)*Math.PI/.51))*[6,4.2,5,6.6][race];
  const stride=Math.cos(leg*TAU);
  sx-=stride*.013;sy+=stride*.019;lift*=p.speedBlend;
  i=Math.floor(step);
  if(p.back){key='retreat';i=race*4+Math.floor(step/2)}
  else if(race===0||race===1||race===3){
   if(p.startRun<.115)i=p.startRun<.055?0:1;
   else i=[4,1,2,3,4,5,6,7][Math.floor(step)]
  }
  fade=.035;
 }else{
  const cycle=(t/[2.6,2.9,2.1,2.3][race])%1;
  key=p.back?'back':'idle';i=race*4+(p.back?1:Math.floor(cycle*4));
  sy=1-.036*p.brake+.009*Math.sin(cycle*TAU);
  angle+=.013*Math.cos(cycle*TAU);
  fade=.12
 }
 const pick=poses[key]?.[i]||[...source(key,i)];
 const [x,y,w,h,l=w/2,base=h*.957]=pick;
 const scale=[.347,.407,.341,.338][race]*(key==='retreat'?.926:1);
 const turn=.88+.12*Math.abs(p.flip);
 const anchor=l+(type==='run'&&!p.back?10:type==='attack'&&i===10&&race===0?-14:0);
 return {key,i,x,y,w,h,base,anchor,dir:direction,sx:sx*scale*turn,sy:sy*scale,angle,lift,lean,type,fade}
}
function poseFrame(f,opacity){
 if(!f||opacity<=0)return;
 c.save();c.globalAlpha*=opacity;
 c.translate(f.dir*f.lean,-f.lift);
 c.rotate(f.angle);c.scale(f.dir*f.sx,f.sy);
 c.drawImage(pics[f.key],f.x,f.y,f.w,f.h,-f.anchor,-f.base,f.w,f.h);
 c.restore()
}
function paintHero(p,ghost){
 const x=p.x,y=p.y*ISO,b=S.id,pose=p.pose;
 c.save();
 if(!ghost){
  shadow(x,y,61);
  c.save();c.globalAlpha=.48;c.globalCompositeOperation='lighter';cell('magic',7,x,y,93,45);c.restore();
  glow(x,y-46,98,'245,194,97',.27);
  if(b===2)glow(x+p.facing*27,y-48,69,'255,111,28',.44+.09*Math.sin(G.t*9));
  if(p.guard>0||p.inv>.4)glow(x,y-64,92,'133,191,225',.29)
 }
 c.translate(x,y+1);
 if(p.hide>0)c.globalAlpha*=.49;
 // v4.7.0 성능 — 메인 캔버스의 ctx.filter(피격 시마다 프레임 필터)를 제거하고 가산 혼합 한 번으로 피격 섬광을 낸다.
 const flash=p.hurt>.105&&!ghost;
 const blend=p.old&&!ghost&&!opts.low?ease(unit(p.animAge/pose.fade)):1;
 if(blend<1)poseFrame(p.old,Math.min(1,(1-blend)*1.26));
 poseFrame(pose,Math.min(1,blend*1.31));
 if(flash){c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.52;poseFrame(pose,Math.min(1,blend*1.31));c.restore()}
 c.restore();
 if(!ghost&&p.swing>0&&p.wind<=0&&p.hurt<.09){
  const u=unit((p.timeAtk-p.hitDelay)/Math.max(.011,p.swingTotal-p.hitDelay));
  if(u>.73)return;
  c.save();c.translate(x+Math.cos(p.a)*29,y-41+Math.sin(p.a)*16);
  c.globalCompositeOperation='lighter';c.globalAlpha=.45*(1-u/.73);
  if(b===2)cell('magic',3,0,-7,84,84,false,.55,u*.54);
  else{
   c.scale(1,ISO);
   cell('magic',b===1?5:b===0?1:0,0,0,b===1?165:158,139,false,.5,p.a+2.4+u*2.1)
  }
  c.restore()
 }
}
function foePose(e){
 const prep=e.wind>0?unit(1-e.wind/(e.windSpan||.7)):0;
 const u=e.swing>0?unit(1-e.swing/(e.attackLength||.4)):0;
 const recoil=e.hurt>0?unit(e.hurt/.125):0;
 const brace=e.wind>0?.22+.78*ease(prep):0;
 const force=e.swing>0?Math.sin(Math.PI*unit(u/.55)):0;
 const recover=e.swing>0&&u>.46?Math.sin(Math.PI*(u-.46)/.54):0;
 const size=e.boss?1.95:e.elite?1.32:1;
 let offset=(-10*brace+22*force-7*recover-(e.boss?2:8)*recoil)*size;
 if(e.stun>0)offset-=6;
 const sy=1-.078*brace+.06*force-.077*recover-.056*recoil-(e.stun>0?.109:0);
 const angle=(e.right?1:-1)*(-.123*brace+.118*force-.046*recover-.086*recoil);
 return {offset,sy,angle,prep,brace,force,recover,phase:brace?'wind':e.swing>0?(u>.5?'recover':'hit'):e.stun>0||recoil?'hurt':'rest'}
}
