// Dispatch survey fleet. All positions and dimensions are metres in the
// level. The camera only enters the calculation when launching a pulse.
import * as T from './three.js'
import {Block} from './graphics.js?v=35'
import {at,height,speeds,clamp,ease} from './routes.js?v=35'
import {sway} from './chase.js?v=35'

const noPick=()=>{}
const V=T.Vector3, rigs=new WeakMap(), sides=[-1,1], tau=Math.PI*2
const carbon=0x101b29,rubber=0x081020,steel=0x466077,edge=0xc2d4dd,white=0xfffbec
const lamp=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
const amber=lamp(0xff6807),blue=lamp(0x06c6ff),idle=lamp(0x506779),hot=lamp(0xffdf69),cold=lamp(0xa2ffff)

// Turning a stack of profiles on the longitudinal axis creates the intake
// bevels, recessed shrouds and the glass of the rear-facing transponder.
function shell(b,x,y,stations,n=12,stretch=1,k=-1){
 const batch=b.bin(k)
 for(let i=1;i<stations.length;i++){
  const [z0,r0]=stations[i-1],[z1,r1,shade]=stations[i]
  const color=new T.Color(shade),dz=z1-z0,dr=r1-r0
  for(let j=0;j<n;j++){
   const a=tau*(j+.5)/n,h=tau/n,m=a+h*.5
   const normal=new T.Vector3(dz*Math.cos(m),dz*Math.sin(m)/stretch,-dr*Math.cos(h*.5)).normalize()
   const base=batch.p.length/3
   for(const [z,r,d] of [[z0,r0,a],[z0,r0,a+h],[z1,r1,a+h],[z1,r1,a]]){
    batch.p.push(x+r*Math.cos(d),y+r*Math.sin(d)*stretch,z)
    batch.n.push(normal.x,normal.y,normal.z)
    batch.c.push(color.r,color.g,color.b);batch.u.push(0,0);batch.f?.push(0,0,.87,0)
   }
   if(r0)batch.i.push(base,base+1,base+2)
   if(r1)batch.i.push(base,base+2,base+3)
  }
 }
}
function makeFan(r,s){
 const b=new Block()
 for(let j=0;j<5;j++){
  const a=tau*j/5
  b.box(Math.cos(a)*.57*r,Math.sin(a)*.57*r,.01,.76*r,.19*r,.036,steel,-1,0,a-.21*s)
  b.box(Math.cos(a)*.875*r,Math.sin(a)*.875*r,.028,.115*r,.17*r,.032,edge,-1,0,a)
 }
 shell(b,0,0,[[0,.258*r],[.067,.177*r,edge],[.068,0,carbon]],8)
 return b.finish()
}
function luminous(b){
 const mesh=b.finish().children[0]
 mesh.geometry.deleteAttribute('color')
 return mesh
}

