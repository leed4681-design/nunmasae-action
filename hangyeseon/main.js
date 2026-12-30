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
 if(dist(t,G.merchant)<73&&!G.active)return visitMerchant();
 for(let f of G.lights.slice(1))if(dist(f,t)<51)return lightUp(f);
 let d=G.drops.find(d=>dist(d,t)<41);
 if(d)return go(d,'loot');
 go(bound(t))
}
function joy(e){
 let x=e.clientX-stickBase.x,y=e.clientY-stickBase.y,r=Math.hypot(x,y),d=Math.max(32,r);
 stick=pt(x/d,y/d);$('knob').style.transform='translate('+x/d*31+'px,'+y/d*31+'px)'
}
function hit(i,e){
 if(i<6)tapSkill(i);
 if(i===6){holding=true;attackId=e.pointerId;P.attackHold=.19;P.goal=null}
 if(i===7)lootAround()
}
document.addEventListener('pointerdown',e=>{
 sound.unlock();
 if(mode!=='play'||modal)return;
 let key=e.target.closest('[data-hit]'),joystick=e.target.closest('#stick');
 if(joystick){
  let r=$('stick').getBoundingClientRect();stickBase=pt(r.x+r.width/2,r.y+r.height/2);stickId=e.pointerId;joystick.setPointerCapture(e.pointerId);joy(e);return
 }
 if(key){if(key.hasPointerCapture(e.pointerId)||e.buttons)key.setPointerCapture(e.pointerId);hit(+key.dataset.hit,e);return}
 if(e.target!==canvas)return;
 if(e.button===2){hit(6,e);return}
 aimAt(e.clientX,e.clientY)
});
document.addEventListener('pointermove',e=>{if(!modal&&mode==='play'&&e.pointerId===stickId)joy(e)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,e=>{
 if(e.pointerId===stickId){stickId=null;stick=pt(0,0);if($('knob'))$('knob').style.transform='none'}
 if(e.pointerId===attackId){attackId=null;holding=false}
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(b){e.preventDefault();action(b.dataset.do)}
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
 if(k==='KeyI'&&!e.repeat&&(!modal||modal==='bag')){modal?hide():inventory(true);return}
 if(modal){if(modal==='perk'&&/^Digit[123]$/.test(k)&&!e.repeat)pickPerk(+k[5]-1);return}
 if(['Space','Tab','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter'].includes(k))e.preventDefault();
 keys[k]=true;if(e.repeat)return;
 if(k==='KeyJ'){P.attackHold=.18;P.goal=null}
 if(k==='Space')tapSkill(4);
 if(k==='KeyF')tapSkill(5);
 if(k==='KeyG')lootAround();
 if(k==='KeyB')lightAction();
 if(k==='KeyU')runePanel();
 if(k==='KeyM')visitMerchant();
 if(k==='KeyT'&&S.pending)perkPanel();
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
 let dt=Math.max(0,Math.min(.085,(t-frameLast)/1000));frameLast=t;visualT+=dt;
 if(mode==='play'&&!modal){
  let n=Math.ceil(dt*60);for(let j=0;j<n&&!modal;j++)tick(dt/n);
  camera(dt);if(t-lastHud>60){updateHUD();lastHud=t}
 }
 if(!modal||modal!==paintedPanel||paintW!==width||paintH!==height)render();
 paintedPanel=modal;paintW=width;paintH=height;
 requestAnimationFrame(frame)
}
async function boot(){
 resize();let images='cover logo portraits hero back enemy lunge boss props pool terrain items skills magic utility marsh fort heart cloister belfry altar relics paving fiends raid titans runes legendary'.split(' '),done=0;
 try{
  await Promise.all(images.map(k=>new Promise((ok,fail)=>{
   let m=new Image();pics[k]=m;m.onload=()=>{$('progress').value=++done/images.length;ok()};m.onerror=()=>fail(k);m.src=art(k)
  })));
  $('loading').hidden=true;title();requestAnimationFrame(frame)
 }catch(e){$('loading').innerHTML='<h2>그림을 불러오지 못했습니다.</h2><p>압축 파일을 모두 푼 뒤 다시 실행해 주세요.</p><p>'+e+'.webp</p>'}
}
boot();

