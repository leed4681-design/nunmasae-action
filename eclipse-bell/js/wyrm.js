import * as T from '../lib/three.module.min.js';

// All dimensions are authored at bind pose. Each joint owns a single indexed
// shell, plus an optional incandescent layer. No shared global animation state.
export function wyrm(){
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), vec=a=>V(...a),
        {sin,cos,PI,abs,min,max,sqrt}=Math, tau=2*PI,
        sat=x=>min(1,max(0,x)), smooth=(a,b,x)=>{x=sat((x-a)/(b-a)); return x*x*(3-2*x)},
        lerp=(a,b,t)=>a+(b-a)*t, sides=[-1,1];
  let seed=1381;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  // Pitted black glass. The same tile encodes albedo variation, surface
  // roughness, and microscopic relief across the beast's articulated hide.
  function obsidian(){
    const n=192, k=12, bytes=new Uint8Array(4*n*n), step=n/k;
    const seeds=Array.from({length:k*k},()=>[.07+.86*rand(),.07+.86*rand(),rand()]);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=i/step+.137*sin(tau*j/n*6)+.031*sin(tau*j/n*17);
      const v=j/step+.071*sin(tau*i/n*9)+.028*sin(tau*i/n*23);
      let nearest=1e3,second=1e3,tone;
      const ix=Math.floor(u),iy=Math.floor(v);
      for(let y=iy-1;y<=iy+1;y++)for(let x=ix-1;x<=ix+1;x++){
        const point=seeds[(y+k)%k*k+(x+k)%k];
        const a=u-x-point[0],b=v-y-point[1],d=a*a+b*b;
        if(d<nearest){second=nearest;nearest=d;tone=point[2]}
        else second=min(second,d);
      }
      const seam=1-smooth(.004,.078,second-nearest);
      const pits=rand()**13;
      const h=233-44*seam-20*nearest+14*(tone-.5)-41*pits+11*rand();
      const m=(j*n+i)*4;
      bytes[m]=h;bytes[m+1]=207+27*seam+17*pits+6*rand();bytes[m+2]=h;bytes[m+3]=255;
    }
    const map=new T.DataTexture(bytes,n,n);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
    map.generateMipmaps=true;map.needsUpdate=true;
    return map;
  }
  const hide=obsidian();
  const surface={vertexColors:true,side:T.DoubleSide,map:hide,roughnessMap:hide,bumpMap:hide};
  const shell=new T.MeshStandardMaterial({...surface,roughness:.507,metalness:.59,bumpScale:.029});
  const membrane=new T.MeshStandardMaterial({...surface,roughness:.86,metalness:.05,bumpScale:.011});
  const ember=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const black=0x100f19, basalt=0x242432, slate=0x393c4a, silver=0x736c76,
        soot=0x271519, brass=0x966645, ash=0xb39579, bone=0xefd6a1,
        red=0xff3305, lava=0xff7705, hot=0xffcf48, coal=0x9d1808;
  const verts=()=>({pos:[],rgb:[],idx:[]}), rigs=new Map(), wingMeshes=[];
  function joint(parent,name,x,y,z){
    const g=new T.Group(), origin=V(x,y,z);
    g.name=name;
    if(parent){parent.add(g); g.position.copy(origin).sub(rigs.get(parent).origin)}
    rigs.set(g,{origin,home:g.position.clone(),layers:[verts(),verts(),verts()]});
    return g;
  }
  const root=joint(null,'종말룡 모르간',0,0,0);
  const chest=joint(root,'thorax',0,2.35,-.55);
  const neck=joint(chest,'throat',0,2.79,.21);
  const head=joint(neck,'skull',0,4.24,.83);
  const jaw=joint(head,'mandible',0,3.93,1.00);
  const tip=joint(head,'breath socket',0,3.76,2.56);
  const base=joint(head,'gullet',0,3.84,1.03);
  const C=new T.Color();
  function vertex(layer,p,color,intensity){
    layer.pos.push(p.x,p.y,p.z);
    C.setHex(color);
    layer.rgb.push(C.r*intensity,C.g*intensity,C.b*intensity);
    return layer.pos.length/3-1;
  }
  // Parallel-transport the local fluting frame so twisting spires remain smooth.
  function loft(g,color,rings,n=9,groove=.04,fire=0,axis=[1,0,0]){
    const {origin,layers}=rigs.get(g), layer=layers[+!!fire];
    const points=rings.map(([x,y,z])=>V(x,y,z).sub(origin));
    let a=vec(axis), b=V(), q=V(), r0;
    for(let k=0;k<points.length;k++){
      const tangent=points[min(k+1,points.length-1)].clone().sub(points[max(k-1,0)]).normalize();
      if(abs(tangent.dot(a))>.985) a=abs(tangent.y)<.88?V(0,1,0):V(0,0,1);
      b.crossVectors(tangent,a).normalize();
      a.crossVectors(b,tangent).normalize();
      const [,,,w,h=w,tint=color,twist=0]=rings[k];
      const r=layer.pos.length/3;
      for(let i=0;i<n;i++){
        const t=tau*i/n+twist, tooth=i%2?1-groove:1;
        q.copy(points[k]).addScaledVector(a,w*cos(t)*tooth).addScaledVector(b,h*sin(t)*tooth);
        vertex(layer,q,tint,(fire||1)*(.78+rand()*.4)*tooth);
        if(k){
          const j=(i+1)%n;
          layer.idx.push(r0+i,r0+j,r+i,r+i,r0+j,r+j);
        }
      }
      if((!k||k===points.length-1)&&w>.042){
        const c=vertex(layer,points[k],tint,(fire||1)*.65);
        for(let i=0;i<n;i++){
          const j=(i+1)%n;
          layer.idx.push(c,r+(k?i:j),r+(k?j:i));
        }
      }
      r0=r;
    }
  }
  const mixp=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
  // Broad-rooted curved blades with a raised keel and burnished tip.
  function barb(g,p,m,e,w,h=w*.72,colors=[black,slate,brass,ash],n=8,shine=0){
    const a=mixp(p,m,.43), b=mixp(m,e,.54);
    loft(g,colors[1],[[...p,w*.56,h*.55,colors[0]],[...a,w,h,colors[1]],
      [...m,w*.74,h*.76,colors[1],.1],[...b,w*.34,h*.42,colors[2],.15],
      [...e,.002,.002,colors[3],.18]],n,.19,shine);
  }
  const fissure=(g,path,w=.04,heat=1.8,n=5,palette=[coal,red,lava,hot])=>
    loft(g,red,path.map((p,k)=>[...p,k&&k<path.length-1?w:.002,undefined,
      palette[min(palette.length-1,Math.floor(k*palette.length/path.length))]]),n,.05,heat);
  const ridge=[black,basalt,slate,silver], armor=[black,slate,silver,ash];
  // Keel, lower ribs, wrinkled flank, and a neck of overlapping cuirasses.
  loft(chest,basalt,[[0,1.97,-3.4,.28,.29],[0,2.08,-2.76,.96,.84],[0,2.08,-1.95,1.08,.99],
    [0,2.21,-1.28,.90,.85],[0,2.31,-.59,1.23,1.08],[0,2.45,.12,1.38,1.22,slate],
    [0,2.55,.58,1.10,1.01],[0,2.63,.85,.45,.55],[0,2.68,.94,.05,.08]],16,.08);
  loft(neck,basalt,[[0,2.26,.06,.82,.73],[0,2.75,.21,1.06,.89],[0,3.22,.32,.9,.78],
    [0,3.65,.43,.8,.67],[0,4.1,.56,.68,.6],[0,4.24,.99,.69,.63]],14,.08);
  for(let i=0;i<9;i++){
    const z=.11-i*.395, y=3.51-.22*i/3-.30*(i>5?(i-5)/4:0), h=1.07-.041*i;
    barb(chest,[0,y-.38,z],[0,y+.17,z-.09],[0,y+h*.67,z-.52],.20,.32,armor);
    if(i<8) for(const s of sides){
      const dx=(i<3?1.17:i<6?.93:.98)*s;
      barb(chest,[dx*.56,y-.74,z],[dx*.92,y-.48,z-.17],[dx*1.19,y-.19,z-.72],.34,.27,i%2?armor:ridge);
      barb(chest,[dx*.48,y-.45,z],[dx*.68,y-.16,z-.17],[dx*.85,y+.25,z-.75],.28,.23,ridge);
      fissure(chest,[[dx*.67,y-.7,z+.10],[dx*.90,y-.50,z-.04],[dx*1.06,y-.51,z-.17],[dx*.96,y-.24,z-.48]],.036,1.4);
    }
  }
  loft(neck,lava,[[0,2.42,.86,.03,.04,coal],[0,2.9,1,.45,.17,red],[0,3.35,1.024,.39,.173,hot],
    [0,3.77,1.023,.31,.16,lava],[0,4.13,.97,.04,.08,red]],10,.16,1.95);
  for(let i=0;i<8;i++){
    const y=1.71+.295*i, g=i<4?chest:neck;
    const w=[.61,.87,1.01,1.06,1,.88,.78,.74][i], z=[.56,.75,.89,1,1.07,1.12,1.14,1.16][i];
    for(const s of sides){
      const x=w*s;
      barb(g,[x*.94,y+.25,z-.54],[x*.55,y+.07,z-.055],
          [s*.008,y-.25,z+.17],.22,.19,i%2?armor:[black,slate,brass,ash],10);
      barb(g,[x*.56,y+.06,z-.3],[x*.89,y+.25,z-.4],[x*1.32,y+.55,z-1.01],.25,.22,ridge);
      fissure(g,[[x*.91,y+.17,z-.50],[x*.65,y+.02,z-.13],[x*.49,y-.04,z+.04],
        [x*.37,y-.16,z+.056],[0,y-.26,z+.18]],.035,2);
    }
    if(i>=3){
      barb(neck,[0,y,.25],[0,y+.05,-.32],[0,y+.55,-1.10],.21,.24,armor);
      for(const s of sides) barb(neck,[s*.48,y+.05,.32],[s*.74,y+.17,.00],[s*1.02,y+.62,-.54],.19,.25);
    }
  }

  // Broaden the breastplate where it meets the shoulder, with deep incisions
  // separating each side of the glowing chevron.
  for(const s of sides){
    for(let i=0;i<4;i++){
      const y=1.567+.312*i,z=.55+.137*i,x=s*(.491+.116*i);
      barb(chest,[x*.31,y-.085,z+.032],[x*.84,y+.091,z+.174],
        [x*1.536,y+.483,z-.099],.196,.157,i%2?armor:ridge);
      barb(chest,[x*.908,y,z-.029],[x*1.429,y+.281,z-.044],
        [x*1.775,y+.582,z-.519],.227,.19,ridge);
      fissure(chest,[[s*.032,y-.136,z+.055],[x*.57,y-.014,z+.179],[x*.963,y+.124,z+.256],
        [x*1.236,y+.253,z+.084]],.025,1.589);
    }
  }
  // The skull is tapered across the cheeks and flattened where the two jaws meet.
  loft(head,slate,[[0,4.24,.28,.42,.48,black],[0,4.28,.69,.86,.74],
    [0,4.26,1.13,.93,.69],[0,4.23,1.58,.77,.51,basalt],[0,4.12,1.98,.53,.34],
    [0,4.09,2.29,.51,.3],[0,4.07,2.5,.43,.25,basalt],[0,4.04,2.64,.27,.19],
    [0,4.02,2.69,.01,.01]],16,.065);
  loft(jaw,slate,[[0,3.96,.69,.55,.37,black],[0,3.80,1.13,.73,.31],
    [0,3.67,1.6,.61,.22],[0,3.64,2.13,.52,.16],[0,3.64,2.47,.41,.14,basalt],
    [0,3.68,2.57,.23,.1],[0,3.69,2.63,.01,.01]],14,.08);
  loft(jaw,lava,[[0,3.93,.93,.33,.26,coal],[0,3.9,1.32,.52,.21,lava],[0,3.8,1.79,.398,.091,red],
    [0,3.75,2.15,.303,.066,coal],[0,3.74,2.44,.14,.045,0x460f04]],12,.04,1.26);
  loft(head,hot,[[0,3.92,.98,.37,.36,coal],[0,3.86,1.29,.46,.319],
    [0,3.81,1.47,.413,.12,red],[0,3.84,1.99,.341,.04,coal],[0,3.89,2.4,.27,.03,0x3c1012]],10,.04,1.63);
  loft(jaw,0x5a1116,[[0,3.74,1.432,.33,.109],[0,3.79,1.73,.326,.119,0x7a1614],
    [0,3.811,1.983,.26,.093,0x97261a],[0,3.795,2.201,.227,.061,0x73151d],
    [0,3.754,2.341,.117,.021]],10,.028);
  fissure(jaw,[[0,3.819,1.481],[0,3.91,1.79],[0,3.902,2.04],[0,3.788,2.287]],.019,1.307);
  const ivory=[brass,ash,bone,0xfffcef];
  for(const s of sides){
    // Inward-curving palatal ridges frame the incandescent throat.
    for(let i=0;i<4;i++){
      const z=1.29+i*.239;
      barb(head,[s*(.421-.036*i),3.839,z],[s*(.294-.03*i),3.789+.008*i,z+.069],
        [s*(.154-.021*i),3.813+.026*i,z+.097],.062,.061,[soot,0x510f0c,0x891816,0xbf3621],7);
      barb(jaw,[s*(.478-.044*i),3.769,z],[s*(.366-.024*i),3.846,z+.078],
        [s*(.256-.017*i),3.824,z+.105],.084,.089,[soot,0x741923,0xa01e1b,0xe3561a],7);
    }
    // Hinged jaw spurs and fangs; staggered so they interleave when closed.
    barb(jaw,[s*.2,3.66,2.18],[s*.37,3.58,1.76],[s*.72,3.11,1.21],.14,.135,armor);
    barb(jaw,[s*.26,3.72,1.66],[s*.64,3.72,1.37],[s*1.17,3.44,.60],.18,.21);
    barb(jaw,[s*.13,3.63,2.49],[s*.12,3.55,2.26],[s*.13,3.18,1.88],.115,.12);
    loft(jaw,basalt,[[s*.51,3.712,1.074,.144,.14],[s*.574,3.647,1.523,.141,.144],
      [s*.458,3.622,2.11,.127,.127,slate],[s*.368,3.662,2.378,.102,.101],
      [s*.213,3.675,2.517,.086,.095],[0,3.67,2.542,.078,.091]],10,.071);
    loft(head,basalt,[[s*.672,3.997,1.159,.185,.212],[s*.606,3.942,1.696,.194,.173],
      [s*.467,3.914,2.103,.123,.144,slate],[s*.401,3.931,2.41,.113,.14],
      [s*.267,3.955,2.579,.107,.094],[0,3.975,2.616,.107,.118]],10,.09);
    for(let k=0;k<9;k++){
      const z=k<6?1.339+k*.209:2.414+(k-5)*.053;
      const x=s*(k<6?.609-.039*k:[.288,.176,.06][k-6]);
      const y=3.819+(k>5?.053+(k-6)*.018:0), h=[.14,.349,.129,.173,.102,.541,.189,.107,.139][k]+.022*rand();
      const fang=k===5,lx=x*.907;
      loft(head,ash,[[x,y+.062,z,fang?.125:.071,fang?.153:.079,brass],
        [x*1.097,y-.028,z+.042,fang?.098:.049,fang?.11:.054,ash],
        [x*1.12,y-h*.613,z+.046,fang?.065:.026,fang?.068:.029,bone],
        [x*.871,y-h,z-(fang?.155:.06),.002,.002,bone]],8,.14);
      const tall=[.098,.08,.207,.089,.227,.076,.142,.064,.051][k];
      loft(jaw,ash,[[lx,3.686,z-.092,.068,.076,brass],[lx,3.75,z-.074,.049,.047],
        [lx*.831,3.751+tall,z-.136,.002,.002,bone]],7,.10);
    }
    // Closely set scales broaden the bridge and give the outer fangs mass.
    for(let i=0;i<4;i++){
      const x=s*(.266+.063*i),y=4.174-.017*i,z=2.562-.134*i;
      barb(head,[x*.773,y-.11,z],[x*1.31,y+.01,z-.109],[x*1.36,y+.118,z-.316],.122,.086,ridge);
    }
    // Chrome-edged nose shield enclosing the recessed nostrils.
    barb(head,[s*.10,4.15,2.63],[s*.33,4.30,2.34],[s*.67,4.34,1.78],.12,.16,armor,10);
    barb(head,[s*.32,4.08,2.57],[s*.22,4.18,2.599],[s*.17,4.32,2.52],.091,.062,[black,black,soot,brass]);
    fissure(head,[[s*.31,4.09,2.604],[s*.24,4.16,2.638],[s*.225,4.19,2.62],[s*.187,4.27,2.555]],.026,1.36);
    // Recessed lens, glowing angular tear duct and stacked blade-shaped brow.
    loft(head,black,[[s*.28,4.23,1.92,.01],[s*.43,4.29,1.866,.17,.108],
      [s*.622,4.39,1.739,.201,.113],[s*.81,4.54,1.46,.015,.012]],10,.02,0,[0,1,0]);
    loft(head,lava,[[s*.291,4.19,2.028,.008,.01,red],[s*.409,4.221,1.993,.067,.09],
      [s*.50,4.29,1.94,.104,.087,hot],[s*.667,4.385,1.816,.073,.068],
      [s*.824,4.51,1.616,.009,.013,red]],12,.015,3.25,[0,1,0]);
    fissure(head,[[s*.485,4.182,2.018],[s*.493,4.26,2.026],[s*.515,4.32,2.019],[s*.521,4.371,1.968]],.022,5,6,[hot,0xfff5c8,0xffffff,hot]);
    barb(head,[s*.21,4.28,2.052],[s*.64,4.55,1.755],[s*1.29,5.11,.762],.181,.179,[black,slate,brass,ash],12);
    barb(head,[s*.145,4.51,1.76],[s*.457,4.76,1.34],[s*.843,5.54,.31],.22,.206,armor);
    barb(head,[s*.31,4.131,2.003],[s*.65,4.14,1.727],[s*1.34,4.44,1.032],.15,.153,armor);
    for(let k=0;k<4;k++){
      const y=3.923+.213*k, z=1.87-.186*k, w=.45+.068*k;
      barb(head,[s*w,y,z],[s*(w+.344),y+.018,z-.391],
        [s*(1.28+.14*k),y-.061+.148*k,z-1.206],.18,.234,k%2?armor:ridge);
      fissure(head,[[s*w,y,z],[s*(w+.31),y-.062,z-.212],[s*(w+.46),y-.04,z-.45],
        [s*(w+.796),y+.025,z-.943]],.026,1.9);
    }
    // Spiralling basalt crown, old gold caught in the ridges.
    const horn=[[s*.457,4.489,1.033,.337,.31,black],[s*.825,4.76,.898,.351,.324,slate],
      [s*1.097,4.978,.568,.297,.263,brass],[s*1.318,5.097,.219,.255,.235,basalt],
      [s*1.634,5.174,-.098,.207,.188,slate],[s*1.89,5.367,-.292,.195,.172,brass],
      [s*2.031,5.676,-.366,.157,.122,slate],[s*2.077,5.977,-.311,.116,.094,silver],
      [s*1.997,6.108,-.158,.082,.056,brass],[s*1.844,6.299,.133,.001,.001,bone]];
    loft(head,slate,horn.map((r,k)=>[...r,s*k*.184]),14,.187,0,[0,1,0]);
    for(let k=1;k<7;k++){
      const [x,y,z,w,h]=horn[k];
      const a=mixp(horn[k-1].slice(0,3),[x,y,z],.74);
      const b=mixp([x,y,z],horn[k+1].slice(0,3),.29);
      loft(head,slate,[[...a,w*.96,h*.98,black],[x,y,z,w*1.17,h*1.17,k%2?brass:slate],
        [...b,w*.94,h*.947,basalt]],12,.11,0,[0,1,0]);
      if(k===3||k===5) barb(head,[x,y,z],[x+s*.19,y+.23,z-.18],[x+s*.16,y+.76,z-.39],.12,.14);
    }
    loft(head,slate,[[s*.286,4.646,1.09,.207,.23,black],[s*.421,5.051,.683,.232,.193,slate],
      [s*.579,5.31,.22,.147,.13,brass],[s*.67,5.656,.04,.122,.084,silver],
      [s*.661,5.899,.12,.069,.051,brass],[s*.557,6.094,.314,.002,.002,bone]],12,.17);
    fissure(head,[[s*.186,4.358,2.064],[s*.25,4.5,1.928],[s*.28,4.657,1.699],
      [s*.447,4.795,1.582],[s*.643,4.936,1.01]],.034,2.5);
  }
  barb(head,[0,4.09,2.576],[0,4.428,2.34],[0,4.878,1.786],.191,.19,armor,10);
  barb(head,[0,4.285,1.926],[0,4.747,1.641],[0,5.622,.811],.213,.296,armor,12);
  fissure(head,[[0,4.467,2.443],[0,4.644,2.258],[0,4.754,1.992],[0,5.184,1.448]],.035,2.95);

  const limbs=[],claws=[];
  for(const front of [true,false])for(const s of sides){
    const P=front?[s*1.21,2.61,.25]:[s*.84,2.22,-2.24];
    const Q=front?[s*1.94,1.51,-.33]:[s*1.24,1.26,-1.39];
    const F=front?[s*1.72,.43,1.015]:[s*1.24,.41,-2.61];
    const [x,y,z]=P,[ex,ey,ez]=Q,[fx,fy,fz]=F;
    const upper=joint(chest,front?'humerus':'femur',...P),
          lower=joint(upper,front?'radius':'shin',...Q),
          foot=joint(lower,front?'talons':'hock',...F);
    const d1=vec(Q).sub(vec(P)),d2=vec(F).sub(vec(Q));
    limbs.push({front,s,upper,lower,foot,d1:d1.clone().normalize(),d2:d2.clone().normalize(),
      a:d1.length(),b:d2.length(),sole:vec(F),pole:V(s*.48,.09,front?-1:1)});
    if(front) claws[s===1?0:1]={base:joint(foot,'claw root',fx,.25,fz+.09),
      tip:joint(foot,'claw tip',fx,.045,fz+1.17)};
    const w=front?.58:.66;
    loft(upper,basalt,[[x-.28*s,y+.43,z,.13],[x,y+.19,z,w,.64],
      [lerp(x,ex,.35),lerp(y,ey,.35),lerp(z,ez,.35),w*1.12,w*1.19,slate],
      [lerp(x,ex,.69),lerp(y,ey,.69),lerp(z,ez,.69),.44,.51],[ex,ey,ez,.355,.38],
      [ex,ey-.17,ez,.24]],12,.065);
    if(front){
      for(let i=0;i<5;i++){
        const t=.105+i*.161;
        const a=lerp(x,ex,t),b=lerp(y,ey,t),c=lerp(z,ez,t);
        barb(upper,[a-.474*s,b-.186,c+.188],[a-.19*s,b+.067,c+.471],[a+.183*s,b+.286,c+.517],
          .224,.159,i%2?armor:ridge);
        if(i<3)barb(upper,[a-.218*s,b-.161,c+.272],[a+.14*s,b,c+.599],[a+.539*s,b+.236,c+.473],
          .238,.177,armor);
      }
    }
    for(let i=0;i<4;i++){
      const k=i*.22, h=lerp(y,ey,k), cx=lerp(x,ex,k), cz=lerp(z,ez,k);
      const m=1-k*.44;
      barb(upper,[cx-.27*s,h-.19,cz+.32],[cx+.21*s,h+.13,cz+.426],
        [cx+s*.89*m,h+.49*m,cz-.41],.372*m,.245*m,i%2?ridge:armor);
      barb(upper,[cx+.21*s,h+.012,cz+.18],[cx+.56*s,h+.32,cz+.014],
        [cx+s*(front?1.33:1.05)*m,h+(front?1.07:.88)*m,cz-.883],.259*m,.231*m);
      if(front)fissure(upper,[[cx-.31*s,h-.18,cz+.354],[cx-.05*s,h-.146,cz+.595*m],
        [cx+.216*s,h+.01,cz+.626*m],[cx+.533*s,h+.16,cz+.467*m],[cx+.69*s,h+.36,cz+.1]],.042,2.08);
    }
    loft(lower,basalt,[[ex,ey+.23,ez,.22],[ex,ey+.06,ez,.425,.44],
      [lerp(ex,fx,.35),lerp(ey,fy,.35),lerp(ez,fz,.35),.407,.48,slate],
      [lerp(ex,fx,.71),lerp(ey,fy,.71),lerp(ez,fz,.71),.295,.347],[fx,fy,fz,.277,.31],
      [fx,fy-.171,fz,.203]],12,.10);
    for(let i=0;i<4;i++){
      const k=.21+i*.22,h=lerp(ey,fy,k),cx=lerp(ex,fx,k),cz=lerp(ez,fz,k);
      barb(lower,[cx-.25*s,h,cz+.04],[cx+.06*s,h+.218,cz+.22],[cx+.43*s,h+.553,cz-.24],
        .271,.192,i%2?armor:ridge);
      barb(lower,[cx+.12*s,h,cz],[cx+.363*s,h+.242,cz-.151],
        [cx+(.85-.093*i)*s,h+.88-.072*i,cz-.693+.114*i],.183,.15,i===0?ivory:armor);
      if(front)fissure(lower,[[cx-.15*s,h-.045,cz+.135],[cx+.016*s,h+.128,cz+.32],
        [cx+.219*s,h+.31,cz+.319],[cx+.431*s,h+.49,cz+.015]],.029,1.95);
    }
    loft(foot,slate,[[fx,.29,fz-.295,.095,.116],[fx,.331,fz-.095,.334,.288],
      [fx,.271,fz+.187,.426,.264],[fx,.20,fz+.456,.366,.19],[fx,.154,fz+.567,.246,.12]],12,.06);
    for(let i=0;i<4;i++){
      const spread=(i-1.5)*s;
      const tx=fx+spread*.256,f=front?1:.82,tz=fz+f*(.771-.091*abs(spread));
      loft(foot,slate,[[fx+spread*.158,.298,fz+.084,.157,.142,black],
        [fx+spread*.208,.24,fz+.339*f,.192,.221,slate],[tx,.187,tz-.178,.171,.184,basalt],
        [tx,.181,tz,.119,.123,brass]],8,.071);
      loft(foot,brass,[[tx,.162,tz-.101,.117,.118,black],[tx,.184,tz-.02,.133,.144],
        [tx+spread*.028,.173,tz+.147,.105,.096,ash],
        [tx+spread*.042,.115,tz+.304,.066,.052,bone],
        [tx+spread*.057,.02,tz+.456,.001,.002,0xffedc1]],8,.12);
      barb(foot,[tx,.221,tz-.032],[fx+spread*.221,.373,fz+.348],[fx+spread*.23,.589,fz+.108],.141,.089);
    }
    barb(foot,[fx+s*.19,.272,fz],[fx+s*.459,.21,fz-.094],[fx+s*.568,.035,fz-.235],.115,.101,ivory);
  }
  // Tapered vertebrae and split lance at the end of a flexible tail.
  const tail=[];
  let previous=chest;
  for(let i=0;i<10;i++){
    const y=2.07-.20*i+.014*i*i,z=-2.63-.618*i,r=.635-i*.053;
    const seg=joint(previous,'tail',0,y,z);
    previous=seg; tail.push(seg);
    loft(seg,basalt,[[0,y+.035,z+.18,r*.92,r*.83],[0,y,z,r*1.051,r*.98,slate],
      [0,y-.083,z-.475,r-.011,r*.899],[0,y-.091,z-.706,r-.042,r*.757]],10,.1);
    barb(seg,[0,y+r*.44,z],[0,y+r+.03,z-.145],[0,y+r*1.91,z-.81],r*.397,r*.43);
    for(const s of sides){
      barb(seg,[s*r*.414,y,z+.03],[s*r*.89,y+.134,z-.25],
        [s*r*1.404,y+r*.41,z-.845],r*.401,r*.486,armor);
      if(i===9)barb(seg,[s*.075,y,z],[s*.36,y+.05,z-.603],[0,y+.38,z-1.83],.24,.135);
    }
    fissure(seg,[[-r*.72,y+r*.7,z],[0,y+r,z-.041],[r*.72,y+r*.7,z]],.027,1.17);
  }

  const wings=[];
  for(const s of sides){
    const wing=joint(chest,'pinion',s*.859,2.993,-.679);
    wings.push({wing,s});
    const elbow=[s*2.842,4.059,-2.062],finger=[s*4.612,6.097,-1.492];
    loft(wing,basalt,[[s*.61,2.81,-.53,.329,.263],[s*1.36,3.461,-1.1,.421,.41],
      [s*2.106,3.818,-1.706,.271,.291],[...elbow,.303,.341,slate],
      [s*3.382,4.831,-2.046,.232,.214,brass],[s*3.832,5.481,-1.75,.166,.173],
      [...finger,.214,.231,slate],[s*4.87,6.14,-1.44,.048,.051]],12,.114,0,[0,0,1]);
    barb(wing,elbow,[s*2.834,4.576,-2.361],[s*2.675,5.295,-2.687],.235,.201);
    barb(wing,finger,[s*4.411,6.568,-1.031],[s*3.648,6.829,-.572],.176,.145,ivory);
    barb(wing,finger,[s*4.713,6.563,-1.513],[s*4.434,7.123,-1.219],.134,.121);
    for(let i=0;i<6;i++){
      const t=i*.15;
      const [x,y,z]=mixp(elbow,finger,t);
      barb(wing,[x,y,z],[x-s*.155,y+.26,z+.056],[x-s*.439,y+.74-t*.149,z+.03],.167,.183,armor);
    }
    fissure(wing,[[s*1.26,3.05,-.75],[s*2.042,3.6,-1.513],[s*2.767,3.981,-1.772],
      [s*3.326,4.858,-1.83],[s*3.919,5.454,-1.605],[s*4.711,6.131,-1.39]],.056,2.01);
    // Each intercostal web has a different camber. The outer edge frays inward
    // and the ribs continue past the membrane. Five leading claws hold the arch.
    const rays=[
      [[6.834,5.982,-1.93],[8.277,3.761,-2.343]],
      [[6.623,4.819,-2.257],[7.487,1.74,-3.357]],
      [[5.829,4.339,-2.834],[6.011,1.062,-4.343]],
      [[4.755,3.496,-3.41],[4.304,1.028,-5.036]],
      [[3.018,3.27,-3.271],[2.087,1.011,-4.675]],
      [[2.813,4.211,-2.077],[.617,1.56,-3.232]]];
    function ray(k,t){
      const [m,e]=rays[k],p=mixp(finger,[s*m[0],m[1],m[2]],t);
      const q=mixp([s*m[0],m[1],m[2]],[s*e[0],e[1],e[2]],t);
      return mixp(p,q,t);
    }
    const {origin,layers}=rigs.get(wing);
    const layer=layers[2],W=20,H=16;
    for(let k=0;k<rays.length-1;k++){
      const w=k===0?.166:.112, shaft=[], heatline=[];
      for(let j=0;j<=10;j++){
        const t=j*.1, p=ray(k,t);
        shaft.push([...p,w*(1-.71*t),w*(1.3-t),j%3===0?brass:basalt]);
        heatline.push([p[0]-s*w*.33,p[1],p[2]+w*(1.07-.642*t)]);
      }
      loft(wing,basalt,shaft,9,.165);
      fissure(wing,heatline,.031,1.484,5,[coal,red,red,lava]);
      const a=ray(k,.81),b=ray(k,.939),e=ray(k,1.066);
      e[0]-=s*.27;
      barb(wing,a,b,e,.11,.136,ivory);
      if(!k)for(let i=0;i<6;i++){
        const [x,y,z]=ray(k,.112+i*.123);
        barb(wing,[x,y,z],[x+.056*s,y+.156,z-.08],[x+.378*s,y+.396,z-.293],.097,.12);
      }

      const edge=Array.from({length:W+1},(_,x)=>{
        const u=x/W;
        return 1-sin(PI*u)*(.102+.089*rand()+(x%7===2?.131:0));
      });
      const getPoint=(u,v,torn)=>{const t=v*torn, f=sin(PI*u),p=mixp(ray(k,t),ray(k+1,t),u);
        p[2]+=f*(.131*sin(t*PI)+.109*t*t)+.026*sin(u*PI*6)*sin(t*PI);
        p[1]+=f*.084*sin(t*PI);
        return p;
      };
      const hole=.22+.6*rand();
      for(let y=0;y<=H;y++)for(let x=0;x<=W;x++){
        const u=x/W,v=y/H,f=sin(u*PI),p=getPoint(u,v,edge[x]);
        const lum=.54+.575*f+.135*sin(PI*u*6)+rand()*.196;
        const shade=(v<.32?0x28121b:v<.81?0x681622:0x3a151d);
        const i=vertex(layer,vec(p).sub(origin),y===H?0x291521:shade,lum);
        if(x&&y){
          if(v>.672&&abs(u-hole)<.059*(.5+sin(v*24)))continue;
          if(v>.74&&rand()>.959)continue;
          layer.idx.push(i-W-2,i-W-1,i,i-W-2,i,i-1);
        }
      }
      for(let i=0;i<6;i++){
        const path=[];
        for(let j=0;j<6;j++){
          const u=i%2===0?.027+j*.048:.973-j*.052;
          const p=getPoint(u,.305+.08*i+.038*j+rand()*.032,.95);
          p[2]+=.024;
          path.push(p);
        }
        fissure(wing,path,.014,.81,4,[coal,coal,red,coal]);
      }
      const path=[];
      for(let j=0;j<=W;j++)path.push(getPoint(j/W,1,edge[j]));
      fissure(wing,path,.022,1.208,4,[coal,red,coal,red]);
    }
    // Fill the inner gusset from elbow to flank.
    for(let i=0;i<10;i++){
      const t=i/9,[x,y,z]=ray(5,t);
      const p=t<.45?mixp(finger,elbow,t/.45):mixp(elbow,[s*.51,2.07,-2.733],(t-.45)/.55);
      const a=vertex(layer,V(x,y,z).sub(origin),soot,1), b=vertex(layer,vec(p).sub(origin),0x521926,1);
      if(i)layer.idx.push(a-2,a-1,b,a-2,b,a);
    }
  }
  for(const [g,{layers}] of rigs){
    for(let j=0;j<layers.length;j++){
      const {pos,rgb,idx}=layers[j];
      if(!idx.length)continue;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      if(j!==1){
        const uv=new Float32Array(pos.length/3*2);
        for(let k=0,v=0;k<pos.length;k+=3){
          const x=pos[k],y=pos[k+1],z=pos[k+2];
          uv[v++]=.853*x+.27*z+.055*y;
          uv[v++]=.641*y-.486*z+.141*x;
        }
        geo.setAttribute('uv',new T.BufferAttribute(uv,2));
      }
      geo.setIndex(idx);
      geo.computeVertexNormals();
      // Independent flexion, travelling membrane ripple, and a final crumple
      // as the pinions lose their lift. Lit folds need matching normal deltas.
      if(g.name==='pinion'){
        const fold=[],ripple=[],collapse=[],s=Math.sign(g.position.x);
        for(let k=0;k<pos.length;k+=3){
          const x=pos[k],y=pos[k+1],z=pos[k+2], d=s*x;
          const f=smooth(1.1,7.45,d), v=smooth(2.63,-2.31,y);
          fold.push(-x*(.121+.152*f),-.119*y-.24*f+.117*v,-.052*d-1.033*f);
          collapse.push(-x*.12,y>0?-y*.59:-y*.53,.116*y);
          ripple.push(s*.08*v*sin(z*2.3),.214*v*cos(d*1.614),.186*v*sin(d*1.83));
        }
        geo.morphTargetsRelative=true;
        geo.morphAttributes.position=[fold,ripple,collapse].map(a=>new T.Float32BufferAttribute(a,3));
        if(j!==1){
          geo.morphAttributes.normal=geo.morphAttributes.position.map(delta=>{
            const shape=new T.BufferGeometry();
            const posed=delta.clone();
            for(let i=0;i<pos.length;i++)posed.array[i]+=pos[i];
            shape.setAttribute('position',posed);
            shape.setIndex(geo.index);
            shape.computeVertexNormals();
            const normal=shape.attributes.normal;
            for(let i=0;i<pos.length;i++)normal.array[i]-=geo.attributes.normal.array[i];
            return normal;
          });
        }
      }
      const mesh=new T.Mesh(geo,[shell,ember,membrane][j]);
      if(g.name==='pinion')wingMeshes.push(mesh);
      mesh.castShadow=mesh.receiveShadow=j!==1;
      mesh.name=g.name+[' • scales',' • cinders',' • webbing'][j];
      g.add(mesh);
    }
  }

  // Analytical two-link IK. Planted feet stay in arena space while the spine
  // twists over them. Sweeping arms follow a wide arc through the same solver.
  const A=V(),D=V(),E=V(),B=V(),pole=V(),goal=V();
  const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion();
  const euler=new T.Euler(0,0,0,'YXZ');
  function plant(L,px,py,pz){
    A.copy(L.upper.position).applyQuaternion(chest.quaternion).add(chest.position);
    D.subVectors(goal,A);
    const dist=min(L.a+L.b-.002,max(abs(L.a-L.b)+.003,D.length()));
    D.normalize();
    const along=(L.a*L.a-L.b*L.b+dist*dist)/(2*dist);
    pole.copy(L.pole).addScaledVector(D,-L.pole.dot(D)).normalize();
    E.copy(D).multiplyScalar(along).addScaledVector(pole,sqrt(max(0,L.a*L.a-along*along)));
    B.copy(D).multiplyScalar(dist).sub(E);
    q1.setFromUnitVectors(L.d1,E.normalize());
    q2.setFromUnitVectors(L.d2,B.normalize());
    q3.setFromEuler(euler.set(px,py,pz,'YXZ'));
    L.upper.quaternion.copy(chest.quaternion).invert().multiply(q1);
    L.lower.quaternion.copy(q1).invert().multiply(q2);
    L.foot.quaternion.copy(q2).invert().multiply(q3);
  }
  const breathC=new T.Color(0xff5210);
  const eyeHeat=new T.Color();
  const rest=rigs.get(chest).home;
  rigs.clear();
  function pose({t=0,move=0,action='idle',u=0,phase=1,hurt=0,stun=Infinity}={}){
    const step=(a,b)=>smooth(a,b,u);
    const pulse=(a,b,c,d)=>step(a,b)*(1-step(c,d));
    const rise=pulse(.04,.384,.418,.58), hit=pulse(.413,.58,.666,1);
    const snap=pulse(.483,.588,.602,.769), phrase=pulse(0,.274,.72,1);
    const rain=+(action==='rain');
    const sw=action==='sweep'?1:action==='return'?-1:0;
    const slash=abs(sw), smash=+(action==='slam'), bite=+(action==='rush'),
          nova=+(action==='nova'), flame=+(action==='breath'),
          intro=+(action==='intro'), awaken=+(action==='phase');
    const down=action==='stun'?step(.01,.49)*smooth(.004,.427,stun):0;
    const die=action==='death'?step(.014,.591):0;
    const collapse=down+.999*die;
    const lift=smash*pulse(.097,.367,.41,.566);
    const gather=smash*pulse(0,.135,.164,.33)+nova*rise+awaken*pulse(0,.216,.31,.505)+intro*(1-step(.11,.43));
    const howl=nova*hit+rain*pulse(.03,.267,.409,.607)+awaken*pulse(.257,.51,.687,.963)+intro*pulse(.21,.459,.581,.857);
    const challenge=howl*pulse(.468,.615,.734,.901)*(intro+awaken+nova);
    const flameWind=flame*pulse(.011,.334,.376,.553);
    const cast=flame*pulse(.39,.556,.78,.98);
    const stiff=1-sat(.94*collapse+.67*phrase), puff=sin(t*2.13)*stiff;
    const pace=t*6.96, gait=move*(1-.86*phrase)*(1-collapse);
    const roll=gait*sin(pace);
    const jerk=sin(18*u)*pulse(.016,.104,.197,.45)*+(action==='death');
    const ang=sw*(.449*rise-.548*hit);
    const thrust=bite*hit;
    chest.position.set(rest.x+.11*roll+sw*(.18*rise-.23*hit)+die*.415,
      rest.y-.073+.043*puff-.105*abs(roll)+.523*lift+.14*howl-.342*(gather+smash*hit)
      -.178*cast-.21*thrust-.21*sw*sw*hit-.679*down-1.021*die+.085*jerk,
      rest.z+.018*puff-.336*lift+.225*smash*hit-.18*rise*bite+.411*thrust+
      .161*cast+.111*slash*hit-.161*hurt);
    chest.rotation.set(-.032*puff-.291*lift+.214*smash*hit+.105*thrust-.132*howl+
      .068*roll+.139*gather+.293*down+.21*die-.122*hurt,
      ang+.064*roll+.336*die+.117*jerk,
      -.04*roll+sw*(.181*rise-.147*hit)-.46*die-.065*down,'YXZ');
    neck.rotation.set(.037+.041*puff+.03*abs(roll)-.209*howl+.110*challenge+.239*gather-
      .184*flameWind+.362*cast+.082*lift+.254*smash*hit-.199*rise*bite+
      .522*thrust+.078*slash*hit+.52*down+.74*die-.156*hurt,
      -.428*ang+.064*sin(t*1.26)*stiff-.13*roll+.083*sin(t*12)*cast-.692*die-.12*down,
      -.17*ang+.043*sin(t*1.54)*stiff+.167*hurt-.33*die,'YXZ');
    head.rotation.set(.164-.022*puff+.066*sin(t*1.626)*stiff-.279*howl+.327*challenge+.293*rise*bite
      -.094*thrust+.168*lift+.088*smash*hit+.381*down+.22*die+
      .069*cast-.305*flameWind+.242*rain*hit+.066*sin(58*u)*howl-.128*hurt,
      -.566*ang+.038*sin(t*1.78)*stiff+.147*sin(12*u)*challenge+.082*roll+.061*sin(41*u)*cast,
      .072*sin(t*1.165)*stiff+.107*sin(16*u)*howl+sw*(.152*rise-.288*hit)+
      .142*down-.37*die+.214*jerk,'YXZ');
    jaw.rotation.x=.161+.069*puff+.089*gait+.597*howl+.186*lift+.265*smash*hit+
      .16*slash*phrase+.389*flameWind+.576*cast+.052*sin(41*u)*cast+
      bite*(-.166*snap+.638*pulse(.03,.343,.466,.601)+.17*pulse(.67,.77,.787,.969))+
      .14*die+.09*down+.176*hurt;
    for(const L of limbs){
      const {front,s}=L;
      const beat=pace+(s===1?PI:0)+(front?0:PI);
      const stride=sin(beat)*gait,air=max(0,cos(beat))*gait;
      goal.copy(L.sole);
      goal.z+=.483*stride;
      goal.y+=.279*air;
      let pitch=.096*air,yaw=.09*s,bank=0;
      if(front){
        goal.x+=s*(.287*gather+.467*down+.851*die+.174*smash*hit);
        goal.z+=.152*hit*(smash+slash+bite)+.29*collapse+.26*thrust;
        goal.y+=2.592*lift;
        goal.z+=1.029*lift;
        pitch-=.623*lift;
        yaw+=s*(.156*down+.45*die+.17*lift);
        if(sw===s){
          const p=step(.382,.716), active=pulse(.019,.322,.691,1),round=sin(PI*p);
          goal.x=lerp(goal.x,s*(3.677-4.63*p),active);
          goal.y=lerp(goal.y,lerp(3.679,.814,smooth(.098,.578,p))+.211*round,active);
          goal.z=lerp(goal.z,.118+1.531*p+1.607*round,active);
          yaw+=s*active*(.28-1.726*p);
          pitch+=active*(-.462+.531*p);
          bank+=s*active*(.912-.521*p);
        }else if(sw){
          goal.x+=s*.18*phrase;
          goal.z-=.411*rise;
        }
      }else{
        goal.x+=s*(.20*down+.516*die);
        goal.z-=.692*die+.283*down;
        yaw+=s*.39*die;
      }
      plant(L,pitch,yaw,bank);
    }
    for(let i=0;i<tail.length;i++){
      const q=i/9, flex=sin(t*2.191-i*.517);
      tail[i].rotation.set((i===0?-.119-.533*chest.rotation.x+.192*die:.022)+.024*cos(t*2.03-q*4.0)+.036*q*howl+
        .005*lift+.012*thrust+.011*die,
        -.13+flex*.084*(1-die)+sw*(.129*rise-.191*hit)+.044*q*roll,
        .044*sin(t*1.483-q*5.3),'YXZ');
    }
    const open=(awaken?step(.268,.541):+(phase>=2))*(1-collapse);
    const flutter=(.018+.046*open)*sin(t*2.576)*stiff;
    for(const {wing,s} of wings){
      wing.rotation.set(.169*lift-.115*smash*hit+.129*howl-.209*collapse-.064*puff,
        s*(.127*(1-open)-.093*howl+.084*rise+.122*collapse)-.51*ang,
        s*(flutter+.132*lift+.111*rain*rise-.072*rain*hit-.088*smash*hit+.129*howl-.079*collapse+.077*flameWind)
          -.236*ang+.31*die,'YXZ');
    }
    for(const m of wingMeshes){
      m.morphTargetInfluences[0]=sat(1-open-.631*howl-.298*lift-.091*cast+.055*sin(t*1.736));
      m.morphTargetInfluences[1]=(.48*sin(t*2.493)+.22*sin(t*4.125)+.38*snap)*(1-die);
      m.morphTargetInfluences[2]=die+.27*down;
    }
    ember.color.setRGB(1,.76+.232*open,.79+.215*open)
      .multiplyScalar((1+.081*sin(6.1*t)+.267*open+.582*howl+.696*cast+.31*rise+.16*hurt)
      *(1-.98*die));
    membrane.emissive.setRGB(.022+.06*open+.042*howl,.001,.002).multiplyScalar(1-die);
    shell.emissive.copy(breathC).multiplyScalar((.006+.019*open+.031*cast+.038*howl)*(1-die));
    shell.emissive.add(eyeHeat.setRGB(.789,.287,.122).multiplyScalar(hurt*.488));
  }
  pose();
  return {root,pose,tip,base,claws};
}

