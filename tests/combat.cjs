const fs=require('fs'),vm=require('vm'),assert=require('assert');const make=()=>{const n={style:{},children:[],classList:{toggle(){}},textContent:'',hidden:false,addEventListener(){},querySelector(){return {style:{},classList:{toggle(){}},textContent:''}},setPointerCapture(){}};Object.defineProperty(n,'innerHTML',{set(v){this.children=Array.from({length:(v.match(/data-hero=/g)||[]).length},()=>make())}});n.firstElementChild={style:{}};n.getContext=()=>({});return n};
let seed=Number(process.env.SEED||9321);const math=Object.create(Math);math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const nodes={},ctx={console,document:{getElementById:(x)=>nodes[x]??=make()},localStorage:{getItem(){return null},setItem(){},removeItem(){}},performance:{now:()=>0},innerWidth:844,innerHeight:390,devicePixelRatio:1,addEventListener(){},requestAnimationFrame(){},Math:math,window:{}};vm.createContext(ctx);for(let file of ['dist/assets/data.js','dist/game.js']){let code=fs.readFileSync(fs.existsSync(file)?file:file.replace(/^dist\//,''),'utf8');if(file.endsWith('game.js'))code='const SFX={init(){},play(){},toggle(){}};'+code;vm.runInContext(code,ctx)}const run=(x)=>vm.runInContext(x,ctx);const check=(str,label)=>{assert(run(str),label);console.log('PASS '+label)};
run('start(true); stage=1;startRoom();spawnDelay=0;spawnWave();p.x=enemies[0].x;p.y=enemies[0].y;');
for(let i=0;i<3;i++){run('selected='+i+'; for(let i=0;i<25;i++){p.cd=0;p.stamina=100;action("attack")}');check('enemies[0].hp===enemies[0].max','basic attacks cannot bypass armor: '+i)}
run('selected=1;party[1].cd=0;action("skill")');check('enemies[0].armor===0 && enemies[0].hp<enemies[0].max','iron skill breaks armor and damages');
run('stage=5;startRoom();spawnDelay=0;spawnWave();p.x=enemies[0].x;p.y=enemies[0].y;selected=2;action("skill")');check('enemies[0].burn>0 && enemies[0].hp<enemies[0].max','fire inhibits regeneration');
run('stage=2;startRoom();spawnDelay=0;spawnWave();let witch=enemies[0];witch.pattern="cast";witch.warn="violet";resolveAttack(witch);');check('enemies[1].shield>0','nirem shields allies');run('selected=0;p.x=witch.x;p.y=witch.y;action("skill")');check('living().every(e=>e.shield===0)','human severs nirem connection');
run('selected=0;p.parryCD=0;p.stamina=100;p.inv=0;action("parry");hurt(enemies[1],20,"gold");');check('p.chain>0 && stats.parries>0','gold parry grants swap chain');run('p.swapCD=0;switchHero(1)');check('selected===1 && p.chain===0 && stats.swaps>0','chain swap works');
run('selected=0;p.inv=0;p.parry=.25;let hpBefore=party[0].hp;hurt(enemies[1],20,"red")');check('party[0].hp<hpBefore','red attack bypasses parry');
run('p.inv=.25;p.dash=.2;hurt(enemies[1],20,"red")');check('p.chain>0 && stats.evades>0','dodge grants swap chain');
run('stage=4;startRoom();spawnDelay=0;spawnWave();enemies[0].hp=enemies[0].max*.49;update(.016)');check('enemies[0].phase===2','boss transitions phase two');
run('clearRoom()');check('unlocked===4 && scene==="camp"','fourth hero unlocks after act one');run('let prevStage=stage;chooseRelic("power")');check('stage===prevStage+1 && relics.power>0 && scene==="play"','relic progression');
console.log('ALL COMBAT ASSERTIONS PASSED');
// Campaign simulation using actual game action/update entry points, not enemy health mutation.
run('start(true)');
let logs=[];
for(let iter=0;iter<120000;iter++){
 let status=run('scene');
 if(status==='camp'){logs.push(run('stage+1'));run('chooseRelic(["power","hp","cool","resist"][stage%4])');continue}
 if(status==='dead'||status==='win'){console.log('CAMPAIGN',status,run('stage+1'),run('stats'), 'cleared',logs);break}
 run(`{let es=living(),m=target(),desired=-1;if(m){let armored=es.find(e=>e.armor>0),regen=es.find(e=>e.regen&&e.burn<=0),caster=es.find(e=>e.type==='whisper'&&e.wind>0);if(caster&&!party[0].dead&&dist(p,caster)<190)desired=0;else if(armored&&!party[1].dead)desired=1;else if(regen&&!party[2].dead)desired=2;if(desired>=0&&desired!==selected&&p.swapCD<=0)switchHero(desired);if(desired===1)m=armored;else if(desired===2)m=regen;else if(desired===0)m=caster||m;
 let dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy)||1;joystick.x=d>HEROES[selected].range*.8?dx/d:0;joystick.y=d>HEROES[selected].range*.8?dy/d:0;
 let warning=es.find(e=>e.wind>0&&e.wind<.22&&dist(p,e)<e.reach+60);if(warning){if(warning.warn==='red'){joystick.x=-dx/d;joystick.y=-dy/d;action('dodge')}else action('parry')}
 if(party[selected].ult>=100&&d<240)action('ult');if(party[selected].cd<=0&&d<150)action('skill');if(d<HEROES[selected].range)action('attack');
 }else{joystick.x=0;joystick.y=0}update(.033); }`);
}
