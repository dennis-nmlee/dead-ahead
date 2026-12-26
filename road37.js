// Both cars travel over the same measured roads as their passengers. Route
// changes happen beyond the action windows, so a late vote cannot move a van.
import {postalVan} from './van40.js?v=40'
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
// Arc progress is in 16 m road sections. Rolling into the queue gives the
// plate shot some room, then the cars accelerate into the selected branch.
// The braking response moves the observer, never the leading vehicle.
const urban=[
 [0,0,1.19],[2.6,3.37,1.05],[4.2,4.59,.62],[8.6,7.23,.78],
 [11.7,10.75,1.29],[13.2,12.65,1.11],[16.7,15.51,.53],
 [18.1,16.43,.96],[21.25,20.72,1.32],[24.4,23.82,.72],
 [26.2,25.11,.89],[29.95,30.46,1.19]
]
function distance(t){
 let i=1
 while(i<urban.length-1&&t>urban[i][0])i++
 const [start,a,da]=urban[i-1],[end,b,db]=urban[i]
 const span=end-start,u=(t-start)/span
 return a+(b-a)*ease(u)+span*u*(1-u)*(da*(1-u)-db*u)
}
// Break reflections into imperfect bands across the wet asphalt. The
// low-detail renderer skips this transparent shader, leaving the lamps.
const streakMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 p;
 void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;
 void main(){
  float a=pow(max(0.,1.-length(p)),1.38);
  float b=fract(sin(floor(p.y*58.)*32.5)*4123.);
  gl_FragColor=vec4(1.,.099,.028,a*(.062+.28*b));
 }`
})
function van(scene,truePost){
 const g=postalVan({plate:truePost?'LU 407':'LU 704',plateScale:1.53})
 scene.add(g)
 shadow(g,0,.048,-2.59,1.24,3.12)
 const brakes=build(g,box=>{
  // Rear LED bars are only energised while braking.
  box(0,2.256,.012,.493,.038,.008,0xff3b16,-2)
  for(const d of sides){
   box(d*.904,1.064,.045,.096,.383,.006,0xff230e,-2)
   for(let i=0;i<6;i++)box(d*.904,.925+.054*i,.051,.074,.017,.004,0xffaf8e,-2)
  }
 })
 const spray=build(g,box=>{
  for(const d of sides)for(let i=0;i<49;i++){
   const f=rand(84,i),x=d*(.84+f*rand(86,i)*.52)
   box(x,.065+f*.17*rand(22,i),f*1.99-.56,.014,.018,.032+rand(46,i)*.147,i%3?0x7f989f:0xb2cbd1,-2)
  }
 })
 for(const p of spray.children)p.raycast=()=>{}
 for(const d of sides)for(let i=0;i<3;i++){
  const glint=mount(brakes,new T.Mesh(shadeGeo,streakMat),d*.87,.023+i*.001,1.83)
  glint.scale.set(.39-.11*i,1,1.07+i*.29)
  glint.raycast=()=>{}
 }
 return {g,spray,brakes}
}
function luma(scene){
 const post=van(scene,true),other=van(scene,false)
 const plane=mount(scene,prop('airplane'))
 const traffic=['taxi','car','truck','taxi','bus','car'].map(name=>{
  const g=mount(scene,new T.Group())
  mount(g,prop(name),0,0,0,pi)
  const big=name==='bus'||name==='truck'
  for(const end of [-1,1])for(const side of sides){
   const axle=name==='bus'?(end<0?3:2.7):name==='truck'?(end<0?2.78:2.57):1.35
   shadow(g,side*(big?1.12:.81),.045,axle*end,big?.24:.19,big?.42:.34)
  }
  shadow(g,0,.044,0,name==='bus'||name==='truck'?1.43:1.06,name==='bus'?5.74:name==='truck'?4.46:2.68)
  return g
 })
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
 return {post,other,plane,traffic,stop}
}
// Time, side, lane, speed. Staggered by distance, with the two slower
// outer lanes leaving the centre clear for the postal convoy.
const overtake=[[1.04,1,3.98,.49],[2.76,-1,4.08,.39],[12.43,-1,3.59,.45],
 [18.89,1,3.73,.41],[20.47,-1,3.58,.54],[28.7,1,3.56,.44]]
function drive(w,s,id,k){
 const {c,road:{post,other,plane,traffic}}=w
 const t=s.t,side=s.routes?.[0]||(rand(s.seed,45)>.5?1:-1)
 const join=ease((t-8.6)/1.66),chase=ease(t/3.92)
 const route=s.routes?.[0]||0
 const next=route*ease((t-8.6)/.7)
 const time=distance(t)
 const call=ease((t-11)/2.16)*ease((20.32-t)/2.48)
 const run=ease((t-20.2)/5.4)
 const slow=ease((t-12.9)/3.9),press=t-(s.at[1]??17.78)
 const pedal=ease(press/.96)*ease((21.21-t)/3.25)
 const gap=20-12.84*chase+4.93*join-5.01*call-2.75*slow+run*(5.13+2.68*Math.sin(.93*t))
 const rear=time+gap/speeds[1]
 const off=side*(1.44-1.34*join)+join*k*.52*Math.sin(t*1.24)
 const p=steer(post.g,1,rear,next,off)
 const away=-side
 const decoy=steer(other.g,1,rear+(.021+.029*Math.sin(1.06*t))*(1-join)+join*.36,away*ease((t-8.6)/.95),-side*1.44)
 other.g.visible=t<22
 const lens=chase*(1-join)
 const catchUp=time-pedal*.213
 const sway=k*(.38*Math.sin(1.53*t)*(1-lens)+join*1.13*Math.cos(t*.65))
 c.position.copy(place(1,catchUp,next,sway))
 const buckle=k*Math.sin(pi*clamp(press/.6))
 c.position.y=1.29+.14*join+.041*k*Math.cos(5.3*t)-.125*buckle-.17*lens
 const look=p.clone().lerp(decoy,.493*ease((9.65-t)/1.05))
 look.y=1.51-.52*lens-.09*call-.27*buckle
 const drag=1-ease((t-17.85)/1.91)
 const open=1-ease((t-19.36)/3.4)
 const horizon=place(1,catchUp+2.29,next,.3)
 horizon.y=2.33+ease((t-26.1)/1.01)*ease((29.54-t)/1.29)*7.26
 look.lerp(horizon,(1-open)*.35)
 const dist=look.distanceTo(c.position)
 const wide=2.93+.24*join+1.59*(1-chase)-1.73*call+1.91*join
 const half=Math.min(wide*open+.453*dist*(1-open)+3.11*(1-chase),dist*.608)
 const height=dist*(.51-.248*lens-.171*call+.11*(1-drag))
 const bank=side*join*ease((13.04-t)/2.64)-route*ease((t-20)/3)*ease((28-t)/3)
 aim(c,look,half,height,k*(.013*Math.sin(1.55*t)+.056*bank+.02*Math.sin(t*.89)*(1-lens)))
 for(const o of [post,other]){
  o.spray.visible=!!k
  o.spray.position.z=.29*Math.sin(t*31)
  o.spray.scale.y=.94+.49*Math.sin(22*t)
  const brake=o===post&&t>12.81&&t<18.46
  o.brakes.visible=brake
  for(const light of o.g.userData.lamps.children){
   light.material.emissive.setHex(brake?0xff2518:0x230202)
   light.material.color.setHex(brake?0xff4534:0x96201a)
  }
 }
 for(const [i,[eta,d,offset,v]] of overtake.entries()){
  const g=traffic[i],loc=distance(eta)+(t-eta)*v
  g.visible=t<eta+1.46&&(i<2||t>8.6)
  if(g.visible)steer(g,1,loc,next,d*offset)
 }
 const destination=roadPos(1,32)
 plane.position.copy(destination);plane.position.x+=(t-27.63)*34
 plane.position.z-=9-(t-27.63)*5.3
 plane.position.y=26.1+3.64*(t-27.63)
 plane.rotation.set(-.076,1.413,-.053)
 plane.visible=t>25.65
 if(id===5)return [target(post.g,0,.505,.119),target(other.g,0,.505,.119,0)]
 if(id===1)return [target(post.g,.904,1.24,.044)]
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
  shadow(vehicle,0,.04,0,name==='van'?1.09:1.33,name==='van'?2.92:4.2)
  const lamp=build(vehicle,box=>{
   box(0,y,z,1.19,.14,.34,ink)
   for(const d of sides){
    box(.42*d,y+.12,z,.38,.17,.28,amber,-2)
   }
  })
  build(vehicle,box=>{
   const front=name==='van'?2.7:4
   for(const d of sides)box((name==='van'?.69:.91)*d,name==='van'?.67:.79,front+.018,.29,.119,.04,0xfff2b3,-2)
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
 // Advance as soon as the player commits. The approach is common to
 // both lanes, so a late tap still has the entire original decision window.
 const commit=s.at?.[1]??8.55
 const lead=Math.max(0,8.55-commit)*.88
 const clock=t+lead*ease((t-commit)/(.62+.39*lead))*ease((23-t)/12)
 const surge=ease((t-17.97)/3.44)-ease((t-21.73)/4.01)
 const sprint=ease((t-27.1)/2.77)
 const time=crawl(clock)+1.2*surge+.58*sprint
 const route=s.routes?.[0]||0
 const join=ease((clock-8.59)/1.17)*ease((12.19-clock)/1.76)
 const lane=clear*2.11*join
 const eye=place(7,time,route,lane)
 const inspect=ease((t-.87)/3.34)*ease((9.72-clock)/1.11)
 const high=ease((t-17.42)/4.71)*ease((27.9-t)/3.11)
 eye.y+=1.62+.946*inspect+high*.27+k*.055*Math.sin(t*6)
 eye.x+=k*.228*Math.sin(t*1.87)
 const look=place(7,time+1.17,route,clear*1.91*ease((clock-8.4)/1.11)*ease((11.12-clock)/1.41))
 look.y+=1.29+.5*high
 const pin=fall.localToWorld(new V(0,.53,.46))
 look.lerp(pin,inspect)
 const pass=ease((clock-10.52)/2.03)*ease((23.8-t)/2)
 eye.x+=1.83*pass+1.64*sprint
 look.x+=1.3*pass+1.9*sprint
 c.position.copy(eye)
 const dist=look.distanceTo(eye)
 const half=(1-inspect)*dist*(.46+k*(surge*.08+sprint*.059))+inspect*5.14
 const height=(1-inspect)*dist*(.561+k*(surge*.097+sprint*.069))+inspect*3.39
 const turn=route*(ease((time-8)/1.76)-2*ease((time-10.1)/2.13)+ease((time-13)/2))
 const roll=.022*Math.sin(t*1.76)+.018*Math.sin(t*.79)+turn*.077-clear*join*.043
 aim(c,look,half,height,k*roll)
 const follow=Math.max(-1,time-1.41)
 steer(convoy,7,follow,route,1.84*pass+clear*2.11*ease((follow-6.3)/.83)*ease((8.71-follow)/.67)*(1-pass))
 convoy.rotation.y+=pi
 for(const [i,{vehicle,lamp}] of w.road.relief.entries()){
  const eta=[12.65,19.73,21.11][i]
  const dt=i===0?eta-clock:eta-t
  const loc=crawl(eta)+dt*.81+(i===0?0:1.08)
  const oncoming=roadPos(7,loc,route)
  oncoming.x-=1.82
  const approach=place(7,loc-.13,route,-1.82)
  vehicle.position.copy(oncoming);vehicle.lookAt(approach)
  vehicle.visible=clock>9.65&&dt>-.54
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
