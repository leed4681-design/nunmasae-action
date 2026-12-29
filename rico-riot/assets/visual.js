const VIZ=(()=>{
const {W,H,R,DANGER,TOP}=Engine;let effects=[],shake=0,flash=0,clock=0,backgrounds={},low=false;let frameN=0,theme='standard';
const C=DATA.colors,TAU=Math.PI*2;const rnd=(a,b)=>a+Math.random()*(b-a);
const rgba=(hex,a)=>hex+Math.round(a*255).toString(16).padStart(2,'0');
function line(c,x,y,x2,y2,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()}
function circle(c,x,y,r,fill,stroke,width=1){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function polygon(c,x,y,r,n,rot,fill,stroke,lw=1){c.beginPath();for(let i=0;i<n;i++){let a=rot+TAU*i/n,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function text(c,s,x,y,size,col,weight=800,align='center'){c.font=weight+' '+size+'px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)}
function path(c,pts,fill,stroke,lw=1){c.beginPath();for(let i=0;i<pts.length;i++)i?c.lineTo(...pts[i]):c.moveTo(...pts[i]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function bg(theme){let cv=document.createElement('canvas');let d=low?1:2;cv.width=W*d;cv.height=H*d;let c=cv.getContext('2d');c.scale(d,d);
 let g=c.createRadialGradient(W/2,H*.4,0,W/2,H*.4,350);let palettes={mint:['#202b3d','#101725'],violet:['#2b2945','#161627'],cyan:['#1d3444','#101d2a'],red:['#372632','#211520'],blue:['#1e304a','#10182a'],green:['#1d3834','#111d26'],gold:['#3c332b','#201d22'],pink:['#382741','#21172b']},pal=palettes[theme]||palettes.mint;g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let x=8;x<W;x+=16)line(c,x,0,x,H,'#90b6e00a',.5);for(let y=6;y<H;y+=16)line(c,0,y,W,y,'#90b6e00a',.5);
 for(let x=16;x<W;x+=32){for(let y=18;y<H;y+=32)circle(c,x,y,.8,'#92b6df16')}
 for(let i=0;i<7;i++){c.strokeStyle='#7598bd13';c.lineWidth=.6;c.beginPath();c.arc(W/2,H*.52,30+i*30,0,TAU);c.stroke()}
 // District-specific circuit etchings. In the static background, so animation cost stays constant.
 let accent={mint:'#82bfce',violet:'#b5a2ff',cyan:'#75d6ff',red:'#ff9e90',blue:'#7cb2ff',green:'#8de3a3',gold:'#ffd18a',pink:'#ffa3e0'}[theme]||'#82bfce';
 if(theme==='violet'||theme==='gold'){for(let i=0;i<5;i++){polygon(c,W/2,H*.52,35+i*28,6,Math.PI/6,null,rgba(accent,.070),.8)}}
 else if(theme==='cyan'||theme==='blue'){for(let i=-H;i<W;i+=50)line(c,i,TOP,i+H,H,rgba(accent,.06),.8)}
 else if(theme==='red'||theme==='pink'){for(let i=0;i<5;i++){polygon(c,W/2,H*.46,45+i*32,4,0,null,rgba(accent,.07),.9)}}
 else if(theme==='green'){for(let x=24;x<W;x+=64){line(c,x,72,x,H-90,rgba(accent,.10),.8);for(let y=100;y<H-90;y+=64){circle(c,x,y,3,null,rgba(accent,.13));line(c,x,y,x+24,y,rgba(accent,.09),.8)}}}
 // Retro-futurist panel identity, danger trench and structural rails.
 c.fillStyle='#0e1625';c.fillRect(0,0,W,TOP-2);line(c,9,TOP-2,W-9,TOP-2,'#4e6d8a',1);c.fillStyle='#1e2b42';c.fillRect(0,TOP-3,7,H-TOP+3);c.fillRect(W-7,TOP-3,7,H-TOP+3);
 for(let y=TOP+4;y<H-4;y+=13){line(c,2,y,6,y+5,'#627b9c',1);line(c,W-6,y,W-2,y+5,'#627b9c',1)}
 c.fillStyle='#2b152463';c.fillRect(7,DANGER,W-14,25);line(c,9,DANGER,W-9,DANGER,'#e95b77',1.5);for(let x=12;x<W-10;x+=16){line(c,x,DANGER+8,x+8,DANGER+2,'#f8708955',1.4)}
 text(c,'위험선 · 일반 표적 1개 넘으면 목숨 −1',W/2,DANGER+16,9,'#f99aa6',750);
 line(c,9,H-20,W-9,H-20,'#52788d',2);for(let x=15;x<W-10;x+=18)line(c,x,H-13,x+6,H-13,'#456b7b',1);
 return cv
}
function tile(c,t,now){
 const col=t.type==='boss'?(t.variant==='bastion'?'#90cfff':t.variant==='recycler'?'#8df2ae':'#ff9bd3'):(C[t.type]||C.glass),r=t.r,x=t.x,y=t.y;let pulse=.5+.5*Math.sin(now*3.1+t.id);c.save();c.translate(x,y);if(t.flash>0){c.scale(1+t.flash*.6,1+t.flash*.6)} 
 // physical drop shadow underneath all targets
 circle(c,2,4,r+2,'#080d1769');c.shadowBlur=low?0:t.type==='boss'?18:12;c.shadowColor=rgba(col,.34);
 if(t.type==='glass'){
  polygon(c,0,0,r,6,Math.PI/6,'#173c41',col,1.6);c.shadowBlur=0;
  path(c,[[0,-r*.72],[r*.67,-r*.10],[0,r*.60],[-r*.67,-r*.10]],'#71ead038','#b6ffea90',1);
  path(c,[[0,-r*.72],[0,r*.60],[-r*.67,-r*.10]],'#90f5da40',null);path(c,[[0,-r*.72],[r*.67,-r*.10],[0,-r*.17]],'#d4fff030',null);line(c,-r*.60,-r*.48,-r*.22,-r*.69,'#f1fff6',1.5);line(c,-r*.62,-r*.10,r*.62,-r*.1,'#c4fff3a0',1);
 }else if(t.type==='armor'){
  polygon(c,0,0,r,8,Math.PI/8,'#322b56',col,2.1);c.shadowBlur=0;polygon(c,0,0,r*.72,8,Math.PI/8,'#191e38','#6f69a1',1.1);line(c,-r*.65,-r*.36,-r*.2,-r*.77,'#d2caff',1.3);line(c,r*.57,r*.39,r*.25,r*.75,'#514c7b',2);for(let i=0;i<4;i++){let a=i*TAU/4;circle(c,Math.cos(a)*r*.83,Math.sin(a)*r*.83,2.1,col)}
 }else if(t.type==='gold'){
  polygon(c,0,0,r,8,Math.PI/8,'#61462c',col,2.2);c.shadowBlur=0;circle(c,0,0,r*.67,'#292c39','#f1ba65',1.6);c.save();c.rotate(now*.58);for(let i=0;i<4;i++){c.rotate(Math.PI/2);line(c,0,-r*.84,0,-r*.64,'#ffebaa',2)}c.restore();polygon(c,0,0,r*.42,4,Math.PI/4,'#f2bd67','#ffe9aa',1)
 }else if(t.type==='mine'){
  polygon(c,0,0,r,6,Math.PI/6,'#60243b',col,2);c.shadowBlur=0;polygon(c,0,0,r*.63,3,-Math.PI/2,'#ff83934d',col,1.6);
  text(c,'!',0,1,21,'#ffe8e5',950);circle(c,0,-r-3,2.3+pulse*1.4,col)
 }else if(t.type==='prism'){
  polygon(c,0,0,r,4,0,'#253f6a',col,2);c.shadowBlur=0;polygon(c,0,0,r*.62,3,-Math.PI/2,'#a2c4fd','#e8f2ff',1.2);line(c,-r*.68,r*.15,r*.68,r*.15,'#a2c4fd',1.3);for(let i=0;i<3;i++){let a=now*.7+i*TAU/3;circle(c,Math.cos(a)*r*.75,Math.sin(a)*r*.75,2,'#effaff')}
 }else if(t.type==='mirror'){
  polygon(c,0,0,r,3,-Math.PI/2,'#21475d',col,2.3);c.shadowBlur=0;path(c,[[0,-r*.72],[r*.62,r*.39],[-r*.62,r*.39]],'#78d6ff36','#b0edff',1);
  line(c,-r*.42,r*.22,r*.4,-r*.1,'#c5f6ff',2.2);text(c,t.opened?'열림':'↯',0,-r*.67,9,t.opened?'#d5ffad':'#dcfaff',950);
 }else if(t.type==='surge'){
  polygon(c,0,0,r,6,now*.10,'#6b332d',col,2);c.shadowBlur=0;circle(c,0,0,r*.6,'#ff895338',col,1.3);for(let i=0;i<3;i++){let a=now*1.8+i*TAU/3;circle(c,Math.cos(a)*r*.78,Math.sin(a)*r*.78,2.5+pulse,col)}text(c,'↑',0,-r*.71,11,'#ffdcca',950);
 }else if(t.type==='repair'){
  polygon(c,0,0,r,6,Math.PI/6,'#265447',col,2);c.shadowBlur=0;line(c,-r*.45,0,r*.45,0,'#afffd1',3);line(c,0,-r*.45,0,r*.45,'#afffd1',3);text(c,'+',0,-r*.65,11,'#b5ffd6',900);
 }else if(t.type==='boss'){
  const ratio=clamp01(t.hp/t.max);
  if(t.variant==='bastion'){
    polygon(c,0,0,r+1,6,Math.PI/6,'#223a58',col,2.5);c.shadowBlur=0;
    polygon(c,0,0,r*.77,6,Math.PI/6,'#141e31','#a0c9ff',1.3);
    c.save();c.rotate(t.phase===2?now*.11:0);for(let i=0;i<6;i++){c.rotate(TAU/6);path(c,[[-r*.31,-r*.87],[r*.31,-r*.87],[r*.22,-r*.62],[-r*.22,-r*.62]],'#5c81af','#c4e3ff',1);line(c,-r*.25,-r*.81,r*.25,-r*.81,'#fff4da',1)}c.restore();
    if(t.shield>0){for(let i=0;i<t.shield;i++){let a=-Math.PI/2+i*TAU/Math.max(1,t.shield);c.strokeStyle='#8edbff';c.lineWidth=4;c.beginPath();c.arc(0,0,r+7,a,a+TAU/Math.max(1,t.shield)-.20);c.stroke()}text(c,'방패 ×'+t.shield,0,-r-12,10,'#b8ecff',950)}
    else text(c,'방패 해제',0,-r-12,9,'#b9ffba',900);
  }else if(t.variant==='recycler'){
    circle(c,0,0,r+1,'#21483e',col,2.4);c.shadowBlur=0;circle(c,0,0,r*.78,'#162d2d','#83e6a7',1.6);
    c.save();c.rotate(now*(t.phase===2?.85:.42));for(let i=0;i<3;i++){c.rotate(TAU/3);path(c,[[0,-r*.92],[r*.33,-r*.77],[r*.24,-r*.45],[-r*.24,-r*.45],[-r*.33,-r*.77]],'#528968','#b6ffe0',1.2)}c.restore();
    c.strokeStyle=t.disabled>0?'#ff917f':'#83efaf';c.lineWidth=2;c.beginPath();c.arc(0,0,r+6,0,TAU*ratio);c.stroke();text(c,t.disabled>0?'재생 정지':'재생 중',0,-r-10,10,t.disabled>0?'#ffb7ad':'#b4ffbb',900);
  }else{
    polygon(c,0,0,r,10,now*.12,'#4a2b51',col,2.5);c.shadowBlur=0;circle(c,0,0,r*.78,'#201b2e','#ffd2f6',1.3);
    c.save();c.rotate(-now*.42);for(let i=0;i<8;i++){c.rotate(TAU/8);path(c,[[-5,-r*.77],[5,-r*.77],[0,-r*.48]],'#e995c5','#ffd0ef',.8)}c.restore();
    polygon(c,0,0,r*.47,6,-now*.28,'#9a3f8350','#f3a8e7',1.4);text(c,'본체만',0,-r-10,10,'#ffd1f0',950);
  }
  if(t.phase===2){c.strokeStyle='#ffbb90';c.lineWidth=2;c.beginPath();c.arc(0,0,r+11,now,now+Math.PI*1.2);c.stroke();for(let i=0;i<4;i++){let a=i*TAU/4+now*.25;line(c,Math.cos(a)*r*.7,Math.sin(a)*r*.7,Math.cos(a)*(r+5),Math.sin(a)*(r+5),'#ffe0a8',1.8)}}
 }
 if(t.type!=='mine'){
  text(c,String(t.hp),0,t.type==='glass'?3:1,t.type==='boss'?26:t.hp>9?15:19,'#fff6e4',950);if(t.max>1){let width=r*1.15;c.fillStyle='#101524';c.fillRect(-width/2,r*.62,width,3);c.fillStyle=col;c.fillRect(-width/2,r*.62,width*clamp01(t.hp/t.max),3)}
 }
 if(t.flash>0){c.globalAlpha=t.flash*1.8;polygon(c,0,0,r,6,Math.PI/6,'#fff',null);c.globalAlpha=1}c.restore()
}
const clamp01=n=>Math.max(0,Math.min(1,n));
function event(e){
 let col=C[e.color]||'#7ff2d1';if(e.type==='hit'){if(e.combo%4===0){effects.push({kind:'ring',x:e.x,y:e.y,r:44,col,life:.28,max:.28})}shake=Math.max(shake,e.combo>5?3:1.7);for(let i=0;i<4;i++)spark(e.x,e.y,col,2);effects.push({kind:'float',x:e.x,y:e.y-15,msg:'+'+e.value,col,life:.52,max:.52,size:11})}
 if(e.type==='break'){shake=Math.max(shake,4);for(let i=0;i<(low?8:18);i++)spark(e.x,e.y,col,3.8);effects.push({kind:'ring',x:e.x,y:e.y,r:e.r*2.1,col,life:.29,max:.29});effects.push({kind:'float',x:e.x,y:e.y-24,msg:'+'+e.value,col:'#fff3c9',life:.75,max:.75,size:15})}
 if(e.type==='blast'){shake=Math.max(shake,8);flash=Math.max(flash,.19);effects.push({kind:'ring',x:e.x,y:e.y,r:e.r,col,life:.55,max:.55});for(let i=0;i<(low?12:32);i++)spark(e.x,e.y,col,4.4)}
 if(e.type==='redirect'){shake=Math.max(shake,4);effects.push({kind:'beam',x:e.x,y:e.y,tx:e.tx,ty:e.ty,col:'#80f9d6',life:.24,max:.24});effects.push({kind:'ring',x:e.x,y:e.y,r:45,col:'#80f9d6',life:.32,max:.32});for(let i=0;i<10;i++)spark(e.x,e.y,'#bffff1',3)}
 if(e.type==='launch'){for(let i=0;i<10;i++)spark(e.x,e.y,'#8df5d4',2.5);effects.push({kind:'ring',x:e.x,y:e.y,r:31,col:'#8df5d4',life:.23,max:.23})}
 if(e.type==='block'){effects.push({kind:'float',x:Math.max(74,Math.min(W-74,e.x)),y:Math.max(61,e.y-34),msg:e.reason==='main'?'피해 0 · 본체로!':'피해 0 · 반사·꺾기!',col:'#fff0b2',life:1.15,max:1.15,size:11})}if(e.type==='block'||e.type==='shieldBreak'){effects.push({kind:'ring',x:e.x,y:e.y,r:32,col:'#8edbff',life:.24,max:.24});for(let i=0;i<6;i++)spark(e.x,e.y,'#8edbff',2.5)}if(e.type==='escort'){effects.push({kind:'ring',x:e.x,y:e.y,r:32,col,life:.35,max:.35});for(let i=0;i<8;i++)spark(e.x,e.y,col,2.5)}if(e.type==='bossPhase'){shake=10;flash=.35;effects.push({kind:'ring',x:e.x,y:e.y,r:110,col:'#f69bd9',life:.55,max:.55})}if(e.type==='jackpot'){shake=Math.max(shake,8);flash=.28;effects.push({kind:'ring',x:W/2,y:H*.60,r:170,col:'#ffcf78',life:.65,max:.65});for(let i=0;i<(low?10:36);i++)spark(W/2,H*.60,'#ffe1a1',4)}if(e.type==='damage'){shake=Math.max(shake,9);flash=.4}
 if(e.type==='wall'||e.type==='return'){for(let i=0;i<3;i++)spark(e.x,e.y,'#7bb3c5',1.8)}
 if(e.type==='bossdown'){flash=.4;shake=13;effects.push({kind:'ring',x:e.x,y:e.y,r:150,col:'#ffb9ee',life:.8,max:.8})}
}
function spark(x,y,col,size){if(effects.length>(low?180:480))return;let a=rnd(0,TAU),v=rnd(55,215),life=rnd(.18,.52);effects.push({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:rnd(0,TAU),spin:rnd(-9,9),col,size:rnd(.7,size),life,max:life})}
function update(dt){clock+=dt;shake=Math.max(0,shake-dt*25);flash=Math.max(0,flash-dt*1.8);for(let f of effects){f.life-=dt;if(f.kind==='spark'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=35*dt;f.rot+=f.spin*dt}if(f.kind==='float')f.y-=dt*35}effects=effects.filter(f=>f.life>0)}
function draw(c,s,aim,view,dt,reduce=false){
 let theme=s?Engine.sectorInfo(s).theme:'mint';if(!backgrounds[theme]){if(Object.keys(backgrounds).length>=2)delete backgrounds[Object.keys(backgrounds)[0]];backgrounds[theme]=bg(theme)}let background=backgrounds[theme],d=view.d||1,w=view.w,h=view.h,sc=view.scale;c.setTransform(d,0,0,d,0,0);c.fillStyle='#101725';c.fillRect(0,0,w,h);
 c.save();c.translate(view.x+(reduce?0:rnd(-shake,shake)*sc*.65),view.y+(reduce?0:rnd(-shake,shake)*sc*.65));c.scale(view.sx||sc,sc);c.drawImage(background,0,0,W,H);
 let now=clock;if(s){let tint={violet:'#39306718',cyan:'#205c7118',red:'#7e334218',green:'#24674a18',gold:'#78532018',pink:'#6b305e18',blue:'#1f4b7518'}[Engine.sectorInfo(s).theme];if(tint){c.fillStyle=tint;c.fillRect(7,TOP,W-14,H-TOP)}let pressure=Engine.pressure(s),dangerCount=0;for(let t of Engine.living(s)){let shift=pressure.shift*(t.type==='boss'?.66:1),risk=t.y+t.r+shift>=DANGER;if(risk)dangerCount++;if(s.phase==='aim'&&t.y+t.r>DANGER-shift-35){let d=clamp01((t.y+t.r-(DANGER-shift-35))/(shift+35));c.save();c.setLineDash([3,4]);line(c,t.x,t.y+t.r,t.x,Math.min(DANGER,t.y+t.r+shift),rgba('#ff8d9c',.2+d*.55),1.2);c.setLineDash([]);if(risk){circle(c,t.x,t.y,t.r+4,null,'#ff879f',1.4);text(c,'!',t.x,t.y+t.r+10,10,'#ff8fa5',950)}c.restore()}tile(c,t,now);}if(s.phase==='aim'){if(dangerCount){let pulse=.45+.4*Math.sin(now*6);c.fillStyle=rgba('#ea5b77',pulse*.12);c.fillRect(8,DANGER-8,W-16,31);text(c,'⚠ 다음 위험 표적 '+dangerCount+' · 전진 +'+Math.round(pressure.shift),W/2,DANGER-13,10,'#ffadba',950)}else{text(c,'다음 표적 전진 +'+Math.round(pressure.shift),W/2,DANGER-13,9,'#92a7b7',750)}}

 if(s.phase==='aim'){
  if(s.turn===1){let target=s.targets.find(t=>t.type==='prism'&&!t.dead);if(target){let a=.5+.5*Math.sin(now*5);circle(c,target.x,target.y,target.r+7+a*5,null,'#a7c9ffb0',1.2);text(c,'탭',target.x,target.y-target.r-15,10,'#c0d9ff',950)}}
  let p={x:s.originX,y:s.originY};circle(c,p.x,p.y,17,'#466e5e44','#7df0cf',1.5);circle(c,p.x,p.y,8,'#eaffea','#9ff5c9',2);line(c,p.x-25,p.y+8,p.x+25,p.y+8,'#7ff2d165',1);
  let a=aim?.vector||Engine.launchVector(s,W/2,110),paths=Engine.previewVolley(s,a),pts=paths[0].points;for(let v of paths.slice().reverse()){c.save();c.setLineDash(v.echo?[3,7]:[5,6]);c.strokeStyle=v.echo?(aim?'#c5b2ff9e':'#aa9ce950'):(aim?'#bafde0d9':'#8ffff887');c.lineWidth=v.echo?1.4:aim?2.3:1.7;c.beginPath();for(let i=0;i<v.points.length;i++)i?c.lineTo(v.points[i].x,v.points[i].y):c.moveTo(v.points[i].x,v.points[i].y);c.stroke();c.restore();}
  for(let q of pts.slice(1)){let target=s.targets.find(t=>t.id===q.target);let color=target?.type==='mine'?'#ff7389':target?.type==='gold'?'#ffd27a':'#c7ffe6b8';circle(c,q.x,q.y,q.target?7:4,null,color,1.8);if(aim&&target?.type==='mine')text(c,'목숨 −1!',q.x,q.y-27,11,'#ff8ea2',950);if(aim&&target?.type==='gold')text(c,'금고',q.x,q.y-28,11,'#ffd27a',950)}
  let ax=p.x+a.x*25,ay=p.y+a.y*25;path(c,[[ax+a.x*12,ay+a.y*12],[ax-a.y*5,ay+a.x*5],[ax+a.y*5,ay-a.x*5]],'#8ff7d3');
 }
 if(s.phase==='flight'){
  for(let b of s.balls){if(b.dead)continue;c.save();for(let i=0;i<b.trail.length;i++){let q=b.trail[i],f=(i+1)/b.trail.length;circle(c,q.x,q.y,b.r*f*.9,rgba(b.echo?'#a39bff':'#84f3d6',f*.32));}
   c.shadowColor=b.echo?'#b2a3ff':'#90ffda';c.shadowBlur=low?0:19;circle(c,b.x,b.y,b.r,b.echo?'#cfc4ff':'#f1fff3',b.echo?'#a092f0':'#a1fbd9',1.5);c.shadowBlur=0;circle(c,b.x-2,b.y-2,b.r*.36,'#fff');c.restore()}
  if(aim&&s.flux>0){let b=s.balls.find(b=>b.id===aim.ballId&&!b.dead)||s.balls.filter(b=>!b.dead).sort((a,b)=>Math.hypot(a.x-aim.x,a.y-aim.y)-Math.hypot(b.x-aim.x,b.y-aim.y))[0];if(b){c.setLineDash([3,5]);line(c,b.x,b.y,aim.x,aim.y,'#87ecca',2);c.setLineDash([]);circle(c,aim.x,aim.y,11,null,'#9bf7d4',1.8);if(s.focus>0){c.strokeStyle='#d9fff0';c.lineWidth=3;c.beginPath();c.arc(b.x,b.y,15,-Math.PI/2,-Math.PI/2+TAU*clamp01(s.focus/(s.focusMax+.36)));c.stroke();text(c,b.echo?'분열 · 집중':'본체 · 집중',b.x,b.y-23,9,'#bfffe6',900)}}}
  let timer=clamp01(1-s.flight/s.flightMax);c.fillStyle='#203344';c.fillRect(15,TOP+1,W-30,3);c.fillStyle='#87eed0';c.fillRect(15,TOP+1,(W-30)*timer,3);
 }
 if(s.combo>0&&s.phase==='flight'){text(c,s.combo+'×',W-20,TOP+24,26,s.combo>=6?'#ffcf78':'#d5fff0',950,'right');text(c,'콤보',W-20,TOP+43,8,'#a5bdca',850,'right')}
 for(let f of effects){let a=clamp01(f.life/f.max);c.save();c.globalAlpha=a;if(f.kind==='spark'){c.translate(f.x,f.y);c.rotate(f.rot);path(c,[[-f.size*.6,-f.size*.6],[f.size*.45,-f.size*.3],[f.size*.10,f.size*1.5]],f.col,null)}else if(f.kind==='float'){text(c,f.msg,f.x,f.y,f.size,f.col,900)}else if(f.kind==='ring'){circle(c,f.x,f.y,f.r*(.25+.75*(1-a)),null,f.col,2.6*a+.5)}else if(f.kind==='beam'){line(c,f.x,f.y,f.tx,f.ty,f.col,2+4*a)}c.restore()}
 }
 if(flash>0&&!reduce){c.fillStyle=rgba('#f5af85',Math.min(.13,flash*.32));c.fillRect(0,0,W,H)}c.restore();
}
const iconCache={};
function icon(key){if(iconCache[key])return iconCache[key];let cv=document.createElement('canvas');cv.width=cv.height=120;let ctx=cv.getContext('2d'),boss=['bastion','recycler','eater'].includes(key),r=boss?39:({glass:20,armor:23,gold:23,mine:20,prism:22,mirror:22,surge:21,repair:22}[key]||20),scale=boss?1.05:1.85;ctx.translate(60,66);ctx.scale(scale,scale);tile(ctx,{id:1,x:0,y:0,type:boss?'boss':key,variant:boss?key:null,r,hp:boss?12:key==='armor'||key==='gold'||key==='mirror'?2:1,max:boss?12:key==='armor'||key==='gold'||key==='mirror'?2:1,phase:1,shield:key==='bastion'?3:0,flash:0,disabled:0},.35);return iconCache[key]=cv.toDataURL('image/png')}
function reset(){effects=[];shake=0;flash=0}
function quality(v){if(low!==v){low=v;backgrounds={}}}return{draw,update,event,reset,quality,icon}
})();
