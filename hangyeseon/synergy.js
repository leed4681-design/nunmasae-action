'use strict';
// v4.6.0 — 원소 연쇄 반응 6종 & 규칙 파괴(Rule-Breaker) 6종.
// 전투는 combat.js 의 strike/area/hurt/fallen 흐름만 그대로 쓰고, 이 모듈이
// 적의 6원소 상태(e.syn)와 반응 폭발·규칙 파괴 카드를 얹는다. 저장 키는 그대로.
const SYN_STATUS=['burn','poison','bleed','chill','shock','curse'];
const SYN_GLYPH={burn:'열',poison:'독',bleed:'혈',chill:'냉',shock:'전',curse:'저'};
const SYN_COLOR={burn:'#ff9c58',poison:'#8fe08e',bleed:'#e4564a',chill:'#9fdfff',shock:'#ffe176',curse:'#c59cf5'};

const SYN_REACTIONS=[
 {id:0,name:'열독 폭렬',a:'독',b:'화염',color:'#e2623f',hint:'중독을 폭발시켜 범위 피해 · 화염 확산'},
 {id:1,name:'과전도 파쇄',a:'냉기',b:'번개',color:'#8fd8ff',hint:'얼어붙은 적을 쪼개 4명에게 연쇄 번개 · 0.45초 기절'},
 {id:2,name:'혈풍 일섬',a:'출혈',b:'대시 일격',color:'#e0473b',hint:'출혈을 터뜨려 참격 고리 · 대시 대기 55% 즉시 회복'},
 {id:3,name:'화염 공명',a:'화상',b:'음파',color:'#ff9a4a',hint:'음파가 불을 밀어내 범위 폭발 · 화염 확산'},
 {id:4,name:'저주 전염',a:'저주',b:'처치',color:'#b78bf0',hint:'저주받은 시체가 폭발해 3명에게 저주·피해 연쇄'},
 {id:5,name:'서리 봉인',a:'냉기',b:'출혈',color:'#b7ecff',hint:'얼려 봉인 · 3.5초간 받는 피해 +35% · 취성 균열'}
];
const SYN_RULES=[
 {id:0,name:'배수진의 심장',desc:'최대 생명력이 55%로 고정된다. 대신 생명이 60% 이하일 때 모든 피해 ×1.85 · 공격 속도 +30%.',stat:'생명 55% 고정 · 저체력 피해 ×1.85 · 공속 +30%',icon:4},
 {id:1,name:'무아지경 질주',desc:'대시 재사용 대기 −35%. 대시 중 또는 직후의 처치가 3번 쌓이면 대시가 즉시 초기화된다.',stat:'대시 대기 −35% · 대시 3처치마다 즉시 초기화',icon:5},
 {id:2,name:'유리칼의 맹세',desc:'받는 피해 +35%. 모든 기술·반응 대기 −35%, 원소 반응 피해 ×2.0.',stat:'받는 피해 +35% · 기술 대기 −35% · 반응 피해 ×2.0',icon:6},
 {id:3,name:'원혼의 메아리',desc:'피격 시 먹빛 주홍 반격 파동이 터진다(420% 범위 · 저주 · 감전). 2초마다 한 번.',stat:'피격 반격 420% 범위 · 저주 · 감전 · 2초 간격',icon:7},
 {id:4,name:'이중 공명',desc:'원소 반응이 터진 0.25초 뒤, 더 넓은 범위에서 60% 위력의 메아리 반응이 한 번 더 터진다.',stat:'모든 반응 0.25초 뒤 60% 메아리 · 범위 확대',icon:8},
 {id:5,name:'독혈 변환',desc:'일반 치명타가 사라진다. 대신 치명타 확률 1%마다 반응 피해 +1.5%, 상태 이상 지속 +1%.',stat:'치명타 봉인 · 치명 1%당 반응 피해 +1.5% · 지속 +1%',icon:9}
];

