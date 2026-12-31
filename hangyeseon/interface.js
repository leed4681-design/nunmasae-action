'use strict';
const panel=$('panel'),screenUI=$('screen'),hud=$('hud');
let msgTimer,selected=null,forgeView=false,lastHud=0,bookMove=-1,perkChoices=[];
const stamp='<i class="seal">제<br>이<br>막</i>';
const line='<i class="rule"><b>◆</b></i>';
function icon(sheet,id){
 if(sheet==='runes'&&id>=16){sheet='stones';id-=16}
 let grid=sheet==='utility'?3:4;
 return '<i class="icon" style="background-image:url('+art(sheet)+');background-size:'+grid*100+'% '+grid*100+'%;background-position:'+((id%grid)*100/(grid-1))+'% '+(Math.floor(id/grid)*100/(grid-1))+'%"></i>'
}
function face(i){return '<i class="portraitImg" style="background-position:'+i*100/3+'% 16%"></i>'}
function button(act,t,cls=''){return '<button type="button" class="'+cls+'" data-do="'+act+'">'+t+'</button>'}
function closeButton(act='close'){return '<button type="button" aria-label="닫기" class="close" data-do="'+act+'">×</button>'}
function say(t,color='#ffdea4'){let n=$('note');n.textContent=t;n.style.color=color;n.classList.add('show');clearTimeout(msgTimer);msgTimer=setTimeout(()=>n.classList.remove('show'),2180)}
function title(){
 $('note').classList.remove('show');release();if(typeof voiceStop==='function')voiceStop();mode='title';G=P=S=R=null;expedition=false;document.body.classList.remove('survival');modal='';panel.hidden=hud.hidden=true;screenUI.hidden=false;screenUI.className='title';sound.fight(false);
 screenUI.innerHTML='<div class="titleMain"><div class="logo" aria-label="한계선"></div><div class="tagline"><span></span>심장이 내리는 밤<span></span></div>'+
 '<div class="titleActions">'+button('heroes','<i>◆</i> 심연 서바이벌 <i>◆</i>','primary journey')+
 button('storyMap','던전 지도<em>여섯 구역</em>','titleMap')+
 '<div class="titleSub">'+button('expedition','원정 모드','bare')+'<em></em>'+button('catalog4','밤의 도감','bare')+'<em></em>'+button('records','기록','bare')+'<em></em>'+button('config','환경 설정','bare')+'</div></div></div>'+
 '<div class="edition">'+'<i class="seal">심<br>연</i><span>끝없는 밤의 제단</span></div><div class="version">4.7.0</div>'
}
const MS_MARK=['一','二','三','四'];
function heroStats(h){
 const rows=[['생명',h.hp,350],['공격',h.atk,32],['속도',h.speed,270],['사거리',h.reach,359]];
 return rows.map(r=>'<div class="msStat"><span>'+r[0]+'</span><b>'+r[1]+'</b><i><u style="width:'+Math.round(28+72*Math.min(1,r[1]/r[2]))+'"></u></i></div>').join('')
}
// v4.4.0 — 선택한 선민의 짧은 성우 반응(voice.js 그대로 · 성우 ON/OFF 존중 · new Audio 없음)
function heroVoice(i){
 if(typeof voiceOn==='function'&&!voiceOn())return;
 if(typeof voicePlay!=='function')return;
 const fire=retry=>{
  if(mode!=='select'||choice!==i)return;
  let p;try{p=voicePlay('hero',i)}catch(e){return}
  if(p&&p.then)p.then(ok=>{
   if(!ok&&retry)setTimeout(()=>{if(mode==='select'&&choice===i&&voiceOn()){try{const q=voicePlay('hero',i);q&&q.catch&&q.catch(()=>{})}catch(e){}}},110)
  }).catch(()=>{})
 };
 fire(true)
}
function selectHero(i=choice){
 if(mode==='play'){release();S=P=G=R=null;document.body.classList.remove('survival')}
 choice=i;mode='select';screenUI.hidden=false;panel.hidden=hud.hidden=true;modal='';screenUI.className='choose';
 let h=heroes[i],s=slotData(i),m=h.moves[bookMove];
 screenUI.innerHTML='<section class="chooseInside"><header>'+button('title','‹　돌아가기','back')+'<h1>선민 선택</h1><div class="rightText">'+(expedition?'원정 모드':'심연 서바이벌')+'</div></header>'+
 '<div class="cards" aria-label="선민 넷">'+heroes.map((p,j)=>{
  let saved=slotData(j),on=i===j;
  return button('hero'+j,'<i class="msFace"></i><i class="msVeil"></i><i class="cardShade"></i>'+
   '<i class="msMark" aria-hidden="true">'+MS_MARK[j]+'</i>'+
   '<div class="cardTxt"><span>'+p.job+'</span><b>'+p.name+'</b></div>'+
   '<span class="msWeapon">'+p.weapon+'</span>'+
   (on?'<i class="msStamp" aria-hidden="true">선<br>택</i>':'')+
   (saved?'<small>레벨 '+saved.lv+'</small>':''),'heroCard msCard'+(on?' chosen':''))
 }).join('')+'</div>'+
 '<div class="desc msDesc"><div class="msIntro"><h2>'+h.name+' <span>'+h.job+'</span></h2>'+
 '<div class="msArms"><b>'+h.weapon+'</b><i>'+h.style+'</i><em>'+(h.title||'')+'</em></div>'+
 '<p class="lore">'+h.lore+'</p></div>'+
 '<div class="msSide"><div class="msStats">'+heroStats(h)+'</div><div class="moveRow">'+
 h.moves.map((a,j)=>button('info'+j,icon('skills',i*4+j)+'<span>'+a[0]+'</span>',bookMove===j?'viewing':'')).join('')+'</div></div></div>'+
 '<div class="passive">'+(m?'<b>'+m[0]+' · '+fmtS(m[1])+'</b> '+m[2]:'<b>고유 특성</b> '+h.passive)+'</div>'+
 '<footer><div class="slotInfo">'+(!expedition?trialSlot(s):s?'<strong>'+difficulty(s)+' · '+(s.done?(s.zone===2?'제2막 진입 가능':'제2막 완료'):zones[s.zone].name)+'</strong>  '+button('confirmReset','새로 시작','inline'):'종족별로 여정이 자동 저장됩니다.')+'　·　'+button('storyMap','던전 지도','inline')+'</div>'+
 (s&&(expedition||!s.trial)&&(s.routeZone??s.zone)<3&&(s.legacyPass||!s.v&&s.cycle>0)?button('legacy','제2막 직행','inline'):'')+(expedition?button('start',s?'이어 하기　›':'경계숲으로　›','primary'):trialButtons(s))+'</footer></section>'
}
function show(key,content,cls=''){
 if(!modal&&key!=='draft')release();if(modal!==key)$('note').classList.remove('show');modal=key;panel.hidden=false;
 panel.innerHTML='<section class="window '+cls+'">'+content+'</section>';sound.mix()
}
function hide(){
 $('note').classList.remove('show');const moving=modal==='draft';panel.hidden=true;panel.innerHTML='';modal='';sound.mix();if(!moving)release();if(mode==='play'&&S.pending&&!G.active&&!G.callT&&!R)perkPanel();if(mode==='play'&&R)onReturn()
}
function head(t,act='close'){return '<header><h2>'+t+'</h2>'+closeButton(act)+'</header>'}
function records(){
 show('records',head('여정 기록')+'<div class="statsList">'+heroes.map((h,i)=>{
  let r=slotData(i);return '<div class="record"><div class="disk">'+face(i)+'</div><div><b>'+h.name+'</b>　'+(r?'레벨 '+r.lv+' · '+tier(r.routeCycle??r.cycle)+'<p>처치 '+r.kills+'　수문장 '+r.bosses+'　전설 '+r.legends+'</p><p>완주 '+(r.totalRuns||0)+'회　'+(r.bestSurvival?'최단 '+clock(r.bestSurvival):r.best&&r.v?'최단 '+clock(r.best):zones[r.routeZone??r.zone].name)+(r.longest?'　무한 '+clock(r.longest):'')+(r.oldWins||!r.v&&r.wins?'　구판 '+(r.oldWins||r.wins)+'회':'')+'</p>':'<p>시작 전</p>')+'</div>'+button('open'+i,r?'계속':'선택','slim')+'</div>'
 }).join('')+'</div><p class="muted">현재 브라우저의 저장 기록입니다.</p>','middle')
}
function config(){
 show('config',head('환경 설정',mode==='play'?'pause':'close')+
 '<div class="settings">'+[['music','배경 음악'],['sound','효과음 · 환경음']].map(([id,t])=>'<label>'+t+'<input type="range" min="0" max="100" data-opt="'+id+'" value="'+opts[id]+'"><span id="'+id+'Num">'+opts[id]+'</span></label>').join('')+
 [['floating','조이스틱 위치'],['quickStick','짧은 조이스틱'],['oneHand','한 손 보조'],['alt','키보드 조작'],['shake','화면 흔들림'],['low','절전 효과'],['relax','정신력 긴장 완화']].map(([id,t])=>'<div>'+t+button('opt-'+id,id==='floating'?(opts.floating?'플로팅':'고정'):id==='alt'?(opts.alt?'클릭 이동 ＋ QWER':'WASD ＋ 1~4'):opts[id]?'켜짐':'꺼짐','slim')+'</div>').join('')+
 '<div>성우 음성'+button('voiceToggle',typeof voiceLabel==='function'?voiceLabel():'꺼짐','slim')+'</div>'+
 '<p class="muted">모바일 서바이벌에서 짧은 조이스틱은 22픽셀만 밀어도 전속력으로 달립니다. 한 손 보조는 위급할 때 물약과 점화, 난전에서 궁극기를 자동으로 씁니다. 긴장 완화는 정신력 소모를 68% 낮춥니다. 성우 음성은 선민 프롤로그·수문장 등장·엔딩에서 나옵니다.</p></div>'+button('full','전체 화면 전환','wide'),'middle')
}
function pause(){
 if(R)return trialPause();
 save();show('pause',head('잠시 멈춤')+'<h3>'+Z.name+'　·　'+difficulty(S)+'</h3><p>'+Z.story+'</p>'+
 '<div class="pauseStats">레벨 '+S.lv+'　·　'+clock(S.seconds)+'　·　'+S.kills+' 처치'+metaTitleLine()+'</div><div class="choices">'+button('close','계속 싸우기','primary')+button('sanctum',metaSanctumLabel())+button('storyMap','던전 지도')+button('roads4','종족 특성')+button('catalog4','밤의 도감')+button('guide','기술과 조작법')+button('fieldBook','등불과 상인 안내')+button('runes','기술 룬')+button('config','환경 설정')+button('records','여정 기록')+button('home','저장 후 첫 화면')+'</div>','middle')
}
function guide(){
 if(R)return battleGuide();
 show('guide',head(H.name+' · '+H.job,'pause')+'<div class="help"><p>'+H.passive+'</p>'+H.moves.map((m,i)=>'<div class="ability">'+icon('skills',S.id*4+i)+'<div><b>'+m[0]+'　'+fmtS(m[1]*(1-A.cdr/100)*runeCD(S.runes[i]))+'</b><p>'+m[2]+'</p></div></div>').join('')+
 '<h3>길 찾기와 전투</h3><p>위쪽 목표를 누르면 다음 봉인이나 가까운 적에게 이동합니다. 바닥을 눌러 이동하고 적을 누르면 추적해 공격합니다. 공격 버튼을 누르고 있으면 가까운 적을 계속 공격합니다.</p>'+
 '<p>붉은 예고 범위를 벗어나거나 회피하세요. 주황색 고리 안쪽은 안전합니다. 적 12마리마다 물약 하나를 얻습니다. 장비 이름표를 누르면 해당 장비를 줍습니다.</p>'+
 '<p>흡혈은 최대 생명력의 14%까지 한 번에 회복합니다. 한도는 매초 1막 8.9%, 2막 6.2%씩 다시 찹니다.</p><p>키보드　'+(opts.alt?'방향키로 이동 · QWER 기술':'WASD로 이동 · 1~4 기술')+'<br>J 연속 공격 · Space 회피 · F 물약 · G 줍기<br>I 가방 · T 특성 · Tab 목표 · Esc 멈춤<br>B 점화 · U 기술 룬 · M 별철 상인</p>'+
 '<p>지도의 금빛 점은 목표, 붉은 점은 적, 흰 점은 자신입니다. 보라색은 새 룬, 청록색은 중복 룬입니다. 정예와 수문장을 쓰러뜨리거나 봉인함을 열면 룬을 얻습니다. 상인의 룬 주머니는 별철 10개입니다.</p></div>','middle')
}
function quit(){save();title()}
function confirmReset(){show('reset',head('새로 시작')+'<p>'+heroes[choice].name+(expedition?'의 원정 모드 기록과 장비를 삭제합니다.':'의 서바이벌과 무한 심연 기록을 삭제합니다. 원정 기록은 남습니다.')+'</p><div class="pair">'+button('close','취소')+button('reset','지우고 시작','primary')+'</div>','middle')}
function defeat(){
 if(R)return trialLoss();
 save();show('defeat','<h3>'+Z.name+'</h3><h1>맥이 끊겼다</h1>'+line+'<p>장비와 특성은 보존됩니다.<br>현재 봉인에서 생명력과 물약을 채워 돌아옵니다.</p>'+
 '<div class="choices">'+button('retry','다시 일어서기','primary')+button('home','첫 화면')+'</div>','middle summary')
}
function passage(){
 if(R)return trialWin();
 if(S.step!==4||modal)return;
 if(S.pending)return perkPanel();
 const runeDrops=G.drops.filter(isStone),gems=runeDrops.length,left=G.drops.length-gems;
 const carried=gems?'<p style="color:#c9bcf3">회수할 룬　'+runeDrops.map(d=>stoneName(d.stone)).join(' · ')+'</p>':'';
 show('passage',head('수문장 격파')+'<h1>'+Z.boss+'</h1>'+line+'<p>'+Z.end+'</p>'+carried+
 '<p class="muted">'+(left||gems?'이동할 때 룬 '+gems+'개와 장비 '+left+'개를 자동 회수합니다. 룬은 가방 칸을 쓰지 않습니다.':'바닥의 전리품을 모두 회수했습니다.')+'</p>'+
 button('next',S.zone===2?'제2막 · 하인샤 회랑으로　›':S.zone<5?zones[S.zone+1].name+' 진입　›':'제2막 마치기　›','primary wide'),'middle summary')
}
function nextZone(){
 const ds=[...G.drops].sort((a,b)=>priority(b)-priority(a));
 for(const d of ds)if(!pickup(d,true))break;
 if(G.drops.length){
  show('overflow',head('가방이 가득 찼습니다.')+'<p>바닥에 장비 '+G.drops.length+'개가 남았습니다. 가방을 정리하거나 남은 장비를 별철로 바꾸고 이동할 수 있습니다.</p><div class="choices">'+button('space','가방 정리')+button('recycle','남은 장비 모두 분해 후 이동')+'</div>','middle');return
 }
 S.ground=[];
 if(S.zone===5){S.done=true;save();ending();return}
 S.zone++;S.fires=[];S.spent=false;S.mind=100;S.flint=Math.max(S.flint,2+metaSeedFlint());if(S.zone===3)S.legacyPass=false;S.step=0;S.potions=3+metaSeedPotions();S.hp=A.hp;loadZone()
}
function ending(){
 show('end','<div class="epilogue"><h3>제2막　·　'+difficulty(S)+'　완료</h3><h1>비가 멎은 자리</h1>'+line+
 '<p>'+Z.end+'</p><div class="score"><b>'+H.name+'　레벨 '+S.lv+'</b><b>'+clock(S.seconds)+'</b></div><p class="muted">누적 처치 '+S.kills+'　·　전설 '+S.legends+'　·　완주 '+S.totalRuns+'회</p>'+
 '<p>장비와 특성, 룬 단계를 가지고 더 강한 적과 맞섭니다.</p>'+
 '<div class="choices">'+button('nightmare',tier(S.cycle+1)+' 도전　›','primary')+button('home','첫 화면')+'</div></div>','middle summary')
}
function nightmare(){S.cycle++;S.mind=100;S.fires=[];S.flint=Math.max(S.flint,3+metaSeedFlint());S.spent=false;S.zone=S.step=0;S.seconds=0;S.opened=[];S.eliteStones=[];S.ground=[];S.done=false;S.potions=3+metaSeedPotions();S.hp=A.hp;loadZone()}
function perkPanel(){
 if(!S.pending)return;
 if(S.choices)perkChoices=S.choices;
 else{
  let a=talents.map((_,i)=>i).filter(i=>i<8||i>12||talent(i)<(i===8||i===9?2:3)).filter(i=>![2,3,4,5].includes(i)||A[['','','crit','haste','leech','cdr'][i]]<[0,0,85,95,18,55][i]);
  perkChoices=[];while(perkChoices.length<3)perkChoices.push(a.splice(Math.floor(rand(0,a.length)),1)[0]);S.choices=perkChoices;save()
 }
 show('perk','<h3>레벨 '+S.lv+'　·　생명력 회복</h3><h1>특성 선택</h1><div class="perks">'+perkChoices.map((j,i)=>{
  let t=talents[j];return button('pick'+i,icon('skills',j===6?S.id*4+3:t[3])+'<div><b>'+t[0]+'</b><p>'+(j===6?attrs[H.element]+' +50%':t[1])+'</p></div>')
 }).join('')+'</div><p class="muted">한 가지 특성을 고르세요. 남은 선택 '+S.pending+'회</p>','summary perkBox')
}
function pickPerk(i){S.perks.push(perkChoices[i]);S.pending--;delete S.choices;recalc();save();hide();if(S.pending&&!modal)perkPanel();sound.play('level')}
const MAIN_STAT=['atk','hp','crit','haste'];
function itemButton(it,i,equip=false){
 let cmp='';
 if(!equip&&it){
  const cur=S.gear[it.slot],key=MAIN_STAT[it.slot]||Object.keys(it.stats)[0],d=(it.stats[key]||0)-(cur?.stats[key]||0);
  cmp='<b class="cmp '+(d>0?'up':d<0?'down':'eq')+'" aria-label="장착 대비 '+attrs[key]+'">'+(d>0?'▲ +'+stat(key,d):d<0?'▼ −'+stat(key,-d):cur?'＝':'')+'</b>'
 }
 return button((equip?'gear':'bag')+i,(it?icon(...equipImage(it))+(it.up?'<small>+'+it.up+'</small>':''):'')+(equip?'<span>'+slots[i]+'</span>':'')+cmp,
 'item '+(equip?'equipped ':'')+(it&&it===selected?'active ':'')+(it?'grade'+it.grade:'empty')).replace('type="button"','type="button" aria-label="'+(it?it.name:slots[i])+'"')
}
function compare(it){
 if(!it)return '<div class="placeholder">'+icon('utility',3)+'<p>장비를 눌러 능력치를 확인하세요.</p></div>';
 const prev=S.gear[it.slot],worn=prev===it;
 const list=Object.keys({...it.stats,...(prev?.stats||{})});
 const cost=upgradeCost(it),roll=reforgeCost(it),val=dismantleValue(it);
 return '<div class="inspect"><div class="itemHeader">'+icon(...equipImage(it))+'<div><small style="color:'+colors[it.grade]+'">'+grades[it.grade]+' '+slots[it.slot]+'　·　장비 레벨 '+it.lv+'</small><h3 style="color:'+colors[it.grade]+'">'+it.name+(it.up?' +'+it.up:'')+'</h3></div></div>'+
 '<div class="compareHdr">'+(worn?'장착 중':prev?'장착 중　'+prev.name:'비어 있는 부위')+'</div>'+
 '<div class="props">'+list.map(k=>{
  let a=it.stats[k]||0,b=prev?.stats[k]||0,d=a-b;
  return '<div><span>'+attrs[k]+'</span><b>'+(!worn?stat(k,b)+' → ':'')+stat(k,a)+'</b>'+(!worn?'<strong class="'+(d>0?'green':d<0?'red':'')+'">'+(d>0?'▲ '+stat(k,d):d<0?'▼ '+stat(k,-d):'동일')+'</strong>':'')+'</div>'
 }).join('')+'</div>'+
 (it.grade===3?'<p class="power">'+relics[relicId(it)][1]+'</p>':prev?.grade===3?'<p class="red">교체 시 전설 효과 해제</p>':'')+
 weavePanel4(it)+forgePanel4(it)+'<div class="pair actions">'+(forgeView?
 button('upgrade',it.up>=5?'최대 강화':'강화 · '+cost,'primary')+button('reroll',it.grade?'재련 · '+roll:'일반 장비 불가'):
 button(worn?'unequip':'equip',worn?'해제':'장착','primary')+button(worn?'forge':'scrap',worn?'대장간':'분해 +'+val))+'</div>'+
 (forgeView&&R&&it.grade===3?button('inherit4','전설 계승　·　심장석 '+S.cinders4+'개 보유','wide alter4'):'')+(forgeView?'<p class="muted">강화는 주 능력치 상승, 재련은 추가 옵션 변경입니다. 한 줄을 보존하면 별철 4개가 추가됩니다.</p>':'')+'</div>'
}
function inventory(open=false){
 if(open){selected=S.bag[0]||S.gear.find(Boolean)||null;forgeView=false}
 const old=modal==='bag'?$('bagGrid')?.scrollTop||0:0;
 const text='<header><div class="tabs">'+button('bagTab','가방 '+S.bag.length+'/48',forgeView?'':'on')+button('forge','대장간',forgeView?'on':'')+button('runes','룬')+'</div><span class="ore">'+icon('utility',7)+' 별철 '+S.ore+'</span>'+closeButton()+'</header>'+
 '<div class="inventory"><section><div class="gear">'+S.gear.map((it,i)=>itemButton(it,i,true)).join('')+'</div>'+
 '<div class="sheet"><span>공격 '+A.atk+'</span><span>생명 '+A.hp+'</span><span>치명 '+A.crit+'%</span>'+button('sheet','능력치','inline')+'</div>'+
 '<div class="bagGrid" id="bagGrid">'+S.bag.map((it,i)=>itemButton(it,i)).join('')+'<i></i>'.repeat(Math.max(0,12-S.bag.length))+'</div>'+
 '<div class="bagTools">'+button('sort','등급순 정렬','inline')+(R&&S.archive?.length?button('reserve','보관함 '+S.archive.length,'inline'):'')+button('salvage','일괄 분해','inline')+'</div></section><section class="itemSide">'+compare(selected)+'</section></div>';
 show('bag',text,'bagWindow');$('bagGrid').scrollTop=old
}
function sheet(){
 show('sheet',head('능력치 · 레벨 '+S.lv,'bagBack')+'<div class="attrs">'+Object.keys(A).map(k=>'<p>'+attrs[k]+'<b>'+stat(k,A[k])+'</b></p>').join('')+'</div><p>종족 경험치 '+S.xp+' / '+need()+'</p><p>선택한 특성　'+(S.perks.map(j=>talents[j][0]).join(' · ')||'없음')+'</p>','middle')
}
function manage(act){
 let it=selected,i=S.bag.indexOf(it);
 if(act==='sort')S.bag.sort((a,b)=>b.grade-a.grade||b.lv-a.lv);
 if(act==='salvage'){
  // v4.6.1 — 등급 구간별 일괄 분해: 장착·전설·세트·강화(+)·재련 보존 장비는 절대 건드리지 않는다.
  const count=max=>S.bag.filter(i=>i.grade<=max&&!i.up&&!i.keep&&i.setId==null);
  const opt=(code,max,label)=>{
   const list=count(max),ore=list.reduce((a,i)=>a+dismantleValue(i),0);
   return '<button type="button" class="salvageTier" data-do="'+code+'"'+(list.length?'':' disabled')+'><b>'+label+'</b><small>'+list.length+'개 분해 · 별철 +'+ore+'</small></button>'
  };
  return show('confirm',head('일괄 분해','bagBack')+'<p class="salvageNote">가방에서 고른 등급 <b>이하</b>의 장비를 한 번에 분해합니다. 장착 장비 · 전설 · 세트 · 강화(+) · 재련 보존 장비는 제외합니다.</p>'+
   '<div class="salvageOpts">'+opt('salvageDo1',1,'일반 · 마법 이하')+opt('salvageDo2',2,'희귀 이하')+'</div>'+
   '<p class="muted">분해한 장비는 되돌릴 수 없습니다.</p><div class="pair">'+button('bagBack','취소')+'</div>','middle')
 }
 if(act==='salvageDo1'||act==='salvageDo2'){
  const max=act==='salvageDo1'?1:2,out=S.bag.filter(i=>i.grade<=max&&!i.up&&!i.keep&&i.setId==null);
  if(!out.length)return say('분해할 장비가 없습니다.');
  let ore=0;for(const o of out)ore+=dismantleValue(o);
  S.bag=S.bag.filter(i=>!out.includes(i));S.ore+=ore;selected=S.bag[0]||S.gear.find(Boolean)||null;
  sound.play('forge');say(out.length+'개 분해 · 별철 +'+ore)
 }
 if(act==='allScrap'){S.bag=S.bag.filter(i=>{if(!i.grade&&!i.up){S.ore+=2;return false}return true});selected=S.bag[0]||null;sound.play('forge')}
 if(it){
  const slot=it.slot,old=S.gear[slot];
  if(act==='equip'&&i>=0){S.gear[slot]=it;S.bag.splice(i,1,...(old?[old]:[]));sound.play('forge');say(it.name+' 장착')}
  if(act==='unequip'&&it===old){
   if(S.bag.length>=48)return say('가방에 빈칸이 없습니다.');
   S.gear[slot]=null;S.bag.unshift(it)
  }
  if(act==='scrap'&&i>=0&&(it.grade===3||it.up))return show('confirm',head('장비 분해','bagBack')+'<p>'+it.name+'을 분해하면 되돌릴 수 없습니다.</p>'+button('doScrap','분해 확정','primary wide'),'middle');
  if(['scrap','doScrap'].includes(act)&&i>=0){
   const value=dismantleValue(it);S.bag.splice(i,1);S.ore+=value;selected=S.bag[i]||S.bag[0]||null;sound.play('forge');say('별철 '+value+'개 획득')
  }
  if(act==='upgrade'){
   if(it.up>=5)return say('최대 강화 단계입니다.');
   const cost=upgradeCost(it);if(S.ore<cost)return say('별철이 부족합니다.');
   S.ore-=cost;it.up++;
   const key=Object.keys(it.stats)[0];it.stats[key]=Math.max(it.stats[key]+1,rollStats(it)[key]);
   sound.play('forge');say('강화 성공   +'+it.up)
  }
  if(act==='reroll')mill4(it)
 }
 recalc();save();inventory()
}

