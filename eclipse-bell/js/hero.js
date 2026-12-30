import * as T from '../lib/three.module.min.js';

// The bell hunter. Local +Z points from the hunter to the enemy.
// All hard surfaces are batched per joint; the cloak uses a deforming cloth grid.
export function hero(){
  const PI=Math.PI, TAU=PI*2, {sin,cos,abs,sqrt,max,min,pow}=Math,
    v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),
    sat=t=>min(1,max(0,t)),smooth=t=>(t=sat(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t,
    curve=(t,a,b)=>smooth((t-a)/(b-a)),windowed=(t,a,b,c,d)=>curve(t,a,b)*(1-curve(t,c,d));
  function joint(par,name,x=0,y=0,z=0){const g=new T.Group();g.name=name;g.position.set(x,y,z);par?.add(g);return g}
  const root=joint(null,'은발의 종지기'),axis=joint(root,'roll center'),frame=joint(axis,'body'),
    pelvis=joint(frame,'hips'),body=joint(frame,'thorax'),head=joint(body,'head',0,.687,0),
    locks=joint(head,'hair'),sword=joint(frame,'서리검'),base=joint(sword,'blade root',0,0,.20),tip=joint(sword,'blade tip',0,0,1.615);
  const material=(m,r,em=0)=>new T.MeshStandardMaterial({vertexColors:true,metalness:m,roughness:r,emissive:em,side:T.DoubleSide});
  const steel=material(.71,.32,0x04060a),cloth=material(.05,.79,0x020102),hair=material(.15,.45,0x33333e),
    silk=material(.12,.61,0x200005),gold=material(.65,.32,0x1a0b02),
    frost=material(.45,.19,0x196d96),shine=new T.MeshBasicMaterial({color:new T.Color(1.8,3.8,4.7),toneMapped:false,side:T.DoubleSide}),
    ice=new T.MeshBasicMaterial({color:new T.Color(.19,1.5,3.2),toneMapped:false,side:T.DoubleSide});
  const navy=0x20334a,ink=0x111925,leather=0x241c23,ash=0x31465b,bright=0xb6d1e2,slate=0x62849e,
    bronze=0x9b6338,brass=0xe5ac51,gilt=0xffdf92,scarlet=0xe01c30,wine=0x680e27;
  const batches=new Map(),colors=new Map();
  function rgb(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
  // A patch can be a toroidal strip, a plate or a tuft of hair.
  function patch(b,m,c,n,h,point,closed=false){
    if(!batches.has(b))batches.set(b,new Map());const ms=batches.get(b);
    if(!ms.has(m))ms.set(m,{p:[],i:[],c:[]});const out=ms.get(m),off=out.p.length/3,k=n+(closed?0:1);
    for(let j=0;j<=h;j++)for(let i=0;i<k;i++){
      const p=point(i/n,j/h,i,j),col=rgb(p[3]??c),f=p[4]??1;
      out.p.push(p[0],p[1],p[2]);out.c.push(col.r*f,col.g*f,col.b*f);
      if(j<h&&i<n){
        const a=off+j*k+i,e=off+j*k+(i+1)%k;
        out.i.push(a,e,a+k,e,e+k,a+k);
      }
    }
  }
  // Sections are [height, half width, half depth, center X, center Z, fluting, color].
  function shell(b,m,c,rows,N=12,wave=0){
    patch(b,m,c,N,rows.length-1,(u,w,i,j)=>{
      const [y,x,z=x,cx=0,cz=0,dip=0,col=c]=rows[j],a=u*TAU,cc=cos(a),ss=sin(a),
        q=1+wave*cos(a*6);
      return [cx+x*ss*q,y-dip*pow(abs(cc),4),cz+z*cc*q,col,.92+.08*abs(cc)];
    },true)
  }
  function ring(b,m,c,y,x,z,h,cx=0,cz=0,d=0,N=12){
    shell(b,m,c,[[y-h,x*.97,z*.97,cx,cz,d],[y,x,z,cx,cz,d],[y+h,x*.97,z*.97,cx,cz,d]],N)
  }
  // Tapered swept ridges, horns, braids and channels
  function spine(b,m,c,centers,widths,n=5,depth=1,ref=[0,0,1],endColor=c){
    const vs=centers.map(p=>v(...p));let rows=[];
    for(let j=0;j<vs.length;j++){
      const z=vs[min(vs.length-1,j+1)].clone().sub(vs[max(0,j-1)]).normalize();
      let x=v(...ref).cross(z);
      if(x.lengthSq()<1e-5)x=v(1,0,0).cross(z);
      x.normalize(); const y=z.clone().cross(x);
      rows.push([vs[j],x,y]);
    }
    patch(b,m,c,n,vs.length-1,(u,w,i,j)=>{
      const [p,x,y]=rows[j],a=u*TAU,r=widths[j],xx=r*cos(a),yy=r*sin(a)*depth;
      return [p.x+x.x*xx+y.x*yy,p.y+x.y*xx+y.y*yy,p.z+x.z*xx+y.z*yy,j===vs.length-1?endColor:c,.88+.12*sin(a)]
    },true)
  }
  function jewel(b,m,c,x,y,z,dx,dy,dz){
    shell(b,m,c,[[y-dy,0,0,x,z],[y,dx,dz,x,z],[y+dy,0,0,x,z]],5);
  }
  function buckle(b,x,y,z,w,h,d=.022){
    jewel(b,gold,gilt,x,y,z,w,h,d);
    jewel(b,steel,ink,x,y,z+Math.sign(z)*d*.46,w*.71,h*.74,d*.92);
    jewel(b,ice,bright,x,y,z+Math.sign(z)*d,w*.29,h*.4,d*.48)
  }

  // Waist, fluted plackart and overlapping faulds
  shell(pelvis,cloth,ink,[[-.11,.152,.111],[0,.188,.14],[.17,.138,.107]]);
  for(let j=0;j<3;j++){
    const y=.078+j*.067,r=.185-j*.009;
    shell(body,steel,navy,[[y-.056,r*.9,.119,0,0,.02],[y-.035,r,.133,0,0,.035,slate],[y+.023,r*.93,.12,0,0,.024]],16);
    ring(body,gold,bronze,y-.024,r*1.006,.134,.005,0,0,.034,16);
  }
  shell(body,steel,ash,[[.18,.127,.118,0,0,.07],[.237,.179,.155,0,0,.063],[.322,.203,.164,0,0,.036],
    [.43,.246,.185,0,.012,.027],[.51,.229,.15,0,.014,0,navy],[.59,.121,.111]],18,.034);
  for(const s of [-1,1]){
    spine(body,gold,brass,[[.19*s,.52,.106],[.158*s,.425,.163],[.046*s,.298,.168],[0,.2,.146]],[.003,.011,.009,0],5,.7);
    for(let j=0;j<3;j++){
      let y=.32+j*.048;
      spine(body,steel,j===2?bright:slate,[[.009*s,y,.19],[.073*s,y+.038,.191],[.194*s,y+.089,.128]],
        [.004,.015,.001],5,.6);
    }
    const x=s*.167;
    for(let i=0;i<3;i++){
      const y=.037-i*.077,a=.044+.012*i;
      shell(pelvis,steel,i===0?ash:navy,[[y-.108,a*.87,.101,x+s*.033,0,.037],[y-.086,a,.134,x+s*.031,0,.025,slate],
        [y+.004,a*.8,.121,x,0,.009],[y+.037,.018,.065,x,0]],9);
      ring(pelvis,gold,i===2?brass:bronze,y-.083,a*1.034,.135,.008,x+s*.032,0,.026,9);
    }
    for(let i=0;i<5;i++)jewel(pelvis,gold,brass,s*.193*sin(i*.34+.22),.075,.149*cos(i*.34+.22),.009,.01,.01)
  }
  buckle(body,0,.41,.197,.04,.075,.017);
  shell(pelvis,cloth,leather,[[.033,.19,.15],[.106,.182,.14]],16);
  ring(pelvis,gold,brass,.034,.193,.155,.006);ring(pelvis,gold,brass,.108,.187,.148,.005);
  buckle(pelvis,0,.068,.164,.048,.06);
  // Quilted scarf collar. Crimson remains saturated in cool, low-key light.
  shell(body,silk,wine,[[.503,.202,.184,0,0,.035],[.545,.204,.171],[.573,.17,.16],[.614,.125,.114],[.666,.086,.095]],18);
  for(let i=0;i<4;i++){
    const r=.2-i*.018;
    patch(body,silk,scarlet,22,4,(u,w)=>{
      const a=u*TAU,f=1+.043*sin(PI*w)+.034*cos(3*a+2*i);
      return [r*f*sin(a),.525+i*.025+.028*w+.022*cos(a*2+.63*i)+.013*sin(3*a),r*.894*f*cos(a),i===3?0xff3541:scarlet,.38+.62*sin(w*PI)];
    },true)
  }
  buckle(body,.142,.533,-.137,.032,.046);
  // Silver-haired profile with a dark half-mask
  shell(head,cloth,0xbc7f67,[[-.105,.055,.055,0,.043],[-.056,.10,.098,0,.018],[.018,.108,.106,0,.014],[.111,.084,.086]],14);
  shell(head,steel,ink,[[-.13,.064,.061,0,.054],[-.087,.085,.084,0,.05],[-.04,.106,.1,0,.041,0,ash],[-.012,.111,.125,0,.026,0,navy]],12);
  spine(head,gold,brass,[[0,-.113,.126],[0,-.042,.149],[0,.005,.154]],[.003,.008,.003]);
  for(const s of [-1,1]){
    spine(head,steel,ink,[[.009*s,.015,.127],[.052*s,.011,.121],[.099*s,.024,.079]],[.008,.023,.012]);
    spine(head,shine,bright,[[.018*s,.009,.138],[.053*s,.008,.135],[.084*s,.021,.105]],[.001,.007,.002]);
    spine(head,gold,gilt,[[.102*s,-.016,.046],[.117*s,.023,.002],[.15*s,.102,-.038]],[.006,.026,.001],6,.67,[1,0,0]);
  }
  shell(locks,hair,0xc2d4df,[[-.046,.095,.092,0,-.04],[.012,.127,.128,0,-.02],[.093,.12,.125,0,-.008],[.143,.072,.081],[.157,0,0]],16);
  // A swept mane built as individual crescent-section locks with shaded roots.
  const hairTones=[0xdbe0eb,0xeee6dc,0xeef7fc,0xacc5d6,0x819bb3,0xc9dbea];
  for(let j=0;j<3;j++)for(let i=0;i<17;i++){
    const a=(i+j*.37)*TAU/17,ss=sin(a),cc=cos(a),w=.36+.64*abs(sin(a*3+j)),back=(1-cc)/2,
      r=.142-.014*j,y=.116-.042*j,k=.068+.034*w+.045*back,
      tipX=ss*(.128+.059*w)-.058*(.21+back)-.013*j+.023*sin(3*a+j*2)+.058*pow(max(0,cc),4)*Math.sign(ss-.05),
      tipZ=cc*(.133+.043*w)-back*(.067+.081*w+.022*j)+.022,
      tipY=y-k-.021*back+.029*sin(i*4.3+j)+.04*(1-back)+.022*back*(2-j)+.096*pow(max(0,cc),4);
    spine(locks,hair,hairTones[(i*j+i+2*j)%6],
      [[.027*ss+.018,y+.024,.018*cc],[.098*ss+.011,y+.021,.103*cc],[r*ss,y-.015+.048*pow(max(0,cc),4),r*cc],
       [.55*tipX+.45*r*ss,y-.05+.067*pow(max(0,cc),4),.55*tipZ+.45*r*cc],[tipX,tipY,tipZ]],
      [.014,.044,.04-.003*j,.024,.0003],6,.46,[ss,.74,cc],0xf1f6ff);
  }
  for(let i=0;i<8;i++){
    let x=.032*(i-3.5);
    spine(locks,hair,hairTones[i%4],[[x*.63,.07,.083],[x*.88,.15-.32*abs(x),.043],[x,.163-.25*abs(x),-.072],[x-.034,.109+sin(3*i)*.03,-.21-abs(x)*.53]],
      [.021,.036,.036,0],6,.57,[0,1,0]);
  }

  // Limb shells. The forms taper to the actual articulations for close-ups.
  const limbs=[-1,1].map(s=>{
    const thigh=joint(frame,'cuisses'),shin=joint(frame,'greave'),boot=joint(frame,'sabatons'),
      cap=joint(frame,'pauldron'),arm=joint(frame,'upper arm'),bracer=joint(frame,'vambrace'),fist=joint(frame,'gauntlet');
    shell(thigh,cloth,ink,[[.068,.04,.048],[.009,.094,.101],[-.143,.107,.118],[-.351,.073,.085],[-.432,.07,.076]]);
    shell(thigh,steel,ash,[[-.175,.105,.119],[-.24,.099,.106],[-.357,.086,.101,0,.012,.022]],12,.012);
    ring(thigh,gold,bronze,-.202,.109,.116,.008);ring(thigh,steel,slate,-.329,.094,.106,.012,0,.008,.015);
    shell(shin,cloth,ink,[[.066,.059,.068],[-.025,.081,.078],[-.188,.081,.081],[-.419,.05,.061]]);
    shell(shin,steel,ash,[[.061,.055,.048,0,.059],[0,.093,.072,0,.073],[-.05,.081,.059,0,.059,.013],[-.085,.046,.044,0,.044,.026]],10);
    jewel(shin,gold,brass,0,.009,.139,.024,.046,.011);
    shell(shin,steel,navy,[[-.07,.072,.079,0,0,.046],[-.109,.086,.102,0,-.013,.017,slate],[-.171,.083,.108,0,-.015],
      [-.292,.061,.071],[-.38,.056,.067,0,.011],[-.433,.063,.076,0,.008,.024,ash]],12,.045);
    ring(shin,gold,brass,-.107,.091,.107,.009,0,-.015,.021);
    for(let j=0;j<2;j++)ring(shin,steel,slate,-.338-j*.042,.063,.078,.008,0,.01,.013);
    spine(shin,steel,bright,[[0,-.102,.092],[0,-.18,.094],[0,-.375,.083],[0,-.47,.085]],[0,.014,.007,0],5,.47);
    shell(boot,cloth,ink,[[-.091,.059,.145,0,.071],[-.085,.077,.156,0,.07],[-.06,.076,.155,0,.07],[.04,.052,.066]]);
    shell(boot,steel,ash,[[-.062,.079,.157,0,.07],[-.027,.077,.157,0,.067],[.018,.066,.104,0,.033],[.041,.056,.078]]);
    for(let i=0;i<3;i++)spine(boot,steel,i===1?bright:slate,
      [[-.067,-.046,.08+i*.049],[0,.034-i*.019,.09+i*.05],[.067,-.046,.08+i*.049]],[.006,.012,.004],5);
    shell(arm,cloth,ink,[[.072,.045,.044],[0,.09,.094],[-.165,.073,.082],[-.31,.052,.059]]);
    for(let j=0;j<2;j++)ring(arm,steel,j?slate:ash,-.195-j*.04,.077-j*.008,.084-j*.007,.017,0,0,.009);
    // Overlapping pauldrons with raised gold ribs and ivory feather guards
    const big=s>0?1.14:1;
    for(let i=0;i<3;i++){
      const y=.067-.052*i,r=(.144-.008*i)*big,x=s*(.034+.016*i);
      shell(cap,steel,i===0?ash:navy,[[y-.096,r*.9,r*.98,x,0,.021],[y-.063,r,r*1.07,x,0,.017],
        [y-.015,r*.91,r,x,0,.008],[y+.031,r*.61,r*.72,x-s*.018,0],[y+.049,.002,.002,x-s*.032,0]],14,.013);
      ring(cap,gold,i===0?gilt:brass,y-.069,r*1.026,r*1.09,.011,x,0,.019,14);
    }
    for(let j=0;j<4;j++){
      let a=.081*j;
      spine(cap,steel,j%2?bright:slate,[[s*.115,-.039,-.094+a],[s*.153,.036,-.09+a*.91],[s*.209,.08,-.116+a*.89],[s*(.285-.017*j),.103-.011*j,-.163+a*.86]],
        [.024,.041,.029,.0008],6,.39,[.1*s,1,0]);
    }
    // Chased gold curves over the vaulted shoulder caps, edged in silver.
    for(const face of [-1,1]){
      for(let q=0;q<3;q++){
        const shift=q*.028;
        spine(cap,gold,q===1?brass:gilt,
          [[s*(-.042+shift),.031,face*.141*big],[s*(-.027+shift),.079,face*.128*big],
          [s*(.012+shift),.113,face*.074*big],[s*(.066+shift),.101,face*.035*big]],
          [.002,.006,.007,.001],5,1.19,[0,1,face]);
      }
      spine(cap,steel,bright,[[s*.064,.032,face*.132*big],[s*.111,.074,face*.111*big],
        [s*.165,.118,face*.105*big],[s*.235,.183,face*.111*big]], [.015,.026,.017,0],6,.53,[s,0,face]);
    }
    buckle(cap,s*.096,.014,-.139*big,.037,.057);
    spine(cap,gold,brass,[[s*.116,.011,-.134*big],[s*.163,.05,-.083*big],[s*.23,.124,-.083*big]],
        [.005,.011,.001],5,.8);
    jewel(bracer,steel,slate,s*.017,.012,-.018,.081,.068,.078);
    spine(bracer,steel,bright,[[s*.026,-.116,-.066],[s*.029,-.01,-.095],[s*.036,.039,-.125]],
        [.004,.038,.001],6,.53);
    jewel(bracer,gold,brass,s*.029,-.006,-.106,.018,.03,.01);
    spine(shin,steel,slate,[[0,-.08,-.086],[0,-.157,-.126],[0,-.286,-.075],[0,-.343,-.069]],
        [.013,.022,.011,.002],5,.56);
    jewel(shin,gold,brass,0,-.159,-.13,.014,.037,.008);
    jewel(thigh,cloth,leather,0,-.433,0,.077,.078,.088);
    for(const face of [-1,1]){
      spine(thigh,steel,slate,[[face*.097,-.206,-.05],[face*.072,-.274,-.061],[face*.049,-.342,-.076]],
        [.002,.009,.002],5);
    }
    shell(bracer,cloth,leather,[[.034,.062,.064],[-.103,.075,.073],[-.289,.045,.049]]);
    shell(bracer,steel,ash,[[.065,.034,.032,0,-.015],[0,.071,.088],[-.073,.077,.08],[-.145,.07,.079],[-.256,.05,.056]]);
    for(let j=0;j<3;j++){
      const y=-.092-.058*j,r=.081-.011*j;
      ring(bracer,gold,j===1?bronze:gilt,y,r+.003,r+.008,.009,0,0,.018);
      shell(bracer,steel,navy,[[y,r,r+.004,0,0,.018],[y-.043,r-.004,r-.003,0,0,.023,slate],[y-.063,r-.012,r-.01,0,0,.02]],10,.032);
    }
    ring(bracer,steel,bright,-.261,.053,.062,.012);
    shell(fist,cloth,leather,[[-.073,.029,.028],[-.043,.055,.054],[.054,.052,.049],[.075,.027,.036]]);
    for(let j=0;j<4;j++)ring(fist,steel,j===0?bright:ash,-.044+j*.028,.058,.058,.014,0,0,0,8);
    jewel(fist,gold,brass,-s*.041,.038,.029,.025,.043,.03);
    return {s,thigh,shin,boot,cap,arm,bracer,fist};
  });

  // Frost sword. The blade has beveled facets, an inlaid fuller, engraved runes and luminous cutting edges.
  const blade=joint(sword,'blade');blade.rotation.x=PI/2;
  shell(blade,cloth,leather,[[-.33,.02,.02],[-.305,.033,.032],[.153,.034,.033]]);
  for(let j=0;j<11;j++)ring(blade,j%3===0?gold:steel,j%3===0?brass:ash,-.296+j*.042,.035,.034,.008);
  jewel(blade,gold,gilt,0,-.34,0,.053,.09,.052);jewel(blade,ice,bright,0,-.345,.024,.028,.049,.036);
  for(const s of [-1,1]){
    spine(blade,gold,brass,[[0,.159,0],[s*.105,.157,0],[s*.183,.14,0],[s*.267,.223,0],[s*.298,.275,0]],
      [.049,.04,.033,.017,0],7,.76);
    spine(blade,steel,bright,[[s*.04,.133,0],[s*.156,.112,0],[s*.24,.129,0]],[.027,.021,0],6,.66);
    buckle(blade,0,.163,.044*s,.063,.096,.022);
  }
  const bladeY=[.18,.245,.382,1.31,1.47,1.615],bladeX=[.044,.087,.069,.051,.037,.0001];
  for(const side of [-1,1])for(const face of [-1,1]){
    const facet=(m,c,a,b,za,zb)=>patch(blade,m,c,1,5,(u,w,i,j)=>[bladeX[j]*side*mix(a,b,u),bladeY[j],bladeX[j]*face*mix(za,zb,u)]);
    facet(ice,bright,0,.146,.261,.31);facet(frost,bright,.146,.673,.319,.224);
    facet(steel,bright,.673,.92,.224,.046);facet(shine,bright,.92,1,.046,0);
    for(let j=0;j<7;j++){
      const y=.32+.121*j;
      spine(blade,shine,bright,[[0,y,.025*face],[.025*side,y+.028,.023*face],[.03*side,y+.078,.018*face]],
        [.0003,.004,.0003],4);
    }
  }
  jewel(blade,gold,gilt,0,.232,0,.081,.123,.042);
  for(const s of [-1,1])jewel(blade,shine,bright,0,.232,s*.034,.031,.066,.011);

  for(const [node,mats] of batches) for(const [m,d] of mats){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(d.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(d.c,3));
    geo.setIndex(d.i);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,m);
    mesh.castShadow=m!==shine&&m!==ice&&m!==gold;mesh.receiveShadow=m!==shine&&m!==ice;
    node.add(mesh)
  }
  batches.clear();

  // UV-space embroidery follows the fabric. A second, narrower pennon responds
  // faster than the heavy mantle, so they part and rejoin through each stroke.
  const mantle=joint(frame,'crimson mantle'),clothParts=new Map();
  function fabric(mat,n,h,uv,col,offset=0){
    if(!clothParts.has(mat))clothParts.set(mat,{coords:[],indices:[],tints:[]});
    const {coords,indices,tints}=clothParts.get(mat);
    for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
      const [u,w]=uv(i/n,j/h),id=coords.length;coords.push([u,w,offset]);
      const color=rgb(col(u,w,i,j));tints.push(color.r,color.g,color.b);
      if(i<n&&j<h)indices.push(id,id+1,id+n+1,id+1,id+n+2,id+n+1)
    }
  }
  function sew(mat,part){
    const {coords,indices,tints}=part,geo=new T.BufferGeometry();
    const pos=new T.BufferAttribute(new Float32Array(coords.length*3),3);pos.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    geo.setIndex(indices);
    const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.castShadow=mat===silk;mesh.receiveShadow=mat===silk;
    mantle.add(mesh);Object.assign(part,{geo,pos});
  }
  const clothTint=(u,w)=>u<.024||u>.976||w>.95?wine:cos(u*24+w*1.4)<-.57?0xab0722:w>.84?0xba102d:0xef1a31;
  fabric(silk,32,27,(u,w)=>[u,w],clothTint);
  for(let side of [1,-1]){
    fabric(gold,1,28,(u,w)=>[.5+side*(.455+.017*u),w*.944],()=>brass,.008);
    fabric(gold,1,26,(u,w)=>[.5+side*(.427-.008*u),w*.905],()=>gilt,.007);
    // A split golden halo and winged sword motif stitched into the back
    fabric(gold,2,22,(u,w)=>[.5+side*(.204+.018*u)*sin(w*2.74),.36-(.138+.012*u)*cos(w*2.74)],()=>brass,.011);
    for(let i=0;i<3;i++){
      fabric(gold,2,8,(u,w)=>[.5+side*(.013+.148*w),.358+.048*i-.063*w-.025*w*w+.024*u*sin(PI*w)],()=>i?brass:gilt,.013);
    }
    fabric(gold,1,15,(u,w)=>[.5+side*((1-w)*.165+.01),.481+w*.167+.016*u*sin(w*PI)],()=>brass,.012);
  }
  fabric(gold,2,18,(u,w)=>[.5+(u-.5)*(.021+.038*(sin(PI*w)**4)),.18+w*.568],()=>gilt,.014);
  fabric(silk,6,26,(u,w)=>[u,w],(u,w)=>w>.945?wine:0xf32835,-1);
  fabric(gold,1,24,(u,w)=>[.82+.056*u,w*.964],()=>brass,-1.01);
  for(const [mat,part] of clothParts)sew(mat,part);
  const tears=Array.from({length:33},(_,i)=>(i%7===2?.105:0)+.041*abs(sin(i*8.3)));
  function drape(t,yaw,move,strafe,energy,tuck,floor,yank){
    const drive=sat(move*.87+energy*.64+tuck),stretch=1-.77*tuck,
      curl=.48+.089*sin(2.16*t)+.081*sin(4.32*t)+yank*.23-strafe*.31;
    for(const {coords,geo,pos} of clothParts.values()){
      for(let k=0;k<coords.length;k++){
        const u=coords[k][0],w=coords[k][1],offset=coords[k][2],thin=offset<0,ix=min(31,Math.floor(u*32)),
          hem=mix(tears[ix],tears[ix+1],u*32-ix),
          l=thin?w:w*(.886+.213*u-.24*(1-u)**4-hem*w**5),wide=2*u-1,
          a=t*5.9-6.4*l+.48*sin(t*3-3*l)+u,
          ripple=(.031+.046*l)*sin(23*u+2.6*l+.39*sin(a))+.014*sin(43*u-6*l+sin(a)),
          wave=sin(a)*.062+.067*cos(a*1.63+u),lag=sin(t*4.1-l*5.1);
        let x,y,z;
        if(thin){
          x=.119+stretch*l*(.972-.5*strafe+.172*lag)+.043*wide;
          y=.032+wide*(.053+.017*sin(a))+.072*sin(1.8*a)*l+stretch*l*(-.326+.14*drive+.167*lag);
          z=-.008-stretch*l*(.62+drive*.524+.14*sin(a))+.039*wide*cos(a)+offset+1;
        }else{
          x=wide*(.184+stretch*l*(.233+.05*drive+.04*lag))+l*stretch*(curl+.067*cos(a));
          y=-l*(1.236-.553*drive)*stretch+l*(wave-.061*wide*wide+.031*sin(31*u))-.026*abs(wide);
          z=-.072-.155*(1-Math.exp(-10*l))-stretch*l*(.35+.622*drive)+.038*wide*wide+ripple*(.55+l)+wave*l-offset;
        }
        const twist=yaw*(1-l*.78)+l*(.16*lag-.21*yank),cc=cos(twist),ss=sin(twist);
        pos.setXYZ(k,x*cc+z*ss,max(-floor+.025,y),-x*ss+z*cc)
      }
      pos.needsUpdate=true;geo.computeVertexNormals();
    }
  }

  // Two-link IK with an explicit bend pole. Socket orientation is stable when
  // the wrist crosses the torso. Feet use an independent, level ankle frame.
  const direction=v(),pole=v(),cross=v(),bend=v(),aX=v(),aY=v(),aZ=v(),basis=new T.Matrix4();
  function along(part,a,b,len,front){
    aY.subVectors(a,b);const d=aY.length();aY.normalize();
    aX.crossVectors(aY,front).normalize();
    if(aX.lengthSq()<.001)aX.set(1,0,0);
    aZ.crossVectors(aX,aY).normalize();
    part.position.copy(a);part.quaternion.setFromRotationMatrix(basis.makeBasis(aX,aY,aZ));part.scale.y=d/len;
  }
  function solve(hi,lo,a,b,p,la,lb,front){
    direction.subVectors(b,a);let d=max(.025,direction.length());direction.normalize();
    if(d>la+lb){d=la+lb;b.copy(a).addScaledVector(direction,d)}
    const run=(la*la-lb*lb+d*d)/(2*d),h=sqrt(max(.000001,la*la-run*run));
    cross.crossVectors(direction,p);
    if(cross.lengthSq()<.001)cross.set(0,0,1);
    pole.crossVectors(cross,direction).normalize();
    bend.copy(a).addScaledVector(direction,run).addScaledVector(pole,h);
    along(hi,a,bend,la,front);along(lo,bend,b,lb,front);
  }
  // Keyframes: thorax yaw / forward bend / lateral bend / compression,
  // shoulder-to-wrist vector, blade azimuth / elevation / roll, offhand weight.
  const rest=[-.315,.142,-.072,.032,-.211,-.418,.218,-2.201,-.327,.23,0];
  const wind=[-1.02,.19,-.195,.09,-.44,.072,-.263,-2.69,.31,.96,0];
  const hit=[.38,.293,.047,.114,.184,-.065,.571,0,.029,1.39,0];
  const crossed=[1.165,.24,.148,.115,.522,-.156,-.156,2.21,-.22,1.74,0];
  const high=[-.43,-.105,-.065,.044,.103,.44,.27,-.077,2.324,.155,1];
  const overhead=[.169,.38,.012,.111,.198,-.067,.537,0,.008,.098,1];
  const down=[.426,.688,.092,.273,.188,-.392,.33,.155,-.327,.03,1];
  const charge=[-.999,.298,-.221,.207,-.316,-.218,.451,-2.33,.54,.24,1];
  const guard=[-.27,.171,.127,.147,.061,-.146,.338,.964,.876,.882,1];
  const thrust=[.692,.462,.062,.175,.089,.048,.588,.014,.072,-.41,0];
  function blend(a,b,t){return a.map((x,i)=>mix(x,b[i],t))}
  function keys(t,...pairs){
    for(let i=2;i<pairs.length;i+=2)if(t<=pairs[i])return blend(pairs[i-1],pairs[i+1],curve(t,pairs[i-2],pairs[i]));
    return pairs[pairs.length-1]
  }
  function pose({t=0,move=0,forward=0,side=0,action='idle',u=0,hurt=0}={}){
    u=sat(u);move=sat(move);
    const attack=['light1','light2','light3','heavy','counter','special','execute'].includes(action),
      dodge=action==='dodge',dead=action==='death',win=action==='win',
      tuck=dodge?windowed(u,.02,.26,.72,.99):0,
      fall=dead?curve(u,.08,.76):0,roll=dodge?curve(u,.066,.909):0,
      leap=action==='execute'?.49*windowed(u,.04,.36,.46,.68):action==='light3'?.171*windowed(u,0,.235,.28,.513):0,
      slice=attack?windowed(u,.045,.32,.63,.969):0,
      spin=action==='special'?curve(u,.007,.435):0,
      gait=move*(1-.87*slice)*(1-tuck)*(1-fall),
      step=t*PI/.27,beat=sin(step),breath=sin(t*2.9),bob=.009*breath+gait*(.063*abs(cos(step))-.074);
    const idle=[rest[0]+.164*beat*gait+.038*sin(1.7*t),rest[1]+gait*(.236*forward+.063)+.014*breath,
      rest[2]-.158*side*gait+.037*beat*gait,rest[3]*(1-gait),rest[4]-.12*gait,rest[5]+.107*gait,
      rest[6]+gait*(.164*beat-.311),rest[7]-.5*gait,rest[8]+.18*gait+.029*sin(t*2.3),.23,0];
    let p=idle,flare=0;
    switch(action){
      case 'light1':
        p=keys(u,0,idle,.203,wind,.45,hit,.72,crossed,1,idle);
        break;
      case 'light2':
        p=keys(u,0,blend(idle,crossed,.75),.18,[1.16,.215,.197,.18,.488,-.321,-.063,2.22,-.34,1.48,0],
          .45,[.35,.18,-.056,.125,.124,.008,.579,0,.096,1.092,0],.706,wind,1,idle);break;
      case 'light3':
        p=keys(u,0,blend(idle,wind,.8),.268,high,.45,overhead,.58,down,.733,down,1,idle);break;
      case 'charge':
        p=blend(idle,charge,curve(u,0,.395));p[8]+=.014*sin(t*32)*u;flare=u;break;
      case 'heavy':
        p=keys(u,0,charge,.215,[-1.21,.238,-.263,.236,-.395,-.198,.36,-2.62,-.31,1.089,.95],
          .45,[.613,.293,.145,.124,.18,-.046,.556,0,.099,1.54,.17],.69,
          [1.433,.185,.19,.067,.487,.23,-.124,2.384,.5,1.365,0],1,idle);flare=1-u;break;
      case 'parry':
        p=keys(u,0,idle,.157,guard,.33,[-.098,.094,.096,.124,.119,-.158,.389,1.45,.73,.836,1],.65,guard,1,idle);
        flare=windowed(u,0,.15,.43,.8);break;
      case 'counter':
        p=keys(u,0,idle,.228,[-.95,.39,-.17,.308,-.057,-.064,.11,.27,.136,-.31,.45],.45,thrust,.618,thrust,1,idle);
        flare=slice;break;
      case 'special':{
        const sweep=curve(u,.18,.718);
        p=keys(u,0,idle,.18,wind,.45,hit,.7,crossed,1,idle);
        p[7]=keys(u,0,[idle[7]],.18,[-2.36],.45,[0],.708,[2.491],1,[TAU+idle[7]])[0];
        p[8]+=.17*sin(PI*sweep);flare=slice;break;
      }
      case 'execute':
        p=keys(u,0,idle,.139,charge,.411,high,.5,high,.65,overhead,.75,down,.867,down,1,idle);
        flare=windowed(u,.13,.37,.68,.87);break;
      case 'dodge':
        p=blend(idle,[0,.593,-.032,.274,-.18,-.25,.153,-PI*.5,-.067,1.42,0],tuck);
        p[7]=mix(idle[7],-PI*.5+Math.atan2(side*(forward<0?-1:1),abs(forward)+.001),windowed(u,.014,.184,.807,.98));break;
      case 'hurt':
        p=keys(u,0,idle,.204,[.394,-.254,.233,.209,-.43,-.214,.219,-1.551,-.316,.644,0],1,idle);break;
      case 'death':
        p=keys(u,0,idle,.298,[.255,-.173,.114,.265,-.325,-.406,.286,-1.275,-.466,.31,0],
          1,[-.169,.773,-.2,.5,-.241,-.424,.331,-1.106,-.161,.27,0]);break;
      case 'win':
        p=keys(u,0,idle,.32,guard,.674,[.39,-.133,-.17,-.012,-.21,.507,.117,-.483,1.361,.044,0],
          1,[.064,-.067,-.11,-.015,-.268,.439,.146,-.706,1.303,.067,0]);flare=curve(u,.248,.623);break;
    }
    const [yaw,lean,tilt,dip,wx,wy,wz,azi,elev,rotation,paired]=p;
    const rotAxis=v(forward,0,-side);
    if(rotAxis.lengthSq()<.01)rotAxis.set(1,0,0);else rotAxis.normalize();
    axis.scale.setScalar(1.064);
    axis.quaternion.setFromAxisAngle(rotAxis,TAU*roll);
    axis.position.set(0,(.759+tuck*(-.056+.19*abs(rotAxis.x)*sin(PI*roll))+leap)*1.064,0);
    frame.position.y=-.759;
    frame.rotation.y=TAU*spin;
    const y=.935+bob-dip,pelvicYaw=yaw*.465;
    pelvis.position.set(.038*gait*beat,y,.024+.051*slice);
    pelvis.rotation.set(lean*.126,pelvicYaw,tilt*.186,'YXZ');
    body.position.copy(pelvis.position);body.rotation.set(lean,yaw,tilt,'YXZ');
    head.rotation.set(-lean*.694-.096-.088*win+fall*.514,-yaw*.727,-tilt*.756,'YXZ');
    locks.rotation.set(.041*breath-.103*gait,.093*sin(3.6*t)+.096*slice,.028*sin(4.74*t));
    const swordTarget=v(),offhandTarget=v();
    for(const {s,thigh,shin,boot,cap,arm,bracer,fist} of limbs){
      const hip=v(.102*s,0,0).applyQuaternion(pelvis.quaternion).add(pelvis.position),
        walk=step+s*PI/2,stride=gait*sin(walk),lift=gait*max(0,(cos(walk)+.53)/1.53),
        foot=v(s*(.139+.096*slice+.089*(1-gait)-.033*fall)+side*.372*stride,.091+.277*lift+.271*tuck+.119*fall+(s>0?.12:.042)*leap,
          s*(.175+.128*slice)*(1-gait)+forward*.476*stride-.094*lift+.19*tuck-.598*fall);
      const poleLeg=v(.137*s,0,1).applyAxisAngle(v(0,1,0),pelvicYaw);
      solve(thigh,shin,hip,foot,poleLeg,.445,.439,poleLeg);
      boot.position.copy(foot);
      boot.rotation.set(.651*lift*(1-forward*.87*sin(walk))+.686*fall+.415*tuck,.185*s+yaw*.31+.327*side*gait,0,'YXZ');
      const shoulder=v(.227*s,.509,.009).applyQuaternion(body.quaternion).add(body.position);
      const goal=s<0?swordTarget.copy(shoulder).add(v(wx,wy,wz)):
        shoulder.clone().add(v(.117+.173*slice+.036*breath,-.496+.19*gait+.208*slice+.294*tuck,.117+gait*(-.384*beat+.071)-.395*slice+.273*tuck)).lerp(offhandTarget,paired);
      const poleArm=v(s*.639,-.64,-.756);
      const front=v(.015*s,.217,1).applyAxisAngle(v(0,1,0),yaw*.66);
      solve(arm,bracer,shoulder,goal,poleArm,.311,.29,front);
      cap.position.copy(shoulder);cap.quaternion.copy(body.quaternion).slerp(arm.quaternion,.279);
      fist.position.copy(goal);
      if(s<0){
        sword.position.copy(goal);
        sword.rotation.set(-elev,azi,rotation,'YXZ');
        fist.quaternion.copy(sword.quaternion);
        offhandTarget.set(0,0,-.165).applyQuaternion(sword.quaternion).add(goal);
      }else fist.quaternion.copy(bracer.quaternion).slerp(sword.quaternion,paired)
    }
    const flow=windowed(u,.018,.29,.62,.98)*(attack?1:0);
    mantle.position.set(.016,.552,-.106).applyQuaternion(body.quaternion).add(body.position);
    drape(t,yaw,gait,side*gait,flow,tuck,mantle.position.y,Math.sin(yaw)*slice);
    frost.emissive.setRGB(.013+.207*flare,.165+1.18*flare,.326+2.2*flare);
    steel.emissive.setRGB(.0014+.79*hurt,.002+.12*hurt,.003+.05*hurt);
    silk.emissive.setRGB(.028+.35*hurt,.001+.023*hurt,.003+.021*hurt);
    root.updateMatrixWorld(true);
  }
  pose();
  return {root,pose,tip,base};
}
