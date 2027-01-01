/* ═══════════════════════════════════════════════════════════════
   《한계선 — 해를 가린 왕》 데이터
   하데스식 룸 클리어 액션 · 수묵 · 한지 · 주홍 인장
   에셋은 ../hangyeseon/assets/ 를 상대경로로 재활용한다.
   ═══════════════════════════════════════════════════════════════ */
const ASSET = '../hangyeseon/assets/';

const SHEETS = {
  hero:   { src: 'art/hero.webp',   cols: 4, rows: 4 },
  enemy:  { src: 'art/enemy.webp',  cols: 4, rows: 4 },
  fiends: { src: 'art/fiends.webp', cols: 4, rows: 4 },
  boss:   { src: 'art/boss.webp',   cols: 3, rows: 3 },
  vfx:    { src: 'art/ink-combat-vfx.webp', cols: 4, rows: 4 }
};

/* 수묵 전투 VFX 시트(4×4 · 320px 셀) 시퀀스 */
const VFX_SEQ = {
  justDash: { frames: [0, 1, 2, 3],          durs: [35, 45, 55, 85],   ax: 0.80, ay: 0.50, rot: true },
  eliteRing:{ frames: [4, 5, 6, 7],          progress: true,           ax: 0.50, ay: 0.50 },
  reward:   { frames: [12, 13, 14, 15],      durs: [65, 100, 145, 210], ax: 0.50, ay: 0.8625 }
};

/* ── v1.1.0 수묵 아트 시트 (hangyeseon-hades/assets/art/, 'v11:' 접두는 로컬 경로) ── */
const HADES_ART = {
  slashes:   'v11:hades-slashes.webp',
  doors:     'v11:hades-doors.webp',
  telegraph: 'v11:hades-telegraph.webp'
};

const IMAGE_LIST = [
  'art/hero.webp', 'art/enemy.webp', 'art/fiends.webp', 'art/boss.webp', 'art/ink-combat-vfx.webp',
  'art/hero-select-0.webp', 'art/hero-select-1.webp', 'art/hero-select-2.webp', 'art/hero-select-3.webp',
  'art/zones/marsh.webp', 'art/zones/belfry.webp', 'art/zones/fort.webp',
  'art/zones/cloister.webp', 'art/zones/heart.webp', 'art/zones/altar.webp', 'art/zones/canopy.webp',
  HADES_ART.slashes, HADES_ART.doors, HADES_ART.telegraph
];

/* hades-vfx.json 로딩 실패 시 폴백 (좌표·anchor·권장 크기는 JSON과 동일)
   각 항목: [x, y, w, h, anchorX, anchorY, recW, recH, ref?] */
const ART_FRAMES_FALLBACK = {
  slashes: {
    'seoyeon-1': [0, 0, 320, 320, 0.2625, 0.496875, 172, 172],
    'seoyeon-2': [320, 0, 320, 320, 0.50625, 0.496875, 200, 200],
    'seoyeon-3': [640, 0, 320, 320, 0.496875, 0.5, 228, 228],
    'seoyeon-wave': [960, 0, 320, 320, 0.515625, 0.5, 234, 234],
    'ureuk-smash': [0, 320, 320, 320, 0.496875, 0.778125, 176, 176],
    'ureuk-wave': [320, 320, 320, 320, 0.496875, 0.7375, 252, 252],
    'deulbul-burst': [640, 320, 320, 320, 0.5, 0.5875, 180, 180],
    'saya-cross': [960, 320, 320, 320, 0.509375, 0.43125, 168, 168],
    'strike': [0, 640, 320, 320, 0.50625, 0.490625, 72, 72],
    'shards': [320, 640, 320, 320, 0.49375, 0.503125, 94, 94],
    'splash': [640, 640, 320, 320, 0.225, 0.665625, 106, 106],
    'fissure': [960, 640, 320, 320, 0.496875, 0.4875, 148, 148],
    'seoyeon-seal': [0, 960, 320, 320, 0.4625, 0.528125, 384, 384],
    'ureuk-seal': [320, 960, 320, 320, 0.503125, 0.665625, 350, 350],
    'deulbul-seal': [640, 960, 320, 320, 0.496875, 0.50625, 338, 338],
    'saya-seal': [960, 960, 320, 320, 0.496875, 0.496875, 328, 328]
  },
  doors: {
    'north': [0, 0, 512, 410, 0.498047, 0.870732, 224, 179],
    'east': [512, 0, 512, 410, 0.638672, 0.780488, 196, 156],
    'eclipse-gate': [0, 410, 512, 410, 0.498047, 0.868293, 264, 210],
    'clear': [512, 410, 512, 410, 0.5, 0.5, 272, 217],
    'fire': [2, 820, 204, 204, 0.5, 0.5, 58, 58],
    'thunder': [206, 820, 204, 204, 0.5, 0.5, 58, 58],
    'frost': [410, 820, 204, 204, 0.5, 0.5, 58, 58],
    'bloodwind': [614, 820, 204, 204, 0.5, 0.5, 58, 58],
    'recovery': [818, 820, 204, 204, 0.5, 0.5, 58, 58]
  },
  telegraph: {
    'charge': [0, 0, 512, 512, 0.052734, 0.5, 328, 328, { len: 467, w: 110 }],
    'cleave': [512, 0, 512, 512, 0.074219, 0.519531, 236, 236, { radius: 432, half: 0.6283 }],
    'slam': [0, 512, 512, 512, 0.5, 0.5, 232, 232, { radius: 229 }],
    'eclipse': [512, 512, 512, 512, 0.5, 0.5, 348, 348, { radius: 235 }]
  }
};

