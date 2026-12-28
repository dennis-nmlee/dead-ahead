import {dressRoute,catchBag} from './sets45.js?v=48'
import {ledgerRow,terminal,portDesk,gateDetail,coachDetails,timestamp,depotBag} from './sets44.js?v=48'
import {compact} from './quality45.js?v=48'
import {actor,perform} from './actors43.js?v=48'
// Physical staging for the five walking interiors and the quay.
// All measurements are in metres. Furniture stays fixed as the lens travels.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=48'
import {point,ease,speeds} from './routes.js?v=36'
const V=T.Vector3
const gold=0xfebb38,ink=0x172637,trim=0x829599,ivory=0xeae2c8
const place=(g,o,x,y,z,a=0,k=1)=>{
 g.add(o);o.position.set(x,y,z);o.rotation.y=a;o.scale.setScalar(k);return o
}
const build=(parent,x,y,z,fill)=>{
 const b=new Block();fill(b);return place(parent,b.finish(),x,y,z)
}
const arrival={3:11.9,4:10.9,8:10.75,10:8.4,11:12.65}
const shadeGeo=new T.CircleGeometry(1,18),shadeMat=new T.MeshBasicMaterial({color:0x0c1219,transparent:true,opacity:.26,depthWrite:false})
// Two depths in a single soft patch. The inner contact holds the shoes
// down while the broader skirt fades into the depot floor.
shadeMat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec2 contact;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncontact=position.xy;')
 shader.fragmentShader='varying vec2 contact;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  float shade=1.-smoothstep(.12,1.,dot(contact,contact));
  vec2 foot=vec2(abs(contact.x)-.25,contact.y+.1);
  diffuseColor.a*=shade*(.83+1.1*(1.-smoothstep(.0,.18,dot(foot,foot))));
  #include <opaque_fragment>`)
}
function shadow(r,o){
 const contact=place(r,new T.Mesh(shadeGeo,shadeMat),0,.013,0)
 contact.rotation.x=-Math.PI/2
 contact.scale.set(.54,.40,1)
 o.userData.contact=contact
}
function play(o,t,pose){
 perform(o,t,pose)
 const c=o.userData.contact
 c.position.x=o.position.x;c.position.z=o.position.z
}
// The camera is at local Z 2.79 when the guard reaches out. Yan's
// sleeve enters from below the lens and locks to the moving wrist.
function kitArm(k,grip){
 k.arm.visible=grip>.01
 if(!k.arm.visible)return
 const wrist=k.palm.clone().applyQuaternion(k.guard.quaternion).add(k.guard.position)
 const start=new V(-.287,.59,2.63),delta=wrist.sub(start),len=delta.length()
 k.arm.position.copy(start)
 k.arm.quaternion.setFromUnitVectors(new V(0,1,0),delta.normalize())
 k.arm.scale.y=len*grip/1.09
}
function stage(w){
 const m=w.m,h=arrival[m],r=new T.Group()
 w.scene.add(r);r.position.set(...point(m,h))
 const ahead=new V(...point(m,h-.4));r.lookAt(ahead)
 const kit={r}
 const human=(name,x,z,k=1,yaw=0)=>{
  const o=place(r,actor(name,!(compact()&&((m===8&&name==='worker')||m===3)),m),x,.008,z,yaw,k)
  shadow(r,o)
  return o
 }
 const leg=(b,x,z)=>b.box(x,.48,z,.036,.91,.05,trim,7)
 function desk(width,wood){
  build(r,0,0,0,b=>{
   b.box(0,.92,0,width,.085,.74,wood?0xffedda:0xa5bcc8,wood?13:14)
   b.box(0,.83,0,width-.02,.12,.69,ink)
   b.box(0,.954,.371,width-.03,.012,.007,0xb5bdb6,14)
   b.box(0,.804,.347,width-.08,.006,.019,wood?0x5fa791:gold,-2)
   if(m!==8)b.box(0,.964,0,1.59,.003,.712,0xcce0e9,16)
   for(const x of [-1,1])for(const z of [-1,1])leg(b,x*(width/2-.09),z*.27)
   b.box(0,.4,-.26,width-.17,.55,.052,ink)
   b.plane(m===8?'DISPATCH':m===10?'VARDA   /   01':'SENDA   /   06',0,.51,-.224,.59)
  })
 }
 if(m===3){
  kit.clerk=human('commuter',-.72,-.72,1.07,.41)
  build(r,0,0,0,b=>{
   for(const x of [-.54,.54])for(const z of [-.23,.23]){
    b.box(x,.64,z,.027,1.04,.039,0xb28749,7)
    b.box(x,.088,z,.076,.14,.11,ink)
   }
   for(const y of [.17,.76,1.13])b.box(0,y,0,1.15,.046,.53,0x67402b,5)
   b.add('suitcase',0,.21,0,0,.48)
   b.add('bag',.34,.2,0,0,.64);b.add('case',-.33,.2,0,0,.68)
   for(const x of [-.34,0,.34])b.box(x,.9,0,.32,.21,.43,0xb99b75)
  })
  kit.register=build(r,-.62,.91,.14,b=>{
   b.box(0,.04,0,.391,.53,.044,0x5b3023)
   b.box(0,.04,.026,.354,.494,.012,0xead7ab)
   b.plane('806  /  VALE',0,.137,.036,.32,0,'#ffe7ac')
   for(let i=0;i<7;i++)b.box(0,.072-i*.034,.034,.307,.005,.002,0x7f6852)
  })
  kit.mail=[0,1].map(i=>build(r,(i-.5)*.512,1.16,0,b=>{
   b.box(0,.166,0,.48,.33,.37,0xc09d6a)
   b.box(0,.168,0,.092,.335,.375,0xf1d297)
   b.box(0,.164,.19,.44,.18,.014,ivory)
   b.plane(i?'806':'608',0,.164,.201,.408,0,'#ffdd96')
   for(let j=0;j<15;j++)b.box(-.16+j*.009,.098,.2,.003+j%4*.001,.025,.002,ink)
  }))
 }else if(m===4){
  kit.palm=new V()
  kit.arm=new T.Group()
  r.add(kit.arm)
  const sleeve=new T.CylinderGeometry(.049,.087,1,16)
  const forearm=place(kit.arm,new T.Mesh(sleeve,new T.MeshPhongMaterial({color:0x14425a})),0,.5,0)
  forearm.userData.local=true
  const contact=(x,y,z,rx,ry,rz,color)=>{
   const joint=place(kit.arm,new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshPhongMaterial({color})),x,y,z)
   joint.scale.set(rx,ry,rz);joint.userData.local=true
   joint.geometry.addEventListener('dispose',()=>joint.material.dispose())
  }
  sleeve.addEventListener('dispose',()=>forearm.material.dispose())
  for(const j of [.71,.79,.87])contact(0,j,0,.061,.023,.061,0x123448)
  contact(0,.93,0,.058,.018,.058,0xd99a43)
  contact(0,.96,0,.055,.041,.055,0x112739)
  contact(0,1.06,0,.052,.085,.046,0xce845b)
  for(let i=0;i<4;i++)contact(.011,1.09+i*.019,.014,.068,.018,.043,0xde9d72)
  contact(-.031,1.083,-.039,.037,.068,.028,0xc18860)
  kit.guard=human('guard',-.19,3.55)
  // Narrow the open observation coach in the part actually seen behind
  // the guard. A gangway, lit door jambs and glazing replace the long vista.
  build(r,0,0,-2.15,b=>{
   for(const d of [-1,1]){
    b.box(d*2.92,1.44,0,4.25,2.88,.16,0x334854,7)
    b.box(d*.804,1.46,.103,.079,2.83,.091,0xc1935e,7)
    b.box(d*.749,1.31,.15,.034,2.39,.032,0xffdc9f,-2)
    b.box(d*.385,1.18,0,.74,2.36,.09,0x6c5749,5)
    b.box(d*.375,1.52,.053,.559,.89,.046,0x243845)
    b.box(d*.375,1.061,.068,.592,.041,.074,0xb99a6b,7)
    b.box(d*1.53,1.37,.104,.83,.92,.057,0x1c313d)
    for(let l=0;l<2;l++){
     b.add('seat',d*1.45,0,.65+l*1.34,0,.95)
     b.box(d*1.4,2.26,.86+l*1.32,.89,.054,1.39,0xb9996c,7)
    }
    b.add('bag',d*1.34,2.3,.94,0,.71)
   }
   b.box(0,2.56,0,1.66,.401,.2,0x142a35)
   b.plane('04   /   MAIL',.306,2.532,.12,.913,0,'#ffdc9f')
  })
  // A hanging leather hand strap over the aisle, clear of the bag.
  // Its lower grip is also the palm target when the coach brakes.
  kit.strap=new V(-.026,1.704,.178)
  build(r,...kit.strap.toArray(),b=>{
   b.box(0,.637,0,.051,.914,.017,0x67462b,5)
   b.box(0,.19,0,.061,.047,.037,0xb28c55,7)
   for(const d of [-1,1])b.box(.042*d,.097,0,.021,.203,.021,0x7c5535,5,0,.42*d)
   b.box(0,0,0,.185,.029,.031,0xab8651,7)
   b.box(0,0,0,.129,.034,.034,0x432c24,5)
  })
  kit.rider=human('commuter',1.182,-.64,.98,-1.05)

  kit.bag=build(r,.31,.1,.04,b=>{
   b.add('bag',0,0,0,0,1.38)
   b.box(0,.25,.255,.48,.17,.023,0xaf7437)
   b.plane('PM 48',0,.256,.27,.45)
   b.box(.17,.364,.23,.049,.08,.085,0xc0231b)
  })
  kit.witness=build(kit.bag,0,.43,.02,b=>{
   b.box(0,.084,0,.31,.11,.13,0xa03c2b)
   b.box(0,.013,0,.335,.05,.151,ink)
   b.box(0,.201,0,.065,.126,.075,0xa98043)
   b.box(0,.252,0,.174,.061,.088,0x642810)
   b.plane('PM 48',0,.081,.071,.274)
  })
  build(r,.31,0,-.08,b=>{
   b.box(0,.084,.065,.79,.118,.65,trim,7)
   b.box(0,.48,-.251,.61,.8,.06,ink)
   b.plane('48',0,.77,-.216,.38)
  })
 }else if(m===8){
  kit.bus=place(r,prop('bus'),-1.95,.01,-5.75,Math.PI)
  coachDetails(kit.bus,r)
  kit.family=[human('courier',.37,3.65,1,-.23),human('worker',-.28,3.35,.96,.12)]
  kit.family.push(place(r,prop('suitcase'),.87,.016,3.68,0,.85))
  shadow(r,kit.family[2])
  kit.family[2].userData.contact.scale.set(.234,.153,1)
  desk(1.68,false)
  kit.driver=human('guard',.58,-.61,1,-.48)
  build(r,0,.97,0,b=>{
   b.box(-.42,.11,0,.52,.22,.45,0x435969,7)
   for(let i=0;i<7;i++)b.box(-.56,.063+i*.015,.229,.16,.006,.01,ink)
   b.plane('MIREN',-.342,.17,.236,.278)
   b.box(.1,.023,-.02,.38,.052,.21,ink)
   b.box(.1,.046,-.02,.336,.014,.18,gold,-2)
   depotBag(b)
  })
  kit.log=place(r,prop('radio'),.1,1.024,0,0,1.79)
 }else if(m===10){
  desk(2.65,true)
  for(const d of [-1,1])build(r,1.81*d,0,-1.38,b=>{
   b.add('cabinet',0,.01,0,-d*.22)
   b.add('planter',d*.69,0,.15)
   b.box(-d*.41,1.43,-.42,.062,2.86,.063,0x405158,7)
   b.box(-d*.33,2.17,-.42,.12,.621,.125,0xffcb80,-2)
  })
  kit.rows=[]
  build(r,0,.97,0,terminal)
  for(let i=0;i<3;i++)kit.rows.push(build(r,0,1.795-i*.265,.043,b=>ledgerRow(b,i)))
  kit.payroll=build(r,0,1.53,.053,b=>ledgerRow(b,1,true))
  kit.signature=build(r,0,1.265,.045,b=>ledgerRow(b,2,true))
 }else if(m===11){
  const gate=speeds[m]*(h-7.8)
  const pos=new V(...point(11,7.8))
  r.updateWorldMatrix(true,false);r.worldToLocal(pos)
  const base=place(r,new T.Group(),pos.x,0,gate)
  kit.gateX=pos.x
  gateDetail(base)
  build(base,0,0,0,b=>{
   b.box(-.77,.71,0,.43,1.42,.54,ink,7)
   b.box(-.77,1.04,.26,.37,.57,.08,0xfeb539)
   b.plane('PORT  6',-.77,1.216,.31,.33)
   for(const x of [-2.17,2.17]){b.box(x,1.95,0,.125,3.9,.125,trim,7);b.box(x,1.1,0,.34,2.2,.34,0xd4a64a)}
   b.box(0,3.82,0,4.44,.36,.38,ink)
   b.plane('S E N D A',0,3.819,.205,1.68)
  })
  kit.button=build(base,-.77,1,.33,b=>{
   b.box(0,0,0,.29,.24,.137,0x0eab70)
   b.box(0,0,.082,.248,.21,.07,0x49ff96,-2)
   b.plane('GO',0,0,.123,.169,0,'#40ffa2')
  })
  kit.arm=build(base,-.73,1.15,0,b=>{
   b.box(1.35,0,0,2.77,.15,.12,ivory)
   for(let j=0;j<6;j++)b.box(.26+.438*j,0,.065,.2,.15,.014,0xe64926)
  })
  desk(2.48,false)
  kit.officer=human('guard',.48,-.73,1,-.32)
  // The pen is waiting on the counter from the beginning of the shot.
  kit.pen=build(r,.523,.98,.01,b=>{
   const pin=new T.CylinderGeometry(1,1,1,10)
   b.form(pin,0,.077,0,.006,.124,.006,0x101921)
   b.form(pin,0,.022,0,.0065,.009,.0065,gold)
   b.form(pin,0,.128,0,.0065,.005,.0065,gold)
   b.form(pin,0,.007,0,.003,.016,.003,0x8e867a)
   b.box(.006,.12,0,.004,.042,.002,gold)
   pin.dispose()
  })
  portDesk(r)
  kit.stamp=build(r,0,1.039,.05,timestamp)
  kit.seal=build(r,0,1.040,.09,b=>{b.plane('17:42   U48',0,0,0,.49,0,'#ffc6a6')})
  kit.seal.rotation.x=-Math.PI/2
 }
 return kit
}
export function walking(w,s,id,rig){
 const {m,t}=s,k=w.ground??=stage(w),{r}=k,pts=[],a=w.c.aspect,quiet=w.opt.reduce
 dressRoute(k,m,t,quiet)
 const at=(n,time=.7,fallback=60)=>ease((t-(s.at[n]??fallback))/time)
 const window=(a,b,r=.5)=>ease((t-a)/r)*ease((b-t)/r)
 const push=(x,y,z,u,v,d,vertical,horizontal,start,length)=>{
  const blend=ease((t-start)/length)
  const h=quiet?0:.055*Math.sin(.58*t)
  const dest=r.localToWorld(new V(x+h,y+.44*h,z)),aim=r.localToWorld(new V(u,v,d))
  const fov=360/Math.PI*Math.atan(Math.max(Math.tan(vertical*Math.PI/360),Math.tan(horizontal*Math.PI/360)/a))
  for(const key of ['pos','look'])rig[key]=new V(...rig[key]).lerp(key==='pos'?dest:aim,blend).toArray()
  for(const key of ['wideFov','fov'])rig[key]+=(fov-rig[key])*blend
  rig.roll*=1-blend
 }
 const offer=(o,side,x,y,z)=>pts.push({side,object:o,focus:o.localToWorld(new V(x,y,z))})
 if(m===3){
  const view=ease((t-9.8)/2.28)*ease((21-t)/2.6)
  const grab=at(5)
  k.mail[1].position.y=1.155;k.mail[1].position.z=.065*grab;k.mail[1].rotation.y=-.085*grab
  const choice=at(7),worried=window(17.5,22.74),warn=s.record[3]===0?choice:0
  const register=s.record[3]===1?choice:0
  k.register.visible=register>.002
  k.register.position.set(-.732+.015*register,.83+.405*register,.097+.182*register)
  k.register.rotation.set(-.45+.26*register,.37,.09)
  const point=window(8.43,15.2)*(1-grab)
  // Step behind the trolley and actually indicate 806 on the right.
  const near=window(7.16,17.6,1.22)
  k.clerk.position.set(-.91+.375*near-.175*choice,.008,-.72+.233*near+.22*choice)
  k.clerk.rotation.y=.41+.29*point-.31*worried+.32*choice
  play(k.clerk,t,{look:-.36*worried+.25*point-.34*warn,nod:.26*point+.29*grab*(1-worried)+.17*warn*Math.sin(t*5.8),
   lean:.1*worried+.07*point,talk:window(0,3.43)+window(17.57,21.2),weight:point-.8*worried,
   reach:{1:[.31-.08*register,1.553-.315*register,.544-.018*register,point+register],'-1':[-.12,1.34,.22,worried]},hands:{1:[1.74,-.36,-.06,point]}})
  push(.43-.36*view,1.58,2.67-1.22*view,-.21+.21*view,1.22+.084*view+.126*choice,0,53-19*view-11*register,46-.1*view,6,4)
  if(id===5)k.mail.forEach((o,i)=>offer(o,i,0,.164,.2))
 }else if(m===4){
  const alarm=window(18.72,22,.46)
  play(k.rider,t,{weight:.46*alarm,twist:-.29*alarm,lean:.09+.14*alarm,nod:.06*Math.sin(t*1.74),look:.47*alarm-.32,brace:alarm})
  const move=ease((t-5)/5.7),search=ease((t-9.35)/3.45)*ease((20.7-t)/2.6)
  const slide=ease((t-18.7)/1.7),grab=at(7),saved=s.record[4]===0?grab:0
  const caught=s.record[4]===0,age=caught?t-(s.at[7]??99):-3
  const grip=ease(age/.29)*ease((1.47-age)/.49)
  // The brake throws his weight across the aisle. His left arm hooks
  // the strap first. Yan can catch his free wrist as he swings back.
  const brake=window(18.67,19.92,.39),answer=at(1,.49)
  const latch=window(18.87,27.57,.63)*(1-ease((age-.89)/.63))
  const brace=slide*(1-ease((age-.25)/.85))*(1-ease((t-26.42)/1.02))
  const sway=brace*(.78+.22*Math.cos((t-20.13)*3.74))
  k.guard.position.set(-.12-.29*move,.006,3.55-3.5*move)
  const turn=ease((t-4.88)/1.03)*(1-ease((t-9.77)/1.14))
  const walk=ease(move*13)*ease((1-move)*13),steady=saved*ease((age-1.13)/.55)
  k.guard.rotation.y=3.19*turn+.56*search
  const rail=k.strap.clone().sub(k.guard.position).applyQuaternion(k.guard.quaternion.clone().invert())
  const seek=search*(1-latch)*(1-slide)
  const wrist=new V(.5-.45*steady,.9+.23*steady,.27).lerp(rail.add(new V(-.021,-.098,-.024)),latch)
  const reach=Math.min(1,latch+seek+steady)
  const catchArm=brace+grip*(1-brace)
  const feet={},vertical=new V(0,1,0)
  // Follow through with the outside foot, then leave the soles planted.
  const step=ease((t-18.82)/.48)
  if(t>=18.1)for(const d of [-1,1]){
   const ankle=new V(.122*d,.085,.046*d)
   ankle.applyAxisAngle(vertical,.56)
   if(d<0){ankle.x-=.128*step;ankle.z+=.26*step;ankle.y+=.065*Math.sin(Math.PI*step)}
   feet[d]=ankle.applyAxisAngle(vertical,-k.guard.rotation.y).toArray()
  }
  play(k.guard,t,{walk,grip:k.palm,distance:3.512*move,lean:.23*search+.132*sway+.085*brake+.146*steady,
   duck:.071*sway+.054*brake,roll:.21*sway-.136*brake,twist:.15*brake-.29*brace,brace,feet,
   weight:-.65*sway+.46*search+.58*steady,nod:.18*search+.12*answer*(1-move)+.19*saved-.36*brake+.12*sway,
   look:.19*search+.38*brake+.34*sway-.22*saved,talk:window(9.5,12.8)+window(18.3,20.6),
   hands:{1:[1.91*(1-latch)+.071*latch,.27*(1-latch)-k.guard.rotation.y*latch,-.21*latch,reach]},
   reach:{1:[...wrist.toArray(),reach],'-1':[-.24,1.035+.095*sway+.14*grip,.619,catchArm]}})
  kitArm(k,grip)
  const out=s.record[4]===1?grab:0
  k.bag.position.set(.31+.08*slide-.18*out,.15+.14*at(5)-.238*slide+.69*out,.04+.63*slide+.32*out)
  const visible=at(5,.56)
  k.witness.position.y=.055+visible*.365
  k.bag.rotation.z=-.22*slide+.22*out
  catchBag(k,Math.min(1,3.5*out))
  push(.12,1.57-.71*search-.44*slide+.176*out,5.81-3.51*move-.93*search+.49*slide-.723*out,-.15+.15*move+.28*search-.105*slide+.165*out,1.19-.73*search-.395*slide+.066*out,3.55-3.55*move+.32*slide+.578*out,55-15*search,43-1*search+9*slide,1.2,2.9)
  if(!quiet)rig.roll+=.104*Math.sin((t-18.6)*5.8)*slide*(1-ease((t-19.6)/1.56))
  if(id===1||id===7)offer(k.guard,0,0,1.06,0)
  if(id===5||id===7)offer(k.bag,1,0,.25,.27)
 }else if(m===8){
  const step=ease((t-9.3)/3.7),log=ease((t-11)/2.25)*ease((21-t)/2.5)
  const call=s.at[1]??9.2,wave=window(2.9,call+.39,.47)
  // Follow the front of the coach. Stop short of its bumper and the desk.
  // The case is pulled by its handle, trailing its owner's right hand.
  for(let i=0;i<2;i++){
   const o=k.family[i],u=t-call-.22-.29*i,duration=3.53-.55*i
   const travel=ease(u/duration),walking=ease(travel*10)*ease((1-travel)*10)
   const dx=i?-1.93:-1.09,dz=i?-1.46:-2.38,offset=i?-.28:.37
   o.position.set(offset+dx*travel,.008,(i?3.35:3.65)+dz*travel)
   o.rotation.y=(i?.27:-.25)*(1-ease((u+.26)/.88))+Math.atan2(dx,dz)*ease((u+.26)/.88)
   const greet=wave*(.78+.22*Math.sin(t*4.8)),turnBack=window(18.45,22,1)
   const wait=window(3.12,call+.16,.86),explain=window(9.24,12.77)
   const reach=i?{1:[.13,1.14+.04*Math.sin(5*t),.33,.7*wait+.67*explain*(1-walking)]}:
    {'-1':[-.245+.042*Math.sin(t*5.1),1.55+.045*greet,.24,wave],1:[.35,.955-.016*walking,-.194,.997]}
   play(o,t,{seed:i*2.68,signal:i?0:wave,walk:walking,distance:travel*Math.hypot(dx,dz),
    look:i?.38*wave-.46*explain:-.35*window(1.35,3.23)+.43*turnBack,
    twist:i?-.12*wait:.066*wave+.28*turnBack,weight:i?.65*wait:-.68*wave,
    lean:.043*wait+.03*walking,nod:.08*wave+.07*walking,talk:i?explain:turnBack,reach,
    hands:i?{}:{'-1':[-.08,-.24,.36*Math.sin(t*5.1),wave],1:[Math.PI,.01,0]}})
   if(!i){
    const bag=k.family[2],tilt=.122*walking
    // The handle stays in her right palm. The wheel axle stays on the ground.
    bag.position.set(.35,.006,-.12-.109*walking).applyQuaternion(o.quaternion)
    bag.position.x+=o.position.x;bag.position.z+=o.position.z
    bag.rotation.set(tilt,o.rotation.y,0,'YXZ')
    const c=bag.userData.contact
    c.position.x=bag.position.x;c.position.z=bag.position.z;c.rotation.z=o.rotation.y
   }
  }
  const answer=at(5),point=window(10.3,18.8,.85),handoff=point*(1-answer)
  const attend=window(6.1,10.42,.86),confirm=window(18.52,21.63,.78)
  const pulse=window((s.at[5]??40)+.15,(s.at[5]??40)+1.19,.33)
  play(k.driver,t,{look:-.58*attend+.32*answer-.34*confirm,lean:.22*point,nod:.29*handoff+.115*pulse+.12*confirm,
   weight:-.73*point+.32*attend,twist:-.14*point,brace:point,
   hands:{'-1':[1.86,-.055,.06,handoff],1:[1.9,-.1,-.05,point]},
   reach:{'-1':[-.15,1.235,.571,handoff],1:[.18,1.064,.35,point*.98]}})
  k.log.rotation.y=-.36*at(5);k.log.position.y=1.024
  const hear=s.record[8]===1?at(7,1.24):0
  k.driver.rotation.y=-.48+.27*hear
  push(.19+.28*step-.46*hear,1.57-.147*hear,7.31-5.06*step-.88*log-.66*hear,.02+.13*step+.44*hear,1.17+.115*step+.169*hear,2.94-2.94*step,50-16*log,40+13*step-5*log,1.25,3.01)
  if(id===1)for(const o of k.family.slice(0,2))offer(o,0,0,1.09,0)
  if(id===5)offer(k.log,1,0,.09,0)
 }else if(m===10){
  const first=ease((t-5.05)/3)*ease((26-t)/3.7),sig=at(0,.5,21.01)
  k.rows[2].visible=sig<=.04;k.signature.visible=sig>.04;k.signature.position.y=1.265
  const transfer=at(5,.29,13.25)
  k.rows[1].visible=transfer<=.04;k.payroll.visible=transfer>.04
  k.payroll.position.z=.043+.009*transfer
  const pullback=ease((t-21.2)/3.3)
  push(-.49+.39*first+.79*pullback,1.55+.33*pullback,2.51-.94*first+.62*pullback,0,1.57-.09*sig+(a>1?.12:0)*first-(a>1?.11:.052)*ease((t-22)/2.5),0,46-6*first,57-4*first,3.7,3)
  if(id===5||id===0)k.rows.forEach((o,i)=>{if(id===5&&i<2||id===0&&i===2)offer(o,+(i===1),0,0,.016)})
 }else{
  const gate=at(1,1.15,8.68),pull=ease((t-18)/3.6)
  k.arm.rotation.z=gate*1.53
  k.button.position.z=.33-.065*gate
  const stamped=at(5,.62),lift=Math.sin(Math.PI*stamped),strike=at(5,.10)*(1-at(5,.22))
  const age=t-(s.at[5]??45),press=window(11.42,19.67,.93)*(1-ease((age-.74)/.62))
  k.stamp.position.set(-.65*stamped,1.039+.21*lift-.004*stamped,.05)
  k.seal.visible=stamped>.25
  // Follow the press from the receipt to the ink pad. The claim officer
  // steps sideways rather than stretching an arm past its natural reach.
  const officer=k.officer,arrive=ease((t-9.74)/2.24),returning=ease((age-1.1)/1.53)
  const sidestep=stamped*(1-returning)
  officer.position.set(.48-.18*arrive-.645*sidestep,.008,-.73+.198*arrive)
  officer.rotation.y=-.32+.19*arrive-.106*press+.25*sidestep
  const sideStep=(d,offset)=>{
   const out=ease((age-offset)/.418),back=ease((age-1.08-offset*2.1)/.75)
   const slide=.645*(sidestep-out+back),rise=Math.sin(Math.PI*out)+Math.sin(Math.PI*back)
   return [.139*d+slide,.085+.062*rise,.033*d]
  }
  const local=(x,y,z,amount)=>[...new V(x,y,z).sub(officer.position).applyQuaternion(officer.quaternion.clone().invert()).toArray(),amount]
  // Yan asks for a signature after filing. Lift the pen only once her
  // question begins. The movement records receipt, not the hearing result.
  const seek=window(27.56,30.52,.43),pen=ease((t-28.23)/.51),write=ease((t-28.81)/.94)
  const scratch=Math.sin(37*write),surface=1.043+.003*scratch
  const px=.523-.444*pen+.126*write,py=.977+(surface-.977)*pen+.096*Math.sin(Math.PI*pen),pz=.014-.141*pen+.008*scratch
  k.pen.position.set(px,py,pz)
  k.pen.rotation.set(-1.57+.91*pen,-.18,-.26*pen)
  const wrist=local(k.stamp.position.x,k.stamp.position.y+.385-.023*strike,-.045,press)
  const writing=local(px+.042,py+.07,pz-.085,seek)
  const explain=window(20.24,24.9,.76)*(1-seek),listen=window(22.18,27.89)
  play(officer,t,{seed:1.69,nod:.125*press+.21*lift+.056*listen+.2*seek,lean:.237*press+.24*seek+.051*explain,
    look:-.16*press+.18*explain+.17*listen-.18*seek,twist:-.075*press,weight:-.24*press+.33*explain,
    feet:{'-1':sideStep(-1,-.07),1:sideStep(1,.285)},
    hands:{'-1':[1.62,-.05,.045,press],1:[1.87,-.17,-.13,seek]},
    reach:{'-1':wrist,1:seek?writing:[.28,1.235+.036*Math.sin(3*t),.43,explain]}})
  push(k.gateX-.38,1.44,speeds[m]*(arrival[m]-7.8)+2.24,k.gateX-.52,1.1,speeds[m]*(arrival[m]-7.8),44,39,1.5,2.68)
  push(.224+.476*pull,1.592,1.127+1.883*pull,.175*pull,1.238+.142*pull,0,39+14*pull,42+14*pull,8.65,4.26)
  if(id===1)offer(k.button,1,0,0,.08)
  if(id===5)offer(k.stamp,1,0,.157,.052)
 }
 return pts
}
