'use strict';
/* 《한계선 · 심장이 내리는 밤》 v4.2.3 — 던전 지도 · 스토리 · 퀘스트 · 4인 서사와 개별 엔딩
   + 교차 조우 18장면(6쌍 × 3막) · 인연 영구 성장 · 4인 진 엔딩 「새벽의 합창」 · 본편 직후 시점
   + 수묵 컷씬 7종(assets/cutscenes/*.webp) — 교차 조우 헤더 · 진 엔딩 배너 · 인연 카드 미리보기
   모든 기록은 전용 키(hangyeseon_story_v1)에만 남긴다.
   캐릭터 저장(border.rain.survival.3.*)과 성소(hangyeseon_meta_v1)는 읽기만 하고 형식을 바꾸지 않는다. */
const STORY_KEY='hangyeseon_story_v1', STORY_VER=1;

// ── 《눈물을 마시는 새》 고증 4인 — 이름 · 칭호 · 사연 ───────────────────
// world.js는 건드리지 않고, 표시에 쓰는 heroes[]의 이름·직업·소개만 이 층에서 덮어쓴다.
const STORY_CAST=[
 {race:0,species:'인간',name:'서연',job:'방랑 검사',title:'나를 찾는 자',
  wish:'동생의 웃음을 되찾으러 간다',
  lore:'“나를 찾는 자”　하인샤의 북이 멎던 밤, 동생의 목소리가 끊겼다. 케이건 드라카 같은 영웅이 지나간 뒤에도 비는 그치지 않았으니, 북을 되찾아 그 애의 웃음소리를 다시 들으러 간다.'},
 {race:1,species:'레콘',name:'우륵',job:'잿빛 초소의 철수',title:'숙원: 젖은 길의 끝',
  wish:'물이 무서워도 젖은 길을 건넌다',
  lore:'“숙원: 젖은 길의 끝”　별철의 산이 무너진 뒤 “내가 딛는 곳마다 길이 되게 하마” 맹세했다. 티나한이 지나간 길을 기리듯, 물을 무서워하면서도 비 내리는 늪과 회랑을 건넌다.'},
 {race:2,species:'도깨비',name:'들불',job:'즈믄불의 익살꾼',title:'피 냄새는 질색',
  wish:'죽이는 대신 뜨뜻한 불로 겁만 준다',
  lore:'“피 냄새는 질색”　피도 살생도 싫어하지만, 어르신들(도깨비불)과 하인샤의 등불이 꺼지는 꼴은 못 본다. 비형 스라블의 꾀를 흉내 내어, 죽이는 대신 뜨뜻한 불로 겁만 줘서 쫓아낸다.'},
 {race:3,species:'나가',name:'사야',job:'빈 가슴의 추격자',title:'니름을 쫓는 자',
  wish:'낯선 박동의 주인을 찾는다',
  lore:'“니름을 쫓는 자”　심장을 적출해 빈 가슴으로 살지만, 비 오는 밤마다 낯선 박동이 니름처럼 울려 주인을 찾으러 한계선을 넘었다. 륜 페이가 남긴 이름 없는 길처럼, 그 박동도 아직 이름을 기다린다.'}
];
(function storyApplyCast(){
 if(typeof heroes==='undefined')return;
 for(const c of STORY_CAST){
  const h=heroes[c.race];if(!h)continue;
  h.species=c.species;h.name=c.name;h.job=c.species+' · '+c.job;h.title=c.title;h.wish=c.wish;h.lore=c.lore;
 }
})();

// ── 선민의 서 (프롤로그: 4인마다 세 박자) ─────────────────────────────┄
const STORY_PROLOGUE=[
 {title:'멈춘 목소리',beats:[
  ['하인샤의 심장 북이 멎던 밤, 동생의 목소리가 끊겼다.','동생은 살아 숨 쉬지만, 그날 뒤로 한마디도 내지 못한다.'],
  ['“나는 서연. 두려운 건 알지만, 그래도 걷는다.”','인간은 무서운 줄 알면서도 앞으로 나가는 자들이다.'],
  ['“북을 되찾으면, 그 애의 웃음소리도 다시 돌아올까.”','한 자루 환도를 쥐고, 한계선 너머로 발을 들인다.']
 ]},
 {title:'내가 길이 되마',beats:[
  ['별철의 산이 무너진 뒤, 살아남은 레콘은 맹세 하나를 안고 산다.','“내가 딛는 곳마다 길이 되게 하마.”'],
  ['“나는 우륵. 물이 무서워도, 비를 맞으며 걸어야 한다.”','무릎까지 차오르는 늪과 잠긴 회랑이 앞을 막는다.'],
  ['“동무들이 못 간 젖은 길의 끝까지, 내가 닿겠다.”','젖은 망치를 어깨에 얹고, 한 발씩 길을 밟는다.']
 ]},
 {title:'피 냄새는 질색인데',beats:[
  ['도깨비는 피도 살생도 딱 질색이다.','다만, 하인샤의 등불이 하나씩 꺼지는 꼴은 그냥 못 지나친다.'],
  ['“아이고, 피 냄새는 딱 질색인데. 그래도 어르신들 등불이 꺼지는 꼴은 못 보지.”','어르신들(도깨비불)이 식어 가자, 들불은 참지 못했다.'],
  ['“나는 들불. 죽이는 건 말고, 뜨뜻한 불로 밤을 데워 볼까?”','작은 불씨 하나로, 이 밤을 다시 데워 보자.']
 ]},
 {title:'빈 가슴의 박동',beats:[
  ['성인식에서 심장을 적출한 나가, 사야의 가슴은 비어 있다.','그런데 비 오는 밤마다, 그 빈 자리에서 낯선 박동이 울린다.'],
  ['“나는 사야. 심장은 비었는데, 왜 이 소리는 나를 따라오는가.”','그 박동은 니름처럼, 한계선 너머의 제단을 가리킨다.'],
  ['“그 주인이 누구인지, 직접 확인하러 가겠다.”','비늘 쌍도를 고쳐 쥐고, 안개 속으로 몸을 던진다.']
 ]}
];

// ── 구역 첫 진입 한 줄기 ─────────────────────────────────────────────────
const STORY_ENTRY=[
 ['하인샤의 북이 사라진 날, 비가 내리기 시작했다.','안개 속에서 발굽 소리가 들린다 — 늪의 산군.'],
 ['초소를 지키던 병사들은 아직도 줄을 맞춰 서 있다.','잿빛 도독이 닳은 검을 끌며 문 앞에 섰다.'],
 ['탑이 뛴다. 천 개의 박동이 한 번씩 어긋난다.','가장 높은 곳에서, 탑의 어미가 아이를 부른다.'],
 ['물에 잠긴 향로 밑에서 젖은 발원문이 손등에 감겼다.','“내 아이의 심장이 그치는 날, 이 땅의 아침도 멈추게 하소서.”'],
 ['종은 깨진 지 오래다. 그런데도 아직 누군가 그것을 멘다.','백 년째 울리는 장송곡이 핏빛 황무지를 적신다.'],
 ['왕은 무릎에 빈 강보를 안고 있었다. 이 밤은 악마의 저주가 아니라, 한 부모의 너무 큰 슬픔이었다.','“한 번만 더 뛰면 된단다.” 천 개의 심장이 그 말에 맞춰 뛴다.']
];

// ── 수문장 대사 (등장 · 2단계 · 격파) ────────────────────────────────────
const STORY_BOSS=[
 {enter:'“북소리가 들렸느냐. 네 심장이 바로 그 북이다.”',rage:'사슴의 탈이 찢어지고, 늪의 뿌리가 발목을 옥죈다.',win:'산군이 무너지자, 늪의 물이 잠시 맑아졌다.'},
 {enter:'“이 문은 동무들이 지킨다. 나는 그 줄의 끝일 뿐.”',rage:'불탄 군기가 찢어지며, 잿빛 갑주가 달아오른다.',win:'도독이 쓰러진 자리에, 길이 그려진 검집이 남았다.'},
 {enter:'“천 명의 심장이 내 안에서 뛴다. 네 것은 몇 번째일까.”',rage:'탑의 맥박이 폭주한다. 붉은 비가 거세진다.',win:'갇혔던 박동들이 빗방울이 되어 돌아가기 시작했다.'},
 {enter:'“기도는 젖지 않는다. 그러니 아직 문을 닫을 수 없다.”',rage:'회랑의 물이 역류하며, 사천왕의 눈이 번쩍인다.',win:'젖은 발원문의 마지막 문장이 손등에 떠올랐다.'},
 {enter:'“종이 울려야 그 아이가 잠든다. 비켜라.”',rage:'끊어진 사슬이 다시 감기며, 종소리가 십자로 퍼진다.',win:'마지막 사슬이 끊겼다. 종 안쪽에서 검은 해가 떠올랐다.'},
 {enter:'“한 번만 더 뛰면 된단다. 그러니 오늘은 해가 지지 않는다.”',rage:'일식 — 별자리가 무너지며 제단이 어둠에 잠긴다.',win:'왕이 빈 강보를 내려놓았다. 슬픔이 잦아들자, 새벽빛이 한계선을 넘었다.'}
];

const STORY_ENDING={
 kicker:'여섯 구역 · 끝',
 title:'새벽이 한계선을 넘다',
 beats:[
  '해를 가린 왕이 빈 강보를 내려놓았다. 천 개의 박동이 제 주인을 찾아 흩어졌다.',
  '하인샤의 심장 북이 다시 울렸다. 이번에는 아무도 치지 않았는데도, 소리는 멈추지 않았다.',
  '새벽빛이 한계선을 넘었을 때 — 처마에서 마지막 빗방울이 떨어졌다.'
 ],
 foot:'여섯 구역의 밤이 끝났다. 악몽과 무한 심연은 여전히 새벽 너머에서 기다린다.'
};

// ── 4인 개별 엔딩 (여섯 구역 완주 · 성우 ending_{race}.mp3) ────────────────
const STORY_ENDINGS=[
 {race:0,kicker:'서연 · 나를 찾는 자　—　끝',title:'돌아온 웃음소리',
  beats:[
   '서연은 동생의 목소리가 돌아오지 않을 수도 있음을 받아들이며, 조용히 북을 울렸다.',
   '북소리가 한계선 너머로 퍼지자, 멎었던 빗방울이 하나씩 제자리를 찾았다.',
   '처마 끝 빗소리 사이로, 아주 작게 웃음소리가 스쳤다.'
  ],
  foot:'동생은 아직 말이 없다. 그러나 이제 서연은 그 침묵을 두려워하지 않는다.'},
 {race:1,kicker:'우륵 · 숙원: 젖은 길의 끝　—　끝',title:'내려놓은 망치',
  beats:[
   '침수된 회랑을 건넌 우륵은, 더 이상 비를 피하지 않았다.',
   '무릎까지 차오르던 늪은 어느새 발목 아래였고, 젖은 망치는 길을 가리키고 있었다.',
   '이제 길은 열렸다. 숙원을 마친 레콘이, 처음으로 망치를 내려놓았다.'
  ],
  foot:'레콘은 더 이상 길을 찾지 않는다. 그가 딛는 곳이 곧 길이다.'},
 {race:2,kicker:'들불 · 피 냄새는 질색　—　끝',title:'피 한 방울 없이',
  beats:[
   '들불은 제단의 마지막 불씨를 어르신의 등에 옮겨 붙였다.',
   '피 한 방울 묻히지 않은 채, 한계선 전체에 따뜻한 연기가 피어올랐다.',
   '꺼져 가던 등불들이 하나둘 도로 켜지고, 어둠은 제 발로 물러났다.'
  ],
  foot:'아무도 다치지 않은 밤. 도깨비는 그렇게 장난 한 번으로 새벽을 데웠다.'},
 {race:3,kicker:'사야 · 니름을 쫓는 자　—　끝',title:'빈 가슴의 온기',
  beats:[
   '사야는 빈 가슴을 울리던 박동이 강보 속 아이의 마지막 니름이었음을 깨달았다.',
   '제단 위에서, 멎지 않던 심장 소리가 서서히 잦아들었다.',
   '추위를 견디며, 처음으로 가슴에 손을 얹고 조용히 눈을 감았다.'
  ],
  foot:'빈 가슴에도 박동은 남는다. 이제 사야는 그 소리를 뒤쫓지 않는다.'}
];

