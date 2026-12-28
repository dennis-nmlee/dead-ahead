// A single skinned draw per person. Each vertex belongs to one rigid part,
// so a bent elbow cannot pull a stripe or a pocket off the coat. Bone spans
// are derived from planted contacts rather than from screen coordinates.
import {expression} from './portraits49.js?v=49'
import {compact} from './quality45.js?v=48'
import * as T from './three.js'
import {costumes,tailor,wardrobe} from './cast44.js?v=49'
import {proto} from './graphics.js?v=49'
import {ease} from './routes.js?v=36'
const V=T.Vector3,M=T.Matrix4,Q=T.Quaternion,E=T.Euler
const pi=Math.PI,{sin,cos}=Math,sides=[-1,1],up=new V(0,1,0)
const turn=(x,y,z=0)=>new Q().setFromEuler(new E(x,y,z,'YXZ'))
const cloth=wardrobe()
const templates=new Map(),rigs=new WeakMap()
function pattern(role,detail=true,chapter){
 const variant=(role==='commuter'&&[3,4].includes(chapter)||role==='guard'&&[4,8,11].includes(chapter)||role==='courier'&&chapter===8)?chapter:0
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
 // Keep the same gait speed, with an offset between the heel strike,
 // load transfer and the subsequent swing of the opposite shoulder.
 const support=walk*sin(beat),torsion=walk*cos(beat-.22)
 const answer=talk*(.58*sin(4.9*clock+.8*sin(2.4*clock))+.42*sin(2.35*clock))
 const witness=o.name==='witness',clerk=o.name==='commuter',guard=o.name==='guard'
 // Plant one leg while listening. The pelvis shifts, the shoulders
 // counterbalance, and a downward look carries a little of the chest.
 const still=(1-walk)*(1-brace),listen=still*(.5+.5*Math.tanh(2.4*sin(.92*clock+.33*seed)))
 const load=still*(witness?-.52:clerk?.42:guard?-.24:.29)*(.31+.69*listen)
 const balance=weight+load*(1-Math.min(1,Math.abs(weight)))
 const protect=witness?(1-talk)*Math.max(0,nod)*still:0
 const hips=new V(.007*sin(.97*clock)-.037*support+.063*balance,.909+.004*breath-duck-.017*Math.abs(balance)+walk*(-.019-.023*cos(beat*2-.23)),-.046*lean+.007*answer)
 const rot=turn(.035+lean+.063*walk+.011*breath+.12*protect+.02*answer,
  twist-.122*torsion+.066*load+.13*look*still+.024*answer,
  roll+.008*sin(clock*1.3)+.067*balance-.04*support+.012*answer)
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
 const head=new V(.008*balance-.005*support,.548-.016*protect+.003*breath+.003*talk,.023+.044*protect+.006*answer).applyQuaternion(rot).add(hips)
 // Quick fixations lead the head. A second slower rhythm creates
 // pauses in speech, with the brow and jaw settling on different beats.
 const shift=phase=>Math.tanh(8*sin(phase*1.53+.58*sin(.77*phase)))
 const glance=.052*shift(clock-.19)+.019*sin(.84*clock)
 const pause=.5+.5*Math.tanh(3*sin(3.81*clock+.45))
 const settle=still*(.033*shift(clock*.62-.7)+.021*sin(2.1*clock))
 const inflect=talk*(.5+.5*sin(clock*5.51+.9*sin(2.8*clock)))
 const syllable=talk*(.46+.54*pause)*Math.max(0,.47+.45*sin(19.8*clock+.9*sin(11.3*clock))+.19*sin(3.7*clock))
 const voice=.052*inflect-.029*talk+.022*syllable+.042*answer
 const face=rot.clone().multiply(turn(nod+.014*sin(clock*2.23)+voice-.047*walk+settle,
  look+glance+.082*torsion+.057*answer,-.025*sin(clock*.82)-.09*balance+.036*inflect+.024*support))
 const local=(x,y,z)=>new V(x,y,z).applyQuaternion(face).add(head)
 stamp('head',head,face)
 stamp('brows',local(0,.0048*inflect+.006*protect+.004*brace-.002*listen,0),face)
 const blink=(1-.084*talk-.024*sin(clock*3.83))*Math.max(.08,Math.min(1,Math.abs(sin(clock*.974+.24*sin(clock*1.43)+.72))*13))
 stamp('eyes',local(0,.141,0),face,blink)
 const gaze=.0022*shift(clock)+.0023*Math.tanh(4*look)+.00061*shift(clock*2.77)
 for(const d of sides)stamp('iris'+d,local(gaze,.141-blink*.0014*Math.tanh(nod*4),-.39*d*gaze),face,blink)
 stamp('lip',local(0,.0755-.0028*syllable,0),face,.2+.87*syllable)
 expression(P,src.weights,matrix.elements,syllable,blink,inflect+protect+.6*brace-.34*listen,gaze,.0018*Math.tanh(nod*4))
 stamp('jaw',local(0,-.0068*syllable,-.0016*syllable),face)
 for(const d of sides){
  const hip=new V(d*.098,-d*.013*support,d*-.024*torsion).applyQuaternion(rot).add(hips)
  const {lift,z,swing}=stride(distance,d)
  const ankle=new V((.119+.058*brace-.037*walk)*d,.085+lift*walk,(.046+.031*brace)*d*(1-walk)+z*walk)
  if(opts.feet?.[d])ankle.set(...opts.feet[d])
  const knee=bend(hip,ankle,new V(.16*d,0,1),.432,.43)
  span('thigh'+d,hip,knee,.428);span('shin'+d,knee,ankle,.428)
  stamp('shoe'+d,ankle,turn(.31*walk*sin(swing*2*pi),d*(.141-.072*walk)))
  const action=reach[d]?.[3]??(reach[d]?1:0)
  const shrug=action*Math.max(0,Math.min(1,(reach[d]?.[1]-1.32||0)*2.5))
  const shoulder=new V(.197*d,.419+.009*d*balance+.012*action+.023*shrug+.03*protect+.006*d*answer,
   .009+.034*action+.038*protect+.007*breath).applyQuaternion(rot).add(hips)
  const palm=new V((.068-.014*walk)*d,-.537+.009*sin(1.68*clock+d)+walk*(.039-.016*d*cos(beat)),
   .099+.021*sin(clock*1.7+d)-walk*z*.68-.017*d*support)
  if(talk&&!guard&&!witness){
   const beatHand=still*talk*(d===1?.72:.23)*(.51+.31*pause+.18*answer)
   palm.lerp(new V(-.053*d,-.276+.076*answer,.312+.036*inflect),beatHand)
  }
  if(guard){
   // The free hand rests near the belt. A jolt opens that arm for balance.
   const ready=d===1?new V(-.098,-.32+.029*listen+.093*answer,.218+.041*answer):new V(.029,-.49+.023*listen,.166)
   if(d===1)ready.lerp(new V(.24,-.18,.35),brace)
   palm.lerp(ready,1-walk)
  }else if(witness&&d<0){
   // Lower the free hand toward the cup between gestures.
   palm.lerp(new V(.185,-.36+.04*breath,.283),.77+.18*listen)
  }else if(clerk&&d<0)palm.lerp(new V(.123,-.276+.022*breath,.201),still*(.36+.6*listen))
  if(o.name==='umbrella'&&d>0)palm.set(-.074,-.066,.264)
  palm.applyQuaternion(rot).add(shoulder)
  if(reach[d])palm.lerp(new V(...reach[d]),reach[d][3]??1)
  if(palm.distanceTo(shoulder)>.557)palm.sub(shoulder).setLength(.557).add(shoulder)
  const pole=new V(.45*d,-.91,-.68).applyQuaternion(rot)
  if(opts.signal&&d<0)pole.lerp(new V(-.32,-1,.39),opts.signal)
  const elbow=bend(shoulder,palm,pole,.298,.264)
  span('arm'+d,shoulder,elbow,.292)
  const q=span('wrist'+d,elbow,palm,.262)
  if(opts.grip&&d===-1)opts.grip.copy(palm)
  if(o.name==='witness'&&d===1)stamp('cup',palm.clone().add(new V(-.048,.031,.05)),turn(pi,0))
  // Uncouple the wrist from the lower arm for holding the case,
  // resting a palm on the counter and using a pen.
  const target=opts.hands?.[d]
  if(o.name!=='umbrella'){
   // A hanging hand has the thumb facing forward, palm against the leg.
   // Set the roll around the forearm instead of letting it flip at -Y.
   const axis=palm.clone().sub(elbow).normalize()
   const inward=new V(-d,.11,0).applyQuaternion(rot)
   if(witness&&d<0)inward.lerp(new V(.43,.62,-.22),action)
   const across=new V().crossVectors(axis,inward).normalize()
   if(across.lengthSq()>.5)q.setFromRotationMatrix(matrix.makeBasis(across,axis,inward.crossVectors(across,axis)))
   q.multiply(turn(.036+.06*sin(beat)*walk,.09*d,.065*d))
  }
  if(target)q.slerp(turn(target[0],target[1],target[2]),target[3]??1)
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
  const chat=stage==='quay'?0:listen*ease((sin(.83*phase+seed)+.56)*1.4)
  const d=seed<0?-1:1,arm=role==='umbrella'?-1:d
  const guide=street?attention:stage==='quay'?ease((phase-3)/2)*(1-ease((phase-11)/2)):0
  const reach={[arm]:[arm*(.32+guide*.15),1.18+guide*.52+.093*sin(4*phase),.38,guide||chat*.82]}
  perform(o,t,{seed,twist:.14*sin(.7*phase),look:.34*sin(1.21*phase)+attention*.25*d,lean:.042*listen+attention*.19,
   nod:.095*sin(2.94*phase)*chat+.13*attention,talk:chat,reach})
 }
}
