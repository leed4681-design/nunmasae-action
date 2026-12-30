import * as T from '../lib/three.module.min.js'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function joint(parent,x,y,z){
 const o=new T.Group();o.position.set(x||0,y||0,z||0);parent?.add(o);return o
}
export const metal=(m,r)=>new T.MeshStandardMaterial({metalness:m,roughness:r,side:T.DoubleSide,vertexColors:true})
export function seed(key=42){return ()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296)}
// Batch hard surface components in the local space of each moving joint.
export function forge(){
 const bins=new Map()
 function add(obj,mat,color,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(!bins.has(obj))bins.set(obj,new Map())
  const m=bins.get(obj)
  if(!m.has(mat))m.set(mat,{p:[],n:[],i:[],c:[],uv:[]})
  const bin=m.get(mat),offset=bin.p.length/3
  if(rx||ry||rz)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
  if(x||y||z)g.translate(x,y,z)
  const {position,normal,uv}=g.attributes,k=new T.Color(color)
  for(let i=0;i<position.count;i++){
   bin.p.push(position.getX(i),position.getY(i),position.getZ(i));bin.n.push(normal.getX(i),normal.getY(i),normal.getZ(i))
   bin.c.push(k.r,k.g,k.b);bin.uv.push(uv?.getX(i)||0,uv?.getY(i)||0)
  }
  if(g.index)for(const i of g.index.array)bin.i.push(i+offset)
  else for(let i=0;i<position.count;i++)bin.i.push(i+offset)
 }
 function finish(shadow=true){
  for(const [o,ms] of bins)for(const [m,b] of ms){
   const g=new T.BufferGeometry()
   for(const [attr,k] of [['position','p'],['normal','n'],['color','c'],['uv','uv']])g.setAttribute(attr,new T.Float32BufferAttribute(b[k],k==='uv'?2:3))
   g.setIndex(b.i);const mesh=new T.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=shadow&&!m.isMeshBasicMaterial;o.add(mesh)
  }
  bins.clear()
 }
 return {add,finish}
}
export function surface(w,h,fn){
 const g=new T.PlaneGeometry(1,1,w,h),p=g.attributes.position
 for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)p.setXYZ(x+y*(w+1),...fn(x/w,y/h,x,y))
 g.computeVertexNormals();return g
}
export function line(points,r,n=5,k=0){
 return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),k||points.length*2,r,n,false)
}
export function lathe(points,n=24){
 return new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),n)
}