/* 은총 테마 → doors 시트의 인장 아이콘 id (없는 테마는 글자 인장 폴백) */
const THEME_ICON = { flame: 'fire', thunder: 'thunder', frost: 'frost', blood: 'bloodwind', heal: 'recovery' };

/* ── 4인 플레이어블 ─────────────────────────────────────────── */
const HEROES = [
  {
    id: 'seoyeon', name: '서연', role: '인간 검사', seal: '劍', row: 0,
    short: '빠른 환도 3연타 · 3타 검기 파동',
    line: '빠른 환도로 세 번 베고, 마지막 일격에 검기 파동이 적을 관통한다.',
    sigilName: '적혈 일섬', sigilLine: '전방을 붉게 가르는 한 점의 참격',
    voice: 'hero_0.mp3', portrait: 'art/hero-select-0.webp',
    color: '#efe7d6', atkGlyph: '斬', sigilGlyph: '血',
    hp: 100, speed: 258,
    combo: [
      { dur: 0.19, wind: 0.055, dmg: 13, range: 86, arc: 1.18, knock: 70,  step: 7,  fsx: 'slash' },
      { dur: 0.19, wind: 0.055, dmg: 14, range: 88, arc: 1.22, knock: 85,  step: 7,  fsx: 'slash' },
      { dur: 0.36, wind: 0.09,  dmg: 27, range: 114, arc: 1.72, knock: 220, step: 13, fsx: 'slash', heavy: true,
        wave: { dmg: 20, speed: 660, range: 540, width: 56 } }
    ],
    sigil: { kind: 'slash', name: '적혈 일섬', glyph: '血', dmg: 60, range: 315, arc: 1.45, knock: 260 }
  },
  {
    id: 'uryuk', name: '우륵', role: '레콘 거인', seal: '槌', row: 1,
    short: '묵직한 철퇴 2연타 · 대지 분쇄',
    line: '느리지만 무거운 두 방. 두 번째 철퇴가 대지를 갈라 적을 띄우고 기절시킨다.',
    sigilName: '천지 개벽', sigilLine: '발밑을 뒤집는 거대한 충격',
    voice: 'hero_1.mp3', portrait: 'art/hero-select-1.webp',
    color: '#d18b5f', atkGlyph: '碎', sigilGlyph: '破',
    hp: 150, speed: 202,
    combo: [
      { dur: 0.34, wind: 0.125, dmg: 24, range: 100, arc: 1.5, knock: 150, step: 8, fsx: 'blunt' },
      { dur: 0.52, wind: 0.19,  dmg: 42, range: 124, arc: 1.9, knock: 360, step: 14, fsx: 'slam', heavy: true,
        slam: { radius: 124, offset: 36, dmg: 42, stun: 0.85, knock: 360 } }
    ],
    sigil: { kind: 'quake', name: '천지 개벽', glyph: '破', dmg: 75, radius: 248, stun: 1.5, knock: 430 }
  },
  {
    id: 'deulbul', name: '들불', role: '도깨비 술사', seal: '火', row: 2,
    short: '도깨비불 부채꼴 3발 · 근접 폭발',
    line: '부채꼴 도깨비불 세 발을 뿌리고, 마지막 타격에 앞을 폭발시킨다.',
    sigilName: '불꽃 난무', sigilLine: '사방으로 터지는 도깨비불',
    voice: 'hero_2.mp3', portrait: 'art/hero-select-2.webp',
    color: '#e07a3a', atkGlyph: '焰', sigilGlyph: '炎',
    hp: 96, speed: 226,
    combo: [
      { dur: 0.23, wind: 0.06, dmg: 8, range: 70, arc: 1.3, knock: 40, step: 4, fsx: 'fire',
        fire: { count: 3, spread: 0.44, dmg: 11, speed: 540, life: 0.85, radius: 13 } },
      { dur: 0.23, wind: 0.06, dmg: 8, range: 70, arc: 1.3, knock: 40, step: 4, fsx: 'fire',
        fire: { count: 3, spread: 0.44, dmg: 11, speed: 540, life: 0.85, radius: 13 } },
      { dur: 0.38, wind: 0.1, dmg: 15, range: 94, arc: 1.55, knock: 150, step: 8, fsx: 'fire', heavy: true,
        burst: { radius: 94, offset: 42, dmg: 26 },
        fire: { count: 3, spread: 0.52, dmg: 11, speed: 560, life: 0.9, radius: 13 } }
    ],
    sigil: { kind: 'firestorm', name: '불꽃 난무', glyph: '炎', dmg: 16 }
  },
  {
    id: 'saya', name: '사야', role: '나가 암살자', seal: '刃', row: 3,
    short: '초고속 쌍단검 4연타 · 출혈',
    line: '눈보다 빠른 네 번의 칼날. 베인 적은 출혈하며 말라간다.',
    sigilName: '그림자 참격', sigilLine: '그림자처럼 여섯 번 스쳐 지나간다',
    voice: 'hero_3.mp3', portrait: 'art/hero-select-3.webp',
    color: '#9fc4a8', atkGlyph: '影', sigilGlyph: '影',
    hp: 90, speed: 288,
    combo: [
      { dur: 0.125, wind: 0.038, dmg: 9,  range: 78, arc: 1.35, knock: 30,  step: 6,  fsx: 'slash', bleed: 1 },
      { dur: 0.125, wind: 0.038, dmg: 9,  range: 78, arc: 1.35, knock: 30,  step: 6,  fsx: 'slash', bleed: 1 },
      { dur: 0.135, wind: 0.038, dmg: 10, range: 80, arc: 1.4,  knock: 40,  step: 6,  fsx: 'slash', bleed: 1 },
      { dur: 0.30,  wind: 0.075, dmg: 21, range: 106, arc: 1.85, knock: 200, step: 13, fsx: 'slash', heavy: true, bleed: 1 }
    ],
    sigil: { kind: 'shadow', name: '그림자 참격', glyph: '影', dmg: 30, hits: 6 }
  }
];

