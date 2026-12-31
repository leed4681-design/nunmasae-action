'use strict';
function trialSlot(s){
 const r=s?.trial;
 if(!s)return '5분 생존 후 수문장 격파 · 공격 자동';
 return '<strong>'+tier(s.routeCycle??s.cycle)+' · '+zones[s.routeZone??s.zone].name+'</strong> '+(r?.status==='won'?'돌파':r?.status==='play'?timeText(r.t):s.release?'':'기존 여정 계승')+' '+button('confirmReset','초기화','inline')
}
function trialButtons(s){
 return '<div class="paths">'+button('deep',s?.deep?.status==='play'?'무한 이어 하기':'무한 심연','deep')+button('start',s?.trial?.status==='won'?'격파 보상　›':s?.trial?.status==='play'?'생존 이어 하기　›':'5분 돌파　›','primary')+'</div>'
}
function trialAction(a){
 if(a==='expedition'){expedition=true;bookMove=-1;return selectHero(),true}
 if(a==='deep'){resumeTrial(choice,true);return true}
 if(!R||mode!=='play')return false;
 if(/^draft[0-2]$/.test(a)){chooseCard(+a[5]);return true}
 switch(a){
 case 'reshuffle':rerollDraft();break;
 case 'build':buildBook();break;
 case 'reserve':takeReserve();break;
 case 'beyond':goForward();break;
 case 'pauseMore':togglePauseMore();break;
 
 case 'goDeep':if(R.status==='won')settleTrial();save();launch(true);break;
 
 
 case 'home':if(R.status==='won'||R.status==='lost')settleTrial();quit();break;
 case 'retry':enterTrial();break;
 default:return false
 }
 return true
}
function drawDraft(){hand4()}
function buildBook(){
 G.bookPause=modal==='pause';
 const lines=chants.map((t,i)=>{
  const n=R.spells[i],a=R.awake[i],m=matchingRune(i);
  const cls=n?'bound':'';
  const badge=a?'각성':n?n+'/4':'미보유';
  return '<div class="folioRow '+cls+'">'+spellIcon(i)+'<div><h3>'+t[0]+' <span>→ '+t[1]+'</span></h3>'+
  '<p>'+ (a?t[4]:'<b class="'+(R.passives[i]?'green':'')+'">'+blessings[i][0]+'</b> 또는 <b class="'+(m?'green':'')+'">'+stoneName(t[2])+' 룬</b>')+'</p></div><small>'+badge+'</small></div>'
 }).join('');
 const perks=[...blessings.map((b,i)=>R.passives[i]?b[0]+' '+R.passives[i]+'단계':''),...H.moves.map((m,i)=>R.mods[i]?m[0]+' +'+R.mods[i]:''),...arts.map((a,i)=>R.arts[i]?a[0]:'')].filter(Boolean);
 show('codex',head('각성 도감',G.bookPause?'pause':'close')+
 '<p class="muted">자동 기술을 4단계까지 키우고 짝 효과를 얻거나 종족 기술에 해당 룬을 꽂으세요. 한 번 각성하면 이번 도전이 끝날 때까지 유지됩니다.</p><div class="folio">'+lines+'</div>'+
 '<p class="chosenMods"><b>보유 효과</b>　'+(perks.join('　·　')||'아직 고른 효과가 없습니다.')+'</p>'+
 (typeof synCodexHTML==='function'?synCodexHTML():'')+
 '<footer><small>자동 기술 '+R.spells.filter(Boolean).length+' / 3　·　각성 '+countAwake()+'</small>'+button('runes','룬 장착　›','slim')+'</footer>','bookWindow')
}
let pauseMoreOpen=false;
function togglePauseMore(){
 pauseMoreOpen=!pauseMoreOpen;
 const box=panel.querySelector('.pauseMore'),btn=panel.querySelector('[data-do="pauseMore"]');
 if(box){box.hidden=!pauseMoreOpen;box.classList.toggle('open',pauseMoreOpen)}
 if(btn){btn.textContent=pauseMoreOpen?'더 보기 접기 ▴':'더 보기 ▾';btn.classList.toggle('open',pauseMoreOpen);btn.setAttribute('aria-expanded',pauseMoreOpen?'true':'false')}
 sound.play('ui')
}
function trialPause(){
 save();
 // v4.7.0 — 초보자가 어디를 눌러야 할지 모르는 13개 나열을 핵심 5개 + 더 보기로 정리한다(기존 13개 버튼 그대로 동작).
 if(!modal)pauseMoreOpen=false;
 show('pause',head(R.endless?'무한 심연':'심연 서바이벌')+'<div class="recap"><h3>'+Z.name+'　·　'+timeText(R.t)+'</h3><p>'+R.affixes.map(i=>seals[i][0]).join(' · ')+'　|　'+hazards[S.zone][1]+'</p></div>'+
 '<div class="pauseStats">전투 레벨 '+R.level+'　·　'+R.kills+' 처치　·　각성 '+countAwake()+'　·　연쇄 '+(R.reactions?.total||0)+'</div>'+(typeof synRuleListHTML==='function'?synRuleListHTML():'')+
 '<div class="choices pauseMain">'+
 button('close','계속 싸우기','primary')+button('build','각성 도감')+button('inventory','가방 · 대장간')+button('runes','기술 룬')+button('roads4','종족 특성'+(left4()?'  ·  '+left4()+'점':''),'road4')+
 '<button type="button" class="pauseMoreBtn'+(pauseMoreOpen?' open':'')+'" data-do="pauseMore" aria-expanded="'+(pauseMoreOpen?'true':'false')+'">'+(pauseMoreOpen?'더 보기 접기 ▴':'더 보기 ▾')+'</button>'+
 '</div>'+
 '<div class="choices pauseMore'+(pauseMoreOpen?' open':'')+'"'+(pauseMoreOpen?'':' hidden')+'>'+
 button('storyMap','던전 지도')+button('map4','전장 변이 · 돌발')+button('catalog4','도감 · 서약')+button('trader','별철 상인')+
 button('guide','기술과 조작법')+button('fieldBook','심연 생존법')+button('config','환경 설정')+button('home','저장 후 첫 화면')+
 '</div>','middle trialMenu')
}
function battleGuide(){
 show('guide',head(H.name+' · '+H.job,'pause')+'<div class="help"><p>'+H.passive+'</p>'+H.moves.map((m,i)=>'<div class="ability">'+icon('skills',S.id*4+i)+'<div><b>'+m[0]+'　'+fmtS(m[1]*(1-A.cdr/100)*runeCD(S.runes[i])*(1-.1*R.mods[i]))+'　·　'+(i===3?'궁극기':'자동')+'</b><p>'+((S.id<2&&i===1)?'자동 시전 시 이동 없이 전방을 휩쓴다. 직접 시전하면 돌진한다.':m[2])+'</p></div></div>').join('')+
 '<h3>이동과 전투</h3><p>화면 왼쪽을 밀어 이동하세요. 이동한 방향으로 대시하며, 손을 뗀 직후에도 마지막 방향을 잠깐 기억합니다. 설정의 한 손 보조는 궁극기·물약·점화를 자동으로 사용합니다. 기본 공격과 종족 기술 3종은 자동 발동합니다. 오른쪽의 대시로 붉은 예고를 피하고 궁극기로 포위망을 뚫으세요. 물약은 생명력 절반을 채웁니다. 적 110명마다 한 병이 보충됩니다.</p>'+
 '<p>키보드　'+(opts.alt?'방향키 · QWER 기술':'WASD · 1~4 기술 · R 궁극기')+'<br>Space 대시 · F 물약 · B 점화 · I 가방 · U 룬<br>M 상인 · C 각성 도감 · Esc 멈춤 · 1~3 카드 선택</p><p>적을 누르면 추적하고 바닥을 누르면 이동합니다. 위쪽 시계를 누르면 각성 조건을 확인할 수 있습니다.</p></div>','middle')
}
function survivalBook(){
 show('fieldBook',head('심연 생존법','pause')+'<div class="fieldBook">'+
 '<h3>구슬과 각성</h3><p>푸른 구슬을 따라가세요. 보라색 자석에 닿으면 전장 전체의 경험치를 끌어옵니다. 레벨이 오르면 세 장 중 하나를 고릅니다. 자동 기술은 세 종류까지 배울 수 있습니다. 고정한 카드 한 장은 다시 뽑아도 남습니다. 금지하면 이번 판에는 다시 나오지 않습니다. 멈춤 메뉴에서 종족 특성과 전장 변이를 확인하세요. 4단계 기술과 알맞은 지속 효과 또는 장착한 룬이 만나면 즉시 각성합니다.</p>'+
 '<h3>세트와 계승</h3><p>별철 상인의 세트 추적으로 원하는 세트를 모으세요. 같은 세트를 두 부위, 네 부위에 입으면 추가 효과가 열립니다. 돌파 수문장은 심장석 한 개, 무한 심연 수문장은 두 개를 줍니다. 대장간에서 심장석 세 개로 발견한 같은 부위의 전설 효과를 계승합니다. 세트와 능력치는 유지됩니다.</p><h3>점화와 어둠</h3><p>꺼지지 않는 거점 등불은 정신력을 회복합니다. 가까운 불씨가 없으면 점화로 발밑에 모닥불을 피웁니다. 모닥불 안에서는 생명력과 정신력을 회복하고 공격 피해가 18% 오릅니다. 재점화로 두 번까지 범위와 회복량을 늘립니다.</p><p>점화하려면 부싯돌 1개, 없으면 별철 3개가 듭니다. 적 58명을 잡으면 부싯돌을 얻습니다. 정신력 35 미만에서 적이 광폭해집니다. 변이 정예가 폭발하거나 갈라질 때를 조심하세요.</p>'+
 '<h3>전리품과 기록</h3><p>매분 보물 정예를 잡으면 전설과 룬, 상자, 자석을 얻습니다. 5분마다 수문장이 출현합니다. 장비와 룬은 가까이 가거나 잠시 기다리면 챙깁니다. 자석은 직접 다가가세요. 가방이 가득 차면 보관함으로 넘어갑니다. 지도에 금색 점으로 표시된 봉인함은 가까이 가면 열립니다.</p>'+
 '<p>도전이 끝나면 선택한 카드는 사라집니다. 종족 레벨·특성·장비·룬은 남습니다. 무한 심연은 5분마다 적이 강해지며, 5분 돌파와 진행 상황을 따로 저장합니다.</p></div>','middle')
}
function results(){
 const list=R.spells.map((v,i)=>v?'<div class="'+(R.awake[i]?'evo':'')+'">'+spellIcon(i)+'<small>'+spellName(i)+' · '+(R.awake[i]?'각성':v)+'</small></div>':'').join('');
 // v4.7.0 — 결과창 성장 리포트: 최고 DPS · 최대 연속 처치 · 원소 연쇄 · 획득 전설 · 종족 레벨/별철/심장석
 const peak=Math.round(R.peakDps||R.dps||0),combo=R.maxCombo||G.combo||0,rx=R.reactions?.total||0;
 const leg=typeof juiceLegendCount==='function'?juiceLegendCount():0;
 return '<div class="endBuild">'+list+'</div><div class="scoreline"><div><b>'+timeText(R.t)+'</b>생존 시간</div><div><b>'+R.kills+'</b>처치</div><div><b>'+R.boxes+'</b>보물함</div><div><b>'+countAwake()+'</b>각성</div></div>'+
 '<div class="growthReport" aria-label="성장 리포트"><h4>성장 리포트</h4><div class="grRow"><div><b>'+peak+'</b>최고 DPS</div><div><b>'+combo+'</b>최대 연속 처치</div><div><b>'+rx+'</b>원소 연쇄</div><div><b>'+leg+'</b>획득 전설</div></div>'+
 '<p class="grTotals">종족 레벨 '+S.lv+'　·　별철 '+(S.ore||0)+'　·　심장석 '+(S.cinders4||0)+'</p></div>'
}
function trialLoss(){
 R.status='lost';G.active=false;sound.fight(false);settleTrial();save();
 show('defeat','<h3>'+Z.name+'  ·  '+(R.endless?'무한 심연':difficulty(S))+'</h3><h1>맥이 끊겼다</h1>'+results()+
 '<p>이번 도전의 카드를 내려놓습니다.<br>장비와 룬은 다음 도전에서도 쓸 수 있습니다.</p><div class="choices">'+button('retry','새 빌드로 재도전','primary')+button('home','첫 화면')+'</div>','middle summary trialSummary')
}
function trialWin(){
 if(modal==='victory')return;
 if(typeof storyEndingGate==='function'&&storyEndingGate())return;
 if(typeof onboardWin==='function')onboardWin();   // v4.7.0 첫 판 길잡이 4단계 완료
 gatherAll();save();
 const done=S.zone===5;
 show('victory','<h3>'+Z.name+'  ·  '+difficulty(S)+'</h3><h1>'+Z.boss+' 격파</h1>'+results()+
 (typeof storyVictoryExtra==='function'?storyVictoryExtra():'')+
 '<p>'+Z.end+'</p><p class="muted">심장석 +1　·　보유 '+S.cinders4+'개　·　대장간에서 전설 효과를 계승할 수 있습니다.</p>'+
 '<div class="choices">'+button('beyond',done?tier(S.cycle+1)+' 도전　›':zones[S.zone+1].name+' 돌파　›','primary')+
 '<div class="pair">'+button('inventory','장비 정리')+button('trader','별철 상인')+'</div><div class="pair">'+button('goDeep','무한 심연')+button('home','저장 후 첫 화면')+'</div></div>','middle summary trialSummary')
}
function trialHUD(){
 screenUI.hidden=panel.hidden=true;hud.hidden=false;
 const inputs=[[4,'대시','Space','utility',2],[3,'궁극기',opts.alt?'R':'R · 4','skills',S.id*4+3],[5,'물약','F','utility',0],[8,'점화','B','runes',9]];
 hud.innerHTML='<div class="hudShade"></div><button class="vitals" data-do="inventory"><div class="disk">'+face(S.id)+'</div><div class="bars"><div class="lv"><b>'+H.name+'</b><span id="lv"></span></div><div class="hp"><i id="hpbar"></i><strong id="hp"></strong></div><div class="psy"><i id="mindBar"></i><strong id="mind"></strong></div><div class="xp"><i id="xpbar"></i></div><div id="state"></div></div></button>'+
 '<div class="topRight">'+button('runes',icon('runes',1)+'<span>룬</span>','runeKey')+button('inventory',icon('utility',3)+'<span id="bagCount"></span>','pack')+button('pause','<i></i><i></i>','pause')+'</div>'+
 '<button data-do="build" class="hourglass"><div class="clockTitle">'+(R.endless?'무한 심연 · ':'')+Z.name+'</div><div class="timeRow"><b id="elapsed"></b><span id="slain"></span><span id="paceBadge" hidden></span></div><div id="stages">'+[1,2,3,4,5].map(j=>'<i><u id="step'+j+'"></u></i>').join('')+'</div><div id="until"></div></button>'+
 '<button data-do="build" id="mapBox" aria-label="각성 도감"><canvas id="map" width="232" height="150"></canvas></button>'+
 '<div id="storyTracker" hidden></div>'+
 '<div id="onboardChip" hidden></div>'+
 button('trader',icon('utility',7)+'<span id="shopOre"></span>','market')+
 '<div id="bossHud" hidden><div id="bossTitle"></div><div class="hp"><i id="bossBar"></i><strong id="bossHP"></strong></div></div>'+
 '<button class="spellTray" data-do="build" id="spellTray"></button><div id="rxPop" aria-live="polite"></div><div id="banner"></div><div id="intro"></div><div id="combo"></div><div id="stick"><i id="knob"></i></div><div id="controls">'+
 inputs.map(([i,name,key,sheet,num])=>'<button data-hit="'+i+'" id="cmd'+i+'" class="cmd cmd'+i+'" aria-label="'+name+'">'+icon(sheet,num)+'<em id="cd'+i+'"></em><b>'+key+'</b><span id="cmdName'+i+'">'+name+'</span></button>').join('')+'</div><div id="hint"></div>';
 $('stick').classList.toggle('floating',opts.floating);if(typeof railIntroReset==='function')railIntroReset();lastHud=0;updateBar();markSockets();updateTrialHUD()
}
function updateBar(){
 const bar=$('spellTray');if(!bar)return;
 const filled=R.spells.filter(Boolean).length;
 bar.innerHTML=R.spells.map((n,i)=>n?'<div class="slate '+(R.awake[i]?'awake':'')+'">'+spellIcon(i)+'<small>'+(R.awake[i]?'각성':n)+'</small></div>':'').join('')+
 '<div class="slate empty">＋</div>'.repeat(3-filled)+'<span class="trayLabel">각성 도감</span>'+(typeof R.reactions==='object'?'<span class="synCount" id="synCount"></span>':'')+
 // v4.7.0 — 실시간 3초 평균 DPS
 '<span class="dpsMeter" id="dpsMeter">DPS <b id="dpsVal">'+Math.round(R.dps||0)+'</b></span>'
}
function updateTrialHUD(){
 const boss=G.boss&&!G.boss.dead,hoard=G.enemies.find(e=>!e.dead&&e.hoard),show=boss?G.boss:hoard;
 set('lv','레벨 '+R.level);set('hp',Math.ceil(P.hp)+' / '+A.hp);$('hpbar').style.width=pct(P.hp,A.hp);$('xpbar').style.width=pct(R.xp,xpGoal());
 $('mindBar').style.width=S.mind+'%';$('mindBar').parentElement.classList.toggle('panic',G.haunt);
 const fire=inLight(P);
 set('mind','정신 '+Math.ceil(S.mind)+'  '+(G.cleared?'안정':P.lit?(fire?.permanent?'등불':'모닥불'):G.haunt?'광폭':'어둠'));
 set('state',P.wet?'물가 · 공격·이속 −20%':P.hide?'은신':P.guard?'수호 · 피해 절반':typeof synStateLine==='function'&&synStateLine()||(fire&&!fire.permanent?'화력 '+(fire.rank+1)+' · 공격 +18%':G.storm?'월식':R.magTime>0?'자석 · 전장 흡수':''));
 if(typeof synUpdateHud==='function')synUpdateHud();
 set('bagCount',S.bag.length||'');set('shopOre','상인 · '+S.ore);
 const dv=$('dpsVal');if(dv){const d=Math.round(R.dps||0);if(dv.textContent!==String(d))dv.textContent=d}
 const dm=$('dpsMeter');if(dm)dm.classList.toggle('hot',!!(typeof feverActive==='function'&&(feverActive()||G.t<(R.boostUntil||0))));
 set('elapsed',timeText(R.t));set('slain',R.kills+' 처치');
 const pb=$('paceBadge');
 if(pb){const fast=!R.endless&&(R.pace||1)>1.15;pb.hidden=!fast;if(fast)set('paceBadge','×'+(R.pace||1).toFixed(1)+' 쾌속');else set('paceBadge','')}
 const t=R.endless?R.t%300:Math.min(300,R.t);
 for(let i=1;i<=5;i++)$('step'+i).style.width=pct(t-(i-1)*60,60);
 set('until',show?'':(R.endless?(depth()+1)+'층  ·  ':'')+((minute()===4?'수문장':'보물 정예')+' '+Math.ceil(60-t%60)+'초 전'));
 $('bossHud').hidden=!show;
 if(show){
  set('bossTitle',show.name+(boss?'  ·  '+show.phase+'단계':'  ·  보물 정예'));
  $('bossBar').style.width=pct(show.hp,show.max);set('bossHP',Math.ceil(show.hp)+' / '+show.max)
 }
 set('banner',G.callT?G.callout:'');set('intro',G.intro&&R.t<2.3&&typeof railIntro==='function'?railIntro('제'+(S.zone<3?1:2)+'막　·　'+Z.land):'');
 set('combo',G.comboT&&G.combo>9?G.combo+' 연속 처치':'');
 set('hint',eventLine()||(R.t>=11&&R.t<=16?'전장 변이  ·  '+R.affixes.map(i=>seals[i][0]).join(' · '):R.t>=16&&R.t<20&&left4()?'멈춤에서 종족 특성 '+left4()+'점을 사용하세요':'')||(!savedOK?'저장 공간을 확인하세요':R.t<6?(small?(opts.oneHand?'한 손 보조 켜짐  ·  왼쪽을 밀어 이동':'왼쪽을 밀어 이동  ·  공격 자동'):'WASD 이동　·　공격 자동　·　R 궁극기　·　C 각성 도감'):R.t>7&&R.t<11?'푸른 구슬을 모아 기술을 선택하세요':R.t>34&&R.t<39?'보라색 자석에 닿으면 구슬을 모두 흡수합니다':''));
 for(let i of [3,4,5]){
  const t=P.cd[i];$('cd'+i).style.setProperty('--wait',t?pct(t,P.cool[i]):'0%');
  set('cd'+i,t?(t<1?t.toFixed(1):Math.ceil(t)):'');$('cmd'+i).classList.toggle('cool',!!t)
 }
 set('cmdName5','물약 '+S.potions);const l=closestFire();
 set('cmdName8',(l.t&&dist(P,l)<=210?'보강 ':'점화 ')+(S.flint||'◆3'));$('cmd8').classList.toggle('ready',G.haunt);
 minimap();
 if(typeof storyTickHUD==='function')storyTickHUD()
}
