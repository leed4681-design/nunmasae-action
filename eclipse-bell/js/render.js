import * as T from '../lib/three.module.min.js'
import {V} from './forge.js'
import {clamp,diff,ease} from './duel.js'
import {hero} from './hero.js'
import {knight} from './knight.js'
import {oracle} from './oracle.js'
import {wyrm} from './wyrm.js'
import {realm,glowTexture} from './realm.js'
import {effects} from './effects.js'
function post(renderer){
 const opt={type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false}
 const sceneRT=new T.WebGLRenderTarget(2,2,{...opt,depthBuffer:true}),low=new T.WebGLRenderTarget(2,2,opt),blur=new T.WebGLRenderTarget(2,2,opt)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial()),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false
 const uni={tex:{value:null},glow:{value:blur.texture},axis:{value:new T.Vector2()},impact:{value:0},freeze:{value:0},flash:{value:0},seed:{value:0}}
 const shader=(frag)=>new T.ShaderMaterial({uniforms:uni,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 v;uniform sampler2D tex,glow;uniform vec2 axis;uniform float freeze,impact,flash,seed;
 void main(){`+frag+'}'})
 const bloom=shader(`
 vec3 a=vec3(0.);
 for(int i=-4;i<=4;i++){
 float f=float(i);vec3 s=texture2D(tex,v+axis*f).rgb;
 if(axis.x>0.)s=max(s-vec3(.64),vec3(0.));a+=min(s,vec3(6.))*exp(-.105*f*f);
 }gl_FragColor=vec4(a*.19,1.);
 `)
 const grade=shader(`
 vec2 d=v-.5;float r=dot(d,d);
 vec3 c=texture2D(tex,v).rgb;
 c+=texture2D(glow,v).rgb*.49;
 c*=vec3(1.01,1.026,1.04)*.77;
 c*=1.-r*(1.17+freeze*.62);
 c=mix(c,c*vec3(.55,1.04,1.41),freeze*.47);
 c+=vec3(.56,.025,.008)*impact*r*3.+flash*vec3(.26,.205,.14);
 c=max(c-.009,vec3(0.));
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 c=pow(clamp(c,0.,1.),vec3(.475));
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy+seed,vec2(.06711,.005837))))-.5)*.019;
 gl_FragColor=vec4(c,1.);
 `)
 const pass=(mat,rt,texture)=>{uni.tex.value=texture;quad.material=mat;renderer.setRenderTarget(rt);renderer.render(quad,cam)}
 return {
 resize(w,h){sceneRT.setSize(w,h);low.setSize(Math.ceil(w/4),Math.ceil(h/4));blur.setSize(low.width,low.height)},
 draw(scene,camera,g){
  renderer.setRenderTarget(sceneRT);renderer.render(scene,camera)
  uni.axis.value.set(1.22/low.width,0);pass(bloom,low,sceneRT.texture)
  uni.axis.value.set(0,1.22/low.height);pass(bloom,blur,low.texture)
  uni.freeze.value=clamp(g.slow*4);uni.impact.value=g.flash;uni.flash.value=g.stop>0?g.shake*1.2:0;uni.seed.value=g.world%13
  pass(grade,null,sceneRT.texture)
 }}
}
export async function prepare(canvas,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:false,powerPreference:'high-performance',antialias:false})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.12,140),flare=glowTexture(),setup=realm(renderer,scene,flare)
 const postFX=post(renderer),h=hero(),foes=[knight(),oracle(),wyrm()]
 scene.add(h.root,...foes.map(f=>f.root))
 const lights=await setup,fx=effects(scene,flare)
 let yaw=0,last=-1,quality=1,width=0,height=0,zoom=0,shake=1,time=0,lock=0
 const target=V(),point=V()
 function resize(w=innerWidth,l=innerHeight,scale=quality){
  width=w;height=l;quality=scale;camera.aspect=w/l
  const pixel=Math.min(devicePixelRatio||1,1.8,Math.sqrt(2250000/(w*l)))*scale
  const a=Math.round(w*pixel),b=Math.round(l*pixel)
  renderer.setSize(a,b,false);postFX.resize(a,b)
 }
 function project(x,y,z){
  const v=point.set(x,y,z).project(camera)
  return [(v.x*.5+.5)*width,(.5-v.y*.5)*height]
 }
 function frame(g,dt){
  const {p,b,world:t,index:i,mode:m}=g,foe=foes[i],d=g.distance,ratio=camera.aspect
  const init=last!==i||t<time||!time
  if(init){last=i;yaw=g.goal;fx.reset();zoom=0;lock=0}
  time=t
  h.root.position.set(p.x,0,p.z);h.root.rotation.y=p.face
  h.pose({...p,t,side:-p.side,phase:b.phase})
  foes.forEach((f,j)=>f.root.visible=i===j)
  foe.root.position.set(b.x,0,b.z);foe.root.rotation.y=b.face
  foe.pose({...b,t,u:b.action==='stun'?Math.min(b.u,ease(b.stun/.4)):b.u})
  const delta=init?1:1-Math.exp(-dt*10)
  yaw+=diff(g.goal,yaw)*delta
  const portrait=clamp((1.18-ratio)*1.48),close=1-ease((d-3)/6)
  const forward=V(Math.sin(yaw),0,Math.cos(yaw)),right=V(-forward.z,0,forward.x)
  const execute=p.action==='execute'||p.action==='special'
  const desire=execute?Math.sin(p.u*Math.PI)*.95:g.slow>0?.73:0
  zoom+=(desire-zoom)*delta
  const phase=m==='phase',intro=m==='intro',death=m==='victory'
  const cine=(phase||intro)?1-ease((b.u-.62)/.38):death?ease(b.u*2):0
  // Camera shoulder eases to the opposite side during a finisher.
  const side=(2.45-portrait*1.6)+zoom*1.46
  const back=5.35+close*1.04+portrait*.38+Math.max(0,d-12)*.06
  camera.position.set(p.x,2.39+close*.64+portrait*.55+clamp((d-9)/7)*1.45-zoom*.47,p.z).addScaledVector(forward,-back).addScaledVector(right,side)
  target.set(p.x,2.42+portrait*.28+close*.08-zoom*.54,p.z).addScaledVector(forward,Math.min(6,d*.71)).addScaledVector(right,.18*side)
  let fov=54+portrait*17.5+close*2.35-zoom*8.5
  if(cine>0){
   const a=death?.78:phase?-.87+b.u:1.05-b.u*1.53
   const dist=(death?8.2:phase?6.3:7.3-b.u*1.45)+portrait*1.75
   const v=V(b.x,death?2.34:phase?2.3:1.24+b.u*1.42,b.z).addScaledVector(forward,-Math.cos(a)*dist).addScaledVector(right,Math.sin(a)*dist)
   camera.position.lerp(v,cine)
   target.lerp(V(b.x,death?1.82:phase?3.9:3.68+.55*b.u,b.z),cine)
   fov+=(51+portrait*18-fov)*cine
  }
  h.root.visible=!(cine>.88&&!death&&camera.position.distanceTo(h.root.position)<4.2)
  // Keep stone spires and braziers from occluding a player near the boundary.
  for(let j=0;j<12;j++){
   const a=(j*2+1.5)*Math.PI/12-.11
   const dx=camera.position.x-17.4*Math.sin(a),dz=camera.position.z-17.4*Math.cos(a)
   if(dx*dx+dz*dz<1.7)camera.position.y+=.45
  }
  camera.position.x+=g.shake*shake*(Math.random()-.5);camera.position.y+=g.shake*shake*(Math.random()-.5)
  camera.lookAt(target);camera.rotateZ(shake*g.shake*Math.sin(t*84)*.035)
  camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  lights(g,camera,dt,quality);fx.frame(g,h,foe,dt,camera)
  postFX.draw(scene,camera,g)
 }
 resize()
 return {frame,resize,project,hit:fx.event,setShake(v){shake=v},get quality(){return quality}}
}
