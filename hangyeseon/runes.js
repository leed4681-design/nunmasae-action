'use strict';
// 기술 슬롯에는 룬 번호만 저장한다. 해금과 강화는 각 여정의 도감에 귀속된다.
const firstStones=[0,2,9];
const origins=['정예','수문장','봉인함','룬 주머니'];
const runePools=[[0,3,4,6,10,11],[1,5,8,12,15],[2,7,9,13,14]];
const isStone=d=>Number.isInteger(d?.stone);
const priority=d=>isStone(d)?5:d.it.grade;
const gradeOf=i=>S.stars[i]||0;
const starLabel=n=>'★'+n;
function initStones(s){
 const old=s.stars||[];
 s.stars=sigils.map((_,i)=>Math.max(firstStones.includes(i)?1:0,clamp(Math.floor(Number(old[i])||0),0,3)));
 const used=new Set();
 s.runes=[0,1,2,3].map(k=>{
  const row=[];
  for(const id of s.runes[k]||[])if(Number.isInteger(id)&&sigils[id]&&!used.has(id)&&row.length<2){
   row.push(id);used.add(id);s.stars[id]=Math.max(s.stars[id],1)
  }
  return row
 });
 s.pouches??=0;s.foundStones??=0;s.eliteStones??=[];s.runeLog??=[];s.newStones??=[];
 // v4.6.1 — 룬 프리셋 3칸(기존 저장에는 없음 · 비어 있음으로 이전)
 const rp=s.runePresets;
 s.runePresets=[0,1,2].map(k=>Array.isArray(rp?.[k])&&rp[k].length===4?rp[k].map(r=>Array.isArray(r)?r.filter(i=>Number.isInteger(i)&&sigils[i]).slice(0,2):[]):null);
}
function rollStone(source){
 const table=sigils.map((_,i)=>i).filter(i=>gradeOf(i)<3);
 if(!table.length)return Math.floor(Math.random()*sigils.length);
 const belowCap=table.filter(i=>gradeOf(i)+(G?.drops||[]).filter(d=>d.stone===i).length<3);
 const all=belowCap.length?belowCap:table;
 if(source===1){
  const discovery=all.filter(i=>!gradeOf(i)&&!G.drops.some(d=>d.stone===i));
  if(discovery.length){
   const rare=runePools[1].filter(i=>discovery.includes(i));
   return pick(rare.length&&Math.random()<.72?rare:discovery)
  }
 }
 const preferred=runePools[source]?.filter(i=>all.includes(i));
 return pick(preferred?.length&&Math.random()<.72?preferred:all)
}
function stoneName(i){return sigils[i][0]}
function stoneHint(i){
 const area=origins[runePools.findIndex(p=>p.includes(i))];
 return (area==='수문장'?'수문장 우선 드롭':area==='정예'?'정예 처치 시 높은 확률':'봉인함에서 높은 확률')+' · 별철 상인의 룬 주머니에서도 획득'
}
const stoneColors=['#d3acff','#72f4de'];
function stoneTint(i){return stoneColors[+!!gradeOf(i)]}
function stoneDrop(p,source){
 const stone=rollStone(source);
 let a=rand(0,TAU),point;
 for(let j=0;j<=16;j++){
  point=bound(pos(p,a+j*2.4,65+j*6));
  if(!G.drops.some(d=>dist(d,point)<87))break
 }
 G.drops.push({...point,stone,origin:source,t:0});
 spark(point,stoneTint(stone),34,139);effect(point,7,156,.66,.4,true);
 sound.play('rune');return stone
}
function stoneEvent(i,source,state=S){
 const prev=state.stars[i],rank=Math.min(3,prev+1);
 state.stars[i]=rank;state.foundStones++;
 if(typeof metaRune==='function')metaRune(i);   // 성소 도감에 룬 발견을 바로 기록
 if(prev===3)state.ore+=5;
 else if(!state.newStones.includes(i))state.newStones.push(i);
 const title=prev===3?'별철 +5':prev?'강화 '+starLabel(prev)+' → '+starLabel(rank):'첫 발견 ★1';
 const result={i,rank,prev,title,source};
 state.runeLog.unshift(result);state.runeLog.length=Math.min(8,state.runeLog.length);
 return result
}
function stoneMessage(r){return stoneName(r.i)+'  ·  '+r.title}
function takeStone(d,quiet){
 G.drops.splice(G.drops.indexOf(d),1);
 const r=stoneEvent(d.stone,d.origin);
 const color=stoneColors[+!!r.prev];
 spark(P,color,16+9*r.rank,126);sound.play('inscribe');effect(P,7,141+25*r.rank,.62,0,true);
 pop(P,stoneMessage(r),color,true,142);if(!quiet)say(stoneMessage(r),color);
 markSockets();save();return true
}
function pouch(){
 if(modal!=='trader'||!R&&(G.active||dist(P,G.merchant)>175))return;
 if(S.stars.every(x=>x===3))return say('모든 룬이 최고 단계입니다.');
 if(S.ore<10)return say('별철이 '+(10-S.ore)+'개 부족합니다.');
 S.ore-=10;S.pouches++;latest=null;
 pouchResult=stoneEvent(rollStone(3),3);
 markSockets();save();merchant();sound.play('inscribe')
}
function runeCD(r){return r.includes(7)?1-(.24+.07*(gradeOf(7)-1)):1}
function runeText(i,n=gradeOf(i)||1){
 if(i>=16&&i<32)return extraRunes[i-16][2](n);
 const b=n-1;
 return [
 '첫 대상에게 위력 '+(32+b*12)+'%씩 두 번 더 타격한다.',
 '주변 '+(4+b)+'명에게 공격력 '+(105+25*b)+'%의 번개가 튄다.',
 '범위·연쇄 거리·돌진 폭이 '+(38+12*b)+'% 넓어진다.',
 '직접 입힌 기술 피해의 '+(9+4*b)+'%를 흡수한다. 흡혈 한도는 공유한다.',
 (3+b)+'초간 출혈. 피 흘리는 적에게 이 기술 피해 +'+(32+14*b)+'%.',
 (3+b)+'초간 화상. 지속 피해 '+(26+10*b)+'%, 처치하면 불이 옮겨붙는다.',
 (4+b)+'초간 중독과 둔화. 중독된 적에게 이 기술 피해 +'+(25+13*b)+'%.',
 '해당 기술의 재사용 시간이 '+(24+7*b)+'% 줄어든다.',
 '생명력 35% 이하인 적에게 기술 피해 +'+(70+25*b)+'%.',
 '첫 적중 시 정신력 '+(9+5*b)+' 회복. 가까운 모닥불 '+(7+4*b)+'초 연장.',
 (3+b)+'초간 이동 속도 +'+(30+8*b)+'%. 회피 대기 '+(.8+.3*b).toFixed(1)+'초 단축.',
 '첫 적중 지점 반경 '+(295+55*b)+' 안의 일반 적과 정예를 끌어당긴다.',
 '첫 적중 시 지면이 갈라져 주위에 '+(155+50*b)+'% 피해와 기절을 준다.',
 '시전 시 '+(1.5+.6*b).toFixed(1)+'초간 받는 피해가 절반이 된다.',
 '빛 안에서 시전하면 치명타 확률이 '+(40+15*b)+'%p 오른다.',
 '어둠 속에서 피해 +'+(30+10*b)+'%. 정신력 35 미만이면 대신 +'+(65+20*b)+'%.'
 ][i]
}
// 시전 시점의 단계를 기록해 잔여 공격과 장판의 위력을 일정하게 유지한다.
function rankBurst(cast,where){
 for(const i of cast.r){
  const rank=cast.rank[i];
  if(rank<=1)continue;
  const color=['#65f9df','#b1d9ff','#ffdf8a','#ff9aa8','#ff7865','#ffac5b','#96fc89','#a2efff','#ffd1b4','#ffc65b','#ffedbf','#dca9ff','#ffd094','#79f3bc','#ffe172','#ca9aff'][i]||glowColors[(i-10)%12]||'#ace3d7';
  spark(where,color,rank===3?19:9,rank===3?195:130);
  G.fx.push({...pt(where.x,where.y),id:11,rank,stone:i,life:.52,t:.52,ground:false});
 }
}
function runeFX(f){
 const u=1-f.t/f.life;
 c.save();c.translate(f.x,f.y*ISO-55-u*44);
 c.globalAlpha=(1-u*u)*.87;
 const s=(f.rank===3?42:33)*(1+.21*Math.sin(u*Math.PI));
 glow(0,0,s*1.55,f.rank===3?'103,209,195':'170,118,255',.66);
 cell('runes',f.stone,0,0,s,s);
 c.globalCompositeOperation='lighter';c.globalAlpha=(1-u)*.48;
 cell('magic',7,0,0,s*1.75,s*1.75,false,.5,u*1.7);
 c.restore()
}
function runePillar(d){
 const x=d.x,y=d.y*ISO,i=d.stone,dup=gradeOf(i)>0,col=stoneTint(i);
 const base=dup?'57,232,203':'164,84,255',t=d.t,b=Math.sin(t*2.7+x),h=190+b*11;
 c.save();c.translate(x,y);shadow(0,0,57);
 glow(0,-19,68,base,.95,.59);glow(0,-75,45,base,.56,2.47);
 c.save();c.globalCompositeOperation='lighter';
 const rise=c.createLinearGradient(0,0,0,-h);rise.addColorStop(0,col+'c3');rise.addColorStop(.46,col+'76');rise.addColorStop(1,col+'00');
 c.fillStyle=rise;
 for(let width of [21,8,2.4])c.fillRect(-width/2,-h,width,h);
 c.save();c.scale(1,.51);c.globalAlpha=.72;
 cell('magic',7,0,0,106,106,false,.5,t*.76);c.restore();
 for(let j=0;j<(opts.low?6:15);j++){
  const v=(j*.431+t*.63)%1;
  glow(Math.sin(j*53+v*6)*19,-h*v,4.8,base,1-v*.74)
 }
 c.restore();const lift=-27+b*4-Math.max(0,1-d.t*2.2)*29;
 glow(0,lift,32,base,.74);cell('runes',i,0,lift,40,40,false,.5,.08*b);c.restore()
}
