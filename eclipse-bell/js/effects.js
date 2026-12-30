import * as T from '../lib/three.module.min.js'
import {clamp,TAU,ease} from './duel.js'
import {joint,V,seed} from './forge.js'
import {canvas} from './realm.js'
const {cos,sin,pow,PI}=Math
const add={blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide}
const ice=new T.Color(.23,1.7,3.5),gold=new T.Color(3.25,1.38,.16),blood=new T.Color(3.9,.074,.025)
function warning(parent){
 // Use the same local distance functions as the combat simulation. Positive distance is inside.
 const mat=new T.ShaderMaterial({...add,uniforms:{color:{value:new T.Color()},pct:{value:0},shape:{value:0},params:{value:V()},tail:{value:1}},
 vertexShader:'varying vec2 pos; void main(){pos=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 uniform vec3 color,params; uniform int shape; uniform float pct,tail;
 varying vec2 pos;
 void main(){
 float r=length(pos);
 float d=params.x-r;
 float wave=r/params.x;
 if(shape==1){
  float delta=params.y-abs(atan(pos.x,pos.y));d=min(d,delta*r);
 }
 if(shape==2){
  d=min(params.y-abs(pos.x),min(params.x-pos.y,pos.y+.65));
  wave=pos.y/params.x;
 }
 if(shape==3){d=min(d,r-params.z);wave=(r-params.z)/9.;}
 if(d<-.15)discard;
 float rim=1.-smoothstep(.012,.065,abs(d));
 float dots=smoothstep(.7,.9,cos(atan(pos.x,pos.y)*90.))*(1.-smoothstep(0.,.085,abs(d-.17)));
 float f=.065+.048*pct+.14*pow(pct,6.);
 float energy=(1.-smoothstep(.0,.04,abs(wave-pct)))*.22;
 float glow=.16*exp(-max(0.,d)*3.9);
 gl_FragColor=vec4(color*(f+rim*.8+dots*.31+energy+glow),tail*smoothstep(-.15,.0,d));
 }`})
 const plane=size=>new T.PlaneGeometry(size,size).rotateX(-PI/2)
 const geometry=plane(28),wide=plane(66),spot=plane(5.2),cone=plane(38),meshes=[],blades=[]
 for(let i=0;i<7;i++){
  const o=new T.Mesh(geometry,mat);o.renderOrder=2;parent.add(o);meshes.push(o)
  const k=new T.Mesh(new T.OctahedronGeometry(.17).scale(1,14,1),new T.MeshBasicMaterial({color:new T.Color(3,.18,.29)}))
  parent.add(k);blades.push(k)
 }
 return (g)=>{
  const a=g.area||g.field
  const fade=a?.done?(g.field?clamp(g.field.left*3):1-ease((g.b.u-.58)/.2)):1
  const n=a&&fade>0?(a.spots?.length||1):0
  for(let i=0;i<7;i++){
   const o=meshes[i],b=blades[i]
   b.visible=false;o.visible=i<n
   if(!o.visible)continue
   o.geometry=a.spots?spot:a.shape==='ring'?wide:a.key==='breath'?cone:geometry
   const c=a.spots?a.spots[i]:a
   o.position.set(c.x,.042,c.z);o.rotation.y=Math.atan2(a.fx,a.fz)
   if(a.spots){
    b.visible=true;b.position.set(c.x,7.8-6.85*ease((a.progress-.73)/.27),c.z);b.scale.setScalar(fade)
   }
  }
  if(n){
   const u=mat.uniforms
   u.color.value.copy(a.gold?gold:blood);u.shape.value=({sector:1,line:2,ring:3})[a.shape]||0
   u.pct.value=a.progress;u.params.value.set(a.len||a.r,a.angle||a.w||0,a.inner||0);u.tail.value=fade
  }
 }
}
function blade(parent,col){
 const geo=new T.PlaneGeometry(1,1,2,15),p=geo.attributes.position,uv=geo.attributes.uv
 const mat=new T.ShaderMaterial({...add,uniforms:{color:{value:col.clone()}},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;uniform vec3 color;void main(){float e=pow(st.x,1.7)*.47+smoothstep(.91,.99,st.x)*.9;gl_FragColor=vec4(color,e*st.y*st.y);}'})
 const m=new T.Mesh(geo,mat);m.frustumCulled=false;m.renderOrder=4;parent.add(m)
 const samples=[]
 return (socket,active,clock,ttl=.195,c=col)=>{
  if(!socket){samples.length=0;m.visible=false;return}
  if(active&&clock!==samples[0]?.t){
   const a=socket.base.getWorldPosition(V()),b=socket.tip.getWorldPosition(V())
   samples.unshift({a,b,t:clock})
  }
  while(samples.length&&(samples.at(-1).t<clock-ttl||samples.length>16))samples.pop()
  m.visible=samples.length>1
  if(!m.visible)return
  mat.uniforms.color.value.copy(c)
  for(let j=0;j<samples.length;j++){
   const {a,b,t}=samples[j]
   for(let i=0;i<3;i++){
    const k=j*3+i,w=.12+i*.45
    p.setXYZ(k,a.x+(b.x-a.x)*w,a.y+(b.y-a.y)*w,a.z+(b.z-a.z)*w)
    uv.setY(k,clamp(1-(clock-t)/ttl))
   }
  }
  geo.setDrawRange(0,12*(samples.length-1));p.needsUpdate=uv.needsUpdate=true
 }
}
export function effects(scene,flare){
 const group=joint(scene);group.userData.noMirror=true
 const rng=seed(61),warn=warning(group),sword=blade(group,ice),enemy=blade(group,gold)
 const shine=(color,w=1)=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:flare,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  o.scale.set(w,w,1);group.add(o);return o
 }
 const mark=shine(gold),charge=shine(ice),blast=shine(ice)
 // Soft contact occlusion prevents feet from hovering at grazing angles.
 const shadows=[1.8,5.8].map(w=>{
  const c=canvas(128),gr=c.createRadialGradient(64,64,1,64,64,64)
  gr.addColorStop(0,'rgba(0,0,0,.96)');gr.addColorStop(.46,'rgba(0,0,0,.56)');gr.addColorStop(1,'transparent')
  c.fillStyle=gr;c.fillRect(0,0,128,128)
  const o=new T.Mesh(new T.PlaneGeometry(w,w*.81).rotateX(-PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c.canvas),transparent:true,depthWrite:false}));group.add(o);return o
 })
 const max=512,objs=[],item=new T.Object3D(),up=V(0,1,0),temp=V(),shade=new T.Color()
 const shards=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({...add}),max)
 shards.frustumCulled=false;group.add(shards)
 function sparks(pos,col,n,speed=8,scale=1,vector=null){
  for(let i=0;i<n;i++){
   const v=V(rng()-.5,rng()-.31,rng()-.5).normalize().multiplyScalar((.25+rng()*.78)*speed)
   if(vector)v.add(vector)
   objs.push({p:pos.clone(),v,col,age:0,lifetime:.19+rng()*.6,size:scale*(.014+.027*rng()),jet:!!vector})
  }
  if(objs.length>max)objs.splice(0,objs.length-max)
 }
 const waves=Array.from({length:9},()=>{
  const o=new T.Mesh(new T.RingGeometry(.937,1,64),new T.MeshBasicMaterial({...add}));group.add(o);o.visible=false;return o
 })
 let w=0,burst=0
 function ring(pos,col,r,vertical=false,life=.42){
  const o=waves[w++%waves.length];o.visible=true;o.position.copy(pos);o.position.y=Math.max(.059,o.position.y)
  o.rotation.set(vertical?0:-PI/2,0,0);o.material.color.copy(col);o.userData={age:0,life,r,vertical}
 }
 function flash(pos,col,size){
  blast.position.copy(pos);blast.material.color.copy(col);blast.scale.set(size,size,1);burst=.22
 }
 // Slanted rain and suspended sparks follow the camera, with periodic motion in world space.
 const rainData=new Float32Array(1250*6),embersData=new Float32Array(390*3),rain=new T.BufferGeometry(),embers=new T.BufferGeometry()
 const weather=Array.from({length:1250},()=>[rng()*38-19,rng()*16,rng()*38-19,rng()])
 rain.setAttribute('position',new T.BufferAttribute(rainData,3));embers.setAttribute('position',new T.BufferAttribute(embersData,3))
 const lines=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xabccee,...add,opacity:.113}))
 const motes=new T.Points(embers,new T.PointsMaterial({color:new T.Color(3.8,.87,.21),...add,map:flare,size:.142}))
 lines.frustumCulled=motes.frustumCulled=false;group.add(lines,motes)
 function reset(){
  objs.length=0;burst=0;waves.forEach(o=>o.visible=false);sword(null);enemy(null)
 }
 function event(type,data,g){
  const {p,b}=g
  if(!p)return
  const player=V(p.x,1.2,p.z),toward=V(sin(p.face),0,cos(p.face)),at=player.clone().addScaledVector(toward,1.17),foe=V(b.x,2.81,b.z)
  if(type==='hit'){
   const c=data.a==='parry'?gold:data.crit?ice:gold
   sparks(at,c,data.crit?150:data.heavy?71:32,data.heavy?14:7,data.heavy?1.28:.84)
   flash(at,c,data.crit?5:2.05)
   if(data.heavy)ring(at,c,data.crit?4:1.44,true,.32)
   if(data.crit)ring(V(p.x,.12,p.z),ice,6.7)
  }
  if(type==='step'||type==='action'&&data==='dodge')sparks(V(p.x,.04,p.z),ice,type==='step'?4:16,2,.58)
  if(type==='hurt'){sparks(player,blood,52,9);flash(player,blood,2.6)}
  if(type==='parry'||type==='perfect'||type==='break'){
   const c=type==='perfect'?ice:gold
   sparks(at,c,92,14);ring(at,c,3.3,true);ring(V(p.x,0,p.z),c,4.2);flash(at,c,4.1)
  }
  if(type==='fall'||type==='awaken'){sparks(foe,gold,212,12,2.2);ring(V(b.x,.35,b.z),blood,11,false,.8);flash(foe,gold,7)}
  if(type==='strike'){
   const a=data
   if(a.shape==='spots'){
    for(const v of a.spots){ring(V(v.x,.08,v.z),blood,2.45);sparks(V(v.x,.08,v.z),blood,31,7,1.22)}
   }else if(a.shape==='circle'||a.shape==='ring'){
    ring(V(b.x,.15,b.z),blood,a.r,false,.58);sparks(V(b.x,.15,b.z),blood,155,14,1.9)
   }else if(a.key!=='breath'){
    const pos=V(a.x+a.fx*3.35,.11,a.z+a.fz*3.35)
    sparks(pos,gold,55,9);ring(pos,gold,2.6)
   }
  }
 }
 function frame(g,h,f,dt,cam){
  const {p,b,area:a,world:t}=g
  h.root.updateMatrixWorld();f.root.updateMatrixWorld()
  const step=g.stop>0?0:Math.min(dt,.084)*(g.slow>0?.32:1)
  warn(g)
  shadows[0].position.set(p.x,.022,p.z);shadows[1].position.set(b.x,.022,b.z)
  shadows[1].material.opacity=g.index===1?.54:1
  const active=p.action.startsWith('light')||['counter','execute','special','heavy'].includes(p.action)
  sword(h,active&&p.u>.135&&p.u<.8,t,p.action==='special'?.32:.18)
  const socket=f.claws&&['sweep','return'].includes(b.action)?f.claws[b.action==='sweep'?0:1]:f
  enemy(socket,a?.gold&&b.u>.35&&b.u<.73,t,.25)
  mark.visible=!!a&&!a.done
  if(mark.visible){
   socket.tip.getWorldPosition(mark.position)
   const size=.55+a.progress*1.3+ease((a.progress-.79)/.11)*1.5
   mark.scale.set(size,size,1);mark.material.color.copy(a.gold?gold:blood)
  }
  charge.visible=p.action==='charge'||p.action==='parry'||p.action==='special'||p.counter>0
  if(charge.visible){
   h.tip.getWorldPosition(charge.position)
   const sz=p.action==='charge'?.48+p.power*1.76:1.5;charge.scale.set(sz,sz,1)
   if(step)sparks(charge.position,ice,2,1.8,.8)
  }
  if(g.field&&step){
   f.tip.getWorldPosition(mark.position)
   mark.visible=true;mark.scale.set(3.5,3.5,1);mark.material.color.copy(blood)
   for(let j=0;j<24;j++){
    let theta=b.face+(rng()-.5)*1.21,speed=12+rng()*22
    sparks(mark.position,j%2?blood:gold,1,4,3.6,V(sin(theta)*speed,-3,cos(theta)*speed))
   }
  }
  if(g.mode==='victory'&&b.u<.63&&step)sparks(V(b.x+(rng()-.5)*3,2.71,b.z),gold,6,6,1.32)
  if(g.mode==='phase'&&step)sparks(V(b.x+(rng()-.5)*4,.27,b.z+(rng()-.5)*4),blood,7,9,1.5)
  blast.visible=burst>0;blast.material.opacity=clamp(burst/.22);burst-=step
  for(const o of waves)if(o.visible){
   const q=o.userData,u=clamp((q.age+=step)/q.life)
   if(q.vertical)o.quaternion.copy(cam.quaternion)
   o.scale.setScalar(q.r*(1-pow(1-u,2)));o.material.opacity=(1-u)**1.5;o.visible=u<1
  }
  let count=0
  for(let j=objs.length-1;j>=0;j--){
   const a=objs[j];a.age+=step
   if(a.age>a.lifetime){objs.splice(j,1);continue}
   a.v.y-=step*(a.jet?6:13.4);a.p.addScaledVector(a.v,step)
   if(a.p.y<.02){a.p.y=.02;a.v.y=Math.abs(a.v.y)*.42}
   const s=1-a.age/a.lifetime,w=a.size*s
   temp.copy(a.v).normalize();item.quaternion.setFromUnitVectors(up,temp)
   item.position.copy(a.p);item.scale.set(w,(.031+a.v.length()*.018)*s,w);item.updateMatrix()
   shards.setMatrixAt(count,item.matrix);shards.setColorAt(count++,shade.copy(a.col).multiplyScalar(s))
  }
  shards.count=count;shards.instanceMatrix.needsUpdate=true;if(shards.instanceColor)shards.instanceColor.needsUpdate=true
  lines.visible=g.index!==2
  for(let i=0;i<weather.length;i++){
   const [x,y,z,v]=weather[i],k=i*6
   const h=16-((y+t*(13+v*5))%16),l=.19+.36*v
   rainData[k]=x+h*.18;rainData[k+1]=h;rainData[k+2]=z
   rainData[k+3]=x+(h+l)*.18;rainData[k+4]=h+l;rainData[k+5]=z-.03
   if(i<390){embersData[i*3]=x+sin(t*1.7+v*8)*.61-t%6*.1;embersData[i*3+1]=(y+t*(v+.42))%11;embersData[i*3+2]=z+cos(t+v)*.33}
  }
  rain.attributes.position.needsUpdate=embers.attributes.position.needsUpdate=true
  motes.material.size=g.index===2?.235:.141
 }
 return {reset,event,frame}
}