function synInitRun(r){
 if(!r)return r;
 r.rules??=[0,0,0,0,0,0];
 while(r.rules.length<6)r.rules.push(0);
 r.reactions??={total:0,echoes:0,byId:[0,0,0,0,0,0],seen:[false,false,false,false,false,false]};
 r.reactions.byId??=[0,0,0,0,0,0];
 while(r.reactions.byId.length<6)r.reactions.byId.push(0);
 r.reactions.seen??=[false,false,false,false,false,false];
 while(r.reactions.seen.length<6)r.reactions.seen.push(false);
 r.reactions.echoes??=0;
 r.ruleDashKills??=0;
 return r
}

// ── 규칙 파괴(Rule-Breaker) 판정 ────────────────────────────────────────────
function synRule(i){return !!(R&&R.rules&&R.rules[i])}
function synRuleStats(a){
 // 배수진의 심장 — 최대 생명력 55% 고정
 if(synRule(0))a.hp=Math.max(1,Math.round(a.hp*.55));
}
function synNoCrit(){return synRule(5)}
function synBerserk(){return synRule(0)&&P&&A&&P.hp<=A.hp*.6}
function synAtkSpeed(){return synBerserk()?30:0}
function synDashCdMul(){return synRule(1)?.65:1}
function synSkillCdMul(){return synRule(2)?.65:1}
function synHurtMul(){return synRule(2)?1.35:1}
function synDurMul(){return 1+(synRule(5)?.01*(A?.crit||0):0)}
function synRxPotency(){
 let m=1;
 if(synRule(2))m*=2.0;
 if(synRule(5))m*=1+.015*(A?.crit||0);
 return m
}
function synDamageMul(e,extra){
 let m=1;
 if(synBerserk())m*=1.85;
 if(e&&e.syn&&e.syn.brittle>0)m*=1.35;
 if(extra&&extra.rx){
  m*=synRxPotency();
  if(extra.rxEcho)m*=.6;
 }
 return m
}

// ── 적의 원소 상태 ──────────────────────────────────────────────────────────
function synOf(e){
 if(!e.syn)e.syn={burn:0,poison:0,bleed:0,chill:0,shock:0,curse:0,stacks:0,brittle:0,btick:0,lock:{}};
 return e.syn
}
function synApply(e,k,d){
 if(!e||e.dead)return;
 const s=synOf(e);
 if(k==='poison'){
  if(s.poison>0)s.stacks=Math.min(5,(s.stacks||0)+1);else s.stacks=1;
 }
 s[k]=Math.max(s[k]||0,d*synDurMul());
}
function synMirror(e){
 const s=synOf(e);
 if(e.ash>0)s.burn=Math.max(s.burn,e.ash);
 if(e.toxin>0){if(s.poison<=0)s.stacks=Math.max(1,s.stacks||1);s.poison=Math.max(s.poison,e.toxin)}
 if(e.cut>0)s.bleed=Math.max(s.bleed,e.cut);
 if(e.frozen>0)s.chill=Math.max(s.chill,e.frozen);
 if(e.mark>0)s.curse=Math.max(s.curse,e.mark);
}
function synTick(e,dt){
 const s=e.syn;if(!s)return;
 for(const k of SYN_STATUS)if(s[k]>0)s[k]=Math.max(0,s[k]-dt);
 synMirror(e);
 if(s.poison<=0)s.stacks=0;
 if(s.brittle>0){
  s.brittle=Math.max(0,s.brittle-dt);
  s.btick=(s.btick||0)-dt;
  if(s.btick<=0&&!e.dead){
   s.btick=.5;
   // 서리 봉인 — 취성 균열 틱
   strike(e,.45,{skill:true,tag:6,rx:true,tick:true});
  }
 }else s.btick=0;
}