// ── 교차 조우 18장면 (6쌍 × 3막) · 인연 영구 성장 · 4인 진 엔딩 ──────────
const STORY_ANCHOR='케이건 드라카·티나한·비형 스라블·륜 페이가 한계선을 넘어 아라짓의 판을 뒤흔들고 간 몇 년 뒤. 그들이 남긴 전설 옆으로, 이번엔 이름 없는 넷이 각자의 숙원을 안고 조용히 경계선을 넘는다.';
const STORY_BOND_ACTS=['초면 · 경계','동행 · 흔들림','진심 · 등 뒤를 맡김'];
// v4.2.3 — 수묵 컷씬 7종(6쌍 + 진 엔딩). 그림은 assets/cutscenes/에만 두고 story.js가 주소만 건다.
const STORY_CUT_VER='4.2.3';
function storyCutUrl(id){return 'assets/cutscenes/'+id+'.webp?v='+STORY_CUT_VER}
function storyCutArt(id,label,cls){return '<div class="'+(cls||'cxCutArt')+'"><img src="'+storyCutUrl(id)+'" alt="'+label+' 수묵 컷씬" width="1280" height="720" decoding="async"></div>'}
const STORY_PAIRS=[
 {id:'0-1',a:0,b:1,name:'서연 × 우륵',bonus:{kind:'hp',label:'최대 생명력',per:4,unit:'%'}},
 {id:'0-2',a:0,b:2,name:'서연 × 들불',bonus:{kind:'xp',label:'경험치 획득',per:5,unit:'%'}},
 {id:'0-3',a:0,b:3,name:'서연 × 사야',bonus:{kind:'crit',label:'치명타 확률',per:1.5,unit:'%p'}},
 {id:'1-2',a:1,b:2,name:'우륵 × 들불',bonus:{kind:'atk',label:'공격력',per:4,unit:'%'}},
 {id:'1-3',a:1,b:3,name:'우륵 × 사야',bonus:{kind:'speed',label:'이동·공격 속도',per:2,unit:'%'}},
 {id:'2-3',a:2,b:3,name:'들불 × 사야',bonus:{kind:'magnet',label:'구슬 반경',per:8,unit:'px'}}
];
const STORY_BONDS={
 '0-1':[
  {zone:0,title:'발이 젖는 자리',beats:[
   '늪은 저녁마다 물길을 바꾼다. 우륵은 무릎 높이의 웅덩이 앞에서 망치를 짚은 채, 한참을 서 있었다.',
   '“레콘은 물을 무서워하지 않는다고 들었다.” “무서운 게 아니다.” 그가 말을 고르다 이내 뱉었다. “……무서운 게 맞다. 딛는 곳마다 길이 무너지는 걸, 눈으로 먼저 보는 자다.”',
   '서연은 얕은 물가에 돌을 하나 놓고, 자기 쪽으로 환도의 자루를 내밀었다. 우륵은 자루를 잡는 대신, 먼저 자기 발밑을 보았다.'
  ],choices:[
   {t:'“발은 내가 보여 줄게. 등 뒤는 젖어도 돼.”',ore:5,after:'우륵은 처음으로 고개를 끄덕였다. 그가 내디딘 물가에, 작은 길 하나가 생겼다.'},
   {t:'“눈으로 먼저 보는 자는, 두 번은 무너지지 않는다.”',ore:4,after:'우륵은 대답하지 않았다. 그러나 다음 걸음은 절반쯤 덜 떨렸다.'}
  ]},
  {zone:2,title:'깊어지는 물길',beats:[
   '심장탑 아래로 물이 고여 있었다. 발목을 넘어 종아리까지 차오르는 물 위로, 붉은 빗방울이 자꾸 떨어졌다.',
   '우륵의 망치가 물결에 반쯤 잠겼다. 서연은 그가 숨을 세는 소리를 옆에서 들으며, 한 번도 “괜찮냐”고 묻지 않았다.',
   '“묻지 않는 것이 가장 큰 인도다.” 우륵이 물속에서 말했다. “질문 한 마디에 물길이 하나씩 늘어나던 시절이 있었다. ……네가 있어 이번 길은 짧다.”'
  ],choices:[
   {t:'“그럼 나는 앞만 보겠다. 뒤는 네가 봐.”',ore:6,after:'망치를 쥔 손이 굳지 않았다. 두 사람은 말없이, 한 발씩 같은 자리를 밟았다.'},
   {t:'“물소리가 네 숨소리를 덮지 못하게만 해 둬.”',ore:5,after:'우륵이 낮게 웃었다. “그건 내가 할 수 있는 일이다.”'}
  ]},
  {zone:4,title:'마지막 도섭',beats:[
   '종루로 가는 길에 강이 하나 났다. 징검다리는 무너졌고, 강물은 붉게 젖어 있었다.',
   '우륵은 망치를 강바닥에 짚고 먼저 발을 담갔다. “내가 딛는 곳마다 길이 되게 하마”라는 맹세가, 이제는 남을 위한 말로 밟히고 있었다.',
   '“서연. 네가 잡는가, 내가 잡는가.” 서연은 대답 대신 환도의 자루를 등 뒤로 늘여, 그의 손이 닿을 자리에 두었다. 등 뒤를 맡기는 것은 말이 아니라 자리다.'
  ],choices:[
   {t:'“네가 잡아. 나는 뒤를 보지 않는다.”',ore:7,after:'우륵은 자루를 잡고 강을 건넜다. 서연은 끝까지 뒤를 돌아보지 않았다.'},
   {t:'“내가 잡지. 너는 발밑만 봐.”',ore:6,after:'강바닥에 망치가 닿는 소리가 하나씩, 길의 표정을 그렸다.'}
  ]}
 ],
 '0-2':[
  {zone:0,title:'피 냄새와 등불 냄새',beats:[
   '서연의 환도에 밴 피를, 들불은 코를 우거지며 세 번 물러섰다. “피 냄새는 질색이야, 아 진짜.” 그 말을 하면서도 꺼져 가는 도깨비불 앞으로 발을 옮겼다.',
   '“죽이는 대신 겁만 주면 안 돼?” 들불은 손끝에 불씨를 굴리며 읊조렸다. “나는 살생은 싫어. 근데 어르신들 등불이 꺼지는 건 더 싫거든.”',
   '서연은 자기 칼이 아직 피 냄새를 품고 있음을 알고, 칼자루를 고쳐 잡았다. “그럼 내가 피를 지면, 네가 불을 지켜.”'
  ],choices:[
   {t:'“나도 피는 싫다. 그런데 오늘은 뽑아야 한다.”',ore:5,after:'들불이 “그거 진짜야?”라며 반 걸음 가까이 왔다. 코는 여전히 찌푸리고 있었다.'},
   {t:'“칼등만 쓸게. 피는 최대한 내지 않는다.”',ore:4,after:'“그것도 거짓말이야. 그래도 진심이면 됐어.” 들불은 불씨를 하나 더 띄웠다.'}
  ]},
  {zone:2,title:'불을 나누는 법',beats:[
   '탑에는 등불을 지켜 줄 사람이 없었다. 들불은 서연의 자루 끝에 작은 도깨비불을 앉혔다. “어르신이 아니라 꼬마야. 데리고 다니면 길이 안 어두워.”',
   '“칼 들고 그 꼬마 태우는 거 아니지?” “켜 둬. 참이베기 불빛을 먹지 않게만 할 테니.” 서연은 칼을 옆으로 세웠다.',
   '들불은 처음으로 서연의 칼에 코를 찡그리지 않았다. 사람이 제 물건을 다루는 법을 보면, 그 안이 보이기 때문이다.'
  ],choices:[
   {t:'“꼬마가 네가 만든 불이면, 내가 지켜.”',ore:6,after:'들불이 손끝의 불씨를 꼬마 쪽으로 살짝 토닥였다. “잘 부탁해, 이 무서운 검사 양반한테.”'},
   {t:'“어두울 때만 켜. 내 칼이 길을 잃지 않게.”',ore:5,after:'“알았어 알았어. 대신 네 칼이 누굴 벨 때는 꼬마가 눈을 감을게.”'}
  ]},
  {zone:4,title:'한 방울도 묻히지 않는',beats:[
   '종루 앞에서 서연의 어깨가 찢겼다. 짙은 피 냄새가 퍼지자, 들불의 얼굴이 처음으로 웃지 않았다.',
   '들불은 참지 못하고 환도 옆에 엎드린 괴물을 향해 불을 뿜었다 — 태우는 불이 아니라, 검붉게 부글거리며 뒤로 물러나게 만드는 뜨뜻한 불이다. 피는 한 방울도 더 나지 않았다.',
   '“피를 흘리면 내가 못 참아.” 들불이 울먹이는 소리로 말했다. “그러니까…… 이제 너는 내 앞에서 다치지 마.”'
  ],choices:[
   {t:'“약속할게. 다치지 않겠다고. ……최대한.”',ore:7,after:'“최대한이 뭐야! 안 돼, 진짜로 다치지 마!” 들불이 불씨를 서연의 어깨 곁에 살짝 띄워 감쌌다.'},
   {t:'“내 피로 네가 다치면 그게 더 나빠. 그러니 둘 다 안 다치자.”',ore:6,after:'들불은 잠깐 멈춰 서서, 크게 고개를 끄덕였다.'}
  ]}
 ],
 '0-3':[
  {zone:1,title:'빈 가슴의 젖은 발자국',beats:[
   '초소의 망자 병사들 사이에, 비늘 쌍도를 든 나가가 흙먼지를 털고 있었다. 사야의 가슴은 옷깃 아래에서도 지나치게 고요했다.',
   '“박동이 없는 자가, 왜 이 비를 듣나.” 서연이 물었다. “들리지 않는다. 그런데 비가 올 때마다, 없는 곳이 뛴다.” 사야는 제 가슴을 짚지도 않고 답했다.',
   '초소 바닥에는 씻기지 않는 피 냄새가 밴 그릇이 굴러다녔다. 사야는 아무 표정 없이 그것을 밟아 부수고, 서연 쪽으로 고개를 돌렸다.'
  ],choices:[
   {t:'“없는 곳이 뛴다면, 그건 없는 게 아니지.”',ore:5,after:'사야가 처음으로 서연의 얼굴을 오래 보았다. “그 말은, 아직 누구도 나에게 해 준 적이 없다.”'},
   {t:'“나는 멎은 소리를 쫓는다. 너는 없는 소리를 쫓지. 닮은 데가 있네.”',ore:4,after:'“나가는 빈 것을 쫓지 않는다. 다만 ……따라가질 뿐이다.”'}
  ]},
  {zone:3,title:'물소리에 섞인 박동',beats:[
   '회랑의 물은 정강이까지 차올랐다. 사야의 빈 가슴이 웅덩이의 파문을 따라 한 번, 또 한 번 울렸다.',
   '“너는 저 소리를 쫓는다.” 서연이 말했다. “쫓는 게 아니다. ……어디서 나는지 모를 뿐.” 사야는 빈 가슴으로도 길을 잃지 않는 법을 오래 익힌 얼굴이었다.',
   '서연은 자기 북을 떠올렸다. 멎은 소리와 없는 소리는 다르지만, 둘 다 누군가의 이름을 부르고 있다는 점에서는 같았다.'
  ],choices:[
   {t:'“그 소리가 너를 여기까지 데려왔으면, 끝까지 가 보는 수밖에.”',ore:6,after:'“너도 북을 찾으러 왔다지.” “찾으러 왔지. 그 애의 웃음소리를.”'},
   {t:'“어디서 나는지, 같이 들어 보자. 내 귀는 아직 멀쩡하니까.”',ore:5,after:'사야는 물속에서 걸음을 반 박자 늦췄다. 그것이 그녀의 방식의 ‘고맙다’였다.'}
  ]},
  {zone:5,title:'심장이 없는 자의 온기',beats:[
   '제단 앞에서 사야는 처음으로 가슴을 움켜쥐다 멈췄다. 그곳에 없던 것이, 아주 잠깐 있었다.',
   '“나는 끝내 박동을 돌려받지 못할 거다.” 사야가 말했다. “그런데 네 북은 되찾으러 왔지.” 서연은 대답 대신 고개를 끄덕였다.',
   '사야는 갈라진 손바닥으로 서연의 피 묻은 손등을 눌렀다. 차가운 손이었지만, 그 냉기가 서연의 상처를 아프지 않게 감쌌다.'
  ],choices:[
   {t:'“박동이 돌아오지 않아도, 네가 여기 있었다는 건 남아.”',ore:7,after:'사야는 제 손을 내려다보았다. 빈 가슴의 주인이 누구인지, 이제는 묻지 않기로 했다.'},
   {t:'“네 손이 차가워서 좋다. 오늘은 그게 나를 식혀 줬어.”',ore:6,after:'“……차가운 손을 좋다고 하는 자는 처음이다.” 사야의 목소리가 아주 조금 낮게 풀렸다.'}
  ]}
 ],
 '1-2':[
  {zone:0,title:'불 없는 물가에서',beats:[
   '우륵은 늪 앞에서 굳어 있었다. 발목 높이의 물인데도 별철 망치는 땅에 박힌 채 뽑히지 않았다.',
   '“이 커다란 레콘 양반이, 물 한 짝에 다리를 못 파묻었네.” 들불은 꺼진 부싯돌을 두드려 작은 도깨비불을 띄웠다. “이리 와. 물은 못 태워도, 물가의 겁은 태울 수 있거든.”',
   '도깨비불이 수면 가까이 닿자 웅덩이 위로 얇은 김이 피어올랐다. 우륵은 그 김이 걷힐 때까지 숨을 고르고, 마침내 한 발을 내디뎠다.',
   '“에이, 그래도 물은 질색인 거 보니 우리랑 비슷한 구석이 있구만.” 들불은 낄낄대며 그 발자국 뒤를 따랐다.'
  ],choices:[
   {t:'“웃지 마라. ……그런데 그 불은 고맙다.”',ore:5,after:'들불이 더 크게 웃었다. “우리 레콘 양반은 화내는 것도 느리구나!”'},
   {t:'“그 불로 물을 데울 수 있겠나. 그러면 내가 먼저 건너겠다.”',ore:6,after:'들불이 눈을 동그랗게 떴다. “그거 장난이 아니었네. ……진짜였으면 좋겠다.”'}
  ]},
  {zone:2,title:'둘이서 나눈 숨',beats:[
   '탑 아래 물길에서 우륵의 숨이 얕아졌다. 들불은 물 위에 손을 뻗어 작은 불을 띄웠다 — 물을 태우지 않는 불이었다.',
   '“네가 디디는 곳마다 길이 된다며. 그럼 그 길 위에 내가 불을 놓을게.” “물 위에는 불이 오래 못 산다.” “그래도 네가 건너는 동안은 살아 있게 해 줄게.”',
   '우륵은 처음으로 남의 불을 등에 지고 물을 건넜다. 레콘은 겁을 남에게 빌리는 법을 몰랐지만, 오늘 하나 배웠다.'
  ],choices:[
   {t:'“등에 진 불이 뜨겁지 않다. ……네가 잘 데워 준 모양이다.”',ore:6,after:'“당연하지! 도깨비가 데운 불이 얼마나 따뜻한데.” 들불이 어깨를 으쓱였다.'},
   {t:'“네가 먼저 건너라. 그 불이 꺼지지 않는지 내가 뒤에서 보겠다.”',ore:5,after:'“믿어도 돼. 내 불은 내가 안 끄면 안 꺼져.”'}
  ]},
  {zone:4,title:'등 뒤의 불',beats:[
   '종루의 계단은 불길과 검은 재로 미끄럽다. 우륵은 앞을 열고, 들불은 뒤에 남았다.',
   '“레콘 양반. 나는 뒤에 있을게.” “도깨비는 겁이 없나?” “겁은 많아. 근데 등 뒤에 큰 놈이 있으면 좀 덜 무섭거든.”',
   '무너지는 사슬을 우륵의 망치가 받아 냈다. 그 등 뒤에서 들불이 피운 불이, 떨어진 재를 뜨겁게 물리쳤다. 둘 사이의 등 뒤에는, 이제 아무도 들지 못했다.'
  ],choices:[
   {t:'“뒤는 맡기마. 도깨비의 불은 레콘의 맹세보다 뜨겁더군.”',ore:7,after:'“허! 칭찬이구만. 근데 그 말, 맘에 든다.”'},
   {t:'“내 앞을 봐라, 들불. 네 뒤는 내 망치가 지킨다.”',ore:6,after:'“큰 놈 뒤에 큰 놈, 이거 든든한데?” 들불이 웃으며 불씨를 더 높이 띄웠다.'}
  ]}
 ],
 '1-3':[
  {zone:1,title:'젖지 않은 자와 뛰지 않는 자',beats:[
   '초소의 마른 땅에서 둘은 마주 섰다. 우륵은 습기를 피하듯 걸었고, 사야는 소리 없이 그 걸음을 따랐다.',
   '“너는 발소리가 없다.” “너는 발소리가 크다.” “레콘은 무거워서 그렇다.” “나가는 비어서 그렇다.” 두 사람 사이의 침묵이, 묘하게 닮은 숨이었다.',
   '사야가 먼저 말했다. “너의 망치는 땅에 길을 남긴다. 내 칼은 길을 지운다. 그런 자가 왜 나를 쫓았나.” “네가 서 있던 자리가, 마른 땅이었기 때문이다.”'
  ],choices:[
   {t:'“마른 땅을 고르는 건, 물이 무서워서다.”',ore:5,after:'“정직하군.” 사야는 그 말을 흉내 내듯 아주 작게 되뇌었다.'},
   {t:'“길을 지우는 자 옆이라면, 내가 디딜 곳이 남아 있다.”',ore:4,after:'사야는 잠깐 고개를 기울였다. “그 말은, 처음 듣는다.”'}
  ]},
  {zone:3,title:'물을 사이에 두고',beats:[
   '회랑의 물이 둘 사이를 갈랐다. 우륵은 얕은 턱에 멈춰 서고, 사야는 물속을 아무렇지 않게 걸었다.',
   '“물이 무섭나.” “무섭다.” “정직하군.” “비어 있는 놈이 비어 있지 않은 척하는 것보다 낫다.”',
   '사야는 물가에 손을 담가 차가운 물을 한 줌 떠서, 우륵의 발등에 부었다. “차가운 것과 무서운 것은 다르다.” 우륵은 그 물이 생각보다 견딜 만하다는 것을 처음 알았다.'
  ],choices:[
   {t:'“차가운 건 견딘다. ……무서운 건 아직.”',ore:6,after:'“견디는 것과 무서워하는 것은 함께 갈 수 있다. 나가 그렇듯.”'},
   {t:'“네가 부어 준 물이면, 한 발은 더 딛겠다.”',ore:5,after:'사야는 아무 대답 없이 물가에 손을 한 번 더 담갔다.'}
  ]},
  {zone:5,title:'뛰지 않는 가슴 옆에서',beats:[
   '제단의 박동이 사야의 빈 가슴을 흔들었다. 우륵은 망치를 짚고 곁에 서서, 그 떨림이 잦아들 때까지 자리를 지켰다.',
   '“너는 왜 곁에 있나.” “네가 넘어지면 메고 가야지.” “나는 가볍다.” “가벼우면 더 멀리 던져야 해서 손이 간다.”',
   '사야는 처음으로 아주 작게 웃었는지도 모른다. 소리 없는 얼굴이라도, 우륵은 그 곁에서 길이 하나 늘어난 것을 느꼈다.'
  ],choices:[
   {t:'“메고 갈 테니, 넘어질 생각은 하지 마라.”',ore:7,after:'“알겠다. ……무거운 짐이 되지 않겠다.”'},
   {t:'“네 박동이 잦아들 때까지는, 내가 여기 있겠다.”',ore:6,after:'사야는 빈 가슴에 손을 얹은 채, 우륵의 망치가 땅에 닿은 자리를 내려다보았다.'}
  ]}
 ],
 '2-3':[
  {zone:1,title:'피 냄새와 빈 가슴',beats:[
   '들불은 피 냄새가 진동하는 초소에서 코를 틀어막고 서 있었다. 곁에서 사야가 말없이 쌍도를 뽑았다.',
   '“피 냄새는 질색이야. 너는 피 냄새 안 나?” “나는 피가 없으니 냄새도 없다.” “와…… 그거 되게 부럽다?” 들불은 진심으로 부러워하며 사야의 곁에 바짝 붙었다.',
   '사야는 그 시끄러운 도깨비를 떼어 놓으려다가, 꺼져 가는 등불 앞에 쪼그려 앉는 꼴을 보고 발을 멈췄다.'
  ],choices:[
   {t:'“네 가슴이 비어 있으면, 내 불을 좀 놓아도 되나?”',ore:5,after:'“놓지 마라.” “에이, 농담이야 농담! ……근데 왜 그렇게 딱 잘라 말해.”'},
   {t:'“피가 없으면 나를 다치게 할 일도 없겠네. 옆에 있어도 되겠다.”',ore:4,after:'사야는 잠깐 그 도깨비를 내려다보더니, 등불 쪽으로 반 걸음 옮겨 섰다.'}
  ]},
  {zone:3,title:'불이 없는 자리',beats:[
   '물에 잠긴 회랑에서는 불이 잘 붙지 않는다. 들불은 어쩔 줄 몰라 하며 젖은 향로를 거듭 들여다봤다.',
   '“네 가슴이 비어 있으면 불도 안 붙나?” “내 가슴에 붙이지 마.” “당연히 안 붙이지! 나는 도깨비야, 사람 살갗은 안 태운다니까.” 들불은 깜짝 놀라 두 손을 흔들었다.',
   '사야는 빈 가슴을 열어 작은 불씨를 품을 자리를 보여 주었다. “여기에 두면 꺼지지 않는다. 심장이 없으니, 뛰는 소리로 불을 흔들지 않는다.”'
  ],choices:[
   {t:'“그럼 거기 둘게. 대신 내가 꺼지지 않게 지켜 볼게.”',ore:6,after:'들불은 불씨를 조심조심 그 자리에 앉혔다. 도깨비가 불을 다루며 가장 조용했던 순간이었다.'},
   {t:'“빈자리에 불을 두는 건, 네가 허락한 거야?”',ore:5,after:'“허락했다.” “……고맙다, 사야.” 들불이 드물게 웃지 않고 말했다.'}
  ]},
  {zone:5,title:'빈자리를 데우는 불',beats:[
   '제단의 달빛이 사야의 가슴을 꿰뚫어 보았다. 빈자리에서 아주 작은 불씨가 살아 움직였다.',
   '“네가 둔 불이 아직 있네.” 들불은 덩달아 기뻐하다가, 그 불이 사야의 것인지 제 것인지 헷갈리기 시작했다. “이거…… 내 불인데, 왜 네가 따뜻해?”',
   '“이 불은 네 것이야.” 사야는 처음으로 가슴의 온기를 ‘빈 것이 아니다’라고 불러 보았다. 들불은 그 말에 코를 훌쩍거리며 불씨를 한 겹 더 감쌌다.'
  ],choices:[
   {t:'“내 불이 네 가슴에 있으니, 이제 우리 둘 다 빈 게 아니네.”',ore:7,after:'“빈 게 아니라고…….” 사야는 아주 천천히 고개를 끄덕였다.'},
   {t:'“그 불, 꺼질 것 같으면 불러. 내가 어디든 데우러 갈게.”',ore:6,after:'“부르겠다.” 사야는 처음으로 누군가를 부르는 법을 기억해 냈다.'}
  ]}
 ]
};
const STORY_TRUE_ENDING={
 kicker:'진 엔딩 · 네 사람의 새벽',title:'새벽의 합창',
 beats:[
  '서연은 멎었던 북을 가슴에 안고, 우륵은 젖은 망치를 땅에 내려놓고, 들불은 손끝의 불씨를 낮추고, 사야는 빈 가슴에 손을 얹었다. 서로 다른 길에서 온 넷이, 처음으로 같은 자리에 섰다.',
  '해를 가린 왕이 내려놓은 빈 강보 위로 안개가 걷히기 시작했다. 찢긴 종루와 잠긴 회랑과 탑의 켜켜이, 오래 잠겨 있던 아침이 스며들었다.',
  '서연의 북소리, 우륵이 디딘 길, 들불이 데운 등불, 사야가 쫓던 박동 — 넷이 각자 들고 온 것이, 이제 같은 새벽 위에 놓였다.',
  '아이의 첫 울음처럼 작은 종소리가 났다. 한계선 너머 아라짓까지, 그들이 넘어온 길마다 빗방울이 제자리를 찾았다.'
 ],
 foot:'케이건 드라카와 티나한과 비형 스라블과 륜 페이가 지나간 뒤에도 한계선은 여전히 누군가의 숙원을 기다린다. — 이번 새벽은, 넷이 함께 맞았다.'
};

