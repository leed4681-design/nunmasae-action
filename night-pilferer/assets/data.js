'use strict';
const DATA={
 tiles:{
  blade:{name:'은빛 단검',short:'공격',desc:'적에게 피해. 연속으로 모으면 훨씬 강해져요.',color:'#e9a28e',base:5},
  shield:{name:'황동 방패',short:'방어',desc:'이번 반격의 피해를 막아요.',color:'#9ad4dd',base:4},
  heal:{name:'약초 물약',short:'회복',desc:'잃은 체력을 회복해요.',color:'#a8d3a2',base:3},
  coin:{name:'왕국 주화',short:'보물',desc:'금화를 얻어요. 탈출하면 영구 보관!',color:'#e8c27c',base:5},
  chest:{name:'왕실 금고',short:'금고',desc:'큰 보물! 지나가면 경보가 1 올라요.',color:'#f5bf73',base:16},
  curse:{name:'저주의 두개골',short:'저주',desc:'밟으면 체력 2 감소. 폭탄으로 안전하게 제거!',color:'#c7a0df',base:2},
  bomb:{name:'화약탄',short:'폭발',desc:'주변 8칸 폭발! 단검·방패·금화 획득, 금고는 8금화, 저주 제거, 폭탄 연쇄. 물약·결정·부적은 사라져요.',color:'#efac7a',base:1},
  crystal:{name:'달의 결정',short:'결정',desc:'특기 충전 +1, 다음 공격·방어를 강화하는 달의 기운 +1.',color:'#e5bd73',base:1},
  feather:{name:'밤의 부적',short:'부적',desc:'모든 저주를 없애고 보물로 바꿔요. 연결한 저주 피해도 취소!',color:'#c6afed',base:1}
 },
 heroes:[
  {id:'thief',name:'붉은 망토',title:'초보 도굴꾼',desc:'균형형 · 기본 이동 6칸 · 체력 36',hp:36,limit:6,unlocked:0,passive:'방마다 첫 금고 금화 +8',skill:'연막 베기',skillDesc:'다음 경로 피해 +21, 방어 +8, 감시 무효.'},
  {id:'shadow',name:'검은 까마귀',title:'기민한 도굴꾼',desc:'이동 7칸 · 체력 29 · 연속 공격 보너스',hp:29,limit:7,unlocked:120,passive:'단검이 3개 이상 연속이면 추가 피해 +5',skill:'검은 날개',skillDesc:'다음 경로 피해 +28. 이동 초과의 체력·추가 경보 비용 없음.'},
  {id:'keeper',name:'왕실 파수꾼',title:'방패 전문가',desc:'이동 6칸 · 체력 43 · 방어 +1',hp:43,limit:6,unlocked:280,passive:'방패마다 방어 +1',skill:'철벽 반격',skillDesc:'다음 경로 방어 +24, 피해 +적 공격 절반.'}
 ],
 enemies:{
  ghost:{name:'잔향 도깨비',sprite:'ghost',hp:35,atk:8,desc:'3번째 턴에 기를 모으고 다음 턴 강한 공격.'},
  wolf:{name:'무덤 늑대',sprite:'wolf',hp:46,atk:10,desc:'2·5·8번째 턴에 물어뜯기(공격 +4).'},
  sentinel:{name:'잠든 파수병',sprite:'guardian',hp:60,atk:12,desc:'짝수 턴 방패 준비. 폭탄·단검 3연속으로 방패 파괴.'},
  moth:{name:'저주나방',sprite:'moth',hp:48,atk:11,desc:'반격 후 저주 타일을 남긴다.'},
  shade:{name:'달빛 망령',sprite:'shade',hp:66,atk:14,desc:'짝수 턴 추적 공격(공격 +5).'},
  mimic:{name:'탐욕의 모조 금고',sprite:'mimic',hp:61,atk:12,desc:'금고를 밟으면 반격 +4/개, 타일에서 금화 20 이상 획득 시 추가 +3. 처치하면 무효.'},
  mirror:{name:'거울의 사제',sprite:'mirror',hp:68,atk:13,desc:'3종류 이상 연결 또는 폭탄 사용 전까지 반사 방패 18.'},
  spore:{name:'포자의 가면',sprite:'spore',hp:63,atk:11,desc:'회복 효과의 절반을 흡수해 재생. 짝수 턴에는 약한 포자 폭풍.'},
  executioner:{name:'쇠사슬 집행자',sprite:'executioner',hp:77,atk:15,desc:'체력을 쓰며 이동 한계를 넘으면 초과 칸마다 반격 +3.'},
  wolfboss:{name:'묘지의 왕',sprite:'wolfboss',hp:105,atk:13,boss:true,desc:'절반에서 분노. 분노하면 감시 칸마다 반격 +5. 감시를 피해 공격하세요.'},
  guardianboss:{name:'황금 감시자',sprite:'guardianboss',hp:145,atk:16,boss:true,desc:'두꺼운 방패로 피해 흡수. 폭탄 또는 3연속 단검으로 파괴해야 철갑 반격을 막아요.'},
  mothboss:{name:'핏빛 달의 나방',sprite:'mothboss',hp:190,atk:18,boss:true,desc:'절반부터 저주를 밟으면 체력 흡수. 부적 또는 화약탄이 유효해요.'}
 },
 rooms:[
  ['crypt','ghost'],['crypt','wolf'],['crypt','sentinel'],['crypt','wolfboss'],
  ['garden','moth'],['garden','shade'],['garden','wolf'],['garden','guardianboss'],
  ['forge','sentinel'],['forge','moth'],['palace','shade'],['palace','mothboss']
 ],
 roomVariants:{2:['sentinel','mimic'],4:['moth','spore'],5:['shade','mirror'],6:['wolf','mimic'],8:['sentinel','executioner'],9:['moth','executioner'],10:['shade','mirror']},
 zone:{crypt:'매장된 왕국',garden:'잊힌 온실',forge:'붉은 대장간',palace:'달의 궁전'},
 zoneRules:{crypt:{name:'왕국의 금고',desc:'특수 위험 없음. 기본 규칙을 익혀요.'},garden:{name:'독 안개',desc:'반격할 때 저주가 하나씩 늘어나지만 물약은 회복 +1.'},forge:{name:'과열된 대장간',desc:'폭탄 피해 +4 · 폭발마다 경보 +1 · 방패 방어 +1.'},palace:{name:'달의 반사',desc:'3연속·폭탄 없이 공격하면 추가 방패 12가 피해를 흡수.'}},
 relics:[
  {id:'fang',sprite:'relic-fang',name:'늑대 송곳니',desc:'단검마다 피해 +2.',tag:'공격',val:2},
  {id:'plate',sprite:'relic-plate',name:'이중 갑옷',desc:'방패마다 방어 +2.',tag:'방어'},
  {id:'leaf',sprite:'relic-leaf',name:'살아 있는 뿌리',desc:'물약마다 회복 +2.',tag:'생존'},
  {id:'purse',sprite:'relic-purse',name:'황금 까마귀',desc:'주화마다 금화 +3.',tag:'보물'},
  {id:'oil',sprite:'relic-oil',name:'왕실 화약',desc:'폭탄마다 피해 +8, 더 자주 등장.',tag:'폭발'},
  {id:'step',sprite:'relic-step',name:'모래시계',desc:'기본 이동 가능 칸 +1.',tag:'이동'},
  {id:'blood',sprite:'relic-blood',name:'붉은 계약',desc:'저주 피해 대신 피해 6을 적에게 줍니다.',tag:'저주'},
  {id:'key',sprite:'relic-key',name:'가짜 마스터키',desc:'금고 경보 없음, 금화 +10.',tag:'보물'},
  {id:'rune',sprite:'relic-rune',name:'새벽의 깃털',desc:'4연속 달성 시 체력 +3. 저주도 가능.',tag:'연쇄'},
  {id:'moon',sprite:'relic-moon',name:'달의 심장',desc:'달의 기운 1개당 추가 피해 3→5, 추가 방어 1→2.',tag:'연쇄'},
  {id:'chain',sprite:'relic-chain',name:'쌍날의 서약',desc:'3연속 단검 보너스 피해 +8.',tag:'공격'},
  {id:'heart',sprite:'relic-heart',name:'왕의 심장',desc:'최대 체력 +9, 즉시 9 회복.',tag:'생존'},
  {id:'vault',sprite:'relic-vault',name:'보물의 향기',desc:'새로 채우는 타일에 금고가 더 많이 등장.',tag:'보물'},
  {id:'ward',sprite:'relic-ward',name:'파수꾼의 맹세',desc:'매 턴 방어 +3.',tag:'방어'},
  {id:'smoke',sprite:'relic-smoke',name:'연막 폭발',desc:'폭탄 하나마다 방어 +5.',tag:'폭발'},
  {id:'gamble',sprite:'relic-gamble',name:'도박사의 맹세',desc:'한계 초과 이동 체력 비용 3→1.',tag:'이동'},
  {id:'map',sprite:'relic-map',name:'달그림자 지도',desc:'경로마다 감시 칸 첫 1개의 반격을 무시.',tag:'잠입'},
  {id:'whisper',sprite:'relic-whisper',name:'침묵의 망토',desc:'금고·한계 초과 없이 턴을 끝내면 경보 -1. 낮은 경보(0~2)일 때 단검 경로 피해 +6.',tag:'잠입'},
  {id:'dance',sprite:'relic-dance',name:'은실의 구두',desc:'4종류 이상 섞어 연결하면 피해 +8, 방어 +4.',tag:'혼합'},
  {id:'parry',sprite:'relic-parry',name:'은거울 손잡이',desc:'방패로 시작하고 단검으로 끝내면 피해 +8, 방어 +6.',tag:'혼합'},
  {id:'compass',sprite:'relic-compass',name:'별빛 나침반',desc:'새로운 방에 들어갈 때 특기 충전 +1.',tag:'특기'},
  {id:'contract',sprite:'relic-contract',name:'사냥꾼의 인장',desc:'현상금 달성 시 금화 +8, 특기 충전 +1.',tag:'현상금'},
  {id:'vial',sprite:'relic-vial',name:'정화의 유리병',desc:'저주를 정화할 때마다 금화 +4, 회복 +1(최대 6).',tag:'정화'},
  {id:'short',sprite:'relic-short',name:'짧은 칼집',desc:'2~4칸 경로에 단검이 있으면 피해 +5, 방패가 있으면 방어 +5.',tag:'기동'}
 ],
 events:[
  {id:'merchant',name:'가면 상인',desc:'한밤의 상인이 장물을 물끄러미 바라봅니다. 가지고 있는 금화로 유물이나 약을 살 수 있어요.',sprite:'event-merchant',options:[{id:'relic',name:'비밀 유물 구매'},{id:'medicine',name:'약초 묶음'},{id:'leave',name:'조용히 지나가기'}]},
  {id:'shrine',name:'붉은 제단',desc:'제단은 피와 보물을 요구합니다. 무언가를 바치면 다른 것을 얻을 수 있어요.',sprite:'event-shrine',options:[{id:'blood',name:'피의 거래'},{id:'offering',name:'금화 공물'},{id:'leave',name:'제단에서 물러나기'}]},
  {id:'well',name:'달빛 우물',desc:'차가운 달빛이 통로의 경계를 흐립니다. 금화나 체력을 바쳐 힘을 얻어요.',sprite:'event-well',options:[{id:'cleanse',name:'경보를 씻어 내기'},{id:'moon',name:'달의 힘 끌어내기'},{id:'leave',name:'우물을 떠나기'}]},
  {id:'cache',name:'숨겨진 장물',desc:'낡은 석벽 뒤에 보물과 숨을 쉴 만한 공간이 있습니다. 욕심낼지, 회복할지 선택하세요.',sprite:'event-cache',options:[{id:'loot',name:'장물을 더 챙기기'},{id:'hide',name:'숨어서 숨 고르기'},{id:'leave',name:'들키기 전에 떠나기'}]}
 ],
 jobs:[
 {id:'first',name:'첫 장물 회수',desc:'방 2개 돌파 · 보물 25 이상 가지고 탈출',minKills:2,minGold:25,bonus:35,sprite:'chest'},
 {id:'royal',name:'왕실 장물',desc:'방 3개 돌파 · 보물 200 이상 가지고 탈출',minKills:3,minGold:200,bonus:85,sprite:'relic-purse'},
 {id:'quiet',name:'그림자 회수',desc:'방 4개 돌파 · 경보 3 이하에서 탈출',minKills:4,maxHeat:3,bonus:120,sprite:'relic-whisper'},
 {id:'spark',name:'폭발의 흔적',desc:'방 4개 돌파 · 화약탄 8개 폭발',minKills:4,minBombs:8,bonus:100,sprite:'relic-oil'},
 {id:'dance',name:'끊이지 않는 검무',desc:'방 4개 돌파 · 5연속 2회',minKills:4,minLongChains:2,bonus:130,sprite:'relic-chain'},
 {id:'hunter',name:'현상금 전문',desc:'방 5개 돌파 · 현상금 4회',minKills:5,minContracts:4,bonus:130,sprite:'relic-contract'},
 {id:'danger',name:'위험한 거래',desc:'방 5개 돌파 · 위험 금고 3회 진입',minKills:5,minRisk:3,bonus:180,sprite:'relic-blood'},
 {id:'warden',name:'수문장 사냥',desc:'수문장 1마리 격파 후 탈출',minBosses:1,bonus:80,sprite:'wolfboss'}
 ],
 masteries:[{id:'masterBlade',sprite:'relic-chain',name:'칼날 숙련',desc:'단검 1개당 피해 +1 (중첩)',tag:'공격'},{id:'masterShield',sprite:'relic-plate',name:'방패 숙련',desc:'방패 1개당 방어 +1 (중첩)',tag:'방어'},{id:'masterHeart',sprite:'relic-heart',name:'심장 숙련',desc:'최대 체력 +5, 즉시 5 회복 (중첩)',tag:'생존'},{id:'masterBomb',sprite:'relic-oil',name:'화약 숙련',desc:'폭탄당 피해 +5 (중첩)',tag:'폭발'},{id:'masterGold',sprite:'relic-purse',name:'금고 숙련',desc:'주화당 금화 +2 (중첩)',tag:'보물'}],
 synergies:[
  {ids:['fang','chain'],name:'쌍날 무도',desc:'단검 3연속 시 추가 피해 12',tag:'공격'},
  {ids:['plate','ward'],name:'철의 성채',desc:'턴마다 방어 +5',tag:'방어'},
  {ids:['purse','key'],name:'황금 손길',desc:'주화·금고 금화 +4',tag:'보물'},
  {ids:['oil','smoke'],name:'화약 폭풍',desc:'폭탄마다 피해 +10',tag:'폭발'},
  {ids:['blood','rune'],name:'흑마법의 계약',desc:'저주당 추가 피해 +8',tag:'저주'},
  {ids:['leaf','heart'],name:'불멸의 정원',desc:'물약마다 회복 +2',tag:'생존'},
  {ids:['map','whisper'],name:'그림자 행보',desc:'한계 이내 경로는 모든 감시 무시. 경보 0~2 단검 경로 추가 피해 +8',tag:'잠입'},
  {ids:['dance','parry'],name:'은빛 무도회',desc:'4종류 혼합과 방패→단검을 동시에 충족하면 추가 피해 +10',tag:'혼합'},
  {ids:['compass','moon'],name:'별자리',desc:'방 입장 시 특기 충전 추가 +1',tag:'특기'}
 ]
};
if(typeof module!=='undefined')module.exports=DATA;else globalThis.DATA=DATA;