/* ── 은총 테마 ──────────────────────────────────────────────── */
const THEMES = {
  flame:   { key: 'flame',   name: '화염 은총',     glyph: '火', color: '#c9553a', boons: ['flameTrail', 'emberBurst', 'blazingEdge'] },
  thunder: { key: 'thunder', name: '뇌전 은총',     glyph: '雷', color: '#8fb6cf', boons: ['chainLightning', 'stormDash', 'thunderEcho'] },
  frost:   { key: 'frost',   name: '서리 은총',     glyph: '氷', color: '#a9c8cf', boons: ['frostCounter', 'glacialStrike', 'iceArmor'] },
  blood:   { key: 'blood',   name: '혈풍 은총',     glyph: '血', color: '#c8483a', boons: ['bloodEdge', 'soulHarvest', 'thornMail'] },
  gale:    { key: 'gale',    name: '질풍 은총',     glyph: '風', color: '#b3ad9a', boons: ['doubleSeal', 'shatterEcho', 'longWind', 'galeBlade', 'undyingSeal'] },
  heal:    { key: 'heal',    name: '체력 회복',     glyph: '休', color: '#9eb98f', boons: [] },
  boss:    { key: 'boss',    name: '수문장 보스방', glyph: '王', color: '#d8d0be', boons: [] }
};

