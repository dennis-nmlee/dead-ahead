// Both cars travel over the same measured roads as their passengers. Route
// changes happen beyond the action windows, so a late vote cannot move a van.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=36'
import {rand,ease,clamp,point,speeds} from './routes.js?v=36'
const V=T.Vector3,pi=Math.PI,ink=0x142128,steel=0x617378,signal=0xff4326,amber=0xffae28
const sides=[-1,1]
function mount(parent,o,x=0,y=0,z=0,yaw=0){
 parent.add(o);o.position.set(x,y,z);o.rotation.y=yaw
 return o
}
function build(parent,fn){
 const b=new Block()
 fn(b.box.bind(b),b)
 return mount(parent,b.finish())
}
const plateGeo=new T.PlaneGeometry(),labels=new Map()
function plate(b,text,x,y,z,w,h,back='#14272d',tint='#ffedbf'){
 if(typeof document==='undefined')return
 if(!labels.has(text)){
  const a=document.createElement('canvas');a.width=512;a.height=160
  const pen=a.getContext('2d')
  pen.fillStyle=back;pen.fillRect(0,0,512,160)
  pen.fillStyle=pen.strokeStyle=tint;pen.lineWidth=6;pen.strokeRect(6,6,500,148)
  pen.font='900 134px Arial, sans-serif';pen.textAlign='center';pen.fillText(text,256,128,474)
  const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  labels.set(text,new T.MeshBasicMaterial({map}))
 }
 const o=mount(b.group,new T.Mesh(plateGeo,labels.get(text)),x,y,z)
 o.scale.set(w,h,1)
}
const roadPos=(m,t,route=0)=>new V(...point(m,t,route))
const place=(m,t,d,offset)=>{
 const p=roadPos(m,t,d)
 p.x+=offset
 return p
}
function steer(o,m,t,d,offset=0){
 const p=place(m,t,d,offset),ahead=place(m,t+.13,d,offset)
 o.position.copy(p)
 o.rotation.y=-Math.atan2(ahead.x-p.x,p.z-ahead.z)
 return p
}
function target(object,x,y,z,side=1,safe=true){
 return {object,focus:object.localToWorld(new V(x,y,z)),side,safe}
}
function aim(c,focus,half,base,roll){
 c.lookAt(focus);c.rotateZ(roll)
 c.fov=Math.atan(Math.max(half/c.aspect,base)/c.position.distanceTo(focus))*360/pi
 c.updateProjectionMatrix();c.updateMatrixWorld()
}
// A narrow, low windscreen surround gives the rain and the bends a reference.
// The arch is below the tap area, even as the focal length changes.
function car(scene){
 const cabin=mount(scene,new T.Group())
 build(cabin,box=>{
  box(0,-1.09,-1,2.38,.31,.18,ink,11)
  box(0,-1.035,-1.15,2.52,.095,.33,0x223039,11)
  box(0,-.958,-1.15,2.48,.021,.31,0x17242e)
  for(let i=0;i<3;i++)box(0,-.914+i*.025,-1.056,.921,.01,.033,ink)
  box(0,-.919,-1.036,2.31,.013,.094,0x404e53)
  for(const d of sides){
   box(d*.998,0,-1,.057,2.83,.04,ink,-1,0,d*.068)
   box(d*.966,-.889,-1,.11,.23,.05,0x253039,11)
   box(d*.758,-.939,-.98,.334,.062,.041,ink)
   for(let j=0;j<8;j++)box(d*(.653+j*.031),-.926,-.951,.011,.039,.013,steel)
  }
 })
 const wiper=build(cabin,box=>{
  box(.372,0,0,.744,.018,.017,ink)
  box(.868,0,.021,.713,.039,.019,ink)
  box(.868,.014,.032,.71,.007,.007,steel)
 })
 wiper.position.set(-.708,-.941,-.976)
 return {cabin,wiper}
}
function dashboard(w,s,k){
 const {c,road:{dash:{cabin,wiper}}}=w
 const h=Math.tan(c.fov*pi/360),d=.39
 cabin.position.copy(c.position);cabin.quaternion.copy(c.quaternion)
 cabin.scale.set(h*c.aspect*d,h*d,d)
 const phase=s.m===1?3.78:4.74
 const u=(s.t+phase*.41)%phase
 wiper.rotation.z=.035+k*.326*Math.sin(clamp(u/.93)*pi)**2
 wiper.visible=k>0
}
const shadeGeo=new T.CircleGeometry(1,24).rotateX(-pi/2)
const shadeMat=new T.MeshBasicMaterial({color:0x0c1115,transparent:true,opacity:.69,depthWrite:false})
function shadow(root,x,y,z,w,d){
 const shade=mount(root,new T.Mesh(shadeGeo,shadeMat),x,y,z)
 shade.scale.set(w,1,d);shade.raycast=()=>{}
}
function van(scene,truePost){
 const g=mount(scene,new T.Group())
 mount(g,prop('van'),0,0,-2.7,pi)
 shadow(g,0,.048,-2.28,1.31,3.48)
 build(g,(box,b)=>{
  // A service rack carries the canvas parcel and the stamped transit plate.
  box(0,.776,.29,1.91,.127,.8,ink)
  box(0,.84,.33,1.84,.062,.77,steel)
  for(const side of sides){
   box(.805*side,1.34,.274,.068,1.12,.12,steel)
   box(.861*side,1.23,.536,.08,.76,.071,steel)
   box(.835*side,.975,.691,.182,.203,.025,signal,-2)
   box(.836*side,.846,.69,.18,.049,.026,0xffe1a0,-2)
   box(.79*side,2.19,.038,.25,.069,.044,signal,-2)
  }
  box(0,1.22,.356,1.36,.668,.523,0xf9ab19)
  box(0,1.511,.35,1.39,.13,.566,0xffcf40)
  box(0,1.377,.356,1.395,.034,.556,ink)
  for(const side of sides){
   box(side*.519,1.216,.35,.111,.729,.608,ink)
   box(side*.519,1.368,.668,.137,.138,.033,steel)
   box(side*.519,1.366,.693,.091,.089,.031,ink)
  }
  box(0,1.636,.364,.311,.061,.073,ink)
  for(const d of sides)box(.133*d,1.591,.363,.053,.106,.064,ink)
  plate(b,truePost?'U48':'P26',0,1.172,.634,.644,.276)
  box(0,1.953,.11,1.72,.495,.091,ink)
  plate(b,truePost?'LU 407':'LU 704',0,1.958,.161,1.674,.473,'#ffe4a2','#111920')
  box(0,.563,.039,1.212,.225,.07,ink)
  plate(b,'LUMA   POST',0,.566,.082,1.18,.209)
 })
 const lights=build(g,box=>{
  for(const d of sides)box(.916*d,1.481,.266,.14,.27,.088,amber,-2)
 })
 const brakes=build(g,box=>{
  for(const d of sides){
   box(.84*d,1.14,.73,.22,.43,.06,0xff180e,-2)
   for(let i=0;i<3;i++)box(.84*d,1.04+.105*i,.765,.159,.062,.014,0xffc495,-2)
  }
  box(0,1.68,.656,1.18,.075,.05,0xff210b,-2)
  box(0,1.68,.684,1.12,.038,.008,0xffac70,-2)
 })
 const call=build(g,box=>{
  for(let i=0;i<6;i++)box((i-2.5)*.104,2.333,-.302,.081,.069,.133,0x63ffd7,-2)
 })
 const spray=build(g,box=>{
  for(const d of sides)for(let i=0;i<47;i++){
   const f=rand(84,i),x=d*(.88+f*rand(86,i)*.48)
   box(x,.1+f*.13*rand(22,i),f*1.74,.018,.016,.025+rand(46,i)*.111,i%3?0x7f989f:0xb2cbd1,-2)
  }
 })
 for(const p of spray.children)p.raycast=()=>{}
 return {g,lights,call,spray,brakes}
}
function luma(scene){
 const post=van(scene,true),other=van(scene,false)
 const plane=mount(scene,prop('airplane'))
 const tail=mount(scene,prop('taxi'))
 const stop=build(scene,(box,b)=>{
  const [x,,z]=point(1,32)
  box(x,6.32,z,16,.23,8,steel,8)
  box(x,5.11,z,13.5,2.26,.45,ink,11)
  plate(b,'AIRPORT',x,5.11,z+.244,6.52,1.61,'#24433f','#eefff6')
  for(const d of sides){
   box(x+d*6.1,2.48,z,.38,5,.45,steel)
   for(let j=0;j<6;j++)box(x+d*6.1,.21+j*.36,z+.25,.41,.189,.03,j%2?amber:ink)
   b.add('windsock',x+d*7.3,6.56,z+1,0,1.12)
  }
 })
 return {post,other,plane,tail,stop}
}
function drive(w,s,id,k){
 const {c,road:{post,other,plane,tail}}=w
 const t=s.t,side=rand(s.seed,45)>.5?1:-1
 const join=ease((t-8.6)/1.85),chase=ease(t/3.98)
 const route=s.routes?.[0]||0
 const next=route*ease((t-8.6)/.67)
 const time=t-1.23*ease((t-.65)/3.3)+1.2*ease((t-20)/8)
 const call=ease((t-11)/2.16)*ease((20.32-t)/2.48)
 const run=ease((t-20.2)/5.4)
 const slow=ease((t-12.9)/3.9),pedal=ease((t-(s.at[1]??17.78))/1.12)
 const safety=(pedal*2.96-slow*2.17)*ease((21.3-t)/2.74)
 const gap=safety+17-10.42*chase+3.82*join-4.14*call+run*(4.15+2.89*Math.sin(.93*t))
 const rear=time+gap/speeds[1]
 const off=side*(1.594-.91*join)+join*k*.41*Math.sin(t*1.82)
 const p=steer(post.g,1,rear,next,off)
 const away=route===0?-side:-route
 const decoy=steer(other.g,1,rear+(.08+.034*Math.sin(1.06*t))*(1-join)+join*1.82,away*ease((t-8.6)/1.3),-side*1.594)
 other.g.visible=t<18
 const lens=chase*(1-join)
 c.position.copy(place(1,time,next,k*.23*Math.sin(2.02*t)+join*1.19*Math.cos(t*.66)))
 c.position.y=1.38+.32*join+.051*k*Math.cos(5.3*t)
 const look=p.clone().lerp(decoy,.48*ease((9.5-t)/.9))
 look.y=1.52+.14*call
 const drag=1-ease((t-17.85)/1.91)
 const open=1-ease((t-19.36)/3.4)
 const horizon=place(1,time+2.29,next,.3);horizon.y=2.32
 look.lerp(horizon,(1-open)*.31)
 const dist=look.distanceTo(c.position)
 const wide=4.36+1.16*(1-chase)-1.34*call+1.02*join-(1-join)*.29
 const half=wide*open+.421*dist*(1-open)+2.8*(1-chase)
 const height=dist*(.47-.136*lens-.143*call+.092*(1-drag))
 aim(c,look,half,height,k*(.019*Math.sin(1.6*t)+.018*Math.sin(t*.93)))
 const connected=s.at?.[5]!=null
 for(const o of [post,other]){
  o.spray.visible=!!k
  o.spray.position.z=.31*Math.sin(t*31)
  o.spray.scale.y=.98+.47*Math.sin(22*t)
  o.lights.visible=(o===post&&s.at?.[5]!=null&&t<11.21||t<3.7)&&(!k||Math.sin(8*t)>.07)
  o.call.visible=o===post&&connected&&t<12.88
  o.brakes.visible=o===post&&t>12.81&&t<18.46
 }
 steer(tail,1,time+3.87+.31*Math.sin(t*.34),next,-3.4)
 tail.rotation.y+=pi
 tail.visible=t>10
 const destination=roadPos(1,32)
 plane.position.copy(destination);plane.position.x+=(t-27.36)*19
 plane.position.z-=2+(t-27.36)*2.4
 plane.position.y=17.1+2.8*(t-24.3)
 plane.rotation.set(.08,1.76,-.153)
 plane.visible=t>21.7
 if(id===5)return [target(post.g,0,1.957,.165),target(other.g,0,1.957,.165,0)]
 if(id===1)return [target(post.g,0,1.68,.688)]
 return []
}
const crag=new T.DodecahedronGeometry(1,0)
const stone=[0x434c50,0x67706e,0x706655].map(color=>new T.MeshPhongMaterial({color,flatShading:true}))
const slideAt=7.61
function miren(scene,seed){
 const clear=rand(seed,73)<.5?-1:1
 const p=roadPos(7,slideAt),after=roadPos(7,slideAt+.12),tangent=after.sub(p)
 const fall=mount(scene,new T.Group())
 fall.position.copy(p)
 fall.rotation.order='YXZ'
 fall.rotation.set(Math.atan2(tangent.y,Math.hypot(tangent.x,tangent.z)),-Math.atan2(tangent.x,-tangent.z),0)
 function lane(side){
  const group=mount(fall,new T.Group(),side*2.09,.062,0)
  build(group,(box,b)=>{
   box(0,.031,0,3.87,.067,8.72,0x89989e,4)
   for(const d of sides)box(1.827*d,.081,0,.075,.017,8.71,0xfbf5d4)
   // Painted highway arrow, attached to the actual asphalt.
   box(0,.094,1.7,.39,.015,3.51,0xffd666,-2)
   for(const d of sides)box(d*.509,.098,.67,.353,.016,1.98,0xffd666,-2,d*.62)
   for(const d of sides){
    b.add('cone',1.652*d,.079,1.72,0,1.25)
    b.add('cone',1.652*d,.079,-1.46,0,1.25)
   }
  })
  return group
 }
 const safe=lane(clear),blocked=lane(-clear)
 const boulders=[]
 for(let i=0;i<42;i++){
  const size=i===0?1.49:i<5?.78:.119+rand(i,841)*.46
  const rock=mount(blocked,new T.Mesh(crag,stone[i%3]))
  const x=i===0?0:i<5?(i%2?1:-1)*1.18:(rand(i,173)-.5)*3.41
  const z=i===0?0:i<5?(i>2?1:-1)*1.23:rand(i,82)*6.41-3.04
  rock.scale.set(size,size*(i===0?1.36:.92),size*1.11)
  boulders.push({rock,x,z,size,start:2.11+rand(i,639)*1.29})
  shadow(blocked,x,.121,z,size*1.42,size*1.51)
 }
 build(fall,(box,b)=>{
  for(const d of sides){
   box(d*4.15,1.14,-4.38,.138,2.56,.14,ink)
   box(d*4.15,2.14,-4.37,.94,1.14,.16,ink)
   box(d*4.15,2.18,-4.269,.83,1.027,.042,amber,-2)
   box(d*4.15,2.32,-4.23,.15,.45,.07,ink)
   box(d*4.15,1.933,-4.23,.16,.136,.07,ink)
   box(d*4.15,2.86,-4.343,.24,.22,.25,signal,-2)
  }
 })
 const convoy=mount(scene,prop('bus'))
 const shelter=build(scene,(box,b)=>{
  const [x,y,z]=point(7,31.8)
  box(x+11,y-.35,z,15,.7,32,steel,5)
  box(x+16,y+2.4,z,7.74,5.2,18,0xa0927a,6)
  box(x+15,y+5.17,z,11,.53,19.89,ink,11)
  for(let j=0;j<7;j++)box(x+12.08,y+2.81,z-7+j*2.22,.19,1.31,1.84,0xffcb82,-2)
  for(let i=0;i<3;i++)b.add('worker',x+5.24+i*.77,y,z+4-i,.66)
  b.add('van',x+7.71,y,z-5,-.69)
  b.add('bus',x+9.42,y,z+3,.05)
  b.add('windsock',x+5.91,y,z+13,0,1.32)
  for(const d of sides){
   box(x+4.69*d,y+2.57,z,.29,5.49,.3,steel)
   for(let i=0;i<6;i++)box(x+4.69*d,y+.3+i*.43,z+.177,.317,.209,.08,amber)
  }
  box(x,y+5.5,z,11.5,1.55,.35,ink)
  plate(b,'MIREN    01',x,y+5.51,z+.22,6.49,1.29)
 })
 // A relief convoy heads the other way through the gallery.
 const relief=['van','truck','truck'].map(name=>{
  const vehicle=mount(scene,new T.Group())
  mount(vehicle,prop(name))
  const y=name==='van'?2.45:3.12,z=name==='van'?1.96:3.47
  const lamp=build(vehicle,box=>{
   box(0,y,z,1.19,.14,.34,ink)
   for(const d of sides){
    box(.42*d,y+.12,z,.38,.17,.28,amber,-2)
    box(.76*d,.719,z+.82,.32,.141,.12,0xfff2b3,-2)
   }
  })
  return {vehicle,lamp}
 })
 return {clear,fall,blocked,safe,boulders,convoy,shelter,relief}
}
// Brake for the avalanche, crawl to the marked lanes, then accelerate back
// to cruising speed. The obstruction stays in place as the driver passes it.
function crawl(t){
 if(t<4.2){
  const u=t/4.2
  return 1.27+5.18*u+4.48*u*u*(1-u)
 }
 if(t<9)return 6.45+(t-4.2)*.13
 if(t<10.8){
  const u=(t-9)/1.8
  return 7.074+1.8*(.13*u+.59*u*u)
 }
 return 8.37+1.13*(t-10.8)
}
function ascend(w,s,id,k){
 const {c,road:{clear,fall,safe,blocked,boulders,convoy}}=w,t=s.t
 for(const [i,{rock,x,z,size,start}] of boulders.entries()){
  const u=clamp((t-start)/.91)
  const hop=(1-u)*4.5+Math.abs(Math.sin(pi*2.5*u))*(1-u)
  rock.position.set(x-clear*4*(1-u),size*.51+.04+hop,z+.9*(1-u))
  rock.rotation.set((k*2.35*u+i)%pi,i*.471,i*.07+u*.84*k)
 }
 const time=crawl(t)
 const route=s.routes?.[0]||0
 const join=ease((t-8.97)/1.12)*ease((12.19-t)/1.76)
 const lane=clear*2.11*join
 const eye=place(7,time,route,lane)
 const inspect=ease((t-.87)/3.34)*ease((9.8-t)/.8)
 const high=ease((t-17.42)/4.71)*ease((29.9-t)/3.11)
 eye.y+=1.83+.736*inspect+high*.73+k*.055*Math.sin(t*6)
 eye.x+=k*.228*Math.sin(t*1.87)
 const look=place(7,time+1.17,route,clear*1.91*ease((t-8.97)/1.22)*ease((11.12-t)/1.41))
 look.y+=1.29+.5*high
 const pin=fall.localToWorld(new V(0,.53,.46))
 look.lerp(pin,inspect)
 const pass=ease((t-11)/3)*ease((23-t)/2)
 eye.x+=1.77*pass
 look.x+=1.21*pass
 c.position.copy(eye)
 const dist=look.distanceTo(eye)
 const half=(1-inspect)*dist*.478+inspect*5.14
 const height=(1-inspect)*dist*.565+inspect*3.39
 const roll=.056*Math.sin(t*1.76)+.047*Math.sin(t*.79)
 aim(c,look,half,height,k*roll)
 const follow=Math.max(-1,time-1.41)
 steer(convoy,7,follow,route)
 convoy.rotation.y+=pi
 for(const [i,{vehicle,lamp}] of w.road.relief.entries()){
  const eta=16.6+i*1.53
  const loc=crawl(eta)+(eta-t)*.81
  const oncoming=roadPos(7,loc,route)
  oncoming.x-=1.82
  const approach=place(7,loc-.13,route,-1.82)
  vehicle.position.copy(oncoming);vehicle.lookAt(approach)
  vehicle.visible=t>9.65&&t<eta+.53
  lamp.visible=!k||Math.sin(t*7+1.2*i)>.01
 }
 if(id!==1)return []
 return [target(safe,0,.11,1.01,clear,true),target(blocked,0,1.18,.07,0,false)]
}
export function road(w,s,id){
 if(!w.road)w.road={dash:car(w.scene),...(s.m===1?luma(w.scene):miren(w.scene,s.seed))}
 if(w.actor)w.actor.visible=false
 if(w.foot)w.foot.visible=false
 const k=w.opt.reduce?0:1
 const marks=s.m===1?drive(w,s,id,k):ascend(w,s,id,k)
 dashboard(w,s,k)
 if(w.rain){
  w.rain.position.copy(w.c.position);w.rain.position.y+=5-(s.t*9%6)
  const tunnel=s.routes?.[0]===-1?(s.m===1?ease((s.t-11.14)/.85)*ease((26.33-s.t)/.83):ease((s.t-13.53)/.83)*ease((22.88-s.t)/.81)):0
  w.rain.material.opacity=(s.m===1?.2:.126)*(1-tunnel)
 }
 if(w.fill){w.fill.position.copy(w.c.position);w.fill.position.y+=.83}
 w.scene.updateMatrixWorld()
 return marks
}
