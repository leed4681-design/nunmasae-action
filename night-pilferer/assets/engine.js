'use strict';
const D=typeof module!=='undefined'?require('./data.js'):globalThis.DATA;
const SIZE=5,N=25,MAXROOM=12;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function rand(s){s.seed=(s.seed+0x6D2B79F5)>>>0;let t=s.seed;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}
function has(s,id){return s.relics.includes(id)}
function synergy(s,id){return D.synergies.find(x=>x.name===id)?.ids.every(v=>has(s,v))}
function jobOffers(dateSeed){let pool=D.jobs.filter(j=>j.id!=='first'),r=rng((Number(dateSeed)||1)>>>0),out=[];while(out.length<3){out.push(pool.splice(Math.floor(r()*pool.length),1)[0])}return out}
function jobProgress(s){let j=D.jobs.find(x=>x.id===s.jobId);if(!j)return null;let checks=[];for(let [k,label,value,max] of [['minKills','방 돌파',s.kills,false],['minGold','보유 보물',s.gold,false],['maxHeat','경보',s.heat,true],['minBombs','폭발',s.bombsTotal,false],['minLongChains','5연속',s.longChains,false],['minContracts','현상금',s.contractsDone,false],['minRisk','위험 금고',s.riskRooms,false],['minBosses','수문장',s.bossesKilled,false]])if(Number.isFinite(j[k])){let v=value||0;checks.push({label,value:v,target:j[k],max,done:max?v<=j[k]:v>=j[k]})}return{job:j,checks,ready:checks.every(x=>x.done)}}
function newGame(seed,hero='thief',mode='normal',meta={}){let h=D.heroes.find(x=>x.id===hero)||D.heroes[0];if(mode==='daily'){h=D.heroes[0];meta={...meta,upgrades:0,runs:1}}let s={version:1,seed:seed>>>0,runSeed:seed>>>0,hero:h.id,mode,room:0,hp:h.hp,maxHp:h.hp,limit:h.limit,gold:0,score:0,heat:0,turn:1,relics:[],totalTurns:0,kills:0,bestChain:0,chests:0,board:[],enemy:null,phase:'play',first:true,history:[],upgrades:meta.upgrades||0,practice:mode==='normal'&&(!(meta.runs>0)||!!meta.tutorialNext),route:'safe',riskRooms:0,streak:0,charge:0,armed:false,skillUses:0,contractsDone:0,contract:null,mastery:{},jobId:mode==='daily'?jobOffers(seed)[0].id:D.jobs.some(j=>j.id===meta.jobId)?meta.jobId:meta.runs>0?jobOffers(seed)[0].id:'first',bombsTotal:0,longChains:0,bossesKilled:0,events:[]};s.maxHp+=Math.min(5,s.upgrades)*2;s.hp=s.maxHp;startRoom(s,true);return s}
function tile(s){let r=rand(s),weights=[['blade',32+(has(s,'fang')||has(s,'chain')?5:0)],['shield',22+(has(s,'plate')||has(s,'ward')?4:0)],['heal',12+(has(s,'leaf')?3:0)],['coin',19],['chest',(has(s,'vault')?8:3)+(s.route==='risk'?6:0)],['curse',(s.room>2?8:3)+(s.route==='risk'?5:0)],['bomb',6+(has(s,'oil')||has(s,'smoke')?6:0)],['crystal',5],['feather',s.room>2?3:1]],total=weights.reduce((a,x)=>a+x[1],0);for(let [k,w] of weights){r-=w/total;if(r<0)return k}return 'blade'}
function roomType(s,room=s.room){let [zone,type]=D.rooms[room%MAXROOM],pool=D.roomVariants?.[room%MAXROOM];if(pool&&room>=2){let r=rng(((s.runSeed??s.seed)^(Math.imul(room+1,0x9e3779b1)))>>>0);type=pool[Math.floor(r()*pool.length)]}return{zone,type}}
function roomStats(s,room=s.room,route=s.route){let {zone,type}=roomType(s,room),e=D.enemies[type],late=1+Math.max(0,room-2)*.075,scale=late+Math.floor(room/MAXROOM)*.24+(s.mode==='hard'?.23:0)+(route==='risk'?.15:0);let hp=Math.round((e.hp+Math.floor(room/4)*5)*scale),atk=Math.round((e.atk+Math.floor(room/4)*3)*(1+Math.max(0,room-2)*.04+(s.mode==='hard'?.23:0)+(route==='risk'?.15:0)));return{zone,type,hp,maxHp:hp,atk,armor:type==='guardianboss'?26:0,phase:1}}
function peekNext(s,route='safe'){let n=roomStats(s,s.room+1,route),heat=clamp(Math.max(0,s.heat-1)+(route==='risk'?2:0),0,10);return{...n,playerHp:route==='safe'?Math.min(s.maxHp,s.hp+5):s.hp,heat,bonus:route==='risk'?20+(s.room+1)*3:0}}
function hasBladeTrio(board){for(let i=0;i<N;i++)if(board[i]==='blade')for(let j=0;j<N;j++)if(board[j]==='blade'&&adjacent(i,j))for(let k=0;k<N;k++)if(k!==i&&board[k]==='blade'&&adjacent(j,k))return true;return false}
function startRoom(s,initial=false){let stats=roomStats(s),{zone,...enemy}=stats;s.zone=zone;s.enemy=enemy;s.turn=1;s.board=Array.from({length:N},()=>tile(s));s.heat=Math.max(0,s.heat-1);s.phase='play';s.roomChests=0;s.moon=0;s.marks=[];if(has(s,'compass'))s.charge=clamp((s.charge||0)+1+(synergy(s,'별자리')?1:0),0,6);if((has(s,'oil')||has(s,'smoke'))&&!s.board.includes('bomb'))s.board[12]='bomb';if(s.route==='risk'){s.board[6]='chest';s.board[18]='chest';s.heat=clamp(s.heat+2,0,10)}if(initial&&!s.practice&&!hasBladeTrio(s.board)){let vertical=rand(s)<.5,line=Math.floor(rand(s)*5),start=Math.floor(rand(s)*3);for(let i=0;i<3;i++)s.board[vertical?(start+i)*5+line:line*5+start+i]='blade'}if(initial&&s.practice){s.board=['coin','shield','coin','heal','chest','shield','blade','blade','shield','coin','heal','blade','blade','coin','shield','coin','bomb','shield','blade','curse','coin','heal','coin','shield','blade']}if(s.practice&&s.room===2&&!s.board.includes('bomb')){let i=s.board.findIndex(k=>k==='coin');s.board[i>=0?i:12]='bomb'}setMarks(s);setContract(s)}