// ── 구역 첫 돌파 보상 ────────────────────────────────────────────────────
const STORY_FIRST=[
 {ore:12},
 {ore:16,pouch:1},
 {ore:20,cinders:1},
 {ore:24,pouch:1},
 {ore:28,cinders:1},
 {ore:40,cinders:2,pouch:1}
];
const STORY_NUM=['一','二','三','四','五','六'];

// ── 주요 여정 (7단계) ────────────────────────────────────────────────────
const STORY_MAIN=[
 {id:'m0',name:'첫 불씨',desc:'한계선 늪지의 수문장 「늪의 산군」을 넘어뜨린다.',reward:{ore:14},
  goal:()=>({cur:storyZoneCleared(0)?1:0,max:1})},
 {id:'m1',name:'잿빛 초소',desc:'버려진 전초기지의 「잿빛 도독」을 넘어뜨린다.',reward:{ore:18},
  goal:()=>({cur:storyZoneCleared(1)?1:0,max:1})},
 {id:'m2',name:'겹친 맹세',desc:'룬 2종 해금 · 같은 세트 2부위 · 종족 특성 1점 중 하나를 이룬다.',reward:{ore:20},
  goal:()=>{const n=Math.max(Math.min(2,storyRuneCount()),Math.min(2,storySetBest()),storyBranchPoints()>0?2:0);return {cur:Math.min(2,n),max:2}}},
 {id:'m3',name:'심장탑의 박동',desc:'키보렌 심부의 「탑의 어미」를 넘어뜨린다.',reward:{ore:26,cinders:1},
  goal:()=>({cur:storyZoneCleared(2)?1:0,max:1})},
 {id:'m4',name:'잠긴 기도',desc:'침수된 하인샤 회랑의 「수몰된 사천왕」을 넘어뜨린다.',reward:{ore:30},
  goal:()=>({cur:storyZoneCleared(3)?1:0,max:1})},
 {id:'m5',name:'끊어진 사슬',desc:'핏빛 황무지의 「종을 메는 자」를 넘어뜨린다.',reward:{ore:36},
  goal:()=>({cur:storyZoneCleared(4)?1:0,max:1})},
 {id:'m6',name:'해를 가린 왕',desc:'끝없는 밤의 제단의 「해를 가린 왕」을 넘어뜨려 새벽을 부른다.',reward:{ore:50,cinders:2},
  goal:()=>({cur:storyZoneCleared(5)?1:0,max:1})}
];

