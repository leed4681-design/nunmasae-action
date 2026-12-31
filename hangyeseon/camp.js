'use strict';
let pouchResult=null;
let runeSkill=0,runeChoice=0,runeFrom='',bet=0,latest=null;
function markSockets(){
 const key=hud.querySelector('.runeKey');
 if(!key)return;
 key.classList.toggle('fresh',!!S.newStones.length);
 key.title='기술 룬 · '+S.stars.filter(Boolean).length+'/'+sigils.length;

 for(let j=0;j<4;j++){
  let b=$('cmd'+j);if(!b)continue;
  b.querySelector('.runeMarks')?.remove();
  if(S.runes[j].length)b.insertAdjacentHTML('beforeend','<div class="runeMarks">'+S.runes[j].map(r=>icon('runes',r)).join('')+'</div>');
  b.title=H.moves[j][0]+(S.runes[j].length?' · '+S.runes[j].map(i=>sigils[i][0]+' '+starLabel(gradeOf(i))).join(' / '):'')
 }
}
function campTools(){
 return '<div class="campTools">'+button('light',icon('runes',9)+'<span id="lightText"></span>','lightBtn')+button('trader',icon('utility',7)+'<span>상인</span>','tradeBtn')+button('sanctum',icon('utility',8)+'<span>성소</span>','sanctumKey')+'</div>'
}
function updateCamp(){
 const l=closestFire(),ready=dist(P,l)<=210;
 const meter=$('mindBar');meter.style.width=S.mind+'%';meter.parentElement.classList.toggle('panic',G.haunt);
 set('mind','정신 '+Math.ceil(S.mind)+'  '+(G.cleared?'안정':P.lit?(S.mind>=99.99?'빛 안':'회복'):G.haunt?'광폭':'어둠'));
 const prompt=ready&&l.t>0?'보강 '+Math.ceil(l.t)+'초':('점화 '+(S.flint?'×'+S.flint:'별철 3'));
 set('lightText',prompt);const b=$('lightText').parentElement;b.classList.toggle('closeFire',ready);b.classList.toggle('warning',!P.lit&&S.mind<45);b.title='가까운 불씨를 밝힙니다 (B) · 부싯돌 '+S.flint+' · 별철 '+S.ore;
 document.querySelector('.tradeBtn').classList.toggle('readyShop',dist(P,G.merchant)<170);
}
function fieldBook(){
 if(R)return survivalBook()
 show('fieldBook',head('불을 지키는 법','pause')+'<div class="fieldBook">'+
 '<h3>불빛을 따라</h3><p>처음 만난 상인 곁의 등불은 꺼지지 않습니다. 지도에서 회색 점은 꺼진 불씨, 주황색은 불빛입니다. 빛 안에서는 정신력이 회복되고 피해가 12% 줄어듭니다.</p>'+
 '<h3>부싯돌과 별철</h3><p>점화(B)를 누르면 가장 가까운 불씨로 이동해 불을 붙입니다. 부싯돌 1개가 먼저 쓰이고, 없으면 별철 3개가 듭니다. 43초 동안 타며 다시 밝히면 반경이 두 번까지 넓어집니다. 적 6명당 부싯돌 1개, 불 근처에서 처치할 때마다 2.8초를 더 얻습니다.</p>'+
 '<h3>어둠을 이용하는 법</h3><p>정신력 35 미만에서 어둠 속 적의 공격이 거세지고 환영이 나타납니다. 밤눈 룬은 이때 더 강해집니다. 환경 설정에서 긴장을 낮출 수 있습니다.</p>'+
 '<h3>거점과 기술 룬</h3><p>상인(M)을 누르면 거점으로 돌아가 거래합니다. 전투 중에는 거래할 수 없습니다. 룬(U)에서 기술마다 두 개씩 새길 수 있습니다. 정예·수문장·봉인함마다 룬이 하나씩 떨어집니다. 보라색은 처음 보는 룬, 청록색은 가지고 있는 룬입니다. 룬 주머니는 별철 10개입니다. 같은 룬을 주우면 ★3까지 강해지며 자유롭게 옮겨 꽂을 수 있습니다.</p>'+
 '<p class="muted">누적 점화 '+S.lit+'회　·　환영 처치 '+S.shades+'　·　장비 뽑기 '+S.draws+'회　·　룬 주머니 '+S.pouches+'개</p></div>','middle')
}
function chantOfRune(i){for(let c=0;c<chants.length;c++)if(chants[c][2]===i)return c;return -1}
// v4.6.1 — 룬 프리셋 3칸 (현재 4×2 구성을 저장하고 한 번에 교체)
function runePresetList(){
 const cur=Array.isArray(S.runePresets)?S.runePresets:[];
 S.runePresets=[0,1,2].map(k=>Array.isArray(cur[k])&&cur[k].length===4?cur[k].map(r=>Array.isArray(r)?r.slice(0,2):[]):null);
 return S.runePresets
}
function runePresetSame(p){return !!p&&p.every((r,k)=>Array.isArray(r)&&r.length===S.runes[k].length&&r.every((v,j)=>v===S.runes[k][j]))}
function runePresetSave(i){
 const P=runePresetList();P[i]=S.runes.map(r=>r.slice());
 if(typeof save==='function')save();
 sound.play('forge');say('프리셋 '+(i+1)+'에 저장');if(modal==='runes')runePanel()
}
function runePresetUse(i){
 const P=runePresetList(),p=P[i];
 if(!p||!p.length)return runePresetSave(i);
 S.runes=[0,1,2,3].map(k=>(p[k]||[]).slice(0,2));
 if(typeof R!=='undefined'&&R&&typeof evolveAll==='function')evolveAll();
 markSockets();save();sound.play('forge');say('프리셋 '+(i+1)+' 적용');if(modal==='runes')runePanel()
}
function runePanel(){
 const priorScroll=modal==='runes'?panel.querySelector('.stoneGrid')?.scrollTop:null;
 if(modal!=='runes'){runeFrom=modal;runeSkill=0;runeChoice=modal==='trader'&&pouchResult?pouchResult.i:(S.newStones.at(-1)??S.runes[0][0]??0)}
 const current=S.runes[runeSkill],contains=current.includes(runeChoice),chosen=sigils[runeChoice],who=S.runes.findIndex(a=>a.includes(runeChoice));
 const rank=gradeOf(runeChoice),locked=rank===0;
 if(S.newStones.includes(runeChoice)){
  S.newStones=S.newStones.filter(x=>x!==runeChoice);markSockets();save()
 }
 let acts=contains?'룬 빼기':who>=0?'옮겨 꽂기':'룬 꽂기';
 const full=current.length>=2&&!contains;
 const live=c=>c>=0&&typeof R!=='undefined'&&R&&R.spells[c]>0;
 const fit=r=>{const c=chantOfRune(r);return live(c)?icon('runes',r).replace('class="icon"','class="icon awakeFit"'):icon('runes',r)};
 const form='<div class="skillList">'+H.moves.map((m,k)=>{
  let c=S.runes[k];
  return button('socket'+k,icon('skills',S.id*4+k)+'<span><strong>'+m[0]+'</strong><small>'+fmtS(m[1]*(1-A.cdr/100)*runeCD(c))+'</small></span>'+
   '<div class="fittings">'+[0,1].map(p=>c[p]==null?'<em>＋</em>':fit(c[p])).join('')+'</div>',runeSkill===k?'chosen':'')
 }).join('')+'</div>';
 const grid='<div class="stoneGrid">'+sigils.map(([n],i)=>{
  const j=S.runes.findIndex(x=>x.includes(i)),level=gradeOf(i),c=chantOfRune(i),on=live(c)&&j>=0;
  const flag=(j>=0?'<small>'+(j+1)+'</small>':'')+(S.newStones.includes(i)?'<b class="dot" title="새 룬"></b>':'');
  const tag=on?'<i class="awakeTag'+(R.awake[c]?' on':'')+'">'+(R.awake[c]?'각성됨':'각성 짝')+'</i>':'';
  return button('stone'+i,icon('runes',i)+'<span>'+n+'<em>'+(level?starLabel(level):'미발견')+'</em>'+tag+'</span>'+flag,
   (level?'rank'+level:'locked')+(i===runeChoice?' chosen':'')+(j===runeSkill?' inscribed':'')+(on?' awakePair':''))
 }).join('')+'</div>';
 const actionHTML=locked?'<aside class="hintLock">획득 전</aside>':full?'<div class="swap"><small>교체할 룬 선택</small>'+current.map((n,j)=>button('swap'+j,sigils[n][0])).join('')+'</div>':button('inscribe',acts,contains?'':'primary');
 const c0=chantOfRune(runeChoice);
 const chantNote=locked||c0<0?'':'　·　'+(live(c0)?(R.awake[c0]?chants[c0][0]+' 각성 완료':chants[c0][0]+' 각성 조건') :chants[c0][0]+' 각성 짝 룬');
 const caption=locked?stoneHint(runeChoice):(who>=0?H.moves[who][0]+'에 장착':'미장착')+'　·　'+(rank===3?'최고 단계':'같은 룬 획득 시 '+starLabel(rank+1))+chantNote;
 const detail='<div class="runeDetail '+(locked?'locked':'rank'+rank)+'">'+icon('runes',runeChoice)+'<div><h3>'+chosen[0]+(locked?'':' '+starLabel(rank))+' · '+chosen[1]+'</h3><p>'+runeText(runeChoice)+'</p><small>'+caption+'</small></div>'+actionHTML+'</div>';
 const presets=runePresetList();
 const presetHTML='<div class="runePresets" role="group" aria-label="룬 프리셋">'+presets.map((p,i)=>{
  const on=runePresetSame(p),n=p?p.reduce((a,r)=>a+r.length,0):0;
  return '<div class="rp'+(on?' active':'')+(p?'':' empty')+'">'+button('preset'+i,'<b>프리셋 '+(i+1)+'</b><small>'+(p?(on?'사용 중 · ':'')+n+'룬':'비어 있음')+'</small>')+(p?button('presetSave'+i,'저장'):'')+'</div>'
 }).join('')+'</div>';
 const closeTo={bag:'bagBack',pause:'pause',trader:'shopBack'}[runeFrom]||'close';
 show('runes','<header><h2>기술 룬</h2><small>발견 '+S.stars.filter(Boolean).length+' / '+sigils.length+'　·　기술당 2칸</small>'+closeButton(closeTo)+'</header>'+presetHTML+'<div class="runeLayout">'+form+grid+'</div>'+detail,'runeWindow');
 const gridEl=panel.querySelector('.stoneGrid');
 if(priorScroll!=null)gridEl.scrollTop=priorScroll;
 else if(runeChoice>=16)gridEl.scrollTop=gridEl.scrollHeight
}
function inscribe(idx){
 if(modal!=='runes'||!gradeOf(runeChoice))return;
 let c=S.runes[runeSkill],i=c.indexOf(runeChoice);
 if(i!==-1)c.splice(i,1);
 else{
  if(c.length>=2&&idx==null)return;
  for(let a of S.runes){let p=a.indexOf(runeChoice);if(p>=0)a.splice(p,1)}
  if(idx!=null)c.splice(idx,1,runeChoice);else c.push(runeChoice)
 }
 if(R)evolveAll();markSockets();save();sound.play('forge');runePanel()
}
function visitMerchant(){
 if(R){latest=pouchResult=null;bet=0;merchant();return}
 if(G.active)return say('전투를 마치면 상인과 거래할 수 있습니다.');
 if(dist(P,G.merchant)>174){go(G.merchant,'trader');return say('거점의 상인에게 돌아갑니다.')}
 latest=pouchResult=null;bet=0;merchant()
}
function merchant(){
 const maxed=S.stars.every(x=>x===3);
 const title=pouchResult?'<div class="drawResult runePrize rank'+pouchResult.rank+'">'+icon('runes',pouchResult.i)+'<div><strong>'+stoneMessage(pouchResult)+'</strong><p>'+runeText(pouchResult.i)+'</p></div>'+button('runes','룬 보기','slim')+'</div>':latest?'<div class="drawResult grade'+latest.grade+'">'+icon(...equipImage(latest))+'<div><strong style="color:'+colors[latest.grade]+'">'+grades[latest.grade]+' · '+latest.name+'</strong><p>'+(latest.grade===3?relics[relicId(latest)][1]:Object.entries(latest.stats).map(([k,v])=>attrs[k]+' +'+stat(k,v)).join('　'))+'</p></div>'+button('inspectDraw','비교','slim')+'</div>':
 '<div class="quote">“별철엔 주인이 없지. 손에 쥐기 전까진.”</div>';
 const saved=S.dry===4?'다음 거래 전설 확정':'전설 보장까지 최대 '+(5-S.dry)+'회';
 let hdr='<header><h2>별철 상인</h2><div class="ore">'+icon('utility',7)+' 별철 '+S.ore+'</div>'+closeButton()+'</header>';
 let choices=slots.map((n,k)=>button('bet'+k,icon('items',k?k*4+3:S.id)+'<span>'+n+'</span>',bet===k?'chosen':'')).join('');
 show('trader',hdr+'<div class="shop"><div class="dealer"></div><div class="sales"><h3>장비 뽑기</h3><div class="shopSlots">'+choices+'</div><div class="odds"><span>마법 10%</span><span>희귀 66%</span><span>전설 24%</span></div><p>'+saved+'</p>'+
 button('draw',slots[bet]+' 뽑기 · 별철 '+tradePrice(),'primary wide')+'</div></div>'+
 button('pouch',icon('runes',11)+'<div><strong>룬 주머니</strong><small>'+(maxed?'모든 룬 최고 단계':'무작위 1개 · 중복 시 ★3까지 강화')+'</small></div><b>'+(maxed?'완료':'별철 10')+'</b>','pouchBtn')+title+'<footer>'+button('focus4','세트 추적 · '+(S.focusSet==null?'무작위':weaves[S.focusSet][0]),'slim track4')+button('inventory','가방 '+S.bag.length+'/48　›','inline')+'</footer>','shopWindow')
}
function draw(){
 if(modal!=='trader'||!R&&(G.active||dist(P,G.merchant)>175))return;
 if(S.ore<tradePrice())return say('별철이 부족합니다. 가방에서 장비를 분해하세요.');
 if(S.bag.length>=48)return say('가방에 빈칸이 없습니다.');
 S.ore-=tradePrice();pouchResult=null;latest=trialItem(bet);S.bag.unshift(latest);
 save();merchant();sound.play(latest.grade===3?'legend':'forge')
}
function campAction(a){
 if(a==='legacy'){resumeV2(choice,true);return true}
 if(mode!=='play')return false;
 if(a==='fieldBook')fieldBook();
 else if(a==='runes')runePanel();
 else if(a==='light')lightAction();
 else if(a==='trader')visitMerchant();
 else if(a==='draw')draw();
 else if(a==='pouch')pouch();
 else if(a==='shopBack')merchant();
 else if(a==='inspectDraw'){selected=latest;forgeView=false;inventory()}
 else if(/^bet\d$/.test(a)){bet=+a.at(-1);merchant()}
 else if(/^socket\d$/.test(a)){runeSkill=+a.at(-1);runeChoice=S.runes[runeSkill][0]??runeChoice;runePanel()}
 else if(/^stone\d+$/.test(a)){runeChoice=+a.slice(5);runePanel()}
 else if(a==='inscribe')inscribe();
 else if(/^swap\d$/.test(a))inscribe(+a.at(-1));
 else if(/^presetSave\d$/.test(a))runePresetSave(+a.at(-1));
 else if(/^preset\d$/.test(a))runePresetUse(+a.at(-1));
 else return false;
 return true
}