function setContract(s){if(s.room===0){s.contract=null;return}let choices=[{id:'strike',label:'한 번에 피해 30+',target:30},{id:'guard',label:'한 번에 방어 12+',target:12},{id:'loot',label:'한 번에 금화 25+',target:25},{id:'chain',label:'4개 연속 연결',target:4},{id:'bomb',label:'폭발로 6칸 이상 제거',target:6}];let c=choices[Math.floor(rand(s)*choices.length)];s.contract={...c,reward:12+s.room*2,done:false}}
function setMarks(s){s.marks=[];if(s.room<2)return;let e=s.enemy,n=e.phase===2?4:(s.room>=7?3:2);if(s.route==='risk')n++;if(e.type==='executioner')n++;let pool=Array.from({length:N},(_,i)=>i).filter(i=>!['curse','bomb','feather'].includes(s.board[i]));while(s.marks.length<n&&pool.length){let j=Math.floor(rand(s)*pool.length);s.marks.push(pool.splice(j,1)[0])}}
function adjacent(a,b){return a>=0&&b>=0&&a<N&&b<N&&a!==b&&Math.abs(a%SIZE-b%SIZE)<=1&&Math.abs(Math.floor(a/SIZE)-Math.floor(b/SIZE))<=1}
function cost(s,path){return Math.max(0,path.length-s.limit)*(has(s,'gamble')?1:3)}
function valid(s,path){return s.phase==='play'&&path.length>=2&&path.length<=s.limit+2&&new Set(path).size===path.length&&path.every((x,i)=>Number.isInteger(x)&&x>=0&&x<N&&(!i||adjacent(path[i-1],x)))}
function intent(s){let e=s.enemy,base=e.atk+(s.heat>=3?Math.floor(s.heat*.8):0)+Math.max(0,s.turn-3)*2,phase=e.phase,armor=0,curse=0,label='공격',damage=base,guard=false;
 if(e.type==='ghost'&&s.turn%3===0){label='기 모으기';damage=0}
 if(e.type==='ghost'&&s.turn%3===1&&s.turn>1){label='강한 공격';damage=base+5}
 if(e.type==='wolf'||e.type==='wolfboss'){if(s.turn%3===2){label='물어뜯기';damage=base+4}if(phase===2)damage+=3}
 if(['sentinel','guardianboss'].includes(e.type)&&s.turn%2===0){label='방패 준비';damage=Math.ceil(base*.45);armor=phase===2?18:12;guard=true}
 if(['moth','mothboss'].includes(e.type)){curse=phase===2?3:1;if(s.turn%3===0){label='저주 폭풍';damage=Math.ceil(base*.55);curse+=2}}
 if(e.type==='shade'&&s.turn%2===0){label='추적 공격';damage=base+5}
 if(e.type==='mimic'){label='탐욕 물기';if(s.turn%2===0)damage+=3}
 if(e.type==='mirror')label='거울 반격';
 if(e.type==='spore'&&s.turn%2===0){label='포자 폭풍';damage=Math.ceil(base*.65);curse+=2}
 if(e.type==='executioner'&&s.turn%2===0){label='사슬 휘두르기';damage=base+5}
 if(s.zone==='garden'&&damage>0)curse++;if(s.heat>=8){curse+=1;if(damage)damage+=2}return{damage,label,armor,curse,guard}}