function build(kind,cpu){
 const object=new T.Group(), body=new Block(), paint=new Block(), glass=new Block()
 const fans=[],n=cpu?10:16
 const stripe=(b,x,y,z,w,h,d,a=0)=>b.box(x,y,z,w,h,d,white,-1,0,a)
 function duct(x,y,r){
  const s=Math.sign(x)||1
  shell(body,x,y,[[-.29,.72*r],[-.12,r,steel],[.04,r,carbon],[.14,.936*r,rubber],[.142,.7*r,edge],[.068,.68*r,steel],[-.04,.67*r,carbon],[-.04,0,rubber]],n)
  shell(paint,x,y,[[.017,1.005*r],[.112,r,white],[.15,.899*r,white],[.15,.737*r,white]],n)
  const fan=makeFan(r*.668,s)
  fan.position.set(x,y,.066)
  object.add(fan)
  fans.push({fan,s})
 }
 function foil(s,x,y,w,h,a){
  body.box(x*s,y,-.223,w,h,.299,carbon,-1,-.075*s,a*s)
  stripe(paint,x*s,y,-.081,w*.96,h*.77,.102,a*s)
  stripe(body,x*s,y,-.026,w*.48,h*.16,.012,a*s)
 }
 // White ceramic top, broad dark weather seal and radio face.
 shell(body,0,0,[[-.63,0],[-.48,.27,steel],[-.17,.536,white],[.055,.556,carbon],[.168,.51,edge],[.22,.44,carbon],[.22,0,rubber]],10,.906)
 shell(paint,0,0,[[-.127,.549],[.07,.563,white],[.186,.505,white],[.234,.422,white],[.241,.355,white]],10,.91)
 for(const s of sides){
  if(kind===1){
   // Four short booms around the centre pod.
   for(const d of sides){
    foil(s,.463,d*.279,.60,.148,d*.581)
    duct(.687*s,.432*d,.258)
   }
  }else if(kind===2){
   // High lift duct and a forked undercarriage.
   foil(s,.452,-.398,.59,.159,-.703)
   duct(s*.65,-.49,.24)
   foil(s,.339,.338,.52,.124,-.856)
  }else if(kind===3){
   // Swept wing with end fences.
   foil(s,.644,.188,.80,.214,.325)
   foil(s,.709,-.145,.638,.142,-.277)
   body.box(s*.967,.036,-.029,.086,.658,.32,steel,-1,-s*.146,.08*s)
   stripe(paint,s*.965,.05,.153,.067,.553,.052,.08*s)
   duct(.605*s,-.005,.23)
  }else if(kind===4){
   // Twin vertically mounted stabilisers.
   for(const d of sides)foil(s,.526,.395*d,.595,.14,.478*d)
   foil(s,.737,0,1.122,.181,Math.PI/2)
   duct(s*.703,.009,.272)
  }else{
   foil(s,.448,.116,.548,.224,.227)
   foil(s,.386,-.304,.457,.146,-.412)
   duct(s*.731,.134,.334)
  }
  // Mechanical louvers beside the aerial, one white recognition bar.
  for(let j=0;j<3;j++)body.box(s*.436,.068-.065*j,.231,.104,.034,.042,carbon)
  stripe(body,s*.293,.272,.231,.181,.066,.042,-s*.654)
  body.box(s*.223,-.289,.224,.147,.069,.091,steel,-1,0,.573*s)
  stripe(glass,s*.221,-.29,.277,.091,.033,.028,.573*s)
 }
 if(kind===2)duct(0,.571,.319)
 if(kind===5){
  // An envelope embossed on a blue courier case, visible without colour.
  body.box(0,0,.265,1.017,.731,.189,carbon)
  stripe(paint,0,0,.374,.959,.66,.064)
  for(const s of sides)stripe(body,s*.204,.057,.43,.525,.082,.041,s*.565)
 }else{
  shell(body,0,0,[[.191,.396],[.296,.371,carbon],[.31,.333,edge],[.32,.282,rubber],[.33,0,carbon]],n)
  shell(paint,0,0,[[.329,.302],[.365,.26,white],[.368,.112,white]],n)
  shell(body,0,0,[[.366,.206],[.392,.19,0x43251b],[.397,.17,steel]],n)
  shell(glass,0,0,[[.393,.169],[.433,.112,white],[.435,0,white]],n)
  shell(body,0,0,[[.435,.088],[.449,0,white]],n)
  stripe(body,-.075,.094,.437,.084,.03,.012,.382)
  for(let j=0;j<6;j++){
   const a=tau*(j+.5)/6
   body.box(.329*Math.cos(a),.329*Math.sin(a),.321,.042,.028,.028,rubber,-1,0,a)
  }
 }
 const coat=luminous(paint),light=luminous(glass)
 object.add(body.finish(),coat,light)
 object.name=kind===5?'Linked courier':'Survey drone'
 return {object,kind,fans,coat,light}
}

function rig(world){
 let system=rigs.get(world.scene)
 if(system)return system
 const root=new T.Group(),light=new T.PointLight(0x55eaff,0,4.5)
 root.userData.flight=true
 root.add(light)
 world.scene.add(root)
 system={root,light,planes:[],shots:[],cpu:!!world.r?.software}
 rigs.set(world.scene,system)
 return system
}