// ── 반응 호출 ───────────────────────────────────────────────────────────────
let synPopTimer=0,synRailWait=null;
function synPopShow(def,echo){
 const el=document.getElementById('rxPop');if(!el)return;
 el.style.setProperty('--rx',def.color);
 // v4.7.0 — 원소 반응(a + b)과 다른 호출(열기·전→후 변화)도 같은 칸을 쓴다.
 const sub=def.sub!=null?def.sub:(def.b!=null?def.a+' + '+def.b:(def.a||''));
 el.innerHTML='<b>'+def.name+(echo?' <em>메아리</em>':'')+'</b>'+(sub?'<span>'+sub+'</span>':'');
 el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
 clearTimeout(synPopTimer);synPopTimer=setTimeout(()=>el.classList.remove('show'),1180);
}
function synCallout(def,echo){
 if(typeof G==='undefined'||!G)return;
 G.rxT=1.05;G.rxSeq=(G.rxSeq||0)+1;
 G.rxName=def.name;G.rxColor=def.color;
 if(!echo&&typeof sound!=='undefined'&&sound.play)sound.play([ 'fire','heavy','blade','heavy','whisper','inscribe' ][def.id]);
 // v4.6.1 — 반응 호출도 상단 안전 띠의 한 칸. 다른 알림이 떠 있으면 가장 최근 것만 기다렸다 띄운다.
 if(typeof railBusy==='function'&&railBusy('rx')){synRailWait={def,echo};return}
 synPopShow(def,echo);
 if(typeof railClaim==='function')railClaim('rx',1120);
}
function synRailFlush(){
 if(!synRailWait||typeof railBusy!=='function'||railBusy('rx'))return;
 const {def,echo}=synRailWait;synRailWait=null;
 synPopShow(def,echo);railClaim('rx',1120);
}
function synReact(e,id,opts={}){
 if(!R||!G)return;
 const def=SYN_REACTIONS[id],s=e?synOf(e):null,rr=R.reactions,echo=!!opts.echo;
 if(!echo){
  rr.total++;rr.byId[id]++;rr.seen[id]=true;
  synCallout(def,false);
 }else{
  rr.echoes=(rr.echoes||0)+1;
  if(typeof G!=='undefined'){G.rxEchoT=G.t}
 }
 const center=opts.center||{x:e.x,y:e.y};
 const stacks=opts.stacks||(s?(s.stacks||1):1);
 if(!echo&&s){
  if(id===0){s.poison=0;s.stacks=0}
  if(id===1)s.chill=0;
  if(id===2)s.bleed=0;
  if(id===3)s.burn=0;
  if(id===5)s.bleed=0;
 }
 synEffect(id,center,e,echo,stacks);
 if(!echo&&synRule(4))later(.25,()=>{if(R&&G)synReact(e,id,{echo:true,center,stacks})});
}
function synEffect(id,c,e,echo,stacks){
 if(!R||!G)return;
 const wide=echo?1.35:1,rx={skill:true,rx:true};
 if(echo)rx.rxEcho=true;
 switch(id){
 case 0:{ // 열독 폭렬 — 독 + 화염
  const r=190*wide,mult=1.6+.35*stacks;
  effect(c,3,r*2.1,.56,0,true);effect(c,4,r*1.25,.44);
  spark(c,'#ff8a4d',echo?12:20,230);spark(c,'#8fe08e',echo?8:14,180);
  if(!echo)hitstop(.036);
  later(.02,()=>{
   if(!R||!G)return;
   area(c,r,mult,{...rx,tag:2});
   for(const t of G.enemies)if(!t.dead&&dist(t,c)<r+t.r)synApply(t,'burn',3.2);
  });
  break}
 case 1:{ // 과전도 파쇄 — 냉기 + 번개
  const p=e&&!e.dead?e:near(c,130);
  if(!p)return;
  const reach=320*wide,stun=.45;
  effect(p,8,270*wide,.5);
  if(!echo)hitstop(.038);
  later(.02,()=>{
   if(!R||!G)return;
   let list=[];
   if(!p.dead){
    strike(p,1.55,{...rx,tag:1,critBonus:90,stun,force:70});
    list.push(p);
   }
   let from=p;
   for(let j=0;j<4;j++){
    const t=near(from,reach,list);if(!t)break;
    list.push(t);
    const a=from,b=t;
    G.fx.push({id:10,blue:true,x:a.x,y:a.y,x2:b.x,y2:b.y,t:.25,life:.25});
    later(.035*(j+1),()=>{if(!R||!G||b.dead)return;strike(b,.95,{...rx,tag:1,critBonus:90,stun,force:46});spark(b,'#a7dcff',7,155)});
    from=t;
   }
  });
  break}
 case 2:{ // 혈풍 일섬 — 출혈 + 대시 일격
  const r=158*wide;
  effect(c,1,r*2,.42,0);effect(c,1,r*1.5,.42,Math.PI);
  spark(c,'#ff6a58',echo?10:18,250);
  if(!echo){
   hitstop(.046);
   const base=P.cool[4]||H.dodge*(1-.12*blessing(10))*synDashCdMul();
   P.cd[4]=Math.max(0,P.cd[4]-base*.55);
  }
  later(.03,()=>{
   if(!R||!G)return;
   const p=e&&!e.dead?e:c;
   area(p,r,1.5,{...rx,tag:3});
  });
  break}
 case 3:{ // 화염 공명 — 화상 + 음파
  const r=225*wide;
  effect(c,3,r*2,.6,0,true);effect(c,8,r*1.55,.48);effect(c,7,r*1.25,.55,0,true);
  spark(c,'#ffb057',echo?12:22,270);
  if(!echo)hitstop(.04);
  later(.02,()=>{
   if(!R||!G)return;
   area(c,r,1.8,{...rx,tag:2});
   for(const t of G.enemies)if(!t.dead&&dist(t,c)<r+t.r)synApply(t,'burn',3.2);
  });
  break}
 case 4:{ // 저주 전염 — 저주 + 처치
  const r=270*wide;
  effect(c,4,r*2,.56,0,true);effect(c,8,r*1.15,.42);
  spark(c,'#b78bf0',echo?10:18,210);
  if(!echo)hitstop(.034);
  let list=[],from=c;
  for(let j=0;j<3;j++){
   const t=near(from,r,list);if(!t)break;
   list.push(t);from=t;
   G.fx.push({id:10,x:c.x,y:c.y,x2:t.x,y2:t.y,t:.22,life:.22});
   later(.04+j*.05,()=>{
    if(!R||!G||t.dead)return;
    synApply(t,'curse',4);
    strike(t,1.6*(echo?.6:1),{...rx,tag:8});
   });
  }
  break}
 case 5:{ // 서리 봉인 — 냉기 + 출혈
  const r=174*wide,stun=.3;
  effect(c,5,r*2.1,.5);effect(c,6,r*1.45,.46);
  spark(c,'#b7ecff',echo?10:18,210);
  if(!echo)hitstop(.036);
  const dur=3.5*synDurMul();
  const victims=e&&!e.dead?[e]:[];
  for(const t of G.enemies)if(!t.dead&&dist(t,c)<r+t.r&&!victims.includes(t))victims.push(t);
  for(const t of victims){
   const ts=synOf(t);
   ts.brittle=Math.max(ts.brittle||0,dur);
   t.frozen=Math.max(t.frozen||0,1.05*synDurMul());
   if(!t.boss&&!t.elite&&stun)t.stun=Math.max(t.stun,stun);
  }
  later(.02,()=>{
   if(!R||!G)return;
   if(e&&!e.dead)strike(e,1.25,{...rx,tag:6});
   if(echo)area(c,r,1.0,{...rx,tag:6,rxEcho:true});
  });
  break}
 }
}

