// Pilar's pursuit and Safiya's rescue. Each cut has its own metre-scale set.
// A resolved action continues playing until its slot ends, including on resume.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=36'
import {score} from './rhythm.js?v=36'
import {clamp,ease,rand} from './routes.js?v=36'
const V=T.Vector3,pi=Math.PI,ink=0x132530,steel=0x65818a,ice=0xe6f1ec,yellow=0xffba27,signal=0xff4224
const cues={
 1:[
  ['Follow van LU 407|跟上 LU 407|跟實 LU 407'],
  ['Tap the wiper|点雨刷清除雨水|撳水撥掃走雨水','Take the empty lane|点空车道超车|撳冇車嗰條線','Radio the van|点对讲机呼叫司机|撳對講機嗌司機'],
  ['Find yellow case U48|找出黄箱 U48|搵出黃箱 U48','Film the mail plane|拍下邮机发给萨菲娅|影低郵機傳畀莎菲雅']
 ],
 7:[
  ['Rockfall! Tap coach to stop|落石！点大巴叫停|落石！撳旅巴叫停'],
  ['Tap worker to throw rope|点工人抛救生绳|撳工友掟救生繩'],
  ['Lift the striped barrier|抬起条纹栏杆|升起間條閘桿'],
  ['Help the family aboard|点家属帮他们上车|撳家屬幫佢哋上車'],
  ['Stamp the list|点印章，给名单盖章|撳印仔幫名單蓋印']
 ]
}
export const instruction=(s,p)=>p?cues[s.m][p.i][p.j]:''
export function schedule(m,i,a,b,assist){
 const n=cues[m][i].length
 return cues[m][i].map((_,j)=>({i,j,birth:j?a+(b-a)*j/n:a,end:j+1===n?b:a+(b-a)*(j+1)/n}))
}
const frames={}
for(const m of [1,7]){
 let a=0,i=0
 frames[m]=[]
 for(const [b,,end] of [...score[m],[30,0,30]]){
  if(b-a>=1)frames[m].push(...schedule(m,i++,a,b))
  a=end
 }
}
function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 parent.add(g);g.position.set(x,y,z)
 return g
}
function model(parent,name,x=0,y=0,z=0,angle=0,scale=1){
 const mesh=prop(name)
 mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.scale.setScalar(scale)
 parent.add(mesh)
 return mesh
}
function build(parent,f){
 const b=new Block()
 f(b.box.bind(b),b)
 const g=b.finish()
 parent.add(g)
 return g
}
const flat=new T.CircleGeometry(1,20).rotateX(-pi/2)
const shade=new T.MeshBasicMaterial({color:0x0b161e,transparent:true,opacity:.46,depthWrite:false})
function shadow(parent,x,z,w,d){
 const q=new T.Mesh(flat,shade)
 q.scale.set(w,1,d);q.position.set(x,.026,z)
 q.raycast=()=>{}
 parent.add(q)
}
function shot(c,eye,target,halfW,halfH=halfW*.62){
 c.position.set(...eye)
 const v=new V(...target)
 c.fov=360/pi*Math.atan(Math.max(halfH,halfW/c.aspect)/v.distanceTo(c.position))
 c.updateProjectionMatrix();c.lookAt(v);c.updateMatrixWorld()
}
const surface=(object,x=0,y=0,z=0)=>({object,focus:object.localToWorld(new V(x,y,z))})
const labels=new Map(),sheet=new T.PlaneGeometry()
function sign(b,text,x,y,z,w,h,color='#ffdd77'){
 if(typeof document==='undefined')return
 const key=text+color
 if(!labels.has(key)){
  const canvas=document.createElement('canvas')
  canvas.width=480;canvas.height=144
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#11232c';ctx.fillRect(0,0,480,144)
  ctx.fillStyle=ctx.strokeStyle=color
  ctx.lineWidth=4;ctx.strokeRect(3,3,474,138)
  ctx.font='900 136px Arial, sans-serif';ctx.textAlign='center'
  ctx.fillText(text,240,120,447)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  labels.set(key,new T.MeshBasicMaterial({map}))
 }
 const label=new T.Mesh(sheet,labels.get(key))
 label.position.set(x,y,z);label.scale.set(w,h,1)
 b.group.add(label)
}
// Buildings and lane paint pass both cars at the same road speed.
function roadway(root,mountain){
 const road=build(root,(box,b)=>{
  box(0,-.14,-61,64,.26,198,mountain?0xc5d5d1:0x516570,5)
  box(0,-.066,-61,11,.13,198,mountain?0x69767a:0x53636b,4)
  for(const d of [-1,1]){
   box(4.92*d,.005,-61,.1,.01,198,ice)
   box(5.52*d,.54,-61,.18,.25,198,steel)
   for(let k=0;k<26;k++){
    const z=24-7*k,r=rand(29+d,k)
    box(5.52*d,.43,z,.14,.86,.16,ink)
    box(5.52*d,.79,z,.18,.18,.16,d===1?yellow:signal,-2)
    if(d===1)box(0,.005,z,.11,.012,3,0xf4c464)
    if(mountain){
     if(k%2===0)b.add('pine',d*(7+r*2),-.3,z,.1*k,.68+.62*r)
     box(d*20,-.72,z,19,8+9*r,10,0x667578,7,0,d*.42)
     box(d*20,3.54+4.5*r,z,21,.95,10,ice,-1,0,d*.42)
    }else{
     if(k%3===0)b.add('streetlight',6.45*d,0,z,-d*pi*.5)
     if(k%2===0){
      const h=10+26*r
      box(18*d,h/2,z,15,h,13,ice,k%3)
      box(10*d,1.9,z,1.4,3.8,12,0x3b5058,8)
      box(9.9*d,4,z,2,.3,13,k%3?yellow:ice)
     }
    }
   }
  }
 })
 return road
}
function luggage(parent,x,y,z,code='U48'){
 const cargo=group(parent,x,y,z)
 build(cargo,(box,b)=>{
  box(0,.28,0,1.1,.55,.47,yellow)
  box(0,.546,0,1.14,.078,.51,0xffd14e)
  box(0,.45,0,1.11,.024,.48,ink)
  for(const d of [-1,1]){
   box(.444*d,.29,0,.064,.59,.52,ink)
   box(.444*d,.413,.276,.09,.129,.03,steel)
   box(.444*d,.418,.298,.055,.069,.02,ink)
  }
  sign(b,code,0,.24,.244,.618,.309,'#fff6cb')
 })
 return cargo
}
function post(parent,correct){
 const van=group(parent)
 model(van,'van',0,0,-2.7,pi)
 shadow(van,0,-2.7,1.26,3.3)
 luggage(van,0,.85,.35,correct?'U48':'P26')
 build(van,(box,b)=>{
  box(0,.799,.33,1.73,.099,.76,ink)
  for(const d of [-1,1]){
   box(.79*d,.961,.32,.069,.36,.68,steel)
   box(.79*d,.85,.703,.15,.28,.068,signal,-2)
  }
  box(0,.622,.702,1.23,.35,.041,ink)
  sign(b,'LUMA    POST',0,1.87,.055,1.39,.34,'#f1eed1')
  sign(b,correct?'LU 407':'LU 704',0,.622,.728,1.2,.339)
 })
 return van
}
function chase(root){
 const road=roadway(root,false),van=post(root,true),other=post(root,false)
 const truck=group(root)
 model(truck,'truck',0,0,-4,pi)
 shadow(truck,0,-4,1.45,4.86)
 const lane=build(root,(box)=>{
  box(0,.013,0,3.88,.012,12,0x52616a,4)
  for(let i=0;i<2;i++){
   box(0,.022,3-4*i,.16,.005,1.58,ice)
   for(const d of [-1,1])box(.225*d,.022,2.57-4*i,.12,.005,.94,ice,-1,d*.57)
  }
 })
 const dashboard=group(root)
 const cradle=build(dashboard,(box,b)=>{
  box(.023,-.049,.17,.176,.022,.148,0x33434a)
  box(.023,.004,.121,.136,.13,.038,steel)
  for(const d of [-1,1]){
   box(.023+d*.063,-.016,.178,.019,.082,.096,ink)
   box(.023+d*.064,-.016,.228,.016,.062,.006,yellow)
  }
  for(let i=0;i<13;i++)box(.023+i*.012,-.041,.297,.011,.017,.044,steel)
 })
 const horizon=build(root,(box,b)=>{
  for(let i=-5;i<=5;i++)box(i*8,0,-49,7,21+14*rand(97,i),7,0xd5e1df,1)
  box(0,5.7,-22,17,.79,7,steel)
  for(const d of [-1,1])box(d*5.78,2.77,-22,.67,5.52,5,steel)
  box(0,5.78,-18.38,6.2,1.74,.2,ink)
  sign(b,'AIRPORT',0,5.77,-18.23,5.21,1.58,'#e4edd1')
 })
 build(dashboard,(box,b)=>{
  box(0,-.182,0,2.25,.266,.78,ink)
  box(0,-.074,-.711,2.31,.046,.72,0x395761)
  box(0,-.173,.404,2.25,.15,.035,steel)
  for(const d of [-1,1]){
   box(.77*d,.44,-.273,.064,1.27,.084,ink,-1,0,d*.27)
   box(.27*d,-.15,.405,.32,.105,.037,ink)
   for(let j=0;j<4;j++)box(.27*d,-.181+j*.024,.427,.3,.008,.008,steel)
  }
 })
 const wiper=build(dashboard,(box)=>{
  box(.318,.028,0,.64,.017,.012,ink,-1,0,.092)
  box(.627,.063,.007,.566,.042,.022,ink)
  box(.627,.075,.019,.55,.006,.006,steel)
  box(.578,.062,.02,.061,.042,.021,yellow)
 })
 wiper.position.set(-.47,-.028,-.252)
 const drops=build(dashboard,(box)=>{
  for(let i=0;i<358;i++){
   const x=rand(1,i)*1.65-.825,y=rand(3,i)*.866
   box(x,y,-.29,.002+rand(8,i)*.005,.009+rand(7,i)*.038,.003,i%2?0xb7d8df:0x7a9da9,-2,0,-.13)
  }
 })
 drops.children[0].raycast=()=>{}
 const handset=group(dashboard)
 model(handset,'radio',0,-.048,.178,0,1.25)
 build(handset,(box,b)=>{
  box(0,.098,.213,.08,.034,.01,ink)
  sign(b,'LU 407',0,.098,.219,.08,.032,'#8affdb')
 })
 const light=build(handset,box=>{
  for(let j=0;j<8;j++)box(-.035+j*.01,.056,.216,.005,.011+.02*rand(53,j),.003,0x49ffc0,-2)
 })
 return ({c,s,id,win,age,u,k,side})=>{
  road.position.z=16*(s.t-1.48)
  van.visible=id!==2;other.visible=id===0;truck.visible=lane.visible=id===2
  dashboard.visible=id===1||id===3;handset.visible=id===3
  drops.visible=wiper.visible=id===1;cradle.visible=id===3;horizon.visible=id===2
  van.position.set(0,0,-7-k*.33*Math.sin(s.t*2))
  dashboard.position.set(0,1.21,.28)
  if(id===0){
   van.position.set(side*1.43,0,-.35+.43*u)
   other.position.set(-side*1.43,0,.28-.54*u-9*win)
   shot(c,[side*win*1.32,1.26+.07*k*u,6.7-.38*u],[side*win*1.41,1,0],3.25-.97*win,1.75)
   return [surface(van,0,.67,.73),surface(other,0,.67,.73)]
  }
  if(id===1){
   van.position.z=-5+.71*u
   const sweep=Math.sin(pi*clamp(age/.69))
   drops.position.y=-.102*k*u
   wiper.rotation.z=.19+1.62*sweep
   drops.visible=age<.18
   shot(c,[.04,1.54,.98],[0,1.37,0],.645,.36)
   return [surface(wiper,.588,.066,.021)]
  }
  if(id===2){
   truck.position.set(-side*1.97,0,-1+2*u+11*win)
   lane.position.set(side*1.98,0,0)
   shot(c,[side*2*win,3.75,8-3*win],[side*1.89*win,.62,-1-3*win],5,3.36)
   return [surface(lane,0,.02,.22),surface(truck,0,1.7,0)]
  }
  handset.position.set(.023,.007*Math.sin(pi*win),.004*win)
  handset.rotation.z=-.03*Math.sin(pi*win)
  light.visible=age>=0&&(k===0||Math.sin(age*17)>.12)
  shot(c,[.103,1.327,.862],[.002,1.263,.45],.148,.138)
  return [surface(handset,0,.065,.2)]
 }
}

