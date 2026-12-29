// Hand-inked continuous silhouettes, painted edge highlights and animated pose deformation.
// Every hero is drawn as one complete figure, not cropped anatomical images.
const ART=(()=>{
const atlas=new Image(),arena=new Image(),foes=new Image(),river=new Image();river.src='assets/river.webp';atlas.src='assets/heroes.webp';arena.src='assets/arena.webp';foes.src='assets/enemies.webp';let loaded=0;for(let img of [atlas,arena,foes,river])img.addEventListener('load',()=>{loaded++;window.dispatchEvent(new Event('artloaded'))});
function sprite(c,img,col,row,scale,x,y,flip=1,lean=0,anchor=.5,foot=.96){if(!img.complete||!img.naturalWidth)return false;c.save();c.translate(x,y);c.scale(flip*scale*(innerHeight>innerWidth?1.35:1),scale);c.rotate(lean);c.drawImage(img,256*col,192*row,256,192,-256*anchor,-192*foot,256,192);c.restore();return true}

function path(c,d,fill,stroke,w=1){let p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
function line(c,x1,y1,x2,y2,color,w){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function hero(c,p,h,t,idx,hit){
if(atlas.complete&&atlas.naturalWidth){
 let moving=p.moving||p.dash>0,phase=p.anim>0?(p.animMax-p.anim)/p.animMax:0,pose=p.parry>0?3:p.dash>0?1:p.anim>0?(phase<.10?0:phase>.87?0:2):moving?1:0;
 let bob=moving?Math.sin(t*17)*3:Math.sin(t*3)*1.2,sc=idx===1?.65:idx===3?.59:.57,flip=p.face>=0?1:-1;
 c.save();ellipse(c,p.x,p.y,idx===1?31:24,idx===1?11:8,'#080d0bbd');if(hit)c.globalAlpha=.65+Math.sin(t*75)*.35;
 let anchor=[[.48,.47,.43,.48],[.45,.45,.48,.46],[.49,.48,.42,.48],[.46,.49,.40,.45]][idx][pose];
 sprite(c,atlas,pose,idx,sc,p.x,p.y-bob,flip,moving?Math.sin(t*17)*.023:phase*.015,anchor,.95);c.restore();return;
}
let mov=p.moving?Math.sin(t*15):Math.sin(t*3)*.15,pose=p.anim>0?Math.sin(Math.min(1,p.anim/p.animMax)*Math.PI):0,flip=p.face>=0?1:-1,sc=idx===1?1.28:1.0;
c.save();c.translate(p.x,p.y);ellipse(c,0,1,24*sc,9,'#080d0bc2');c.scale(flip*sc,sc);c.translate(0,-2-Math.abs(mov)*2);c.rotate(p.dash>0?-.25:-pose*.15);let outline='#101813',body=h.body,light=h.accent;
if(hit)c.globalAlpha=.65+Math.sin(t*70)*.35;
if(idx===0){
path(c,'M -8 -60 Q -22 -45 -15 -30 L -28 -9 Q -14 -2 -5 -21 L 2 -30 L 13 -7 L 27 -8 L 20 -19 L 18 -36 Q 30 -38 24 -46 L 12 -58 Z',body,outline,2.5);
path(c,'M -16 -43 Q -32 -35 -29 -17 L -37 -12 Q -27 -6 -16 -17 L -4 -32 L 6 -10 L 17 -4 L 24 -7 L 13 -32 Z','#293b3d',outline,1.8);
path(c,'M -8 -59 Q -20 -76 -5 -80 Q 8 -84 14 -68 L 7 -55 Z','#c3a77f',outline,2);
path(c,'M -15 -68 Q -13 -82 1 -84 Q 15 -83 17 -70 L 5 -72 L 12 -81 L -3 -71 Z','#151f21',outline,1.7);
path(c,'M -13 -53 Q 4 -55 14 -49 L 9 -43 Q -4 -48 -15 -44 Q -35 -37 -43 -48 Q -26 -43 -13 -53 Z','#aa5045',outline);line(c,-7,-35,9,-35,light,3);
path(c,'M 1 -57 L 11 -54 L 18 -41 L 31 -39 L 32 -34 L 13 -32 L 5 -44 Z',body,outline,2);c.save();c.translate(31,-36);c.rotate(-.4-pose*1.8);line(c,-9,0,4,0,'#483b29',5);line(c,0,-8,0,8,light,3);path(c,'M 4 -3 L 64 -4 L 78 -1 L 64 2 L 4 3 Z','#c8d4cf','#625f50',1.7);line(c,5,-2,63,-2,'#fff3ce',1);c.restore();
}else if(idx===1){
path(c,'M -23 -63 Q -35 -48 -30 -25 L -25 -11 L -35 -3 L -15 -3 L -5 -28 L 4 -29 L 16 -4 L 34 -5 L 27 -16 L 31 -45 Q 32 -58 15 -65 Z',body,outline,3);
path(c,'M -25 -59 L -36 -46 L -28 -35 L -8 -37 L -2 -59 Z','#99774b',outline,2);path(c,'M 5 -60 L 25 -59 L 37 -44 L 26 -32 L 9 -39 Z','#ac925b',outline,2);
path(c,'M -14 -66 Q -22 -80 -7 -91 Q 7 -99 21 -82 L 34 -76 L 18 -68 L 6 -64 Z','#c4bc93',outline,2.5);path(c,'M -12 -87 L -21 -97 L -6 -94 L 1 -103 L 10 -92 Z','#555a47',outline,1.5);path(c,'M 15 -81 L 34 -76 L 19 -73 Z','#d4ad67',outline);ellipse(c,13,-82,2.7,2.1,'#141816');line(c,-20,-34,21,-34,light,4);
path(c,'M -23 -35 L -23 -11 L -13 -7 L 0 -30 L 16 -10 L 29 -15 L 17 -35 Z','#514e44',outline,2);c.save();c.translate(27,-37);c.rotate(-.45-pose*1.65);line(c,-14,0,55,0,'#45362b',8);path(c,'M 42 -17 L 64 -21 L 76 -12 L 76 12 L 63 20 L 42 15 Z','#a79269',outline,2.4);line(c,47,-14,70,-12,'#e4c88b',3);line(c,49,10,69,9,'#62543e',3);c.restore();
}else if(idx===2){
path(c,'M -12 -55 Q -25 -45 -17 -28 L -28 -10 L -21 -4 L -8 -23 L 1 -28 L 14 -7 L 25 -7 L 24 -15 L 12 -36 Q 27 -35 31 -48 L 18 -58 Z',body,outline,2.5);path(c,'M -14 -52 Q -29 -56 -28 -39 L -16 -33 L -5 -45 L 3 -29 L 21 -38 L 18 -53 Z','#a85643',outline,2);
path(c,'M -16 -63 Q -23 -79 -5 -85 Q 13 -86 18 -70 L 33 -81 L 25 -61 L 13 -61 L 4 -48 L -10 -51 L -29 -77 Z','#d89b75',outline,2);path(c,'M -15 -73 L -22 -86 L -8 -82 L 2 -91 L 10 -82 L 20 -86 L 15 -74 Q 1 -79 -15 -73','#45332d',outline,1.5);line(c,-9,-65,-4,-66,'#38261c',2);line(c,6,-65,11,-64,'#38261c',2);path(c,'M -6 -59 Q 2 -53 10 -59','#451c20',null);line(c,-13,-29,12,-30,'#e6af63',3);c.save();c.translate(31,-43);c.rotate(pose*1.4);path(c,'M 0 10 Q -18 -9 -3 -18 Q -4 -5 7 -12 Q 2 -27 15 -30 Q 11 -19 24 -10 Q 35 6 16 14 Z','#fc8952','#e3ae64',1.4);path(c,'M 5 7 Q 1 -7 11 -11 Q 10 0 17 4 Q 23 12 10 13 Z','#fff0aa');c.restore();
}else{
path(c,'M -11 -59 Q -26 -51 -19 -27 Q -11 -10 9 -7 Q 33 -4 36 -21 Q 43 -24 47 -17 Q 46 6 20 5 Q -6 6 -14 -4 Q -30 -20 -25 -35 L -2 -60 Z',body,outline,2.4);
path(c,'M -12 -49 L -24 -28 L -9 -24 L 3 -36 L 19 -24 L 28 -40 L 12 -53 Z','#5c9a8b',outline,2);
path(c,'M -12 -67 Q -8 -85 7 -84 L 18 -76 L 21 -62 L 11 -52 L -3 -54 Z','#9dc4a2',outline,2);path(c,'M -15 -70 L -5 -91 L 2 -82 L 12 -89 L 13 -81 L 26 -74 L 19 -67 L 6 -75 Z','#214a44',outline,1.5);line(c,9,-65,16,-67,'#132f26',2);line(c,-10,-33,14,-33,light,2);c.save();c.translate(28,-38);c.rotate(-.7+pose*1.5);line(c,-8,0,61,0,'#765d3e',4);path(c,'M 47 -6 L 78 0 L 47 6 L 55 0 Z','#bff1d8','#579d8d',1.2);c.restore();}
if(mov){line(c,-8,-5,-13-mov*9,0,'#101813',5);if(idx!==3)line(c,13,-6,15+mov*10,1,'#101813',5)}c.restore();
}
function enemy(c,e,t){if(foes.complete&&foes.naturalWidth){
let i={wolf:0,husk:1,guard:2,whisper:3,scale:4,flame:5,mini:6,b1:7,b2:8,b3:9}[e.type]||0,sc=e.boss?.89:e.type==='wolf'?.43:.53;
ellipse(c,e.x,e.y,e.boss?42:24,e.boss?12:8,'#080d0bbd');c.save();if(e.flash>0)c.globalAlpha=.65;
sprite(c,foes,i%4,Math.floor(i/4),sc,e.x,e.y-Math.abs(Math.sin(t*(e.wind>0?4:9)+e.id))*3,e.face>=0?-1:1,e.wind>0?Math.sin(t*16)*.025:Math.sin(t*8)*.017,.5,.95);c.restore();return}
let b=e.boss?1.6:1,fl=e.face>=0?1:-1,c1=e.color; c.save();c.translate(e.x,e.y);ellipse(c,0,0,21*b,8*b,'#060b09bd');c.scale(fl*b,b);c.translate(0,-2-Math.sin(t*9+e.id)*2);if(e.flash>0)c.globalAlpha=.55;if(e.type==='wolf'){path(c,'M -30 -18 Q -19 -36 2 -32 L 19 -25 L 29 -34 L 36 -20 L 24 -10 L 10 -10 L 5 0 L -3 0 L -1 -13 L -15 -12 L -22 1 L -29 0 L -23 -17 L -40 -29 L -37 -37 Z',c1,'#151e19',2.5);ellipse(c,29,-24,2,2,'#ffb972')}else{path(c,'M -18 -54 Q -35 -38 -22 -21 L -15 -6 L -23 0 L -7 0 L 0 -20 L 12 -1 L 23 0 L 17 -28 Q 29 -34 19 -49 Z',c1,'#131d18',3);path(c,'M -14 -54 L -20 -77 L -5 -70 L 2 -82 L 15 -66 L 25 -73 L 20 -54 L 4 -44 Z','#34413e','#131d18',2);path(c,'M -13 -58 L 19 -59 L 8 -49 L -7 -50 Z','#d0c4a0','#201d18',1.3);line(c,-8,-56,0,-55,'#ed7c5e',2);line(c,5,-55,13,-56,'#ed7c5e',2);if(e.armor>0){path(c,'M 9 -51 L 33 -56 L 41 -42 L 31 -17 L 15 -21 L 6 -36 Z','#75654b','#1a2018',2);line(c,16,-46,34,-46,'#d0ad62',3);line(c,25,-46,25,-25,'#d0ad62',3)}else{line(c,20,-34,43,-51,'#302921',5);path(c,'M 34 -50 L 57 -68 L 52 -48 L 43 -37 Z',e.type==='flame'?'#f48557':'#bcb69f','#302921',2)}if(e.boss){path(c,'M -17 -49 Q -48 -37 -43 -11 L -29 -23 L -12 -12 L -20 -40 Z','#704a3c','#201d18',2);line(c,-15,-48,18,-48,'#d9ad6c',4)}}c.restore()}
function terrain(c,w,h,biome,waters,seed){let p=biome==='blood'?['#2a2923','#191c18']:biome==='river'?['#273c37','#152a29']:biome==='shrine'?['#34352d','#1c261f']:['#303d32','#172822'];let g=c.createRadialGradient(w*.5,h*.45,50,w*.5,h*.5,w*.68);g.addColorStop(0,p[0]);g.addColorStop(1,p[1]);c.fillStyle=g;c.fillRect(0,0,w,h);let bg=biome==='river'||biome==='blood'?river:arena;let painted=bg.complete&&bg.naturalWidth;if(painted){c.drawImage(bg,0,0,w,h);c.fillStyle=biome==='river'?'#115c5336':biome==='blood'?'#55182041':biome==='shrine'?'#32291e30':'#0e251825';c.fillRect(0,0,w,h)}let rng=(n)=>{let a=Math.sin(n*127.1+seed*91.7)*43758.5453;return a-Math.floor(a)};
for(let i=0;i<(painted?35:340);i++){let x=rng(i*4)*w,y=rng(i*4+1)*h;let r=3+rng(i*4+2)*16;c.fillStyle=i%5?'#9fbd9010':'#ddc18c24';c.fillRect(x,y,r,1+rng(i*4+3)*2)}
for(let i=0;i<(painted?0:23);i++){let x=rng(i*9+110)*w,y=rng(i*9+111)*h;if(x>150&&x<w-150&&y>115&&y<h-110)continue;let r=12+rng(i*9+112)*32;path(c,'M '+(x-r)+' '+y+' Q '+(x-r*.8)+' '+(y-r*.65)+' '+x+' '+(y-r*.45)+' Q '+(x+r)+' '+(y-r*.4)+' '+(x+r)+' '+y+' L '+(x+r*.6)+' '+(y+r*.2)+' L '+(x-r*.6)+' '+(y+r*.24)+' Z','#101f1b','#53614a',1.5)}
for(let i=0;i<7;i++){let x=64+i*(w-128)/6;line(c,x,40,x,h-35,'#9ea7900b',1)}
for(let z of waters){if(z.evaporated>0)continue;let col=z.kind==='blood'?'#812e35a6':z.kind==='fire'?'#b25c2d85':'#396f70ac';ellipse(c,z.x,z.y,z.r,z.r*.55,col);for(let k=0;k<3;k++){c.strokeStyle=z.kind==='blood'?'#b4565a65':'#7ac2b270';c.lineWidth=1;c.beginPath();c.ellipse(z.x,z.y,z.r*(.93-k*.18),z.r*(.51-k*.085),0,0,Math.PI*2);c.stroke()}}
}
return{hero,enemy,terrain,line,ellipse,path}
})();
