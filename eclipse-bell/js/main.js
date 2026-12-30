import {Duel,bosses,gifts,stamp,clamp} from './duel.js'
import {Sound} from './audio.js'
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s))
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('bell.'+key))??fallback}catch{return fallback}}
const save=(key,data)=>{try{localStorage.setItem('bell.'+key,JSON.stringify(data))}catch{}}
const settings=Object.assign({sound:true,music:.46,level:0,quality:0,shake:true},read('prefs',{}))
const audio=new Sound(),game=new Duel(receive)
let view,windowName='',ready=false,requested=false,failed=false,initMessage='',then=0,ticks=0,perf=0,slowFrames=0
let touch=false,stick=[0,0],stickId=-1,keys=new Set(),pointers=new Map()
const pad=Object.fromEntries(all('.padKey').map(b=>[b.dataset.key,b]))
const labels=['첫 번째 종','두 번째 종','마지막 종']
const map={KeyJ:'light',KeyK:'heavy',KeyF:'parry',KeyQ:'special',Space:'dodge',ShiftLeft:'dodge'}
const modeName=()=>settings.level?'악몽':'보통'
const recordKey=()=>settings.level?'night':'normal'
const getQuality=()=>settings.quality|| (touch?.9:1)
const updateText=(id,text)=>{let s=String(text);if($(id).textContent!==s)$(id).textContent=s}
const handleSound=()=>{audio.init();if(!audio.on)return;audio.play('ui')}
const msg=(id,text)=>{const n=$(id);n.classList.remove('show');n.textContent=text;void n.offsetWidth;n.classList.add('show')}
function sync(){
 audio.on=settings.sound;audio.music=settings.music;audio.mix()
 $('sound').classList.toggle('off',!settings.sound);$('sound').ariaLabel=settings.sound?'소리 끄기':'소리 켜기'
 all('[data-level]').forEach(b=>{const yes=+b.dataset.level===settings.level;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',yes)})
 view?.setShake(settings.shake?1:0);save('prefs',settings)
}
function reset(){
 keys.clear();stick=[0,0];stickId=-1;$('joy').style.transform='';pointers.clear();Object.values(pad).forEach(n=>n.classList.remove('pressed'));game.clear()
}
function layout(){
 touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0||innerWidth<960||innerHeight<535
 document.body.classList.toggle('touch',touch)
 view?.resize(innerWidth,innerHeight,getQuality());perf=ticks=slowFrames=0;reset()
}
function start(){
 if(failed){openPanel('error');return}
 if(!ready){requested=true;$('start').disabled=true;updateText('loading','성문을 여는 중…');return}
 requested=false;$('start').disabled=false;updateText('loading','');closePanel();reset();game.start(!!settings.level)
}
function home(){
 game.paused=false;game.p=null;game.setMode('title');closePanel();reset();document.body.dataset.mode='title'
}
function row(a,b){return '<div class="row"><strong>'+a+'</strong><p>'+b+'</p></div>'}
const cmd=(go,s,primary=false)=>'<button data-go="'+go+'" class="'+(primary?'primary':'')+'">'+s+'</button>'
function closePanel(){
 $('overlay').hidden=true;$('panel').innerHTML='';windowName=''
 $('tools').inert=false;$('title').inert=false
}
function openPanel(name){
 if(requested){requested=false;$('start').disabled=false;updateText('loading','')}
 windowName=name
 const panel=$('panel'),prev=game.paused?'pause':'close',g=game
 let head='',sub='',content='',buttons='',kind=''
 if(name==='pause'){
  head='일시 정지';sub=g.cfg.place
  let list=gifts.flat().filter(x=>g.flags[x.id]).map(x=>x.name).join(' · ')
  content='<p>'+g.cfg.omen+'</p>'+(list?'<p class="fine">보유 유물　'+list+'</p>':'')
  buttons=cmd('resume','계속하기',true)+cmd('guide','전투 교본')+cmd('prefs','설정')+cmd('quit','제목 화면')
 }else if(name==='quit'){
  sub='원정 중단';head='원정을 마칠까요?';content='<p>지금까지 얻은 유물과 이번 원정의 진행 상황이 사라집니다.</p>'
  buttons=cmd('resume','계속하기',true)+cmd('home','원정 중단')
 }else if(name==='guide'){
  head='전투 교본';sub='시선은 언제나 적에게';kind='guide'
  content='<div class="rows">'+[
   [touch?'왼쪽 스틱':'W A S D','적을 바라보며 전후좌우로 이동'],
   [touch?'공격':'좌클릭 · J','누르고 있으면 3연격과 접근'],
   [touch?'강공격':'우클릭 · K','길게 눌러 모은 뒤 놓아 강타'],
   [touch?'패링':'패링 · F','<span class="gold">금빛</span> 막대가 끝까지 차기 직전에 받아치기'],
   [touch?'회피':'회피 · Space','<span class="redText">붉은빛</span>은 패링 불가. 옆으로 회피'],
   ['저스트 회피','적중 직전에 피하고 공격해 반격'],
   ['체간 붕괴','체간이 차면 가까이서 공격해 처형'],
   [touch?'특수기':'특수기 · Q','기력 100에서 무적 돌진과 광역 참격']
  ].map(a=>row(...a)).join('')+'</div><p class="fine">보스마다 생명 전부 회복 · 재도전 시 시간 누적<br>빠르게 격파하고 피격을 줄일수록 등급이 오릅니다.</p>'
  buttons=cmd(prev,'돌아가기',true)
 }else if(name==='prefs'){
  head='설정';sub='소리와 화면'
  content='<label class="row">전체 소리<input id="audioOn" type="checkbox" '+(settings.sound?'checked':'')+'></label><label class="row">배경음악<input type="range" min="0" max=".8" step=".02" id="volume" value="'+settings.music+'"></label><label class="row">화면 흔들림<input type="checkbox" id="shake" '+(settings.shake?'checked':'')+'></label><label class="row">렌더링 해상도<select id="quality">'+[[0,'자동'],[1,'높음'],[.8,'보통'],[.6,'성능 우선']].map(a=>'<option '+(settings.quality===a[0]?'selected':'')+' value="'+a[0]+'">'+a[1]+'</option>').join('')+'</select></label><p class="fine">자동 모드는 전투 중 기기 성능에 맞춰 해상도를 조정합니다.</p>'
  buttons=cmd(prev,'돌아가기',true)
 }else if(name==='history'){
  head='원정 기록';sub='이 기기에 남긴 최단 시간'
  content=['normal','night'].map((k,i)=>{let a=read(k,null);return row(i?'악몽':'보통',a?a.rank+' 등급　'+stamp(a.time)+'　'+a.hits+'회 피격':'완주 기록 없음')}).join('')+'<p class="fine">악몽에서는 보스의 체력과 공격력이 증가하고 예고 시간이 짧아집니다.</p>'
  buttons=cmd('close','돌아가기',true)
 }else if(name==='reward'){
  kind='wide';head='유물을 선택하세요';sub=g.cfg.name+' 격파　·　'+stamp(g.shownTimes.at(-1))
  content='<p>생명을 모두 회복하고 선택한 유물과 함께 다음 전투에 진입합니다.</p><div id="loot">'+gifts[g.index].map((r,j)=>'<button class="lootItem" data-relic="'+j+'"><i class="relic" style="background-position:'+(j*50)+'% '+(g.index*100)+'%"></i><h3>'+r.name+'</h3><p>'+r.desc+'</p></button>').join('')+'</div>'
 }else if(name==='loss'){
  sub=g.cfg.name+'　·　남은 생명 '+Math.ceil(g.b.hp/g.b.max*100)+'%';head='종소리가 멎었다'
  content='<p>'+g.cfg.omen+'</p><p class="fine">재도전하면 유물을 보존하고 이 전투부터 다시 시작합니다.<br>원정 시간은 계속 누적됩니다.</p>'
  buttons=cmd('retry','다시 도전',true)+cmd('new','처음부터')+cmd('home','제목 화면')
 }else if(name==='result'){
  let prev=read(recordKey(),null),best=!prev||prev.time>g.clock
  if(best)save(recordKey(),{time:g.clock,rank:g.rank,hits:g.stats.hits})
  head='새벽의 종이 울렸다';sub=modeName()+'　·　'+(best?'최단 기록 경신':'원정 완료')
  content='<div class="rank">'+g.rank+'</div><div class="score">'+stamp(g.clock)+'</div>'+g.shownTimes.map((time,i)=>row(bosses[i].name,stamp(time))).join('')+'<p class="fine">패링 '+g.stats.parry+'　저스트 회피 '+g.stats.dodge+'　처형 '+g.stats.execute+'<br>피격 '+g.stats.hits+'　재도전 '+g.stats.deaths+'</p>'
  buttons=cmd('new','기록 재도전',true)+cmd('home','제목 화면')
 }else if(name==='error'){
  head='전장을 열 수 없습니다';sub='실행 환경 확인'
  content='<p class="errorMsg">'+initMessage+'</p>';buttons=cmd('reload','다시 불러오기',true)+(g.mode==='title'?cmd('close','돌아가기'):'')
 }
 panel.className=kind;panel.innerHTML='<div class="kicker">'+sub+'</div><h2>'+head+'</h2>'+content+(buttons?'<div class="actions">'+buttons+'</div>':'')
 $('overlay').hidden=false;$('overlay').scrollTop=0;$('title').inert=true;$('tools').inert=true
 if(name==='prefs'){
  $('volume').oninput=e=>{settings.music=+e.target.value;sync()}
  $('audioOn').onchange=e=>{settings.sound=e.target.checked;sync()}
  $('shake').onchange=e=>{settings.shake=e.target.checked;sync()}
  $('quality').onchange=e=>{settings.quality=+e.target.value;sync();layout()}
 }
}
function change(m){
 const g=game
 document.body.dataset.mode=m;reset()
 audio.mix(['play','phase','intro','victory'].includes(m),g.index,g.b?.phase||1)
 if(['reward','loss','result'].includes(m)){openPanel(m);return}
 if(m==='title')return
 if(m==='play'){
  $('float').replaceChildren()
  updateText('stage',g.cfg.place);updateText('bossName',g.cfg.name);updateText('phaseNum',g.b.phase===1?'Ⅰ':'Ⅱ')
  $('alert').hidden=true;$('feedback').className='';$('help').className=''
  if(g.index===0&&g.b.phase===1)msg('help',touch?'공격을 계속 누르면 자동으로 접근해 연격합니다':'좌클릭을 유지하면 접근해 연격합니다')
  hud()
 }else{
  const intro=m==='intro',phase=m==='phase'
  $('skip').hidden=!(intro||phase)
  updateText('chapter',intro?labels[g.index]+'　·　'+g.cfg.place:phase?'두 번째 국면':m==='victory'?g.cfg.name:'')
  updateText('heading',intro?g.cfg.name:phase?g.cfg.change:m==='victory'?'거신 격파':'')
  updateText('omen',intro?g.cfg.omen:'')
 }
}
function receive(type,data){
 if(type==='mode'){change(data);return}
 if(type==='pause'){
  reset();audio.mix(!data);if(data)openPanel('pause');else closePanel();return
 }
 view?.hit(type,data,game);audio.play(type,data,game)
 if(type==='hit'){
  const p=game.p,b=game.b
  const [x,y]=view?.project(.7*b.x+.3*p.x,2.75,.7*b.z+.3*p.z)||[0,0]
  const n=document.createElement('i');n.textContent=data.damage
  n.className=data.heavy?'crit':'';n.style.cssText='top:'+y+'px;left:'+clamp(x+innerWidth*(.035+.07*Math.random()),20,innerWidth-68)+'px'
  n.onanimationend=()=>n.remove();$('float').append(n)
 }
 if(type==='text'||type==='parry'||type==='perfect'||type==='break'){
  msg('feedback',type==='text'?data:({parry:'패링',perfect:'저스트 회피',break:'체간 붕괴'})[type])
 }
 if(type==='tip')msg('help',data)
}
function hud(){
 const {p,b,area:a,clock}=game
 const bar=(name,v)=>$(name).style.transform='scaleX('+clamp(v)+')'
 updateText('clock',stamp(clock));updateText('health',p.hp);updateText('energy',Math.floor(p.energy))
 bar('hp',p.hp/p.max);bar('hpTrail',p.hp/p.max);bar('ki',p.energy/100);bar('bossHp',b.hp/b.max);bar('bossTrail',b.hp/b.max);bar('posture',b.posture/100)
 let cue='',state='',pct=0
 if(b.stun>0&&p.action!=='execute'){cue=game.distance>6.6?'가까이 접근':'공격으로 처형';pct=b.stun/3.8}
 else if(a&&!a.done){cue=a.name+'　·　'+(a.gold?'패링':a.key==='halo'?'안쪽으로':'회피');pct=a.progress;state=(a.gold?'':'red')+(a.time*(1-pct)<=.21?' now':'')}
 else if(p.counter>0){cue='공격으로 반격';state='blue';pct=p.counter/1.45}
 else if(p.action==='charge'){cue=p.power>=1?'강타 준비':'힘 모으기';state='blue';pct=p.power}
 else if(game.field){cue='잔불을 피하세요';state='red';pct=game.field.left/.64}
 $('alert').hidden=!cue;$('alert').className=state;updateText('cue',cue)
 $('beat').firstElementChild.style.transform='scaleX('+clamp(pct)+')'
 for(let el of [$('pcSpecial'),pad.special])el.classList.toggle('ready',p.energy>=100)
 for(let el of [$('pcDodge'),pad.dodge])el.classList.toggle('spent',p.dodge>0)
 for(let el of [$('pcParry'),pad.parry])el.classList.toggle('spent',p.parry>0)
 pad.light.textContent=b.stun>0&&game.distance<6.6?'처형':p.counter>0?'반격':'공격'
}
function go(which){
 if(which==='close')return closePanel()
 if(which==='resume')return game.pause(false)
 if(which==='home')return home()
 if(which==='new')return start()
 if(which==='retry'){closePanel();game.retry();return}
 if(which==='reload'){location.reload();return}
 openPanel(which)
}
function keyPause(){
 if(failed&&game.mode!=='title')return
 if(['guide','prefs','quit','history','error'].includes(windowName))return go(game.paused?'pause':'close')
 if(game.mode==='intro'||game.mode==='phase')game.skip()
 else if(game.mode==='play')game.pause(!game.paused)
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.dataset.key)return
 handleSound()
 if(b.dataset.level){settings.level=+b.dataset.level;sync();return}
 if(b.dataset.go)return go(b.dataset.go)
 if(b.dataset.relic){closePanel();game.reward(+b.dataset.relic);return}
 if(b.id==='start')start()
 if(b.id==='pause')game.pause(true)
 if(b.id==='sound'){settings.sound=!settings.sound;sync()}
 if(b.id==='skip')game.skip()
 if(b.id==='full'){
  try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{$('full').hidden=true}
 }
})
function axes(){
 const key=k=>Number(keys.has(k))
 game.axis=[key('KeyD')-key('KeyA')+stick[0],key('KeyW')-key('KeyS')+stick[1]]
}
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 const code=e.code
 if(code==='Escape'){e.preventDefault();keyPause();return}
 if(windowName)return
 if(game.mode==='title'&&code==='Enter'&&!e.target.closest('button')){handleSound();start();return}
 if(['intro','phase'].includes(game.mode)&&['Space','Enter'].includes(code)){game.skip();e.preventDefault();return}
 if(game.mode!=='play')return
 if(['KeyA','KeyS','KeyW','KeyD'].includes(code)){keys.add(code);axes()}
 if(map[code]){game.input(map[code]);e.preventDefault()}
})
addEventListener('keyup',e=>{keys.delete(e.code);axes();if(map[e.code])game.input(map[e.code],false)})
function moveStick(e){
 const r=$('stick').getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
 const d=Math.hypot(x,y),k=Math.max(d,.31)
 stick=d<.062?[0,0]:[x/k,-y/k]
 $('joy').style.transform='translate('+(stick[0]*66)+'%,'+(-stick[1]*66)+'%)';axes()
}
document.addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('pointerdown',e=>{
 if(game.mode!=='play'||windowName)return
 const b=e.target.closest('[data-key]'),joy=e.target.closest('#stick')
 if(joy&&stickId===-1){e.preventDefault();stickId=e.pointerId;joy.setPointerCapture(e.pointerId);moveStick(e);return}
 const action=b?.dataset.key
 if(action){
  e.preventDefault()
  if(b){b.setPointerCapture(e.pointerId);b.classList.add('pressed')}
  pointers.set(e.pointerId,action);game.input(action)
 }
})
// Mouse buttons can overlap. Pointer events only report the first down and last up.
const mouseActions=['light','parry','heavy']
$('world').addEventListener('mousedown',e=>{
 if(game.mode!=='play'||windowName||!mouseActions[e.button]||e.sourceCapabilities?.firesTouchEvents)return
 e.preventDefault()
 const action=mouseActions[e.button]
 pointers.set('mouse'+e.button,action);game.input(action)
})
addEventListener('mouseup',e=>{
 const key='mouse'+e.button,action=pointers.get(key)
 if(action){game.input(action,false);pointers.delete(key)}
})
addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)})
function release(e){
 if(e.pointerId===stickId){stickId=-1;$('joy').style.transform='';stick=[0,0];axes()}
 const action=pointers.get(e.pointerId);if(!action)return
 game.input(action,false);pad[action].classList.remove('pressed');pointers.delete(e.pointerId)
}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
addEventListener('blur',()=>{reset();if(game.mode==='play'&&!game.paused)game.pause(true)})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(game.mode==='play'&&!game.paused)game.pause(true);audio.c?.suspend().catch(()=>{})}
 else {then=performance.now();audio.c?.resume().catch(()=>{})}
})
addEventListener('resize',layout)
function loop(now){
 const real=Math.max(0,(now-then)/1000);then=now
 if(!game.paused&&['play','intro','phase','victory','dead'].includes(game.mode)){
  const dt=Math.min(real,.1)
  game.tick(dt)
  view.frame(game,dt)
  if(game.mode==='play'){
   hud()
   if(!settings.quality&&real>0){
    perf+=Math.min(real,.25);ticks++
    if(perf>1.8){
     const fps=ticks/perf
     if(fps<41&&view.quality>.58)view.resize(innerWidth,innerHeight,Math.max(.58,view.quality-.12))
     else if(fps>57&&view.quality<getQuality()&&++slowFrames>3){view.resize(innerWidth,innerHeight,Math.min(getQuality(),view.quality+.055));slowFrames=0}
     ticks=perf=0
    }
   }
  }
 }
 requestAnimationFrame(loop)
}
async function init(){
 for(let i=0;i<52;i++){
  const e=document.createElement('i')
  e.style.cssText='left:'+(Math.random()*96-8)+'%;animation-duration:'+(5+Math.random()*8)+'s;animation-delay:'+(-Math.random()*13)+'s;scale:'+(Math.random()*1.24+.32)
  $('ash').append(e)
 }
 layout();sync()
 if(!document.fullscreenEnabled)$('full').hidden=true
 const ctx=$('world').getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 $('world').addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;game.paused=true;initMessage='그래픽 장치 연결이 끊겼습니다. 화면을 다시 불러와 주세요.';openPanel('error')})
 if(!ctx){
  initMessage='WebGL 2를 사용할 수 없습니다. 브라우저에서 그래픽 가속을 켠 뒤 다시 실행해 주세요.'
  failed=true;return
 }
 try{
  const {prepare}=await import('./render.js')
  view=await prepare($('world'),ctx)
  layout();sync()
  const warmup=new Duel();warmup.start();view.frame(warmup,.016)
  ready=true;then=performance.now();requestAnimationFrame(loop)
  if(requested)start()
 }catch(e){
  console.error(e);failed=true
  initMessage='전장 자료를 불러오지 못했습니다. 서버를 통해 게임 폴더 전체를 열어 주세요.'
  if(requested)openPanel('error')
 }
}
init()