/* ── 규칙을 바꾸는 은총 17종 ─────────────────────────────────── */
const BOONS = [
  /* 화염 */
  { id: 'flameTrail',  theme: 'flame',   name: '화염 궤적',   glyph: '火',
    desc: '대시한 자리에 불길이 남아, 0.6초 뒤 터지며 주변을 태운다. (피해 26)' },
  { id: 'emberBurst',  theme: 'flame',   name: '잿불 폭발',   glyph: '爆',
    desc: '콤보 막타가 적을 맞히면 불꽃이 터져 주변을 함께 태운다. (반경 86, 피해 18)' },
  { id: 'blazingEdge', theme: 'flame',   name: '불타는 칼날', glyph: '焰',
    desc: '모든 공격이 적을 2.5초 동안 태운다. (초당 6 피해)' },
  /* 뇌전 */
  { id: 'chainLightning', theme: 'thunder', name: '연쇄 뇌전', glyph: '霆',
    desc: '콤보 막타가 적을 맞히면 번개가 적 3명을 연쇄로 내리친다. (각 16 피해)' },
  { id: 'stormDash',   theme: 'thunder', name: '번개 대시',   glyph: '電',
    desc: '대시가 통과한 적을 0.9초 감전시켜 멈춰 세운다. (피해 +6)' },
  { id: 'thunderEcho', theme: 'thunder', name: '폭뢰의 메아리', glyph: '鳴',
    desc: '적이 쓰러진 자리에서 0.4초 뒤 뇌격이 떨어진다. (반경 74, 피해 20)' },
  /* 서리 */
  { id: 'frostCounter',  theme: 'frost', name: '서리 반격',   glyph: '霜',
    desc: '완벽 회피 순간, 주변의 적을 1.5초 동안 얼려 멈춘다.' },
  { id: 'glacialStrike', theme: 'frost', name: '빙결 참격',   glyph: '氷',
    desc: '콤보 막타가 적을 1.2초 얼려 둔화시키고, 받는 피해를 20% 늘린다.' },
  { id: 'iceArmor',      theme: 'frost', name: '서릿발 갑주', glyph: '雪',
    desc: '피격 순간 주변 적을 0.6초 얼린다. (3초마다 한 번)' },
  /* 혈풍 */
  { id: 'bloodEdge',  theme: 'blood', name: '혈흔 참격', glyph: '血',
    desc: '체력이 50% 이하일 때 공격이 1.6배가 되고, 가한 피해의 30%를 흡혈한다.' },
  { id: 'soulHarvest', theme: 'blood', name: '영혼 수확', glyph: '魂',
    desc: '적을 처치하면 체력 6%와 인장 게이지 18%를 얻는다.' },
  { id: 'thornMail',  theme: 'blood', name: '가시 갑주', glyph: '棘',
    desc: '피격 시 반격 충격파로 주변을 날려버린다. (반경 112, 피해 22)' },
  /* 질풍 */
  { id: 'doubleSeal',  theme: 'gale', name: '이중 인장',   glyph: '印',
    desc: '인장기가 두 번 연속 발동하고, 인장 게이지 충전이 30% 빨라진다.' },
  { id: 'shatterEcho', theme: 'gale', name: '파쇄의 울림', glyph: '碎',
    desc: '적을 벽으로 내던지면 추가 피해 45와 기절을 준다.' },
  { id: 'longWind',    theme: 'gale', name: '검풍 확산',   glyph: '風',
    desc: '공격 사거리 +45%, 막타마다 관통하는 검풍이 뻗어 나간다.' },
  { id: 'galeBlade',   theme: 'gale', name: '질풍 연타',   glyph: '疾',
    desc: '공격 속도 +35%, 이동 속도 +20%. 손이 바빠진다.' },
  { id: 'undyingSeal', theme: 'gale', name: '불멸의 인',   glyph: '不',
    desc: '방마다 한 번, 치명 피해를 버티고 주위를 폭발시킨다. (반경 132, 피해 40)' }
];
const BOON_BY_ID = {};
BOONS.forEach(b => { BOON_BY_ID[b.id] = b; });