// ── 반복 의뢰 (수령하면 처음부터 다시) ───────────────────────────────────
const STORY_BOUNTY=[
 {id:'kill',name:'백귀 사냥',desc:'적 150명 처치',target:150,reward:10},
 {id:'event',name:'돌발 해결사',desc:'돌발 이벤트 성공 2회',target:2,reward:14},
 {id:'goblin',name:'도깨비의 보물',desc:'황금 도깨비 · 보물 도깨비 처치 2회',target:2,reward:12},
 {id:'craft',name:'대장간의 맹세',desc:'재련 또는 전설 계승 2회',target:2,reward:12},
 {id:'deep',name:'무한의 등불',desc:'무한 심연에서 300초 버티기 (여러 도전 누적)',target:300,reward:16},
 {id:'zone',name:'구역 돌파',desc:'구역 수문장 격파 3회',target:3,reward:18}
];

// ── 상태 ─────────────────────────────────────────────────────────────────
function storyDefault(){
 return {v:STORY_VER,cleared:{},first:{},entry:{},boss:{},rage:{},prologue:{},ending:0,endingAt:0,
  main:0,cf:0,b:{kill:0,event:0,goblin:0,craft:0,deep:0,zone:0},bDone:{kill:0,event:0,goblin:0,craft:0,deep:0,zone:0},
  bonds:{},clearedHeroes:{},trueEnd:0};
}
let storyState=null, storyReachMax=0, storyTab=0, storySelHero=0, storyConfirm=null;
let storyPrologueRace=null, storyPrologueBeat=0, storyPrologueReplay=false, storyPendingPrologue=null;
let storyEndReplay=false, storyEndRace=0, storyRibbonQ=[], storyRibbonOn=false, storyRibbonT1=0, storyRibbonT2=0;
let storyLastHud=0, storyDeepCarry=0;
let storyBondCur=null, storyBondPending=0, storyTrueEndOpen=false, storyTrueEndQueue=false;

function storyLoad(){
 const d=storyDefault(), raw=read(STORY_KEY);
 if(raw&&typeof raw==='object'){
  for(const k of ['cleared','first','entry','boss','rage','prologue']){
   if(raw[k]&&typeof raw[k]==='object')for(const z in raw[k])if(raw[k][z])d[k][z]=1;
  }
  if(raw.ending)d.ending=1;d.endingAt=Math.max(0,Math.floor(Number(raw.endingAt)||0));
  d.main=clamp(Math.floor(Number(raw.main)||0),0,STORY_MAIN.length);
  d.cf=Math.max(0,Math.floor(Number(raw.cf)||0));
  for(const k in d.b){
   d.b[k]=Math.max(0,Math.floor(Number(raw.b&&raw.b[k])||0));
   d.bDone[k]=Math.max(0,Math.floor(Number(raw.bDone&&raw.bDone[k])||0));
  }
  // v4.2.2 — 인연 등급(0..3) · 4인 클리어 · 진 엔딩. 없는 예전 저장은 기본값으로 안전하게 채운다.
  if(raw.bonds&&typeof raw.bonds==='object'){
   for(const p of STORY_PAIRS){const v=clamp(Math.floor(Number(raw.bonds[p.id])||0),0,3);if(v)d.bonds[p.id]=v}
  }
  if(raw.clearedHeroes&&typeof raw.clearedHeroes==='object'){
   for(let i=0;i<4;i++)if(raw.clearedHeroes[i])d.clearedHeroes[i]=1;
  }
  if(raw.trueEnd)d.trueEnd=1;
 }
 storyState=d;
 storyRecomputeReach();
 storySave();
}
function storySave(){if(storyState)write(STORY_KEY,storyState)}

// 기존 v4.0 이하 저장(캐릭터 routeZone · 성소 도감)에서도 이미 닿은 구역은 열어 둔다.
function storyRecomputeReach(){
 let r=0;
 for(let i=0;i<4;i++){
  const s=read('border.rain.survival.3.'+i)||read('border.rain.hero.1.'+i);
  if(!s||typeof s!=='object')continue;
  let z=Number.isInteger(s.routeZone)?s.routeZone:(Number(s.zone)||0);
  if((s.cycle||0)>0)z=5;
  else if(s.done&&(Number(s.zone)||0)<5)z=Math.max(z,(Number(s.zone)||0)+1);
  if(s.trial&&s.trial.status==='won')z=Math.max(z,Math.min(5,(Number(s.trial.zone)||0)+1));
  r=Math.max(r,clamp(z,0,5));
 }
 if(typeof M!=='undefined'&&M&&M.codex){
  for(let z=0;z<6;z++){if(M.codex['z'+z])r=Math.max(r,z);if(M.codex['b'+z])r=Math.max(r,Math.min(5,z+1))}
 }
 if(typeof S!=='undefined'&&S){
  if((S.cycle||0)>0)r=5;
  else if(Number.isInteger(S.routeZone))r=Math.max(r,clamp(S.routeZone,0,5));
  else if(Number.isInteger(S.zone))r=Math.max(r,clamp(S.zone,0,5));
  if(S.trial&&S.trial.status==='won')r=Math.max(r,Math.min(5,(Number(S.trial.zone)||0)+1));
 }
 if(storyState)for(let z=0;z<5;z++)if(storyState.cleared[z])r=Math.max(r,z+1);
 storyReachMax=clamp(r,0,5);
 if(storyState)for(let z=0;z<storyReachMax;z++)storyState.cleared[z]=1;
 if(storySyncClearedHeroes())storySave();
 return storyReachMax;
}
function storyZoneCleared(z){z=+z;return !!(storyState.cleared[z]||z<storyReachMax)}
function storyUnlocked(z){z=+z;return z<=storyReachMax}
function storyRuneCount(){
 if(typeof S!=='undefined'&&S&&S.stars)return S.stars.filter(v=>v>0).length;
 try{return metaCodexStats().runes}catch(e){return 0}
}
function storySetBest(){
 if(typeof S!=='undefined'&&S&&S.gear){let m=0;for(let i=0;i<weaves.length;i++)m=Math.max(m,S.gear.filter(t=>t&&t.setId===i).length);return m}
 return 0;
}
function storyBranchPoints(){return (typeof S!=='undefined'&&S&&S.branches)?S.branches.reduce((a,b)=>a+(b||0),0):0}

// ── 작은 보상 도우미 ─────────────────────────────────────────────────────
function storyRewardHtml(rw){
 if(!rw)return '';
 const a=[];
 if(rw.ore)a.push('<span class="rw ore">'+icon('utility',7)+'별철 +'+rw.ore+'</span>');
 if(rw.cinders)a.push('<span class="rw heart">'+icon('abyss',14)+'심장석 +'+rw.cinders+'</span>');
 if(rw.pouch)a.push('<span class="rw pouch">'+icon('utility',4)+'룬 주머니'+(rw.pouch>1?' ×'+rw.pouch:'')+'</span>');
 return a.join('');
}
function storyRewardText(rw){
 const a=[];if(!rw)return '';
 if(rw.ore)a.push('별철 +'+rw.ore);
 if(rw.cinders)a.push('심장석 +'+rw.cinders);
 if(rw.pouch)a.push('룬 주머니 ×'+rw.pouch);
 return a.join(' · ');
}
function storyGrantRune(){
 if(typeof rollStone!=='function'||typeof S==='undefined'||!S||!S.stars)return null;
 const r=stoneEvent(rollStone(3),3);
 S.pouches=(S.pouches||0)+1;
 return r;
}
function storyCredit(rw){
 if(typeof S==='undefined'||!S||!rw)return;
 if(rw.ore)S.ore=(S.ore||0)+rw.ore;
 if(rw.cinders)S.cinders4=(S.cinders4||0)+rw.cinders;
 if(rw.pouch)for(let i=0;i<rw.pouch;i++)storyGrantRune();
 if(typeof markSockets==='function')markSockets();
}
function storyBump(key,n=1){
 if(!storyState||!n||storyState.b[key]==null)return;
 storyState.b[key]=Math.max(0,(storyState.b[key]||0)+n);storySave();
}