function buildHUD(){
 document.body.classList.toggle('survival',!!R);if(R)return trialHUD();
 screenUI.hidden=panel.hidden=true;hud.hidden=false;
 const keybind=opts.alt?'QWER':'1234',names=[...H.moves.map(m=>m[0]),'회피','물약','공격','줍기'],kb=[...keybind,'Space','F','J','G'];
 hud.innerHTML='<div class="hudShade"></div><button class="vitals" data-do="inventory"><div class="disk">'+face(S.id)+'</div><div class="bars"><div class="lv"><b>'+H.name+'</b> <span id="lv"></span></div><div class="hp"><i id="hpbar"></i><strong id="hp"></strong></div><div class="psy"><i id="mindBar"></i><strong id="mind"></strong></div><div class="xp"><i id="xpbar"></i></div><div id="state"></div></div></button>'+
 campTools()+'<div class="topRight">'+button('runes',icon('runes',1)+'<span>룬</span>','runeKey')+button('inventory',icon('utility',3)+'<span id="bagCount"></span>','pack')+button('pause','<i></i><i></i>','pause')+'</div>'+
 '<button data-do="seek" id="quest"><div id="place">'+Z.name+'</div><b id="task"></b></button>'+
 '<button data-do="seek" id="mapBox" aria-label="목표로 이동"><canvas id="map" width="232" height="150"></canvas></button>'+
 '<div id="bossHud" hidden><div id="bossTitle"></div><div class="hp"><i id="bossBar"></i><strong id="bossHP"></strong></div></div>'+
 '<div id="banner"></div><div id="combatTxt"></div><div id="intro"></div><button id="perkHint" data-do="perk" hidden></button>'+
 '<div id="combo"></div><div id="stick"><i id="knob"></i></div><div id="controls">'+names.map((n,i)=>
 '<button data-hit="'+i+'" id="cmd'+i+'" class="cmd cmd'+i+'" aria-label="'+n+'">'+(i<4?icon('skills',S.id*4+i):icon('utility',[2,0,1,4][i-4]))+
 '<em id="cd'+i+'"></em><b>'+kb[i]+'</b><span id="cmdName'+i+'">'+n+'</span></button>').join('')+'</div>'+
 '<div id="hint"></div><div id="storyTracker" hidden></div>';
 $('stick').classList.toggle('floating',opts.floating);
 if(typeof railIntroReset==='function')railIntroReset();
 lastHud=0;markSockets();updateHUD()
}
function minimap(){
 let g=$('map').getContext('2d');
 g.drawImage(pics[Z.map],0,0,232,150);g.fillStyle='#05090877';g.fillRect(0,0,232,150);
 function dot(p,col,r){g.beginPath();g.fillStyle=col;g.arc(p.x/MW*232,p.y/MH*150,r,0,TAU);g.fill();g.strokeStyle='#110c04';g.lineWidth=1.45;g.stroke()}
 if(!G.chest.opened)dot(G.chest,'#fce5a7',4);
 for(let l of G.lights)dot(l,l.t?'#ffac4d':'#819393',l.permanent?8:5);dot(G.merchant,'#81fcd4',5);
 if(!R)dot(spot(),'#ffbf48',9+Math.sin(G.t*5)*1.5);
 for(let e of G.enemies)dot(e,e.boss?'#ff5521':'#ff6464',e.boss?9:e.elite?7:4.8);
 for(let d of G.drops)if(isStone(d))dot(d,stoneTint(d.stone),6);else if(d.it.grade>=2)dot(d,colors[d.it.grade],3);
 if(R&&activePoint())dot(activePoint(),'#ffe583',11);
 if(R)for(const o of G.souls)if(o.type==='magnet'||o.type==='box')dot(o,o.type==='box'?'#fcc358':'#dd9dff',6);
 dot(P,'#fff',7)
}
function set(id,value){const e=$(id);if(e.textContent!==String(value))e.textContent=value}
function updateHUD(){
 if(R)return updateTrialHUD();
 let boss=G.boss&&!G.boss.dead;updateCamp();
 set('lv','레벨 '+S.lv);set('hp',Math.ceil(P.hp)+' / '+A.hp);$('hpbar').style.width=pct(P.hp,A.hp);$('xpbar').style.width=pct(S.xp,need());
 set('bagCount',S.bag.length||'');set('state',P.wet?'물가 · 공격·이속 −20%':P.hide?'은신 · 다시 눌러 기습':P.guard?'피해 절반 감소':S.cycle?difficulty(S):'');
 $('bossHud').hidden=!boss;$('quest').hidden=!!boss;if(boss){
  set('bossTitle',Z.boss+'　·　'+G.boss.phase+'단계');$('bossBar').style.width=pct(G.boss.hp,G.boss.max);set('bossHP',Math.ceil(G.boss.hp)+' / '+G.boss.max)
 }
 set('task',S.step===4?(S.zone===5?'제단 떠나기　›':S.zone===2?'제2막으로　›':'다음 구역으로　›'):G.active?'봉인 '+(S.step+1)+'/3　·　남은 적 '+G.enemies.length:S.step===3?'수문장에게 이동　›':'봉인 '+(S.step+1)+'/3  이동　›');
 $('perkHint').hidden=!S.pending;set('perkHint','특성 선택 +'+S.pending);
 set('banner',G.callT?G.callout:'');set('combatTxt',G.skillT?G.skillName:'');
 set('combo',G.comboT&&G.combo>2?G.combo+' 연속 처치':'');
 set('intro',G.intro>0&&G.t<2.6&&typeof railIntro==='function'?railIntro('제'+(S.zone<3?1:2)+'막　·　'+Z.land):'');
 if(opts.tips&&G.t<8&&S.zone===0&&S.step===0)set('hint',small?(opts.floating?'왼쪽 아래를 밀어 이동  ·  공격은 길게':'조이스틱으로 이동  ·  공격은 길게'):'목표 클릭 또는 Tab으로 출발　·　U 룬　·　B 점화　·　M 상인');
 else set('hint',!savedOK?'저장 공간에 접근할 수 없습니다.':G.cleared?'전리품을 챙기고 위쪽 목표를 누르세요':'');
 if(!G.active&&G.drops.some(isStone))set('hint','룬 발견  ·  이름표 또는 줍기를 누르세요');
 for(let i=0;i<6;i++){
  let t=P.cd[i];if(i===2&&P.hide)t=0;
  const el=$('cd'+i);el.style.setProperty('--wait',t?pct(t,P.cool[i]):'0%');
  set('cd'+i,t?(t<1?t.toFixed(1):Math.ceil(t)):'');$('cmd'+i).classList.toggle('cool',!!t)
 }
 set('cmdName5','물약 '+S.potions);if(S.id===3)set('cmdName2',P.hide?'기습':H.moves[2][0]);
 $('cmd7').classList.toggle('ready',G.drops.some(d=>dist(d,P)<215));
 minimap();
 if(typeof storyTickHUD==='function')storyTickHUD()
}
function action(a){
 sound.unlock();if(metaAction(a))return;if(typeof storyAction==='function'&&storyAction(a))return;sound.play('ui');if(typeof voiceAction==='function'&&voiceAction(a))return;if(action4(a)||trialAction(a)||campAction(a))return;
 if(/^hero\d/.test(a)){bookMove=-1;const hi=+a.slice(4),was=mode==='select';selectHero(hi);if(was)heroVoice(hi);return}
 if(/^open\d/.test(a)){if(S)save();sound.fight(false);bookMove=-1;return selectHero(+a.slice(4))}
 if(/^info\d/.test(a)){let n=+a.slice(4);bookMove=n===bookMove?-1:n;return selectHero()}
 if(/^pick\d/.test(a))return pickPerk(+a.slice(4));
 if(/^gear\d|^bag\d/.test(a)){
  const i=+a.replace(/\D/g,''),it=a.startsWith('bag')?S.bag[i]:S.gear[i];
  if(it){selected=it;inventory()}return
 }
 if(a.startsWith('opt-')){
  let key=a.slice(4);opts[key]=!opts[key];write(settingsKey,opts);resize();
  if(mode==='play'){buildHUD();modal='config'}config();return
 }
 switch(a){
 case 'close':hide();break;
 case 'title':title();break;
 case 'heroes':expedition=false;bookMove=-1;selectHero();break;
 case 'start':start(choice);break;
 case 'config':config();break;
 case 'full':{
  let p=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();
  if(p)p.catch(()=>say('이 환경에서 전체 화면을 사용할 수 없습니다.'));else say('전체 화면 미지원');break}
 case 'guide':guide();break;
 case 'records':records();break;
 case 'home':quit();break;
 case 'pause':pause();break;
 case 'confirmReset':confirmReset();break;
 case 'reset':if(!expedition)return resumeTrial(choice,false,false,true);S=newRun(choice);loadZone();break;
 case 'inventory':inventory(true);break;
 case 'perk':perkPanel();break;
 case 'retry':loadZone(true);break;
 case 'seek':seek();break;
 case 'bagTab':forgeView=false;inventory();break;
 case 'bagBack':inventory();break;
 case 'sheet':sheet();break;
 case 'forge':forgeView=true;inventory();break;
 case 'salvage':case 'allScrap':case 'salvageDo1':case 'salvageDo2':case 'equip':case 'unequip':case 'scrap':case 'doScrap':case 'sort':case 'reroll':case 'upgrade':manage(a);break;
 case 'space':inventory(true);break;
 case 'recycle':show('recycle',head('남은 장비 분해')+'<p>전설 '+G.drops.filter(d=>!isStone(d)&&d.it.grade===3).length+'개를 포함해 바닥 장비 '+G.drops.length+'개를 모두 분해합니다. 가방 속 장비는 유지됩니다.</p>'+button('finishRecycle','분해 확정 후 이동','primary wide'),'middle');break;
 case 'finishRecycle':for(const d of G.drops)if(isStone(d))stoneEvent(d.stone,d.origin);else S.ore+=dismantleValue(d.it);G.drops=[];nextZone();break;
 case 'next':nextZone();break;
 case 'nightmare':nightmare();break;
 }
}
function escape(){
 if(!modal){if(mode==='play')pause();if(mode==='select')title();return}
 if(modal==='storyMap')return storyHide();
 if(modal==='storyScene')return storyPrologueFinish(true);
 if(modal==='storyEnd')return storyEndClose();
 if(modal==='storyFire')return;
 if(['end','perk','defeat','draft','victory','ascend'].includes(modal))return;
 if(modal==='meta')return metaEscape();
 if(modal==='sets4')return merchant();
 if(['catalog4','map4','tree4'].includes(modal)&&S)return pause();
 if(modal==='codex'&&G.bookPause)return pause();
 if(modal==='fieldBook'||modal==='runes'&&runeFrom==='pause')pause();else if(modal==='runes'&&runeFrom==='trader')merchant();else if(modal==='runes'&&runeFrom==='bag')inventory();else if(['sheet','confirm','inherit4','inheritConfirm4'].includes(modal))inventory();
 else if(['config','guide'].includes(modal)&&mode==='play')pause();else hide()
}