// The four approach lanes are fixed relative to the course, never the
// viewfinder. A fifth, central express lane belongs to blue couriers.
function pose(o,s,t,reduce,exit=0){
 const {p,object,kind}=o, m=s.m,fpv=m===2||m===6||m===9
 const scale=fpv?1:1.5, speed=speeds[m], side=Math.sign(p.x), high=Math.sign(p.y)
 const u=clamp((t-p.birth)/(p.end-p.birth)),seed=p.mail?5:p.serial
 const h=seed*2.41+u*4.1+kind*.61,k=reduce?.24:1
 const phase=ease(exit/.58), approach=reduce?0:(fpv?1.24:.78)*(1-u)**5
 const lead=(p.mail?5.49-.42*u:6.39-1.88*u+approach+.205*k*Math.sin(h))*scale
 const d=lead+exit*exit*36, moment=t+d/speed
 const mid=at(s,moment),axis=mid[0],left=at(s,moment-.064),right=at(s,moment+.064)
 if(!fpv){
  // On open roads the escort cuts the corner between navigation fixes.
  // Rejoin the centreline as it accelerates away towards the next bend.
  const a=at(s,t)[0], b=at(s,t+1.25)[0]
  mid[0]+=(a+(b-a)*d/(speed*1.25)-mid[0])*.73*(1-phase)
  if(m===7)mid[0]+=.51*sway(s)*(1-phase)
 }
 const lower=fpv?.812:.688
 const dx=p.mail?.023*Math.sin(h):side*((fpv?.939:.827)+k*.159*Math.sin(h))
 const dy=p.mail?.037*Math.cos(h):high*(lower+k*.116*Math.cos(h))
 const x=mid[0]+scale*(dx*(1-.71*phase)+side*.256*Math.sin(Math.PI*phase))
 const y=mid[1]+height[m]+(fpv?0:.148)+scale*(dy*(1-.74*phase)+.448*phase)
 // The mill's flooded channel is above sea level. Allow for propeller tips.
 object.position.set(x,Math.max(m===6?2.091:m===7?mid[1]+.585:.585,y),mid[2])
 const vx=right[0]-left[0],vy=right[1]-left[1],vz=.128*speed
 const yaw=-Math.atan2(vx,vz),pitch=Math.atan2(vy,Math.hypot(vx,vz))
 const curve=(left[0]+right[0]-2*axis)/(.064**2*speed)
 const bank=-clamp(curve*.297,-.435,.435)+.171*Math.sin(h+.76)
 object.rotation.set(pitch+.077*k*Math.cos(h),yaw-.096*side*k*Math.sin(h),
   k*(bank-side*.68*Math.sin(phase*Math.PI)),'YXZ')
 for(const {fan,s:dir} of o.fans)fan.rotation.z=(t*(reduce?2.61:24)+phase*7)*dir
 object.scale.setScalar((p.mail?.414:.512)*scale)
 const linked=p.mail||o.linked
 o.coat.material=linked?blue:o.exit!=null?idle:amber
 o.light.material=linked?cold:o.exit!=null?idle:hot
 object.updateMatrixWorld(true)
}

export function flight(world,s,swarm=[],dt=.016){
 const r=rig(world),reduce=world.opt?.reduce,targets=[]
 if(s.t<r.t){
  for(const o of r.planes)o.object.visible=false
  for(const f of r.shots)f.root.visible=false
 }
 r.t=s.t
 for(const o of r.planes)o.active=false
 for(const p of swarm){
  let o=r.planes.find(o=>o.object.visible&&o.p.serial===p.serial&&!o.linked)
  if(!o)o=r.planes.find(o=>!o.object.visible&&o.kind===p.kind)
  if(!o){
   o=build(p.kind,r.cpu);r.root.add(o.object);r.planes.push(o)
  }
  if(o.exit!=null)o.object.traverse(m=>{if(m.isMesh)delete m.raycast})
  o.p=p;o.active=true;o.exit=null;o.linked=false
  o.object.visible=true
  o.object.userData.serial=p.serial
  pose(o,s,s.t,reduce)
  if(s.m===9&&!p.mail&&p!==swarm.find(v=>!v.mail)){
    o.coat.material=idle;o.light.material=idle
  }
  targets.push({...p,object:o.object,focus:o.object.position.clone(),radius:o.object.scale.x})
 }
 for(const o of r.planes)if(!o.active&&o.object.visible){
  if(o.exit==null){
   o.exit=Math.min(s.t,o.p.end)
   o.object.traverse(m=>{if(m.isMesh)m.raycast=noPick})
  }
  const age=s.t-o.exit
  if(age>=1.02){o.object.visible=false;continue}
  pose(o,s,s.t,reduce,age)
 }
 r.light.intensity=0
 for(const f of r.shots)if(f.root.visible)advance(r,f,dt,reduce)
 return targets
}

