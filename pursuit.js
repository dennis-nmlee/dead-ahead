import {corners,parcelBay} from './cargo49.js?v=49'
// Luma loading bay. The door hinges, case, security tag and route slip
// share the van's frame. Nothing rides outside the vehicle.
import * as T from './three.js'
import {at,ease,clamp} from './routes.js?v=36'
import {Block} from './graphics.js?v=49'
import {makePorter,reaction,cabin} from './opening41.js?v=49'
import {postalVan} from './van40.js?v=40'
const V=T.Vector3,flat=new T.PlaneGeometry()
const ink=0x16232a,metal=0x9fa5a3
const mats=new Map()
function print(root,text,x,y,z,w,h){
 if(!mats.has(text)){
  const c=document.createElement('canvas');c.height=288;c.width=Math.round(288*w/h)
  const g=c.getContext('2d'),W=c.width,H=c.height
  const tag=text==='19',ticket=text==='BELLAC'
  g.fillStyle=tag?'#9cdfcd':ticket?'#eadfc6':'#e9a42c'
  g.fillRect(0,0,W,H)
  if(tag){
   g.fillStyle='#276465';g.fillRect(0,0,W,41)
   g.fillStyle='#f0f0d7';g.font='bold 24px monospace';g.textAlign='center'
   g.fillText('LUMA POST',W/2,30,W*.96)
   g.fillStyle='#34837c';g.fillRect(12,219,W-24,3)
  }
  g.fillStyle='#132426';g.font='900 '+(tag?174:ticket?106:226)+'px Arial,sans-serif'
  g.textAlign='center';g.fillText(text,W/2,tag?205:ticket?222:220,W*.93)
  if(tag||ticket){
   if(ticket){g.fillStyle='#24404b';g.fillRect(0,0,W,66);g.fillStyle='#efecda';g.font='bold 44px monospace';g.fillText('LUMA  /  POST',W/2,49,W*.92)}
   g.fillStyle='#223239'
   for(let i=0;i<W*.8;i+=6)g.fillRect(W*.1+i,236,1+i%5,35)
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mats.set(text,new T.MeshBasicMaterial({map}))
 }
 const p=new T.Mesh(flat,mats.get(text));p.position.set(x,y,z);p.scale.set(w,h,1);root.add(p)
 return p
}
function build(world){
 const rack=new T.Group(),van=postalVan({open:true}),crate=new T.Group()
 const b=new Block(),hold=new Block()
 // Secured parcels, low against the bulkhead. Keep the walking space clear.
 for(let i=0;i<5;i++){
  const d=i%2?1:-1,level=Math.floor(i/2)
  hold.box(d*.336,.847+level*.366,-1.38,.626,.36,.58,i%3===0?0x8b6948:0xb18e64,9)
  hold.box(d*.336,.847+level*.366,-1.38,.084,.363,.587,0xd6b786)
  hold.box(d*.336-.13,.91+level*.366,-1.086,.153,.082,.007,0xe7ded0)
 }
 parcelBay(hold)
 rack.add(van,crate,hold.finish())
 b.box(0,.97,-.501,1.11,.54,.576,0xe69e24,12)
 b.box(0,.704,-.501,1.135,.067,.59,ink)
 b.box(0,1.189,-.501,1.145,.046,.605,ink)
 b.box(0,1.252,-.501,1.14,.092,.60,0xf2ac28,12)
 b.box(0,1.306,-.492,.296,.049,.061,ink)
 for(const d of [-1,1]){
  for(let n=0;n<4;n++)b.box(d*(.235+n*.056),.943,-.209,.022,.354,.019,0xf3b03e)
  b.box(.441*d,.988,-.502,.062,.633,.626,ink)
  b.box(.441*d,1.159,-.178,.097,.149,.035,metal,6)
  b.box(.441*d,1.158,-.157,.067,.089,.016,ink)
  b.box(.441*d,1.14,-.143,.045,.036,.018,0x859099)
  for(const h of [.783,1.283])b.box(.441*d,h,-.176,.031,.019,.028,0x5e6161)
  b.box(.116*d,1.302,-.491,.039,.064,.072,ink)
 }
 b.box(-.335,1.278,-.169,.039,.147,.035,ink)
 b.box(-.335,1.237,-.12,.064,.037,.035,metal)
 corners(b,0,.669,-.501,2.16)
 crate.add(b.finish())
 const mark=print(crate,'U48',0,.953,-.208,.39,.169)
 const dest=print(crate,'BELLAC',.31,1.013,-.171,.215,.125)
 dest.rotation.z=-.048
 const badge=print(crate,'19',-.335,1.075,-.116,.199,.321)
 badge.rotation.z=-.056
 // A badge on a lanyard catches the air from the first shutter.
 const back=new T.Mesh(flat,new T.MeshBasicMaterial({color:0x337475}))
 back.position.z=-.003;back.rotation.y=Math.PI;badge.add(back)
 const spot=new T.PointLight(0xffdaa7,.9,2.2,1.6)
 spot.position.set(.23,1.964,-.26);rack.add(spot)
 // Taper the shadow at the chassis edges, with denser contact at each tyre.
 const pool=new T.Mesh(new T.PlaneGeometry(3.18,7.15),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;void main(){
   vec2 d=abs(p);float body=(1.-smoothstep(.78,1.52,d.x))*(1.-smoothstep(2.23,3.19,d.y));
   float wheel=length((d-vec2(.886,1.706))*vec2(1.3,.91));
   float rim=1.-smoothstep(.056,.374,wheel);
   gl_FragColor=vec4(.015,.034,.048,.53*body+.42*rim);
  }`
 }))
 pool.rotation.x=-Math.PI/2;pool.position.set(0,.039,-2.58);rack.add(pool)
 world.scene.add(rack)
 return {porter:makePorter(world),seat:cabin(world.scene),scene:world.scene,rack,van,crate,mark,badge,dest,reg:van.userData.plate,spot}
}
const gate=(t,a,b)=>ease((t-a)/(b-a))
// Yan arrives on foot and bends in to check the load before the shutters
// swing shut. The van only moves after both doors have latched.
const bay=11.1
export function blocking(s){
 const {t}=s
 const depart=1.09*gate(t,19.75,21.6)+.76*Math.max(0,t-24.9)**2
 const rear=bay+depart/1.86
 const origin=new V(...at(s,rear)),tail=new V(...at(s,rear+.35)).sub(new V(...at(s,rear-.35))).normalize()
 const right=new V(-tail.z,0,tail.x)
 origin.addScaledVector(right,.35)
 return {origin,tail,right}
}
export function streetLens(s,reduce){
 const {origin,tail,right}=blocking(s),t=s.t,k=reduce?0:1
 const start=blocking({...s,t:0}).origin
 const approach=1-gate(t,-1.3,5.35),inspect=gate(t,6.25,12.2),read=inspect*(1-gate(t,16.9,18.38))
 const close=gate(t,17.94,20.11),trip=gate(t,18.8,20.03)*(1-gate(t,26.19,27.56))
 const chase=gate(t,25.14,30)
 const slide=k*.49*gate(t,13.18,16.84)*(1-gate(t,17.1,19.3))
 const dist=3.34+6.34*approach+.90*(1-inspect)-.006*t
 const cam=start.clone().addScaledVector(tail,-dist).addScaledVector(right,-.55*read+.88*slide-.75*close+k*(-1.09*approach+.106*Math.sin(t*1.04)))
 cam.z=start.z+dist
 cam.y=1.53-.37*read-.34*trip-.53*chase+k*(.02*Math.sin(t*1.08)+.035*approach*Math.cos(t*10))
 const look=origin.clone().addScaledVector(right,-.14*read+.46*slide-1.14*trip-.08+.34*chase)
 look.y=1.035+.23*approach+.071*read+.24*close-.39*trip-.66*chase
 const {assist,film,age,rise,hold}=reaction(s)
 const pull=assist?gate(age,0,.72)*hold:0,track=film?gate(age,0,.83)*hold:0
 const enter=gate(t,26.32,27.59),sit=gate(t,27.68,29.05)
 const drop=gate(t,20.18,20.95)*(1-rise)
 cam.x+=trip*(-.27-.36*pull+.77*track)+enter*(.83-1.49*(1-sit))
 cam.y+=.138*trip-.35*pull*drop+.46*chase-.02*sit-k*.22*Math.sin(Math.PI*sit)
 cam.z-=assist?1.28*gate(age,0,.93):0
 look.addScaledVector(right,trip*(.19-.43*pull+.97*track))
 look.addScaledVector(right,.97*enter*(1-sit))
 look.y+=trip*(.24-.41*drop+.32*pull*rise+.31*track)+.47*chase
 const f=gate(t,3,6)*(1-close)
 return {pos:cam.toArray(),look:look.toArray(),roll:k*(.018*Math.cos(t*.9)+.013*trip*Math.sin(t*2.08)-.082*Math.sin(Math.PI*sit)),fov:79-6*f-6*read+10*trip-6*pull-18*track+4*chase,wideFov:48-12*f-11*read+6*trip}
}
export function pursuit(world,s,swarm,items){
 const a=world.pursuit?.scene===world.scene?world.pursuit:world.pursuit=build(world)
 const {t}=s,{origin,tail,right}=blocking(s),{actor}=a.porter
 a.rack.position.copy(origin)
 a.rack.rotation.y=Math.atan2(-tail.x,-tail.z)
 const shut=gate(t,18.1,19.66)
 a.van.userData.shut(shut)
 a.crate.visible=shut<1
 const age=t-(s.at?.[5]??99),shake=age>0?Math.exp(-1.24*age)*Math.sin(age*6.1):0
 a.spot.intensity=(1.34+(world.opt.reduce?0:.34*shake))*(1-shut)
 a.badge.rotation.y=world.opt.reduce?0:shake*.38
 a.badge.rotation.z=-.056+(world.opt.reduce?0:.035*Math.sin(t*4.42))
 const braking=t>19.42&&t<20||t>21.15&&t<25
 a.van.userData.lamps.traverse(o=>{if(o.material?.emissive)o.material.emissive.setHex(braking?0xff3111:0x370603)})
 const stop=blocking({...s,t:0})
 const chest=a.porter.update(s,stop,world.c)
 const seat=world.c.position.clone()
 seat.y=0
 seat.x+=1.49*(1-gate(t,27.68,29.05))
 a.seat(t,seat,world.opt.reduce)
 a.rack.updateMatrixWorld();actor.updateMatrixWorld()
 const pts=[],expose=(e,object,label)=>({...e,object,focus:label.getWorldPosition(new V()),stunt:true})
 for(const p of swarm)pts.push(expose(p,[a.crate,a.badge,a.dest,a.reg][p.serial],[a.mark,a.badge,a.dest,a.reg][p.serial]))
 for(const item of items)if(item.sceneId===7)pts.push(item.side?{...item,object:a.rack,focus:a.rack.localToWorld(new V(0,1.16,.02)),stunt:true}:{...item,object:actor,focus:chest,stunt:true})
 return pts
}
export const photoCue=[
 'Any order · Tap U48, 19, BELLAC, LU 407|顺序不限 · 点 U48、19、BELLAC、LU 407|次序任揀 · 撳 U48、19、BELLAC、LU 407',
 'Photograph 19|拍下19号|影低19號',
 'Tap BELLAC|点拍 BELLAC|影低 BELLAC',
 'Capture LU 407|拍下 LU 407|影低 LU 407'
]
export const photoNote=[
 'Union case · U48|工会箱 · U48|工會箱 · U48',
 'My old badge|我的旧工牌|我張舊證',
 'Wrong city · Bellac|错送贝拉克|送錯去貝拉克',
 'LU 407 · sent to Pilar|车牌已发给皮拉尔|車牌傳咗畀皮拉爾'
]
