'use strict';
const $=id=>document.getElementById(id), TAU=2*Math.PI, rand=(l,h)=>Math.random()*(h-l)+l,
 pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),
 dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), dir=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),
 pos=(p,a,r)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r}), pt=(x,y)=>({x,y}),
 pct=(n,d)=>clamp(n/d*100,0,100)+'%', pad=n=>('0'+n).slice(-2),
 clock=t=>Math.floor(t/60)+'분 '+pad(Math.floor(t)%60)+'초',
 art=n=>'./assets/art/'+n+'.webp';
const heroes=[
 {name:'인간',job:'방랑 검사',weapon:'환도',epic:'그믐의 송곳니',color:'#f3aa8c',style:'출혈 · 연격 · 처형',
  lore:'“목소리는 잊었다. 그 애의 발소리만은 기억한다.”',
  passive:'평타 세 번째가 출혈을 남긴다. 피 흘리는 적에게 치명타 확률이 18% 오른다.',
  hp:255,atk:22,speed:244,reach:121,delay:.39,dodge:1.25,element:'bleed',
  moves:[['핏빛 베기',2.8,'주위를 크게 베어 220% 피해와 출혈을 남긴다.'],['바람 가르기',4.2,'적을 꿰뚫고 지나며 경로에 260% 피해를 준다.'],['난월',6.8,'반원을 네 번 베어 매회 108% 피해를 준다.'],['마지막 일격',14,'540% 피해. 생명력 35% 이하인 적에게 두 배, 처치 시 재사용 6초 단축.']]},
 {name:'레콘',job:'별철 전사',weapon:'별철 망치',epic:'산을 여는 자',color:'#bddfff',style:'분쇄 · 밀치기 · 강인함',
  lore:'“발을 딛는 곳마다 길이 무너진다면, 내가 길이 되마.”',
  passive:'기본 공격이 적을 밀쳐낸다. 웅덩이 근처에서는 공격력과 이동 속도가 20% 감소한다.',
  hp:350,atk:32,speed:210,reach:139,delay:.63,dodge:1.85,element:'smash',
  moves:[['단층 깨기',3.4,'거대한 망치로 지면을 내리찍어 265% 피해를 주고 적을 밀어낸다.'],['철산고',5,'어깨로 돌진해 225% 피해를 주고 1.3초 기절시킨다.'],['우레 목청',9,'적을 2초 기절시키고 6초 동안 받는 피해를 50% 줄인다.'],['별의 추락',16,'넓은 땅을 부숴 650% 피해를 주고 두 번째 충격파로 230% 피해를 준다.']]},
 {name:'도깨비',job:'불꽃 주술사',weapon:'화령장',epic:'첫불의 장난',color:'#ffbf66',style:'원거리 · 화상 · 불길',
  lore:'“무서워? 그럼 내 뒤에 붙어. 그림자까지 태워 줄게.”',
  passive:'원거리 기본 공격이 폭발한다. 불붙은 적이 죽으면 근처의 적에게 불이 옮겨붙는다.',
  hp:210,atk:21,speed:232,reach:359,delay:.49,dodge:1.6,element:'burn',
  moves:[['도깨비불',3,'적의 발밑에서 불꽃을 터뜨려 225% 피해와 화상을 입힌다.'],['불씨 엮기',5.5,'최대 8명에게 불꽃이 튀어 각 190% 피해와 화상을 입힌다.'],['불놀이',8,'5초간 타는 불밭을 만든다. 0.5초마다 68% 피해를 준다.'],['해 삼키기',18,'거대한 불새를 불러 넓은 지역을 두 번 태운다. 매회 360% 피해.']]},
 {name:'나가',job:'무심의 암살자',weapon:'비늘 쌍도',epic:'허물 벗는 달',color:'#9be6ac',style:'중독 · 흡혈 · 은신',
  lore:'“가슴은 비었는데, 왜 그 소리는 나를 따라오는가.”',
  passive:'중독된 적을 공격하면 피해의 6%만큼 회복한다. 은신 중 첫 일격은 반드시 치명타가 된다.',
  hp:222,atk:16,speed:270,reach:110,delay:.27,dodge:1.1,element:'poison',
  moves:[['이중 송곳니',2.3,'앞을 두 번 베어 매회 142% 피해를 주고 중독시킨다.'],['맹독 안개',5.6,'주위에 독을 퍼뜨려 185% 피해를 주고 최대 생명력의 12%를 회복한다.'],['허물 벗기',7.5,'2.5초간 은신해 가속한다. 다시 누르거나 공격하면 적에게 도약해 기습한다.'],['천 겹 난무',15,'잠시 무적이 되어 근처 적에게 순간이동하며 아홉 번 145%씩 베어낸다.']]}
];
const zones=[
 {name:'한계선 늪지',land:'경계숲',map:'marsh',boss:'늪의 산군',title:'사슴의 탈을 쓴 것',elite:'이끼뿔 도살자',foes:['진흙귀','뼈사냥개','물무당'],hue:'#8ad4cd',story:'하인샤 대사원의 심장 북이 사라졌다. 비가 내리자 숲에서 북소리가 들렸다.',end:'짐승의 갈비뼈에서 군패가 떨어졌다. 버려진 초소의 이름이 새겨져 있다.',rage:'늪의 뿌리',warnings:['발굽 찍기','뿌리 감옥','범람']},
 {name:'버려진 전초기지',land:'잿빛 성채',map:'fort',boss:'잿빛 도독',title:'죽어서도 문을 지키는 자',elite:'목 없는 기수',foes:['망자 창수','철갑 범','화살귀'],hue:'#ffaf65',story:'초소를 지키던 병사들은 여전히 줄을 맞춰 서 있다. 그들의 가슴은 모두 비었다.',end:'도독이 놓친 검집 안에 길이 그려져 있다. 그 끝은 키보렌의 심장탑이다.',rage:'불탄 군기',warnings:['낙성 참격','기병 돌격','불화살 비']},
 {name:'키보렌 심부',land:'심장탑',map:'heart',boss:'탑의 어미',title:'천 개의 심장을 품은 자',elite:'네 팔의 파수꾼',foes:['비늘 검수','붉은 거미','탈 쓴 사제'],hue:'#ff7973',story:'탑이 뛸 때마다 숲에 붉은 비가 내린다. 천 명의 박동이 한 번씩 어긋난다.',end:'북가죽이 찢어지자 갇혔던 박동들이 빗방울이 되어 돌아갔다. 마지막 한 방울은 아직 떨어지지 않았다.',rage:'심장 폭우',warnings:['심장 파열','핏빛 고리','독니 세례']}
];
const slots=['무기','방어구','반지','목걸이'], grades=['일반','마법','희귀','전설'], colors=['#f1ebe1','#83beff','#ffe07b','#ff923f'];
const attrs={atk:'공격력',hp:'최대 생명력',crit:'치명타 확률',haste:'공격 속도',leech:'흡혈',cdr:'재사용 단축',bleed:'출혈 피해',burn:'화상 피해',poison:'독 피해',smash:'분쇄 피해',armor:'피해 감소',amp:'기술 피해',speed:'이동 속도',frost:'냉기 피해',beast:'소환 피해',curse:'저주 피해',elite:'강적 피해',thunder:'번개 피해',astral:'성광 피해'};
const talents=[
 ['칼날 벼리기','공격력 +6',{atk:6},0],['뿌리내린 몸','최대 생명력 +55, 피해 감소 +3%',{hp:55,armor:3},5],
 ['심안','치명타 확률 +9%',{crit:9},3],['바람의 걸음','공격 속도 +12%, 이동 속도 +6%',{haste:12,speed:6},1],
 ['피의 맹세','흡혈 +3%, 최대 생명력 +15',{leech:3,hp:15},13],['그믐 시계','재사용 시간 단축 +8%',{cdr:8},14],
 ['타고난 힘','종족 고유 피해 +50%',{},10],['금단의 서','기술 피해 +15%',{amp:15},11]
];
const stat=(k,v)=>v+(['atk','hp'].includes(k)?'':'%');
const settingsKey='border.rain.options.1',legacyKey=i=>'border.rain.hero.1.'+i,slotKey=i=>expedition?legacyKey(i):'border.rain.survival.3.'+i;
let expedition=false,R=null;
function slotData(i){return read(slotKey(i))||(!expedition?read(legacyKey(i)):null)}
let savedOK=true;
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{savedOK=false;return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{savedOK=false}}
const opts=Object.assign({music:38,sound:56,shake:true,alt:false,low:false,tips:true,relax:false,floating:true,quickStick:false,oneHand:false},read(settingsKey)||{});
let mode='title',modal='',choice=0,G=null,S=null,P=null,H=null,Z=null,A=null;
function newRun(id){
 return {id,lv:1,xp:0,zone:0,step:0,cycle:0,bag:[],gear:[null,null,null,null],ore:19,perks:[],pending:0,
  kills:0,elites:0,bosses:0,legends:0,deaths:0,opened:[],seconds:0,best:0,wins:0,serial:0,done:false,hp:heroes[id].hp,potions:3+metaSeedPotions()};
}
function save(){if(S&&P){S.fires=G.lights.slice(1).map(l=>({t:l.t,rank:l.rank}));S.hp=Math.max(1,Math.round(P.hp));S.ground=G.drops;if(R)checkpoint();scanBook4();write(slotKey(S.id),S);if(typeof metaSyncOnSave==='function')metaSyncOnSave()}}
function difficulty(s){return tier(s.cycle)}
function need(){return 96+S.lv*45}
function values(){
 const a={};for(const k in attrs)a[k]=0;
 Object.assign(a,{hp:H.hp+16*(S.lv-1),atk:H.atk+2*(S.lv-1),crit:8,armor:S.id===1?10:0});
 function add(o){for(const k in o)a[k]+=o[k]}
 for(const t of S.perks)t===6?a[H.element]+=50:add(talents[t][2]);
 for(const it of S.gear)if(it)add(it.stats);
 if(R)trialStats(a);stats4(a);
 if(typeof synRuleStats==='function')synRuleStats(a);   // v4.6.0 규칙 파괴 · 배수진의 심장
 if(typeof metaApply==='function')metaApply(a);   // 영구 제단: 생명력 · 공격력 · 속도 · 치명타
 a.cdr=Math.min(55,a.cdr);a.armor=Math.min(55,a.armor);a.leech=Math.min(18,a.leech);a.haste=Math.min(95,a.haste);a.crit=Math.min(85,a.crit);
 return a;
}
function recalc(){if(G)G.kits=weaves.map((_,i)=>countSet(i));let before=A.hp;A=values();P.hp=clamp(P.hp+Math.max(0,A.hp-before),1,A.hp)}
function rollStats(i){
 const mult=1+i.grade*.4+(i.lv-1)*.16,stats={},base=['atk','hp','crit','haste'][i.slot];
 stats[base]=Math.round(([5,34,4,6][i.slot])*mult*(1+i.up*.16));
 const ranges={atk:[2,5],hp:[10,27],haste:[3,7],leech:[1,2],crit:[2,5],cdr:[2,5],armor:[1,3],amp:[4,9],speed:[3,6],bleed:[12,31],poison:[12,31],burn:[12,31],smash:[12,31],frost:[10,28],beast:[10,28],curse:[10,28],elite:[6,16],thunder:[10,28],astral:[10,28]};
 const pool=Object.keys(ranges).filter(k=>k!==base && (!['bleed','burn','poison','smash'].includes(k)||k===H.element));
 for(let j=0;j<i.grade;j++){
  const k=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
  stats[k]=Math.max(1,Math.round(rand(...ranges[k])*(.78+.25*mult)));
 }
 return stats;
}
function item(minGrade=0,slot=Math.floor(rand(0,4)),forceGrade=null){
 const v=Math.random()+Math.min(.09,S.cycle*.025)+(typeof metaLuck==='function'?metaLuck():0),grade=forceGrade??Math.max(minGrade,v>.973?3:v>.82?2:v>.49?1:0);
 const relic=grade===3?slot+4*Math.floor(Math.random()*(relics.length/4)):-1;
 const base=[H.weapon,'찰갑','가락지','목걸이'][slot];
 const name=grade===3?(relics[relic][0]||H.epic):pick([['떠돌이의','정찰병의','수호의'],['서리 맺힌','비에 젖은','청동의'],['달을 삼킨','망각의','불멸의']][grade])+' '+base;
 const i={uid:++S.serial,name,slot,grade,relic,lv:1+S.zone*2+S.cycle*12+Math.floor(Math.random()*2),up:0,icon:slot?slot*4+grade:S.id};
 i.stats=rollStats(i);return series4(i);
}
const legendary=['기술 적중 시 18% 확률로 120% 추가 피해','회피할 때 최대 생명력의 5% 회복','치명타 적중 시 기술 대기 0.18초 단축','물약 사용 시 모든 기술 대기 4초 단축'];
function equipImage(i){
 if(relicId(i)>=16&&relicId(i)<32)return ['vault',relicId(i)-16];
 return i.grade===3?['legendary',i.slot*4+Math.floor(relicId(i)/4)]:['items',i.icon]}
function hasLeg(k){return wornPower(k)}
function dismantleValue(i){return [2,4,9,22][i.grade]+i.up*2}
function upgradeCost(i){return (i.up+1)*(3+i.grade)}
function reforgeCost(i){return 3+i.grade*2+(i.keep?4:0)}
function fmtS(s){return s.toFixed(1).replace(/\.0$/,'')+'초'}