/* ── 적 (정예 8종) ──────────────────────────────────────────── */
const ENEMIES = {
  hound: {
    name: '굶주린 사냥개', sheet: 'enemy', cell: 1, hp: 34, speed: 162, r: 15, h: 62,
    ai: 'rush', tele: 0.62, cd: [0.95, 1.45],
    atk: { kind: 'dash', len: 236, w: 46, speed: 530, dmg: 12, recover: 0.78 }
  },
  swordsman: {
    name: '떠돌이 검객', sheet: 'enemy', cell: 4, hp: 46, speed: 114, r: 16, h: 74,
    ai: 'melee', tele: 0.68, cd: [0.85, 1.35],
    atk: { kind: 'sector', arc: 0.92, radius: 86, dmg: 13, recover: 0.72 }
  },
  shield: {
    name: '화염 방패 무사', sheet: 'enemy', cell: 7, hp: 76, speed: 82, r: 19, h: 80,
    ai: 'melee', guard: true, tele: 0.86, cd: [1.05, 1.55],
    atk: { kind: 'sector', arc: 0.84, radius: 86, dmg: 16, recover: 0.95 }
  },
  archer: {
    name: '핏빛 궁수', sheet: 'enemy', cell: 6, hp: 30, speed: 102, r: 15, h: 74,
    ai: 'ranged', keep: [240, 345], tele: 0.74, cd: [1.3, 1.9],
    atk: { kind: 'fan', count: 3, spread: 0.34, speed: 430, dmg: 8, recover: 0.85 }
  },
  shaman: {
    name: '그림자 주술사', sheet: 'enemy', cell: 2, hp: 36, speed: 86, r: 15, h: 78,
    ai: 'ranged', keep: [230, 330], tele: 0.82, cd: [1.4, 2.0],
    atk: { kind: 'fan', count: 2, spread: 0.24, speed: 235, dmg: 10, orb: true, recover: 0.95 }
  },
  brute: {
    name: '도끼 거한', sheet: 'enemy', cell: 3, hp: 120, speed: 74, r: 23, h: 94,
    ai: 'brute', tele: 1.0, cd: [1.5, 2.1],
    atk: { kind: 'circle', radius: 106, offset: 52, dmg: 22, recover: 1.15, eliteRing: true }
  },
  serpent: {
    name: '독사 암살자', sheet: 'enemy', cell: 8, hp: 42, speed: 154, r: 16, h: 74,
    ai: 'melee', tele: 0.55, cd: [0.9, 1.3],
    atk: { kind: 'dash', len: 182, w: 40, speed: 610, dmg: 11, recover: 0.7 }
  },
  reaper: {
    name: '낫 그림자', sheet: 'fiends', cell: 8, hp: 62, speed: 152, r: 17, h: 78,
    ai: 'blink', tele: 0.72, cd: [1.2, 1.7],
    atk: { kind: 'sector', arc: 1.05, radius: 102, dmg: 15, recover: 0.85 }
  }
};

/* ── 최종 보스: 해를 가린 왕 ────────────────────────────────── */
const BOSS = {
  name: '해를 가린 왕', sheet: 'boss', row: 1, cols: 3, rows: 3,
  hp: 1500, r: 52, h: 252
};

/* ── 8방 구성 ───────────────────────────────────────────────── */
const ROOMS = [
  { n: 1, name: '옛 수렁',      zone: 'marsh',    enemies: [{ t: 'hound' }, { t: 'swordsman' }, { t: 'swordsman' }, { t: 'hound' }, { t: 'shaman' }] },
  { n: 2, name: '잿빛 종루',    zone: 'belfry',   enemies: [{ t: 'hound' }, { t: 'archer' }, { t: 'swordsman' }, { t: 'shaman' }, { t: 'hound' }] },
  { n: 3, name: '무너진 성채',  zone: 'fort',     enemies: [{ t: 'swordsman' }, { t: 'shield' }, { t: 'shield' }, { t: 'archer' }, { t: 'shaman' }, { t: 'hound' }] },
  { n: 4, name: '물의 회랑',    zone: 'cloister', enemies: [{ t: 'serpent' }, { t: 'serpent' }, { t: 'shield' }, { t: 'archer' }, { t: 'brute' }] },
  { n: 5, name: '붉은 나무 뜰', zone: 'heart',    enemies: [{ t: 'reaper' }, { t: 'hound' }, { t: 'shaman' }, { t: 'archer' }, { t: 'brute' }, { t: 'swordsman' }] },
  { n: 6, name: '달 아래 회랑', zone: 'cloister', tint: 'rgba(38,30,44,0.28)', enemies: [{ t: 'reaper' }, { t: 'reaper' }, { t: 'shield' }, { t: 'brute' }, { t: 'archer' }, { t: 'shaman' }] },
  { n: 7, name: '왕의 문턱',    zone: 'altar',    enemies: [{ t: 'brute' }, { t: 'brute' }, { t: 'shield' }, { t: 'shield' }, { t: 'reaper' }, { t: 'serpent' }] },
  { n: 8, name: '해를 가린 왕', zone: 'altar',    boss: true }
];

/* ── 전투 튜닝 ──────────────────────────────────────────────── */
const TUNING = {
  DASH_DIST: 158,
  DASH_DUR: 0.16,
  DASH_CD: 1.05,
  PERFECT_SLOW_T: 0.38,
  PERFECT_SLOW_SCALE: 0.18,
  PERFECT_HITSTOP: 0.05,
  SLOWMO_ROOMCLEAR_T: 0.35,
  SLOWMO_ROOMCLEAR_SCALE: 0.22,
  HITSTOP_LIGHT: 0.03,
  HITSTOP_HEAVY: 0.055,
  SIGIL_MAX: 100,
  HEAL_DOOR_PCT: 0.35
};
