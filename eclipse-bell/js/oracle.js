import * as T from '../lib/three.module.min.js'
import {TAU,ease,clamp} from './duel.js'
import {V,joint,metal,forge,surface,line,lathe,seed} from './forge.js'
const {PI,sin,cos,pow}=Math
export function oracle(){
 const root=joint(),body=joint(root),head=joint(body,0,4.32,.13),halo=joint(body,0,4.48,-.88),arms=[],skirts=[],wings=[],swords=[]
 const {add,finish}=forge(),rand=seed()
 const gold=metal(.84,.25),armor=metal(.55,.31),silk=metal(.12,.68),lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const G=0xe8b66c,I=0xefe4cd,D=0x24223d,W=0xfbf6e3,L=new T.Color(1.7,.5,5)
 const ring=(o,r,y,z,w=.023)=>add(o,gold,G,new T.TorusGeometry(r,w,5,48),0,y,z)
 const gem=(o,x,y,z,s=.1)=>add(o,lit,L,new T.OctahedronGeometry(s).scale(.7,1.7,.7),x,y,z)
 const trim=(o,pts,r=.023)=>add(o,gold,G,line(pts,r))
 function fin(o,m,c,start,mid,end,width,depth=.07,n=8){
  const path=new T.QuadraticBezierCurve3(V(...start),V(...mid),V(...end))
  const v=path.getPoint(.98).sub(path.getPoint(.02)).normalize(),t=V(v.y,-v.x,.0001).normalize()
  const geo=surface(4,n,(s,u)=>{const p=path.getPoint(u),w=.012+Math.pow(sin(PI*pow(u,.76)),.72);p.addScaledVector(t,width*w*cos(TAU*s));p.z+=depth*sin(TAU*s)*w;return p.toArray()})
  add(o,m,c,geo)
 }
 // Scalloped porcelain breastplate over an indigo surcoat
 add(body,silk,D,lathe([[.54,2.14],[.41,2.86],[.57,3.42],[.77,3.8],[.26,4.16],[.24,4.5]]).scale(1,.999,.76))
 for(let j=0;j<6;j++){
  let r=.51+j*.044,y=2.71+j*.172
  const f=(a,b)=>[sin(a)*r*(1+b*.17),y+b*.28-.19*pow(Math.abs(cos(a)),6),cos(a)*r*.79*(1+b*.14)]
  add(body,armor,j%2?I:0xd3c2a9,surface(32,3,(s,v)=>f(TAU*s,v)))
  trim(body,Array.from({length:33},(_,i)=>f(TAU*i/32,0)),.025)
 }
 for(const k of [-1,1]){
  for(let j=0;j<4;j++)fin(body,gold,G,[0,3.16+j*.12,.59],[k*.55,3.66,.79],[k*(.83-j*.09),3.93+j*.12,.18],.075)
  for(let j=0;j<10;j++){
   let a=k*(j+1)*.235
   fin(body,armor,I,[.29*sin(a),3.9,.3*cos(a)],[.74*sin(a),4,.7*cos(a)],[.92*sin(a),4.06+.3*j/10,.6*cos(a)],.12)
  }
  const up=joint(body,.87*k,3.78,0),lo=joint(up,0,-.95,.02);arms.push({k,up,lo})
  for(const [o,r,c] of [[up,.23,D],[lo,.19,I]]){
   add(o,armor,c,lathe([[.49,-1.03],[.6,-.83],[.83,-.68],[1,-.25],[.78,0],[.05,.12]],12).scale(r,1,r))
   for(let j=0;j<3;j++)add(o,gold,G,new T.TorusGeometry(r*(.59+j*.09),.026,5,12),0,-.92+j*.092,0,PI/2)
  }
  for(let j=0;j<4;j++)fin(up,j===3?gold:armor,j===3?G:I,[-k*.28,-.23,.12],[k*.38,.45,.42-j*.14],[k*(.62+j*.09),.16+j*.11,-.15],.22,.16)
  for(let j=0;j<5;j++)trim(lo,[[(j-2)*.052,-.96,0],[(j-2)*.105,-1.27,.1],[.097*(j-2),-1.4+.03*Math.abs(j-2),.24]],.034)
  // Alabaster funerary mask and a fan of plated temple feathers
  for(let j=0;j<8;j++)fin(head,j%2?gold:armor,j%2?G:I,[k*.22,.29,-.07],[k*(.48+j*.052),.4,.12],[k*(.51+j*.105),.68+j*.096,-.18-j*.09],.101)
  fin(head,lit,L,[k*.034,.25,.36],[k*.16,.30,.39],[k*.33,.33,.19],.033,.018)
  trim(head,[[k*.015,.46,.35],[k*.2,.36,.35],[k*.38,.44,.17]],.048)
  for(let j=0;j<3;j++)trim(head,[[k*(.13+j*.05),.19,.35-j*.039],[k*(.12+j*.028),-.006,.29-j*.03],[k*(.05+j*.02),-.16,.19]],.011)
  // Hinged wings, individual long primary feathers with metal quills
  const wing=joint(body,k*.6,3.65,-.48);wings.push({k,wing})
  for(let layer=0;layer<3;layer++)for(let j=0;j<18;j++){
   let a=j/17,sz=1-layer*.235,tipX=k*(1+3.35*Math.pow(1-a,.84))*sz,tipY=(2.98-5.05*a-.66*sin(a*PI))*sz
   const s=[k*.17,-a*.5,.07*layer],m=[tipX*.7,1.35+tipY*.23,.1*layer-.23],e=[tipX,tipY,-.9-.45*rand()]
   fin(wing,layer===2?armor:silk,layer===0?(j%2?0x73769a:0x51496b):layer===1?0xd3d3e3:I,s,m,e,(.24+rand()*.08)*sz,.075,9)
   if(j%2===0)trim(wing,[s,[m[0]*.5+e[0]*.25+s[0]*.25,m[1]*.5+e[1]*.25+s[1]*.25,m[2]*.5+e[2]*.25+s[2]*.25+.108],e],.012)
  }
 }
 add(head,armor,W,lathe([[.018,-.21],[.18,-.08],[.32,.14],[.377,.36],[.36,.57],[.24,.77],[.012,.87]]).scale(1,1,1.01))
 fin(head,gold,G,[0,-.1,.28],[0,.47,.49],[0,1.44,.05],.087,.042)
 gem(head,0,.58,.419,.083);gem(body,0,3.64,.722,.185)
 for(let j=0;j<15;j++){
  const a=j*TAU/15,o=joint(body,0,2.75,0),len=2.17+rand()*.73;skirts.push({o,a})
  const curve=(s,v)=>{
   let r=.51+1.22*pow(v,1.49)+.12*sin(s*TAU),th=(s-.5)*(.65-v*.18)+.26*v
   return [sin(th)*r,-v*(len-.34*Math.abs(s-.5)*2),cos(th)*r]
  }
  add(o,silk,j%2?0x565075:0xe4dfce,surface(10,10,curve))
  for(const s of [.08,.92])trim(o,Array.from({length:9},(_,i)=>curve(s,i/8)),.017)
  gem(o,...curve(.45,.84),.071)
 }
 for(let r of [1.1,1.2,1.63,1.69,1.86])ring(halo,r,0,0,r===1.63?.058:.019)
 for(let i=0;i<48;i++){
  let a=i*TAU/48,s=sin(a),c=cos(a),h=i%6===0?2.36:i%2?1.74:1.94
  fin(halo,i%6===0?lit:gold,i%6===0?L:G,[s*1.16,c*1.16,0],[s*1.43,c*1.43,.06],[s*h,c*h,0],.053,.042,4)
 }
 for(let i=0;i<6;i++){
  const o=joint(body),seg=joint(o);swords.push({o,seg})
  fin(seg,armor,I,[0,-.06,0],[0,-.68,0],[0,-2.68,0],.195,.111)
  fin(seg,lit,L,[0,.02,.022],[0,-.94,.194],[0,-2.66,.012],.049,.028)
  for(let k of [-1,1])fin(seg,gold,G,[0,.34,0],[k*.22,.08,.1],[k*.52,-.42,0],.068)
  add(seg,gold,G,new T.CylinderGeometry(.049,.08,.73,8),0,.32,0)
  ring(seg,.194,0,0,.038);gem(seg,0,0,.14,.102);gem(seg,0,.73,0,.079)
 }
 finish()
 const base=joint(swords[0].seg),tip=joint(swords[0].seg,0,-2.66)
 function pose({t=0,action:a='idle',u=0,phase=1,hurt=0}={}){
  const high=phase===2,st=a==='stun'?ease(u*3):a==='death'?ease(u*1.3):0
  const casting=['phase','nova','rain','halo','intro'].includes(a),spell=casting?sin(PI*u):0
  const cut=['sweep','return','rush','slam'].includes(a),load=cut?ease(u/.44):0,slash=cut?ease((u-.44)/.28):0,fall=ease((u-.72)/.28)
  const k=a==='return'?-1:1,twist=k*(.63*load-1.4*slash+.77*fall)
  body.rotation.set(st*.53+slash*(1-fall)*.22-spell*.26-hurt*.11,twist,sin(t*.56)*.048)
  body.position.y=.28+.15*sin(t*1.8)+spell*.85-st*1.9
  head.rotation.set(.18+.13*sin(t*1.25)-spell*.37,-twist*.5,cos(t)*.07);halo.rotation.z=t*(high?.48:.18);halo.scale.setScalar(1+spell*.33)
  for(const {o,a} of skirts)o.rotation.set(-.04+.092*sin(t*2.5+a*2)-.29*spell,a+.075*sin(t*1.67+a),.072*sin(t+a),'YXZ')
  for(let {k,wing} of wings)wing.rotation.set(-.1,.27*k*sin(t*1.27),k*(-.44+(high?.43:0)+.13*sin(t*1.62)+spell*.61-st*.8))
  for(let {k,up,lo} of arms){
   up.rotation.set(-.28+twist*k,.08,k*(.61+.12*sin(t*1.83)+spell*1.52+(high?.23:0)+.47*load*(1-fall)))
   lo.rotation.set(-.74+twist*.55+st*.47,0,k*.17)
  }
  swords.forEach(({o,seg},i)=>{
   const orbit=TAU*i/6+t*.56
   let s=i%2?1:-1,h=Math.floor(i/2),mix=high?.48:0
   o.position.set(s*(1.6+h*.67)+sin(orbit)*mix,3.26+h*.67+sin(t*2+i)*.3+spell*1.77,-.02+cos(orbit)*.62)
   o.rotation.set(-.12+.13*sin(orbit),orbit*.4,s*(.2+h*.093+.17*sin(t*1.27+i)+spell*.53))
   seg.scale.setScalar(1)
   if(cut&&i===0){
    let f=load*(1-fall)
    const overhead=a==='slam',theta=overhead?0:k*(1.48-2.96*slash)
    const aim=overhead?V(-.36,5.18-2.29*slash,1.12+2.13*slash):V(sin(theta)*1.95,2.26+1.98*(1-slash),cos(theta)*2)
    o.position.lerp(aim,f)
    o.rotation.set((overhead?(-2.9+2.34*slash):-1.33)*f,theta,0,'YXZ')
    seg.scale.setScalar(1+f*.42)
   }
  })
  lit.color.setRGB(1+spell*1.25,high?.54:1,high?.62:1)
  armor.emissive.setRGB(hurt,.31*hurt,.12*hurt)
 }
 pose();return {root,pose,base,tip}
}
