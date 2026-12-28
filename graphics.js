import {streaming,bindSurface,stopStream} from './stream45.js?v=48'
import {compact} from './quality45.js?v=48'
import * as T from './three.js'
import {footprint,texture,finishShader,forgetSheets} from './surfaces.js?v=49'
import {model} from './models.js?v=49'
import {clearFinish} from './patina49.js?v=49'
const V=T.Vector3,M=T.Matrix4,cache={},tiles={},cube=new T.BoxGeometry()
const mat=i=>{
 if(tiles[i])return tiles[i]
 const p={vertexColors:true,side:T.DoubleSide}
 if(i>=0)p.map=texture(T,i,streaming())
 const install=tile=>{
  bindSurface(i,tile,()=>texture(T,i))
  return tiles[i]=tile
 }
 if(i===-2||i>=0&&i<4||i===28)return install(new T.MeshBasicMaterial(p))
 const tile=new T.MeshPhongMaterial({...p,shininess:i===19||i===17?6:i===13?62:i===14?76:i===12?5:i===4?56:i===5?46:32,specular:i===12?0x040404:i===4?0x75899d:i===5?0x56585b:0x2a2f35})
 if(i>=13&&!compact()){
  // Reuse the mipmapped colour texture for grazing-light relief.
  tile.bumpMap=p.map
  tile.bumpScale=([.002,.0006,.0007,.0004,.003,.003,.019,.002,.004,.0003,.0014,.001,.00018,.00045,.0005,.001][i-13])
 }
 tile.onBeforeCompile=shader=>finishShader(shader,i)
 tile.customProgramCacheKey=()=>[compact(),i===-1,streaming()].join('-finish49-')
 return install(tile)
}
// Bake each multi-part object once. Share one draw per material, preserving
// the finish of individual lamps, glazed windows, steel parts and cloth.
function write(b,g,m,c,light=1,part=null,face=null){
 const {position:p,normal:n,uv:u}=g.attributes,nm=new T.Matrix3().getNormalMatrix(m),v=new V(),o=b.p.length/3
 const box=g.type==='BoxGeometry',glaze=part&&part.roughness<.3
 const shine=part?glaze?1.4:part.metalness>.4?1:.15:b.shine
 const {k}=b
 for(let i=0;i<p.count;i++){
  const U=u?u.getX(i):0,V0=u?u.getY(i):0
  v.fromBufferAttribute(p,i).applyMatrix4(m);b.p.push(v.x,v.y,v.z)
  const depth=v.z,height=v.y,across=v.x
  v.fromBufferAttribute(n,i).applyNormalMatrix(nm);b.n.push(v.x,v.y,v.z)
  // Faint contact darkening under cornices and along lower wall edges.
  const ao=light*(light!==1||k===-2?1:box&&Math.abs(v.y)<.2?.78+.22*V0:v.y<-.2?.74:1)
  b.c.push(c.r*ao,c.g*ao,c.b*ao)
  b.f.push(box?U*2-1:0,box?V0*2-1:0,shine,light>1?1:0)
  if(face&&k>=0){
   const [W,H,D,X,Y,Z]=face,nx=n.getX(i),ny=n.getY(i)
   const [tx,ty]=footprint[k],w=nx?D:W,h=ny?D:H
   if(k<4||k===28){
    // Always show a complete window group, even on partial floors. On
    // small art prints keep the whole image, while tower walls repeat.
    b.u.push(U*Math.max(1,Math.round(w/tx)),V0*Math.max(1,Math.round(h/ty)))
   }else if(!face[6]){
    // Axis-aligned tiles match exactly across stream boundaries.
    b.u.push((nx?depth:across)/tx,(ny?-depth:height)/ty)
   }else b.u.push(((U-.5)*w+(nx?Z:X))/tx,((V0-.5)*h+(ny?-Z:Y))/ty)
  }else if(k===-1&&box){
   // Local to the mesh, not the camera. Changing the world transform of
   // a wheelhouse cannot make the streaks slide over the paint.
   const e=m.elements,len=j=>Math.hypot(e[j],e[j+1],e[j+2])
   b.u.push(((U-.5)*len(n.getX(i)?8:0)+e[12]+e[14])*1.66,
            ((V0-.5)*len(n.getY(i)?8:4)+e[13])*1.66)
  }else b.u.push(U,V0)
 }
 for(let i=0;i<(g.index?.count??p.count);i++)b.i.push(o+(g.index?g.index.array[i]:i))
}
function geometry(b){
 const g=new T.BufferGeometry()
 for(const [k,v] of Object.entries({position:b.p,normal:b.n,color:b.c,uv:b.u,finish:b.f}))g.setAttribute(k,new T.Float32BufferAttribute(v,k==='uv'?2:k==='finish'?4:3))
 // Quantise static, normalised channels only. Preserve world positions,
 // HDR tints, texture frequency and all ray and animation geometry.
 if(streaming()){
  g.setAttribute('normal',new T.Int8BufferAttribute(Int8Array.from(b.n,x=>Math.round(Math.max(-1,Math.min(1,x))*127)),3,true))
  g.setAttribute('finish',new T.Int8BufferAttribute(Int8Array.from(b.f,(x,i)=>Math.round(127*x*(i%4===2?.7:1))),4,true))
  if(b.c.every(x=>x>=0&&x<=1))g.setAttribute('color',new T.Uint8BufferAttribute(Uint8Array.from(b.c,x=>Math.round(x*255)),3,true))
 }
 g.setIndex(b.i);g.computeBoundingBox();return g
}
const batch=(k=-1)=>({p:[],n:[],u:[],i:[],c:[],f:[],k,shine:k>=13?[.28,.9,.12,.23,.05,.08,.025,.45,.73,.79,.38,.04,.96,.31,.20,.84][k-13]:k===12?0:k===9?.03:k>=7?.77:k===5?.42:.24})
export function proto(name){
 if(cache[name])return cache[name]
 const obj=model(name),b=batch()
 obj.updateMatrixWorld(true);obj.traverse(o=>{if(o.isMesh)write(b,o.geometry,o.matrixWorld,o.material.color,o.material.isMeshBasicMaterial?1.55:1,o.material)})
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
 bin(k){return this.bins[k]??=batch(k)}
 box(x,y,z,w,h,d,c,k=-1,yaw=0,roll=0){write(this.bin(k),cube,transform(x,y,z,w,h,d,yaw,roll),new T.Color(c),1,null,[w,h,d,x,y,z,yaw||roll])}
 // Bake turned parts and rounded housings into the existing material batch.
 form(g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,k=-1){
  const matrix=new M().makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(new V(w,h,d)).setPosition(x,y,z)
  write(this.bin(k),g,matrix,new T.Color(c))
 }
 plane(text,x,y,z,w,yaw=0,color){
  const m=new T.Mesh(face,sign(text,color));m.position.set(x,y,z);m.rotation.y=yaw;m.scale.set(w,w*.195,1);this.group.add(m)
 }
 strip(ax,ay,az,bx,by,bz,w,c,k=-1){
  // Broad unmarked ribbons are the woven runners in station interiors.
  // Paint and traffic lines stay solid on their thin strips.
  if(k===-1&&w>1.2)k=12
  const b=this.bin(k),o=b.p.length/3,v=new T.Color(c)
  b.p.push(ax-w/2,ay,az,ax+w/2,ay,az,bx+w/2,by,bz,bx-w/2,by,bz)
  const [tx,ty]=footprint[k]||[1,1]
  const dz=az-bz,dy=by-ay,inv=1/(Math.hypot(dz,dy)||1)
  for(let i=0;i<4;i++){
   const u=i===1||i===2?1:-1,edge=k===4&&u<0?.88:1
   b.u.push((i<2?ax:bx)/tx+u*w/(2*tx),-(i<2?az:bz)/ty)
   b.n.push(0,dz*inv,dy*inv);b.c.push(v.r*edge,v.g*edge,v.b*edge)
   b.f.push(u,0,b.shine,0)
  }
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

// Scope the reusable prop and type caches to a single mission. Re-entering
// another location must not retain the last city's names or its GPU buffers.
export function clearKit(){
 for(const item of Object.values(cache))item.g.dispose()
 for(const key in cache)delete cache[key]
 for(const [k,m] of Object.entries(tiles)){
  m.map?.dispose();m.dispose();delete tiles[k]
 }
 for(const material of signs.values()){material.map?.dispose();material.dispose()}
 signs.clear();forgetSheets();stopStream();clearFinish()
}
