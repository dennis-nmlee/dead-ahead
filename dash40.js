// The radio is clipped to the centre console. Its mounting plate, camera and
// windscreen move as a unit through the underpass alongside the Luma viaduct.
import * as T from './three.js'
import {postalVan} from './van40.js?v=40'
import {Block,prop} from './graphics.js?v=36'
import {ease,rand} from './routes.js?v=36'
const V=T.Vector3,ink=0x15222e,concrete=0x868787,metal=0x93a6af
const lane=d=>9*Math.sin(.024*d)-.4*Math.sin(.062*d)
const yaw=d=>-Math.atan((lane(d+1)-lane(d-1))*.5)
const push=(g,d,off=0)=>{g.position.set(lane(d)+off,0,-d);g.rotation.y=yaw(d)}
const shadow=new T.CircleGeometry(1,24).rotateX(-Math.PI/2)
const matte=new T.MeshBasicMaterial({color:0x06151d,depthWrite:false,transparent:true,opacity:.68})
function wheels(o,x,z,center=0){
 const m=new T.Mesh(shadow,matte)
 m.scale.set(x,1,z);m.position.set(0,.028,center);o.add(m)
}
const S=(t,a,b)=>ease((t-a)/(b-a))
function build(scene,c,radio){
 scene.fog=new T.FogExp2(0x819eac,.014)
 scene.background=new T.Color(0xadc9d9)
 c.far=190
 const frame=new T.Group(),road=new Block(),trim=new Block()
 const box=road.box.bind(road)
 const sides=[-1,1]
 for(let i=-2;i<80;i++){
  const d=i*8,x=lane(d),next=lane(d+8),a=yaw(d),under=i>=11&&i<=21
  road.strip(x,0,-d,next,0,-d-8,12.2,0x404952,4)
  for(const dir of sides){
   road.strip(x+dir*1.76,.008,-d,next+dir*1.76,.008,-d-8, .086,0xc6c1a6)
   road.strip(x+dir*5.06,.009,-d,next+dir*5.06,.009,-d-8,.11,0xead39d)
   box(x+dir*5.79,.36,-d,.54,.72,8.37,concrete,6,a)
   box(x+dir*5.56,.61,-d,.12,.097,8.4,metal,6,a)
   box(x+dir*5.45,.51,-d,.08,.095,.54,0xffb03f,-2,a)
   if(under){
    box(x+dir*5.76,2.82,-d,.73,5.95,8.42,ink,6,a)
    box(x+dir*5.32,1.86,-d,.08,.19,8.4,0xff9220,-2,a)
    box(x+dir*3.84,5.06,-d,.24,.11,4.8,0xffedbe,-2,a)
   }else if(i%3===0)road.add('streetlight',x+dir*5.83,.33,-d,a+(dir>0?0:Math.PI))
   if(dir===1&&i>23)continue
   const height=14+rand(i+19,dir+31)*48
   box(x+dir*(18+5*Math.sin(i*.56)),height*.5-3,-d,11,height,7.96,0x7e959d,i&3)
   if(!under&&i%4===0)road.add('tree',x+dir*8.7,-1,-d,.6,.92)
  }
  if(under)box(x,5.28,-d,13,.35,8.54,0x2b3744,6,a)
  if(i===11||i===22||i===39||i===48){
   box(x,6,-d,28,1.35,7.6,concrete,6,a)
   for(const dir of sides)box(x+dir*7,2.9,-d,1.3,6,5.32,concrete,6,a)
   if(i!==22)road.plane(i===11?'LUMA   /   04':'AIRPORT   ↗',x,5.95,-d+4.04,5.44,a)
  }
  if(i>25&&i%2===0)box(65+rand(i,51)*30,5,-d,16,10+rand(i,67)*51,13,0x98aeb2,i&3)
 }
 box(40,-4,-278,79,.4,710,0x4589a2,10)
 scene.add(road.finish(),frame)
 const van=postalVan()
 wheels(van,1.32,2.95,-2.61)
 scene.add(van)
 const traffic=['taxi','truck','car','taxi'].map((key,i)=>{
  const o=prop(key);o.rotation.y=Math.PI
  const vehicle=new T.Group();vehicle.add(o);scene.add(vehicle)
  wheels(vehicle,1.23,i===1?4:2.43)
  return vehicle
 })
 const panel=trim.box.bind(trim)
 panel(0,.913,-.77,2.38,.39,.56,ink,11)
 panel(0,1.109,-.77,2.28,.014,.55,0x27323c,6)
 panel(0,1.124,-.83,2.28,.02,.079,0x0f1c27)
 for(const d of sides){
  for(let i=0;i<12;i++)panel(.41*d,.955+i*.011,-.48,.25,.005,.028,0x080e16)
  panel(d*1,1.51,-.81,.102,1.39,.099,ink,11,0,.19*d)
  panel(d*.913,1.58,-.812,.031,1.27,.076,metal,6,0,.19*d)
 }
 panel(0,1.985,-.56,2.4,.11,.98,ink,11)
 panel(-.32,1.814,-.595,.269,.093,.038,ink,11)
 panel(-.32,1.814,-.572,.242,.071,.009,0x7093a3)
 panel(-.32,1.889,-.598,.029,.11,.026,ink)
 panel(.15,1.157,-.621,.066,.18,.08,ink,11)
 panel(.15,1.238,-.616,.14,.071,.046,metal,6)
 frame.add(trim.finish(),radio)
 radio.rotation.x=1.32
 radio.position.set(.15,1.217,-.58)
 const arm=new Block()
 arm.box(.414,0,0,.828,.013,.015,ink)
 arm.box(.94,0,0,.643,.028,.021,ink)
 const wiper=arm.finish();frame.add(wiper);wiper.position.set(-.799,1.132,-.95)
 const dashLight=new T.PointLight(0xffbe71,.32,1.2,1.3)
 frame.add(dashLight);dashLight.position.set(.39,1.66,-.21)
 return (s,t,k)=>{
  const hit=s.at[20]??s.answer40??18.5
  const glance=S(t,4.94,7.95)*(1-S(t,hit+.36,hit+3.05))
  const d=12+t*11.8-15*Math.sin(.48*t)+40*S(t,0,6)
  const dist=13+2.85*Math.cos(t*.74)-6*S(t,3.55,5.66)*(1-S(t,6.8,10))+1.97*Math.sin(t*1.17)
  const across=3.28*S(t,1.07,3.67)*(1-S(t,5.71,8.96))-3.34*S(t,15.4,17.95)*(1-S(t,22,25.18))
  const offset=3.29*S(t,1.77,4.47)*(1-S(t,6.71,9.7))-3.25*S(t,16.9,19.72)*(1-S(t,23.3,25.8))
  push(van,d+dist,across)
  push(frame,d,offset)
  van.position.y=.011*Math.sin(t*8.23)*k
  frame.position.y=.008*k*Math.sin(t*10.7)
  frame.rotation.z=-k*.036*Math.sin(d*.024)
  // Leave room for the trailer to clear the van before either car
  // merges back. The second taxi prompts the later pass on the left.
  for(let i=0;i<4;i++)push(traffic[i], [46,85,207,182][i]+[5.7,6.1,5.2,5.6][i]*t,[-3.37,0,3.36,0][i])
  for(const l of van.userData.lamps.children)l.material.emissive.setHex(dist<9?0xff1601:0x43110d)
  wiper.rotation.z=.025+k*.432*Math.sin(Math.PI*Math.min(1,(t%4.03)/1.06))**2
  frame.updateMatrixWorld(true)
  const eye=frame.localToWorld(new V(.045+glance*.086,1.419-.119*glance,-.157*glance))
  const target=radio.localToWorld(new V(0,.05,-.002))
  const direction=van.position.clone().add(new V(0,.2,0)).sub(eye).normalize()
  direction.lerp(target.sub(eye).normalize(),.89*glance)
  c.position.copy(eye);c.lookAt(eye.clone().add(direction))
  c.rotateZ(k*(-.032*Math.sin(.024*d)+glance*.042))
  c.fov=(c.aspect<.82?83:51)-glance*(c.aspect<.82?18:8)+k*4*Math.sin(.48*t)
 }
}
export {build as underpass}