// strike() 시작 — 이번 타격이 상태를 바꾸기 전에 기존 상태(e.ash/toxin/cut/frozen/mark)를 syn 으로 비춘다.
function synPreStrike(e){
 if(!e||e.dead)return;
 synMirror(e);
}
// strike() 가 실제로 적을 때린 뒤(피해 반영 뒤) 호출된다.
function synOnStrike(e,extra){
 if(!R||!e||e.dead||!G)return;
 if(extra.tick)return;
 if(extra.rx||extra.affliction)return;
 const s=synOf(e),rr=R.reactions;
 const tag=extra.tag??(extra.affliction?null:[3,0,2,4][S.id]);
 const fire=tag===2||tag===11,poison=tag===4,light=tag===1,soundHit=tag===5,bleeding=tag===3,chill=tag===6||!!extra.ice;
 const lock=s.lock||(s.lock={});
 const cd=synRule(2)?.18:.28;
 const ready=id=>G.t-(lock[id]??-9)>cd;
 if(ready(0)&&((fire&&s.poison>0)||(poison&&s.burn>0))){lock[0]=G.t;synReact(e,0)}
 if(ready(1)&&((light&&s.chill>0)||(chill&&s.shock>0))){lock[1]=G.t;synReact(e,1)}
 if(ready(2)&&extra.dashStrike&&s.bleed>0){lock[2]=G.t;synReact(e,2)}
 if(ready(3)&&soundHit&&s.burn>0){lock[3]=G.t;synReact(e,3)}
 if(ready(5)&&((bleeding&&s.chill>0)||(chill&&s.bleed>0))){lock[5]=G.t;synReact(e,5)}
 // 이번 타격의 원소를 새긴다 (반응 판정 뒤 — 방금 붙인 상태로 제 반응이 터지지 않게)
 if(fire)synApply(e,'burn',3.5);
 if(poison)synApply(e,'poison',4.0);
 if(bleeding)synApply(e,'bleed',3.2);
 if(chill)synApply(e,'chill',3.2);
 if(light)synApply(e,'shock',3.2);
 if(tag===8)synApply(e,'curse',4.0);
}
// 처치 직후 harvest() 에서 호출된다.
function synOnKill(e){
 if(!R||!e)return;
 // 무아지경 질주 — 대시 중/직후 3처치마다 대시 즉시 초기화
 if(synRule(1)&&(P.dash>0||G.t<=(G.synDashUntil||-9))){
  R.ruleDashKills=(R.ruleDashKills||0)+1;
  if(R.ruleDashKills%3===0){
   P.cd[4]=0;
   if(typeof pop==='function')pop(P,'무아지경 질주 · 대시 초기화','#ffe176',true,140);
   effect(P,8,250,.4);
  }
 }
 // 저주 전염 — 저주받은 적이 죽으면 시체가 터진다
 const s=e.syn;
 if(s&&s.curse>0){
  const lock=s.lock||(s.lock={});
  if(G.t-(lock[4]??-9)>.1){
   lock[4]=G.t;
   synReact(e,4,{center:{x:e.x,y:e.y}});
  }
 }
}
// 피해를 실제로 입은 직후 hurt() 에서 호출된다.
function synOnHurt(v){
 if(!R||!G)return;
 if(synRule(3)&&G.t>=(R.rxRetaliate||0)){
  R.rxRetaliate=G.t+2;
  R.reactions.retaliate=(R.reactions.retaliate||0)+1;
  if(typeof pop==='function')pop(P,'원혼의 메아리','#e2623f',true,136);
  later(.05,()=>{
   if(!R||!G)return;
   effect(P,8,370,.46,0,true);effect(P,4,236,.46,0,true);
   spark(P,'#e2623f',16,240);hitstop(.04);
   area(P,188,4.2,{skill:true,tag:8,rx:true});
   for(const t of G.enemies)if(!t.dead&&dist(t,P)<188+t.r){synApply(t,'curse',4);synApply(t,'shock',3)}
  });
 }
}
function synDashMark(){if(G)G.synDashUntil=G.t+1.15}
function synTakeRule(i){
 if(!R)return;
 R.rules[i]=1;
 if(i===1)R.ruleDashKills=0;
 if(i===0){recalc();P.hp=Math.min(P.hp,A.hp)}
 if(typeof say==='function')say('규칙 파괴 · '+SYN_RULES[i].name,'#e2623f');
}

