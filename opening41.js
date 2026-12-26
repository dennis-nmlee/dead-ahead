// Luma, in metres from the wet drain beside the van. All contact points
// are in this fixed street frame, independent of the moving van and lens.
import * as T from './three.js'
import {ease,clamp} from './routes.js?v=36'
import {model} from './models.js?v=36'
import {Block} from './graphics.js?v=36'
const V=T.Vector3,up=new V(0,1,0),dirs=[-1,1],pi=Math.PI
const gate=(t,a,b)=>ease((t-a)/(b-a))
const ink=0x14202c,silver=0xc0d1d5,navy=0x334450,orange=0xeb5622,glove=0x382e26
const cloth=new T.MeshPhongMaterial({vertexColors:true,shininess:11,specular:0x17191d,side:T.DoubleSide})
const sphere=new T.SphereGeometry(1,10,7),cube=new T.BoxGeometry()
const patterns=new Map()
// Bake each rigid part once. Bands, cuffs, seams and helmet share its draw.
function part(parent,key,make){
 if(!patterns.has(key)){
  const p=[],c=[],idx=[]
  function stamp(geo,col,m){
   const base=p.length/3,v=new V(),tone=new T.Color(col)
   const a=geo.attributes.position
   for(let i=0;i<a.count;i++){
    v.fromBufferAttribute(a,i).applyMatrix4(m)
    p.push(...v.toArray());c.push(...tone.toArray())
   }
   for(let i=0;i<(geo.index?.count??a.count);i++)idx.push(base+(geo.index?.getX(i)??i))
  }
  const shape=geo=>(color,x,y,z,w,h,d)=>stamp(geo,color,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
  const taper=(color,a,b,r,R=r)=>stamp(new T.CylinderGeometry(R,r,b-a,12),color,new T.Matrix4().makeTranslation(0,(a+b)/2,0))
  make(shape(sphere),shape(cube),taper,stamp)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setIndex(idx);g.computeVertexNormals();patterns.set(key,g)
 }
 const mesh=new T.Mesh(patterns.get(key),cloth)
 parent.add(mesh);return mesh
}
function uniform(actor){
 // Use the district worker's head and vest. Isolate the face above the
 // collar and the jacket inside the shoulder seams, leaving limbs free.
 const worker=model('worker')
 const chest=part(actor,'coat',(oval,box,_,stamp)=>{
  for(const m of worker.children){
   const {x,y}=m.position
   if((y===0||y>=.88&&y<1.46)&&Math.abs(x)<.2){
    m.updateMatrix()
    stamp(m.geometry,m.material.color,new T.Matrix4().makeTranslation(0,-.89,0).multiply(m.matrix))
   }
  }
  oval(navy,0,-.046,0,.199,.119,.155)
  box(ink,0,.02,0,.386,.045,.27)
 })
 const head=part(chest,'helmet',(oval,box,_,stamp)=>{
  for(const m of worker.children)if(m.position.y>=1.46){
   m.updateMatrix()
   stamp(m.geometry,m.material.color,new T.Matrix4().makeTranslation(0,-1.477,0).multiply(m.matrix))
  }
  oval(0x573329,0,.046,.069,.086,.063,.053)
  for(const d of dirs){
   oval(0xecdac0,d*.04,.128,.131,.018,.008,.006)
   oval(ink,d*.04,.128,.136,.007,.008,.004)
   box(0xffd658,d*.059,.298,0,.013,.021,.165)
  }
 })
 head.position.y=.587
 const limbs=dirs.map(d=>({
  thigh:part(actor,'trouser',(ball,b,tube)=>{
   tube(navy,-.025,.43,.114,.084);ball(navy,0,.43,0,.089,.093,.089)
   tube(0x263442,.38,.44,.09,.089)
  }),
  leg:part(actor,'calf',(o,b,tube)=>{
   tube(navy,0,.43,.087,.066);tube(silver,.258,.301,.081,.078)
   tube(ink,.337,.442,.078,.08)
  }),
  shoe:part(actor,'boot',(ball,b,tube)=>{
   ball(0x242530,0,-.015,.056,.084,.075,.154)
   b(ink,0,-.074,.044,.145,.037,.273)
   ball(ink,0,-.038,.149,.078,.049,.069)
   tube(0x382e28,-.035,.082,.075,.084)
   for(let j=0;j<3;j++)b(0x998979,0,.053-j*.009,.078+j*.027,.079,.009,.009)
  }),
  sleeve:part(actor,'sleeve',(ball,b,tube)=>{
   ball(orange,0,0,0,.094,.092,.099);tube(orange,0,.311,.093,.073)
   tube(silver,.179,.221,.086,.083)
   ball(0xcf431c,0,.31,0,.075,.073,.076)
  }),
  cuff:part(actor,'cuff',(ball,b,tube)=>{
   tube(orange,0,.257,.074,.059);tube(ink,.246,.291,.062,.054)
  }),
  hand:part(actor,'mitten'+d,(oval,b)=>{
   oval(glove,0,.046,0,.054,.078,.039)
   oval(glove,-d*.041,.029,.012,.028,.053,.026)
   for(let i=-1;i<3;i++)oval(0x554335,i*.021-.01,.103,.009,.014,.042-.004*Math.abs(i),.023)
  })
 }))
 return {chest,head,limbs}
}
// A bend plane fixes which way the elbow or knee folds. Both segments
// meet at the circle of intersection of the two joint spheres.
export function bend(start,end,pole,a,b){
 const axis=end.clone().sub(start),d=axis.length()
 axis.normalize()
 const along=clamp((a*a-b*b+d*d)/(2*d),0,a)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 return start.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
}
function span(mesh,A,B,len){
 const v=B.clone().sub(A)
 mesh.position.copy(A);mesh.scale.y=v.length()/len
 mesh.quaternion.setFromUnitVectors(up,v.normalize())
}
export function reaction(s){
 const {t}=s,assist=s.record?.[0]===0,film=s.record?.[0]===1
 const when=assist?s.helpAt??s.at?.[7]??22:film?s.at?.[7]??22:25.15
 const age=t-when,lift=age-(assist?.46:.72)
 const rise=gate(lift,.12,assist?1.44:1.68)
 const grip=assist?gate(age,0,.46)*(1-gate(age,1.8,2.32)):0
 const hold=1-gate(t,Math.max(25.1,when+1.34),27.32)
 return {age,rise,grip,assist,film,hold,lift}
}
export function pose(s){
 const {t}=s,{age,rise,grip,assist,film,hold,lift}=reaction(s)
 const skid=gate(t,20.09,20.53),down=gate(t,20.19,20.72)
 const land=gate(t,20.49,20.69)*(1-gate(t,20.69,20.99))
 const brace=gate(t,20.29,20.69)*(1-gate(lift,.07,.72))
 const flail=gate(t,20.08,20.39)*(1-gate(t,20.4,20.75))
 const turn=gate(t,18.74,19.98),step=gate(t,19.61,20.09)
 const low=down*(1-rise),strain=gate(lift,-.08,.55)*(1-gate(lift,.55,1.52))
 // The porter watches the lane, indicates the bay, listens to his
 // earpiece, then gives the driver a clear signal before the departure.
 const guide=gate(t,.2,1.03)*(1-gate(t,2.46,3.47))
 const radio=gate(t,4.22,5.07)*(1-gate(t,12.94,13.72))
 const clear=gate(t,15.48,16.72)*(1-gate(t,18.72,19.39))
 const look=gate(t,.64,1.81)*(1-gate(t,3.4,4.62))
 const inhale=.009*Math.sin(t*3.48)
 const hips=new V(-.155+.126*turn-.074*low-.038*rise,.899-.732*low-.036*land+inhale*.25,.105*step-.203*low+.096*rise+.112*strain)
 hips.x+=.042*guide+.062*radio-.056*clear
 const roll=-.047*guide+.084*clear+.29*low+.075*land-.17*strain
 const attitude=new T.Euler(.046-.387*low+.474*strain+.031*land+inhale,1.27*(1-turn)+.195*low-.54*look-.24*radio,roll,'YXZ')
 const feet=[],palms=[]
 for(const d of dirs){
  const lead=d>0,pull=gate(lift,-.04,.81),reach=gate(t,20.69,21.28)*(1-gate(lift,.6,1.53))
  const ankle=lead?new V(.04+.13*step+.22*skid-.31*pull,.095+.019*step+.025*low+.097*Math.sin(pi*step)+.093*Math.sin(pi*pull),-.156+.436*step+.357*skid-.305*pull):
   new V(-.238,.095,.063)
  const shoulder=new V(d*.21,.443,0).applyEuler(attitude).add(hips)
  const palm=shoulder.clone().add(new V(.069*d,-.53,.132+.045*Math.sin(3*t+d)))
  if(lead){
   palm.lerp(shoulder.clone().add(new V(.143,.09+.11*Math.sin(5*t),.438)),guide)
   palm.lerp(shoulder.clone().add(new V(.31,.352,.18+.116*Math.sin(t*5.72))),clear)
  }else palm.lerp(new V(-.183,1.56,.19),radio)
  palm.lerp(shoulder.clone().add(new V(.446*d,.152* d,.173)),flail)
  if(lead){
   palm.lerp(shoulder.clone().add(new V(.12,-.081,.48)),low)
   palm.lerp(shoulder.clone().add(new V(.13,.144+inhale*3,.494)),reach)
   palm.lerp(shoulder.clone().add(new V(.048,.22-.43*rise,.53)),grip)
  }else palm.lerp(new V(-.582,.055,-.194),brace)
  feet.push(ankle);palms.push({shoulder,palm})
 }
 return {hips,attitude,feet,palms,low,brace,flail,grip,rise,age,assist,film,hold,skid}
}
// Steel drain under the leading heel. Water follows two impacts, then
// settles back to the thin reflections on the grating.
function drain(root){
 const b=new Block()
 b.box(.353,.003,.505,.636,.008,.749,0x576e78)
 b.box(.353,.008,.505,.586,.005,.69,ink)
 for(let j=0;j<10;j++)b.box(.353,.014,.19+.07*j,.585,.008,.034,j%3?0x7898a6:0x567681)
 b.box(.353,.015,.505,.031,.009,.69,0x90aeb7)
 root.add(b.finish())
 const sprays=[0,1].map(i=>{
  const ring=new T.Mesh(new T.RingGeometry(.97,1,30),new T.MeshBasicMaterial({color:0x9ec4d1,side:T.DoubleSide}))
  ring.rotation.x=-pi/2;root.add(ring);ring.userData.local=true
  ring.geometry.addEventListener('dispose',()=>ring.material.dispose())
  const drops=Array.from({length:19},()=>part(root,'spray',oval=>oval(0xb8dfef,0,0,0,.009,.023,.01)))
  return {ring,drops}
 })
 return (t,reduce)=>sprays.forEach(({ring,drops},i)=>{
  const dt=t-(i?20.651:20.116),x=i?-.13:.235,z=i?-.097:.336
  ring.visible=!reduce&&dt>0&&dt<.664
  ring.position.set(x,.024,z);ring.scale.setScalar(.035+Math.max(dt,0)*.91)
  drops.forEach((o,j)=>{
   const v=.83+.32*(j%5),a=2.4*j,y=dt*(v-4.91*dt)
   o.visible=!reduce&&dt>0&&y>.01
   if(o.visible){
    o.position.set(x+(.04+dt)*Math.cos(a),y+.026,z+(.07+dt)*Math.sin(a)+(i?0:dt*.65))
    o.rotation.z=Math.cos(a)*.83
   }
  })
 })
}
export function makePorter(world){
 const root=new T.Group(),actor=new T.Group(),{chest,head,limbs}=uniform(actor)
 const spray=drain(root)
 world.actor.visible=false
 root.add(actor);world.scene.add(root)
 const arm=part(root,'yan',(ball,b,tube)=>{
  tube(0x153b49,0,.79,.091,.063)
  tube(0xde913e,.706,.721,.077,.076)
  tube(ink,.753,.81,.072,.069)
  ball(0xbf7c52,0,.872,0,.073,.111,.052)
  ball(0xd09765,-.048,.87,.023,.043,.072,.031)
  for(let i=0;i<4;i++)ball(0xd5986c,.02,.937+.019*i,.018,.064,.016,.044)
 })
 return {actor,update(s,stop,cam){
  const {t}=s,{hips,attitude,feet,palms,low,brace,age,assist,grip,rise,skid}=pose(s)
  root.position.copy(stop.origin).addScaledVector(stop.right,-1.446).addScaledVector(stop.tail,-.37)
  root.rotation.y=Math.atan2(-stop.tail.x,-stop.tail.z)
  root.updateMatrixWorld()
  chest.position.copy(hips);chest.rotation.copy(attitude)
  const nod=assist?.22*gate(age,1.93,2.19)*(1-gate(age,2.19,2.54)):0
  const glance=gate(t,25.11,25.78)*rise-.63*gate(t,.35,1.44)*(1-gate(t,3.4,4.38))
  head.rotation.set(.08+.10*skid-.12*rise+.22*low+.08*Math.sin(t*2.4)+nod,-.29+.145*Math.sin(t*1.68)+.41*rise+glance,-.15*low)
  limbs.forEach(({thigh,leg,shoe,sleeve,cuff,hand},i)=>{
   const d=dirs[i],hip=new V(.102*d,0,0).applyEuler(attitude).add(hips)
   const ankle=feet[i],{shoulder,palm}=palms[i]
   const knee=bend(hip,ankle,new V(d*(.16+.43*low)+.51*(1-skid),.68,1.24),.433,.434)
   span(thigh,hip,knee,.43);span(leg,knee,ankle,.43)
   shoe.position.copy(ankle);shoe.rotation.set(i?-.30*low:0,.92*(1-skid)+d*.29,0)
   const elbow=bend(shoulder,palm,new V(d*.52,-.82,-.82),.313,.299)
   span(sleeve,shoulder,elbow,.31);span(cuff,elbow,palm,.29)
   span(hand,palm,palm.clone().add(palm.clone().sub(elbow).normalize()),1)
   if(!i)hand.quaternion.slerp(new T.Quaternion().setFromUnitVectors(up,new V(-.72,0,.694).normalize()),brace)
  })
  arm.visible=grip>.012
  if(arm.visible){
   const near=root.worldToLocal(cam.localToWorld(new V(.31,-.39,-.04)))
   const end=palms[1].palm.clone().lerp(palms[1].shoulder,.055)
   end.lerp(near,1-grip)
   span(arm,near,end,.92)
  }
  world.foot.position.copy(root.localToWorld(new V(hips.x,.03,hips.z+.24*low)))
  world.foot.scale.set(1.27+low*.31,1.02+.91*low,1)
  spray(t,world.opt.reduce)
  return chest.localToWorld(new V(0,.326,.07))
 }}
}
// Move the passenger-side A-pillar across the frame as Yan ducks inside.
// The final roof, radio and wiper positions match the next underpass shot.
export function cabin(scene){
 const car=new T.Group(),b=new Block(),w=new Block()
 const dash=0x15222e
 b.box(0,.882,-.77,2.38,.454,.56,dash)
 b.box(0,1.109,-.77,2.28,.014,.55,0x27323c)
 b.box(0,1.985,-.56,2.4,.11,.98,dash)
 for(const d of dirs){
  b.box(d,1.51,-.81,.102,1.39,.099,dash,-1,0,.19*d)
  b.box(.913*d,1.58,-.812,.031,1.27,.076,0x93a6af,-1,0,.19*d)
  for(let j=0;j<11;j++)b.box(.41*d,.955+.011*j,-.48,.25,.005,.028,ink)
 }
 b.box(-.32,1.814,-.595,.269,.093,.038,ink)
 b.box(-.32,1.814,-.572,.242,.071,.009,0x7093a3)
 b.box(-.32,1.889,-.598,.029,.11,.026,ink)
 b.box(.15,1.157,-.621,.066,.18,.08,ink)
 b.box(.15,1.217,-.565,.126,.231,.058,ink)
 b.box(.15,1.236,-.534,.1,.081,.006,0x1d5361)
 b.box(.105,1.37,-.566,.008,.154,.011,ink)
 b.box(.15,1.172,-.534,.022,.022,.006,0xffb12e)
 for(let i=0;i<4;i++)b.box(.115+i*.024,1.134,-.534,.018,.017,.006,i===3?0xffb12e:0x566569)
 for(let i=0;i<14;i++)b.box(.11+i*.006,1.237,-.529,.003,.014+.016*Math.sin(8*i)**2,.006,0x75cac2)
 w.box(.414,0,0,.828,.013,.015,ink)
 w.box(.94,0,0,.643,.028,.021,ink)
 const blade=w.finish();blade.position.set(-.799,1.132,-.95)
 car.add(b.finish(),blade);scene.add(car)
 return (t,anchor,reduce)=>{
  car.visible=t>=26.12
  if(car.visible){
   car.position.copy(anchor).add(new V(1.98*(1-gate(t,26.12,27.59))-.045,0,3.57*(1-gate(t,26.12,27.61))))
   blade.rotation.z=.025+(reduce?0:.439*Math.sin(pi*gate(t,29.11,30))**2)
  }
 }
}