function preview(s,path){let res={damage:0,shield:has(s,'ward')?3:0,heal:0,gold:0,curse:0,heat:0,moon:0,chain:0,chains:[],removed:[...path],blasts:[],chests:0,lifeCost:cost(s,path),cleansed:0,bombCount:0,bombBlasts:0,marked:0,chargeGain:0,moonUsed:false,skillUsed:false,contractBonus:0,enemyHeal:0,markPenalty:0,armorCounter:0,enemyPenalty:0,mirrorArmor:0,detonations:[]};if(!path.length)return res;
 let keys=path.map(i=>s.board[i]),hits=new Map();res.marked=path.filter(i=>(s.marks||[]).includes(i)).length;
 function effect(k,m=1){switch(k){
 case 'blade':res.damage+=(5+(has(s,'fang')?2:0)+(s.mastery?.masterBlade||0))*m;break;
 case 'shield':res.shield+=(4+(has(s,'plate')?2:0)+(s.hero==='keeper'?1:0)+(s.zone==='forge'?1:0)+(s.mastery?.masterShield||0))*m;break;
 case 'heal':res.heal+=(3+(has(s,'leaf')?2:0)+(synergy(s,'불멸의 정원')?2:0)+(s.zone==='garden'?1:0))*m;break;
 case 'coin':res.gold+=(5+(has(s,'purse')?3:0)+(synergy(s,'황금 손길')?4:0)+(s.mastery?.masterGold||0)*2)*m;break;
 case 'chest':res.gold+=(16+(has(s,'key')?10:0)+(synergy(s,'황금 손길')?4:0)+(s.hero==='thief'&&s.roomChests+res.chests===0?8:0))*m;res.chests++;if(!has(s,'key'))res.heat++;break;
 case 'curse':if(has(s,'blood'))res.damage+=(6+(synergy(s,'흑마법의 계약')?8:0))*m;else res.curse+=2;break;
 case 'bomb':res.bombCount++;if(s.zone==='forge')res.heat++;res.damage+=(6+(s.zone==='forge'?4:0)+(has(s,'oil')?8:0)+(synergy(s,'화약 폭풍')?10:0)+(s.mastery?.masterBomb||0)*5)*m;if(has(s,'smoke'))res.shield+=5*m;break;
 case 'crystal':res.moon+=m;break;
 case 'feather':break;
 }}
 let max=0;for(let i=0;i<keys.length;){let j=i+1;while(j<keys.length&&keys[j]===keys[i])j++;let len=j-i,m=(keys[i]==='curse'&&!has(s,'blood')||keys[i]==='feather')?1:len>=5?3:len>=3?2:1;max=Math.max(max,len);for(let q=i;q<j;q++)effect(keys[q],m);if(len>=3){if(m>1)res.chains.push({key:keys[i],len,m});if(keys[i]==='blade'){if(has(s,'chain'))res.damage+=8;if(synergy(s,'쌍날 무도'))res.damage+=12;if(s.hero==='shadow')res.damage+=5}if(len>=4&&has(s,'rune'))res.heal+=3}i=j}
 res.chain=max;
 let removed=new Set(path),blastQueue=path.filter(i=>s.board[i]==='bomb'),detonated=new Set();while(blastQueue.length){let i=blastQueue.shift();if(detonated.has(i))continue;detonated.add(i);res.detonations.push(i);for(let j=0;j<N;j++)if(adjacent(i,j)&&!removed.has(j)){removed.add(j);res.blasts.push(j);let k=s.board[j];if(k==='blade'||k==='shield'||k==='coin')effect(k);else if(k==='bomb'){effect(k);blastQueue.push(j)}else if(k==='chest')res.gold+=8;else if(k==='curse')res.cleansed++}}
 res.bombBlasts=res.blasts.length;if(keys.includes('feather')){if(res.curse){res.gold+=res.curse/2*3;res.cleansed+=res.curse/2;res.curse=0}for(let j=0;j<N;j++)if(s.board[j]==='curse'&&!removed.has(j)){removed.add(j);res.blasts.push(j);res.gold+=3;res.cleansed++}}
 res.removed=[...removed];if(has(s,'vial')&&res.cleansed){res.gold+=res.cleansed*4;res.heal+=Math.min(6,res.cleansed)}
 let diverse=new Set(keys).size>=4,parry=keys[0]==='shield'&&keys.at(-1)==='blade';res.specials=[];
 if(has(s,'dance')&&diverse){res.damage+=8;res.shield+=4;res.specials.push('은실의 구두')}
 if(has(s,'parry')&&parry){res.damage+=8;res.shield+=6;res.specials.push('은거울 손잡이')}
 if(synergy(s,'은빛 무도회')&&diverse&&parry){res.damage+=10;res.specials.push('은빛 무도회')}
 if(has(s,'short')&&path.length<=4){if(keys.includes('blade'))res.damage+=5;if(keys.includes('shield'))res.shield+=5;if(keys.includes('blade')||keys.includes('shield'))res.specials.push('짧은 칼집')}
 if(has(s,'whisper')&&!res.chests&&path.length<=s.limit){res.heat--;if(s.heat<=2&&keys.includes('blade'))res.damage+=6+(synergy(s,'그림자 행보')?8:0);if(s.heat>0||s.turn>=3||keys.includes('blade')&&s.heat<=2)res.specials.push('침묵의 망토')}
 if(synergy(s,'철의 성채'))res.shield+=5;let power=Math.min(6,(s.moon||0)+res.moon);if(power&&(res.damage>0||res.shield>0)){res.moonUsed=true;if(res.damage)res.damage+=power*(has(s,'moon')?5:3);if(res.shield)res.shield+=power*(has(s,'moon')?2:1)}
 res.chargeGain=res.moon+(res.chain>=3?1:0)+(res.bombCount>=2?1:0);if(s.armed&&(s.charge||0)>=6){res.skillUsed=true;if(s.hero==='shadow'){res.damage+=28;res.lifeCost=0}else if(s.hero==='keeper'){res.shield+=24;res.damage+=Math.ceil(intent(s).damage*.5)}else{res.damage+=21;res.shield+=8;res.marked=0}}let enemy=s.enemy,arm=enemy.armor||0;if(['guardianboss','sentinel'].includes(enemy.type)&&((keys.includes('bomb'))||res.chains.some(c=>c.key==='blade')))arm=0;res.armorBroken=enemy.armor-arm;res.zoneArmor=s.zone==='palace'&&!res.bombCount&&res.chain<3?12:0;res.mirrorArmor=enemy.type==='mirror'&&!res.bombCount&&new Set(keys).size<3?18:0;arm+=res.zoneArmor+res.mirrorArmor;res.actualDamage=Math.max(0,res.damage-arm);res.phaseBreak=false;if(D.enemies[enemy.type].boss&&enemy.phase===1&&enemy.hp-res.actualDamage<=Math.ceil(enemy.maxHp/2)){res.actualDamage=enemy.hp-Math.ceil(enemy.maxHp/2);res.phaseBreak=true}let next=intent(s);res.kill=res.actualDamage>=enemy.hp;res.markPenalty=(synergy(s,'그림자 행보')&&path.length<=s.limit?0:Math.max(0,res.marked-(has(s,'map')?1:0)))*(enemy.type==='wolfboss'&&enemy.phase===2?5:3);res.armorCounter=enemy.type==='guardianboss'&&enemy.phase===2&&enemy.armor>0&&res.damage>0&&!res.armorBroken?5:0;res.enemyPenalty=enemy.type==='mimic'?res.chests*4+(res.gold>=20?3:0):enemy.type==='executioner'&&res.lifeCost>0?Math.max(0,path.length-s.limit)*3:0;res.incoming=(res.kill||res.phaseBreak)?0:Math.max(0,next.damage+res.markPenalty+res.armorCounter+res.enemyPenalty-res.shield);if(enemy.type==='mothboss'&&enemy.phase===2&&!res.kill&&!res.phaseBreak&&res.curse>0)res.enemyHeal=Math.min(enemy.maxHp-(enemy.hp-res.actualDamage),res.curse/2*6);if(enemy.type==='spore'&&!res.kill&&res.heal>0)res.enemyHeal=Math.min(enemy.maxHp-(enemy.hp-res.actualDamage),Math.min(15,Math.floor(res.heal/2)));res.preCounterHp=clamp(s.hp+res.heal-res.curse-res.lifeCost,0,s.maxHp);res.fatalSelf=res.preCounterHp<=0;res.hpAfter=res.preCounterHp-res.incoming;let c=s.contract;if(c&&!c.done){let v={strike:res.actualDamage,guard:res.shield,loot:res.gold,chain:res.chain,bomb:res.bombBlasts}[c.id]||0;if(v>=c.target){res.contractBonus=c.reward+(has(s,'contract')?8:0);res.gold+=res.contractBonus;if(has(s,'contract'))res.chargeGain++}}
 res.heatAfter=clamp(s.heat+res.heat+(path.length>s.limit&&!(res.skillUsed&&s.hero==='shadow')?2:0)+(s.turn>=3?1:0),0,10);
 res.killReward=!res.fatalSelf&&res.kill?8+s.room*2+(D.enemies[enemy.type].boss?25:0)+(s.route==='risk'?20+s.room*3:0)+(enemy.type==='mimic'?12:0):0;
 res.goldTotal=res.gold+res.killReward;res.goldAfter=s.gold+res.goldTotal;return res
}
// Limited, deterministic onboarding suggestion. It offers a usable route, never auto-plays.
function suggestPath(s,goal='defend'){
 if(s.phase!=='play')return [];
 let candidates=Array.from({length:N},(_,i)=>({path:[i],value:0})),best=null;
 for(let len=2;len<=Math.min(s.limit,5);len++){
  let next=[];
  for(let c of candidates)for(let i=0;i<N;i++)if(adjacent(c.path.at(-1),i)&&!c.path.includes(i)){
   let path=[...c.path,i],q=preview(s,path);if(q.fatalSelf)continue;
   let score=(q.hpAfter>0?0:-500)+Math.min(q.actualDamage,s.enemy.hp)*1.05+(q.kill?28:0)+(q.phaseBreak?12:0)+(q.hpAfter-s.hp)*2.5+q.gold*.14;
   if(goal==='defend')score+=Math.min(q.shield,intent(s).damage)*1.7+(q.shield>0?5:0);
   if(goal==='bomb')score+=(q.bombCount>0?35+q.bombBlasts*1.5:0);
   next.push({path,value:score});
  }
  if(!next.length)break;next.sort((a,b)=>b.value-a.value||a.path.join(',').localeCompare(b.path.join(',')));if(!best||next[0].value>best.value)best=next[0];candidates=next.slice(0,18);
 }
 return best?.path||[];
}
function refill(s,removed){let set=new Set(removed),moves=Array(N).fill(0);for(let x=0;x<SIZE;x++){let kept=[];for(let y=SIZE-1;y>=0;y--){let i=y*SIZE+x;if(!set.has(i))kept.push({key:s.board[i],row:y})}let spawned=0;for(let y=SIZE-1;y>=0;y--){let i=y*SIZE+x,k=kept[SIZE-1-y];if(k){s.board[i]=k.key;moves[i]=y-k.row}else{s.board[i]=tile(s);spawned++;moves[i]=y+spawned}}}if(!s.board.includes('blade'))s.board[12]='blade';if(!s.board.includes('shield'))s.board[7]='shield';return moves}
function resolve(s,path){if(!valid(s,path))return null;let p=preview(s,path),e=s.enemy,next=intent(s);s.totalTurns++;s.bombsTotal=(s.bombsTotal||0)+p.bombCount;s.longChains=(s.longChains||0)+(p.chain>=5?1:0);if(p.skillUsed){s.charge=0;s.armed=false;s.skillUses=(s.skillUses||0)+1}s.charge=clamp((s.charge||0)+p.chargeGain,0,6);s.bestChain=Math.max(s.bestChain,p.chain);s.hp=clamp(s.hp+p.heal-p.curse-p.lifeCost,0,s.maxHp);s.gold+=p.gold;if(p.contractBonus&&s.contract){s.contract.done=true;s.contractsDone=(s.contractsDone||0)+1}s.score+=Math.min(p.actualDamage,e.hp)*2+p.gold+p.chain*p.chain*2+p.blasts.length*3;s.chests+=p.chests;s.roomChests+=p.chests;s.heat=p.heatAfter;s.moon=p.moonUsed?0:clamp((s.moon||0)+p.moon,0,6);e.hp=Math.max(0,e.hp-p.actualDamage+p.enemyHeal);e.armor=Math.max(0,e.armor-p.armorBroken);p.fall=refill(s,p.removed);
 if(s.hp<=0){s.phase='dead'}else if(e.hp<=0){s.kills++;if(D.enemies[e.type].boss)s.bossesKilled=(s.bossesKilled||0)+1;s.gold+=p.killReward;s.score+=80+s.room*20;s.phase=s.room===MAXROOM-1&&s.mode!=='endless'?'victory':'reward';s.history.push({room:s.room,turns:s.turn,hp:s.hp,gold:s.gold,route:s.route,enemy:e.type})}
 else{s.hp=Math.max(0,s.hp-p.incoming);if(p.phaseBreak){e.phase=2;e.armor=e.type==='guardianboss'?30:0;}else if(e.hp<=Math.ceil(e.maxHp/2)&&D.enemies[e.type].boss){e.phase=2;e.armor=next.armor;}else e.armor=next.armor;for(let i=0;i<(p.phaseBreak?0:next.curse);i++){let j=Math.floor(rand(s)*N);if(s.board[j]!=='bomb')s.board[j]='curse'}s.turn++;setMarks(s);if(s.hp===0)s.phase='dead'}
 s.first=false;return p
}
function rewards(s){let pool=D.relics.filter(x=>!has(s,x.id));let out=[];if(!pool.length&&s.mode==='endless'){let a=D.masteries.slice(),out=[];while(out.length<3)out.push(a.splice(Math.floor(rand(s)*a.length),1)[0]);return out}if(!pool.length)return [];while(out.length<Math.min(3,pool.length)){let x=pool[Math.floor(rand(s)*pool.length)];if(!out.includes(x))out.push(x)}if(s.room===0&&s.practice){let fav=['fang','oil','plate'].map(id=>D.relics.find(x=>x.id===id)).filter(x=>!has(s,x.id));if(fav.length===3)return fav}let matching=pool.filter(r=>D.synergies.some(sy=>sy.ids.includes(r.id)&&sy.ids.some(id=>has(s,id))));if(matching.length&&!out.some(r=>matching.includes(r)))out[0]=matching[Math.floor(rand(s)*matching.length)];return out}
function equip(s,id){if(s.phase!=='reward')return false;if(s.mode==='endless'&&D.masteries.some(x=>x.id===id)){s.mastery=s.mastery||{};s.mastery[id]=(s.mastery[id]||0)+1;if(id==='masterHeart'){s.maxHp+=5;s.hp+=5}return true}if(has(s,id)||!D.relics.some(x=>x.id===id))return false;s.relics.push(id);if(id==='step')s.limit=Math.min(9,s.limit+1);if(id==='heart'){s.maxHp+=9;s.hp=Math.min(s.maxHp,s.hp+9)}return true}
function eventOffer(s,choices=[]){
 if(s.phase!=='reward'||![2,5,8].includes(s.room%12)||(s.events||[]).some(x=>x.room===s.room))return null;
 const r=rng(((s.runSeed??s.seed)^Math.imul(Math.floor(s.room/12)+1,0x3d24b981))>>>0),pool=D.events.slice(),order=[];
 while(pool.length)order.push(pool.splice(Math.floor(r()*pool.length),1)[0]);
 const e=order[[2,5,8].indexOf(s.room%12)],price=55+Math.floor(s.room/12)*15;
 let specs;
 if(e.id==='merchant'){let items=D.relics.filter(v=>!has(s,v.id)&&!choices.includes(v.id)),item=items[Math.floor(r()*items.length)];specs=[{id:'relic',name:item?item.name:'유물 품절',desc:item?item.desc:'구매할 유물이 없습니다.',relic:item?.id,sprite:item?.sprite||'chest',gold:-price,disabled:!item},{id:'medicine',name:'약초 묶음',sprite:'heal',gold:-22,hp:10,disabled:s.hp===s.maxHp}]}
 if(e.id==='shrine')specs=[{id:'blood',name:'피의 거래',sprite:'relic-blood',hp:-6,gold:45,heat:1},{id:'offering',name:'금화 공물',sprite:'relic-heart',gold:-25,hp:3,maxHp:3}];
 if(e.id==='well')specs=[{id:'cleanse',name:'경보를 씻어 내기',sprite:'relic-whisper',gold:-18,heat:-4,disabled:s.heat===0},{id:'moon',name:'달의 힘 끌어내기',sprite:'crystal',hp:-4,charge:4,disabled:s.charge>=6}];
 if(e.id==='cache')specs=[{id:'loot',name:'장물을 더 챙기기',sprite:'chest',gold:45,heat:3},{id:'hide',name:'숨어서 숨 고르기',sprite:'heal',hp:6,heat:-1,disabled:s.hp===s.maxHp&&s.heat===0}];
 specs.push({id:'leave',name:e.options.at(-1).name,sprite:'relic-map',desc:'변화 없이 금고로 돌아갑니다.'});
 for(let o of specs){o.disabled=!!o.disabled||s.gold+(o.gold||0)<0||s.hp+(o.hp||0)<=0}
 return {event:e,options:specs};
}
function applyEvent(s,choice,choices=[]){
 let v=eventOffer(s,choices),o=v?.options.find(x=>x.id===choice);if(!o||o.disabled)return null;
 if(o.relic&&!equip(s,o.relic))return null;
 s.maxHp+=(o.maxHp||0);s.hp=clamp(s.hp+(o.hp||0),1,s.maxHp);s.gold+=(o.gold||0);s.heat=clamp(s.heat+(o.heat||0),0,10);s.charge=clamp((s.charge||0)+(o.charge||0),0,6);
 s.events=s.events||[];s.events.push({room:s.room,eventId:v.event.id,optionId:o.id,...(o.relic?{relicId:o.relic}:{})});
 return {event:v.event,option:o};
}
function supplyAndContinue(s,route='safe'){if(s.phase!=='reward')return false;s.hp=Math.min(s.maxHp,s.hp+5);s.gold+=8;return nextRoom(s,route)}
function nextRoom(s,route='safe'){if(s.phase!=='reward')return false;s.room++;s.route=route==='risk'?'risk':'safe';if(s.route==='risk')s.riskRooms++;else s.hp=Math.min(s.maxHp,s.hp+5);startRoom(s);return true}
const E={DATA:D,SIZE,N,MAXROOM,clamp,rng,rand,newGame,startRoom,adjacent,valid,preview,resolve,rewards,equip,nextRoom,supplyAndContinue,intent,synergy,has,setMarks,setContract,roomType,roomStats,peekNext,jobOffers,jobProgress,hasBladeTrio,suggestPath,eventOffer,applyEvent};
if(typeof module!=='undefined')module.exports=E;else globalThis.E=E;
