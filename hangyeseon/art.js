'use strict';
const canvas=$('field'),c=canvas.getContext('2d',{alpha:false}),pics={};
let width=0,height=0,dpr=1,small=false,portrait=false,visualT=0,hitLabels=[],vignette,colorCache={};
const weather=Array.from({length:155},()=>[Math.random(),Math.random(),Math.random()]);
const regions={
 relics:[[38,33,270,371],[324,11,301,374],[627,24,313,352],[960,0,286,407],
 [0,419,295,400],[295,418,349,394],[647,417,302,393],[948,404,306,410],
 [0,826,312,428],[313,814,314,440],[627,819,317,435],[945,814,309,440]],
 titans:[[0,0,421,383],[422,0,410,383],[832,0,422,383],[0,384,421,399],[422,384,403,399],[826,384,428,399],[0,783,417,471],[418,783,398,471],[816,783,438,471]],
 boss:[[0,0,431,379],[436,0,404,364],[850,0,462,385],[0,381,434,377],[454,366,400,385],[866,390,446,378],[0,764,418,435],[434,752,402,447],[850,780,462,419]],
 props:[[0,0,296,418],[330,0,219,412],[552,0,414,414],[966,0,288,419],
 [0,422,298,415],[300,423,313,406],[622,422,247,410],[887,429,367,391],
 [0,833,391,421],[397,861,282,376],[682,883,266,332],[953,824,301,430]]
};
function source(key,i){
 if(key==='runes'&&i>=16){key='stones';i-=16}
 if(regions[key])return regions[key][i];
 const m=pics[key],nx=key==='newfoes'?5:['magic','utility'].includes(key)?3:4,ny=['magic','utility','enemy','lunge','fiends','raid'].includes(key)?3:4,w=m.width/nx,h=m.height/ny;
 return [Math.floor(i%nx*w+1),Math.floor(Math.floor(i/nx)*h+1),Math.floor(w-2),Math.floor(h-2)]
}
function cell(k,i,x,y,w,h,flip=false,anchor=.5,rot=0){
 if(k==='runes'&&i>=16){k='stones';i-=16}
 const q=source(k,i);h=h||w*q[3]/q[2];
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);if(rot)c.rotate(rot);
 c.drawImage(pics[k],...q,-w/2,-h*anchor,w,h);c.restore()
}
function resize(){
 width=window.innerWidth;height=window.innerHeight;
 portrait=height>width*1.17;small=width<760||height<=525||matchMedia('(pointer: coarse)').matches;
 dpr=Math.min(devicePixelRatio||1,opts.low?1:small?(R?(G?.adapt?1.08:1.65):2):1.6);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 document.body.classList.toggle('compact',small);document.body.classList.toggle('portrait',portrait);
 vignette=c.createRadialGradient(width*.5,height*.47,Math.min(width,height)*.13,width*.5,height*.5,Math.hypot(width,height)*.51);
 vignette.addColorStop(0,'#04061000');vignette.addColorStop(.65,'#05060b21');vignette.addColorStop(1,'#010408c2');
 if(P)camera(1,true)
}
function camera(dt,snap=false){
 let scale=portrait?clamp(width/489,.69,1.21):small?clamp(height/528,.62,1.05):clamp(Math.max(width/1310,height/790),.79,1.8);
 if(R)scale*=portrait?.88:small?.86:.91;
 scale=Math.max(scale,width/MW,height/(MH*ISO+352));
 let f=snap?1:1-Math.exp(-dt*10);
 cam.zoom+=(scale*(G.boss&&!G.boss.dead?.924:1)-cam.zoom)*f;
 const w=width/cam.zoom,h=height/cam.zoom;
 let tx=P.x,ty=P.y*ISO+(portrait?26:small?-8:-45);
 const t=G.boss&&!G.boss.dead?G.boss:null;
 if(t){tx+=clamp((t.x-P.x)*.23,-w*.14,w*.14);ty+=clamp((t.y-P.y)*.21,-h*.11,h*.11)}
 cam.x+=(clamp(tx,w/2-12,MW-w/2+12)-cam.x)*f;
 cam.y+=(clamp(ty,h/2-(portrait?170:10),MH*ISO-h/2+(portrait?275:65))-cam.y)*f;
}
function screenAt(p){return pt((p.x-cam.x)*cam.zoom+width*.5,(p.y*ISO-cam.y)*cam.zoom+height*.5)}
function worldAt(x,y){return pt((x-width*.5)/cam.zoom+cam.x,((y-height*.5)/cam.zoom+cam.y)/ISO)}
function glow(x,y,r,rgb,str=.5,ratio=1){
 if(!colorCache[rgb]){
  const b=document.createElement('canvas');b.width=b.height=144;
  const g=b.getContext('2d'),p=g.createRadialGradient(72,72,0,72,72,72);
  for(const [n,a] of [[0,1],[.14,.6],[.45,.22],[1,0]])p.addColorStop(n,'rgba('+rgb+','+a+')');
  g.fillStyle=p;g.fillRect(0,0,144,144);colorCache[rgb]=b
 }
 c.save();c.globalAlpha*=str;c.globalCompositeOperation='lighter';
 c.drawImage(colorCache[rgb],x-r,y-r*ratio,2*r,2*r*ratio);c.restore()
}
function shadow(x,y,r,alpha=.73){
 c.save();c.translate(x,y);c.scale(1,.34);
 let p=c.createRadialGradient(0,0,0,0,0,r);p.addColorStop(0,'rgba(0,0,0,'+alpha+')');p.addColorStop(.5,'rgba(0,0,0,'+alpha*.7+')');p.addColorStop(1,'#0000');
 c.fillStyle=p;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function txt(s,x,y,size,color='#fff3dc',font='sans-serif',align='center'){
 c.font='bold '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.strokeStyle='#090706dd';c.lineWidth=3;c.lineJoin='round';c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
}
const floors=[];
function terrainPatch(i){
 if(floors[i])return floors[i];
 let b=document.createElement('canvas');b.width=b.height=420;
 let img=i>2?pics.paving:pics.terrain,ctx=b.getContext('2d'),w=img.width/3;
 ctx.drawImage(img,w*(i%3)+6,4,w-12,img.height-8,0,0,420,420);
 let mask=ctx.createRadialGradient(210,210,28,210,210,210);
 mask.addColorStop(0,'#000');mask.addColorStop(.6,'#0009');mask.addColorStop(1,'#0000');
 ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,420,420);
 floors[i]=b;return b
}
function ground(){
 let img=pics[Z.map],h=MH*ISO;
 c.fillStyle='#080c0d';c.fillRect(-800,-800,MW+1600,h+1600);
 c.drawImage(img,0,0,MW,h);
 c.save();
 const kind=S.zone;
 c.globalAlpha=.36;
 for(let [x,y,w] of [[.26,.69,457],[.38,.39,410],[.78,.61,470],[.61,.31,359],[.59,.8,456],[.21,.47,337]]){
  c.drawImage(terrainPatch(kind),x*MW-w/2,y*h-w*.32,w,w*.64)
 }
 c.restore();
 c.save();c.globalAlpha=.32;c.scale(1,-1);c.drawImage(img,0,0,MW,h);c.drawImage(img,0,-2*h,MW,h);
 c.restore();c.fillStyle=['#09212a20','#1c111024','#190a1519','#0f243520','#350f0520','#0a011e22'][S.zone];c.fillRect(0,0,MW,h);
 for(let p of G.pools)c.drawImage(pics.pool,p.x-p.w*.61,p.y*ISO-p.w*.43,p.w*1.22,p.w*.79);
 for(let p of G.props)if(p.id===1||p.id===6||p.id===3)glow(p.x,p.y*ISO-4,153,'253,116,36',.56,.56);
 if(!R&&!G.active&&S.step<4){
  const p=spot();c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.61;
  cell('magic',7,p.x,p.y*ISO,177,117);c.restore();glow(p.x,p.y*ISO,137,'253,154,50',.42);
 }
}
function drawProp(o){
 if(o.decor!=null||o.index!=null)return drawFire(o);
 let x=o.x,y=o.y*ISO,w=o.w,h=w*source('props',o.id)[3]/source('props',o.id)[2];
 if(o.id===9)return;
 c.save();if(Math.abs(P.x-x)<w*.44&&y>P.y*ISO&&y-P.y*ISO<h*.9)c.globalAlpha=.27;
 shadow(x,y,w*.54);
 cell('props',o.id,x,y,w,h,false,.96);
 if([1,3,6,8].includes(o.id)){
  const f=.62+.11*Math.sin(visualT*7+x)+.09*Math.sin(y+visualT*4);
  glow(x,y-h*(o.id===1?.65:.56),o.id===8?132:93,'255,133,39',f);glow(x,y-h*.6,26,'255,175,64',.64)
 }
 if(o.id===10)glow(x,y-29,64,'255,184,51',.35+Math.sin(visualT*3)*.15);
 c.restore()
}
function renderFX(f){
 if(f.id===11)return runeFX(f);
 let u=f.t/f.life,x=f.x,y=f.y*ISO;
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,u*1.65)*(f.id===3&&f.r>265?.51:f.id===5&&f.r>250?.62:1);
 if(f.id===10){
  let X=f.x2,Y=f.y2*ISO;
  c.beginPath();c.moveTo(x,y-43);
  for(let j=1;j<8;j++)c.lineTo(x+(X-x)*j/8+rand(-6,6),y-43+(Y-y)*j/8+rand(-10,10));
  c.lineTo(X,Y-43);c.strokeStyle=f.blue?'#439bcf':'#ff9a36';c.lineWidth=7;c.stroke();c.lineWidth=2;c.strokeStyle='#fff1b0';c.stroke()
 }else{
  let w=f.r*(1.14-.38*u);
  c.translate(x,y-(f.ground?0:f.id===2?37:42));
  if(f.ground||f.id<=1)c.scale(1,ISO);
  cell('magic',f.id,0,0,w,w,false,f.id>=2&&f.id<=5&&!f.ground?.62:.5,f.a+(f.id<2?u*.83-.4:0))
 }
 c.restore()
}
function telegraph(z){
 let u=1-z.t/z.life;
 c.save();c.translate(z.x,z.y*ISO);c.scale(1,ISO);
 if(z.line)c.rotate(z.a);
 c.beginPath();
 if(z.line)c.rect(0,-z.r,z.line,z.r*2);
 else {c.arc(0,0,z.r,0,TAU);if(z.inner){c.moveTo(z.inner,0);c.arc(0,0,z.inner,0,TAU,true)}}
 c.fillStyle='rgba(190,28,8,'+(.21+u*.28)+')';c.fill('evenodd');c.lineWidth=3;
 c.strokeStyle=u>.74?'#ffcf81':'#e76039';c.stroke();c.clip('evenodd');
 c.fillStyle='#ff813949';c.beginPath();
 if(z.line)c.rect(0,-z.r,z.line*u,z.r*2);else c.arc(0,0,z.r*u,0,TAU);
 c.fill();c.lineWidth=2;c.strokeStyle='#ffab67';c.stroke();
 if(!z.line&&!z.inner){c.globalAlpha=.4;c.globalCompositeOperation='lighter';cell('magic',7,0,0,z.r*2,z.r*2,false,.5,u)}
 c.restore()
}
function drawHero(p,ghost=false){paintHero(p,ghost)}
function drawMob(e,dead=false){
 const x=e.x,y=e.y*ISO,b=e.boss,m=foePose(e),attack=m.phase==='hit';
 let k=b?'boss':attack?'lunge':'enemy',i=b?S.zone*3+(e.wind>0||e.transition>0?1:attack?2:0):S.zone*4+e.kind;
 if(S.zone>2){k=b?'titans':attack?'raid':'fiends';i-=b?9:12}
 if(e.shade){k='relics';i=10}
 else if(e.role4!=null||e.runner){k='newfoes';i=e.runner?18:e.role4}
 let w=e.size,h=w*source(k,i)[3]/source(k,i)[2];
 if(!b)h*=attack?.87:.91;
 let bob=e.running?Math.abs(Math.sin(e.walk))*4:Math.sin(G.t*3.6+e.uid)*1.8;
 let offset=m.offset;
 c.save();
 if(dead){c.globalAlpha=Math.min(.58,e.t*.66);c.translate(x,y);c.rotate(e.right?1.38:-1.38);cell(k,i,0,0,w*.91,h*.88,e.right,.62);c.restore();return}
 if(R&&!e.elite&&!b)fastShadow(x,y,w);else shadow(x,y,w*.6);
 aura4(e,x,y,h);
 if(e.hoard)glow(x,y-35,123,'255,198,72',.7,.72);
 if(e.mutant)glow(x,y-52,132,'164,41,227',.7);
 if(e.shade){glow(x,y-49,120,'119,114,252',.71);c.globalAlpha=.81}
 if(e.ash||e.toxin||e.cut){glow(x,y-33,68,e.ash?'228,65,11':e.toxin?'87,217,91':'214,34,38',.55)}
 if(e.elite||b)glow(x,y-h*.38,w*.83,e.phase===2?'255,58,28':'255,146,49',e.wind>0?.58:.32);
 if(e.hurt>.045&&(!R||b||e.elite))c.filter='brightness(2.5) sepia(.6)';
 if(e.wind>0){
  const p=m.prep,xx=x+Math.cos(e.a)*w*.32,yy=y-h*.59;
  glow(xx,yy,w*(.31+.31*p),'255,97,32',.34+.58*p);
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.24+.64*p;
  cell('magic',2,xx,yy,w*(.78-.46*p),w*(.78-.46*p),false,.5,p*1.75);
  c.restore()
 }
 if(e.transition>0)c.filter='brightness(1.6)';
 c.translate(x+Math.cos(e.a)*offset,y+4-bob+Math.sin(e.a)*offset*ISO);
 c.rotate(m.angle);
 cell(k,i,0,0,w*(1+.48*(1-m.sy)),h*m.sy,e.right,.977);
 c.restore();
 if(e.dot>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.67;
  cell('magic',[1,8,3,4][S.id],x,y-22,69,67);c.restore()}
 if(e.stun>0)txt('기절',x,y-h-22,14,'#ffdf9f');
 if(!b&&(!R||e.elite||e.hp<e.max||e.shade)){
  const ww=e.elite?93:47,top=y-h*.95-6;
  c.fillStyle='#130d0af0';c.fillRect(x-ww/2-1,top-1,ww+2,6);
  c.fillStyle=e.elite?'#f6bd5d':'#cb3f32';c.fillRect(x-ww/2,top,ww*clamp(e.hp/e.max,0,1),4);
  if(e.shade)txt('환영',x,top-14,13,'#caf');if(e.elite)txt((e.hoard||e.mutant?'':'정예  ')+e.name,x,top-14,15,'#ffda87')
 }
}
function drawDrop(d){
 if(isStone(d))return runePillar(d);
 const x=d.x,y=d.y*ISO,k=d.it.grade,col=colors[k],h=[54,84,115,195][k]*(1+.06*Math.sin(visualT*3+d.x)),w=[6,8,13,19][k];
 shadow(x,y,38);
 c.save();c.globalCompositeOperation='lighter';
 const grad=c.createLinearGradient(0,y,0,y-h);grad.addColorStop(0,col+'cc');grad.addColorStop(.5,col+'60');grad.addColorStop(1,col+'00');
 c.fillStyle=grad;
 for(const f of [.16,.47,1])c.fillRect(x-w*f*.5,y-h,w*f,h);
 if(k>1)cell('magic',2,x,y-31,69+k*3,80);
 glow(x,y-4,w*4+15,['200,211,224','57,113,239','239,192,31','255,107,5'][k],.76,.57);c.restore();
 cell(...equipImage(d.it),x,y-12-Math.abs(Math.sin(d.t*3))*3,33,33)
}
function dropLabels(){
 hitLabels=[];
 c.save();c.setTransform(dpr,0,0,dpr,0,0);
 function label(p,t,col,kind,dy){
  let s=screenAt(p);
  if(s.x<0||s.x>width||s.y<0||s.y>height)return;
  const sz=small?12:13;c.font='bold '+sz+'px sans-serif';
  let w=c.measureText(t).width+18,x=clamp(s.x,w/2+2,width-w/2-2),y=s.y+dy;
  for(let i=0;i<12&&hitLabels.some(l=>Math.abs(l.x-x)<(w+l.w)*.5&&Math.abs(l.y-y)<22);i++)y+=23;
  if(R&&small){
   const overlap=x+w/2>width-183&&y>height-202;
   if(overlap||y<(portrait?188:86)||y>height-21||x<151&&y>height-139)return
  }
  c.fillStyle='#09090be3';c.fillRect(x-w/2,y-10,w,21);
  c.strokeStyle=col+'88';c.strokeRect(x-w/2,y-10,w,21);txt(t,x,y+1,sz,col);
  hitLabels.push({x,y,w,kind,p})
 }
 for(let d of G.drops)if(isStone(d))label(d,(gradeOf(d.stone)===3?'별철':gradeOf(d.stone)?'강화':'발견')+' · '+stoneName(d.stone),stoneTint(d.stone),'loot',14);
 for(let d of G.drops)if(!isStone(d)&&(dist(P,d)<445||d.it.grade>=2))label(d,d.it.name,colors[d.it.grade],'loot',19);
 if(!G.chest.opened)label(G.chest,'봉인함','#f3d080','chest',14);
 if(dist(G.merchant,P)<(R?168:362)&&(!G.active||R&&G.t>6))label(G.merchant,'별철 상인','#ffdc90','trader',12);
 const l=closestFire();
 if(dist(P,l)<323&&!G.cleared&&!G.active)label(l,l.t>0?'불빛  '+Math.ceil(l.t)+'초':'점화','#ffcc85','light',11);
 if(S.step===4&&screenAt(G.gate).y>(portrait?148:96))label(G.gate,S.zone===5?'마지막 박동':zones[S.zone+1].name,'#ffdd9c','gate',16);
 c.restore()
}
function atmosphere(menu=false){
 const rain=!menu&&(S.zone===0||S.zone===2||S.zone===3),n=opts.low?32:rain?142:73;
 c.save();c.lineWidth=1;c.globalCompositeOperation='lighter';
 for(let j=0;j<n;j++){
  const [u,v,r]=weather[j];let x,y;
  if(rain&&j>30){
   let f=visualT*(420+r*555);y=(v*height+f)%(height+30)-16;x=((u*width-f*.18)%width+width)%width;
   c.strokeStyle=S.zone!==2?'rgba(174,212,224,'+(.05+.23*r)+')':'rgba(204,80,53,.23)';
   c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+10+14*r);c.stroke()
  }else{
   y=((v*height-visualT*(15+r*45))%height+height)%height;
   x=(u*width+visualT*11+Math.sin(j+visualT)*11)%width;
   c.fillStyle='rgba(255,'+(112+95*r)+',65,'+(.44+.33*Math.sin(j+visualT*2))+')';
   c.fillRect(x,y,1+r*1.5,1+r*2.6);if(j<16)glow(x,y,10,'239,89,16',.34)
  }
 }
 if(!menu&&!opts.low){
  for(let i=0;i<7;i++){
   const x=((i*.23+visualT*.022)%1)*width*1.6-width*.3,y=height*(.22+.67*weather[i][1]);
   glow(x,y,width*.49,S.zone===0?'116,166,166':'131,111,122',.104,.26)
  }
 }
 c.restore()
}
function render(){
 c.setTransform(dpr,0,0,dpr,0,0);
 if(mode!=='play'){
  c.fillStyle='#0c1012';c.fillRect(0,0,width,height);
  const img=pics.cover;if(!img)return;
  let factor=Math.max(width/img.width,height/img.height);
  if(portrait&&mode==='title')factor=Math.max(width/img.width,height*.62/img.height);
  let ww=img.width*factor,hh=img.height*factor;
  c.drawImage(img,(width-ww)*(portrait?.754:.5),portrait?0:(height-hh)*.5,ww,hh);
  if(mode==='select'){c.fillStyle='#090c0de6';c.fillRect(0,0,width,height)}
  else if(portrait){
   let p=c.createLinearGradient(0,height*.26,0,height*.62);
   p.addColorStop(0,'#080b0c00');p.addColorStop(.74,'#080b0ce0');p.addColorStop(1,'#080b0c');
   c.fillStyle=p;c.fillRect(0,0,width,height)
  }
  c.fillStyle=vignette;c.fillRect(0,0,width,height);
  if(mode==='title'){
   if(!portrait){
    let fade=c.createLinearGradient(0,0,width*.57,0);
    fade.addColorStop(0,'#02050877');fade.addColorStop(1,'#02050800');c.fillStyle=fade;c.fillRect(0,0,width,height)
   }
   let logo=screenUI.querySelector('.logo');
   if(logo){let box=logo.getBoundingClientRect();c.save();c.globalCompositeOperation='screen';c.drawImage(pics.logo,box.left,box.top,box.width,box.height);c.restore()}
  }
  atmosphere(true);return
 }
 const s=opts.shake?G.shake:0;
 c.save();c.translate(width/2+rand(-s,s),height/2+rand(-s,s));c.scale(cam.zoom,cam.zoom);c.translate(-cam.x,-cam.y);
 ground();lightGround();if(R)drawArena();paintPlace4();
 for(const o of G.corpses)drawMob(o,true);
 for(const f of G.fields){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.75;cell('magic',6,f.x,f.y*ISO,f.r*2.2,f.r*2.2*ISO);glow(f.x,f.y*ISO,f.r,'255,97,5',.57,.65);c.restore()}
 for(const f of G.fx)if(f.ground)renderFX(f);
 for(const z of G.danger)telegraph(z);
 for(const d of G.drops)drawDrop(d);
 for(const g of G.ghosts){c.save();c.globalAlpha=g.t*1.52;drawHero(g,true);c.restore()}
 let order=[P,...G.enemies,...G.props,G.merchant,...G.lights];if(!G.chest.opened)order.push(G.chest);if(S.step===4)order.push(G.gate);
 order.sort((a,b)=>a.y-b.y);
 for(let o of order){if(R&&Math.abs(o.y*ISO-cam.y)>height*.5/cam.zoom+295)continue;if(Math.abs(o.x-cam.x)>width*.5/cam.zoom+254)continue;
  if(o===P)drawHero(o);else if(o.hp!==undefined)drawMob(o);else drawProp(o)}
 if(R)drawSpells();paintMagic4();
 for(const b of G.shots){
  glow(b.x,b.y*ISO-33,49,b.friendly?'255,124,18':'255,48,18',.87);
  c.save();c.globalCompositeOperation='lighter';cell('magic',b.friendly?3:6,b.x,b.y*ISO-33,b.friendly?81:34,b.friendly?81:34);c.restore()
 }
 if(G.enemies.some(e=>(e.boss||R&&Math.abs(e.x-P.x)<32&&e.y-P.y<76)&&!e.dead&&e.y>P.y&&e.y-P.y<250&&Math.abs(e.x-P.x)<e.size*.39)){
  c.save();c.globalAlpha=.79;drawHero(P,true);c.restore()
 }
 for(const f of G.fx)if(!f.ground)renderFX(f);
 for(const p of G.dust){
  c.globalAlpha=clamp(p.t*5,0,1);
  if(p.puff){
   glow(p.x,p.y*ISO-p.h,4+(1-p.t/.3)*13,S.zone===3?'152,201,204':'199,158,117',.31,.64);continue
  }
  c.strokeStyle=p.c;c.lineWidth=1.9;c.beginPath();c.moveTo(p.x,p.y*ISO-p.h);
  c.lineTo(p.x-p.vx*.039,p.y*ISO-p.h+(p.vz-p.vy)*.045);c.stroke()
 }
 c.globalAlpha=1;c.restore();
 c.fillStyle=vignette;c.fillRect(0,0,width,height);atmosphere();nightEdges();
 if(G.flash>0){c.fillStyle='rgba(255,215,166,'+G.flash*.61+')';c.fillRect(0,0,width,height)}
 if(G.red>0||P.hp<A.hp*.27){
  let red=c.createRadialGradient(width*.5,height*.5,0,width*.5,height*.5,Math.hypot(width,height)/2);
  red.addColorStop(.36,'#7b020100');red.addColorStop(1,'rgba(170,0,0,'+(G.red+.24)+')');
  c.fillStyle=red;c.fillRect(0,0,width,height)
 }
 dropLabels();if(R)drawCompass();
 const placed=[];
 for(const n of G.nums){
  let p=screenAt(n);
  let base=p.y-n.h*cam.zoom;
  for(let i=0;i<4&&placed.some(o=>Math.abs(o.x-p.x)<29&&Math.abs(o.y-base)<15);i++)base-=16;
  placed.push({x:p.x,y:base});c.globalAlpha=clamp(n.t*3.7,0,1);
  txt(n.str,p.x,base,(n.big?24:16)*(small?.87:1),n.c,'Georgia,serif')
 }
 c.globalAlpha=1
}