// ── 게임 루프에서 부르는 훅 ──────────────────────────────────────────────
// initWorld 끝에서 한 번
function storyOnDeploy(){
 if(!storyState)return;
 if(typeof S==='undefined'||!S)return;
 if(R){
  storyQueueEntry(S.zone);
  if(!storyState.prologue[S.id]&&STORY_PROLOGUE[S.id])storyPendingPrologue=S.id;
  // 도전을 새로 펼치거나 구역을 건널 때 — 이번 도전에서 교차 조우 한 장면을 기다린다.
  if(R.status==='play'&&!R.endless&&storyBondNextOpen())storyBondPending=Math.max(storyBondPending,1);
 }
}
function storyQueueEntry(z){
 if(storyState.entry[z]||!STORY_ENTRY[z])return;
 storyState.entry[z]=1;storySave();
 storyRibbon(zones[z].name,STORY_ENTRY[z],3000);
}
// 수문장 등장 · 2단계 (구역마다 처음 한 번)
function storyBossEnter(z){
 if(!storyState||storyState.boss[z]||!STORY_BOSS[z])return;
 storyState.boss[z]=1;storySave();
 storyRibbon(zones[z].boss+' · '+zones[z].title,[STORY_BOSS[z].enter],2500);
 if(typeof voicePlay==='function')voicePlay('boss',+z)
}
function storyBossRage(z){
 if(!storyState||storyState.rage[z]||!STORY_BOSS[z])return;
 storyState.rage[z]=1;storySave();
 storyRibbon(zones[z].boss+' · 2단계',[STORY_BOSS[z].rage],2200);
}
// 수문장 격파 (harvest 안)
function storyOnBoss(e){
 if(!storyState||!R)return;
 if(R.endless)return;
 const z=S.zone;
 storyState.cleared[z]=1;
 if(storyReachMax<Math.min(5,z+1))storyReachMax=Math.min(5,z+1);
 // 여섯 구역(제단)을 넘은 선민을 기록한다 — 넷이 모두 넘으면 진 엔딩 「새벽의 합창」이 열린다.
 if(z===5&&S&&S.id!=null){
  const hi=String(clamp(S.id,0,3));
  if(!storyState.clearedHeroes[hi]){
   storyState.clearedHeroes[hi]=1;
   if(storyBondHeroCount()>=4&&!storyState.trueEnd){storyState.trueEnd=1;storyTrueEndQueue=true}
  }
 }
 storyBump('zone',1);
 const fc=STORY_FIRST[z];
 if(fc&&!storyState.first[z]&&S){
  storyState.first[z]=1;
  if(fc.ore)S.ore=(S.ore||0)+fc.ore;
  if(fc.cinders)S.cinders4=(S.cinders4||0)+fc.cinders;
  const got=[];
  for(let i=0;i<(fc.pouch||0);i++){const r=storyGrantRune();if(r)got.push(stoneName(r.i)+' '+r.title)}
  R.fcLog={ore:fc.ore||0,cinders:fc.cinders||0,pouch:fc.pouch||0,runes:got};
  if(typeof markSockets==='function')markSockets();
 }
 storySave();
}
// 격파 창에 들어가는 한 줄 (trialWin)
function storyVictoryExtra(){
 let h='';
 if(typeof S!=='undefined'&&S&&R&&STORY_BOSS[S.zone])h+='<p class="storyQuote">'+STORY_BOSS[S.zone].win+'</p>';
 if(R&&R.fcLog){
  h+='<p class="storyFc"><b>첫 돌파 보상</b>　'+storyRewardText(R.fcLog)+(R.fcLog.runes&&R.fcLog.runes.length?'<br><small>'+R.fcLog.runes.join('　·　')+'</small>':'')+'</p>';
 }
 if(storyState&&storyState.trueEnd&&typeof S!=='undefined'&&S&&S.zone===5)h+='<p class="storyTrueLine">진 엔딩 「'+STORY_TRUE_ENDING.title+'」이 연대기에 열려 있다.</p>';
 return h;
}
// 여섯 구역 완주 → 에필로그 관문 (trialWin 맨 앞)
function storyEndingGate(){
 if(!(R&&R.status==='won'&&!R.endless&&S&&S.zone===5))return false;
 if(storyTrueEndQueue){storyTrueEndQueue=false;if(storyState.trueEnd){storyShowTrueEnding(false);return true}}
 if(storyState.ending)return false;
 storyState.ending=1;storyState.endingAt=Date.now();storySave();
 storyEndReplay=false;storyShowEnding();
 return true;
}
function storyShowTrueEnding(replay=true){
 if(!storyState||!storyState.trueEnd)return;
 storyTrueEndOpen=true;
 storyEndReplay=!!replay;
 if(typeof voiceStop==='function')voiceStop();
 const e=STORY_TRUE_ENDING;
 // v4.2.3 — 진 엔딩 「새벽의 합창」 위에 수묵 배너(true-ending.webp)를 먼저 놓는다.
 const html=storyCutArt('true-ending','진 엔딩 새벽의 합창','cxEndArt')+
  '<div class="cxEndBody"><div class="sceneKicker">'+e.kicker+'</div><h1>'+e.title+'</h1><div class="sceneRule"><i>◆</i></div>'+
  '<div class="endingBeats">'+e.beats.map(p=>'<p>'+p+'</p>').join('')+'</div>'+
  '<p class="endingFoot">'+e.foot+'</p>'+
  '<button type="button" class="primary wide" data-do="storyEndClose">'+(storyEndReplay?'연대기로 돌아가기':'새벽을 맞이하다')+'</button></div>';
 show('storyEnd',html,'storySceneWindow endingWindow trueEndWindow');
}
function storyShowEnding(race){
 const r=race==null?((typeof S!=='undefined'&&S)?clamp(S.id,0,3):clamp(storySelHero||0,0,3)):clamp(+race||0,0,3);
 const e=STORY_ENDINGS[r]||STORY_ENDINGS[0];
 storyTrueEndOpen=false;
 storyEndRace=r;
 if(typeof voicePlay==='function')voicePlay('ending',r);
 const html='<div class="sceneKicker">'+e.kicker+'</div><h1>'+e.title+'</h1><div class="sceneRule"><i>◆</i></div>'+
  '<div class="endingBeats">'+e.beats.map(p=>'<p>'+p+'</p>').join('')+'</div>'+
  '<p class="endingFoot">'+e.foot+'</p>'+
  '<button type="button" class="primary wide" data-do="storyEndClose">'+(storyEndReplay?'연대기로 돌아가기':'새벽을 맞이하다')+'</button>';
 show('storyEnd',html,'storySceneWindow endingWindow');
}
function storyEndClose(){
 if(typeof voiceStop==='function')voiceStop();
 if(storyTrueEndOpen){
  storyTrueEndOpen=false;
  if(storyEndReplay){storyEndReplay=false;openStoryMap(2);return}
  storyHide();
  if(typeof R!=='undefined'&&R&&R.status==='won'&&!R.endless&&S&&S.zone===5&&typeof trialWin==='function')trialWin();
  return;
 }
 if(storyEndReplay){storyEndReplay=false;openStoryMap(2);return}
 storyHide();
 if(typeof R!=='undefined'&&R&&R.status==='won'&&!R.endless&&S&&S.zone===5&&typeof trialWin==='function')trialWin();
}

// updateTrialHUD / updateHUD 끝에서 매 갱신
function storyTickHUD(){
 storyTryPrologue();
 storyBondTick();
 if(mode==='play'&&typeof R!=='undefined'&&R&&R.status==='play'){
  const now=performance.now();
  const dt=storyLastHud?Math.min(.3,Math.max(0,(now-storyLastHud)/1000)):0;
  storyLastHud=now;
  if(R.endless&&dt>0){
   const aim=STORY_BOUNTY[4].target;
   if((storyState.b.deep||0)<aim){
    storyDeepCarry+=dt;const n=Math.floor(storyDeepCarry);
    if(n>0){storyDeepCarry-=n;storyBump('deep',n)}
   }else storyDeepCarry=0;
  }
  if(storyCanCampfire())storyOpenCampfire();
 }else storyLastHud=0;
 storyPumpRibbon();
 storyUpdateTracker();
 if(typeof railTick==='function')railTick();
}
function storyTryPrologue(){
 if(storyPendingPrologue==null)return;
 if(mode!=='play'||!R||modal)return;
 const id=storyPendingPrologue;storyPendingPrologue=null;
 if(!storyState.prologue[id])storyPrologueOpen(id,false);
}

// ── 스토리 리본 (전투를 멈추지 않는 한 줄기) ─────────────────────────────
function storyRibbonEl(){
 let n=document.getElementById('storyRibbon');
 if(!n){n=document.createElement('div');n.id='storyRibbon';n.setAttribute('role','status');n.setAttribute('aria-live','polite');n.hidden=true;document.body.appendChild(n)}
 return n;
}
function storyRibbon(label,lines,hold=2600){
 if(!lines||!lines.length)return;
 storyRibbonQ.push({label:label||'',lines:lines.slice(0,2),hold:Math.min(hold,3000)});
 if(storyRibbonQ.length>5)storyRibbonQ.splice(0,storyRibbonQ.length-5);
}
function storyPumpRibbon(){
 if(storyRibbonOn||!storyRibbonQ.length)return;
 if(mode!=='play'||modal)return;
 // v4.6.1 — 상단 안전 띠의 한 칸. 다른 알림이 떠 있는 동안은 비켜 기다린다.
 if(typeof railBusy==='function'&&railBusy('story'))return;
 const it=storyRibbonQ.shift(),n=storyRibbonEl();
 storyRibbonOn=true;
 if(typeof railClaim==='function')railClaim('story',it.hold+240);
 n.innerHTML=(it.label?'<small>'+it.label+'</small>':'')+it.lines.map(l=>'<span>'+l+'</span>').join('');
 n.hidden=false;
 clearTimeout(storyRibbonT1);clearTimeout(storyRibbonT2);
 requestAnimationFrame(()=>{n.classList.add('show')});
 storyRibbonT1=setTimeout(()=>{
  n.classList.remove('show');
  storyRibbonT2=setTimeout(()=>{n.hidden=true;storyRibbonOn=false;storyPumpRibbon()},240);
 },it.hold);
}

// ── 프롤로그 (종족마다 처음 한 번 · 다시 보기 가능) ──────────────────────
function storyPrologueOpen(race,replay=false){
 if(!STORY_PROLOGUE[race])return;
 storyPrologueRace=race;storyPrologueBeat=0;storyPrologueReplay=!!replay;
 if(typeof voicePlay==='function')voicePlay('hero',+race);
 storyPrologueDraw();
}
function storyPrologueDraw(){
 const r=storyPrologueRace;if(r==null)return;
 const p=STORY_PROLOGUE[r],b=p.beats[storyPrologueBeat],last=storyPrologueBeat>=p.beats.length-1;
 const dots=p.beats.map((_,i)=>'<i class="'+(i===storyPrologueBeat?'on':i<storyPrologueBeat?'past':'')+'"></i>').join('');
 const html='<div class="sceneKicker">'+heroes[r].name+' · '+heroes[r].job+'　—　프롤로그</div>'+
  '<h1>'+p.title+'</h1><div class="sceneRule"><i>◆</i></div>'+
  '<div class="sceneBeat"><p>'+b[0]+'</p>'+(b[1]?'<p>'+b[1]+'</p>':'')+'</div>'+
  '<div class="sceneDots">'+dots+'</div>'+
  '<footer class="sceneFoot">'+
   '<div class="sceneLeft">'+
    '<button type="button" class="bare sceneVoice" data-do="voiceToggle">'+(typeof voiceLabel==='function'?voiceLabel():'성우')+'</button>'+
    '<button type="button" class="bare sceneSkip" data-do="storySkip">건너뛰기</button>'+
   '</div>'+
   '<span class="sceneCount">'+(storyPrologueBeat+1)+' / '+p.beats.length+'</span>'+
   '<button type="button" class="primary sceneNext" data-do="storyNextBeat">'+(last?'길을 떠난다':'다음')+'</button>'+
  '</footer>';
 show('storyScene',html,'storySceneWindow prologueWindow');
}
function storyPrologueNext(){
 const p=STORY_PROLOGUE[storyPrologueRace];if(!p)return;
 if(storyPrologueBeat>=p.beats.length-1)return storyPrologueFinish(false);
 storyPrologueBeat++;if(typeof sound!=='undefined'&&sound.play)sound.play('ui');
 storyPrologueDraw();
}
function storyPrologueFinish(skipped){
 const r=storyPrologueRace,rep=storyPrologueReplay;
 if(typeof voiceStop==='function')voiceStop();
 if(r!=null){storyState.prologue[r]=1;storySave()}
 storyPrologueRace=null;storyPrologueReplay=false;
 if(rep){openStoryMap(2);return}
 storyHide();
}

