import * as T from '../lib/three.module.min.js'
import {joint,V,lathe,seed,line,forge,metal} from './forge.js'
import {TAU} from './duel.js'
const {PI,sin,cos}=Math
export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
export function glowTexture(){
 const c=canvas(128),g=c.createRadialGradient(64,64,0,64,64,64)
 for(const [t,a] of [[0,1],[.08,.92],[.25,.38],[.6,.09],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 return new T.CanvasTexture(c.canvas)
}
function castle(scene,texture,flare){
 const {add,finish}=forge(),r=seed(1001),city=joint(scene)
 const rock=metal(.18,.81),bronze=metal(.85,.39),dark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),light=new T.MeshBasicMaterial({vertexColors:true})
 const map=texture.clone();map.repeat.set(1.3,2.8);rock.map=map
 const g=0xa17b47,s=0xa5b7cb,ink=0x182233,flames=[]
 function tower(x,z,height,w){
  const p=lathe([[w*1.6,-15],[w*1.6,0],[w*1.1,1],[w,height*.77],[w*1.23,height*.78],[w*1.2,height*.82],[w,height*.83],[w,height],[w*1.13,height*1.02],[w*.98,height*1.05],[w*.64,height*1.15],[.03,height*1.73]],8)
  add(city,dark,ink,p,x,0,z)
  for(let i=0;i<6;i++){
   let a=i*TAU/6
   add(city,dark,0x283444,lathe([[.2,0],[.19,height],[.28,height*1.06],[.02,height*1.36]],5),x+sin(a)*w,0,z+cos(a)*w)
   if(i%2===0)for(let k=0;k<3;k++)add(city,light,new T.Color(1.81,.45,.11),new T.CylinderGeometry(.033,.078,height*.067,4),x+sin(a+.35)*w*1.02,height*(.43+k*.126),z+cos(a+.35)*w*1.02)
  }
 }
 // Flying buttresses, spires and a broken arcade beyond the playable ring.
 for(let i=0;i<42;i++){
  let a=(i+.5)*TAU/42,rad=40+r()*26
  if(Math.abs(a-PI)>.19&&r()>.18)tower(sin(a)*rad,cos(a)*rad,5+r()*22,1+r()*1.65)
 }
 for(let i=0;i<24;i++){
  const a=(i+.5)*TAU/24,x=sin(a),z=cos(a),h=4.9+r()*5.6,R=24
  const gap=i===11||i===12||i===0||i===23,hi=gap?1.55:h
  add(city,rock,s,lathe([[1.32,-6],[1.32,.6],[1,1],[1,1.19],[.72,1.31],[.66,hi],[.89,hi+.15],[1,hi+.46],[.81,hi+.72],[.001,hi+.86]],8),x*R,0,z*R)
  for(let j=0;j<6;j++)add(city,rock,0xb1b3b9,new T.CylinderGeometry(.127,.195,hi+3,6),x*R+sin(j*PI/3)*.71,hi/2-1.48,z*R+cos(j*PI/3)*.71)
  if(!gap&&i%3!==1){
   add(city,rock,0x9593a2,lathe([[.72,0],[.58,.94],[.5,2],[.03,4.8]],8),x*R,hi+.54,z*R)
   for(let k of [-1,1]){
    const arc=[[0,0],[.18,1.75],[.95,3.28],[1.95,4.18],[3.1,5.04]].map(([d,y])=>[R*sin(a+d*k/R),y+4.1,R*cos(a+d*k/R)])
    add(city,rock,0x898999,line(arc,.48,6,9));add(city,bronze,g,line(arc.map(([x,y,z])=>[x*.981,y-.21,z*.981]),.06))
   }
  }
  // Low profile at the arena lip keeps the third-person camera clear.
  for(let j=0;j<7;j++){
   const t=a+(j-3)*TAU/168,H=.06+r()**3*.54
   add(city,rock,0x89929a,new T.BoxGeometry(.601,H+.55,.79),sin(t)*16.45,H/2-.28,cos(t)*16.45,0,t,r()*.11)
  }
  if(i%2===1){
   const A=a-.11,X=sin(A)*17.4,Z=cos(A)*17.4
   add(city,rock,s,lathe([[.67,-1],[.68,.24],[.47,.44],[.34,1.16],[.59,1.38],[.62,1.49],[.34,1.56]],10),X,0,Z)
   add(city,bronze,g,lathe([[.2,1.4],[.18,1.64],[.35,1.74],[.64,1.93],[.66,2.02],[.59,2.06]],12),X,0,Z)
   for(let j=0;j<9;j++)add(city,bronze,g,new T.ConeGeometry(.075,.85,5),X+.56*sin(j*TAU/9),2.06,Z+.56*cos(j*TAU/9))
   const mat=new T.SpriteMaterial({map:flare,color:new T.Color(5,1.24,.21),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
   const sp=new T.Sprite(mat);sp.position.set(X,2.26,Z);scene.add(sp);flames.push(sp)
   for(let j=0;j<7;j++)add(city,light,new T.Color(5,1.22,.12),new T.OctahedronGeometry(.1+r()*.13).scale(1,1+r()*3,1),X+r()*.55-.28,2.13+r()*.3,Z+r()*.55-.28,r()*.4,0,r()*.58-.21)
  }
 }
 for(let i=0;i<7;i++){
  const a=i*TAU/7
  for(let j=0;j<48;j++){
   let p=j/47,q=a+p*.69,h=16-5*sin(PI*p)+4*cos(PI*p)
   add(city,dark,0x151724,new T.TorusGeometry(.235,.065,4,8).scale(1.3,.7,1),34*sin(q),h,34*cos(q),j%2*1.5,q,-.44*cos(PI*p))
  }
 }
 finish(false)
 return flames
}
function environment(renderer){
 // HDR reflection lighting for polished metal. Large blue softboxes, gold sunset and white strips.
 const W=256,H=128,data=new Float32Array(W*H*4)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=i/W,v=j/H,strip=(x,y,w,h)=>Math.exp(-(((u-x)/w)**2+((v-y)/h)**2))
  const wide=strip(.24,.6,.13,.1),soft=strip(.81,.78,.09,.135),key=strip(.68,.62,.022,.27)+strip(.42,.68,.014,.16)+strip(.075,.64,.027,.27)
  const base=.026+.52*Math.max(0,v-.3),p=(j*W+i)*4
  data[p]=base+wide*5+key*4+soft*1.8;data[p+1]=base*1.16+wide*1.75+key*4.8+soft*2.22;data[p+2]=base*1.48+wide*.52+key*7+soft*3
  data[p+3]=1
 }
 const tex=new T.DataTexture(data,W,H,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 const pm=new T.PMREMGenerator(renderer),env=pm.fromEquirectangular(tex).texture;pm.dispose();tex.dispose();return env
}
function skyDome(scene,map){
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sky:{value:map},power:{value:0},tone:{value:V(1,.18,.035)},time:{value:0}},vertexShader:`
 varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 uniform sampler2D sky;uniform float power,time; uniform vec3 tone;varying vec3 dir;
 void main(){
  vec3 d=normalize(dir);
  vec2 st=vec2(.5+atan(d.x,-d.z)/6.283185*2.,.366+asin(d.y)*.65);
  vec3 clouds=texture2D(sky,vec2(st.x+time*.00085,clamp(st.y,.01,.99))).rgb;
  float r=length(d-normalize(vec3(.19,.27,-1.)));
  float e=abs(r-.145);
  float s=1.+.055*sin(time*2.3);
  float flicker=.86+.22*sin(atan(d.y-.26,d.x-.18)*37.+time)+clouds.r*2.;
  vec3 skycol=clouds*vec3(.94,1.,1.12)*.56+vec3(.018,.028,.046);
  skycol+=tone*(.115+power*.46)*exp(-r*2.1);
  skycol+=tone*flicker*exp(-e*16.)*.63;
  skycol=mix(skycol*.052+vec3(.011,.004,.008),skycol,smoothstep(.141,.146,r));
  skycol+=(tone+vec3(.17,.12,.03))*s*(.008/(e+.0015)+exp(-e*360.)*1.8);
  skycol=mix(skycol,vec3(.16,.213,.247)+tone*(.054+power*.063),(1.-smoothstep(-.095,.06,d.y))*.39);
  gl_FragColor=vec4(skycol,1.);
 }`})
 map.wrapS=T.MirroredRepeatWrapping;const sky=new T.Mesh(new T.SphereGeometry(90,40,20),material)
 sky.renderOrder=-10;scene.add(sky);return sky
}
function courtyard(scene,stone){
 let c=canvas(1024);c.drawImage(stone.image,0,0,1024,1024)
 const img=c.getImageData(0,0,1024,1024),data=img.data
 for(let i=0;i<data.length;i+=4){
  let h=data[i];data[i]=h;data[i+1]=Math.min(245,107+h*.74);data[i+2]=h
 }
 c.putImageData(img,0,0)
 const rough=new T.CanvasTexture(c.canvas);rough.wrapS=rough.wrapT=T.RepeatWrapping;rough.repeat.set(5,5);rough.anisotropy=4
 const m=new T.MeshStandardMaterial({color:0x8296a7,map:stone,roughnessMap:rough,roughness:.79,metalness:.12,bumpMap:rough,bumpScale:.125,envMapIntensity:.24})
 const geo=new T.CircleGeometry(16.9,128).rotateX(-PI/2)
 const ground=new T.Mesh(geo,m);ground.receiveShadow=true;scene.add(ground)
 const {add,finish}=forge(),trim=metal(.81,.47),intaglio=joint(scene)
 for(let r of [2.09,2.2,2.32,5.69,5.82,7.64,7.8,11.87,12.07,12.64,12.8,14.86,15,15.58,16.01]){
  const w=r===15?.13:.036
  add(intaglio,trim,0x836240,new T.RingGeometry(r-w,r,150),0,.009,0,-PI/2)
 }
 for(let j=0;j<144;j++){
  let a=j*TAU/144
  for(let radius of [7.75,12.3,15.37]){
   let y=j%12===0?.89:j%3===0?.39:.14
   add(intaglio,trim,0x816345,new T.PlaneGeometry(j%3===0?.063:.03,y),sin(a)*radius,.012,cos(a)*radius,-PI/2,a)
  }
  if(j%12===0){
   for(let k of [-1,1])add(intaglio,trim,0x615038,new T.PlaneGeometry(.056,4.8),sin(a+k*.106)*4.83,.013,cos(a+k*.106)*4.83,-PI/2,a+k*.36)
  }
 }
 finish(false)
 const fogSea=new T.Mesh(new T.CircleGeometry(80,64).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x2d3b46,metalness:.52,roughness:.31}))
 fogSea.userData.noMirror=true;fogSea.position.y=-1.82;scene.add(fogSea)
 return ground
}
export async function realm(renderer,scene,flare){
 const loader=new T.TextureLoader()
 const [stone,sky]=await Promise.all(['art/stone.webp','art/sky.webp'].map(file=>loader.loadAsync(file)))
 for(const tx of [stone,sky]){tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping}
 stone.repeat.set(5,5);stone.anisotropy=6
 scene.fog=new T.FogExp2(0x758596,.0205)
 scene.environment=environment(renderer);scene.environmentIntensity=.53
 const ground=courtyard(scene,stone),flames=castle(scene,stone,flare),dome=skyDome(scene,sky)
 const sun=new T.DirectionalLight(0xffc393,3.5),fill=new T.DirectionalLight(0xb3d9ff,1.95),hemi=new T.HemisphereLight(0xc6e2ff,0x564a58,.75)
 const hot=new T.PointLight(0xff692e,24,9),cold=new T.PointLight(0x62deff,6,4.2)
 const mobile=navigator.maxTouchPoints>0,shadowPixels=mobile?1024:1536
 sun.castShadow=true;sun.shadow.mapSize.set(shadowPixels,shadowPixels);sun.shadow.bias=-.00029;sun.shadow.normalBias=.033;sun.shadow.radius=2.4
 Object.assign(sun.shadow.camera,{left:-13,right:13,bottom:-13,top:13,near:1,far:60});sun.shadow.camera.updateProjectionMatrix()
 fill.position.set(-6,8,8)
 scene.add(sun,sun.target,fill,hemi,hot,cold)
 const fog=new T.Color(),tint=new T.Color(),light=new T.Color()
 const mirrorCam=new T.PerspectiveCamera()
 const mirror=new T.WebGLRenderTarget(400,240,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 const wm={value:new T.Matrix4()},reflection={value:mirror.texture}
 ground.material.onBeforeCompile=sh=>{
  sh.uniforms.refl=reflection;sh.uniforms.mirrorMat=wm
  sh.vertexShader='varying vec4 waterUv; uniform mat4 mirrorMat;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwaterUv=mirrorMat*modelMatrix*vec4(position,1.);')
  sh.fragmentShader='uniform sampler2D refl;varying vec4 waterUv;\n'+sh.fragmentShader.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>').replace('#include <opaque_fragment>',`
   vec2 q=waterUv.xy/waterUv.w*.5+.5;
   float wash=smoothstep(.15,.49,texture2D(bumpMap,vBumpMapUv).r);
   q+=vec2(normal.x,normal.z)*.022+vec2(0.,wash*.019);
   vec3 reflection=texture2D(refl,q).rgb;
   float shade=getShadowMask();
   outgoingLight=outgoingLight*vec3(.49,.62,.81)*(.35+.65*shade)+(.024+.21*wash)*min(reflection,vec3(2.4));
   #include <opaque_fragment>`)
 }
 let frame=0,prev=-1
 return (g,camera,dt,quality)=>{
  const {p,b,world:t,index:i}=g
  const k=b.phase===2?1:0,s=g.mode==='intro'?1:1-Math.exp(-dt*2.4)
  dome.position.copy(camera.position)
  const u=dome.material.uniforms
  u.time.value=t;u.power.value+=(k-u.power.value)*s
  tint.set([0xff6528,0x9d68ff,0xff3714][i]);u.tone.value.lerp(V(tint.r,tint.g,tint.b),s)
  scene.fog.color.lerp(fog.set(([ [0x516476,0x84433a],[0x586091,0x7b477e],[0x675761,0x853228] ])[i][k]),s)
  sun.color.lerp(light.set([[0xffcca3,0xff772f],[0xffd6ff,0xe691ff],[0xff9760,0xff4c1e]][i][k]),s)
  const x=(p.x+b.x)/2,z=(p.z+b.z)/2
  sun.position.set(x+7,13,z-15);sun.target.position.set(x,0,z);sun.intensity=3.6+k*1.52
  hot.position.set(b.x+sin(b.face)*1.82,3.14,b.z+cos(b.face)*1.82)
  hot.color.set(i===1?0xaa5dff:0xff6227);hot.intensity=(i===1?10:5)+k*15+25*b.hurt+(g.area&&!g.area.done?12*g.area.progress:0)
  cold.position.set(p.x+.54,1.2,p.z+.54);cold.intensity=2+(p.action==='charge'?p.power*12:0)+(g.slow>0?7:0)
  if(frame++%(mobile||quality<.85?3:2)===0||g.index!==prev||g.mode!=='play'){
   prev=g.index
   mirrorCam.copy(camera);mirrorCam.position.y*=-1
   const dir=camera.getWorldDirection(V());dir.y*=-1
   mirrorCam.up.set(0,-1,0);mirrorCam.lookAt(dir.add(mirrorCam.position));mirrorCam.updateMatrixWorld()
   wm.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
   ground.visible=false
   const skip=[];scene.traverseVisible(o=>{if(o.userData.noMirror){skip.push(o);o.visible=false}})
   renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam);renderer.shadowMap.autoUpdate=true
   for(const o of skip)o.visible=true
   ground.visible=true
  }
  flames.forEach((f,j)=>{let a=2.9+sin(t*7+j)*.36+sin(t*21+j*1.33)*.19;f.scale.set(a,a*1.35,1)})
 }
}