// Render the shadow mask at half resolution. Light cutouts use the same ground radii as combat.
const veil=document.createElement('canvas'),vc=veil.getContext('2d');
function lightGround(){
 const w=Math.ceil(width*.56),h=Math.ceil(height*.56),s=cam.zoom*.56;
 if(veil.width!==w||veil.height!==h){veil.width=w;veil.height=h}
 vc.globalCompositeOperation='source-over';vc.clearRect(0,0,w,h);
 vc.fillStyle='rgba(3,5,19,'+(.43+G.dread*.28+(S.zone>2?.03:0))+')';vc.fillRect(0,0,w,h);
 vc.globalCompositeOperation='destination-out';
 function carve(p,r,n){
  const v=screenAt(p);vc.save();vc.translate(v.x*.56,v.y*.56);vc.scale(s,s*ISO);
  const a=vc.createRadialGradient(0,0,0,0,0,r*1.46);
  a.addColorStop(0,'rgba(0,0,0,'+n+')');a.addColorStop(.54,'rgba(0,0,0,'+(n*.82)+')');a.addColorStop(.74,'rgba(0,0,0,'+(n*.29)+')');a.addColorStop(1,'#0000');
  vc.fillStyle=a;vc.fillRect(-r*1.5,-r*1.5,r*3,r*3);vc.restore()
 }
 carve(P,299-100*G.dread,.86);
 for(let l of G.lights)if(l.t>0)carve(l,radius(l),1);
 c.drawImage(veil,cam.x-width*.5/cam.zoom,cam.y-height*.5/cam.zoom,width/cam.zoom,height/cam.zoom);
 for(let l of G.lights)if(l.t>0){
  let x=l.x,y=l.y*ISO,r=radius(l);let f=.39+.04*Math.sin(visualT*8)+.032*Math.cos(visualT*13);
  glow(x,y,r*1.38,'228,111,29',f,ISO);
  c.save();c.translate(x,y);c.scale(1,ISO);
  c.beginPath();c.arc(0,0,r,0,TAU);
  c.strokeStyle='rgba(255,197,101,'+(G.glare*.33+.24)+')';c.lineWidth=1.8;c.stroke();
  const gradient=c.createRadialGradient(0,0,r*.84,0,0,r);
  gradient.addColorStop(0,'#f9b05000');gradient.addColorStop(1,'#f9ad4916');c.fillStyle=gradient;c.fill();
  c.restore()
 }
}
function drawFire(o){
 let id=o.decor??(o.permanent?3:o.t>0?1:2),w=o.w||(o.permanent?94:82),h=w*source('relics',id)[3]/source('relics',id)[2];
 let y=o.y*ISO,x=o.x;
 c.save();if(!o.trader&&Math.abs(x-P.x)<w*.46&&o.y>P.y&&(o.y-P.y)*ISO<h)c.globalAlpha=.38;
 shadow(x,y,w*.47);
 cell('relics',id,x,y+4,w,h,false,.956);
 if(o.t>0||o.trader||id===9||id===11){
  let a=o.trader?x+w*.32:x,b=y-h*(o.permanent?.69:o.trader?.425:.55);
  glow(a,b,96+Math.sin(visualT*7)*8,id===11?'85,162,208':'255,137,38',o.trader?.46:.70);
  if(o.t>0&&!opts.low){
   for(let j=0;j<14;j++){let t=(j*.11+G.t*(.32+.18*weather[j][2]))%1;
    glow(a+Math.sin(j*68+t*4)*(13+t*22),b-t*114,3+4*weather[j][1],'254,139,37',1-t)}
  }
 }
 c.restore()
}
function nightEdges(){
 if(G.dread<.025)return;
 const v=c.createRadialGradient(width*.5,height*.48,0,width*.5,height*.48,Math.hypot(width,height)*.54);
 v.addColorStop(.21,'#09031a00');v.addColorStop(.63,'#10082087');v.addColorStop(1,'#030008fe');
 c.save();c.globalAlpha=G.dread*(.88+.11*Math.sin(visualT*3));c.fillStyle=v;c.fillRect(0,0,width,height);
 for(let j=0;j<2;j++){
  let w=Math.min(width*.36,278),x=j?width-w*.12:w*.12;
  c.globalAlpha=G.dread*(.14+.07*Math.sin(visualT*.89+2*j));
  cell('relics',10,x,height*(.46+Math.sin(visualT*.62+4*j)*.11),w,w*1.32,!j)
 }
 c.restore()
}
