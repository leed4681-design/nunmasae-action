'use strict';
let stickId=null,stickBase,attackId=null,frameLast=0,paintedPanel=null,paintW=0,paintH=0;
function aimAt(x,y){
 const l=hitLabels.find(l=>Math.abs(x-l.x)<l.w/2+5&&Math.abs(y-l.y)<15);
 if(l){if(l.kind==='loot'&&dist(P,l.p)<170)pickup(l.p);else go(l.p,l.kind);return}
 let t=worldAt(x,y);
 if(S.step===4&&Math.abs(t.x-G.gate.x)<110&&t.y<G.gate.y+35&&t.y>G.gate.y-320)return go(G.gate,'gate');
 if(!G.chest.opened&&dist(t,G.chest)<81)return go(G.chest,'chest');
 let e=G.enemies.filter(e=>!e.dead&&Math.abs(t.x-e.x)<Math.max(43,e.size*.45)&&t.y>e.y-e.size*1.44&&t.y<e.y+38).sort((a,b)=>dist(t,a)-dist(t,b))[0];
 if(e){P.lock=e;P.goal=null;return}
 if(dist(t,G.merchant)<73&&(R||!G.active))return visitMerchant();
 for(let f of G.lights.slice(1))if(dist(f,t)<51)return lightUp(f);
 let d=G.drops.find(d=>dist(d,t)<41);
 if(d)return go(d,'loot');
 go(bound(t))
}
let stickTouch=null,latched=null;
const touchCommands=new Map();
function releasePad(){
 resetStick();touchCommands.clear();latched=null;
 document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'))
}
function resetStick(){
 const ring=$('stick'),knob=$('knob');
 if(ring){ring.classList.remove('engaged');ring.style.removeProperty('left');ring.style.removeProperty('top')}
 if(knob)knob.style.transform='none';
 stick=pt(0,0);stickId=stickTouch=stickBase=null
}
function mobileArea(x,y){
 if(R)return small&&opts.floating&&x<width*(portrait?.51:.5)&&y>=height*(portrait?.33:.35);
 return small&&opts.floating&&x<width*(portrait?.455:.46)&&y>=height*(portrait?.46:.395)
}
function startStick(e,ring){
 if(stickId!==null)return;
 const node=$('stick'),r=node.getBoundingClientRect();
 stickId=e.pointerId;
 if(R){P.lock=P.goal=null;P.slide=0}
 // Track from the actual touch even when the thumb starts near the screen edge.
 stickTouch={x:e.clientX,y:e.clientY,t:performance.now(),drag:!opts.floating,tap:!R&&!ring,w:r.width,h:r.height};
 stickBase=opts.floating?pt(e.clientX,e.clientY):pt(r.left+r.width/2,r.top+r.height/2);
 if(opts.floating){
  node.style.left=(stickBase.x-r.width/2)+'px';
  node.style.top=(stickBase.y-r.height/2)+'px'
 }
 node.classList.add('engaged');
 if(e.buttons||e.pressure)try{e.target.setPointerCapture(e.pointerId)}catch{}
 joy(e)
}
function joy(e){
 const x=e.clientX-stickBase.x,y=e.clientY-stickBase.y,d=Math.hypot(x,y);
 const radius=R?(opts.quickStick?22:portrait?32:30):portrait?37:34;
 if(R&&opts.floating&&d>radius+9){
  const n=(d-radius-9)/d;
  stickBase.x+=x*n;stickBase.y+=y*n;
  const ring=$('stick');
  ring.style.left=(stickBase.x-stickTouch.w/2)+'px';
  ring.style.top=(stickBase.y-stickTouch.h/2)+'px'
 }
 if(d>7)stickTouch.drag=true;
 const pressure=stickTouch.drag?clamp((d-5)/(radius-5),0,1):0;
 const v=pressure/Math.max(d,1);
 stick=pt(x*v,y*v);
 if(R&&d>9){
  // Undo the foreshortening of the projected ground for diagonal gestures.
  const aim=Math.atan2(y/ISO,x);stick=pt(Math.cos(aim)*pressure,Math.sin(aim)*pressure);
  P.steer=aim;P.steerUntil=G.t+.135;
 }
 if(R){$('knob').style.transform='translate3d('+x*v*32+'px,'+y*v*32+'px,0)';return}
 $('knob').style.transform='translate('+stick.x*radius+'px,'+stick.y*radius+'px)'
}
function hit(i,e){
 if(R&&i===8){lightAction();return}
 if(i<6)tapSkill(i);
 if(i===6){holding=true;attackId=e.pointerId;P.attackHold=.19;P.goal=null}
 if(i===7)lootAround()
}
document.addEventListener('pointerdown',e=>{
 sound.unlock();
 if(mode!=='play')return;
 if(R&&modal==='draft'&&e.pointerType==='touch'){
  const button=e.target.closest('[data-do]');
  if(button&&!button.disabled){latched={id:e.pointerId,x:e.clientX,y:e.clientY,button};e.preventDefault()}
  return
 }
 if(modal)return;
 let key=e.target.closest('[data-hit]'),joystick=e.target.closest('#stick');
 if(joystick||e.target===canvas&&mobileArea(e.clientX,e.clientY)&&e.button===0){
  startStick(e,joystick);return
 }
 if(key){if(R){e.preventDefault();key.classList.add('held');touchCommands.set(e.pointerId,key)}
  if(key.hasPointerCapture(e.pointerId)||e.buttons)try{key.setPointerCapture(e.pointerId)}catch{}hit(+key.dataset.hit,e);return}
 if(e.target!==canvas)return;
 if(R&&small&&e.pointerType==='touch'&&(stickId!==null||e.clientY>height*.7))return;
 if(e.button===2){hit(6,e);return}
 aimAt(e.clientX,e.clientY)
});
document.addEventListener('pointermove',e=>{if((!modal||modal==='draft')&&mode==='play'&&e.pointerId===stickId)joy(e)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,e=>{
 const key=touchCommands.get(e.pointerId);
 if(key){key.classList.remove('held');touchCommands.delete(e.pointerId)}
 if(latched&&latched.id===e.pointerId){
  const prior=latched;latched=null;
  if(ev==='pointerup'&&modal==='draft'&&prior.button.isConnected&&Math.hypot(e.clientX-prior.x,e.clientY-prior.y)<17){
   e.preventDefault();action(prior.button.dataset.do)
  }
 }
 if(e.pointerId===stickId){
  const start=stickTouch;resetStick();
  if(ev==='pointerup'&&start.tap&&!start.drag&&performance.now()-start.t<235&&!modal&&mode==='play')aimAt(start.x,start.y)
 }
 if(e.pointerId===attackId){attackId=null;holding=false}
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(b&&!b.disabled){if(modal==='draft'&&e.pointerType==='touch')return;e.preventDefault();action(b.dataset.do)}
});
document.addEventListener('input',e=>{
 let n=e.target.dataset.opt;if(n){opts[n]=+e.target.value;set(n+'Num',opts[n]);sound.mix();write(settingsKey,opts)}
});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 let k=e.code;sound.unlock();
 if(k==='Escape'){if(!e.repeat)escape();return}
 if(mode==='title'&&!modal&&k==='Enter'){e.preventDefault();if(!e.repeat)action('heroes');return}
 if(mode==='select'&&!modal){
  if(k==='Enter'){e.preventDefault();if(!e.repeat)action('start')}
  if(k==='ArrowRight'||k==='ArrowLeft'){bookMove=-1;selectHero((choice+(k==='ArrowLeft'?3:1))%4)}
  return
 }
 if(mode!=='play')return;
 if(modal==='draft'){if(!e.repeat&&/^Digit[123]$/.test(k))chooseCard(+k[5]-1);return}
 if(k==='KeyI'&&!e.repeat&&(!modal||modal==='bag')){modal?hide():inventory(true);return}
 if(modal){if(modal==='perk'&&/^Digit[123]$/.test(k)&&!e.repeat)pickPerk(+k[5]-1);return}
 if(k==='KeyK'&&!e.repeat){openSanctum();return}
 if(['Space','Tab','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter'].includes(k))e.preventDefault();
 keys[k]=true;if(e.repeat)return;
 if(k==='KeyJ'){P.attackHold=.18;P.goal=null}
 if(k==='Space')tapSkill(4);
 if(k==='KeyF')tapSkill(5);
 if(k==='KeyG')lootAround();
 if(R&&k==='KeyC')buildBook();
 if(R&&k==='KeyR'&&!opts.alt)tapSkill(3);
 if(k==='KeyB')lightAction();
 if(k==='KeyU')runePanel();
 if(k==='KeyM')visitMerchant();
 if(k==='KeyT'&&S.pending&&!R)perkPanel();
 if(k==='Tab')seek();
 if(/^Digit[1234]$/.test(k))tapSkill(+k[5]-1);
 if(opts.alt&&['KeyQ','KeyW','KeyE','KeyR'].includes(k))tapSkill('QWER'.indexOf(k[3]))
});
document.addEventListener('keyup',e=>{keys[e.code]=false});
window.addEventListener('resize',()=>{release();resize();paintedPanel=null});
function backgroundPause(){
 release();if(mode==='play'){if(!modal)pause();else save()}
 sound.background(true)
}
function foreground(){
 if(document.hidden)return;
 frameLast=performance.now();sound.background(false);resize();paintedPanel=null
}
window.addEventListener('blur',backgroundPause);
window.addEventListener('focus',foreground);
window.addEventListener('pageshow',foreground);
window.addEventListener('pagehide',backgroundPause);
document.addEventListener('visibilitychange',()=>document.hidden?backgroundPause():foreground());
function frame(t){
 let dt=Math.max(0,Math.min(R?.16:.085,(t-frameLast)/1000));frameLast=t;visualT+=dt;
 if(small&&R&&!modal&&!opts.low&&dt>0){
  G.slowFrames=clamp((G.slowFrames||0)+(dt>.042?1:-.32),0,48);
  if(G.slowFrames>=30&&!G.adapt&&dpr>1.1){G.adapt=true;resize()}
 }
 if(mode==='play'&&!modal){
  let n=Math.ceil(dt*60);for(let j=0;j<n&&!modal;j++)tick(dt/n);
  camera(dt);if(t-lastHud>75){updateHUD();lastHud=t}
 }
 if(!modal||modal!==paintedPanel||paintW!==width||paintH!==height)render();
 paintedPanel=modal;paintW=width;paintH=height;
 requestAnimationFrame(frame)
}
async function boot(){
 resize();let images='cover logo portraits back enemy lunge boss props pool terrain items skills magic utility marsh fort heart cloister belfry altar relics paving fiends raid titans runes legendary sword hammer flame fang idle retreat abyss'.split(' '),done=0;
 try{
  await Promise.all(images.map(k=>new Promise((ok,fail)=>{
   let m=new Image();pics[k]=m;m.onload=()=>{$('progress').value=++done/images.length;ok()};m.onerror=()=>fail(k);m.src=art(k)
  })));
  $('loading').hidden=true;title();requestAnimationFrame(frame)
 }catch(e){$('loading').innerHTML='<h2>그림을 불러오지 못했습니다.</h2><p>압축 파일을 모두 푼 뒤 다시 실행해 주세요.</p><p>'+e+'.webp</p>'}
}
boot();