function freight(root){
 build(root,(box,b)=>{
  box(0,-.11,0,250,.2,250,0x99a1a1,5)
  box(0,0,-1.8,165,.01,.12,yellow)
  box(0,0,-16,162,.01,.19,ice)
  for(const d of [-1,1]){
   box(32*d,4.63,-28,23,9.4,27,0x8ca1a7,8)
   box(32*d,4,-14.33,18,8,.3,ink)
   for(let j=0;j<7;j++)b.add('cone',d*3.72,0,-1-j*1.88)
  }
  b.add('windsock',-10,0,-12)
  b.add('forklift',7,0,-4,-.65)
  b.add('worker',-1.66,0,-.53,.53)
 })
 const plane=group(root)
 model(plane,'airplane',0,0,0)
 build(plane,box=>{
  for(const d of [-1,1]){
   box(d*.81,.66,-1,.106,.86,.136,steel)
   box(d*.81,.23,-1,.31,.46,.417,ink)
  }
  box(0,.8,6.27,.114,1.18,.186,steel)
  box(0,.23,6.27,.31,.46,.417,ink)
 })
 shadow(plane,0,0,4.3,10.8)
 const trolley=group(root)
 for(const d of [-1,1])model(trolley,'cart',d*.755,0,0,pi/2,1.26)
 build(trolley,box=>box(0,1.17,0,2.78,.049,.94,steel))
 const cargo=luggage(trolley,-.686,1.196,0)
 const bag=model(trolley,'bag',.686,1.196,0,0,1.97)
 shadow(trolley,0,0,1.53,.68)
 return ({c,id,u,k,win})=>{
  const loading=id===4
  plane.position.set(loading?-3:-1.8+3.3*k*u,0,loading?-15:-18+1.4*u)
  plane.rotation.y=loading?.83:.65+.3*k*u
  trolley.position.x=loading?-.32+.58*k*u+2.65*win:6
  if(loading){
   shot(c,[.44-.66*k*u,1.89,3.62],[0,1.32,0],1.81,1.28)
   return [surface(cargo,0,.27,.244),surface(bag,0,.18,0)]
  }
  shot(c,[2.63,2.16,3.47],plane.position.clone().add(new V(0,2.47,0)).toArray(),13.4-2*win,7.66-2.96*win)
  return [surface(plane,0,2.12,.5)]
 }
}
const crag=new T.DodecahedronGeometry(1,0)
const slate=new T.MeshPhongMaterial({color:0x4c514f,flatShading:true})
function rock(parent,x,y,z,r){
 const o=new T.Mesh(crag,slate)
 o.scale.set(r,r*.83,r*.94);o.position.set(x,y,z);parent.add(o)
 return o
}
// The actor is a baked mesh. Identify complete sleeve and hand components by
// their centres so raising the arm does not pull the jacket or helmet along.
function reach(worker){
 const g=worker.geometry=worker.geometry.clone(),index=g.index.array
 worker.userData.local=true
 const {position:p,normal:n}=g.attributes,arm=[]
 for(let start=0,high=0,i=0;i<=index.length;i+=3){
  if(i===index.length||Math.min(index[i],index[i+1],index[i+2])>high){
   let x=0,y=0
   for(let j=start;j<=high;j++){x+=p.getX(j);y+=p.getY(j)}
   const count=high-start+1
   if(count>5&&x/count<-.19&&y/count>.68)
    for(let j=start;j<=high;j++)arm.push([j,p.getY(j)-1.32,p.getZ(j),n.getY(j),n.getZ(j)])
   start=high+1
  }
  high=Math.max(high,index[i],index[i+1],index[i+2])
 }
 worker.frustumCulled=false
 return angle=>{
  const c=Math.cos(angle),s=Math.sin(angle)
  for(const [j,y,z,ny,nz] of arm){
   p.setXYZ(j,p.getX(j),1.32+y*c+z*s,z*c-y*s)
   n.setXYZ(j,n.getX(j),ny*c+nz*s,nz*c-ny*s)
  }
  p.needsUpdate=n.needsUpdate=true
  const y=.791-1.32,z=.225
  return worker.localToWorld(new V(-.25,1.32+y*c+z*s,z*c-y*s))
 }
}
function pass(root){
 roadway(root,true)
 const bus=group(root)
 model(bus,'bus',0,0,-5.5)
 shadow(bus,0,-5.5,1.64,6.65)
 const lamps=build(bus,box=>{
  for(const d of [-1,1])box(.931*d,.797,.027,.474,.183,.039,yellow,-2)
 })
 const rubble=group(root)
 const boulder=rock(rubble,0,0,0,1.083)
 for(let i=0;i<18;i++){
  const n=rand(11,i)
  rock(rubble,1.8+3.5*rand(12,i),.28*n,1.34-2.8*rand(14,i),.11+.52*n)
 }
 const stream=group(root)
 build(stream,(box,b)=>{
  box(0,.025,0,10.95,.065,2.17,0x468793,5,.22)
  for(let i=0;i<15;i++){
   const z=.125*i-.882
   box(0,.059+i*.0005,z,10.95,.009,.184,i%4?0x5d959f:0xa0b9b3,5,.22+.02*Math.cos(i))
  }
  for(let i=0;i<4;i++)b.add('cone',i-2,.01,-2.8)
  b.add('truck',3.88,0,-6.2)
 })
 const foam=build(stream,box=>{
  for(let i=0;i<78;i++){
   const x=rand(3,i)*10-5
   box(x,.097,-.22*x-.92+rand(6,i)*1.84,.086+rand(23,i)*.42,.008,.029,i%3?0xa4d6e3:ice,-2,.22)
  }
 })
 const worker=model(stream,'worker'),lift=reach(worker)
 const line=build(stream,box=>box(0,0,0,.028,.028,1,yellow,-2))
 const rope=model(stream,'rope')
 const crossing=group(root)
 build(crossing,(box,b)=>{
  for(const d of [-1,1]){
   box(d*2.13,.76,0,.36,1.52,.39,ink)
   box(d*2.13,1.31,0,.43,.43,.43,yellow)
   b.add('cone',d*2.8,0,.86)
  }
  b.add('guard',-2.89,0,-.14)
 })
 const arm=build(crossing,box=>{
  box(2.13,0,0,4.37,.276,.103,ice)
  for(let j=0;j<11;j++)box(.114+.393*j,0,.064,.189,.28,.042,signal,-2,0,-.41)
  box(0,0,.075,.35,.33,.22,ink)
 })
 arm.position.set(-2.13,1.32,.264)
 const stop=group(root)
 const family=group(stop)
 const adult=model(family,'commuter',-.23,0,0,-.59)
 const daughter=model(family,'courier',.24,0,.061,-.71,.74)
 model(family,'suitcase',.58,0,.064,-.32,.76)
 shadow(family,0,0,.88,.37)
 build(stop,(box,b)=>{
  box(-1.41,1.19,.021,.84,2.13,.051,ink)
  for(const d of [-1,1])box(-1.41+.451*d,1.18,.031,.059,2.19,.058,yellow)
  for(let j=0;j<3;j++)box(-1.41,.126+.142*j,.285-.087*j,.88,.147,.46-.124*j,steel)
  b.add('worker',2.26,0,-.37,-.99)
 })
 return ({c,id,u,k,age,win})=>{
  rubble.visible=id===0;stream.visible=id===1;crossing.visible=id===2;stop.visible=id===3
  bus.visible=id!==1
  lamps.visible=id===0&&age>=0&&(k===0||Math.cos(13*age)>.03)
  if(id===0){
   const brake=age>=0?Math.max(0,age-.26*(1-Math.exp(-age/.26))):0
   bus.position.set(-.85,0,-4.79+1.34*(2.5*u-brake))
   const roll=ease(u*1.5)
   boulder.position.set(2.96-2.29*roll,.83+.23*k*Math.abs(Math.sin(roll*7)),.5)
   boulder.rotation.z=roll*2.66
   shot(c,[-2.18,2.12,5.54],[0,1.35,-1.64],3.9,2.57)
   return [surface(bus,0,1.72,0)]
  }
  if(id===1){
   const safe=ease((age-.38)/.74),toss=clamp(age/.41)
   worker.position.set(-.48+1.3*u,-.28+.297*safe,1.61*safe)
   worker.rotation.set(-.78*(1-safe),-.15,.51*(1-safe))
   foam.position.x=.28*k*Math.sin(7*u)
   line.visible=rope.visible=age>=0
   const start=new V(-.56,.6,3.76),grasp=lift(1.22+.29*k*Math.sin(12*u)*(1-toss)-.45*safe)
   rope.position.lerpVectors(start,grasp,toss);rope.position.y+=1.02*Math.sin(toss*pi)-.16
   rope.rotation.z=toss*4
   const dir=rope.position.clone().add(new V(0,.18,0)).sub(start)
   line.position.copy(start).addScaledVector(dir,.5)
   line.scale.z=dir.length();line.quaternion.setFromUnitVectors(new V(0,0,1),dir.normalize())
   shot(c,[.63,1.87,4.27],[0,.54+.48*safe,.06+1.34*safe],1.41,1.2)
   return [surface(worker,0,1.19,.096)]
  }
  if(id===2){
   bus.position.set(.014,0,-4+2*u+3.72*ease((age-.37)/1.26))
   arm.rotation.z=1.52*win
   shot(c,[1.23,1.95,6.4],[0,1.43,0],3.4,2.41)
   return [surface(arm,2.13,0,.077)]
  }
  bus.position.set(-2.646,0,1.54)
  const boarding=ease(age/1.45)
  family.position.set(.47-1.93*boarding,.52*boarding,.89-.78*boarding)
  family.rotation.y=-.41*boarding
  family.visible=boarding<1
  adult.position.y=.071*Math.abs(Math.sin(boarding*10));daughter.position.y=.05*Math.abs(Math.sin(boarding*12))
  shot(c,[.46,1.46,4.49],[-.24,1,.64],2.16,1.46)
  return [surface(family,-.21,1.1,0)]
 }
}
function depot(root){
 model(root,'desk')
 model(root,'radio',.31,.796,-.13,-.29)
 const paper=model(root,'manifest',-.119,.814,.189)
 paper.rotation.x=-pi/2
 const stamp=model(root,'stamp')
 const sealed=build(root,(box,b)=>{
  sign(b,'MIREN   48',-.119,0,0,.175,.055,'#ff9873')
 })
 sealed.rotation.x=-pi/2
 sealed.position.set(0,.849,.036)
 return ({c,age})=>{
  const close=ease(age/.44)-ease((age-.61)/.51)
  stamp.position.set(.136-.255*close,.79+.063*close+.179*Math.sin(close*pi),.067-.031*close)
  stamp.rotation.y=-.3+.3*close
  sealed.visible=age>=.44
  shot(c,[.112,1.418,.426],[0,.846,.017],.314,.251)
  return [surface(stamp,0,.121,0)]
 }
}
export function convoy(w,s,swarm=[],dt=0){
 const slots=frames[s.m]
 const id=s.m===1&&s.t>=27.85?5:slots.findIndex(p=>s.t>=p.birth&&s.t<p.end)
 if(id<0)return []
 if(!w.convoy||w.convoy.owner!==w.scene||w.convoy.m!==s.m){
  const scene=new T.Scene(),c=new T.PerspectiveCamera(55,1,.055,184)
  const fog=s.m===7?0xacc2cb:0x94b0bf
  scene.background=new T.Color(fog);scene.fog=new T.FogExp2(fog,s.m===7?.035:.015)
  const sun=new T.DirectionalLight(0xffe8bd,2.26)
  sun.position.set(-7,11,4);scene.add(sun,new T.HemisphereLight(0xe7f6ff,0xb2c9d2,1.83))
  w.convoy={owner:w.scene,m:s.m,scene,c,shots:{},hit:{}}
 }
 const r=w.convoy,{scene,c}=r
 const make=s.m===1?id<4?chase:freight:id<4?pass:depot
 if(!r.shots[make.name]){
  const root=group(scene)
  r.shots[make.name]={root,play:make(root)}
 }
 const cut=r.shots[make.name]
 for(const shot of Object.values(r.shots))shot.root.visible=shot===cut
 const p=swarm[0],slot=slots[id],u=(s.t-slot.birth)/(slot.end-slot.birth)
 const age=r.hit[id]!=null?s.t-r.hit[id]:s.combat?.resolved?.[id]===1?1.73:-1
 c.aspect=w.c.aspect
 const side=rand(s.seed,id+37)<.5?-1:1
 const picks=cut.play({c,s,id,u,k:w.opt.reduce?0:1,win:ease(age/.71),age,side})
 scene.updateMatrixWorld()
 w.cut={scene,c}
 w.r?.render(scene,c)
 return p?picks.map((target,i)=>({...p,...target,wrong:i!==0})):[]
}
export function react(w,s,p,ok){
 if(ok&&w.convoy&&p?.serial!=null)w.convoy.hit[p.serial]=s.t
}