// ── HUD · 일시정지 · 도감 표시 ───────────────────────────────────────────────
function synStateLine(){
 if(!R||!P||!A)return '';
 if(synBerserk())return '배수진 · 피해 ×1.85 · 공속 +30%';
 return ''
}
function synUpdateHud(){
 if(!R)return;
 const sn=document.getElementById('synCount');
 if(sn){
  const rr=R.reactions||{total:0,seen:[]},seen=rr.seen?rr.seen.filter(Boolean).length:0;
  const t='연쇄 '+rr.total;
  if(sn.dataset.n!==t+'|'+seen){sn.dataset.n=t+'|'+seen;sn.innerHTML='<b>'+t+'</b><i>· '+seen+'/6</i>'}
  sn.classList.toggle('hot',(G&&G.rxT||0)>0);
 }
}
function synRuleListHTML(){
 const own=SYN_RULES.filter(d=>synRule(d.id));
 if(!own.length)return '';
 return '<div class="synOwned">'+own.map(d=>'<span>규칙 파괴 · '+d.name+'</span>').join('')+'</div>'
}
// ── 각성 도감 · 시너지 도감 ─────────────────────────────────────────────────
function synCodexHTML(){
 const rr=R?.reactions||{total:0,byId:[0,0,0,0,0,0],seen:[]};
 const rx=SYN_REACTIONS.map((d,i)=>{
  const n=rr.byId[i]||0,lit=n>0||rr.seen[i];
  return '<div class="synRow'+(lit?' lit':'')+'" data-rx="'+i+'" style="--rx:'+d.color+'"><b>'+d.a+' + '+d.b+' → '+d.name+'</b><span>'+d.hint+'</span><small>'+(n?n+'회':'')+'</small></div>'
 }).join('');
 const rules=SYN_RULES.map((d,i)=>{
  const own=synRule(i);
  return '<div class="synRow ruleRow'+(own?' lit':'')+'" data-rule="'+i+'" style="--rx:#b23a2c"><b>규칙 파괴 · '+d.name+'</b><span>'+d.stat+'</span><small>'+(own?'각인됨':'')+'</small></div>'
 }).join('');
 return '<section class="synCodex" aria-label="시너지 도감">'+
  '<header class="synHead"><h3>시너지 도감</h3><small>연쇄 반응 <b>'+rr.total+'</b>회 · '+(rr.seen?rr.seen.filter(Boolean).length:0)+' / 6 발견</small></header>'+
  '<p class="synTip">적에게 두 원소를 겹쳐 놓고 그중 하나로 다시 때리면 연쇄 반응이 폭발합니다. 다른 색 하나만 바꿔도 딜 방식이 달라집니다.</p>'+
  '<div class="synGrid">'+rx+'</div>'+
  '<header class="synHead"><h3>규칙 파괴</h3><small>레벨업 선택지에 섞여 나오는 판을 바꾸는 카드</small></header>'+
  '<div class="synGrid">'+rules+'</div></section>'
}
// 적 머리 위 6원소 표식
function synDrawMarks(e,x,y,h){
 const s=e.syn;if(!s)return;
 let list=null;
 for(const k of SYN_STATUS)if(s[k]>0){(list||(list=[])).push(k)}
 if(!list&&!(s.brittle>0))return;
 if(!list)list=[];
 const n=list.length+(s.brittle>0?1:0),w=14,tot=n*w+ (n-1)*2;
 let sx=x-tot/2+w/2,sy=y-h*.95-22;
 for(const k of list){
  c.fillStyle='#0b0908c4';c.fillRect(sx-w/2-1,sy-w/2-1,w+2,w+2);
  c.fillStyle=SYN_COLOR[k];c.fillRect(sx-w/2,sy-w/2,w,w);
  txt(SYN_GLYPH[k],sx,sy+1,10,'#120d0a','sans-serif');
  if(k==='poison'&&s.stacks>1)txt(String(s.stacks),sx+4,sy+5,8,'#f4ffe9');
  sx+=w+2;
 }
 if(s.brittle>0){
  c.fillStyle='#dff7ff';c.fillRect(sx-w/2-1,sy-w/2-1,w+2,w+2);
  txt('쇄',sx,sy+1,10,'#0e2a33','sans-serif');
 }
}