// ── 모닥불 곁의 선택 (도전마다 한 번) ────────────────────────────────────
function storyCanCampfire(){
 if(mode!=='play'||typeof R==='undefined'||!R||R.status!=='play'||R.cfDone||modal)return false;
 if(R.t<42||G.boss||G.cleared||S.pending||R.cards)return false;
 return !!inLight(P);
}
function storyOpenCampfire(){
 if(typeof sound!=='undefined'&&sound.play)sound.play('whisper');
 const html='<div class="sceneKicker">모닥불 곁에서　·　'+zones[S.zone].name+'</div>'+
  '<h1>불빛 앞의 선택</h1>'+
  '<p class="cfNarr">불씨가 낮게 깜빡인다. 길고 긴 밤이 잠시 숨을 고른다.</p>'+
  '<div class="cfChoices">'+
   '<button type="button" class="cfChoice" data-do="storyFire0"><b>피로 별을 바치다</b><em>생명력 −25%　·　정신력 −10　·　별철 +16</em><span>상처에서 검은 피가 한 방울 흘러내렸다. 불씨가 붉게 피어오른다.</span></button>'+
   '<button type="button" class="cfChoice" data-do="storyFire1"><b>불빛을 나누다</b><em>정신력 +35　·　생명력 18% 회복　·　물약 +1</em><span>어둠 속 누군가의 숨소리가 조금 편해졌다.</span></button>'+
   '<button type="button" class="cfChoice" data-do="storyFire2"><b>맹세를 지키다</b><em>전설 장비 1개　·　정신력 +10</em><span>떨어진 별조각 하나가 손안에 무게로 남았다.</span></button>'+
  '</div><p class="cfFoot">이번 도전에서 한 번만 찾아옵니다.</p>';
 show('storyFire',html,'storySceneWindow campfireWindow');
}
function storyCampfirePick(i){
 if(modal!=='storyFire'||typeof R==='undefined'||!R)return;
 let msg='';
 if(i===0){P.hp=Math.max(1,Math.round(P.hp*.75));S.mind=Math.max(0,S.mind-10);S.ore=(S.ore||0)+16;R.gold=(R.gold||0)+16;msg='별철 +16　·　생명력 −25%'}
 else if(i===1){S.mind=Math.min(100,S.mind+35);heal(A.hp*.18,true);S.potions=Math.min(3,(S.potions||0)+1);msg='정신력 +35　·　물약 +1'}
 else if(i===2){S.mind=Math.min(100,S.mind+10);dropItem(P,3);msg='전설 장비 1개　·　정신력 +10'}
 R.cfDone=1;storyState.cf=(storyState.cf||0)+1;storySave();
 if(typeof save==='function'&&S&&P)save();
 if(typeof sound!=='undefined'&&sound.play)sound.play('legend');
 storyRibbon('모닥불 곁에서',[msg],1900);
 storyHide();
 // 모닥불 곁 — 이번 도전에서 교차 조우 한 장면을 더 기다린다.
 if(R.status==='play'&&storyBondNextOpen())storyBondPending=Math.min(3,storyBondPending+1);
}

// ── 던전 지도 창 ─────────────────────────────────────────────────────────
function openStoryMap(tab=0){
 if(typeof sound!=='undefined'&&sound.unlock)sound.unlock();
 if(mode==='play'&&R&&R.status==='play'&&!modal&&typeof save==='function'&&S)save();
 if(typeof storyRecomputeReach==='function')storyRecomputeReach();
 storyTab=clamp(+tab||0,0,2);storyConfirm=null;
 storySelHero=(mode==='play'&&S)?S.id:clamp(choice||0,0,3);
 storyRender();
}
function storyHide(){
 $('note').classList.remove('show');
 if(typeof voiceStop==='function')voiceStop();
 panel.hidden=true;panel.innerHTML='';modal='';
 if(typeof sound!=='undefined'&&sound.mix)sound.mix();
 if(typeof release==='function')release();
}
function storyRender(){
 if(!storyState)return;
 const ore=S?'<div class="storyOre"><span class="rw ore">'+icon('utility',7)+'별철 '+(S.ore||0)+'</span><span class="rw heart">'+icon('abyss',14)+'심장석 '+(S.cinders4||0)+'</span></div>':'';
 const hot=storyNoticeCount();
 const tabs='<nav class="storyTabs">'+
  '<button type="button" data-do="storyTab0" class="'+(storyTab===0?'on':'')+'">던전 지도</button>'+
  '<button type="button" data-do="storyTab1" class="'+(storyTab===1?'on':'')+(hot?' notif':'')+'">퀘스트'+(hot?'<b>'+hot+'</b>':'')+'</button>'+
  '<button type="button" data-do="storyTab2" class="'+(storyTab===2?'on':'')+'">연대기</button></nav>';
 const body=storyTab===0?storyMapHtml():storyTab===1?storyQuestsHtml():storyCodexHtml();
 const html='<header><h2>던전 지도</h2>'+ore+'<button type="button" aria-label="닫기" class="close" data-do="storyClose">×</button></header>'+tabs+
  '<div class="storyBody">'+body+'</div>';
 show('storyMap',html,'storyWindow mapWindow');
}
function storyNoticeCount(){
 let n=0;
 if(S){
  const q=STORY_MAIN[storyState.main];
  if(q){const g=q.goal();if(g.cur>=g.max)n++}
  for(const b of STORY_BOUNTY)if((storyState.b[b.id]||0)>=b.target)n++;
 }
 return n;
}
function storyMapHtml(){
 const h0=storySelHero;
 let h='<div class="mapHeroBar"><span class="mapHeroLabel">선민</span><div class="mapHeroChips">';
 for(let i=0;i<4;i++){
  const on=h0===i;
  h+='<button type="button" class="heroChip'+(on?' on':'')+'" data-do="storyHero:'+i+'" aria-pressed="'+on+'"><span class="heroChipFace">'+face(i)+'</span>'+heroes[i].name+'</button>';
 }
 h+='</div></div>';
 const cast=STORY_CAST[h0]||STORY_CAST[0];
 h+='<p class="mapHeroWish" style="margin:-2px 0 8px;padding:0 1px;font:500 11px var(--gothic);letter-spacing:.01em;color:#cbbf9f;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">“'+cast.title+'”　'+cast.wish+'</p>';
 if(storyConfirm)h=storyConfirmHtml()+h;
 h+='<div class="mapPath">';
 for(let z=0;z<6;z++){
  const zn=zones[z], cleared=storyZoneCleared(z), open=storyUnlocked(z);
  const st=cleared?'cleared':open?'open':'locked';
  const badge=cleared?'돌파 완료':open?'도전 가능':'잠금';
  const fc=STORY_FIRST[z]||{};
  const rwHtml=(cleared&&storyState.first[z])?'<span class="mapReward done">첫 돌파 보상 수령</span>':'<span class="mapReward"><i>첫 돌파 보상</i>'+storyRewardHtml(fc)+'</span>';
  const cur=(S&&((S.routeZone??S.zone)===z)&&(S.cycle||0)===0)?'<em class="mapCur">현재 여정</em>':'';
  let foot='';
  if(open){
   foot='<div class="mapBtns">'+
    button('storyGo:'+h0+':'+z+':s',cleared?'5분 돌파 다시':'5분 돌파','mapBtn s')+
    button('storyGo:'+h0+':'+z+':d','무한 심연','mapBtn d')+
    button('storyGo:'+h0+':'+z+':e','원정 모드','mapBtn e')+'</div>';
  }else{
   foot='<span class="mapLockNote">'+zones[z-1].name+'의 수문장을 넘어야 열린다</span>';
  }
  h+='<div class="mapNode '+st+'" style="--zh:'+zn.hue+'">'+
   '<div class="mapSpine"><span class="mapMark"><i>'+STORY_NUM[z]+'</i>'+(cleared?'<b>✓</b>':'')+'</span></div>'+
   '<article class="mapCard">'+
    '<div class="mapHead">'+
     '<span class="mapBoss" style="background-image:url('+art(z<3?'boss':'titans')+');background-size:300% 300%;background-position:0% '+((z%3)*50)+'%"></span>'+
     '<div class="mapTitle"><h3><em>0'+(z+1)+'</em>'+zn.name+'</h3><small>'+zn.land+'　·　수문장 '+zn.boss+'</small></div>'+
     '<span class="mapState">'+badge+'</span>'+
    '</div>'+
    '<div class="mapLine"><span>집중 세트 <b>'+weaves[chanceSet[z]][0]+'</b></span><i>·</i><span>전장 변화 <b>'+hazards[z][0]+'</b></span>'+cur+'</div>'+
    '<div class="mapFoot">'+rwHtml+foot+'</div>'+
   '</article></div>';
 }
 h+='</div>';
 return h;
}
function storyConfirmHtml(){
 const c=storyConfirm,zn=zones[c.zone],label=c.kind==='d'?'무한 심연':c.kind==='e'?'원정 모드':'5분 돌파';
 return '<div class="mapConfirm"><p>진행 중인 도전을 접고 <b>'+zn.name+' · '+label+'</b>(으)로 이동한다.<br><small>이번 도전의 카드 빌드와 시간은 사라진다.</small></p>'+
  '<div class="pair"><button type="button" data-do="storyConfirmNo">계속 도전</button><button type="button" class="primary" data-do="storyConfirmYes">접고 이동</button></div></div>';
}
function storyQuestsHtml(){
 const main=storyState.main,len=STORY_MAIN.length;
 let h='<div class="qSection"><h3 class="qGroup">주요 여정 <small>'+main+' / '+len+'</small></h3><ol class="qList">';
 for(let i=0;i<len;i++){
  const q=STORY_MAIN[i],g=q.goal(),done=g.cur>=g.max;
  const state=i<main?'done':i===main?(done?'claim':'active'):'idle';
  let side='';
  if(state==='done')side='<span class="qDone">✓ 수령</span>';
  else if(state==='claim')side=storyRewardHtml(q.reward)+(S?button('storyClaimMain:'+i,'수령','claimBtn'):'<span class="qNeed">선민 선택 후</span>');
  else if(state==='active')side=storyRewardHtml(q.reward)+'<span class="qProgNum">'+g.cur+' / '+g.max+'</span>';
  else side='<span class="qLockMark">—</span>';
  h+='<li class="qRow '+state+'">'+
   '<span class="qSeal">'+(state==='done'?'✓':(i+1))+'</span>'+
   '<div class="qInfo"><b>'+q.name+'</b><p>'+q.desc+'</p>'+
   (state==='active'&&g.max>1?'<div class="qBar"><i style="width:'+Math.round(g.cur/g.max*100)+'%"></i></div>':'')+
   '</div><div class="qSide">'+side+'</div></li>';
 }
 h+='</ol></div><div class="qSection"><h3 class="qGroup">반복 의뢰 <small>수령하면 처음부터 다시</small></h3><div class="qList qBounties">';
 for(const b of STORY_BOUNTY){
  const cur=storyState.b[b.id]||0,ratio=Math.min(1,cur/b.target),done=cur>=b.target,times=storyState.bDone[b.id]||0;
  const prog=b.id==='deep'?timeText(Math.min(b.target,cur))+' / 05:00':cur+' / '+b.target;
  h+='<div class="qRow bounty'+(done?' claim ':' ')+'">'+
   '<div class="qInfo"><b>'+b.name+(times?'<small>완료 '+times+'회</small>':'')+'</b><p>'+b.desc+'</p>'+
   '<div class="qBar"><i style="width:'+Math.round(ratio*100)+'%"></i></div></div>'+
   '<div class="qSide">'+storyRewardHtml({ore:b.reward})+(done?(S?button('storyClaimBounty:'+b.id,'수령','claimBtn'):'<span class="qNeed">선민 선택 후</span>'):'<span class="qProgNum">'+prog+'</span>')+'</div></div>';
 }
 h+='</div></div>';
 return h;
}
// ── 교차 조우 · 인연 등급 · 4인 진 엔딩 ─────────────────────────────────
function storyBondPair(id){for(const p of STORY_PAIRS)if(p.id===id)return p;return null}
function storyBondActData(id,act){const a=STORY_BONDS[id];return a?a[(+act)-1]:null}
function storyBondRank(id){return storyState&&storyState.bonds?clamp(Math.floor(Number(storyState.bonds[id])||0),0,3):0}
function storyBondUnlockedCount(){let n=0;for(const p of STORY_PAIRS)n+=storyBondRank(p.id);return n}
function storyBondHeroCount(){let n=0;if(storyState&&storyState.clearedHeroes)for(let i=0;i<4;i++)if(storyState.clearedHeroes[i])n++;return n}
function storyBondBonusVal(p,r){r=clamp(Math.floor(r||0),0,3);if(!r||!p)return '—';return '+'+((p.bonus.per*r).toFixed(1).replace(/\.0$/,''))+p.bonus.unit}
// 'done' 이미 새긴 장면 · 'open' 지금 만날 수 있음 · 'locked' 잠김
function storyBondState(id,act){
 const r=storyBondRank(id),d=storyBondActData(id,act);
 if(!d)return 'locked';
 if(r>=act)return 'done';
 if(r===act-1&&storyZoneCleared(d.zone))return 'open';
 return 'locked';
}
function storyBondNextOpen(){
 for(const p of STORY_PAIRS){
  const r=storyBondRank(p.id);
  if(r>=3)continue;
  const d=storyBondActData(p.id,r+1);
  if(d&&storyZoneCleared(d.zone))return {pair:p.id,act:r+1};
 }
 return null;
}
function storyHeroClearedZone6(s){
 if(!s||typeof s!=='object')return false;
 if((s.cycle||0)>0||(s.wins||0)>0)return true;
 const tr=s.trial;
 if(tr&&tr.status==='won'&&(tr.zone==null||Number(tr.zone)>=5))return true;
 if(s.done&&(Number(s.zone)||0)>=5)return true;
 if(s.routeZone===5&&(s.routeCycle||0)>0)return true;
 return false;
}
// 캐릭터 저장에서 여섯 구역을 넘은 선민을 살핀다(예전 저장 이전 포함). 바뀐 게 있으면 true.
function storySyncClearedHeroes(){
 if(!storyState)return false;
 let ch=false;
 for(let i=0;i<4;i++){
  if(storyState.clearedHeroes[i])continue;
  const s=read('border.rain.survival.3.'+i)||read('border.rain.hero.1.'+i);
  if(storyHeroClearedZone6(s)){storyState.clearedHeroes[i]=1;ch=true}
 }
 if(storyBondHeroCount()>=4&&!storyState.trueEnd){storyState.trueEnd=1;ch=true}
 return ch;
}
function storyBondCanOre(){return typeof S!=='undefined'&&!!S}
// 인연 등급이 오르면 전투 능력치를 다시 계산한다 (영구 · 모든 선민 공통).
function storyBondChanged(){
 if(typeof A==='undefined'||!A)return;
 if(mode==='play'&&typeof recalc==='function'&&typeof P!=='undefined'&&P)recalc();
}
// values() 뒤에 한 번만 덧붙인다 — 두 번 겹쳐 오르지 않는다.
function storyBondApply(a){
 const r01=storyBondRank('0-1');if(r01)a.hp=Math.round(a.hp*(1+.04*r01));                 // 서연×우륵 · 최대 생명력 +4%/등급
 const r03=storyBondRank('0-3');if(r03)a.crit=Math.min(85,(a.crit||0)+1.5*r03);            // 서연×사야 · 치명타 +1.5%p/등급
 const r12=storyBondRank('1-2');if(r12)a.atk=Math.round(a.atk*(1+.04*r12));                // 우륵×들불 · 공격력 +4%/등급
 const r13=storyBondRank('1-3');if(r13){a.speed=(a.speed||0)+2*r13;a.haste=Math.min(95,(a.haste||0)+2*r13)} // 우륵×사야 · 이동·공격 속도 +2%/등급
}

