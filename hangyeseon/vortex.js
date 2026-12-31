'use strict';
// Keep effects on the same projected ground plane as attacks. Cache the
// small additive sprites used by large showers of essence and blade trails.
const flakes={};
function tileCache(key,i,size){
 const id=key+'-'+i+'-'+size;
 if(!flakes[id]){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=size;
  const g=sheet.getContext('2d');
  const q=source(key,i);
  g.drawImage(pics[key],...q,0,0,size,size);
  flakes[id]=sheet
 }
 return flakes[id]
}
function fastShadow(x,y,w){
 if(!flakes.dark){
  let b=document.createElement('canvas');b.width=80;b.height=32;
  let g=b.getContext('2d');g.scale(1,.4);g.fillStyle=g.createRadialGradient(40,40,0,40,40,40);
  g.fillStyle.addColorStop(0,'#000c');g.fillStyle.addColorStop(1,'#0000');g.fillRect(0,0,80,80);flakes.dark=b
 }
 c.drawImage(flakes.dark,x-w*.65,y-w*.2,w*1.3,w*.43)
}
function drawArena(){
 for(let s of G.circles){
  if(s.delay>0)continue;
  c.save();c.translate(s.x,s.y*ISO);c.scale(1,ISO);
  const mist=s.kind==='mist',w=s.r;
  c.globalAlpha=Math.min(1,s.t*2)*(mist?.48:.43);
  c.globalCompositeOperation='lighter';
  glow(0,0,w*1.38,mist?'83,191,62':s.kind==='undertow'?'74,180,227':'196,55,91',.65);
  for(let j=0;j<4;j++){
   c.rotate(.25+Math.PI*.5+Math.sin(G.t*1.71+j)*.05);
   cell('magic',s.kind==='undertow'?5:mist?4:1,.46*w,0,w*1.45,w*1.44,false,.5,j*1.36+G.t*.58)
  }
  c.restore()
 }
 if(G.storm>0){
  c.save();c.fillStyle='rgba(14,2,35,'+Math.min(.31,G.storm*.3)+')';c.fillRect(0,0,MW,MH*ISO);c.restore()
 }
 for(let l of G.lights)if(!l.permanent&&l.t>0){
  const q=screenAt(l);
  if(q.y>110&&Math.abs(P.x-l.x)>66)txt('화력 '+(l.rank+1)+' · '+Math.ceil(l.t)+'초',l.x,l.y*ISO+13,14,'#ffdda7')
 }
 c.save();c.globalCompositeOperation='lighter';
 for(const o of G.souls){
  if(o.type!=='xp')continue;
  const u=Math.min(1,o.t/.32),x=o.sx+(o.x-o.sx)*u,y=(o.sy+(o.y-o.sy)*u)*ISO-8-2*Math.sin(o.t*3+o.seed)-Math.sin(u*Math.PI)*27;
  if(Math.abs(x-cam.x)>width*.5/cam.zoom+28||Math.abs(y-cam.y)>height*.5/cam.zoom+28)continue;
  const w=o.value>2?25:15;
  c.globalAlpha=.87;
  if(o.pull){
   c.save();c.translate(x,y);c.rotate(Math.atan2((P.y-o.y)*ISO,P.x-o.x));c.globalAlpha=.74;
   c.drawImage(colorCache['70,201,255']||tileCache('abyss',12,32),-48,-3,62,6);
   c.restore()
  }
  if(!opts.low)glow(x,y,w*1.39,'70,201,255',.58,.78);
  c.drawImage(tileCache('abyss',12,40),x-w*.5,y-w*.5,w,w)
 }
 c.restore();
 for(let o of G.souls)if(o.type!=='xp'){
  const u=Math.min(1,o.t/.48),x=o.sx+(o.x-o.sx)*u,y=(o.sy+(o.y-o.sy)*u)*ISO-19-Math.sin(u*Math.PI)*86-4*Math.sin(o.seed+o.t*3.4);
  const k=o.type,w=k==='ore'?35:k==='box'?59:49;
  const col={magnet:'182,114,255',ore:'231,143,65',box:'255,176,58',heal:'255,53,59'}[k];
  c.save();fastShadow(x,y+14,w);glow(x,y,w,col,.65);
  c.globalCompositeOperation='lighter';
  if(k==='ore')cell('utility',7,x,y,w,w);
  else cell('abyss',{magnet:13,box:15,heal:14}[k],x,y,w,w);
  c.restore();
  if(k==='magnet'||k==='box')txt(k==='box'?'보물함':'자석',x,y+w*.61,15,k==='box'?'#ffdf85':'#eacaFF')
 }
}
function drawSpells(){
 c.save();c.globalCompositeOperation='lighter';
 for(let m of blades()){
  const a=m.a,x=m.x,y=m.y*ISO-32,w=m.inner?69:88;
  c.save();c.translate(x,y);c.rotate(a+.5);c.globalAlpha=m.inner?.79:.92;
  cell('magic',0,0,0,w*1.31,w*1.31,false,.5,.46);
  c.globalAlpha=.87;cell('items',0,0,2,w*.65,w*.65,false,.5,.23);
  c.restore()
 }
 for(let p of G.spells){
  const y=p.y*ISO-32;
  c.save();c.translate(p.x,y);c.rotate(p.t*10+p.a);
  const w=118*p.rad;c.globalAlpha=.83;
  cell('abyss',p.aw?9:3,0,0,w,w);cell('magic',1,0,0,w*1.36,w*1.36);c.restore()
 }
 for(const f of G.fxFlow){
  const u=f.t/f.life;let w=f.size*(1.15-u*.36);
  c.globalAlpha=Math.sin(Math.PI*u)*.73;
  cell('abyss',f.i,f.x,f.y*ISO-98+(u-.5)*61,w,w)
 }
 for(let m of G.lines){
  let u=1-m.t/.49;c.save();c.translate(m.x,m.y*ISO);c.scale(1,ISO);c.globalAlpha=.6*(1-u);
  const r=m.r*Math.sqrt(u);
  c.strokeStyle='#ffe4af';c.lineWidth=5;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
  cell('magic',7,0,0,2*r,2*r,false,.5,u);
  c.restore()
 }
 if(G.thrill>0){
  const u=G.thrill;
  c.save();c.translate(P.x,P.y*ISO);c.scale(1,ISO);c.globalAlpha=.5*Math.sin(Math.PI*Math.min(1,u));
  for(let j=0;j<3;j++){
   const r=(u+j*.315)%1*756;c.rotate(visualT*.64);
   cell('magic',7,0,0,r,r)
  }
  c.restore()
 }
 c.restore()
}
function drawCompass(){
 if(G.cleared)return;
 const point=activePoint(),target=G.boss||point||G.enemies.find(e=>e.hoard)||G.souls.find(o=>o.type==='magnet'&&!o.pull);
 if(!target)return;
 const q=screenAt(target);
 const edge=small?38:63,top=portrait?176:small?79:123,bot=height-(small?115:142);
 if(q.x>edge*.4&&q.y>top-26&&q.x<width-edge*.4&&q.y<bot+28)return;
 const x=clamp(q.x,edge,width-edge),y=clamp(q.y,top,bot);
 const a=Math.atan2(q.y-y,q.x-x);c.save();c.translate(x,y);
 const col=target.boss?'#ff9975':target.hoard?'#ffd686':'#dab0ff';
 glow(0,0,27,target.type?'170,109,252':'255,129,43',.36);
 c.save();c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(22,0);c.lineTo(12,-5);c.lineTo(12,5);c.fill();c.restore();
 txt(target===point?'돌발':target.boss?'수문장':target.hoard?'정예':'자석',0,0,small?11:13,col);c.restore()
}
