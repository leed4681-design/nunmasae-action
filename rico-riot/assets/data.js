const DATA={
 W:360,H:550,R:8,
 colors:{glass:'#8ff4d4',armor:'#a79bff',gold:'#ffd27b',mine:'#ff687e',prism:'#66a5ff',boss:'#ff9bd3',mirror:'#79d7fe',surge:'#fb9479',repair:'#8ded91'},
 upgrades:[
 {id:'burst',name:'파편 폭발',symbol:'✹',desc:'파괴 시 폭발 50px 피해 1. 레벨당 범위 +10px.',type:'공격',max:3},
 {id:'twin',name:'쌍둥이 구슬',symbol:'◉',desc:'발사 시 복제 공 1개 추가. 더 많은 충돌!',type:'공격',max:2},
 {id:'pierce',name:'관통 렌즈',symbol:'◇',desc:'매 발사 처음 2회 충돌은 반사 대신 관통.',type:'공격',max:3},
 {id:'flux',name:'플럭스 배터리',symbol:'ϟ',desc:'최대 플럭스 +1, 즉시 플럭스 2 충전.',type:'기동',max:3},
 {id:'long',name:'가속 코어',symbol:'↟',desc:'발사 시간 +0.45초. 이동 속도 +6%.',type:'기동',max:3},
 {id:'power',name:'압축 탄두',symbol:'⬟',desc:'공의 기본 충돌 피해 +1.',type:'공격',max:3},
 {id:'shield',name:'비상 수리',symbol:'✚',desc:'선체 최대치 +1, 체력 2 회복.',type:'생존',max:3},
 {id:'combo',name:'황금 회로',symbol:'✧',desc:'콤보당 점수 증가량 +20%.',type:'점수',max:3},
 {id:'magnet',name:'자력 증폭',symbol:'⟲',desc:'리디렉트 때 근처 표적에 충격 피해 1.',type:'기동',max:3},
 {id:'bank',name:'벽의 공명',symbol:'↯',desc:'벽 반사·방향 전환 후 다음 충돌 피해 +2.',type:'공격',max:3},
 {id:'echo',name:'잔상 프로토콜',symbol:'⧉',desc:'매 샷 첫 리디렉트에 분열 1개. 레벨 2는 두 번.',type:'기동',max:2},
 {id:'critical',name:'레드라인 엔진',symbol:'⚠',desc:'선체 2 이하일 때 충돌 피해 +1, 점수 +30%.',type:'위험',max:2},
 {id:'salvage',name:'회수 회로',symbol:'♻',desc:'안전 폭발 3회마다 선체 1 회복 (Lv.2는 2회).',type:'생존',max:2},
 {id:'jackpot',name:'잭팟 증폭기',symbol:'★',desc:'잭팟 보너스 +50%, 구역 첫 잭팟 선체 회복.',type:'점수',max:2},
 {id:'key',name:'바스티온의 열쇠',symbol:'♜',desc:'미러는 첫 직격으로 개방, 바스티온 방패 파쇄량 2배.',type:'보스 유물',max:1,relic:'bastion'},
 {id:'loop',name:'리사이클 루프',symbol:'∞',desc:'한 샷에서 6개 파괴 시 플럭스 1, 12개 시 선체 1 회복.',type:'보스 유물',max:1,relic:'recycler'},
 {id:'crown',name:'프리즘 왕관',symbol:'♛',desc:'첫 프리즘을 파괴하면 분열 공이 2개 더 생성.',type:'보스 유물',max:1,relic:'eater'},
 {id:'overpower',name:'초과 출력',symbol:'⬢',desc:'무한 도전 전용. 충돌 피해 +1, 반복 선택 가능.',type:'무한',max:999,endless:true},
 {id:'repairkit',name:'예비 선체 회수',symbol:'✚',desc:'무한 도전 전용. 체력 3 회복, 플럭스 1 충전.',type:'무한',max:999,endless:true},
 {id:'cash',name:'금고 배당',symbol:'✦',desc:'무한 도전 전용. 구역 × 5,000점 즉시 획득.',type:'무한',max:999,endless:true}
 ],
 synergies:[
 {id:'cascade',name:'CASCADE',symbol:'✹',requires:['burst','salvage'],desc:'폭발 범위 +15, 안전 폭발 보상 강화'},
 {id:'swarm',name:'SWARM',symbol:'◉',requires:['twin','pierce'],desc:'분열 공 관통 +1, 첫 프리즘 충돌 강화'},
 {id:'warp',name:'WARP',symbol:'ϟ',requires:['bank','echo'],desc:'리디렉트 분열 공에 벽 공명 부여'},
 {id:'drive',name:'DRIVE',symbol:'↟',requires:['long','flux'],desc:'집중 시간 +0.25초, 발사 시간 +0.25초'},
 {id:'redline',name:'REDLINE',symbol:'⚠',requires:['critical','jackpot'],desc:'선체 2 이하에서 잭팟 시 추가 선체 회복'}
 ],
 sectors:[
 {name:'신입 금고',theme:'mint',desc:'프리즘으로 분열 콤보를 배워.',pressure:0},
 {name:'청동 격자',theme:'violet',desc:'장갑 표적과 황금 금고가 섞여 등장.',pressure:2},
 {name:'바스티온',theme:'cyan',desc:'벽 반사 또는 리디렉트로 방패 개방.',pressure:2},
 {name:'과열 회로',theme:'red',desc:'과열 표적이 살아남으면 다음 압력이 커진다.',pressure:5},
 {name:'편광 갤러리',theme:'blue',desc:'미러는 반사 또는 방향 전환으로 무력화.',pressure:6},
 {name:'리사이클러',theme:'green',desc:'보스는 회복한다. 연쇄 콤보로 회복을 봉쇄.',pressure:5},
 {name:'황금 광맥',theme:'gold',desc:'황금 금고가 늘어난다. 점수 폭발 기회.',pressure:7},
 {name:'붕괴 관문',theme:'red',desc:'압력이 최대. 위험한 표적부터 공략.',pressure:10},
 {name:'프리즘 이터',theme:'pink',desc:'분열 공은 약하다. 본체를 리디렉트해 공격.',pressure:8}
 ],
 contracts:[
 {id:'chain',name:'연쇄 전문가',desc:'한 샷에서 8콤보',goal:8},
 {id:'bank',name:'벽의 달인',desc:'벽 반사 후 5회 타격',goal:5},
 {id:'safe',name:'무결한 폭발',desc:'지뢰 안전 폭발 2회',goal:2},
 {id:'redirect',name:'궤적 조율사',desc:'리디렉트 3회',goal:3},
 {id:'vault',name:'금고 약탈자',desc:'황금 금고 3개 파괴',goal:3},
 {id:'kill',name:'완전 정화',desc:'표적 18개 파괴',goal:18}
 ],
 unlocked:[
 {id:'standard',name:'STANDARD',label:'균형형',desc:'초기 선체 5, 플럭스 1. 기본 기체.',threshold:0},
 {id:'glass',name:'GLASS',label:'유리 대포',desc:'선체 3, 처음부터 탄두 +1, 쌍둥이 구슬.',threshold:25000},
 {id:'volt',name:'VOLT',label:'전압 기체',desc:'선체 4, 플럭스 3, 자력 증폭.',threshold:65000}
 ]
};