// ── 인연 장면 창 (읽기 → 선택 → 결과) ──────────────────────────────────
function storyBondOpenScene(pairId,act,replay,from){
 const d=storyBondActData(pairId,act);if(!d)return false;
 storyBondCur={pair:pairId,act:+act,beat:0,stage:'read',replay:!!replay,from:from||'codex',after:'',rankUp:false,gotOre:0};
 storyBondDraw();
 return true;
}
function storyBondOpenFromCodex(pairId,act){
 const p=storyBondPair(pairId),d=storyBondActData(pairId,act);
 if(!p||!d)return;
 const st=storyBondState(pairId,act);
 if(st==='locked')return say('아직 만날 수 없는 장면이다.');
 storyBondOpenScene(pairId,act,st==='done','codex');
}
// 도전 중 자동으로 — 던전 지도/모닥불을 가리지 않고, 한 번에 한 장면만.
function storyBondTick(){
 if(storyBondCur&&modal!=='storyBond'){
  const lost=storyBondCur;storyBondCur=null;
  // 다른 창(특성·카드 선택 등)이 끼어들었으면 기회를 남겨 두고, Esc로 닫았으면 넘긴다.
  if(lost.from==='play'&&lost.stage!=='result'&&modal)storyBondPending=Math.max(storyBondPending,1);
 }
 if(storyBondCur)return;
 if(mode!=='play'||typeof R==='undefined'||!R||R.status!=='play'||R.endless||modal)return;
 if(typeof S==='undefined'||!S||S.pending||R.cards)return;
 if(R.t<1.5)return;
 if(storyBondPending<=0)return;
 const nx=storyBondNextOpen();
 if(!nx){storyBondPending=0;return}
 storyBondPending--;
 storyBondOpenScene(nx.pair,nx.act,false,'play');
}
function storyBondDraw(){
 const c=storyBondCur;if(!c)return;
 const p=storyBondPair(c.pair),d=storyBondActData(c.pair,c.act);
 if(!p||!d){storyBondCur=null;return}
 const r=storyBondRank(c.pair),kicker=p.name+' · '+c.act+'막 — '+STORY_BOND_ACTS[c.act-1];
 let inner='';
 if(c.stage==='read'){
  const last=c.beat>=d.beats.length-1;
  inner='<div class="sceneKicker">'+kicker+'</div><h1>'+d.title+'</h1><div class="sceneRule"><i>◆</i></div>'+
   '<div class="sceneBeat bondBeat"><p>'+d.beats[c.beat]+'</p></div>'+
   '<div class="sceneDots">'+d.beats.map((_,i)=>'<i class="'+(i===c.beat?'on':i<c.beat?'past':'')+'"></i>').join('')+'</div>'+
   '<footer class="sceneFoot"><div class="sceneLeft"><button type="button" class="bare sceneSkip" data-do="storyBondSkip">건너뛰기</button></div>'+
   '<span class="sceneCount">'+(c.beat+1)+' / '+d.beats.length+'</span>'+
   '<button type="button" class="primary sceneNext" data-do="storyBondNext">'+(last?'선택':'다음')+'</button></footer>';
 }else if(c.stage==='choice'){
  const nextRank=Math.min(3,r+1);
  inner='<div class="sceneKicker">'+kicker+' · 선택</div><h1>'+d.title+'</h1><div class="sceneRule"><i>◆</i></div>'+
   '<p class="bondLead">'+d.beats[d.beats.length-1]+'</p>'+
   '<div class="bondChoices">'+d.choices.map((ch,i)=>{
    const em=c.replay?'이미 새긴 인연':storyBondCanOre()?('별철 +'+(ch.ore||0)+' · 인연 Lv.'+nextRank):('인연 Lv.'+nextRank+' 각인');
    return '<button type="button" class="bondChoice" data-do="storyBondPick:'+i+'"><b>'+ch.t+'</b><em>'+em+'</em></button>';
   }).join('')+'</div>'+
   '<p class="cfFoot">'+(c.replay?'이미 새긴 인연을 다시 읽고 있다.':('이 장면을 마치면 <b>'+p.name+'</b>의 인연이 Lv.'+nextRank+'이 되어, '+p.bonus.label+' '+storyBondBonusVal(p,nextRank)+'이 영구히 오른다.'))+'</p>';
 }else{
  const first=!c.replay&&c.rankUp,gain=[];
  if(first)gain.push('<b>인연 Lv.'+r+'</b> '+p.bonus.label+' '+storyBondBonusVal(p,r));
  if(c.gotOre)gain.push('별철 +'+c.gotOre);
  inner='<div class="sceneKicker">'+kicker+' · '+(c.replay?'다시 읽기':'새긴 인연')+'</div><h1>'+d.title+'</h1><div class="sceneRule"><i>◆</i></div>'+
   '<p class="bondAfter">'+c.after+'</p>'+
   (gain.length?'<p class="bondGain">'+gain.join('　·　')+'</p>':'')+
   '<button type="button" class="primary wide bondCloseBtn" data-do="storyBondClose">'+(c.from==='codex'?'연대기로 돌아가기':'전투로 돌아가기')+'</button>';
 }
 // v4.2.3 — 읽기·선택·결과 어느 단계든 맨 위에 그 쌍의 수묵 컷씬을 16:9 헤더로 건다.
 show('storyBond',storyCutArt('bond-'+c.pair,p.name,'cxCutArt')+'<div class="cxCutBody">'+inner+'</div>','storySceneWindow bondWindow');
}
function storyBondNext(){
 const c=storyBondCur;if(!c||c.stage!=='read')return;
 const d=storyBondActData(c.pair,c.act);if(!d)return;
 if(c.beat>=d.beats.length-1){c.stage='choice';storyBondDraw();return}
 c.beat++;storyBondDraw();
}
function storyBondSkip(){
 const c=storyBondCur;if(!c||c.stage!=='read')return;
 c.stage='choice';storyBondDraw();
}
function storyBondPick(i){
 const c=storyBondCur;if(!c||c.stage!=='choice')return;
 const d=storyBondActData(c.pair,c.act);if(!d)return;
 const ch=d.choices[clamp(i|0,0,d.choices.length-1)];
 c.stage='result';c.after=ch.after;c.rankUp=false;c.gotOre=0;
 if(!c.replay){
  const r=storyBondRank(c.pair);
  if(r<c.act){storyState.bonds[c.pair]=c.act;c.rankUp=true}
  if(ch.ore&&storyBondCanOre()){S.ore=(S.ore||0)+ch.ore;c.gotOre=ch.ore;if(typeof markSockets==='function')markSockets()}
  storySave();
  if(c.gotOre&&mode==='play'&&S&&typeof save==='function')save();
  storyBondChanged();
 }
 if(typeof sound!=='undefined'&&sound.play)sound.play('legend');
 storyBondDraw();
}
function storyBondClose(){
 const c=storyBondCur;storyBondCur=null;
 if(typeof sound!=='undefined'&&sound.mix)sound.mix();
 if(c&&c.from==='codex'){openStoryMap(2);return}
 storyHide();
 if(c&&c.rankUp){
  const p=storyBondPair(c.pair);
  if(p)storyRibbon('인연',[p.name+' · '+p.bonus.label+' '+storyBondBonusVal(p,storyBondRank(c.pair))],2000);
 }
}

// ── 연대기: 시점 카드 · 4인 엔딩 수집 · 인연 ─────────────────────────────
function storyAnchorHtml(){
 return '<div class="cxAnchor"><small>시점 · 구출대 이후의 한계선</small><p>'+STORY_ANCHOR+'</p></div>';
}
function storyTrueEndHtml(){
 const marks=['서','우','들','사'],n=storyBondHeroCount(),e=STORY_TRUE_ENDING;
 let h='<div class="cxEndingBar"><div class="cxEndingHead"><b>4인 엔딩 수집</b><span>'+n+' / 4</span></div><div class="cxSeals">'+
  marks.map((m,i)=>'<i class="'+(storyState.clearedHeroes[i]?'on':'')+'" title="'+heroes[i].name+'">'+m+'</i>').join('')+'</div>';
 if(storyState.trueEnd){
  h+='<div class="cxTrueOpen"><small>진 엔딩 — '+e.title+'</small><p>서로 다른 길에서 온 네 선민이 마침내 같은 새벽 아래 섰다 — 네 선민이 모두 제단을 넘어야 열리는 진 엔딩.</p>'+button('storyTrueEnd','진 엔딩 다시 보기','slim cxTrueBtn')+'</div>';
 }else{
  h+='<p class="cxEndingNote">네 선민이 모두 여섯 구역을 넘으면 <b>진 엔딩 — '+e.title+'</b>이 열린다.</p>';
 }
 h+='</div>';
 return h;
}
function storyBondHtml(){
 const n=storyBondUnlockedCount();
 let h='<div class="qSection"><h3 class="qGroup">인연 <small>교차 조우 '+n+' / 18 · 영구 성장</small></h3><div class="bondList">';
 for(const p of STORY_PAIRS){
  const r=storyBondRank(p.id);
  h+='<article class="bondCard'+(r?' on':'')+'">'+
   '<div class="cxBondArt'+(r?'':' dim')+'"><img src="'+storyCutUrl('bond-'+p.id)+'" alt="'+p.name+' 수묵 컷씬" width="1280" height="720" loading="lazy" decoding="async"></div>'+
   '<div class="bondHead"><span class="bondFaces"><span class="heroChipFace">'+face(p.a)+'</span><span class="heroChipFace">'+face(p.b)+'</span></span>'+
   '<div class="bondTitle"><b>'+p.name+'</b><small>'+p.bonus.label+' +'+p.bonus.per+p.bonus.unit+' / 등급 (최대 +'+((p.bonus.per*3).toFixed(1).replace(/\.0$/,''))+p.bonus.unit+')　—　현재 <em>'+storyBondBonusVal(p,r)+'</em></small></div>'+
   '<span class="bondRank">Lv.'+r+' / 3</span></div><div class="bondActs">';
  for(let act=1;act<=3;act++){
   const d=storyBondActData(p.id,act),st=storyBondState(p.id,act);
   if(st==='done')h+='<button type="button" class="bondAct done" data-do="storyBondOpen:'+p.id+':'+act+'"><b>'+act+'막</b><span>'+d.title+'</span><em>다시 보기</em></button>';
   else if(st==='open')h+='<button type="button" class="bondAct open" data-do="storyBondOpen:'+p.id+':'+act+'"><b>'+act+'막</b><span>'+d.title+'</span><em>만나기</em></button>';
   else{
    const hint=(act>1&&r<act-1)?((act-1)+'막을 마친 뒤'):(zones[d.zone].name+' 돌파 후');
    h+='<div class="bondAct locked"><b>'+act+'막</b><span>— — —</span><em>'+hint+'</em></div>';
   }
  }
  h+='</div></article>';
 }
 h+='</div></div>';
 return h;
}

