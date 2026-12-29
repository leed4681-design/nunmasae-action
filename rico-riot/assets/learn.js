// v1.1 learning layer. Uses the original physics engine; practice never writes a run record.
const LEARN=(()=>{
'use strict';
const KEY='rico-riot-learn-v1.1';
const tiles={
 prism:{name:'파란 프리즘',short:'부수면 구슬 2개 추가',tip:'먼저 맞혀 분열 콤보를 만들어요.',color:'#81b8ff'},
 gold:{name:'황금 금고',short:'큰 점수 + 꺾기 에너지 1',tip:'부수면 에너지를 충전해요.',color:'#ffd27b'},
 mine:{name:'붉은 지뢰',short:'본체 직격 = 목숨 −1',tip:'한 발당 목숨 손실 1회. 분열 구슬·연쇄 폭발은 안전해요.',color:'#ff8498'},
 mirror:{name:'반사 방패 (미러)',short:'직격 막음 · 반사/꺾기 공격',tip:'벽을 한 번 튕기거나 방향을 꺾어 맞혀요.',color:'#8adfff'},
 repair:{name:'녹색 수리 블록',short:'4콤보 이상 파괴 → 목숨 +1',tip:'콤보가 낮으면 꺾기 에너지 1을 얻어요.',color:'#8ded91'},
 surge:{name:'과열 표적',short:'남으면 다음 전진량 +5',tip:'전진량이 커지기 전에 먼저 부숴요(최대 +15).',color:'#ffad8b'},
 glass:{name:'유리 표적',short:'쉽게 부수는 기본 표적',tip:'숫자는 남은 내구도예요.',color:'#92f5d7'},
 armor:{name:'보라 장갑',short:'내구도가 높은 표적',tip:'여러 번 맞히거나 공격력 모듈을 고르세요.',color:'#b8aaff'},
 bastion:{name:'바스티온 · 방패',short:'직격 방어 · 방패 3겹',tip:'벽 반사·방향 꺾기·폭발로 방패를 벗겨요.',color:'#94d4ff'},
 recycler:{name:'리사이클러 · 재생',short:'매 발사 후 체력 재생',tip:'4콤보·방향 꺾기·폭발로 그 턴의 재생을 막아요.',color:'#8df2ae'},
 eater:{name:'프리즘 이터 · 본체',short:'분열 구슬 직격 면역',tip:'민트색 본체를 잡아 보스 쪽으로 꺾어요.',color:'#ff9bd3'}
};
const watched=['bastion','recycler','eater','prism','mine','gold','mirror','repair','surge'];
const synergyNames={cascade:'연쇄 폭발',swarm:'구슬 군단',warp:'반사 잔상',drive:'집중 가속',redline:'위기 역전'};
const priority=Object.fromEntries(watched.map((k,i)=>[k,i]));
function read(){try{let v=JSON.parse(localStorage.getItem(KEY)||'{}');return{done:v?.done===true,seen:new Set(Array.isArray(v?.seen)?v.seen.filter(k=>watched.includes(k)):[])}}catch{return{done:false,seen:new Set()}}}
let profile=read(),queue=[],active=null,lastTip=null,lastPlace='';
function persist(){try{localStorage.setItem(KEY,JSON.stringify({done:profile.done,seen:[...profile.seen]}))}catch{}}
function complete(){profile.done=true;persist()}
function key(t){return t.type==='boss'?t.variant:t.type}
function find(s,p){if(!s||!p)return null;return Engine.living(s).filter(t=>Math.hypot(t.x-p.x,t.y-p.y)<=t.r+8).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||null}
function tipText(t){let k=key(t),q=tiles[k];if(!q)return null;
 let role=q.short;if(k==='mine')role='본체 직격 목숨 −1 · 분열/연쇄는 안전';if(k==='recycler')role='매 발사 후 재생 · 4콤보/꺾기/폭발로 차단';if(k==='eater')role='분열 구슬 면역 · 민트색 본체로 공격';
 if(k==='bastion')role=t.shield?'방패 '+t.shield+'겹 · 벽 반사/방향 꺾기로 파괴':'방패 해제 · 직접 공격 가능';
 if(k==='recycler'&&t.disabled)role='이번 발사 재생 차단됨';
 if(k==='mirror'&&t.opened)role='방패가 열림 · 직격 가능';
 return {...q,role,k}
}
function resetTips(){queue=[];active=null;lastTip=null;lastPlace='';let el=document.getElementById('tileTip');if(el)el.hidden=true;let ring=document.getElementById('tileRing');if(ring)ring.hidden=true}
function scan(s){let live=Engine.living(s);for(let t of live.slice().sort((a,b)=>(priority[key(a)]??99)-(priority[key(b)]??99))){let k=key(t);if(watched.includes(k)&&!profile.seen.has(k)&&!queue.some(z=>z.k===k)&&active?.k!==k)queue.push({k,id:t.id})}queue=queue.filter(q=>!profile.seen.has(q.k)&&live.some(t=>key(t)===q.k));queue.sort((a,b)=>priority[a.k]-priority[b.k])}
function show(t,kind='inspect',seconds=2.8){let info=tipText(t);if(!info)return;active={id:t.id,k:info.k,t:{...t},kind,left:seconds,info};lastPlace='';if(kind==='first'){profile.seen.add(info.k);persist()}lastTip=info.k;return active}
function block(t,reason){if(!t)return;let info=show(t,'block',1.9);if(info){info.info={...info.info,role:reason==='main'?'피해 0 · 민트색 본체로!':'피해 0 · 벽 반사 또는 방향 꺾기!',tip:reason==='main'?'보라색 분열 구슬은 막혀요.':'직격은 방패에 막혀요.'}}}
function tick(s,dt,view,allowFirst=true){
 if(active){active.left-=dt;if(active.left<=0)active=null}
 if(allowFirst&&s&&['aim','flight','settle'].includes(s.phase)){scan(s);if(!active&&queue.length){let q=queue.shift();let t=Engine.living(s).find(t=>key(t)===q.k);if(t)show(t,'first',2.9)}}
 let el=document.getElementById('tileTip'),ring=document.getElementById('tileRing');if(!el||!ring)return;
 if(!active){el.hidden=ring.hidden=true;return}
 let alive=Engine.living(s).find(t=>t.id===active.id),t=alive||active.t,info=active.info;if(!alive&&active.kind!=='block')active.left=Math.min(active.left,.65);
 let x=view.x+t.x*(view.sx||view.scale),y=view.y+t.y*view.scale,r=t.r*Math.max(view.sx||view.scale,view.scale);
 el.hidden=false;el.style.setProperty('--tipColor',info.color);
 let heading=(active.kind==='first'?'새 표적 · ':active.kind==='block'?'막힘 · ':'')+info.name;
 let body=active.kind==='first'?info.role:info.role+' · '+info.tip;
 let html='<b>'+heading+'</b><span>'+body+'</span>';
 if(el.innerHTML!==html)el.innerHTML=html;
 const placeKey=[active.id,x,y,view.w,view.h,active.kind,body].join('|');
 if(placeKey!==lastPlace){
  lastPlace=placeKey;let ew=el.offsetWidth||250,eh=el.offsetHeight||46;
  const clampX=n=>Math.max(6,Math.min(view.w-ew-6,n)),clampY=n=>Math.max(31,Math.min(view.h-eh-7,n));
  let rects=Engine.living(s).map(q=>{let rr=q.r*Math.max(view.sx||view.scale,view.scale)+4,xx=view.x+q.x*(view.sx||view.scale),yy=view.y+q.y*view.scale;return{x:xx-rr,y:yy-rr,w:rr*2,h:rr*2,id:q.id}});
  let px=view.x+s.originX*(view.sx||view.scale),py=view.y+s.originY*view.scale;rects.push({x:px-28,y:py-22,w:56,h:44,id:-1});
  let candidates=[];for(let xx of [x-ew/2,6,view.w-ew-6])for(let yy of [y-r-eh-10,y+r+10,31,view.h*.50,view.h*.67,view.y+Engine.DANGER*view.scale-eh-15]){
   xx=clampX(xx);let y2=clampY(yy);
   let score=Math.abs((y2+eh/2)-y)*.09+Math.abs((xx+ew/2)-x)*.04;
   for(let rect of rects){let area=Math.max(0,Math.min(xx+ew,rect.x+rect.w)-Math.max(xx,rect.x))*Math.max(0,Math.min(y2+eh,rect.y+rect.h)-Math.max(y2,rect.y));score+=area/Math.max(1,rect.w*rect.h)*(rect.id===t.id||rect.id===-1?250:100)}
   candidates.push({x:xx,y:y2,score})
  }
  let best=candidates.sort((a,b)=>a.score-b.score)[0];el.style.left=best.x+'px';el.style.top=best.y+'px';
 }
 ring.hidden=!alive;ring.style.setProperty('--tipColor',info.color);ring.style.left=x+'px';ring.style.top=y+'px';ring.style.width=(r*2+12)+'px';ring.style.height=(r*2+12)+'px';
}
function hideTips(){let e=document.getElementById('tileTip'),r=document.getElementById('tileRing');if(e)e.hidden=true;if(r)r.hidden=true}
const lessons=[
 {title:'분열 구슬로 지뢰 피하기',intro:'파란 프리즘을 탭하세요. 생긴 보라 구슬이 붉은 지뢰를 안전하게 터뜨려요.',goal:'프리즘 분열 + 지뢰 안전 폭발',success:'분열 구슬이 지뢰를 안전하게 터뜨렸어요! 민트색 본체 직격은 목숨 −1.',retry:'지뢰는 본체로 직접 맞히면 위험해요. 파란 프리즘부터 정확히 탭해 보세요.',aim:[180,235]},
 {title:'누르고 있다가 방향 꺾기',intro:'가운데 표시를 탭해 공을 발사하세요. 날아가는 도중 멈춰서 다음 조작을 안내해요.',goal:'집중 슬로모션 + 방향 꺾기',success:'성공! 길게 누르면 느려지고, 떼면 에너지 1을 써서 방향을 바꿔요.',retry:'금고 방향으로 길게 누르고 떼어보세요. 에너지 1을 써야 방향이 꺾여요.',aim:[180,175],target:[286,215]},
 {title:'벽 반사로 방패 깨기',intro:'미러는 직격을 막아요. 왼쪽 벽의 표시를 탭해 반사된 공으로 방패를 깨세요.',goal:'벽 반사 후 미러 파괴',success:'방패 파괴 성공! 벽 반사 또는 방향 꺾기가 방패의 약점이에요.',retry:'직격은 통하지 않아요. 왼쪽 벽에 표시된 반사 지점을 탭해 보세요.',aim:[11,376]}
];
function practice(index){
 let s=Engine.create(1100+index,'standard');s.targets=[];s.contract=null;s.events=[];s.flux=3;
 if(index===0){Engine.add(s,'prism',180,235,1);Engine.add(s,'mine',103,343,1);Engine.add(s,'glass',60,276,1);Engine.add(s,'glass',260,333,1)}
 if(index===1)Engine.add(s,'gold',286,215,1);
 if(index===2)Engine.add(s,'mirror',220,200,1);
 return s
}
function lessonState(index){return{index,step:'aim',success:false,failed:false,split:false,safe:false,bank:false,held:false,redirect:false,blocked:false,lesson:lessons[index]}}
function inspectLesson(t,s,events){
 if(t.success||t.failed)return;
 for(let e of events){
  if(e.type==='launch')t.step='flight';
  if(e.type==='split')t.split=true;if(e.type==='safeMine')t.safe=true;if(e.type==='wall')t.bank=true;
  if(e.type==='redirect'){t.redirect=true;t.step='flight'}
  if(e.type==='block'){t.blocked=true;if(t.index===2&&!t.bank)t.failed=true}if(e.type==='damage'&&e.why==='지뢰 직격'&&t.index===0){t.mineHit=true;t.failed=true}
  if(t.index===0&&t.split&&t.safe&&s.hull===s.maxHull)t.success=true;
  if(t.index===1&&t.held&&t.redirect&&e.type==='vault')t.success=true;
  if(t.index===2&&t.bank&&e.type==='break'&&e.color==='mirror')t.success=true;
 }
 if(t.index===1&&s.phase==='flight'&&!t.redirect&&s.flight>=.30)t.step='hold';
 if(!t.success&&['settle','upgrade','over','aim'].includes(s.phase)&&t.step!=='aim')t.failed=true;
 if(t.success)t.step='done';else if(t.failed)t.step='retry'
}
function canStep(t,s,pointer){if(t.success||t.failed)return false;if(t.index===1&&t.step==='hold'&&!t.redirect){return !!pointer&&s.focus>.07}return true}
function holdRelease(t,ms){if(t.index!==1||t.redirect)return true;if(t.step!=='hold'||ms<250){t.quick=true;return false}t.held=true;t.quick=false;return true}
function coach(t,s){if(t.success)return{heading:'성공! · '+t.lesson.goal,body:t.lesson.success,next:t.index===2?'실전 시작':'다음 연습',status:'success'};
 if(t.failed)return{heading:t.mineHit?'지뢰 직격 · 목숨 −1':t.blocked?'방패에 막힘 · 피해 0':'다시 도전',body:t.lesson.retry,next:'다시 시도',status:'retry'};
 if(t.index===1&&t.step==='hold')return{heading:'황금 금고를 길게 눌러요',body:t.quick?'짧게 탭하지 말고 0.25초 이상 누른 뒤 떼세요.':'길게 누르면 구슬이 느려져요. 누른 채로 잠깐 기다렸다가 손을 떼세요.',next:'',status:'hold'};
 if(t.index===2&&t.blocked)return{heading:'방패에 막혔어요 · 피해 0',body:'벽에 표시된 반사 지점을 먼저 맞혀야 해요.',next:'',status:'warn'};
 return{heading:t.lesson.title,body:t.step==='aim'?t.lesson.intro:t.index===0?'보라색 분열 구슬이 지뢰로 향하는 중…':t.index===1?'구슬이 날아가는 중…':'벽 반사 이후 방패를 공격하는 중…',next:'',status:t.step}}
function marker(t,s){if(t.success||t.failed)return null;if(t.step==='aim')return{x:t.lesson.aim[0],y:t.lesson.aim[1],label:t.index===2?'여기 반사':'여기 탭'};if(t.index===1&&t.step==='hold')return{x:286,y:215,label:'꾹 누른 뒤 떼기'};return null}
function moduleName(id){return DATA.upgrades.find(u=>u.id===id)?.name||id}
function synName(name){return synergyNames[name]||synergyNames[DATA.synergies.find(q=>q.name===name)?.id]||name}
function synDesc(id){return ({cascade:'폭발 반경 +15, 지뢰 안전 폭발 때 에너지 추가',swarm:'분열 구슬 관통 +1, 첫 프리즘 분열 구슬 +1',warp:'방향 꺾기로 생긴 분열 구슬도 반사 공격 강화',drive:'집중 시간·한 발 비행 시간 각각 +0.25초',redline:'목숨 2 이하에서 잭팟 회복 추가'})[id]||''}
function moduleEffect(s,id){let n=s.mods[id]||0,next=n+1,m=s.mods,sy=DATA.synergies.find(q=>q.requires.includes(id)),other=sy?.requires.find(q=>q!==id),activate=!!(other&&m[other]&&!n);
 let effects={
 burst:()=>`폭발 반경 ${n?40+n*10+(Engine.synergy(s,'cascade')?15:0):0} → ${40+next*10+((Engine.synergy(s,'cascade')||activate)?15:0)} · 옆 표적도 피해 1`,
 twin:()=>`발사 구슬 ${1+n} → ${2+n}개 · 충돌 기회 증가`,
 pierce:()=>`구슬당 관통 ${n*2} → ${next*2}회 · 표적을 통과하며 공격`,
 flux:()=>`최대 에너지 ${s.maxFlux} → ${s.maxFlux+1} · 현재 ${s.flux} → ${Math.min(s.maxFlux+1,s.flux+2)}`,
 long:()=>`비행 ${(2.75+n*.45+(Engine.synergy(s,'drive')?.25:0)).toFixed(2)} → ${(2.75+next*.45+((Engine.synergy(s,'drive')||activate)?.25:0)).toFixed(2)}초 · 속도 +${next*6}%`,
 power:()=>`기본 충돌 피해 ${1+n+(m.overpower||0)} → ${2+n+(m.overpower||0)}`,
 shield:()=>`최대 목숨 ${s.maxHull} → ${Math.min(9,s.maxHull+1)} · 현재 ${s.hull} → ${Math.min(9,s.maxHull+1,s.hull+2)}`,
 combo:()=>`콤보당 점수 증가율 ${20+n*4}% → ${20+next*4}%`,
 magnet:()=>`방향 꺾을 때 주변 피해 ${n} → ${next} · 가까운 표적도 공격`,
 bank:()=>`벽 반사·방향 꺾기 후 첫 충돌 추가 피해 +${n*2} → +${next*2}`,
 echo:()=>`한 발당 첫 ${n} → ${next}회 방향 꺾기에서 분열 구슬 +1`,
 critical:()=>`목숨 2 이하일 때 피해 +${next}, 점수 +${next*30}%`,
 salvage:()=>`지뢰 안전 폭발 ${n?Math.max(2,4-n):'없음'} → ${Math.max(2,4-next)}회마다 목숨 1 회복`,
 jackpot:()=>`잭팟 추가 점수 +${n*50}% → +${next*50}% · 구역 첫 잭팟 목숨 회복`,
 key:()=> '미러 첫 직격으로 개방 · 바스티온 방패 파쇄량 2배',
 loop:()=> '한 발 6개 파괴마다 에너지 1 · 12개마다 목숨 1',
 crown:()=> '각 발의 첫 프리즘 파괴 시 분열 구슬 2개 추가',
 overpower:()=>`기본 충돌 피해 ${1+(m.power||0)+n} → ${2+(m.power||0)+n}`,
 repairkit:()=>`목숨 ${s.hull} → ${Math.min(s.maxHull,s.hull+3)} · 에너지 ${s.flux} → ${Math.min(s.maxFlux,s.flux+1)}`,
 cash:()=>`즉시 +${(s.sector*5000).toLocaleString()}점`
 };
 let context=effects[id]?.()||DATA.upgrades.find(x=>x.id===id)?.desc||'';
 let link=sy?(activate?'연계 즉시 발동 · '+synName(sy.id)+' : '+synDesc(sy.id):n&&m[other]?'연계 유지 · '+synName(sy.id):'나중에 '+moduleName(other)+'와 조합 → '+synName(sy.id)):null;
 return{context,link,activate}
}
function guideHTML(){let labels=[['prism','gold','mine','mirror','repair','surge','glass','armor'],['bastion','recycler','eater']];let card=k=>{let q=tiles[k];return '<details class="codex-card" style="--tile-color:'+q.color+'"><summary><img alt="" width="52" height="52" src="'+VIZ.icon(k)+'"><b>'+q.name+'</b><small>'+q.short+'</small></summary><span>'+q.tip+'</span></details>'};
 return '<div class="guide-controls"><div><i>↗</i><b>탭 · 스와이프</b><span>목표로 구슬 발사</span></div><div><i>◷</i><b>비행 중 꾹</b><span>느려짐 → 떼면 방향 꺾기</span></div><div><i>◈</i><b>조준 중 꾹</b><span>타일 설명만 확인</span></div></div><h3>표적 도감 <small>카드를 탭하면 공략 팁</small></h3><div class="codex-grid">'+labels[0].map(card).join('')+'</div><h3>수호자 도감</h3><div class="codex-grid">'+labels[1].map(card).join('')+'</div><div class="guide-summary"><b>위험선</b> 표적이 닿으면 목숨 감소(일반 1, 보스 2). 매 발사 후 표적이 전진해요.<br><b>구역 목표</b> 달성 시 점수·목숨·에너지 보너스. 4발마다 강화 1개 선택.</div>'
}
return{tiles,key,find,tipText,scan,show,block,tick,hideTips,resetTips,profile,complete,lessons,practice,lessonState,inspectLesson,canStep,holdRelease,coach,marker,moduleEffect,synName,synDesc,guideHTML,get tip(){return active?{kind:active.kind,key:active.k,role:active.info.role}:null},get lastTip(){return lastTip}};
})();
