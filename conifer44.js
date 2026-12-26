// Miren firs. One pair of shared meshes for the entire pass. A bough
// follows the slope of its woody spine, with folded, drooping sprays on
// the sides. The drive and the rear mirror select detail independently.
import * as T from './three.js'
import {rand} from './routes.js?v=36'

function needles(){
 if(typeof document==='undefined')return null
 const pad=document.createElement('canvas')
 pad.width=pad.height=256
 const c=pad.getContext('2d')
 // A single fir bough, looking down on the stem from above. The small
 // ivory patch in the margin is used for the vertex-coloured trunk.
 c.fillStyle='#ffffff';c.fillRect(0,0,14,14)
 function line(x,y,u,v,width,ink){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width
  c.strokeStyle=ink;c.stroke()
 }
 c.lineCap='round'
 line(17,128,249,128,4,'#554735')
 for(let i=0;i<21;i++)for(const s of [-1,1]){
  const seed=i+40*s,t=i/21,x=18+t*220
  const dx=(.53+rand(seed,1)*.35)*Math.min(235-x,61*(1-t*.6)),dy=s*(.43+rand(seed,5)*.59)*(1-.88*t*t)*104
  line(x,128,x+dx,128+dy,2.8,'#354237')
  for(let j=0;j<13;j++){
   const k=j/13,u=x+k*dx,v=128+k*dy
   const side=j%2===0?1:-1
   const reach=(12+rand(seed,j+33)*13)*(1-.56*k)*(1-.6*t)
   const light=Math.floor(20+rand(seed,j+139)*33+21*k+10*t)
   line(u,v,u+(.62+.78*side)*reach, v+s*(.71-.46*side)*reach,2.3+rand(seed,j+50)*2.9,'hsl(90,17%,'+light+'%)')
  }
 }
 const tex=new T.CanvasTexture(pad)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
let details
function fir(near){
 const P=[],U=[],C=[],I=[],tau=Math.PI*2
 const tone=new T.Color()
 function vertex(x,y,z,u,v,light){
  P.push(x,y,z);U.push(u,v);C.push(tone.r*light,tone.g*light,tone.b*light)
 }
 const edges=near?8:5
 for(let i=0;i<=edges;i++){
  const a=tau*i/edges,dx=Math.cos(a),dz=Math.sin(a)
  tone.setHex(i%2?0x644d3d:0x564636)
  vertex(.16*dx,-.26,.16*dz,.024,.977,.84)
  vertex(.036*dx,7.97,.036*dz,.024,.977,.72)
  const k=2*i
  if(i)I.push(k-2,k-1,k,k-1,k+1,k)
 }
 const count=near?83:39
 for(let i=0;i<count;i++){
  const t=i/count,a=i*2.39996+rand(381,i)*.51,dx=Math.cos(a),dz=Math.sin(a)
  const reach=.239+2.197*(1-t)**.765*(.53+rand(38,i)*.57)
  const y=1.947+t*5.918+rand(692,i)*.394*(1-t)
  const fall=(.21-.55*t+.27*rand(773,i))*reach
  const tint=(.39+.47*t+.34*rand(39,i))*(1-.31*dx+.09*dz)
  tone.setHex(0x9bb9b1).multiplyScalar(tint)
  const k=P.length/3
  function leaf(h,s,drop,c,uv=s){
   const d=reach*h,w=reach*s
   vertex(dx*d-dz*w,y-fall*h-drop*reach,dz*d+dx*w,.066+h*.918,.5+uv*.81,c)
  }
  // Two overlapping fans meet at the raised spine. The lower tier
  // droops under its own weight. New growth at the top curves skyward.
  leaf(0,0,0,.14)
  leaf(.47,-.57,.365,.65)
  leaf(.54,0,.014,1.14)
  leaf(.51,.57,.333,.86)
  leaf(1,0,-.028,1.54)
  I.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3)
  if(near){
   leaf(.34,0,-.153,.83,.51)
   leaf(.88,0,-.16,1.15,.33)
   leaf(.56,0,.35,.71,-.48)
   I.push(k,k+5,k+7,k+5,k+6,k+7,k+7,k+6,k+4)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(I)
 return g
}
export function woodland(b){
 const poses=b.objs.pine
 if(!poses?.length)return
 delete b.objs.pine
 if(!details)details={
  high:fir(true),low:fir(false),
  material:new T.MeshBasicMaterial({map:needles(),alphaTest:.442,alphaToCoverage:true,side:T.DoubleSide,vertexColors:true})
 }
 const lod=new T.LOD(),p=new T.Vector3(),m=new T.Matrix4(),ink=new T.Color()
 for(const pose of poses)lod.position.add(p.setFromMatrixPosition(pose))
 lod.position.multiplyScalar(1/poses.length)
 // Software rendering does not run the automatic LOD callback or sample
 // cutout alpha. Use the faceted lower triangle silhouette in that case.
 for(const high of [true,false]){
  const batch=new T.InstancedMesh(high?details.high:details.low,details.material,poses.length)
  poses.forEach((pose,i)=>{
   const d=rand(Math.floor(pose.elements[12]*52),i)
   m.copy(pose).scale(p.set(.86+d*.25,1,.82+d*.29))
   m.setPosition(p.setFromMatrixPosition(pose).sub(lod.position))
   batch.setMatrixAt(i,m)
   batch.setColorAt(i,ink.setRGB(.74+d*.36,.77+d*.15,.76+d*.25))
  })
  batch.visible=!high
  lod.addLevel(batch,high?0:83,.145)
 }
 b.group.add(lod)
}