function storyCodexHtml(){
 if(storySyncClearedHeroes())storySave();
 let h=storyAnchorHtml()+storyTrueEndHtml()+storyBondHtml();
 h+='<div class="qSection"><h3 class="qGroup">선민의 서 <small>프롤로그</small></h3><div class="cxStoryList">';
 for(let i=0;i<4;i++){
  const p=STORY_PROLOGUE[i],seen=!!storyState.prologue[i];
  h+='<div class="codexHero'+(seen?' seen':'')+'"><span class="heroChipFace">'+face(i)+'</span><div><b>'+heroes[i].name+' <small>'+heroes[i].job+' · '+heroes[i].title+'</small></b><p>'+(seen?'「'+p.title+'」':'아직 그 길을 읽지 않았다.')+'</p></div>'+
   button('storyReplay:'+i,seen?'다시 보기':'읽기','slim'+(seen?'':' claimBtn'))+'</div>';
 }
 h+='</div></div><div class="qSection"><h3 class="qGroup">여섯 구역 <small>'+STORY_NUM.filter((_,z)=>storyZoneCleared(z)).length+' / 6 돌파</small></h3><div class="cxStoryList">';
 for(let z=0;z<6;z++){
  const zn=zones[z],open=storyUnlocked(z),cleared=storyZoneCleared(z);
  h+='<div class="codexZone '+(cleared?'cleared':open?'open':'locked')+'">'+
   '<div class="codexZoneHead"><span class="codexNum">'+STORY_NUM[z]+'</span><b>'+zn.name+'</b><small>'+(cleared?'돌파 완료':open?'도전 가능':'잠금')+'</small></div>';
  h+=open?('<p>'+zn.story+'</p>'):('<p class="dim">'+zn.name+'의 이야기는 아직 안개 속에 있다.</p>');
  if(cleared)h+='<p class="end">'+zn.end+'</p>';
  h+='</div>';
 }
 h+='</div></div>';
 if(storyState.ending){
  h+='<div class="qSection"><h3 class="qGroup">끝 <small>4인의 새벽</small></h3><div class="cxStoryList">';
  for(const e of STORY_ENDINGS){
   h+='<div class="codexHero seen"><span class="heroChipFace">'+face(e.race)+'</span><div><b>'+heroes[e.race].name+' <small>'+heroes[e.race].title+'</small></b><p>「'+e.title+'」</p></div>'+button('storyReplayEnd:'+e.race,'다시 보기','slim')+'</div>';
  }
  h+='</div></div>';
 }
 return h;
}

// ── 지도에서 출발 ────────────────────────────────────────────────────────
function storyRequestLaunch(hero,zone,kind){
 if(!storyUnlocked(zone))return say('아직 잠긴 구역이다.');
 const active=mode==='play'&&R&&R.status==='play'&&R.t>2;
 const same=active&&S&&S.id===hero&&(S.routeZone??S.zone)===zone&&!!R.endless===(kind==='d');
 if(kind!=='e'&&active&&!same){storyConfirm={hero:+hero,zone:+zone,kind};storyRender();return}
 storyLaunch(+hero,+zone,kind);
}
function storyLaunch(hero,zone,kind){
 if(typeof sound!=='undefined'&&sound.play)sound.play('ui');
 storyHide();
 choice=hero;
 if(kind==='e'){
  expedition=true;bookMove=-1;
  if(typeof start==='function')start(hero);
  return;
 }
 expedition=false;bookMove=-1;
 if(typeof resumeTrial==='function')resumeTrial(hero,kind==='d',false,false,zone);
}

// ── 보상 수령 ────────────────────────────────────────────────────────────
function storyClaimMain(i){
 if(modal!=='storyMap'||i!==storyState.main)return;
 const q=STORY_MAIN[i];if(!q)return;
 const g=q.goal();if(g.cur<g.max)return;
 if(typeof S==='undefined'||!S)return say('선민을 선택하면 수령할 수 있다.');
 storyCredit(q.reward);
 storyState.main=i+1;storySave();
 if(mode==='play'&&S&&P&&typeof save==='function')save();
 if(typeof sound!=='undefined'&&sound.play)sound.play('legend');
 if(typeof metaToastText==='function')metaToastText('<b>주요 여정</b>'+q.name+'　'+storyRewardText(q.reward));
 storyRender();
}
function storyClaimBounty(id){
 if(modal!=='storyMap')return;
 const b=STORY_BOUNTY.find(x=>x.id===id);if(!b)return;
 const cur=storyState.b[id]||0;if(cur<b.target)return;
 if(typeof S==='undefined'||!S)return say('선민을 선택하면 수령할 수 있다.');
 storyState.b[id]=cur-b.target;
 storyState.bDone[id]=(storyState.bDone[id]||0)+1;
 storyCredit({ore:b.reward});
 storySave();
 if(mode==='play'&&S&&P&&typeof save==='function')save();
 if(typeof sound!=='undefined'&&sound.play)sound.play('legend');
 if(typeof metaToastText==='function')metaToastText('<b>의뢰 보상</b>'+b.name+'　별철 +'+b.reward);
 storyRender();
}

// ── HUD 한 줄 추적기 ─────────────────────────────────────────────────────
function storyTrackerText(){
 let hot=false,label='주요 여정',text='';
 const q=STORY_MAIN[storyState.main];
 if(q){
  const g=q.goal();
  if(g.cur>=g.max){hot=true;text=q.name+' · 보상 수령 대기'}
  else text=(storyState.main+1)+'/'+STORY_MAIN.length+' '+q.name+(g.max>1?'  '+g.cur+'/'+g.max:'');
 }else{
  for(const b of STORY_BOUNTY){
   const cur=storyState.b[b.id]||0;
   if(cur>=b.target){hot=true;label='의뢰';text=b.name+' · 보상 수령 대기';break}
  }
  if(!text){label='의뢰';text='수령할 의뢰가 없다'}
 }
 if(!hot){for(const b of STORY_BOUNTY){const cur=storyState.b[b.id]||0;if(cur>=b.target){hot=true;label='의뢰';text=b.name+' · 보상 수령 대기';break}}}
 return {hot,label,text};
}
function storyUpdateTracker(){
 const el=document.getElementById('storyTracker');if(!el)return;
 if(mode!=='play'||typeof S==='undefined'||!S||!storyState){el.hidden=true;return}
 const t=storyTrackerText();
 el.hidden=false;el.classList.toggle('hot',t.hot);
 el.innerHTML='<b>'+t.label+'</b><span>'+t.text+'</span>';
}

// ── action 분배 ──────────────────────────────────────────────────────────
function storyAction(a){
 if(!a||a.slice(0,5)!=='story')return false;
 if(typeof sound!=='undefined'&&sound.play)sound.play('ui');
 switch(a){
  case 'storyMap':openStoryMap(0);return true;
  case 'storyClose':storyHide();return true;
  case 'storyTab0':storyTab=0;storyConfirm=null;storyRender();return true;
  case 'storyTab1':storyTab=1;storyConfirm=null;storyRender();return true;
  case 'storyTab2':storyTab=2;storyConfirm=null;storyRender();return true;
  case 'storyNextBeat':storyPrologueNext();return true;
  case 'storySkip':storyPrologueFinish(true);return true;
  case 'storyConfirmNo':storyConfirm=null;storyRender();return true;
  case 'storyConfirmYes':{const c=storyConfirm;storyConfirm=null;if(c)storyLaunch(c.hero,c.zone,c.kind);return true}
  case 'storyFire0':storyCampfirePick(0);return true;
  case 'storyFire1':storyCampfirePick(1);return true;
  case 'storyFire2':storyCampfirePick(2);return true;
  case 'storyEndClose':storyEndClose();return true;
  case 'storyReplayEnd':if(storyState.ending){storyEndReplay=true;storyShowEnding(storyEndRace)}return true;
  case 'storyBondNext':storyBondNext();return true;
  case 'storyBondSkip':storyBondSkip();return true;
  case 'storyBondClose':storyBondClose();return true;
  case 'storyTrueEnd':if(storyState.trueEnd)storyShowTrueEnding(true);return true;
 }
 let m=a.match(/^storyHero:([0-3])$/);
 if(m){storySelHero=+m[1];storyRender();return true}
 m=a.match(/^storyGo:([0-3]):([0-5]):([sde])$/);
 if(m){storyRequestLaunch(+m[1],+m[2],m[3]);return true}
 m=a.match(/^storyReplay:([0-3])$/);
 if(m){storyPrologueOpen(+m[1],true);return true}
 m=a.match(/^storyReplayEnd:([0-3])$/);
 if(m){if(storyState.ending){storyEndReplay=true;storyShowEnding(+m[1])}return true}
 m=a.match(/^storyClaimMain:([0-6])$/);
 if(m){storyClaimMain(+m[1]);return true}
 m=a.match(/^storyClaimBounty:([a-z]+)$/);
 if(m){storyClaimBounty(m[1]);return true}
 m=a.match(/^storyBondPick:([01])$/);
 if(m){storyBondPick(+m[1]);return true}
 m=a.match(/^storyBondOpen:([0-3]-[0-3]):([1-3])$/);
 if(m){storyBondOpenFromCodex(m[1],+m[2]);return true}
 return false;
}

storyLoad();

// ── 인연 영구 성장 — world.js·combat.js·survival.js를 고치지 않고 이 층에서 감싼다 ──
// values()는 한 번 부를 때마다 원래 계산(metaApply 포함) 뒤에 인연 보너스를 딱 한 번 얹는다.
(function storyBondLayer(){
 const baseValues=typeof values==='function'?values:null;
 if(baseValues){
  values=function(){
   const a=baseValues.apply(this,arguments);
   if(a&&storyState)storyBondApply(a);
   return a;
  };
 }
 const baseXp=typeof metaXpBonus==='function'?metaXpBonus:null;      // 서연×들불 · 경험치 +5%/등급
 if(baseXp)metaXpBonus=function(){return baseXp.apply(this,arguments)+storyBondRank('0-2')*5};
 const baseMag=typeof metaMagnet==='function'?metaMagnet:null;      // 들불×사야 · 구슬 반경 +8px/등급
 if(baseMag)metaMagnet=function(){return baseMag.apply(this,arguments)+storyBondRank('2-3')*8};
})();

// ── 표시 버전(4.6.1) — 표시 판 번호만 올린다(컷씬 자산 캐시 STORY_CUT_VER=4.2.3은 그대로) ──
(function storyVersionLayer(){
 try{
  if(typeof title==='function'){
   const base=title;
   title=function(){const r=base.apply(this,arguments);try{const v=document.querySelector('.version');if(v)v.textContent='4.6.1'}catch(e){}return r};
  }
 }catch(e){}
 try{
  let api;
  Object.defineProperty(window,'HangyeseonV4',{configurable:true,enumerable:true,
   get(){return api},
   set(v){api=(v&&typeof v==='object')?Object.freeze(Object.assign({},v,{version:'4.6.1'})):v}});
 }catch(e){}
})();