// The flash and radial discharge are attached to the actual triangle hit.
// They are siblings of the craft, and contribute no selectable geometry.
const rod=new T.CylinderGeometry(.28,1,1,6)
const bead=new T.IcosahedronGeometry(1,1)
const ivory=lamp(0xffffec),cyan=lamp(0x66ffff),up=new V(0,1,0)
function effect(r){
 const root=new T.Group(),contact=new T.Group()
 r.root.add(root);root.add(contact)
 function part(g,m,parent){
  const mesh=new T.Mesh(g,m)
  mesh.raycast=noPick
  parent.add(mesh)
  return mesh
 }
 const core=part(bead,ivory,contact)
 const lines=Array.from({length:r.cpu?6:9},(_,i)=>part(rod,i%2?cyan:ivory,contact))
 return {root,contact,core,lines,beam:part(rod,cyan,root)}
}

function advance(r,f,dt,reduce){
 if(!f.fresh)f.age+=dt
 if(dt>0)f.fresh=false
 const t=f.age, life=reduce?.13:f.hit?.31:.105
 if(t>=life){f.root.visible=false;return}
 const end=f.o?f.o.object.localToWorld(f.anchor.clone()):f.anchor
 f.beam.visible=t<.086
 if(f.beam.visible){
  // Only the emitter moves with the player. An unlinked shot travels
  // towards the world coordinate sampled on the original trigger pull.
  const start=f.c.localToWorld(new V(.12,-.46,-.28))
  start.lerp(end,(t/.086)**1.45)
  const delta=new V().subVectors(end,start)
  f.beam.position.copy(start).addScaledVector(delta,.5)
  f.beam.scale.set(.018,delta.length(),.018)
  f.beam.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 if(!f.hit)return
 f.contact.position.copy(end)
 f.contact.quaternion.copy(f.o.object.quaternion)
 f.contact.scale.setScalar(f.o.object.scale.x*(reduce?.48:1))
 const k=1-t/life,burst=Math.sqrt(1-k)
 f.core.scale.setScalar(.255*k*k)
 for(let j=0;j<f.lines.length;j++){
  const a=j*2.39996+t*.87,radius=(.136+burst*.893)*(.84+.17*Math.cos(j*4))
  const mesh=f.lines[j]
  mesh.position.set(Math.cos(a)*radius,Math.sin(a)*radius,.062+burst*(.1+.291*Math.sin(j*5)))
  mesh.rotation.z=a-Math.PI*.5
  mesh.scale.set(.041*k,.451*k,.041*k)
 }
 const strength=reduce?0:7*k*k
 if(strength>r.light.intensity){
  r.light.position.copy(end)
  r.light.position.z+=.28
  r.light.intensity=strength
 }
}

export function pulse(world,s,p,ok){
 const r=rig(world)
 let f=r.shots.find(q=>!q.root.visible)
 if(!f){
  if(r.shots.length>=8)f=r.shots.reduce((a,b)=>a.age>b.age?a:b)
  else {f=effect(r);r.shots.push(f)}
 }
 f.c=world.c
 f.o=r.planes.find(o=>o.object===p.object&&o.object.visible)
 f.hit=!!f.o&&ok
 f.root.visible=true;f.contact.visible=f.hit
 f.fresh=true;f.age=0
 if(f.o){
  const o=f.o
  f.anchor=p.impact?o.object.worldToLocal(p.impact.clone()):new V(0,0,.43)
  o.object.traverse(m=>{if(m.isMesh)m.raycast=noPick})
  o.exit=s.t
  o.linked=f.hit
  if(f.hit){o.coat.material=blue;o.light.material=cold}
 }else{
  const dir=new V(2*p.x/innerWidth-1,1-2*p.y/innerHeight,.5).unproject(f.c).sub(f.c.position)
  f.anchor=f.c.position.clone().addScaledVector(dir.normalize(),32)
 }
 advance(r,f,0,world.opt?.reduce)
}
