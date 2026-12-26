// A single skinned draw per person. Each vertex belongs to one rigid part,
// so a bent elbow cannot pull a stripe or a pocket off the coat. Bone spans
// are derived from planted contacts rather than from screen coordinates.
import {compact} from './quality45.js?v=45'
import * as T from './three.js'
import {costumes,tailor,wardrobe} from './cast44.js?v=45'
import {proto} from './graphics.js?v=45'
import {ease} from './routes.js?v=36'
const V=T.Vector3,M=T.Matrix4,Q=T.Quaternion,E=T.Euler
const pi=Math.PI,{sin,cos}=Math,sides=[-1,1],up=new V(0,1,0)
const turn=(x,y,z=0)=>new Q().setFromEuler(new E(x,y,z,'YXZ'))
const cloth=wardrobe()
const templates=new Map(),rigs=new WeakMap()
function pattern(role,detail=true,chapter){
 const variant=(role==='guard'&&[8,11].includes(chapter)||role==='courier'&&chapter===8)?chapter:0
 const key=role+Number(detail)+'-'+variant
 if(!templates.has(key)){
  // Templates contain only immutable CPU data. Keep a small garment rack,
  // allowing an old pattern to disappear once the last actor leaves.
  while(templates.size>=(compact()?5:10))templates.delete(templates.keys().next().value)
  templates.set(key,tailor(role,detail,variant))
 }
 return templates.get(key)
}
// Do not deform the prototype held by the renderer. Each copy carries
// its own dynamic position and normal buffers, with a fixed broad phase.
export function actor(role,detail=true,chapter){
 const src=pattern(role,detail,chapter),g=new T.BufferGeometry()
 // Dynamic arrays and GPU objects belong to the actor. Share only immutable
 // CPU storage to avoid cloning every index and clothing panel in a crowd.
 for(const [name,a] of Object.entries(src.g.attributes)){
  const stream=name==='position'||name==='normal'
  g.setAttribute(name,new T.BufferAttribute(stream?new Float32Array(a.array.length):a.array,a.itemSize,a.normalized))
 }
 g.setIndex(new T.BufferAttribute(src.g.index.array,1))
 g.boundingSphere=src.g.boundingSphere.clone()
 for(const name of ['position','normal'])g.attributes[name].setUsage(T.DynamicDrawUsage)
 const o=new T.Mesh(g,cloth);o.name=role;o.userData.local=true
 rigs.set(o,src)
 perform(o,0)
 return o
}
// Phase is tied to distance. During contact, ankle Z exactly cancels
// translation. Each swing ends at the next planted contact.
export function stride(distance,d){
 const step=.57
 const u=((distance/(step*2)+(d===1?.5:0))%1+1)%1
 const swing=Math.max(0,2*u-1)
 return {z:step*(.5-2*u+2*ease(swing)),lift:.112*sin(swing*pi),swing}
}
function bend(a,b,pole,l,r){
 const axis=b.clone().sub(a),d=Math.max(.001,axis.length())
 axis.normalize()
 const x=Math.min(l,Math.max(0,(l*l-r*r+d*d)/(2*d)))
 pole.addScaledVector(axis,-axis.dot(pole)).normalize()
 return a.clone().addScaledVector(axis,x).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-x*x)))
}
export function perform(o,t,opts={}){
 const src=rigs.get(o)
 if(!src)return
 const {p,n,spans}=src,attr=o.geometry.attributes,P=attr.position.array,N=attr.normal.array
 const {seed=0,walk=0,distance=0,look=0,nod=0,lean=0,roll=0,twist=0,duck=0,talk=0,reach={}}=opts
 const clock=t+seed,breath=sin(clock*2.53+.18*sin(clock*.74)),beat=distance*pi/.57
 const weight=(opts.weight??0)*(1-walk),brace=opts.brace??0
 const hips=new V(.013*sin(.97*clock)+.027*walk*cos(beat)+.049*weight,.898+.005*breath-duck+walk*(-.018-.024*cos(beat*2)),0)
 const rot=turn(.025+lean+.068*walk+.012*breath,twist+.12*walk*cos(beat),roll+.014*sin(clock*1.3)+.042*weight+.025*walk*sin(beat))
 const matrix=new M()
 function stamp(key,pivot,q,length=1){
  const [start,end]=spans[key],a=matrix.makeRotationFromQuaternion(q).elements
  for(let i=start;i<end;i+=3){
   const x=p[i],y=p[i+1]*length,z=p[i+2],u=n[i],v=n[i+1],w=n[i+2]
   P[i]=pivot.x+a[0]*x+a[4]*y+a[8]*z;P[i+1]=pivot.y+a[1]*x+a[5]*y+a[9]*z;P[i+2]=pivot.z+a[2]*x+a[6]*y+a[10]*z
   N[i]=a[0]*u+a[4]*v+a[8]*w;N[i+1]=a[1]*u+a[5]*v+a[9]*w;N[i+2]=a[2]*u+a[6]*v+a[10]*w
  }
 }
 function span(key,start,end,len){
  const axis=end.clone().sub(start),length=axis.length()
  const q=new Q().setFromUnitVectors(up,axis.normalize())
  stamp(key,start,q,length/len)
  return q
 }
 stamp('body',hips,rot)
 const head=new V(0,.578,0).applyQuaternion(rot).add(hips)
 // A glance settles first, followed by the chin. Breathing and speaking
 // have different rhythms so that a character can stay quiet and alert.
 const glance=.04*sin(clock*1.42)+.027*Math.tanh(5*sin(clock*1.9+.6))
 const voice=talk*(.027*sin(clock*6.2)+.018*sin(clock*8.33))
 const face=rot.clone().multiply(turn(nod+.018*sin(clock*3.3)+voice,look+glance,-.027*sin(clock*.82)-.06*weight))
 stamp('head',head,face)
 const blink=(.99-.085*talk-.024*sin(clock*3.83))*Math.min(1,Math.abs(sin(clock*.974+.24*sin(clock*1.43)+.72))*13)
 stamp('eyes',new V(0,.141,0).applyQuaternion(face).add(head),face,blink)
 stamp('lip',new V(0,.076,0).applyQuaternion(face).add(head),face,.18+talk*Math.abs(sin(14*clock))*(.68+.34*sin(4.73*clock)))
 for(const d of sides){
  const hip=new V(d*.105,0,0).applyQuaternion(rot).add(hips)
  const {lift,z,swing}=stride(distance,d)
  const ankle=new V((.122+.058*brace)*d,.085+lift*walk,(.046+.031*brace)*d*(1-walk)+z*walk)
  if(opts.feet?.[d])ankle.set(...opts.feet[d])
  const knee=bend(hip,ankle,new V(.16*d,0,1),.432,.43)
  span('thigh'+d,hip,knee,.428);span('shin'+d,knee,ankle,.428)
  stamp('shoe'+d,ankle,turn(.18*walk*sin(swing*2*pi),d*.1))
  const shoulder=new V(.211*d,.438,0).applyQuaternion(rot).add(hips)
  const palm=new V(.058*d,-.532+.018*sin(1.68*clock+d)+walk*.042,.113+.041*sin(clock*1.7+d)-walk*z*.79)
  if(o.name==='guard')palm.lerp(new V(-d*.14,-.352,.255),1-walk)
  if(o.name==='umbrella'&&d>0)palm.set(-.074,-.066,.264)
  palm.applyQuaternion(rot).add(shoulder)
  if(reach[d])palm.lerp(new V(...reach[d]),reach[d][3]??1)
  if(palm.distanceTo(shoulder)>.557)palm.sub(shoulder).setLength(.557).add(shoulder)
  const pole=new V(.52*d,-.9,-.62)
  if(opts.signal&&d<0)pole.lerp(new V(-.32,-1,.39),opts.signal)
  const elbow=bend(shoulder,palm,pole,.298,.264)
  span('arm'+d,shoulder,elbow,.292)
  const q=span('wrist'+d,elbow,palm,.262)
  if(opts.grip&&d===-1)opts.grip.copy(palm)
  if(o.name==='witness'&&d===1)stamp('cup',palm.clone().add(new V(-.048,.031,.05)),turn(pi,0))
  // Uncouple the wrist from the lower arm for holding the case,
  // resting a palm on the counter and using a pen.
  const target=opts.hands?.[d]
  if(target)q.slerp(turn(target[0],target[1],target[2]),target[3]??1)
  else if(o.name!=='witness'&&o.name!=='umbrella')q.multiply(turn(-.075+.06*sin(beat)*walk,.10*d,.08*d))
  stamp('hand'+d,palm,q)
 }
 attr.position.needsUpdate=true;attr.normal.needsUpdate=true
}
// Background groups retain the cheap district geometry at long range.
// Only visible close-ups are promoted to individually animated bodies.
// No stock still substitutes for the people in the camera's foreground.
const casts=new WeakMap(),names=new WeakMap()
const pos=new V(),frustum=new T.Frustum(),bounds=new T.Sphere(pos,1.6),view=new M()
function cast(root){
 // Scene cleanup may retire a prototype and replace it in a later chapter.
 // This lookup must neither pin the old buffers nor miss the replacement.
 for(const role of costumes)if(role!=='witness')names.set(proto(role).g,role)
 const rows=[],sources=[]
 root.traverse(o=>{if(o.isInstancedMesh&&names.has(o.geometry))sources.push(o)})
 for(const src of sources){
  const role=names.get(src.geometry),matrix=new M()
  for(let i=0;i<src.count;i++){
   src.getMatrixAt(i,matrix)
   const o=new T.Mesh(src.geometry,src.material)
   matrix.decompose(o.position,o.quaternion,o.scale)
   src.parent.add(o)
   const seed=4.58*sin(41*o.position.x+23*o.position.z)
   rows.push({o,seed,role})
  }
  src.removeFromParent();src.dispose()
 }
 casts.set(root,rows)
 return rows
}
export function ensemble(root,camera,t,stage){
 const rows=casts.get(root)||cast(root)
 if(!rows.length)return
 frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(const {o,role,seed} of rows){
  o.getWorldPosition(pos);pos.y+=.91
  const distance=pos.distanceToSquared(camera.position),small=compact()
  if(distance>(small?16*16:22*22)||!frustum.intersectsSphere(bounds))continue
  // On a phone these silhouettes occupy only a few dozen pixels.
  // Keep live geometry, but share the pose over adjacent image frames.
  const rate=distance>100?(small?10:16):small&&distance>36?16:0
  if(rate){
   const sample=Math.floor((t+seed)*rate)
   if(o.userData.lastPose===sample)continue
   o.userData.lastPose=sample
  }else o.userData.lastPose=null
  if(!rigs.has(o)){
   const a=actor(role,false)
   rigs.set(o,rigs.get(a))
   o.geometry=a.geometry;o.material=a.material;o.name=role;o.userData.local=true
  }
  const phase=t+seed,listen=.5+.5*sin(phase*1.5),street=stage===0
  const attention=street?ease((t-19.8-.2*seed)/.85)*(1-ease((t-25.5)/2)):0
  const chat=stage==='quay'?0:listen
  const d=seed<0?-1:1,arm=role==='umbrella'?-1:d
  const guide=street?attention:stage==='quay'?ease((phase-3)/2)*(1-ease((phase-11)/2)):0
  const reach={[arm]:[arm*(.32+guide*.15),1.18+guide*.52+.093*sin(4*phase),.38,guide||chat*.82]}
  perform(o,t,{seed,twist:.14*sin(.7*phase),look:.34*sin(1.21*phase)+attention*.25*d,lean:.042*listen+attention*.19,
   nod:.095*sin(2.94*phase)*chat+.13*attention,talk:chat,reach})
 }
}
