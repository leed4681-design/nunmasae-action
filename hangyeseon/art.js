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
 dpr=Math.min(devicePixelRatio||1,opts.low?1:small?(R?(G?.adapt?1.0:1.25):2):1.6);   // v4.7.0 — 모바일 서바이벌 DPR 1.65→1.25, 자동 적응 시 1.0(UI는 DOM이라 선명 그대로)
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
// v4.7.0 성능 — 그림자 도장을 한 번만 굽고 매 프레임은 drawImage 로만 찍는다(createRadialGradient 0회/프레임).
const shadowStamp=(()=>{const b=document.createElement('canvas');b.width=b.height=128;const g=b.getContext('2d');const p=g.createRadialGradient(64,64,0,64,64,64);p.addColorStop(0,'rgba(0,0,0,1)');p.addColorStop(.5,'rgba(0,0,0,.7)');p.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=p;g.fillRect(0,0,128,128);return b})();
function shadow(x,y,r,alpha=.73){
 c.save();c.translate(x,y);c.scale(1,.34);c.globalAlpha*=alpha;
 c.drawImage(shadowStamp,-r,-r,r*2,r*2);c.restore()
}
// 피격 비네트·공포 비네트도 한 번 구워 둔 도장을 늘려 그린다.
const redVigStamp=(()=>{const b=document.createElement('canvas');b.width=b.height=256;const g=b.getContext('2d');const p=g.createRadialGradient(128,128,0,128,128,128);p.addColorStop(.36,'rgba(123,40,28,0)');p.addColorStop(1,'rgba(123,40,28,1)');g.fillStyle=p;g.fillRect(0,0,256,256);return b})();
const nightVigStamp=(()=>{const b=document.createElement('canvas');b.width=b.height=256;const g=b.getContext('2d');const p=g.createRadialGradient(128,128,0,128,128,128);p.addColorStop(.21,'rgba(9,3,26,0)');p.addColorStop(.63,'rgba(16,8,32,.53)');p.addColorStop(1,'rgba(3,0,8,.996)');g.fillStyle=p;g.fillRect(0,0,256,256);return b})();
function txt(s,x,y,size,color='#fff3dc',font='sans-serif',align='center'){
 c.font='bold '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.strokeStyle='#090706dd';c.lineWidth=3;c.lineJoin='round';c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
}
// v4.7.0 — 수목 전투 VFX 시트(ink-combat-vfx.webp · 4×4 · 320px 셀) 그리기.
function vfxCell(i,x,y,size,ax=.5,ay=.5,rot=0,alpha=1){
 const im=pics['ink-combat-vfx'];if(!im||!im.width)return;
 const col=i%4,row=Math.floor(i/4);
 c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha*=alpha;
 c.drawImage(im,col*320,row*320,320,320,-ax*size,-ay*size,size,size);c.restore()
}
// v4.5 / 전장 전용. 월드와 전투 데이터는 읽기만 한다.
const land45=(()=>{
 const sin=Math.sin,cos=Math.cos,cut=x=>Math.max(0,Math.min(1,x)),frac=x=>x-Math.floor(x);
 const hash=i=>frac(sin(i*17.793+35.18)*34177.187);
 const tint=['#17202139','#1d191735','#2216163d','#11222631','#26181745','#16152231'];
 const haze=['#b4c5bf','#c5bbad','#b79f9a','#b0c7cb','#cf9e83','#b5b7cf'];
 const rain=[1,.61,.5,1,0,.31],wet=[.74,.42,.37,1,0,.63];
 const sides=[[0,1],[2,3],[1,0],[2,0],[3,2],[0,3]];

 function paper(w,h){
  const b=document.createElement('canvas');b.width=w;b.height=h;return b
 }
 function sheet(key){
  const im=new Image();im.decoding='async';
  im.onload=()=>{
   const ready=()=>{im.ready45=true};
   if(im.decode)im.decode().then(ready,()=>{if(im.complete&&im.naturalWidth)ready()});else ready()
  };
  im.src=art('zones/'+key);return im
 }
 let key='marsh',floor=sheet(key);
 const leaves=sheet('canopy');
 const reduced=()=>opts.low||G.adapt||G.slowFrames>17;
 function shown(x,y,r){return Math.abs(x-cam.x)<width*.5/cam.zoom+r&&Math.abs(y-cam.y)<height*.5/cam.zoom+r}
 // Seamless horizontally, tapered vertically. Both layers reuse one ridged noise field.
 const veil=(()=>{
  const w=384,h=96,b=paper(w,h),g=b.getContext('2d'),im=g.createImageData(w,h),d=im.data;
  function blend(a,b,q){return a+(b-a)*(q*q*(3-2*q))}
  const lut=Float32Array.from({length:4096},(_,i)=>hash(i+12));
  function n(x,y,m){
   let u=x*m,v=y*m*.63,i=Math.floor(u),j=Math.floor(v),s=i&(m-1),t=(i+1)&(m-1);
   j=(j&63)*64;
   return blend(blend(lut[j+s],lut[j+t],frac(u)),blend(lut[(j+64+s)&4095],lut[(j+64+t)&4095],frac(u)),frac(v))
  }
  for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
   let u=x/w,v=y/h,zz=v+.35*n(u,v,4)+.115*n(u,v,8),q=u+.055*n(u,zz,8);
   let t=.53*n(q,zz,8)+.27*n(q,zz,16)+.134*n(q,zz,32)+.066*n(q,zz,64);
   const edge=sin(Math.PI*v);
   d[p]=d[p+1]=d[p+2]=255;d[p+3]=255*cut((t-.235)*1.97)*edge*edge
  }
  g.putImageData(im,0,0);return b
 })();
 const vapor=paper(384,96);let zone=-1;
 function hazePass(front){
  const z=S.zone,busy=reduced(),tm=visualT,dx=cam.x-1020,dy=cam.y-680;
  if(zone!==z){
   const g=vapor.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(veil,0,0);
   g.globalCompositeOperation='source-in';g.fillStyle=haze[z];g.fillRect(0,0,384,96);zone=z
  }
  const w=Math.max(width*(front?1.47:1.26),front?763:641);
  const h=Math.min(height*(front?.41:.34),w*.30);
  const X=(front?.48:.13)*w+(front?-23:9)*tm-dx*(front?1.19:.46)*cam.zoom;
  const left=frac(X/w)*w-w;
  c.save();c.globalAlpha=(front?.15:.18)*(z===3?1.21:z===4?.82:1)*(busy?.72:1);
  const top=(front?.69:.09)*height-dy*(front?.64:.28)*cam.zoom+sin(tm*.17+z)*h*.15;
  c.drawImage(vapor,left,top,w+.6,h);c.drawImage(vapor,left+w,top,w+.6,h);
  c.restore()
 }
 const film=paper(128,64);
 {
  const g=film.getContext('2d');g.scale(1,.5);
  const p=g.createRadialGradient(64,64,0,64,64,64);
  for(let [u,a] of [[0,.98],[.23,.91],[.42,.61],[.66,.31],[.82,.13],[1,0]])p.addColorStop(u,'rgba(10,8,7,'+a+')');
  g.fillStyle=p;g.fillRect(0,0,128,128)
 }
 function contact(x,y,w,h,large){
  const r=Math.min(w*.51,h*.61),n=large?1.18:1;
  c.drawImage(film,x-.86*r,y-.23*r,1.98*r,.48*r);
  c.drawImage(film,x-r*.66,y-r*.138,r*1.32,r*.275*n)
 }
 function wake(x,y,r,u,opacity){
  c.globalAlpha=opacity*(1-u);c.beginPath();
  c.ellipse(x,y,r,u*r*.27+1,-.07,.17,5.48);c.stroke();
  if(u<.47&&!reduced()){c.beginPath();c.ellipse(x,y,r*.62,r*.16,-.07,2.75,6.18);c.stroke()}
 }
 // Pools retain their exact old centres. Only a few rain rings and glints are sampled each frame.
 function surface(z){
  const wetness=wet[z];if(!wetness)return;
  const cheap=reduced(),t=visualT;
  c.save();c.strokeStyle='#d4e3e3';c.lineWidth=1.18;
  const n=cheap?6:small?15:25;
  for(let j=0;j<n;j++){
   const phase=t*(.72+hash(j)*.61)+hash(83+j),turn=Math.floor(phase)*37+j+100;
   const x=170+hash(turn)*1680,y=293+hash(turn+132)*841,u=frac(phase);
   if(shown(x,y,29))wake(x,y,3+u*19,u,wetness*.47)
  }
  for(let p of G.pools){
   const x=p.x,y=p.y*ISO;
   if(shown(x,y,p.w))wake(x,y,p.w*(.07+.28*frac(t*.85+x*.453)),frac(t*.85+x*.453),.43)
  }
  if(!cheap){
   // Short, broken reflections sit directly beneath the light that casts them.
   for(let p of G.lights)if(p.t>0&&shown(p.x,p.y*ISO,106)){
    c.strokeStyle='#eab281';let x=p.x,y=p.y*ISO;
    for(let i=0;i<12;i++){
     const v=frac(i*.381+t*.24),b=x+sin(23*v+t*3)*v*14,r=2+v*12;
     c.globalAlpha=wetness*(1-v)*(.31+.17*sin(i+t*4));
     c.lineWidth=1+hash(i)*2;c.beginPath();c.moveTo(b-r,y+8+v*86);c.lineTo(b+r,y+7+v*86);c.stroke()
    }
   }
  }
  c.restore()
 }
 // Project the same ground plane at every zoom. Let the original painting cover a slow network transition.
 function paint(){
  const z=S.zone,h=MH*ISO;
  if(key!==Z.map){key=Z.map;floor=sheet(key)}
  const img=floor.ready45?floor:pics[Z.map];
  c.fillStyle='#101212';c.fillRect(-800,-810,MW+1600,h+1620);
  const top=[-69,-52,-32,-38,-27,-26][z],bottom=44;
  c.drawImage(img,-27,top,MW+54,h-top+bottom);
  const H=height*.5/cam.zoom;
  if(cam.y-H<top||cam.y+H>h+bottom){
   c.save();c.globalAlpha=.49;c.scale(1,-1);
   if(cam.y-H<top)c.drawImage(img,0,0,img.naturalWidth,img.naturalHeight*.22,-27,-top,MW+54,h*.22);
   if(cam.y+H>h+bottom)c.drawImage(img,0,img.naturalHeight*.78,img.naturalWidth,img.naturalHeight*.22,-27,-h*1.22-bottom,MW+54,h*.22);
   c.restore()
  }
  c.fillStyle=tint[z];c.fillRect(0,0,MW,h);
  for(let p of G.pools)if(shown(p.x,p.y*ISO,p.w))c.drawImage(pics.pool,p.x-p.w*.61,p.y*ISO-p.w*.43,p.w*1.22,p.w*.79);
  surface(z);
  c.save();c.setTransform(dpr,0,0,dpr,0,0);hazePass(false);c.restore()
 }
 const edgeRects=[[8,31,610,436],[639,31,605,547],[9,646,538,558],[640,645,605,596]];
 function nearTree(side){
  if(!leaves.ready45)return;
  const i=sides[S.zone][side],r=edgeRects[i],mirror=side?-1:1;
  const w=Math.min(477,width*(portrait?.48:.323),height*.61),h=w*r[3]/r[2];
  const u=cut(.48+mirror*(cam.x-1020)/795);
  const x=side*width-mirror*w*(.21+.61*u),y=height*(portrait?.075:.006)-h*(.096+.36*cut((cam.y-489)/410));
  const hero=screenAt(P),dx=side?width-hero.x:hero.x,dy=hero.y-y;
  let a=.83;
  if(dx<w*.81+57&&dy<h+113)a*=.19+.81*cut(Math.max((dx-w*.61)/(.20*w+57),(dy-h+10)/123));
  c.save();c.globalAlpha=a;c.translate(x,y);c.scale(mirror,1);
  if(i!==2)c.rotate(sin(visualT*(i===3?.97:.53)+i)*.017);
  c.drawImage(leaves,r[0],r[1],r[2],r[3],0,0,w,h);c.restore()
 }
 // Batched strokes instead of a gradient or glow for every raindrop.
 function air(){
  const z=S.zone,t=visualT,lean=z===4?.53:z===1?.36:.226,cheap=reduced();
  const dx=(cam.x-1020)*cam.zoom,dy=(cam.y-680)*cam.zoom;
  hazePass(true);
  const count=cheap?29:small?57:115;
  c.save();c.strokeStyle=haze[z];
  for(let k=0;k<2;k++){
   const rate=k?1.28:.61,speed=k?712:430;
   c.beginPath();c.lineWidth=k?1.26:.82;c.globalAlpha=k?.28:.155;
   for(let j=k;j<count*rain[z];j+=2){
    const [u,v,r]=weather[j],yy=speed*(.68+r*.65)*t;
    const y=frac(v+(yy-dy*rate)/(height+48))*(height+48)-22;
    const x=frac(u-(dx*rate+yy*lean)/(width+40))*(width+40)-15;
    let len=(k?15:7)*(1+.61*r);
    c.moveTo(x,y);c.lineTo(x-len*lean,y+len)
   }
   c.stroke()
  }
  c.fillStyle=z===4?'#f8bc8d':z===2?'#db7858':'#eae3cc';
  const n=cheap?10:small?21:z===4?56:38;
  for(let j=0;j<n;j++){
   const [u,v,r]=weather[j+89],s=.38+1.05*r;
   const x=frac(u+((z===4?57:15)*t*s+sin(t*.67+j)*17-dx*s)/(width+48))*(width+48)-22;
   const y=frac(v-(dy*s+t*(z===4?39:16)*s+sin(j+t*.81)*11)/(height+32))*(height+32)-15;
   c.globalAlpha=.23+.16*sin(t*2.36+j)+.16*r;
   c.fillRect(x,y,s*1.7,s*(z===4?2.5:1.37))
  }
  c.restore();nearTree(0);nearTree(1)
 }
 return {paint,air,contact,wet:z=>wet[z],reduced,shown}
})();
function ground(){
 land45.paint();
 if(!R&&!G.active&&S.step<4){
  const p=spot();mok43.print(7,p.x,p.y*ISO,177,117,0,.61)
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
function renderFX(f){mok43.fx(f)}
function telegraph(z){mok43.danger(z)}
function drawHero(p,ghost=false){mok43.figure(p,ghost)}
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
 if(dead){c.globalAlpha=Math.min(.58,e.t*.66);c.translate(x,y);c.rotate(e.right?1.38:-1.38);mok43.actor(k,i,0,0,w*.91,h*.88,e.right,b,e.elite,.62);c.restore();return}
 mok43.contact(e,k,i,x+Math.cos(e.a)*offset,y+3+Math.sin(e.a)*offset*ISO,w,h,e.right);
 if(e.shade)c.globalAlpha=.75;
 mok43.marks(e,x,y,h);if(typeof synDrawMarks==='function')synDrawMarks(e,x,y,h);
 c.translate(x+Math.cos(e.a)*offset,y+4-bob+Math.sin(e.a)*offset*ISO);
 c.rotate(m.angle);
 mok43.actor(k,i,0,0,w*(1+.48*(1-m.sy)),h*m.sy,e.right,b,e.elite,.977,e.hurt);
 c.restore();
 if(e.dot>0)mok43.print([1,3,4,5][S.id],x,y-21,56,44,0,.74);
 if((e.boss||e.elite)&&e.wind>0)mok43.print(15,x,y-h*.83,31,31,-.11,.92);
 if(e.stun>0)txt('기절',x,y-h-22,14,'#e8e2d4');
 if(!b&&(!R||e.elite||e.hp<e.max||e.shade)){
  const ww=e.elite?93:47,top=y-h*.95-6;
  c.fillStyle='#130d0af0';c.fillRect(x-ww/2-1,top-1,ww+2,6);
  c.fillStyle=e.elite?'#dc9d72':'#b23a2c';c.fillRect(x-ww/2,top,ww*clamp(e.hp/e.max,0,1),4);
  if(e.shade)txt('환영',x,top-14,13,'#bcc7c2');if(e.elite)txt((e.hoard||e.mutant?'':'정예  ')+e.name,x,top-14,15,'#ebd0b5')
 }
}
function drawDrop(d){mok43.loot(d)}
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
function atmosphere(){
 c.save();c.globalCompositeOperation='lighter';
 for(let j=0;j<(opts.low?32:73);j++){
  const [u,v,r]=weather[j];
  let y=((v*height-visualT*(15+r*45))%height+height)%height;
  let x=(u*width+visualT*11+Math.sin(j+visualT)*11)%width;
  c.fillStyle='rgba(255,'+(112+95*r)+',65,'+(.44+.33*Math.sin(j+visualT*2))+')';
  c.fillRect(x,y,1+r*1.5,1+r*2.6);if(j<16)glow(x,y,10,'239,89,16',.34)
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
 mok43.update();
 const s=opts.shake?G.shake:0;
 c.save();c.translate(width/2+rand(-s,s),height/2+rand(-s,s));c.scale(cam.zoom,cam.zoom);c.translate(-cam.x,-cam.y);
 ground();lightGround();mok43.impressions();mok43.arena();
 for(const o of G.corpses)drawMob(o,true);
 for(const f of G.fx)if(f.ground)renderFX(f);
 // v4.7.0 — 수목 전투 VFX(저스트 대시 잔상 · 열기 인장 · 보상 기둥/폭발)과 연쇄 열기 단계 인장
 if(G.jvfx)for(const v of G.jvfx)if(v.delay<=0&&v.t>0){
  const a=v.fade?Math.min(1,v.t/v.life*2.2):Math.min(1,v.t/v.life*4.5+.25);
  vfxCell(v.i,v.x,v.y*ISO,v.size,v.ax,v.ay,v.rot,a)
 }
 if(R&&R.feverLv>0&&G.t<R.feverUntil){
  const tier=R.feverLv,sz=[0,112,128,148,170][tier];
  vfxCell(7+tier,P.x,P.y*ISO,sz,.5,.83125,0,.84+.16*Math.sin(visualT*7))
 }
 for(const z of G.danger)telegraph(z);
 for(const d of G.drops)drawDrop(d);
 for(const g of G.ghosts){c.save();c.globalAlpha=g.t*1.52;drawHero(g,true);c.restore()}
 let order=[P,...G.enemies,...G.props,G.merchant,...G.lights];if(!G.chest.opened)order.push(G.chest);if(S.step===4)order.push(G.gate);
 order.sort((a,b)=>a.y-b.y);
 for(let o of order){if(R&&Math.abs(o.y*ISO-cam.y)>height*.5/cam.zoom+295)continue;if(Math.abs(o.x-cam.x)>width*.5/cam.zoom+254)continue;
  if(o===P)drawHero(o);else if(o.hp!==undefined)drawMob(o);else drawProp(o)}
 mok43.swells();
 for(const b of G.shots)mok43.shot(b);
 if(G.enemies.some(e=>(e.boss||R&&Math.abs(e.x-P.x)<32&&e.y-P.y<76)&&!e.dead&&e.y>P.y&&e.y-P.y<250&&Math.abs(e.x-P.x)<e.size*.39)){
  c.save();c.globalAlpha=.79;drawHero(P,true);c.restore()
 }
 for(const f of G.fx)if(!f.ground)renderFX(f);
 mok43.papers();
 mok43.foreground();
 c.globalAlpha=1;c.restore();
 land45.air();c.fillStyle=vignette;c.fillRect(0,0,width,height);nightEdges();
 mok43.borders();
 if(G.red>0||P.hp<A.hp*.27){
  const d=Math.hypot(width,height);
  c.save();c.globalAlpha=Math.min(1,G.red+.18);c.drawImage(redVigStamp,width*.5-d*.5,height*.5-d*.5,d,d);c.restore()
 }
 dropLabels();if(R)drawCompass();
 const placed=[],center=screenAt(P);
 for(const n of G.nums){
  let p=screenAt(n);
  let base=p.y-n.h*cam.zoom;
  if(G.nums.length>7&&Math.abs(p.x-center.x)<49*cam.zoom&&base>center.y-98*cam.zoom&&base<center.y+15*cam.zoom)
   base=center.y-98*cam.zoom;

  for(let i=0;i<4&&placed.some(o=>Math.abs(o.x-p.x)<29&&Math.abs(o.y-base)<15);i++)base-=16;
  placed.push({x:p.x,y:base});c.globalAlpha=clamp(n.t*3.7,0,1);
  txt(n.str,p.x,base,(n.big?24:16)*(small?.87:1),mok43.numbers(n),'Georgia,serif')
 }
 c.globalAlpha=1
}


// Render the shadow mask at half resolution. Light cutouts use the same ground radii as combat.
const veil=document.createElement('canvas'),vc=veil.getContext('2d');
const carveStamp=(()=>{const b=document.createElement('canvas');b.width=b.height=128;const g=b.getContext('2d');const p=g.createRadialGradient(64,64,0,64,64,64);p.addColorStop(0,'rgba(0,0,0,1)');p.addColorStop(.526,'rgba(0,0,0,.82)');p.addColorStop(.72,'rgba(0,0,0,.29)');p.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=p;g.fillRect(0,0,128,128);return b})();
const lightRingStamp=(()=>{const b=document.createElement('canvas');b.width=b.height=128;const g=b.getContext('2d');const p=g.createRadialGradient(64,64,64*.84,64,64,64);p.addColorStop(0,'rgba(249,176,80,0)');p.addColorStop(1,'rgba(249,173,73,.086)');g.fillStyle=p;g.fillRect(0,0,128,128);return b})();
function lightGround(){
 const w=Math.ceil(width*.56),h=Math.ceil(height*.56),s=cam.zoom*.56;
 if(veil.width!==w||veil.height!==h){veil.width=w;veil.height=h}
 vc.globalCompositeOperation='source-over';vc.clearRect(0,0,w,h);
 vc.fillStyle='rgba(11,11,10,'+(.43+G.dread*.28+(S.zone>2?.03:0))+')';vc.fillRect(0,0,w,h);
 vc.globalCompositeOperation='destination-out';
 function carve(p,r,n){
  const v=screenAt(p);vc.save();vc.translate(v.x*.56,v.y*.56);vc.scale(s,s*ISO);
  vc.globalAlpha=n;vc.drawImage(carveStamp,-r*1.5,-r*1.5,r*3,r*3);vc.restore()
 }
 carve(P,299-100*G.dread,.86);
 for(let l of G.lights)if(l.t>0)carve(l,radius(l),1);
 c.drawImage(veil,cam.x-width*.5/cam.zoom,cam.y-height*.5/cam.zoom,width/cam.zoom,height/cam.zoom);
 for(let l of G.lights)if(l.t>0){
  let x=l.x,y=l.y*ISO,r=radius(l);let f=.39+.04*Math.sin(visualT*8)+.032*Math.cos(visualT*13);
  mok43.print(7,x,y,r*2,r*2*ISO,0,.097);
  c.save();c.translate(x,y);c.scale(1,ISO);
  c.beginPath();c.arc(0,0,r,0,TAU);
  c.strokeStyle='rgba(232,226,212,'+(G.glare*.33+.24)+')';c.lineWidth=1.8;c.stroke();
  c.drawImage(lightRingStamp,-r,-r,r*2,r*2);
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
  glow(a,b,78+Math.sin(visualT*7)*7,id===11?'159,170,166':'199,104,61',o.trader?.24:.36);
  if(o.t>0&&!opts.low){
   for(let j=0;j<14;j++){let t=(j*.11+G.t*(.32+.18*weather[j][2]))%1;
    glow(a+Math.sin(j*68+t*4)*(13+t*22),b-t*114,3+4*weather[j][1],'254,139,37',1-t)}
  }
 }
 c.restore()
}
function nightEdges(){
 if(G.dread<.025)return;
 const d=Math.hypot(width,height)*1.08;
 c.save();c.globalAlpha=G.dread*(.88+.11*Math.sin(visualT*3));c.drawImage(nightVigStamp,width*.5-d*.5,height*.48-d*.5,d,d);
 for(let j=0;j<2;j++){
  let w=Math.min(width*.36,278),x=j?width-w*.12:w*.12;
  c.globalAlpha=G.dread*(.14+.07*Math.sin(visualT*.89+2*j));
  cell('relics',10,x,height*(.46+Math.sin(visualT*.62+4*j)*.11),w,w*1.32,!j)
 }
 c.restore()
}


// v4.5 · all matrices, pigment caches and motion history are private to the painter.
// The simulation, saves, hitboxes, timers and original atlas coordinates are read-only.
const mok43=(()=>{
 const INK='#141311', PAPER='#e8e2d4', RED='#b23a2c', CLAY='#dc6c50', FROST='#bfd0cf',SAGE='#9fae9d';
 const PI=Math.PI,T=PI*2,co=Math.cos,si=Math.sin,lim=t=>Math.max(0,Math.min(1,t)),fract=n=>n-Math.floor(n);
 const noise=n=>fract(si(n*37.447+45.79)*24352.242);
 // Unequal bleed allowances keep dry outer bristles in their own block.
 const blocks=[
 [2,22,312,259],[315,14,300,277],[640,13,281,286],[962,8,290,286],
 [6,297,293,304],[314,309,305,290],[626,302,297,299],[942,303,303,296],
 [2,612,305,310],[313,606,312,323],[625,661,326,226],[979,609,251,310],
 [3,939,309,286],[317,947,305,281],[627,927,303,307],[967,960,260,254],
 [0,14,321,294],[324,21,285,286],[626,30,299,277],[933,25,319,282],
 [25,332,281,294],[337,322,275,292],[644,322,275,298],[936,347,313,253],
 [89,632,150,320],[383,622,181,327],[635,631,304,311],[976,632,265,313],
 [8,1030,304,134],[319,1026,302,142],[627,1016,305,158],[948,957,302,274]
 ];
 // Prepare isolated print blocks only once. The painter never samples the two retired portraits.
 // Each canvas starts transparent black and the four pixel gutter stays empty at all scale levels.
 const blocks45=new Array(32);
 const atlas=['ink-seals','ink-oaths'].map((key,s)=>{
  const src=new Image();src.decoding='async';
  src.onload=()=>{
   const kx=src.naturalWidth/1254,ky=src.naturalHeight/1254;
   for(let i=s*16;i<s*16+16;i++){
    if(i===18||i===19)continue;
    const [x,y,w,h]=blocks[i],p=canvas2(w+8,h+8),g=p.getContext('2d',{willReadFrequently:true});
    g.drawImage(src,x*kx,y*ky,w*kx,h*ky,4,4,w,h);
    // Face artwork is read as supplied, never retouched. A normal alpha-over blit already
    // produces premultiplied zero in clear pixels, including when readback is restricted.
    if(i!==16&&i!==17&&location.protocol!=='file:'){
     try{
      const row=g.getImageData(0,0,w+8,h+8),v=row.data;
      for(let a=3;a<v.length;a+=4){
       if(v[a]===0){v[a-3]=v[a-2]=v[a-1]=0;continue}
       if(v[a]<=7&&(v[a-3]>v[a-1]+41||v[a-2]>v[a-1]+45)){
        v[a-3]=20;v[a-2]=19;v[a-1]=17
       }
      }
      g.putImageData(row,0,0)
     }catch(_){/* Opaque origins still use the transparent-black in-memory block. */}
    }
    blocks45[i]=p
   }
  };
  src.src=art(key);return src
 });
 // A transparent relief and a narrow ink key line surround every actor.
 // Work once per pose, not per creature or per animation frame.
 const plates=new Map();
 let pixels=0,readable=location.protocol!=='file:';
 function canvas2(w,h){let b=document.createElement('canvas');b.width=w;b.height=h;return b}
 function plate(k,i,q,role){
  const key=k+'.'+i+'.'+role;
  let b=plates.get(key);if(b){plates.delete(key);plates.set(key,b);return b}
  const hero=role===2,boss=role===3,shade=role===4,minor=role===0;
  const s=Math.min(1,(hero?255:boss?385:shade?140:minor?146:199)/Math.max(q[2],q[3]));
  let w=Math.round(q[2]*s),h=Math.round(q[3]*s);
  b=canvas2(w,h);
  let g=b.getContext('2d',{willReadFrequently:true});
  const draw=()=>g.drawImage(pics[k],q[0],q[1],q[2],q[3],0,0,w,h);
  draw();
  if(readable&&!shade){
   try{
    let out=g.getImageData(0,0,w,h),d=out.data,n=w*h,tones=new Uint8Array(n),alpha=new Uint8Array(n);
    for(let j=0,p=0;j<n;j++,p+=4){
     tones[j]=(d[p]*66+d[p+1]*166+d[p+2]*24)>>8;
     alpha[j]=d[p+3]
    }
    const bias=hero?19:boss?14:minor?8:13;
    const hi=hero?1:boss?.99:minor?.87:.95, step=minor?1:2;
    for(let y=1;y<h-1;y++){
     for(let x=1,j=y*w+1,p=j*4;x<w-1;x++,j++,p+=4){
      const a=alpha[j];
      if(a<22){
       if(a<5&&(alpha[j+1]>174||alpha[j+w]>174||alpha[j-1]>174||alpha[j-w]>174)){
        d[p]=21;d[p+1]=19;d[p+2]=17;d[p+3]=220
       }else d[p+3]=0;
       continue
      }
      let v=tones[j],r=d[p],u=d[p+1],bl=d[p+2],up=tones[j-w],left=tones[j-1],down=tones[j+w],right=tones[j+1];
      const rim=alpha[j-w]<100||alpha[j-1]<100||alpha[j-w-1]<50;
      const edge=alpha[j+1]<60||alpha[j+w]<60;
      const inkline=(v*4-left-right-up-down)*.21;
      const slopeX=right-left,slopeY=down-up;
      let seed=((j*1664525+x*y*173)^(y*1103515245))>>>7;
      let grain=(seed&31)-15;
      const strokes=(x+y*2+((x+y)>>4)+((x*3-y)>>5))%(hero?8:6);
      let level=v+bias+inkline+.42*grain;
      // Leave long unprinted fibres along the knife path in the midtones.
      let wash=level<54?19:level<78?44:level<109?85:level<148?149:level<186?205:236;
      wash+=.14*(level-wash)+grain*.39;
      if(strokes===1&&level>56&&level<161)wash-=31;
      if(strokes===4&&level>80&&level<194)wash+=17;
      if(inkline< -23&&level<171)wash*=.48;
      if(slopeX+slopeY< -110&&v>75)wash+=15;
      if(edge)wash*=.42;
      const red=r-u>17&&r>u*1.24&&r>bl*1.28&&r>59;
      const cold=(bl>r*1.18||u>r*1.18)&&v>60;
      if(red){
       const t=lim((r-38)/135);
       d[p]=54+t*(minor?91:139)+grain;d[p+1]=29+36*t+grain*.39;d[p+2]=23+29*t+grain*.5
      }else{
       wash=wash*hi;
       if(cold){d[p]=wash*.89;d[p+1]=wash*.99;d[p+2]=wash*.98}
       else{d[p]=wash*1.035+3;d[p+1]=wash*.991+1;d[p+2]=wash*.896+1}
      }
      if(hero&&!edge&&!red&&a>77&&(rim||alpha[j-step*w]<57&&((seed>>4)&3))){
       d[p]=hero?236:194;d[p+1]=hero?226:183;d[p+2]=hero?203:166
      }
      if(!hero&&a>48){
       // A thin broken, ivory upper edge. Warm bounce on the lower, opposite edge.
       const upEdge=alpha[j-w]<130||alpha[j-w-1]<45||y>1&&alpha[j-w*2]<48;
       const sideEdge=alpha[j-1]<91||x>1&&alpha[j-2]<55;
       if(upEdge||sideEdge){
        const power=(boss?.93:minor?.74:.86)*(upEdge?1:.84);
        const v=(boss?242:minor?218:237)+grain;
        d[p]=d[p]*(1-power)+v*power;
        d[p+1]=d[p+1]*(1-power)+v*power*(minor?.955:.878);
        d[p+2]=d[p+2]*(1-power)+v*power*(minor?.866:.704)
       }else if(edge){
        d[p]=Math.max(d[p],minor?72:160);
        d[p+1]=Math.max(d[p+1],minor?42:62);
        d[p+2]=Math.max(d[p+2],minor?34:42)
       }
      }
      d[p+3]=a>100?255:Math.min(244,a*1.44)
     }
    }
    // Transparent padding varies between poses. Keep the lowest opaque foot on the same ground.
    if(!hero){
     let y=h-1;
     for(;y>h*.63;y--){
      let contacts=0;
      for(let j=y*w;j<y*w+w;j++)if(alpha[j]>=115)contacts++;
      if(contacts>=Math.ceil(w*.016))break
     }
     if(y>h*.63)soles.set(b,Math.min(.991,Math.max(.78,(y+1)/h)))
    }
    g.putImageData(out,0,0)
   }catch(_){readable=false}
  }
  // Local file URLs may forbid pixel readback. The alternate pass still uses the exact same source rectangles.
  if(!readable&&!shade){
   g.clearRect(0,0,w,h);g.filter='saturate(0.20) sepia(0.22) contrast(1.48) brightness('+(hero?1.48:boss?1.35:1.09)+')';draw();g.filter='none';
   g.globalCompositeOperation='source-atop';g.fillStyle='#ddc7a41a';g.fillRect(0,0,w,h)
  }
  if(shade){g.globalCompositeOperation='source-in';g.fillStyle=INK;g.fillRect(0,0,w,h)}
  while(pixels+w*h>4150000&&plates.size){
   const first=plates.keys().next().value,o=plates.get(first);
   plates.delete(first);pixels-=o.width*o.height
  }
  pixels+=w*h;plates.set(key,b);return b
 }
 function print(j,x,y,w,h=w,rot=0,opacity=1,mirror=1,ay=.5){
  if(!(w>0&&h>0&&opacity>.006))return;
  const im=blocks45[j],q=blocks[j];if(!im||!q)return;
  c.save();c.globalAlpha*=lim(opacity);c.translate(x,y);if(rot)c.rotate(rot);if(mirror<0)c.scale(-1,1);
  c.drawImage(im,4,4,q[2],q[3],-w/2,-h*ay,w,h);c.restore()
 }
 function wash(x,y,w,h,a=0,opa=.7){print(2,x,y,w,h,a,opa)}
 function line(x,y,x2,y2,w,paint=29,op=.8){
  let dx=x2-x,dy=y2-y;print(paint,(x+x2)*.5,(y+y2)*.5,Math.hypot(dx,dy)*1.12,w,Math.atan2(dy,dx),op)
 }
 function flicks(x,y,size,u,a,n,red=false){
  if(opts.low)n=Math.min(4,n);
  if(state.density>.52)n=Math.ceil(n*.57);
  c.save();c.translate(x,y);c.globalAlpha*=.98*(1-u*u);
  for(let j=0;j<n;j++){
   let ang=a+noise(j+1.1)*T,s=.2+.8*noise(8+j*3.1),d=size*(.09+.93*Math.pow(u,.53))*s;
   const x=co(ang)*d,y=si(ang)*d*.77+u*u*size*.155,rr=(1.6+s*2.4)*Math.min(1.34,size/64+.3);
   c.fillStyle=j%5===3||red&&j%3===0?CLAY:j%4===0?INK:PAPER;
   const k=ang+u*(s-.54)*6,ax=co(k)*rr,ay=si(k)*rr;
   c.beginPath();c.moveTo(x+ax*1.33,y+ay*1.33);c.lineTo(x-ay*.34,y+ax*.34);c.lineTo(x-ax*1.62,y-ay*1.62);c.lineTo(x+ay*.51,y-ax*.51);c.fill()
  }
  c.restore()
 }
 // Swept arcs are built out of a tapered knife cut with several independent dry hairs.
 function arc(x,y,r,start,sweep,weight,col=PAPER,op=1,flat=ISO){
  if(op<.012||r<1||Math.abs(sweep)<.015)return;
  const busy=state.density>.5,steps=Math.min(72,12+Math.floor(Math.abs(sweep)*(busy?5:9)));
  c.save();c.translate(x,y);c.scale(1,flat);c.globalAlpha*=lim(op);
  c.beginPath();
  for(let j=0;j<=steps;j++){
   let v=j/steps,a=start+v*sweep,d=r+weight*Math.pow(v,.68)*(.52+.12*si(v*18)+.12*noise(j));
   c.lineTo(d*co(a),d*si(a))
  }
  for(let j=steps;j>=0;j--){
   let v=j/steps,a=start+v*sweep,d=r-weight*(.27+.31*noise(j+12))*Math.pow(v,.81);
   c.lineTo(d*co(a),d*si(a))
  }
  c.closePath();c.fillStyle=col;c.fill();
  if(!opts.low){
   c.lineWidth=1.15;c.strokeStyle=col;c.globalAlpha*=.85;
   for(let k=0;k<(busy?1:3);k++){
    c.beginPath();for(let j=k*2;j<=steps-(k===2?2:0);j++){
     let v=j/steps,a=start+(v+.01*k)*sweep,d=r+weight*((k===1?-.62:.7+k*.13)*(.31+v*.81)+.12*noise(j+21*k));
     c.lineTo(d*co(a),d*si(a))
    }c.stroke()
   }
  }
  c.restore()
 }
 function ring(x,y,r,a=0,opacity=.8,col=PAPER,bold=1){
  if(r<=1)return;
  let w=Math.min(12,2.9+r*.037)*bold;
  arc(x,y,r,a,T*.974,w*1.65,INK,opacity);
  arc(x,y,r,a-.07,T*.977,w*.61,col,opacity);
  if(!opts.low)arc(x,y,r-4,a+2.3,-2.18,w*.33,col,opacity*.7)
 }
 const motifs=[20,8,9,22,13,11,6,10,25,14,12,23];
 let scene,state;
 function update(){
  if(scene!==G){
   scene=G;state={rt:G.t,cd:0,tech:[],ev:[],marks:[],snap:-5,swipe:-5,ds:-9,ultimate:-5,pain:-5,lock:-5,lastBeat:-5,lastSeal:-8,hold:null,flash:null,actors:[],oldHurt:0,oldSwing:0,oldDash:0,guard:null,level:0,history:[],tiger:new WeakMap()};
  }
  const o=state,t=G.t;
  o.density=lim((G.fx.length+G.wards.length*.81+G.dust.length*.062-15)/(small?29:41));
  o.bursts=0;
  if(o.rt>t+.01||modal)return;
  if(P.hurt>o.oldHurt+.033){o.pain=t;o.history=[]}
  const attacking=P.swing>0&&P.wind<=0;
  if(attacking&&(!o.strike||P.timeAtk<o.since)){
   o.swipe=t;o.aim=P.a;o.sx=P.x;o.sy=P.y*ISO;o.who=S.id;o.length=Math.min(.45,Math.max(.23,P.swingTotal));
  }
  const hit=G.fx.find(f=>f.id===2&&f.life-f.t<.049&&f.r>=100);
  if(attackNear()&&hit&&t-o.snap>.18){
   o.hold=P.pose;o.lock=t+.039;o.snap=t
  }
  function attackNear(){return t-o.swipe<.16&&P.dash<=0&&!P.hurt}
  if(P.dash>o.oldDash+.03){o.dash=t;o.dx=P.x;o.dy=P.y*ISO}
  if(P.cd[3]>o.cd+.04&&P.spell>.15&&G.skillName===H.moves[3][0]){
   o.ultimate=t;o.ux=P.x;o.uy=P.y*ISO;o.who=S.id;o.facing=P.facing;
   o.flash={since:t,id:S.id+16,awakening:false};o.lastSeal=t
  }
  if(R)for(let i=0;i<12;i++){
   const awake=R.awake[i],fresh=awake&&!o.ev[i]&&G.thrill>.72;
   const shot=R.spells[i]&&((i!==0&&R.cool[i]>(o.tech[i]??0)+.051)||(i===0&&awake&&G.t-o.lastBeat>3.2&&G.fx.some(f=>f.id===0&&f.r===112)));
   if(awake&&(fresh||shot)&&(fresh||t-o.lastSeal>1.33)){
    if(i===0)o.lastBeat=t;
    o.flash={since:t,id:i,awakening:true,full:fresh};o.lastSeal=t;
   }
   o.ev[i]=awake;o.tech[i]=R.cool[i]
  }
  if(P.pose&&(attacking||P.hurt>.06||P.dash>.03||t-o.ultimate<.45)&&t-(o.history[0]?.t??-1)>.035){
   o.history.unshift({x:P.x,y:P.y*ISO,pose:P.pose,t});if(o.history.length>6)o.history.pop()
  }
  o.oldHurt=P.hurt;o.oldDash=P.dash;o.cd=P.cd[3];o.oldSwing=P.swing;
  o.since=P.timeAtk;o.strike=attacking;o.rt=t;
  o.ds=P.dashStrikeT>0&&t-P.dashStrikeT<.46?P.dashStrikeT:-9;
 }
 function pose(f,opacity,shade=false){
  if(!f||opacity<.01)return;
  const q=[f.x,f.y,f.w,f.h];
  const img=plate(f.key,f.i,q,shade?4:2);
  c.save();c.globalAlpha*=lim(opacity);c.translate(f.dir*f.lean,-f.lift);c.rotate(f.angle);c.scale(f.dir*f.sx,f.sy);
  c.drawImage(img,-f.anchor,-f.base,f.w,f.h);c.restore()
 }
 function figure(p,ghost=false,front=false){
  const o=state,t=G.t,x=p.x,y=p.y*ISO,main=p===P,b=S.id;
  if(!p.pose)return;
  let selected=main&&t<o.lock&&o.hold&&!p.hurt&&!p.dash?o.hold:p.pose;
  if(ghost&&!main){
   c.save();c.translate(x,y);c.globalAlpha*=1.96;pose(selected,.9,true);c.restore();return
  }
  if(!ghost&&!front){
   shadow(x,y,59,.88);wash(x,y,101,30,p.a,.57);
   arc(x,y,33,-.58,4.83,3.15,RED,.97,.41);
   arc(x,y,32,.23,1.69,2.4,PAPER,.83,.41);
   if(p.inv>.45||p.guard>0)arc(x,y,43,visualT*1.2,-4.8,3.1,FROST,.8,.43);
   if(b===2)print(4,x+p.facing*23,y-51,34,43,0,.77);
   if(t-o.dash<.31){
    let u=(t-o.dash)/.31;
    const d=Math.atan2(y-o.dy,x-o.dx);
    line(o.dx-35*co(d),o.dy-33-24*si(d),x,y-32,43*(1-u)+9,28,.92*(1-u));
    line(o.dx,o.dy-39,x,y-37,12,29,(1-u)*.8);
    line(o.dx,o.dy-26,x,y-28,8,30,(1-u));
    flicks(o.dx,o.dy-18,69,u,d,12,true)
   }
   // v4.4.0 — 대시 일격의 짧은 주홍 먹물 잔상
   if(o.ds>0&&t-o.ds<.44){
    let u=(t-o.ds)/.44;
    arc(x,y-30,52+u*88,o.aim-.82,1.64+u*1.3,5,RED,.85*(1-u),.55);
    arc(x,y-24,40+u*60,o.aim+.4,-1.9-u,3,PAPER,.7*(1-u),.55);
    if(!opts.low)flicks(x+co(o.aim)*46,y-32+si(o.aim)*24,84,u,o.aim,12,true)
   }
   if(t-o.pain<.30){
    let u=(t-o.pain)/.3;
    print(31,x,y-43,127+u*82,95+u*49,p.a,.95*(1-u));flicks(x,y-48,88,u,p.a,17,true)
   }
   const tm=t-o.ultimate;
   if(tm>=0&&tm<.74){
    let u=tm/.74,s=si(PI*Math.pow(u,.73));
    const dx=x-o.facing*(75+u*48);
    print(28,dx,y-124,264,112,-.25,s*.85,o.facing);
    if(b<2)print(16+b,dx,y-137-39*u,178+u*45,176+u*45,0,s*.87,o.facing);
    else{
     const h=164+u*61,cy=y-135-35*u;
     print(7,dx,cy,h,h,.75*u,.89*s);
     if(b===2){
      print(4,dx,cy,h*.82,h,-.23,.86*s,o.facing);
      print(9,dx,cy-13,h*1.16,h*.90,.27*s,s,o.facing)
     }else{
      print(5,dx,cy,h,h,.33*u,.94*s,o.facing);
      for(let dir of [-1,1])print(22,dx+dir*31,cy,h*.61,h*.69,dir*(.7+u*2),.84*s,dir)
     }
    }
    ring(o.ux,o.uy,47+180*Math.pow(u,.65),p.a,.84*(1-u),RED,1.5)
   }
   if(!opts.low)for(let j=o.history.length-1;j>=0;j--){
    const h=o.history[j],age=(t-h.t)/.194;if(age>.99||age<.08)continue;
    c.save();c.translate(h.x-h.pose.dir*age*(p.dash?25:16),h.y);
    pose(h.pose,.51*(1-age),true);c.restore()
   }
  }
  c.save();c.translate(x,y+1);if(p.hide>0)c.globalAlpha*=.55;
  const blend=p.old&&!ghost&&!front&&!opts.low&&selected===p.pose?ease(unit(p.animAge/selected.fade)):1;
  if(blend<.96)pose(p.old,Math.min(1,(1-blend)*1.17));
  pose(selected,Math.min(1,blend*1.37));c.restore()
 }
 function slash(){
  const o=state,t=G.t,u=(t-o.swipe)/o.length;
  if(!(u>=0&&u<1))return;
  const ds=o.ds>0&&t-o.ds<Math.max(o.length,.23)+.1;
  const b=S.id,a=o.aim,ang=1-Math.pow(1-u,3),face=co(a)>=0?1:-1;
  const r=[101,126,83,81][b]*(ds?1.26:1),x=P.x+co(a)*10,y=P.y*ISO-37+si(a)*9;
  const end=a+face*(-1.17+ang*(ds?3.02:2.66)),sweep=face*(.22+Math.min(1,ang*1.4)*(ds?3.0:2.57));
  const v=Math.min(1,1.5*(1-u));
  if(b===2){
   print(4,x+co(a)*61,y+si(a)*38-12*u,(ds?62:45)+u*39,(ds?86:65)+u*58,.23*co(a),v*.87);
   arc(x,y,ds?74:55,end-sweep,sweep,ds?15:11,RED,v);
   if(ds)arc(x,y,88,end-sweep+.2,sweep*.9,6,PAPER,v*.82)
  }else{
   arc(x,y,r,end-sweep,sweep,ds?31:24,INK,v*.95);
   arc(x,y,r+2,end-sweep,sweep,ds?18:(b===1?14:8),PAPER,v);
   arc(x,y,r-6,end-sweep+.04,sweep*.91,ds?10:(b===1?10:4),RED,v);
   if(ds){arc(x,y,r+17,end-sweep+.56,sweep*.86,7,RED,v*.8);arc(x,y,r+26,end-sweep+.9,sweep*.62,3,PAPER,v*.6)}
   if(b===3){arc(x,y-7,r*.72,end+sweep,-sweep,7,PAPER,v);arc(x,y-7,r*.79,end+sweep,-sweep,6,RED,v)}
   if(b===1&&u>.19){
    const p=(u-.19)/.81;
    print(31,x+co(a)*99,y+si(a)*62,149,82,a,v*.87);
    if(!opts.low)print(21,x+co(a)*90,y+si(a)*59-26*(1-p),74,76,(.96*p-.2)*face,v*.63,face);
    flicks(x+co(a)*99,y+si(a)*62,86,p,a,14)
   }
  }
 }

 // Touch down at world positions, independent of later knockback and camera travel.
 function impressions(){
  const o=state,t=G.t,cheap=land45.reduced();
  if(!o.pressed){o.pressed=new WeakSet();o.pad=-1;o.rub=-1}
  const list=o.marks,cap=cheap?13:small?24:42;
  while(list.length&&t-list[0].t>2.34)list.shift();
  if(!modal){
   if(o.swipe>=0&&o.rub!==o.swipe&&t-o.swipe<.15){
    o.rub=o.swipe;
    const a=o.aim,heavy=S.id===1;
    list.push({t,x:o.sx+co(a)*68,y:o.sy+si(a)*47,a:Math.atan2(si(a)*ISO,co(a))+1.26,
     size:heavy?179:116,cut:true,stamp:heavy&&t-o.pad>.42,life:1.38});
    if(heavy)o.pad=t
   }
   let count=0;
   for(let f of G.fx){
    if(f.id!==2||o.pressed.has(f))continue;
    o.pressed.add(f);
    if(count++>=(cheap?2:small?4:7)||!land45.shown(f.x,f.y*ISO,160))continue;
    const heavy=f.r>=100,strong=t-o.pad>(heavy?.31:.77),a=si(f.x*13.45+f.y)*1.02;
    if(strong)o.pad=t;
    list.push({x:f.x,y:f.y*ISO,t:t-Math.max(0,f.life-f.t)*.58,size:(heavy?145:101)*(1+a*.16),a,cut:false,heavy,stamp:strong,life:heavy?2.32:1.76})
   }
   if(list.length>cap)list.splice(0,list.length-cap)
  }
  for(const m of list){
   const u=(t-m.t)/m.life;if(u<0||u>=1||!land45.shown(m.x,m.y,182))continue;
   const op=(1-u*u)*(1-.23*o.density),w=m.size*(.83+.17*lim(u*8)+.12*u);
   c.save();c.translate(m.x,m.y);c.scale(1,ISO);c.rotate(m.a);
   if(m.cut){
    print(28,0,0,w*1.27,40,-.05,.94*op);
    print(30,0,1,w,12,.04,.87*op);
    if(!cheap)print(29,6,4,w*.88,4,.04,.74*op)
   }else{
    print(2,0,0,w*1.42,w*1.29,-.6,.99*op);
    print(m.heavy?31:1,3,1,w,w*.76,.12,.91*op);
    if(!cheap)print(28,-4,1,w*1.18,15,.21,op*.8)
   }
   if(m.stamp){
    c.rotate(-m.a-.24);const s=39+17*lim(u*8);
    print(15,17,13,s,s,0,.88*op);
    if(u<.32)print(7,17,13,54+210*u,54+210*u,.1,op*(1-u/.32))
   }
   c.restore()
  }
 }
 // Reuse contact, projected shadow and hit masks across all instances of each pose.
 const silhouettes=new WeakMap(),soles=new WeakMap();
 function shadeFor(p){
  let b=silhouettes.get(p);if(b)return b;
  const s=Math.min(1,219/Math.max(p.width,p.height)),w=Math.round(p.width*s),h=Math.round(p.height*s);
  b=canvas2(w*3,h);
  const g=b.getContext('2d');
  for(let i=0;i<3;i++)g.drawImage(p,w*i,0,w,h);
  g.globalCompositeOperation='source-in';
  // Bake three values in a single pass so tint never leaks onto the floor.
  const d=g.createLinearGradient(0,0,w*3,0);
  d.addColorStop(0,'#0a0909');d.addColorStop(1/3,'#0a0909');d.addColorStop(1/3,PAPER);
  d.addColorStop(2/3,'#fff5e4');d.addColorStop(2/3,'#dc4630');d.addColorStop(1,'#b32d20');
  g.fillStyle=d;g.fillRect(0,0,w*3,h);
  silhouettes.set(p,b);return b
 }
 function contact(e,k,i,x,y,w,h,flip){
  const b=e.boss||e.elite,wet=land45.wet(S.zone);
  if(b||!land45.reduced()&&state.density<.64&&Math.abs(x-cam.x)<width*.53/cam.zoom+90){
   const p=plate(k,i,source(k,i),e.boss?3:e.elite?1:0),mask=shadeFor(p);
   const tilt=S.zone===4?-.51:.38,foot=soles.get(p)??.977;
   c.save();c.translate(x,y+2);
   if(wet>.3&&(b||S.zone===3&&!land45.reduced())){
    c.save();c.globalAlpha*=wet*(b?.27:.17);c.transform(flip?-1:1,0,.045,-.40,0,0);
    c.drawImage(p,-w*.5,-h*foot,w,h);c.restore()
   }
   c.transform(flip?-1:1,0,-tilt,-(S.zone===4?.37:.22),0,0);
   c.globalAlpha*=b?.53:.45;
   c.drawImage(mask,0,0,mask.width/3,mask.height,-w*.5,-h*foot,w,h);c.restore()
  }
  land45.contact(x,y+1,w,h,b)
 }
 // v4.6.1 — 적·정예·수문장이 바닥과 분리되어 또렷하게 읽히도록 하는 먹빛 윤곽.
 // 자세(plate)마다 등급별로 한 번만 구워 두고, 매 프레임은 그려 넣기만 한다.
 const rims=new WeakMap();
 function rimFor(p,role){
  let m=rims.get(p);if(!m){m=[];rims.set(p,m)}
  if(m[role])return m[role];
  const mask=shadeFor(p),q=mask.width/3,pW=p.width,pH=p.height,m0=Math.max(pW,pH);
  const boss=role===3,elite=role===1;
  const halo=Math.max(2.2,m0*(boss ? .018 : elite ? .021 : .022));
  const hot=boss ? halo*.52 : elite ? halo*.56 : 0;
  const bone=boss ? hot*.46 : elite ? hot*.4 : halo*.46;
  const pad=Math.ceil(halo+3),TAU2=Math.PI*2;
  const sil=canvas2(pW,pH),sg=sil.getContext('2d');
  const paint=color=>{sg.globalCompositeOperation='source-over';sg.clearRect(0,0,pW,pH);sg.drawImage(mask,0,0,q,mask.height,0,0,pW,pH);sg.globalCompositeOperation='source-in';sg.fillStyle=color;sg.fillRect(0,0,pW,pH);return sil};
  const rim=canvas2(pW+pad*2,pH+pad*2),g=rim.getContext('2d');
  const stamp=(r,steps,alpha,color,blur)=>{
   paint(color);g.save();g.globalAlpha=alpha;
   if(blur){g.shadowColor=color;g.shadowBlur=blur}
   for(let j=0;j<steps;j++){const a=j/steps*TAU2;g.drawImage(sil,pad+Math.cos(a)*r,pad+Math.sin(a)*r)}
   g.restore()
  };
  // ① 먹빛 한 겹 — 밝은 돌·한지 바닥 위에서 형체를 잡아 준다.
  stamp(halo,boss?20:16,boss ? .62 : elite ? .56 : .60,'#0a0908',0);
  // ② 평적은 흐린 뼛빛, 정예·수문장은 주홍 윤곽(수문장은 주홍 안쪽에 뼛빛 한 줄 더).
  if(hot>0)stamp(hot,boss?16:12,boss ? .54 : elite ? .50 : .50,boss?'#a83226':'#a83226',boss?3.5:1.5);
  if(bone>0)stamp(bone,12,boss ? .70 : elite ? .28 : .44,boss?'#f3ead8':'#dfe5e0',0);
  const out={cv:rim,pad};m[role]=out;return out
 }
 function mob(k,i,x,y,w,h,flip,boss,elite,anchor=.977,hurt=0){
  const role=boss?3:elite?1:0;
  const p=plate(k,i,source(k,i),role);
  if(anchor===.977)anchor=soles.get(p)??anchor;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  // v4.6.1 — 수문장은 발밑에 옅은 주홍·아이보리 바닥 고리를 둘러 한눈에 구분한다.
  if(boss&&c.globalAlpha>.6&&w>90){
   c.save();c.globalAlpha*=.92;
   ring(0,6,w*.47,G.t*.24,.5,RED,1.05);
   ring(0,6,w*.52,-G.t*.17,.42,PAPER,.8);
   c.restore()
  }
  const rf=rimFor(p,role),sx=w/p.width,sy=h/p.height;
  c.drawImage(rf.cv,-w/2-rf.pad*sx,-h*anchor-rf.pad*sy,(p.width+rf.pad*2)*sx,(p.height+rf.pad*2)*sy);
  c.drawImage(p,-w/2,-h*anchor,w,h);
  if(hurt>0){
   const b=shadeFor(p),q=b.width/3,u=lim(1-hurt/.125),op=c.globalAlpha*(boss?.77:elite?.85:1);
   const red=lim((u-.265)*5.1)*(1-u)*1.14;
   if(red>.01){c.globalAlpha=op*red;c.drawImage(b,q*2,0,q,b.height,-w/2+1.3,-h*anchor,w,h)}
   if(u<.40){c.globalAlpha=op*.81*(1-lim((u-.17)/.23));c.drawImage(b,q,0,q,b.height,-w/2,-h*anchor,w,h)}
  }
  c.restore()
 }
 function marks(e,x,y,h){
  if(e.hoard||e.mutant||e.shade){
   print(7,x,y-h*.47,h*1.42,h*1.32,.23,.75);
   print(e.shade?5:e.mutant?25:15,x-h*.43,y-h*.74,e.mutant?23:36,40,-.17,.95)
  }
  if(e.boss){
   print(2,x,y-h*.37,h*1.3,h*1.06,e.a,.69);
   if(e.phase>=2){
    print(7,x,y-h*.54,h*1.06,h*1.06,-G.t*.2,.6);
    arc(x,y-h*.54,h*.535,G.t*.31,4.8,10,RED,.88,1);
    print(15,x+h*.44,y-h*.71,34,34,.04,.91)
   }
   if(e.wind>0||e.transition>0)print(31,x,y-h*.53,h*1.5,h*1.25,e.a,.72);
  }
  if(e.shell>0)ring(x,y-h*.48,h*.47,G.t,.76,FROST,.79);
  if(e.runner)print(15,x,y-h*.55,90,92,.16,.64);
  if(e.mark>0||e.frozen>0)print(e.mark>0?25:6,x,y-h-14,24,31,.05,.88);
  if(e.job==='치유'||e.job==='자폭'&&e.wind||e.runner)txt(e.runner?'황금 도깨비':e.job,x,y-h-7,13,e.runner?PAPER:e.job==='치유'?SAGE:CLAY);
  if(e.hurt>0){const v=1-e.hurt/.125;print(31,x,y-h*.46,h*(1.2+v),h*(.9+v),e.a,.74*(1-v))}
  if(e.hitFlash>0){const q=lim(e.hitFlash/.16);print(31,x,y-h*.48,h*(1.3+q*.32),h*(1+q*.26),e.a,.86*q);if(e.hitFlash>.105){const s=(e.hitFlash-.105)/.055;print(28,x,y-h*.52,h*1.04,h*1.04,.2,.62*s)}}
  if(e.ash||e.toxin||e.cut)print(e.ash?4:e.toxin?5:1,x,y-h*.19,h*.72,h*.62,0,.66);
  if(e.wind>0){
   const factor=1-lim(e.wind/(e.windSpan||.7)),l=e.boss?56:e.elite?34:21;
   print(15,x+co(e.a)*h*.25,y-h*.57+si(e.a)*h*.2,l,l,.09,.55+factor*.43);
   arc(x,y,h*.48,e.a-1.14,2.28,3+6*factor,CLAY,.94)
  }
  if(e.swing>.09&&e.boss){
   let t=1-lim(e.swing/(e.attackLength||.4));
   arc(x,y-h*.24,h*.58,e.a-1.6,3*lim(t*3),23,INK,.88);
   arc(x,y-h*.24,h*.57,e.a-1.55,3*lim(t*3),11,CLAY,.94)
  }
 }
 function papers(){
  const stride=Math.ceil(G.dust.length/(opts.low?61:small?104:163));let index=0;
  for(const v of G.dust){
   if(stride>1&&index++%stride)continue;
   const x=v.x,y=v.y*ISO-v.h;
   if(Math.abs(x-cam.x)>width*.5/cam.zoom+14||Math.abs(y-cam.y)>height*.5/cam.zoom+14)continue;
   const frac=lim(v.t*4.7);
   if(v.puff){c.globalAlpha=1;wash(x,y,20,9,0,.41*frac);continue}
   const n=Math.abs(v.vx*.013),a=n*21+G.t*7.7,k=co(a),s=si(a);
   const l=2.2+Math.min(5,Math.abs(v.vz)*.018);
   c.globalAlpha=(.93-.25*state.density)*frac;
   c.fillStyle=n>.995?CLAY:n<.31?INK:PAPER;
   c.beginPath();c.moveTo(x+k*l,y+s*l);c.lineTo(x-1.45*s,y+1.45*k);c.lineTo(x-k*l*1.3,y-s*l*1.3);c.lineTo(x+1.34*s,y-1.34*k);c.fill()
  }
  c.globalAlpha=1
 }
 function effect43(f){
  const rem=lim(f.t/f.life),u=1-rem,x=f.x,y=f.y*ISO;
  const alpha=Math.min(1,rem*1.8)*(1-state.density*(f.id===11?0:f.id===2?.55:f.r<205?.39:.24));
  if(f.id===11){
   let s=(f.rank===3?40:34)*(1+si(u*PI)*.22);
   c.save();c.globalAlpha*=alpha;print(25,x,y-60-u*52,s*1.14,s*1.52,-.09);
   cell('runes',f.stone,x,y-60-u*52,s*.79,s*.79);c.restore();return
  }
  if(f.id===10){
   const end=f.x2,Y=f.y2*ISO-39,dx=end-x,dy=Y-(y-39),dist=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
   if(dist<3)return;
   c.save();c.translate(x,y-39);c.rotate(a);
   let px=0,py=0;
   for(let i=1;i<=5;i++){
    const tx=dist*i*.2,ty=i===5?0:(noise(i+f.x+Math.floor(u*4))-.5)*Math.min(51,dist*.39);
    line(px,py,tx,ty,12,28,alpha);line(px,py,tx,ty,6,29,alpha);
    if(i===2||i===4)line(tx,ty,tx+26,ty+(ty>0?19:-19),3,30,alpha);
    px=tx;py=ty
   }
   c.restore();
   if(f.blue&&dist>76&&u<.75)print(27,end,Y-24,38,62,.14,alpha*.83);
   if(!opts.low)flicks(end,Y,41,u,dx,5);
   return
  }
  let w=f.r*(.72+.43*Math.sqrt(u)),a=f.a||0;
  switch(f.id){
   case 0:case 1:{
    let rad=w*.37,cy=y-(f.ground?0:32);
    const s=a+u*1.06;
    arc(x,cy,rad,s,2.57,15,INK,alpha);
    arc(x,cy,rad+3,s,2.46,6,f.id?CLAY:PAPER,alpha);
    if(f.id)arc(x,cy,rad+9,s+.58,1.78,2,PAPER,alpha);
    return
   }
   case 2:{
    if(f.r<=112&&++state.bursts>(opts.low?8:small?12:19))return;
    const big=f.r>90,cy=y-40;
    print(big?31:2,x,cy,w*1.01,w*.86,a,alpha*.89);
    if(big)print(3,x,cy,w*.62,w*.53,a-u*.6,alpha*.88);
    line(x-w*.38,cy+w*.17,x+w*.39,cy-w*.24,big?7:4,29,alpha);
    if(!opts.low)flicks(x,cy,w*.61,u,a,big?9:5,big);
    return
   }
   case 3:{
    const large=w>210,sz=Math.min(239,w);
    if(large)ring(x,y,w*.44,a+u,.87*alpha,CLAY,1.2);
    wash(x,y-5,w*.91,w*.42,a,.7*alpha);
    print(4,x,y+7,sz*.87,sz*(.68+u*.48),a*.08,alpha*(large?.78:.91),1,.87);
    if(!opts.low&&w>124)flicks(x,y-48,sz*.54,u,a,10,true);
    return
   }
   case 4:{
    if(w>183)ring(x,y,w*.435,2.2-u*1.3,alpha*.79,SAGE);
    print(5,x,y-21-u*18,w*.75,w*.48,0,.8*alpha);
    if(w>280)print(25,x,y-68-u*35,52,90,.14-u*.31,alpha*.94);
    return
   }
   case 5:{
    if(f.ground||w>210)ring(x,y,w*.434,a+u,alpha*.84,FROST);
    print(6,x,y+7,Math.min(222,w*.73),Math.min(186,w*.7)*(.44+.67*Math.pow(u,.24)),0,.85*alpha,1,.9);
    return
   }
   case 6:case 7:
    ring(x,y,w*.46,a+u*1.5,alpha,f.id===6?CLAY:PAPER);
    if(w>270)print(15,x,y,67,50,.1,alpha*.69);
    return;
   case 8:
    if(w<410||!R)ring(x,y,w*.44,-a-u,alpha,PAPER,1.2);
    wash(x,y,w*.53,w*.21,a,.53*alpha);
    if(w<380)print(3,x,y-27,Math.min(147,w),Math.min(104,w*.64),a,.59*alpha);
    return;
   default:print(2,x,y-24,w,w*.63,a,alpha)
  }
 }
 function danger(z,top=false){
  const u=lim(1-z.t/z.life),finish=u>.72,pulse=finish?(.5+.5*si(G.t*32)):0;
  // v4.7.0 — 몹이 줄어든 전장에서 정예·보물 정예·수문장의 전조가 더 밑고 밝게 읽히도록 보강.
  const major=!!(z.owner&&(z.owner.boss||z.owner.elite||z.owner.hoard));
  c.save();c.translate(z.x,z.y*ISO);c.scale(1,ISO);
  if(z.line)c.rotate(z.a);
  c.beginPath();
  if(z.line)c.rect(0,-z.r,z.line,z.r*2);
  else{c.arc(0,0,z.r,0,T);if(z.inner){c.moveTo(z.inner,0);c.arc(0,0,z.inner,0,T,true)}}
  if(top){
   c.globalAlpha=.62+.3*u;
   c.strokeStyle=INK;c.lineWidth=7.4;c.stroke();
   c.lineWidth=4;c.strokeStyle=finish?PAPER:'#d9583f';c.stroke();
   c.setLineDash([12,16]);c.lineDashOffset=-u*56;
   c.lineWidth=2.2;c.strokeStyle=finish?RED:PAPER;c.stroke();c.setLineDash([]);c.restore();return
  }
  // v4.4.0 — 주홍(#b23a2c) 먹물 전조. 차오를수록 짙어지고 마지막 순간 종이빛으로 번쩍인다.
  c.fillStyle='rgba(178,58,44,'+(.2+u*.32+(finish?.12*pulse:0)+(major?.08:0))+')';c.fill('evenodd');
  c.lineWidth=major?8.8:7.4;c.strokeStyle='#1b1210';c.stroke();
  c.lineWidth=major?4.4:3.6;c.strokeStyle=finish?'#f7ecd6':'#d3472d';c.stroke();
  c.lineWidth=major?1.9:1.4;c.strokeStyle=finish?'#b23a2c':'#ffd2a8';c.stroke();
  if(major&&!opts.low){
   // 정예·수문장 전조 바깥에 종이빛 파선 한 겹 — 잡몹을 벗어나도 멀리서 읽힌다.
   c.setLineDash([16,11]);c.lineDashOffset=-u*46;c.lineWidth=2.4;c.strokeStyle='rgba(246,222,190,'+(.45+.4*u)+')';c.stroke();c.setLineDash([])
  }
  // 붓 끝의 갈라진 먹선 — 경계마다 짧은 붓털 자국
  const seed=Math.floor(Math.abs(z.x*7+z.y*13))%997,hairs=opts.low?10:28;
  c.strokeStyle=finish?'#f4e6cf':'#b23a2c';c.lineWidth=2.3;c.lineCap='round';c.beginPath();
  if(z.line){
   for(let j=0;j<hairs;j++){const px=noise(seed+j*1.7)*z.line,sd=j%2?1:-1,len=6+noise(seed+j*3.3)*13;
    c.moveTo(px,sd*(z.r-2));c.lineTo(px+sd*len*.3,sd*(z.r+len))}
  }else{
   for(let j=0;j<hairs;j++){const a=noise(seed+j*1.7)*T,len=6+noise(seed+j*3.3)*14;
    c.moveTo(co(a)*(z.r-3),si(a)*(z.r-3));c.lineTo(co(a)*(z.r+len),si(a)*(z.r+len))}
  }
  c.stroke();
  if(!z.line&&z.inner){c.beginPath();c.arc(0,0,z.inner,0,T);c.strokeStyle='#141311';c.lineWidth=6;c.stroke();c.lineWidth=3;c.strokeStyle=finish?'#f3e6cd':'#e9d8c0';c.stroke()}
  // v4.7.0 — 수목 전투 VFX 2행(4~7): 정예·수문장 원형 전조를 진행률(0/0.4/0.72/0.9)에 맞춘 붓선 링으로 덮는다.
  if(major&&!z.line&&!opts.low&&pics['ink-combat-vfx']&&pics['ink-combat-vfx'].width){
   const ph=[0,.4,.72,.9];let fi=0;for(let k=0;k<ph.length;k++)if(u>=ph[k])fi=k;
   const sz=z.r*2*320/272;
   c.save();c.globalAlpha*=.82+.18*u;c.drawImage(pics['ink-combat-vfx'],(4+fi)%4*320,Math.floor((4+fi)/4)*320,320,320,-sz/2,-sz/2,sz,sz);c.restore()
  }
  c.clip('evenodd');
  if(z.line){
   print(30,z.line*.5,0,z.line*1.13,z.r*2.68,0,.66);
   c.fillStyle='rgba(178,58,44,'+(.14+u*.2)+')';c.fillRect(0,-z.r,z.line*u,z.r*2);
   c.fillStyle='rgba(244,223,187,'+(.17+u*.13)+')';c.fillRect(0,-z.r,z.line*u,z.r*2);
   line(z.line*u,-z.r,z.line*u,z.r,5,29);
   line(z.line*u,-z.r,z.line*u,z.r,2.6,30);
   for(let i=44;i<z.line;i+=64){line(i-13,-9,i,0,5);line(i-13,9,i,0,5)}
  }else{
   print(31,0,0,z.r*2.11,z.r*2.24,.38,.62);
   c.beginPath();c.arc(0,0,z.r*u,0,T);c.fillStyle='rgba(244,223,187,'+(.13+u*.17)+')';c.fill();
   c.strokeStyle=finish?'#f4e6cf':'#e8866a';c.lineWidth=2.4+u*1.4;c.stroke();
   if(!z.inner)print(15,0,0,z.r*.67,z.r*.67,.08,.94)
  }
  c.restore()
 }
 function arena(){
  const y=P.y*ISO;
  if(R){
   for(let v of G.circles){
    if(v.delay>0)continue;
    const x=v.x,y=v.y*ISO,r=v.r,a=lim(v.t*2);
    const mist=v.kind==='mist',surf=v.kind==='undertow';
    wash(x,y,r*2.24,r*2*ISO,0,.58*a);
    ring(x,y,r,G.t*.41,a*.85,mist?SAGE:surf?FROST:CLAY);
    if(mist){
     for(let j=0;j<3;j++){
      let g=j*2.094+G.t*.65;
      print(5,x+r*.49*co(g),y+r*.39*si(g),r*1.06,r*.61,.13*si(g),a*.63)
     }
     if(v.aw)print(13,x-r*.28,y-59-13*si(G.t*3),r*.61,r*.59,-.22,.62*a)
    }else print(surf?7:31,x,y,r*1.89,r*1.89*ISO,0,.74*a)
   }
   if(G.storm>0){c.save();c.fillStyle='rgba(12,11,10,'+Math.min(.33,G.storm*.3)+')';c.fillRect(0,0,MW,MH*ISO);c.restore()}
   for(let l of G.lights)if(!l.permanent&&l.t>0&&screenAt(l).y>110&&Math.abs(P.x-l.x)>66)txt('화력 '+(l.rank+1)+' · '+Math.ceil(l.t)+'초',l.x,l.y*ISO+13,14,PAPER);
   for(let o of G.souls){
    const xp=o.type==='xp',u=lim(o.t/(xp?.32:.48)),x=o.sx+(o.x-o.sx)*u,y=(o.sy+(o.y-o.sy)*u)*ISO-(xp?8:19)-(xp?2:4)*si(o.t*3+o.seed)-si(u*PI)*(xp?27:86);
    if(Math.abs(x-cam.x)>width*.5/cam.zoom+64||Math.abs(y-cam.y)>height*.5/cam.zoom+64)continue;
    if(xp){
     const w=o.value>2?6.4:4.2;
     if(o.pull&&!opts.low)line(x,y,x+Math.sign(x-P.x)*23,y+Math.sign(y-P.y*ISO)*12,2.4,29,.65);
     c.save();c.translate(x,y);c.rotate(o.seed+G.t*1.3);
     c.beginPath();c.moveTo(-w*1.21,w*.13);c.quadraticCurveTo(-w*.25,-w,w,-w*.39);
     c.lineTo(w*.38,w*.55);c.lineTo(-w*.66,w*.48);c.closePath();
     c.strokeStyle=INK;c.lineWidth=2.6;c.stroke();c.fillStyle=o.value>2?CLAY:'#d3dbca';c.fill();
     c.beginPath();c.moveTo(-w,0);c.lineTo(w*.6,-w*.27);c.strokeStyle=PAPER;c.lineWidth=1.24;c.stroke();c.restore()
    }else{
     const k=o.type,w=k==='ore'?35:k==='box'?59:49;
     fastShadow(x,y+14,w);wash(x,y,w*1.51,w*1.42,0,.85);
     if(k==='ore')cell('utility',7,x,y,w,w);else cell('abyss',{magnet:13,box:15,heal:14}[k],x,y,w,w);
     if(k==='box'||k==='magnet')txt(k==='box'?'보물함':'자석',x,y+w*.61,15,PAPER)
    }
   }
  }
  const z=R?.event;
  if(z?.id>=2){
   const b=z.id===3,x=z.x,y=z.y*ISO;
   wash(x,y,z.r*1.96,z.r*1.25,0,.55);
   ring(x,y,z.r,.44*G.t,.98,b?CLAY:PAPER,1.46);
   print(15,x,y,112,82,.1,.61);cell('relics',b?8:4,x,y,91,111,false,.86);txt(b?'피의 제단':'저주받은 성소',x,y-110,17,PAPER)
  }
  for(let h of G.danger)if(h.meteor){
   let u=h.t/h.life;const x=h.x+181*u,y=h.y*ISO-401*u;
   line(x+62,y-128,x,y,39,30,.87);print(4,x,y,66,96,.44,.95)
  }
  for(let v of G.wards){
   if(v.kind!=='pool'&&v.kind!=='firepit')continue;
   const x=v.x,y=v.y*ISO,r=v.r,m=v.tag===4,a=lim(v.t);
   ring(x,y,r,G.t*.88,a,m?SAGE:CLAY);print(m?5:31,x,y,r*1.97,r*1.32,0,a*.62);
   if(!m)print(4,x,y-17,r,r*.74,0,a*.55)
  }
  for(let f of G.fields){ring(f.x,f.y*ISO,f.r,.3*G.t,.82,CLAY);print(31,f.x,f.y*ISO,f.r*2,f.r*2*ISO,0,.63)}
 }

 function echo(a){
  const x=a.x,y=a.y*ISO,s=co(a.a)>=0?1:-1,j=si(PI*a.jump/.31),v=lim(a.t*3);
  let trail=state.tiger.get(a);
  if(!trail){trail=[];state.tiger.set(a,trail)}
  if(G.t-(trail[0]?.t??-1)>.052){trail.unshift({x,y,t:G.t});if(trail.length>4)trail.pop()}
  if(a.bomb){print(31,x,y-33,61,68,0,.9*v);print(4,x,y-52,54,69,0,v);print(15,x,y-35,27,26,.1,v);return}
  const r=a.awake?134:109;
  fastShadow(x,y,r);
  if(trail.length>=3){
   let last=trail[trail.length-1];
   line(last.x-s*62,last.y-24,x,y-29,31,28,v*.85);
   if(!opts.low)print(10,last.x-15*s,last.y-33,r*.87,53,-.08*s,v*.26,s)
  }
  const u=si(G.t*11);
  print(10,x,y-35-23*j-3*u,r+13*j,63+6*u+7*j,(-.12+.27*j)*s,v,s);
  if(j>.27)print(0,x+52*s,y-46-13*j,68,38,.34*s,.92*v,s)
 }
 function swells(){
  c.save();c.globalAlpha*=1-.29*state.density;
  if(R){
   for(let m of blades()){
    let x=m.x,y=m.y*ISO-33,w=m.inner?47:62;
    const turn=m.inner?-1:1;
    c.save();c.translate(x,y);c.rotate(Math.atan2(co(m.a)*ISO,-si(m.a))+(turn<0?PI:0));
    print(28,-w*.64,0,w*1.93,20,.21,.85);
    print(m.aw?30:29,-w*.72,-1,w*1.49,6,.17,.9);
    print(20,0,0,w,w,.83);
    c.restore()
   }
   for(let p of G.spells){
    let a=p.t*11+p.a,r=p.rad*(p.aw?103:91),x=p.x,y=p.y*ISO-35;
    arc(x,y,r*.58,a-2.65,3.1,17,INK,.95,.84);
    arc(x,y,r*.57,a-2.4,2.71,10,RED,.93,.84);
    print(22,x,y,r*.9,r,a,.96);
    if(p.aw)arc(x,y,r*.65,a-2.48,2.71,3,PAPER,.91,.84)
   }
   for(let j of G.lines){
    const u=lim(1-j.t/.49),r=j.r*Math.sqrt(u);
    ring(j.x,j.y*ISO,r,-.5+u,1-u*.77,PAPER,1.32);
    ring(j.x,j.y*ISO,r*.84,1-u,(1-u)*.74,RED);
    if(!R.awake[5])print(11,j.x,j.y*ISO-95-u*32,80,96,.12*si(u*T),.79*(1-u))
   }
   for(let f of G.fxFlow){
    const u=lim(1-f.t/f.life),w=f.size*(.56+u*.29),a=si(PI*Math.pow(u,.77));
    const k=motifs[f.i-6]??15,dx=f.x+(co(f.i)*u*45),dy=f.y*ISO-111-u*51;
    wash(dx,dy,w*1.16,w*.81,0,a*.71);print(k,dx,dy,w,w*(k===10?.56:1),.1*(1-u),a*.91)
   }
   if(G.thrill>.01){
    const u=1-Math.min(1,G.thrill);
    ring(P.x,P.y*ISO,124+u*236,.8-u,.63*si(PI*u),RED,1)
   }
  }
  for(const a of G.echoes)echo(a);
  for(let v of G.wards){
   const x=v.x,y=v.y*ISO-29,r=v.r,op=lim(v.t*4),u=lim(1-v.t/v.life);
   if(v.kind==='wind'){
    ring(x,y+29,r,G.t*3,.82*op);
    print(26,x,y-19,r*1.46,r*1.51,.12*si(G.t*7),op*.78);
    for(let j=0;j<3;j++){
     let ang=G.t*5+j*T/3;
     arc(x,y-14-21*j,r*(.61+j*.13),ang,3.91,8,j===0?INK:PAPER,op*.9,.38);
     if(v.v)print(12,x+r*co(ang),y-52+r*.54*si(ang),67,59,.24*si(ang),op,si(ang)<0?1:-1)
    }
   }else if(v.kind==='spear'){
    const a=Math.atan2(si(v.a)*ISO,co(v.a)),cx=co(a),cy=si(a);
    line(x-106*cx,y-106*cy,x+9*cx,y+9*cy,26,28,op);
    line(x-97*cx,y-97*cy,x,y,7,29,op*.78);
    print(24,x-12*cx,y-12*cy,41,108,a+PI/2,op);
    if(v.aw)print(6,x-58*cx,y-58*cy,47,46,a+.8,op*.8)
   }else if(v.kind==='chain'){
    const n=v.aw?3:2;
    for(let j=0;j<n;j++){
     const a=v.a+T*j/n,tx=x+co(a)*r,ty=y+si(a)*r*ISO;
     arc(x,y,r,a-1.1,1.13,17,INK,.8*op);
     arc(x,y,r+1,a-1.1,1.14,9,CLAY,.92*op);
     const l=Math.ceil(r/19),q=Math.atan2(si(a)*ISO,co(a));
     c.save();c.translate(x,y);c.rotate(q);
     const z=Math.hypot(tx-x,ty-y)/l;
     for(let b=2;b<l;b++){
      c.beginPath();c.ellipse(b*z,0,z*.79,b%2?4.7:2,0,0,T);
      c.strokeStyle=INK;c.lineWidth=5.4;c.stroke();c.strokeStyle=b%2?PAPER:'#c5ad8c';c.lineWidth=1.75;c.stroke()
     }c.restore();
     print(4,tx,ty-21,v.aw?87:60,v.aw?109:73,.19*co(a),.94*op);
     print(23,tx-5*co(a),ty-5*si(a),80,65,q+.61,op)
    }
   }else if(v.kind==='beam'){
    let size=67+76*u;
    line(x,y-387,x,y+20,76,28,.7*op);line(x-2,y-398,x-2,y+24,33,29,.99*op);
    line(x+10,y-341,x+12,y+21,6,30,op);
    print(v.tag===9?14:4,x,y-214+162*u,size,size,.34*u,op);
    ring(x,y+30,31+97*Math.sqrt(u),u,op,PAPER);
    if(!opts.low)flicks(x,y,107,u,1.3,16,true)
   }
  }
  for(let v of G.imprints){
   const u=lim(1-v.t/v.life),w=v.size*(.55+u*.44),a=(G.imprints.length>1?.68:.84)*si(u*PI);
   const i=v.i,mark=i===0?6:i===2?25:i===8?15:motifs[i]??15;
   let y=v.y*ISO-104-67*u;
   const scale=mark===25?.49:mark===15?.58:1;
   print(mark,v.x,y,w*scale,w*(mark===10?.58:mark===15?.58:.89),.11*si(u*5),a);
   if(mark===15||mark===25)for(let j of [-1,1])print(25,v.x+j*w*.38,y+11,23,67,j*.23,a*.9)
  }
  c.restore()
 }
 function foreground(){
  const busy=state.density;
  if(busy>.22||G.wards.length||G.echoes.length||G.imprints.length||G.fxFlow?.length||G.spells?.length){
   for(const z of G.danger)danger(z,true)
  }
  if(busy>.1||G.wards.length||G.echoes.length||G.imprints.length||G.fxFlow?.length||G.spells?.length||
    P.swing>0||P.dash>0||P.hurt>0||G.fx.some(f=>f.r>199&&Math.abs(f.x-P.x)<185&&Math.abs(f.y-P.y)<191)){
   if(busy>.1){
    const x=P.x,y=P.y*ISO;
    wash(x,y-40,172,144,0,.86*busy);
    print(28,x,y-37,113,99,-.22,.67*busy);
    arc(x,y,38,-.71,5.47,9,INK,busy,.43);
    arc(x,y,38,-.71,5.47,5,PAPER,busy,.43)
   }
   c.save();c.globalAlpha=.94;figure(P,false,true);c.restore()
  }
  slash()
 }
 function shot(b){
  let x=b.x,y=b.y*ISO-33,a=Math.atan2(si(b.a)*ISO,co(b.a)),w=b.friendly?52:35;
  line(x-w*co(a),y-w*si(a),x,y,w*.52,28,.95);
  line(x-w*co(a),y-w*si(a),x,y,w*.29,30,1);
  if(b.friendly)print(4,x,y,53,59,a+1.57);
  else{print(30,x,y,38,24,a,1);line(x-12*co(a),y-12*si(a),x+13*co(a),y+13*si(a),6,29)}
 }
 function borders(){
  const f=state.flash,age=f?G.t-f.since:2;
  if(f&&age<(f.full?.87:f.awakening?.46:.60)&&age>=0){
   let u=age/(f.full?.87:f.awakening?.46:.60),mix=Math.min(1,u*11)*(1-Math.pow(u,1.63));
   const d=small?61:91;
   c.save();c.globalAlpha=mix;
   for(let side of [-1,1]){
    const x=side<0?0:width,y=height*(side<0?.46:.60);
    print(28,x,y,height*.93,d*(1.93-u),side*1.585,.82,side);
    print(30,x-side*6,y-54,height*.54,d*.43,side*1.53,.62,side);
    print(2,x,y+height*.25,d*2.6,d*3.7,1.57,.68)
   }
   const size=(f.full?1.25:1)*(small?40:58)*(1+.45*Math.pow(1-lim(u*6),2));
   const x=width-size*.75-7,y=height*(portrait?.34:.32);
   print(28,x,y,size*1.79,size*1.47,.1,.86);print(15,x,y,size,size,-.073,1);
   if(f.full){print(29,x+1,y+size*.94,1.37*size,size*.13,-.08,.66)}
   c.restore()
  }
  if(G.red>.01||G.flash>.25){
   let op=Math.min(.52,G.red*1.46+Math.max(0,G.flash-.25)*.47);
   for(let s of [-1,1])print(31,s<0?0:width,height*.72,width*.51,width*.32,-s*.41,op,s)
  }
 }
 function loot(d){
  const stone=isStone(d),k=stone?2:d.it.grade,x=d.x,y=d.y*ISO;
  const h=(stone?176:[52,83,116,175][k])*(1+.055*si(visualT*3+x));
  shadow(x,y,34);
  const color=stone?(gradeOf(d.stone)?'#8ebbaa':'#bca7ce'):[PAPER,'#8aa6be','#d5bf8e','#c5583e'][k];
  if(k>0||stone){
   c.save();c.globalAlpha=.83;
   print(28,x,y-h*.48,h,30,-PI/2,.83);
   c.beginPath();c.moveTo(x-6,y);c.lineTo(x-4,y-h*.63);c.lineTo(x+1,y-h);c.lineTo(x+4,y-5);c.fillStyle=color;c.fill();
   line(x+2,y-6,x+2,y-h+9,2,29,.8);
   if(k===3||stone)print(k===3?15:25,x,y-h*.89,stone?22:33,33,.08);
   c.restore()
  }
  if(stone)cell('runes',d.stone,x,y-14,36,36);else cell(...equipImage(d.it),x,y-14,35,35)
 }
 function numbers(n){
  return n.c==='#ff8075'?'#ec8a73':n.big?'#f6e8c9':n.c==='#91de93'?SAGE:n.c==='#f1877f'?'#d68271':PAPER
 }
 return {update,figure,actor:mob,contact,impressions,marks,foreground,swells,danger,arena,shot,loot,borders,numbers,papers,print,fx:effect43};
})();

