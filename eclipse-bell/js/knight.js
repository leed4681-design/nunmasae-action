import * as T from '../lib/three.module.min.js';

// The keeper of the drowned bell. All plates are swept along their own
// cross sections, then welded into one draw per material on each bone.
export function knight(){
  const {sin,cos,abs,PI,pow,min,max,sqrt}=Math, TAU=2*PI
  const V=(...p)=>new T.Vector3(...p), Y=V(0,1,0), X=V(1,0,0), Z=V(0,0,1)
  const clamp=(u,lo=0,hi=1)=>min(hi,max(lo,u)), mix=(a,b,u)=>a+(b-a)*u
  const ease=u=>(u=clamp(u),u*u*(3-2*u)), fade=(u,x,y)=>ease((u-x)/(y-x))
  const root=new T.Group()
  root.name='철관왕 발테르'
  function bone(name,parent=root,x=0,y=0,z=0){
    const b=new T.Group(); b.name=name; b.position.set(x,y,z);parent.add(b);return b
  }
  const iron=0x344253, black=0x101826, dark=0x202b3c, ridge=0x637584, edge=0xa2b4bf
  const bronze=0x81502a, gold=0xd39a51, bright=0xffdc91, rust=0x541f1c
  const wool=0x181921, silk=0x611f28, white=0xffffff
  let seed=703
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  // Brushed, pitted steel. Keep the etching in a small shared mipmapped map.
  const px=256,pixels=new Uint8Array(px*px*4)
  for(let y=0;y<px;y++){
    let row=random()
    for(let x=0;x<px;x++){
      let i=(x+px*y)*4
      let b=235+random()*13+row*7-3*sin(y*.22+x*.09)-7*pow(random(),9)-12*pow(random(),55)
      pixels.set([min(255,b),min(255,b),min(255,b),255],i)
    }
  }
  for(let i=0;i<370;i++){
    let x=px*random(),y=px*random(),k=random()-.5,l=3+23*pow(random(),3)
    for(let j=0;j<l;j++){
      let p=4*(((x+j)&255)+256*((y+k*j)&255))
      pixels[p]=pixels[p+1]=pixels[p+2]=pixels[p]*(1-.4*random()*sin(PI*j/l))
    }
  }
  const scratch=new T.DataTexture(pixels,px,px)
  scratch.wrapS=scratch.wrapT=T.RepeatWrapping;scratch.magFilter=T.LinearFilter
  scratch.minFilter=T.LinearMipmapLinearFilter;scratch.generateMipmaps=true;scratch.needsUpdate=true
  const baseMat={vertexColors:true,side:T.DoubleSide}
  const steel=new T.MeshStandardMaterial({...baseMat,metalness:.68,roughness:.42,map:scratch,roughnessMap:scratch,bumpMap:scratch,bumpScale:.012})
  const cloth=new T.MeshStandardMaterial({...baseMat,metalness:.09,roughness:.78,map:scratch})
  const ember=new T.MeshBasicMaterial({...baseMat,toneMapped:false})
  const fissure=new T.MeshBasicMaterial({...baseMat,toneMapped:false})
  const bladeGlow=new T.MeshBasicMaterial({...baseMat,toneMapped:false})
  const swordSteel=steel.clone()
  const mats=[steel,cloth,ember,fissure,bladeGlow],molten=[],hotEdge=[]
  const palette=new Map()
  function tint(c){
    if(!palette.has(c))palette.set(c,new T.Color(c))
    return palette.get(c)
  }
  const ss=[-1,1]
  let batch
  function forge(b,build){
    batch=mats.map(()=>({p:[],c:[],uv:[],i:[]}))
    build()
    batch.forEach(({p,c,uv,i},j)=>{
      if(!i.length)return
      let g=new T.BufferGeometry()
      for(let [s,a,d] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(s,new T.Float32BufferAttribute(a,d))
      g.setIndex(i);g.computeVertexNormals()
      let m=new T.Mesh(g,b===sword&&j===0?swordSteel:mats[j])
      m.castShadow=m.receiveShadow=j<2; b.add(m)
      if(j===3)molten.push(m)
      if(j===4)hotEdge.push(m)
    })
    batch=null
    return b
  }
  function put(q,[x,y,z],color,u,v,gain=1){
    const {r,g,b}=tint(color);q.p.push(x,y,z);q.c.push(r*gain,g*gain,b*gain);q.uv.push(u,v)
  }
  function grid(n,h,point,color,m=0,tiles=1){
    let q=batch[m],start=q.p.length/3
    for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
      let a=start+j*(n+1)+i,u=i/n,v=j/h
      put(q,point(u,j,i,v),typeof color==='function'?color(u,j,i,v):color,u*tiles,v,1-random()*.055)
      if(i<n&&j<h)q.i.push(a,a+1,a+n+1,a+n+1,a+1,a+n+2)
    }
  }
  // A stack of asymmetric rings. Parameter order is y / width / depth /
  // forward / lateral / pointed front / crest / fluting / side flare.
  function shell(rows,c,n=16,m=0){
    grid(n,rows.length-1,(u,j)=>{
      let [y,w,d,z=0,x=0,dip=0,keel=0,flute=0,lift=0]=rows[j],
        a=TAU*u,k=cos(a),s=sin(a),p=max(0,k),f=1+flute*cos(8*a)
      return [x+w*s*f,y-dip*p**6+lift*abs(s)**4,z+d*k*f+keel*p**12]
    },Array.isArray(c)?(_,j)=>c[j]:c,m,2)
  }
  // Bevelled edges and wirework.
  function tube(pts,r,c,n=6,m=0){
    const p=pts.map(a=>V(...a)), rings=[]
    let front=Z.clone()
    for(let j=0;j<p.length;j++){
      let t=p[min(p.length-1,j+1)].clone().sub(p[max(0,j-1)]).normalize()
      if(abs(t.dot(front))>.985)front=abs(t.x)>.95?Y.clone():X.clone()
      let right=t.clone().cross(front).normalize()
      front=right.clone().cross(t).normalize()
      let a=Array.isArray(r)?r[j]:r
      rings.push([right.multiplyScalar(a),front.clone().multiplyScalar(a)])
    }
    grid(n,p.length-1,(u,j)=>p[j].clone().addScaledVector(rings[j][0],sin(u*TAU)).addScaledVector(rings[j][1],cos(u*TAU)).toArray(),Array.isArray(c)?(_,j)=>c[j]:c,m)
  }
  function facet(a,b,c,color,m=0){
    let q=batch[m],k=q.p.length/3
    for(let p of [a,b,c])put(q,p,color,p[0],p[1]+p[2])
    q.i.push(k,k+1,k+2)
  }
  // Raised medallions and Gothic lancets. Intrados and extrados shade separately.
  function jewel(x,y,z,w,h,d,c=gold,m=0){
    const cs=Array.isArray(c)?c:[c,c,c,c]
    const p=[[x,y+h,z],[x-w,y,z],[x,y-h,z],[x+w,y,z]]
    for(let i=0;i<4;i++)facet(p[i],p[(i+1)%4],[x,y,z+d],cs[i],m)
  }
  const gilt=[bright,gold,bronze,gold],silver=[edge,ridge,iron,ridge]
  function plate(rows,color=iron,n=16,rim=.036){
    const a=rows[0],b=rows[rows.length-1]
    shell(rows,color,n)
    function lip(a,dy,w){
      let p=a.slice();p[0]+=dy;p[1]+=w;p[2]+=w;return p
    }
    shell([lip(a,-.017,-.038),lip(a,-.008,.006),lip(a,rim*.33,.017),lip(a,rim,.012),lip(a,rim*1.28,-.023)],[bronze,gold,bright,gold,bronze],n)
    if(n>12)shell([lip(b,-.012,.004),lip(b,.008,.006),lip(b,.022,-.025)],[bronze,gold,bronze],n)
  }
  function flare(x,y,z,w,h,k,tail=0){
    const a=[[x,y,z],[x+w*.51,y+h*.32,z+k*.25],[x+w*.89,y+h*.72,z+k*.72],[x+w,y+h,z+k]]
    tube(a,[.132,.09,.046,.002],tail?[bronze,gold,bright,gold]:[black,iron,ridge,edge],8)
    tube([a[0],a[1]],[.145,.097],[gold,bronze],8)
  }
  const hips=bone('Tassets'),chest=bone('Cuirass'),head=bone('Crown',chest,0,1.79,.04)
  const thighs=[],boots=[],knees=[],arms=[],wrists=[],shoulders=[]
  const sword=bone('Oathbreaker'),claw=bone('Fist')
  const tip=bone('Point',sword,0,4.72,0),base=bone('Ricasso',sword,0,.57,0)
  forge(hips,()=>{
    shell([[-.49,.38,.33],[-.2,.72,.48],[.11,.67,.45],[.4,.56,.4]],black)
    for(let s of ss){
      for(let i=0;i<3;i++){
        let x=s*(.62-.065*i),y=-.61+.207*i
        plate([[y,.39,.57,-.025,x,.16,.015,.02,.065],[y+.145,.36,.545,0,x-s*.023,.14,.015],[y+.28,.302,.51,0,x-s*.069,.092,.019]],i===2?iron:dark,12,.027)
        tube([[x,y-.124,.571],[x,y+.025,.555],[x-s*.05,y+.123,.535]],[.026,.013,.005],gold,5)
      }
    }
    shell([[-.032,.77,.557],[.006,.802,.565],[.16,.787,.529],[.215,.704,.491]],[bronze,gold,dark,gold])
    for(let i=0;i<14;i++){
      let a=i*TAU/14
      tube([[.77*sin(a),.078,.536*cos(a)],[.83*sin(a),.078,.594*cos(a)]],[.047,.02],gold,6)
    }
    jewel(0,.066,.59,.265,.216,.081,gilt);jewel(0,.066,.635,.164,.16,.067,silver)
    jewel(0,.066,.684,.078,.098,.029,white,2)
  })
  forge(chest,()=>{
    shell([[-.34,.62,.444],[.51,.672,.486],[1.17,1.16,.567],[1.56,1.04,.533],[1.82,.493,.39]],black)
    for(let i=0;i<4;i++){
      let y=.013+.215*i,w=.651+.064*i,d=.48+.054*i
      plate([[y,w+.068,d,0,0,.074,.083,.03],[y+.108,w+.038,d-.008,0,0,.06,.088,.02],[y+.29,w+.02,d-.066,0,0,.05,.039]],i%2?iron:dark,16,.023)
      for(let s of ss)tube([[0,y+.03,d+.078],[.28*s,y+.109,d-.016],[.5*s,y+.174,d-.145]],[.022,.019,.005],ridge,5)
    }
    // Deep breastplate with stepped belly, raised crest and gold rib fans.
    const bust=[[.947,.929,.638,0,0,.238,.147,.012],[1.04,1.038,.707,0,0,.226,.15],[1.345,1.21,.75,0,0,.178,.136],[1.585,1.102,.657,-.018,0,.15,.149],[1.741,.71,.49,-.053,0,.07,.102]]
    plate(bust,[dark,iron,ridge,iron,dark],32,.062)
    // Sample the breast casting to seat its wirework directly on the plate.
    function along(x,v,h=.015){
      let j=clamp(Math.floor(v),0,3),r=bust[j].map((a,i)=>mix(a,bust[j+1][i],v-j))
      let k=sqrt(max(.001,1-(x/r[1])**2))
      return [x,r[0]-r[5]*k**6,r[3]+r[2]*k+r[6]*k**12+h]
    }
    for(let s of ss){
      for(let i=0;i<4;i++){
        const v=.773+.517*i, w=.767+.047*i
        const P=(x,d,h)=>along(x*s*w,v+d,h)
        tube([P(.021,0),P(.21,.076),P(.433,.116),P(.654,.186),P(.863,.319),P(1,.61)],
          [.032,.041,.039,.032,.018,.002],[bronze,gold,bright,gold,bronze,gold],7)
        tube([P(.221,.108),P(.428,.233),P(.565,.433)],[.012,.022,.002],gold,5)
      }
      for(let i=0;i<6;i++){
        const [x,y,z]=along(s*(.197+i*.104),3.205)
        jewel(x,y,z,.031,.043,.029,gilt)
      }
      const crack=[[.03,2.16],[.252,2.14],[.316,1.992],[.462,1.959],[.431,1.822],[.582,1.731],[.716,1.711],[.74,1.465],[.821,1.5],[.934,1.244]]
      tube(crack.map(([x,v])=>along(x*s,v,.041)),[.043,.036,.023,.032,.022,.027,.014,.021,.009,.002],white,5,3)
      tube([[.462,1.959],[.531,2.121],[.608,2.074],[.67,2.217],[.791,2.158],[.842,2.347]].map(([x,v])=>along(x*s,v,.037)),[.026,.019,.012,.014,.01,.001],white,4,3)
    }
    jewel(0,1.205,.88,.179,.464,.109,gilt)
    jewel(0,1.215,.917,.115,.315,.095,[bronze,black,black,gold])
    jewel(0,1.218,.986,.067,.248,.043,white,2)
    // Layered high gorget and weathered red neck wrap.
    shell([[1.45,.63,.458],[1.69,.694,.536],[1.839,.657,.515],[1.947,.507,.43]],[black,rust,silk,black],24,1)
    for(let i=0;i<2;i++)plate([[1.631+.143*i,.616+.056*i,.55+.052*i,0,0,.181,.095,.01,.1],[1.86+.149*i,.697+.027*i,.588,0,0,.221,.12,.03,.237]],i?dark:iron,16,.028)
  })

  forge(head,()=>{
    // The hollow visor is recessed behind two independently swept plates.
    shell([[-.018,.212,.262],[.166,.407,.461],[.537,.47,.51],[.838,.424,.444],[.971,.312,.339],[1.044,.1,.085]],black,20)
    plate([[.139,.364,.445,.084,0,.133,.13],[.264,.436,.463,.084,0,.045,.126],[.538,.453,.504,.033,0,.173,.138]],[dark,iron,dark],20,.025)
    plate([[.733,.475,.543,.008,0,.211,.109],[.893,.476,.477,0,0,.134,.083],[1.018,.355,.314,0,0,-.018,.113],[1.062,.001,.001]],[dark,ridge,iron,dark],20,.049)
    for(let s of ss){
      let a=[.042*s,.446,.651],b=[.373*s,.622,.375]
      facet(a,[.224*s,.476,.549],b,white,2)
      facet(a,b,[.221*s,.562,.56],white,2)
      tube([a,[.223*s,.524,.573],b],[.01,.031,.007],white,7,2)
      // Raised barbutes along the lower face.
      for(let i=0;i<5;i++){
        const x=.038+i*.073
        tube([[x*s,.039+i*.036,.656-i*.054],[x*s,.212+i*.014,.694-i*.053],[x*s,.362+i*.038,.656-i*.055]],[.002,.022,.009],[bronze,ridge,bright],6)
        if(i<4)tube([[(x+.028)*s,.119+i*.031,.678-i*.055],[(x+.028)*s,.224+i*.014,.688-i*.054],[(x+.029)*s,.33+i*.036,.665-i*.055]],[.002,.014,.006],white,5,3)
      }
      tube([[0,.008,.619],[.138*s,.091,.54],[.294*s,.182,.426],[.451*s,.461,.222],[.493*s,.804,.012]],[.022,.024,.03,.032,.002],[bronze,gold,bright,bronze,gold],6)
      tube([[0,.529,.663],[s*.226,.602,.591],[s*.407,.754,.34],[s*.5,.894,.124],[s*.534,1.101,.066]],[.046,.044,.059,.047,.003],[bright,gold,bright,bronze,gold],7)
      tube([[s*.336,.31,.431],[s*.484,.575,.167],[s*.492,.77,-.103],[s*.378,.981,-.364]],[.118,.102,.062,.002],[bronze,iron,bronze,bright],7)
      jewel(.413*s,.559,.304,.112,.184,.057,gilt)
      // The antlers take the shape of broken bell handles, banded with gold.
      const path=new T.CatmullRomCurve3([[.335,.717,-.046],[.647,.76,.008],[.936,.943,.13],[1.105,1.312,.272],[1.098,1.54,.213],[1.005,1.952,.018]].map(([x,y,z])=>V(s*x,y,z)))
      let pts=[],width=[],cols=[]
      for(let i=0;i<=36;i++){
        let u=i/36,f=(1-u)**.699
        pts.push(path.getPoint(u).toArray())
        let band=(i>=3&&i<=5)||i===9||i===21||i===23||i===29
        width.push(.258*f*(band?1.09:i%2?.945:1)+.001)
        cols.push(band?gold:i>31?bright:i>25?bronze:i%2?dark:iron)
      }
      tube(pts,width,cols,13)
      for(let j=4;j<34;j+=6){
        let d=pts[j+1],p=pts[j],f=width[j]*1.022
        tube([p,d],[f,f*.941],white,12,3)
      }
      let leak=[]
      for(let j=0;j<34;j++){
        let [x,y,z]=pts[j]
        leak.push([x+.018*sin(j*1.52),y,z+width[j]])
      }
      tube(leak,leak.map((_,i)=>.014*(1+sin(i)*.4)*(1-i/37)),white,4,3)
      tube([[s*.462,.667,.126],[s*.777,.706,.246],[s*.979,.869,.407],[s*1.127,1.249,.471],[s*1.121,1.48,.38],[s*1.03,1.89,.052]],[.033,.041,.028,.022,.016,.003],[bronze,gold,bronze,bright,gold,gold],6)
      flare(s*.84,.915,.055,s*.263,.547,-.442,1)
      flare(s*.541,.732,-.077,s*.135,.583,-.343)
    }
    // An openwork cathedral crown, intact only at the front.
    for(let i=-4;i<5;i++){
      let a=i*TAU/10,k=sin(a),p=cos(a),h=i===0?.693:i%2===0?.462:.278
      tube([[k*.445,.805,p*.473],[k*.481,1.006,p*.505],[k*.537,1.028+h*.38,p*.568],[k*.53,1.061+h,p*.629]],[.103,.069,.048,.003],[bronze,bright,gold,bright],6)
      tube([[k*.522,.818,p*.548],[k*.528,.952,p*.571],[k*.542,1.021+h*.34,p*.576],[k*.53,1.061+h,p*.631]],[.032,.026,.015,.001],white,5,3)
      if(abs(i)<3){
        let b=a+TAU/10
        tube([[k*.467,1,p*.49],[sin(a+.314)*.504,.921,cos(a+.314)*.52],[sin(b)*.477,1.008,cos(b)*.518]],[.028,.037,.028],gold,5)
      }
    }
    jewel(0,.645,.599,.087,.424,.152,gilt)
    jewel(0,.907,.643,.168,.315,.082,gilt)
    jewel(0,.907,.683,.098,.217,.06,black)
    jewel(0,.907,.724,.05,.169,.041,white,2)
  })
  for(let s of ss){
    thighs.push(forge(bone('Cuisse'),()=>{
      shell([[-1.358,.184,.211],[-1.15,.331,.356],[-.77,.391,.409],[-.33,.421,.483],[.068,.29,.382]],black)
      plate([[-1.087,.363,.362,0,0,.089,.058],[-.94,.373,.384,0,0,.105,.05],[-.622,.408,.451,0,0,.044,.066],[-.339,.435,.464,0,0,.066,.06]],[dark,iron,ridge,dark],14,.021)
      for(let k of ss){
        tube([[k*.144,-1.101,.355],[k*.206,-.756,.401],[k*.288,-.438,.392]],[.014,.023,.006],bronze,5)
        tube([[0,-1.136,.408],[k*.131,-.946,.389],[k*.199,-.847,.367],[k*.244,-.721,.353]],[.013,.014,.022,.003],bronze,6)
      }
      jewel(0,-.981,.422,.107,.208,.044,silver)
      jewel(0,-.981,.448,.055,.131,.028,gilt)
    }))
    knees.push(forge(bone('Greave'),()=>{
      shell([[-1.388,.204,.217],[-1,.244,.261],[-.64,.316,.311],[-.321,.349,.38],[.086,.301,.29]],black,12)
      plate([[-1.187,.287,.268,0,0,.102,.055],[-1.046,.261,.284,0,0,.108,.071],[-.634,.344,.354,0,0,.036,.071],[-.31,.368,.394,0,0,.023,.064],[-.16,.332,.363]],[dark,iron,ridge,iron,dark],16,.036)
      for(let k of ss){
        tube([[0,-1.112,.328],[k*.18,-.766,.298],[k*.256,-.483,.259],[k*.297,-.258,.293]],[.007,.028,.024,.013],gold,5)
        tube([[k*.055,-1.122,.316],[k*.069,-.782,.411],[k*.1,-.45,.4]],[.006,.018,.028],ridge,5)
      }
      plate([[-.208,.34,.428,0,0,.168,.038],[-.056,.415,.481,0,0,.054,.057],[.163,.388,.42,0,0,-.074,.072],[.268,.336,.338,0,0,-.159,.024]],[dark,ridge,iron,dark],16,.032)
      shell([[.267,.335,.338,0,0,-.159,.024],[.279,.28,.254,0,0,-.088,.024],[.251,.042,.039]], [bronze,iron,dark],16)
      jewel(0,-.018,.476,.19,.386,.15,gilt)
      jewel(0,-.018,.559,.108,.223,.086,silver)
      tube([[s*.295,-.158,.146],[s*.479,.02,.121],[s*.564,.203,.021],[s*.633,.42,-.183]],[.158,.117,.074,.002],[bronze,gold,iron,bright],7)
    }))
    boots.push(forge(bone('Sabatons'),()=>{
      shell([[-.243,.001,.001,.147],[-.243,.292,.518,.147]],black,16)
      shell([[-.243,.292,.518,.147],[-.21,.341,.587,.199],[-.146,.357,.624,.215],[-.052,.342,.562,.167],[.153,.27,.291], [.285,.268,.246]],[black,black,bronze,iron,dark,black])
      for(let i=0;i<4;i++){
        let y=-.121+.077*i,d=.326-.025*i,z=.535-.159*i,w=.308+.032*sin(i*1.27)
        plate([[y,w,d,z,0,.021,.027],[y+.071,w-.026,d-.057,z-.061,0,.019,.012],[y+.132,w*.51,d-.131,z-.084,0,.035,.013],[y+.144,.005,.013,z-.117]],i%2?dark:iron,12,.018)
      }
    }))
    arms.push(forge(bone('Rerebrace'),()=>{
      shell([[-1.063,.236,.241],[-.885,.323,.327],[-.713,.358,.372],[-.261,.389,.451],[.071,.355,.347]],black,12)
      for(let i=0;i<3;i++){
        let w=.377+.037*i,y=-.929+.177*i
        plate([[y,w,w,0,0,.097,.031],[y+.074,w-.01,w+.026,0,0,.062,.025],[y+.24,w-.024,w-.063,0,0,.034,.02]],i%2?dark:iron,12,.021)
      }
    }))
    shoulders.push(forge(bone('Mantle'),()=>{
      // Lamellae curve outward to clear the bicep. The high points echo the horns.
      for(let i=0;i<3;i++){
        let w=.606+.056*i,d=.576+.08*i,y=-.504+i*.204
        plate([[y,w,d,0,s*.223,.102,.039,.029,.03],[y+.112,w+.006,d+.025,0,s*.21,.062,.057,.012,.069],[y+.292,w*.884,d*.867,0,s*.182,.039,.063,.026,.102],[y+.447,w*.54,d*.44,0,s*.162,-.081,.061,.019,.083],[y+.499,.005,.005,0,s*.158]],i===2?[dark,iron,ridge,iron,dark]:i?iron:dark,20,.042)
      }
      for(let i=0;i<7;i++) {
        let a=(i-3)*.431,x=s*(.206+.716*sin(a)),z=.788*cos(a)
        let y=-.096-.102*cos(a)**6+.03*sin(a)**4
        tube([[x,y,z],[x,.032+.063*sin(a)**4,z+.012],[x*.913,.231,z*.876],[x*.513,.436,z*.362]],[.019,.032,.027,.012],[bright,gold,bronze,gold],6)
        jewel(x,y+.075,z+.023,.042,.056,.031,gilt)
      }
      for(let i=0;i<8;i++){
        let a=(i-3.5)*.321,x=s*(.224+.673*sin(a)),z=.702*cos(a)
        let y=-.303-.107*cos(a)**6+.031*sin(a)**4
        jewel(x,y+.073,z+.021,.026,.036,.022,gilt)
      }
      tube([[s*.203,-.064,.839],[s*.381,-.081,.751],[s*.448,.02,.747],[s*.563,.006,.687],[s*.588,.136,.642],[s*.647,.185,.559],[s*.658,.303,.457]],[.026,.028,.024,.017,.018,.015,.003],white,5,3)
      flare(s*.587,.144,0,s*.645,.832,-.042)
      flare(s*.467,.19,-.314,s*.41,.667,-.36,1)
      flare(s*.383,.236,.334,s*.392,.447,.111,1)
      tube([[s*.247,.29,.007],[s*.531,.414,-.033],[s*.826,.622,-.038],[s*1.097,.826,-.05]],[.18,.16,.072,.005],[bronze,gold,bronze,bright],7)
      jewel(s*.185,-.064,.784,.239,.285,.085,gilt)
      jewel(s*.185,-.064,.837,.167,.226,.076,silver)
      jewel(s*.185,-.064,.892,.056,.154,.032,white,2)
    }))
    wrists.push(forge(bone('Vambrace'),()=>{
      shell([[-1.089,.194,.196],[-.81,.251,.265],[-.356,.361,.354],[0,.272,.291],[.105,.232,.223]],black,12)
      plate([[-.943,.244,.251,0,0,.051,.062],[-.813,.286,.29,0,0,.017,.052],[-.373,.364,.386,0,0,.01,.087],[-.139,.339,.341,0,0,.01,.071]], [dark,ridge,iron,dark],16)
      plate([[-.285,.379,.409,0,0,.166,.079,.021],[-.102,.427,.413,0,0,.086,.069],[.164,.324,.322,0,0,-.091,.059],[.243,.109,.112]],[dark,ridge,iron,dark],14,.039)
      for(let k of ss)tube([[0,-.908,.309],[k*.125,-.73,.315],[k*.248,-.413,.29],[k*.304,-.201,.312]],[.014,.026,.018,.004],gold,5)
      for(let k of ss){
        tube([[0,-.731,.375],[k*.068,-.673,.358],[k*.172,-.618,.331],[k*.225,-.504,.273]],[.022,.016,.013,.002],[bronze,gold,ridge,edge],6)
        tube([[0,-.613,.389],[k*.086,-.568,.364],[k*.176,-.471,.338]],[.017,.021,.003],bronze,6)
      }
      jewel(0,-.29,.459,.137,.276,.046,gilt)
      jewel(0,-.29,.49,.077,.185,.035,silver)
      flare(s*.285,-.146,-.041,s*.375,.639,-.247)
      plate([[-1.061,.276,.251],[-.962,.278,.276],[-.876,.249,.247]],bronze,12,.049)
    }))
  }

  forge(claw,()=>{
    shell([[-.23,.174,.109,.037],[-.09,.277,.177],[.19,.212,.211],[.259,.18,.139]],dark,12)
    jewel(0,.012,.132,.206,.229,.109,gilt)
    jewel(0,.012,.188,.123,.153,.079,silver)
    for(let i=0;i<4;i++){
      let x=(i-1.5)*.129,z=.104-abs(i-1.5)*.031,y=-.535+abs(i-1.2)*.048,k=x*1.34
      tube([[x,.126,.059],[x,-.149,z],[k,y+.167,z+.117],[k,y,z+.167],[k-.034,y-.134,z+.281]],[.048,.078,.067,.056,.002],[iron,ridge,gold,iron,bright],7)
      jewel(x,-.11,z+.049,.073,.115,.054,gilt)
    }
    tube([[-.189,.129,0],[-.331,-.02,.147],[-.359,-.164,.252],[-.247,-.293,.397]],[.109,.098,.071,.002],[iron,ridge,gold,bright],7)
  })
  forge(sword,()=>{
    shell([[-.87,.018,.013],[-.754,.132,.132],[-.663,.132,.132],[-.536,.078,.078],[.358,.079,.079],[.412,.198,.162],[.53,.208,.165]],[gold,bronze,gold,black,dark,gold,bronze],10)
    for(let i=0;i<11;i++){
      const y=-.628+.092*i
      shell([[y,.087,.087],[y+.024,.089,.089]],[gold,bronze],10)
    }
    // Gauntlet closes around a two-handed grip.
    shell([[-.246,.195,.179,-.068],[-.139,.25,.233,-.072],[.168,.244,.227,-.071],[.253,.179,.143,-.045]],dark,12)
    for(let i=0;i<4;i++){
      let y=-.181+i*.121
      tube([[-.154,y,-.114],[-.211,y,.039],[-.145,y,.163],[.032,y,.192],[.172,y,.089],[.131,y,-.039]],[.077,.068,.067,.064,.063,.057],[iron,bronze,ridge,iron,ridge,black],6)
      jewel(-.059,y,.204,.094,.063,.047,gilt)
    }
    tube([[.156,-.103,-.094],[.216,.072,.117],[.111,.184,.216],[-.062,.215,.213]],[.108,.081,.074,.049],[dark,ridge,gold,iron],7)
    // Diamond section, divergent edges and the illuminated central fuller.
    let width=[[.442,.202,.121],[.705,.292,.124],[1.027,.447,.127],[1.261,.337,.11],[3.766,.279,.091],[4.172,.286,.068],[4.72,.003,.001]]
    for(let s of ss){
      for(let k of ss){
        const strips=[[0,1.04,iron],[.256,.995,black],[.324,1.102,gold],[.69,.714,iron],[.771,.684,ridge],[1,0,edge]]
        for(let i=0;i<strips.length-1;i++){
          const [x,d,col]=strips[i],[x2,d2]=strips[i+1]
          grid(1,width.length-1,(u,j)=>{
            let [y,w,h]=width[j]
            return [s*mix(x,x2,u)*w,y,k*h*mix(d,d2,u)]
          },col)
        }
      }
      tube(width.map(([y,w])=>[s*w,y,0]),[.016,.024,.035,.027,.02,.021,.004],white,6,4)
      for(let i=0;i<5;i++){
        const y=1.486+.557*i,z=.119-.006*i
        tube([[s*.047,y,z],[s*.185,y+.132,z*.82],[s*.063,y+.231,z*.97],[s*.206,y+.375,z*.74]],[.008,.012,.007,.001],bright,4)
        tube([[s*.044,y,-z],[s*.17,y+.165,-z*.82],[s*.061,y+.278,-z*.97],[s*.198,y+.386,-z*.74]],[.008,.012,.007,.001],bright,4)
      }
      tube([[0,.806,s*.131],[0,1.009,s*.135],[0,1.372,s*.117],[0,3.715,s*.096],[0,4.328,s*.054]],[.008,.051,.021,.015,.002],white,6,2)
      for(let i=0;i<6;i++){
        let y=1.58+i*.339,z=s*(.114-.0031*i)
        jewel(0,y,z,.084,.162,.02*s,gilt)
        jewel(0,y,z+.013*s,.048,.094,.017*s,white,2)
      }
      tube([[0,.479,0],[s*.238,.506,0],[s*.521,.464,0],[s*.741,.555,0],[s*.883,.717,0],[s*.938,.92,0]],[.207,.161,.135,.091,.044,.005],[dark,gold,bronze,gold,bright,bright],9)
      tube([[s*.143,.408,0],[s*.47,.327,0],[s*.64,.241,0],[s*.758,.029,0]],[.09,.075,.046,.003],[bronze,gold,iron,bright],6)
      for(let k of ss){
        tube([[s*.039,.423,k*.181],[s*.289,.55,k*.135],[s*.541,.584,k*.092],[s*.755,.818,k*.054],[s*.783,1.117,0]],[.062,.066,.053,.024,.003],[bronze,gold,bright,gold,bright],7)
        tube([[s*.034,.611,k*.166],[s*.257,.764,k*.123],[s*.342,.956,k*.082],[s*.333,1.104,k*.065]],[.056,.046,.039,.003],[gold,gold,bronze,bright],6)
      }
      jewel(0,.604,s*.17,.291,.347,s*.158,gilt)
      jewel(0,.604,s*.259,.201,.242,s*.112,black)
      jewel(0,.604,s*.331,.112,.177,s*.073,white,2)
      jewel(0,-.719,s*.106,.11,.144,s*.056,gilt)
      jewel(0,-.719,s*.147,.049,.059,s*.037,white,2)
    }
  })

  // Pin the cape to the shoulders, and the parted tabard below the buckle.
  // Lateral waves travel toward each torn edge as the wearer turns.
  function fabric(cols,rows,side){
    let p=new T.BufferGeometry(),v=[],uv=[],c=[],idx=[],len=[],split=[]
    for(let i=0;i<=cols;i++){
      const x=i/cols
      split.push(random()<.135?2:random()<.23?1:0)
      len.push(side?(.96-.19*x+.062*sin(i*1.65)-random()**4*.19):1-.157*abs(2*x-1)-.046*cos(i*.5)-random()**6*.214)
    }
    for(let j=0;j<=rows;j++){
      for(let i=0;i<=cols;i++){
        let a=j*(cols+1)+i,u=i/cols,f=j/rows
        v.push(0,0,0);uv.push(u*2,f*2)
        let g=side?i===1||i===cols-1||j===rows-2:gild(i,j,cols,rows)
        let baseColor=tint(g?gold:side?silk:wool),shade=.58+.24*cos(u*PI*(side?5:20))+.13*random()
        if(g)shade=side?.16:.096
        c.push(shade*baseColor.r,shade*baseColor.g,shade*baseColor.b)
        if(i<cols&&j<rows){
          if(!side&&j>=rows-split[i])continue
          idx.push(a,a+1,a+cols+1,a+cols+1,a+1,a+cols+2)
        }
      }
    }
    function gild(i,j,c,r){return i===1||i===c-1||((i===4||i===c-4)&&j<r-2)||j===r-2}
    const pos=new T.Float32BufferAttribute(v,3).setUsage(T.DynamicDrawUsage)
    p.setAttribute('position',pos);p.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    p.setAttribute('color',new T.Float32BufferAttribute(c,3))
    p.setIndex(idx)
    let mesh=new T.Mesh(p,cloth);root.add(mesh);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false
    const anchor=V(),q=V()
    return (t,billow,turn,step,down)=>{
      const parent=side?hips:chest
      for(let i=0;i<=cols;i++){
        let u=i/cols,x=2*u-1
        if(side)anchor.set(side*(.047+.301*u),-.02,.611-u*.056)
        else anchor.set(x*1.284,1.733-.111*x*x,-.553-.089*cos(18*x))
        anchor.applyQuaternion(parent.quaternion).add(parent.position)
        for(let j=0;j<=rows;j++){
          let f=j/rows,l=f*len[i],wave=sin(8*l-3*t+x*2),b=sin(2*t-l*8+x),y,xx,z
          if(side){
            xx=anchor.x+side*l*(u*.284+.091+.141*step)+l*(.136*wave-.138*turn)
            y=anchor.y-(2.081-.28*step-.399*down)*l+.13*b*l
            z=anchor.z+sin(PI*f)*(.238+.188*step+.284*down)+l*(.153*b+.093*sin(9*u+3*l)+.129)
          }else{
            xx=anchor.x+l*(x*(.877+.31*billow)+.416*b+.32*turn+.17)
            y=anchor.y-(4.228-.489*billow)*l+.192*l*wave
            z=anchor.z-.6*f-.313*sin(3.27*f)-l*(.789+.858*billow+.45*step)+.145*cos(28*x+1.9*l+.42*b)+l*(wave*.434+x*.37)
          }
          if(y<.025){z+=(side?.486:-.765)*(.025-y);y=.025+.027*abs(wave)}
          pos.setXYZ(j*(cols+1)+i,xx,y,z)
        }
      }
      pos.needsUpdate=true;p.computeVertexNormals()
    }
  }
  const fabrics=[fabric(44,17,0),fabric(10,11,-1),fabric(10,11,1)]
  // A broken circlet of burning pitch appears in the second phase. Each
  // strand has a hot center, a dim penumbra and a wake that trails the turn.
  function crownFire(){
    let tongues=[],v=[],rgb=[],idx=[]
    const rows=10,cols=5
    for(let i=0;i<28;i++){
      const s=i%2?1:-1, j=Math.floor(i/2), horn=j>=9
      const a=(j-4)*.674, origin=horn?V(s*(1.059+.042*sin(4*a)),1.273+.139*(j-9),.203-.067*(j-9)):V(.46*sin(a),.872+.053*(i%3),.491*cos(a))
      let len=horn?.577:.832, thick=horn?.08:.163
      let w=thick*(.713+random()*.586)
      let l=len*(.684+.76*random())
      let seed=i*1.997
      let start=v.length/3
      tongues.push({origin,w,l,seed,s,angle:a*.42+i*.674})
      for(let y=0;y<=rows;y++){
        let f=y/rows
        for(let x=0;x<cols;x++){
          let k=1-abs(x/2-1)
          let glow=k*k*(1-f)**1.04
          let id=start+y*cols+x
          v.push(0,0,0)
          rgb.push(glow*1.94,glow*(.676-.531*f),glow*(.193-.162*f))
          if(x<cols-1&&y<rows)idx.push(id,id+1,id+cols,id+cols,id+1,id+cols+1)
        }
      }
    }
    let g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(v,3).setUsage(T.DynamicDrawUsage)
    g.setIndex(idx);g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    let plume=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,fog:false}))
    head.add(plume);plume.frustumCulled=false;plume.material.forceSinglePass=true
    const inv=new T.Quaternion(),along=V(),tmp=V()
    return (t,intensity,turn,wind)=>{
      plume.visible=intensity>.025
      if(!plume.visible)return
      plume.material.opacity=.407*intensity
      inv.copy(chest.quaternion).multiply(head.quaternion).invert()
      along.set(-turn*.37+.071,.997,-.15-wind*.374).normalize().applyQuaternion(inv)
      let id=0
      for(let {origin,w,l,seed,s,angle} of tongues){
        let tick=t*6.412+seed
        let h=l*intensity*(.882+.135*sin(tick)+.058*cos(17.2*t+2*seed))
        const cosA=cos(angle),sinA=sin(angle)
        for(let y=0;y<=rows;y++){
          let f=y/rows,q=f*f
          tmp.copy(origin).addScaledVector(along,f*h)
          tmp.x+=f*.051*sin(tick-8.569*f)+q*(.103*s+.119*sin(tick*1.407-6*f))
          tmp.z+=f*.048*cos(tick-7.264*f)+q*.127*sin(tick*.945-6*f)
          let radius=w*(1-q)*(.83+.213*sin(1.372*tick-8.529*f))
          for(let x=0;x<cols;x++){
            let dx=(x*.5-1)*radius
            pos.setXYZ(id++,tmp.x+cosA*dx,tmp.y,tmp.z+sinA*dx)
          }
        }
      }
      pos.needsUpdate=true
    }
  }
  const updateCrown=crownFire()
  const mat=new T.Matrix4(),dir=V(),mid=V(),ax=V(),ay=V(),az=V(),perp=V(),end=V()
  function align(obj,a,b,x){
    ay.copy(a).sub(b).normalize();az.copy(x).cross(ay).normalize()
    obj.position.copy(a);obj.quaternion.setFromRotationMatrix(mat.makeBasis(x,ay,az))
  }
  // Closed form two-bone IK. The feet stay fixed as the trunk winds up.
  function limb(a,b,from,target,pole,l1,l2,arm){
    dir.subVectors(target,from)
    const d=clamp(dir.length(),abs(l1-l2)+.001,l1+l2-.0001)
    dir.normalize()
    ax.crossVectors(pole,dir)
    if(ax.lengthSq()<.00001)ax.crossVectors(X,dir)
    ax.normalize()
    perp.crossVectors(dir,ax)
    let f=(d*d+l1*l1-l2*l2)/(2*d)
    mid.copy(from).addScaledVector(dir,f).addScaledVector(perp,sqrt(max(0,l1*l1-f*f)))
    end.copy(from).addScaledVector(dir,d)
    if(arm)ax.negate()
    align(a,from,mid,ax);align(b,mid,end,ax)
    target.copy(end)
  }
  // Each authored key is a pose in the root space. Angles are unwrapped so
  // that the greatsword travels through a continuous arc even at low FPS.
  // Drop, turn, pitch, bank, sword XYZ / yaw / elevation / twist,
  // free hand XYZ, forward step, chin and kneeling weight.
  const left=[.16,-1.09,-.092,.064,-2.28,4.24,-1.417,-2.31,.44,2.06,-.127,3.24,1.815,-.27,.081,0]
  const right=[.251,1.062,.246,-.121,1.79,2.697,1.615,1.68,-.196,3.48,2.119,3.345,-1.156,.77,-.047,0]
  const cross=[.319,.348,.261,-.071,-.533,2.889,2.348,-.006,-.392,2.785,1.638,3.302,.047,.643,-.122,0]
  const bend=[.965,.187,.576,-.149,-1.784,.948,1.53,-1.223,-.162,2.394,1.284,.378,1.492,.814,.341,1]
  const lift=[.015,-.394,-.282,.136,-.852,6.169,.238,-.169,2.485,1.494,.357,4.194,1.564,-.299,.126,0]
  const blow=[.794,.229,.645,-.122,-.474,1.461,2.689,.071,-.33,1.529,1.937,2.294,-.473,.856,-.239,.382]
  const exalt=[-.047,-.144,-.182,.021,-2.818,4.639,.328,-1.068,.929,2.28,2.878,4.511,.695,.064,-.498,0]
  const draw=[.362,-.49,.151,.104,-1.713,2.553,-.287,-.048,.04,2.313,.163,3.103,1.645,-.314,-.019,0]
  const thrust=[.378,.621,.445,-.105,.027,2.427,2.928,.027,-.184,2.507,2.104,3.357,-1.306,1.165,-.219,0]
  const endPose=[1.944,-.228,1.47,.126,-2.019,.286,1.963,-.723,-.019,2.904,1.304,.348,2.127,.683,.193,1]
  const bowed=[.477,-.219,.376,.058,-1.214,2.047,1.108,-.291,-.436,1.954,.887,2.404,1.214,.314,.451,.16]
  const idle=Array(16),poseKey=Array(16)
  const actions={
    sweep:[[0,idle],[.428,left],[.58,cross,1],[.714,right],[1,idle]],
    return:[[0,idle],[.409,right],[.58,cross,1],[.736,[.149,-.876,.26,.239,-2.403,3.721,.399,-1.982,.156,1.896,.631,3.217,1.564,.208,-.051,0]],[1,idle]],
    slam:[[0,idle],[.387,lift],[.46,lift],[.525,[.252,-.097,.091,.072,-1.047,4.29,2.38,-.064,.683,1.503,1.793,3.102,.434,.232,-.05,0],1],[.58,blow],[.714,blow],[1,idle]],
    rush:[[0,idle],[.348,draw],[.439,draw],[.57,thrust],[.691,thrust],[1,idle]],
    nova:[[0,idle],[.249,bowed],[.434,exalt],[.58,blow],[.679,blow],[1,idle]],
    phase:[[0,idle],[.234,bend],[.382,bend],[.567,exalt],[.766,exalt],[1,idle]],
    stun:[[0,idle],[.643,bend],[1,bend]],
    death:[[0,idle],[.232,bend],[.433,bend],[.769,endPose],[1,endPose]],
    intro:[[0,bowed],[.178,bowed],[.443,exalt],[.64,exalt],[.863,draw],[1,idle]]
  }
  function sample(action,u){
    let keys=actions[action]
    if(!keys)return idle
    for(let i=0;i<keys.length-1;i++){
      let [a,k,p]=keys[i],[b,l,q]=keys[i+1]
      if(u>b)continue
      let f=clamp((u-a)/(b-a)),g=ease(f)+((p||0)*(1-f)-(q||0)*f)*f*(1-f)*1.478
      for(let j=0;j<k.length;j++)poseKey[j]=mix(k[j],l[j],g)
      return poseKey
    }
    return keys[keys.length-1][1]
  }

  const mount=V(),pole=V(),limbRoot=V(),rot=new T.Euler(),q=new T.Quaternion()
  function pose({t=0,move=0,action='idle',u=0,phase=1,hurt=0}={}){
    move=clamp(move);hurt=clamp(hurt);u=clamp(u)
    const heat=action==='phase'?fade(u,.31,.545):phase===2?1:0
    const breath=sin(t*2.451),gait=t*5.493,stride=sin(gait)*move
    const shift=move*cos(gait),impact=sin(PI*fade(u,.494,.702))
    const billow=action==='idle'?0:action==='stun'||action==='death'?0:fade(u,.21,.546)*(1-fade(u,.651,1))
    const slump=action==='death'?fade(u,.33,.751):0
    idle[0]=.086+.033*breath+.107*abs(stride)+.057*heat
    idle[1]=-.169+.027*breath-.18*stride
    idle[2]=.077+.027*breath+.108*move+.054*heat
    idle[3]=.044+.049*shift
    idle[4]=-1.74+.078*shift-.109*heat
    idle[5]=2.627-.079*breath+.071*stride+.271*heat
    idle[6]=.791+.247*stride+.209*heat
    idle[7]=-.857+.056*breath-.099*stride
    idle[8]=-.512+.035*sin(t*2.451-.72)+heat*.123
    idle[9]=2.341+.069*breath
    idle[10]=1.557-.086*shift+.12*heat
    idle[11]=2.421-.082*breath+.189*heat
    idle[12]=.982-.27*stride+.204*heat
    idle[13]=0;idle[14]=.04+sin(t*1.428)*.032;idle[15]=0
    let [drop,twist,pitch,bank,sx,sy,sz,yaw,lift,roll,hx,hy,hz,lunge,nod,kneel]=sample(action,u)
    const shock=action==='death'||action==='stun'?0:hurt
    const recoil=shock*.142
    hips.position.set(-.09*shift+.089*sin(twist),2.628-drop,.174*lunge-.05)
    hips.rotation.set(pitch*.26,twist*.38,bank*.29)
    chest.position.copy(hips.position);chest.position.y+=.184
    chest.rotation.set(pitch-recoil,twist+shock*.055,bank+recoil*.3,'YXZ')
    head.rotation.set(nod+.06-recoil,-twist*.816,-bank*.57,'YXZ')
    head.position.z=.058+.087*heat+.066*abs(twist)
    const swings=action==='sweep'||action==='return'||action==='slam'||action==='rush'||action==='nova'
    const plant=swings?.166*sin(PI*fade(u,.398,.568))+.108*sin(PI*fade(u,.761,.974)):0
    for(let i=0;i<2;i++){
      let s=ss[i],foot=boots[i],step=move*max(0,s*cos(gait))
      limbRoot.set(.409*s,-.014,0).applyQuaternion(hips.quaternion).add(hips.position)
      foot.position.set(s*(.779+.081*abs(lunge)-.082*kneel),
        .246+.219*step+(s<0?.233*kneel+plant:0),
        s*(-.232+(.733+.132*heat)*stride)+(s===-1?lunge-1.858*kneel:-.103*lunge+1.072*kneel)-.461*slump)
      pole.set(.378*s,.044,1)
      limb(thighs[i],knees[i],limbRoot,foot.position,pole,1.212,1.308,false)
      foot.rotation.set(.114*step+(s<0?.37*kneel:0),s*.258+twist*.17,0,'YXZ')
      mount.set(s*1.072,1.487,0).applyQuaternion(chest.quaternion).add(chest.position)
      let shoulder=shoulders[i]
      shoulder.position.copy(mount)
      shoulder.rotation.set(.43*pitch,.813*twist,bank+s*(.117+.175*billow+(s<0?.29*max(0,sy-4.11):0)),'YXZ')
      let hand=i===0?sword:claw
      if(i===0)hand.position.set(sx,sy,sz-recoil)
      else hand.position.set(hx,hy,hz-recoil)
      pole.set(s,i?.351:.051,-.495).applyAxisAngle(Y,twist*(i?.372:.919))
      limb(arms[i],wrists[i],mount,hand.position,pole,.985,1.143,true)
    }
    claw.quaternion.copy(wrists[1].quaternion).multiply(q.setFromEuler(rot.set(-.027,.863,.049-.47*billow)))
    const armHeight=max(.018,sword.position.y-.053)
    if(sin(lift)<-armHeight/4.72&&lift<0)lift=-Math.asin(clamp(armHeight/4.72))
    ay.set(sin(yaw)*cos(lift),sin(lift),cos(yaw)*cos(lift))
    ax.set(cos(yaw),0,-sin(yaw)).applyAxisAngle(ay,roll)
    az.crossVectors(ax,ay)
    sword.quaternion.setFromRotationMatrix(mat.makeBasis(ax,ay,az))
    for(let fabric of fabrics)fabric(t,billow,twist,move,kneel)
    updateCrown(t,heat*(1-slump)*(1+.51*billow),twist,move+billow)
    const alive=1-.921*slump,glow=(1+heat*.81+billow*.64+shock*.54+.119*sin(7*t)+.281*billow*impact)*alive
    ember.color.setRGB(4.61*glow,(1.385-.864*heat)*glow,.076*glow)
    steel.emissive.setRGB(.71*hurt+.063*heat,.216*hurt+.004*heat,.059*hurt)
    cloth.emissive.setRGB(.167*hurt+.021*heat,.032*hurt,.004*hurt)
    const light=swings?fade(u,.164,.475)*(1-fade(u,.585,.725)):0
    const telegraph=action==='nova'?.043:.731
    for(let piece of molten)piece.visible=heat>.004
    for(let piece of hotEdge)piece.visible=heat+light>.003
    const moltenLight=(1.159+.117*sin(9.264*t)+.072*cos(12.36*t))*heat*alive
    fissure.color.setRGB(3.211*moltenLight,.384*moltenLight,.038*moltenLight)
    bladeGlow.color.setRGB(1.363*heat+5.367*light,.17*heat+telegraph*light*3.683,.011*heat+.337*telegraph*light)
    swordSteel.emissive.copy(steel.emissive)
    swordSteel.emissive.r+=.796*light+.071*heat
    swordSteel.emissive.g+=.604*telegraph*light
    swordSteel.emissive.b+=.072*telegraph*light
  }
  pose()
  return {root,pose,tip,base}
}
