const HEROES=[
 {name:'서린',race:'인간',symbol:'刃',body:'#242e31',accent:'#e0b978',max:112,speed:230,atk:15,range:92,skill:'절맥',ult:'일섬 · 천단',passive:'황금 예고 패링 / 니름 절단',desc:'빠른 검격. 절맥은 시전·연결을 끊고, 성공 패링은 무너뜨린다.'},
 {name:'무겸',race:'철조 거인',symbol:'鐵',body:'#655b43',accent:'#d5b573',max:155,speed:185,atk:22,range:100,skill:'별철 파쇄',ult:'산맥 붕괴',passive:'갑주 파괴 / 물 공포',desc:'중량 타격. 파쇄로 방패·갑옷 제거. 물에서는 속도·기력이 감소.'},
 {name:'해랑',race:'불도깨비',symbol:'火',body:'#794036',accent:'#ff8c50',max:100,speed:245,atk:13,range:120,skill:'불꽃 증발',ult:'홍련 난무',passive:'불꽃 / 물 증발 / 피 공포',desc:'불꽃으로 물 웅덩이와 재생을 태운다. 피 웅덩이에서는 위축.'},
 {name:'연소',race:'비늘족',symbol:'水',body:'#376e68',accent:'#8bf1df',max:105,speed:230,atk:15,range:98,skill:'니름 결속',ult:'심연의 혈맥',passive:'물·피 가속 / 재생 / 불 취약',desc:'물과 피에서 빠르게 회복. 니름으로 적들을 묶어 피해를 공유.'}
];
const ENEMIES={
 wolf:{name:'흑갈 늑대',hp:49,dmg:12,speed:145,reach:65,kind:'dash',color:'#848c7c'},
 husk:{name:'재의 병사',hp:65,dmg:14,speed:90,reach:70,kind:'slash',color:'#826b50'},
 guard:{name:'청동 방벽',hp:114,dmg:20,speed:66,reach:83,kind:'slam',armor:56,color:'#c4ab75'},
 whisper:{name:'니름 무녀',hp:75,dmg:15,speed:78,reach:250,kind:'cast',color:'#b7a2d4'},
 scale:{name:'재생 비늘병',hp:96,dmg:17,speed:108,reach:78,kind:'slash',regen:5,color:'#53a99a'},
 flame:{name:'화문 사제',hp:86,dmg:19,speed:75,reach:235,kind:'fire',color:'#d67e5e'},
 mini:{name:'철비늘 도살자',hp:265,dmg:23,speed:90,reach:112,kind:'slam',armor:100,boss:true,color:'#bd9b65'},
 b1:{name:'고개의 무명장군',hp:430,dmg:24,speed:99,reach:120,kind:'boss',armor:95,boss:true,color:'#c2af7e'},
 b2:{name:'달을 삼킨 수문장',hp:550,dmg:24,speed:117,reach:120,kind:'boss',regen:3,boss:true,color:'#73c5bb'},
 b3:{name:'흑령 · 맹세를 먹는 자',hp:750,dmg:28,speed:127,reach:132,kind:'boss',armor:125,regen:3,boss:true,color:'#de8064'}
};
const ROOMS=[
 {act:1,name:'길 잃은 고개',biome:'forest',waves:[['wolf','husk'],['wolf','wolf','husk']],hint:'황금 예고는 패링, 붉은 예고는 회피. 서린의 패링을 익히세요.'},
 {act:1,name:'청동 군도의 잔해',biome:'forest',waves:[['guard','husk'],['guard','wolf','wolf'],['guard','husk']],hint:'방벽은 일반 공격 완전 차단. 무겸의 파쇄로 갑주를 깨세요.'},
 {act:1,name:'죽은 사당',biome:'shrine',waves:[['whisper','husk','husk'],['whisper','guard','wolf'],['whisper','husk','wolf']],hint:'보랏빛 니름 연결은 치유막. 서린의 절맥 또는 패링으로 끊으세요.'},
 {act:1,name:'별철의 문지기',biome:'shrine',waves:[['mini','wolf'],['guard','whisper']],hint:'도살자의 붉은 범위 공격은 패링 불가. 회피 후 파쇄!'},
 {act:1,name:'무명의 능선',biome:'shrine',waves:[['b1']],hint:'보스의 갑주를 부수고 2페이즈에는 붉은 충격파를 넘으세요.'},
 {act:2,name:'물안개 나루',biome:'river',waves:[['scale','husk'],['scale','whisper','wolf'],['scale','scale']],hint:'해랑의 불꽃이 재생을 정지시키고 물을 증발시킵니다.'},
 {act:2,name:'잠긴 석문',biome:'river',waves:[['guard','scale','scale'],['flame','whisper','scale'],['guard','flame','scale']],hint:'무겸은 물에서 느려집니다. 해랑으로 증발하거나 연소로 교체하세요.'},
 {act:2,name:'핏빛 여울',biome:'blood',waves:[['flame','husk','wolf'],['scale','guard','flame'],['flame','wolf','scale']],hint:'연소는 피·물에서 재생, 불에 취약. 해랑은 피에서 위축됩니다.'},
 {act:2,name:'수문장의 밤',biome:'river',waves:[['b2','whisper']],hint:'수문장의 재생을 불꽃으로 멈추고, 니름 시전은 절맥으로 끊으세요.'},
 {act:3,name:'붉은 재의 길',biome:'blood',waves:[['flame','guard','whisper'],['flame','scale','wolf','husk'],['whisper','guard','scale']],hint:'적을 묶어 피해를 공유하는 연소의 니름 결속을 활용하세요.'},
 {act:3,name:'파편의 전당',biome:'shrine',waves:[['mini','scale'],['guard','whisper','flame','wolf'],['mini','wolf','scale']],hint:'교체 타격은 패링·위기 회피 직후 강화됩니다.'},
 {act:3,name:'잿빛 맹세',biome:'blood',waves:[['b3','whisper']],hint:'갑주, 치유막, 재생을 모두 공략해야 합니다. 네 종족의 힘을 하나로.'}
];
const RELICS=[
 {name:'부서진 별철',glyph:'鐵',desc:'모든 공격 피해 +18%',key:'power',value:.18},
 {name:'달빛 매듭',glyph:'月',desc:'패링 가능 시간 +0.12초',key:'parry',value:.12},
 {name:'산비늘',glyph:'山',desc:'모든 최대 체력 +20, 즉시 회복',key:'hp',value:20},
 {name:'항아리의 숨',glyph:'風',desc:'회피 재사용 대기 -0.12초',key:'dodge',value:.12},
 {name:'청록의 호부',glyph:'水',desc:'기술 재사용 대기 -12%',key:'cool',value:.12},
 {name:'피지 않는 불씨',glyph:'火',desc:'필살기 충전량 +25%',key:'rage',value:.25},
 {name:'흰 사슴의 길',glyph:'鹿',desc:'이동 속도 +8%',key:'speed',value:.08},
 {name:'검은 소금',glyph:'鹽',desc:'받는 피해 -10%',key:'resist',value:.10}
];
