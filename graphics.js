import * as T from './three.js'
import {model} from './models.js'
const V=T.Vector3,M=T.Matrix4,cache={},tiles={},cube=new T.BoxGeometry()
const mat=i=>{
 if(tiles[i])return tiles[i]
 const p={vertexColors:true,side:T.DoubleSide}
 if(i>=0){
   const map=new T.TextureLoader().load(''+(i<4?'build':'materials')+'.webp')
   map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
   map.repeat.set(.494,.494)
   map.offset.set(.003+.5*(i%2),.003+.5*(1-Math.floor(i%4/2)))
   p.map=map
 }
 return tiles[i]=(i===-2||i>=0&&i<4?new T.MeshBasicMaterial(p):new T.MeshPhongMaterial({...p,shininess:i===4?56:24,specular:i===4?0x75899d:0x292c32}))
}
// Bake each multi-part object once. Clones share geometry and materials.
function write(b,g,m,c,light=1){
 const {position:p,normal:n,uv:u}=g.attributes,nm=new T.Matrix3().getNormalMatrix(m),v=new V(),o=b.p.length/3
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(m);b.p.push(v.x,v.y,v.z)
  v.fromBufferAttribute(n,i).applyNormalMatrix(nm);b.n.push(v.x,v.y,v.z)
  b.c.push(c.r*light,c.g*light,c.b*light)
  b.u.push(u?u.getX(i):0,u?u.getY(i):0)
 }
 for(let i=0;i<(g.index?.count??p.count);i++)b.i.push(o+(g.index?g.index.array[i]:i))
}
function geometry(b){
 const g=new T.BufferGeometry()
 for(const [k,v] of Object.entries({position:b.p,normal:b.n,color:b.c,uv:b.u}))g.setAttribute(k,new T.Float32BufferAttribute(v,k==='uv'?2:3))
 g.setIndex(b.i);g.computeBoundingBox();return g
}
const batch=()=>({p:[],n:[],u:[],i:[],c:[]})
export function proto(name){
 if(cache[name])return cache[name]
 const obj=model(name),b=batch()
 obj.updateMatrixWorld(true);obj.traverse(o=>{if(o.isMesh)write(b,o.geometry,o.matrixWorld,o.material.color,o.material.isMeshBasicMaterial?2:1)})
 const g=geometry(b),a=g.boundingBox.getSize(new V()),mid=g.boundingBox.getCenter(new V())
 return cache[name]={g,mid,size:Math.max(a.x,a.y,a.z),a}
}
export function prop(name){return new T.Mesh(proto(name).g,mat(-1))}
function transform(x,y,z,w,h,d,yaw=0,roll=0){return new M().makeRotationFromEuler(new T.Euler(0,yaw,roll)).scale(new V(w,h,d)).setPosition(x,y,z)}
const signs=new Map()
export function sign(text,color='#e5ae59'){
 const key=text+color
 if(signs.has(key))return signs.get(key)
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=100
 const c=canvas.getContext('2d');c.fillStyle='#12202a';c.fillRect(0,0,512,100);c.fillStyle=color;c.fillRect(0,93,512,7);c.font='bold 54px sans-serif';c.textAlign='center';c.fillText(text,256,70,485)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const a=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 signs.set(key,a);return a
}
const face=new T.PlaneGeometry()
export class Block {
 constructor(){this.group=new T.Group();this.bins={};this.objs={}}
 bin(k){return this.bins[k]??=batch()}
 box(x,y,z,w,h,d,c,k=-1,yaw=0,roll=0){write(this.bin(k),cube,transform(x,y,z,w,h,d,yaw,roll),new T.Color(c))}
 plane(text,x,y,z,w,yaw=0,color){
  const m=new T.Mesh(face,sign(text,color));m.position.set(x,y,z);m.rotation.y=yaw;m.scale.set(w,w*.195,1);this.group.add(m)
 }
 strip(ax,ay,az,bx,by,bz,w,c,k=-1){
  const b=this.bin(k),o=b.p.length/3,v=new T.Color(c)
  b.p.push(ax-w/2,ay,az,ax+w/2,ay,az,bx+w/2,by,bz,bx-w/2,by,bz)
  b.u.push(0,0,1,0,1,1,0,1)
  for(let i=0;i<4;i++){b.n.push(0,1,0);b.c.push(v.r,v.g,v.b)}
  b.i.push(o,o+1,o+2,o,o+2,o+3)
 }
 add(n,x,y,z,yaw=0,s=1){
  ;(this.objs[n]??=[]).push(transform(x,y,z,s,s,s,yaw))
 }
 finish(){
  for(let [k,b] of Object.entries(this.bins)){
   const m=new T.Mesh(geometry(b),mat(+k));m.userData.local=true;this.group.add(m)
  }
  for(let [k,v] of Object.entries(this.objs)){
   const m=new T.InstancedMesh(proto(k).g,mat(-1),v.length)
   v.forEach((a,i)=>m.setMatrixAt(i,a));this.group.add(m)
  }
  return this.group
 }
}
export function release(group){group.traverse(o=>{if(o.userData.local)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});group.removeFromParent()}
