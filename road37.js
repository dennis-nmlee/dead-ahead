import {headland,rockSurface} from './ridge44.js?v=49'
// Both cars travel over the same measured roads as their passengers. Route
// changes happen beyond the action windows, so a late vote cannot move a van.
import {mirror} from './city.js?v=40'
import {postalVan} from './van40.js?v=40'
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=49'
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
 const g=postalVan({plate:truePost?'LU 407':'LU 704',plateScale:1.92})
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
 const lights=diffuse(g,1.81,1.14,.096,0xff3317,1.71)
 return {g,spray,brakes,lights}
}
// Light diffuses through the rain around each lamp. A single plane per
// vehicle covers both clusters, avoiding a draw per lens or a bloom pass.
const glowGeo=new T.PlaneGeometry(1,1)
function diffuse(g,width,y,z,color,size){
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{tint:{value:new T.Color(color)},power:{value:.7}},
  vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;uniform vec3 tint;uniform float power;
   void main(){
    vec2 v=vec2((abs(p.x)-.66)*2.94,p.y);
    float halo=pow(max(0.,1.-length(v)),3.);
    float hot=exp(-dot(v,v)*56.);
    gl_FragColor=vec4(tint,power*(halo+.49*hot));
   }`
 })
 const glow=mount(g,new T.Mesh(glowGeo,mat),0,y,z)
 if(z<0)glow.rotation.y=pi
 glow.scale.set(width/.66,size,1);glow.raycast=()=>{}
 return mat.uniforms.power
}
function coachTrim(bus){
 // The same rear cap fits the airport shuttle and the relief coach.
 build(bus,box=>{
  box(0,2.856,-5.443,1.94,.307,.061,ink)
  box(0,1.26,-5.45,2.34,.161,.054,0x13757c)
  box(0,1.16,-5.48,2.31,.031,.04,0xffcd73,-2)
  for(let i=0;i<4;i++)box(0,.74+i*.093,-5.525,1.23,.048,.039,ink)
  for(const d of sides){
   box(d*1.07,2.086,-5.421,.134,1.683,.104,ink)
   box(d*.983,.898,-5.515,.153,.413,.039,signal,-2)
   box(d*.982,.98,-5.539,.123,.058,.013,0xffd2aa,-2)
   for(let j=-3;j<=3;j++){
    const z=j*1.38
    box(1.19*d,2.824,z,.049,.047,1.305,0xffc580,-2)
    box(1.189*d,2.201,z-.672,.065,1.63,.098,ink)
    box(1.254*d,1.085,z,.033,.042,.112,amber,-2)
   }
  }
 })
 diffuse(bus,1.951,.826,-5.582,0xff491f,1.11)
}
function mailJet(scene){
 const jet=mount(scene,prop('airplane'))
 // Extended paired gear, exhaust cones and the underwing landing lights.
 const tyre=new T.CylinderGeometry(.5,.5,1,12)
 build(jet,(box,b)=>{
  for(const [x,z] of [[-2.42,-.9],[2.42,-.9],[0,6.81]]){
   const radius=x?.43:.329
   box(x,.19,z,.124,2.79,.126,0xcfd3c8)
   box(x,-.76,z,.213,.744,.224,steel)
   box(x,-1.17,z,.871,.157,.179,steel)
   for(const d of sides){
    b.form(tyre,x+d*.246,-1.17,z,2*radius,.262,2*radius,ink,0,0,pi/2)
    b.form(tyre,x+d*.38,-1.17,z,radius,.038,radius,0xacaeaf,0,0,pi/2)
   }
  }
  for(const d of sides){
   const x=d*4.517
   b.form(tyre,x,1.181,-.71,1.54,.454,1.54,steel,pi/2)
   b.form(tyre,x,1.181,-.95,1.34,.038,1.34,ink,pi/2)
   box(x,2,.83,.338,.97,2.49,steel)
   for(let j=0;j<5;j++){
    const r=5.83+1.14*j
    box(r*d,1.73+.057*r,-.203*r,1.063,.067,2.09,0x959e9f,-1,.196*d)
   }
   box(d*2.28,1.59,1.648,.59,.21,.143,0xffebbb,-2)
  }
  box(0,.612,.31,.261,.136,.261,signal,-2)
 })
 return jet
}
function luma(scene){
 const post=van(scene,true),other=van(scene,false)
 const plane=mailJet(scene)
 const traffic=['taxi','car','truck','taxi','bus','car'].map(name=>{
  const g=mount(scene,new T.Group())
  const body=mount(g,prop(name),0,0,0,pi)
  if(name==='bus'){
   coachTrim(body)
   plate({group:g},'AIRPORT',0,2.85,5.488,1.65,.267,'#151c20','#ffcd7d')
  }else diffuse(g,name==='truck'?1.86:1.24,name==='truck'?.755:.593,name==='truck'?4.097:2.31,0xff4619,.921)
  const big=name==='bus'||name==='truck'
  for(const end of [-1,1])for(const side of sides){
   const axle=name==='bus'?(end<0?3:2.7):name==='truck'?(end<0?2.78:2.57):1.35
   shadow(g,side*(big?1.12:.81),.045,axle*end,big?.24:.19,big?.42:.34)
  }
  shadow(g,0,.044,0,name==='bus'||name==='truck'?1.43:1.06,name==='bus'?5.74:name==='truck'?4.46:2.68)
  return g
 })
 // Last overtake, close enough to make out the plate, hatch lip and LEDs.
 const hatch=traffic[5]
 build(hatch,(box,b)=>{
  box(0,.406,2.308,.499,.157,.028,ink)
  plate(b,'LU 628',0,.406,2.326,.459,.116,'#ebdfb6','#26282b')
  box(0,.681,2.272,.83,.018,.02,0xc9cbd2)
  box(0,.774,2.212,1.494,.03,.115,steel)
  box(0,.585,2.256,.126,.053,.026,0xb9c6c9)
  for(const d of sides){
   box(d*.92,.707,.964,.034,.033,.162,steel)
   box(d*.922,.592,.142,.012,.32,.012,ink)
   box(d*.592,.333,2.296,.215,.026,.017,0xaf2323,-2)
   for(let i=0;i<6;i++)box(d*(.469+.031*i),.608,2.276,.022,.052,.008,0xffb08b,-2)
  }
 })
 const terminal=airport(scene)
 return {post,other,plane,traffic,...terminal}
}
// One continuous shot connects the postal lane to the train Yan takes.
// The tracks cross the two approach lanes beyond the final merge. The
// cargo barrier finishes lifting before the courier enters its sweep.
function airport(scene){
 const [x,,z]=point(1,31.07)
 const stop=build(scene,(box,b)=>{
  box(0,6.04,0,185,.85,4.15,0x617985,6)
  box(0,5.69,2.03,185,.24,.21,ink)
  box(0,6.25,2.12,185,.21,.16,0xb8c8c4)
  for(let i=-5;i<=5;i++){
   const u=15*i
   if(i){
    box(u,2.8,0,1.24,5.62,1.65,0x73848a,6)
    box(u,5.2,0,6.2,.87,2.81,0x899a99,6)
   }
   for(let h=0;h<5;h++)box(u+h*3,6.55,1.96,.067,.67,.067,steel)
  }
  box(0,6.86,1.96,184,.064,.064,steel)
  for(const d of sides){
   box(0,6.51,d*.69,185,.15,.14,steel)
   box(3.19*d,4.96,1.91,6.26,1.27,.38,ink,11)
   box(3.19*d,4.28,1.9,5.93,.09,.39,0xffebbf,-2)
   plate(b,d<0?'AIR MAIL':'RAIL LINK',d*3.05,4.96,2.115,4.93,1.065,
    d<0?'#074c48':'#0f3359','#f7f9e7')
   for(let j=0;j<2;j++){
    box(d*6.29,2.95,-j*6,.32,5.92,.33,steel,8)
    if(j===1)box(d*6.29,5.43,-3,.44,.46,6.5,steel,8)
    for(let h=0;h<6;h++)box(d*6.29,.21+h*.36,.18-j*6,.34,.18,.04,h%2?amber:ink)
   }
   // Sunken lane lights follow the road after the divider.
   for(let h=0;h<8;h++){
    box(d*5.83,.03,15-h*5,.15,.05,.38,0xffc462,-2)
    box(d*.75,.03,-h*5,.093,.04,.29,0x61c8ff,-2)
   }
   for(const j of sides)box(d*3.04+j*.38,.027,7.8,.22,.024,1.52,0xe2dfb4,-1,j*.55)
   box(d*3.04,.027,8.97,.24,.024,2.74,0xe2dfb4)
  }
  box(0,.13,-6,1.09,.26,19.4,0xd3d2bd,6)
  box(0,1.16,-.72,1.46,1.94,3.6,steel,7)
  box(0,2.13,-.72,1.46,1.37,3.6,0x274353)
  box(0,2.48,1.09,1.38,.51,.02,0x395569)
  box(0,2.69,1.102,1.19,.049,.016,0xffd483,-2)
  box(0,1.55,1.12,1.51,.088,.28,ink)
  box(.36,1.76,1.097,.45,.298,.03,ink)
  box(.36,1.77,1.117,.399,.242,.012,0x609190,-2)
  for(const d of sides){
   box(.735*d,2.14,-.3,.03,1.38,.062,steel)
   box(.74*d,2.67,.39,.024,.041,1.1,0xffd483,-2)
  }
  for(const d of sides)box(d*.718,2.1,1.09,.1,1.43,.1,0xbaab8b)
  box(0,2.94,-.72,1.98,.29,3.95,0xeaa329)
  box(0,3.06,-.72,2.05,.12,4.01,ink)
  for(let i=0;i<3;i++)box(0,.52+.29*i,1.11,1.39,.152,.055,amber,-2)
  for(const d of sides){
   box(.36*d,.61,2.89,.15,1.02,.15,ink)
   box(.36*d,.88,2.89,.16,.17,.16,amber,-2)
  }
  box(-5.63,.67,1.45,.52,1.38,.45,amber)
  box(-5.63,1.37,1.45,.53,.48,.46,ink)
  box(-5.63,2.01,1.45,.19,.98,.16,steel)
  box(-5.63,2.44,1.45,.63,1.21,.48,ink)
 })
 mirror(stop)
 stop.position.set(x,0,z)
 const arm=build(stop,box=>{
  box(2.085,0,0,4.17,.14,.1,0xffe8bc,-2)
  for(let i=0;i<6;i++)box(i*.675+.23,0,.056,.36,.143,.011,0xef3a36,-2)
  box(0,0,.094,.34,.31,.089,steel)
 })
 arm.position.set(-5.63,1.33,1.45)
 const lamps=sides.map(d=>build(stop,box=>box(-5.63,2.44-d*.26,1.71,.42,.37,.04,d<0?0xff331d:0x5dffc1,-2)))
 const train=build(stop,(box,b)=>{
  for(const d of [-1,0,1]){
   const at=d*18.07
   b.add('train',at,0,0,-pi/2,.86)
   // Glints in the saloon windows move with the cars.
   for(const j of [0,2,3,4,5,6,7,8,10]){
    box(at+(j-5)*1.47,2.73,1.265,1.23,.083,.026,0xffe3ad,-2)
    box(at+(j-5)*1.47,2.1,1.265,1.23,.82,.024,0x476069)
   }
   if(d)box(d*9.03,1.53,0,1.41,1.94,1.92,ink)
  }
 })
 train.position.y=6.6
 return {stop,arm,lamps,train}
}
// Time, side, lane, speed. Staggered by distance, with the two slower
// outer lanes leaving the centre clear for the postal convoy.
const overtake=[[1.04,1,3.98,.49],[2.76,-1,4.08,.39],[12.43,-1,3.59,.45],
 [19.33,1,3.73,.41],[23.85,-1,3.69,.4],[28.7,1,3.96,.44]]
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
 // As soon as the call connects, settle behind 407. The other van
 // continues on its own road, leaving the fork at the original time.
 const lock=ease((t-(s.at[5]??8.59))/.86)*(1-join)
 const flank=ease((t-20.63)/1.8)*ease((25.8-t)/1.66)
 const close=ease((t-12.15)/2.97)*(1-ease(press/.57))*ease((18.43-t)/.64)
 const gap=20-12.84*chase+4.93*join-5.11*call-2.69*slow+run*(5.13+2.68*Math.sin(.93*t))-3.89*flank
 const rear=time+gap/speeds[1]
 const off=side*(1.44-1.34*join)+join*k*.52*Math.sin(t*1.24)
 const mail=ease((t-27.84)/1.33),rail=ease((t-28.99)/1.01)
 const p=steer(post.g,1,rear,next,off*(1-mail)-3.1*mail)
 // Yaw through the lane change, then square up under the gantry.
 post.g.rotation.y+=.127*Math.sin(pi*mail)
 const away=-side
 const decoy=steer(other.g,1,rear+(.021+.029*Math.sin(1.06*t))*(1-join)+join*.36,away*ease((t-8.6)/.95),-side*1.44)
 other.g.visible=t<22
 const lens=chase*(1-join)
 const catchUp=time-pedal*.213
 const drift=.38*Math.sin(1.53*t)*(1-lens)+join*1.13*Math.cos(t*.65)
 const sway=k*(drift*(1-flank)+flank*(.37+.78*Math.sin(1.98*(t-22.88)))+.91*side*lock)
 c.position.copy(place(1,catchUp,next,sway*(1-rail)+rail*2.8))
 const buckle=k*Math.sin(pi*clamp(press/.6))
 c.position.y=1.29+.14*join+.041*k*Math.cos(5.3*t)-.125*buckle-.17*lens
 const look=p.clone().lerp(decoy,.493*ease((9.65-t)/1.05)*(1-.88*lock))
 look.y=1.51-.52*lens-.09*call-.27*buckle
 const drag=1-ease((t-17.85)/1.91)
 const open=1-ease((t-19.36)/3.4)
 const horizon=place(1,catchUp+2.29,next,.3)
 horizon.y=2.33+ease((t-26.1)/1.01)*ease((29.54-t)/1.29)*7.26
 look.lerp(horizon,(1-open)*.35)
 const {arm,lamps,train}=w.road
 arm.rotation.z=1.49*ease((t-28.12)/.83)
 lamps[0].visible=t<28.9;lamps[1].visible=!lamps[0].visible
 train.position.x=(t-29.18)*36
 train.visible=t>26.6
 look.y+=1.37*ease((t-28.3)/1.32)
 look.x+=3.36*rail-1.51*flank
 c.position.y-=k*.24*flank
 const fly=k*ease((t-26.28)/1.01)*ease((28.84-t)/.94)
 look.x+=fly*(t-27.64)*7.8
 look.y+=.75*fly
 const dist=look.distanceTo(c.position)
 const wide=2.93+.24*join+1.59*(1-chase)-1.73*call+1.91*join
 const half=Math.min(wide*open+.453*dist*(1-open)+3.11*(1-chase),dist*.608)*(1-.235*lock-.146*call-.222*close+.076*flank)
 const height=dist*(.51-.248*lens-.171*call+.11*(1-drag))*(1-.21*lock-.154*call-.218*close-.087*flank)
 const bank=side*join*ease((13.04-t)/2.64)-route*ease((t-20)/3)*ease((28-t)/3)
 aim(c,look,half,height,k*(.013*Math.sin(1.55*t)+.056*bank+.02*Math.sin(t*.89)*(1-lens)+.043*buckle+.057*flank*Math.cos(2*t)-.034*fly))
 for(const o of [post,other]){
  o.spray.visible=!!k
  o.spray.position.z=.29*Math.sin(t*31)
  o.spray.scale.y=.94+.49*Math.sin(22*t)
  o.spray.scale.z=(1.28-.54*call)*(.96+.17*Math.sin(t*12.6))
  const brake=o===post&&t>12.81&&t<18.46
  o.brakes.visible=brake
  o.lights.value=brake?.93+.16*buckle:.155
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
 const destination=roadPos(1,30.3)
 plane.position.copy(destination);plane.position.x+=(t-27.63)*34
 plane.position.z-=9-(t-27.63)*5.3
 plane.position.y=15.9+3.32*(t-27.63)
 plane.scale.setScalar(1.31)
 plane.rotation.set(-.102,1.267,-.085,'YXZ')
 plane.visible=t>25.65
 if(id===5)return [target(post.g,0,.505,.119),target(other.g,0,.505,.119,0)]
 if(id===1)return [target(post.g,.904,1.24,.044)]
 return []
}
// A shattered lip on each outcrop breaks up the regular polyhedron silhouette.
const crag=new T.DodecahedronGeometry(1,2)
const vertices=crag.attributes.position
for(let i=0;i<vertices.count;i++){
 const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
 const d=.97+.16*Math.sin(11*x+4*y+8*z)
 vertices.setXYZ(i,d*x+.14*y,d*y,d*z)
}
crag.computeVertexNormals()
const stone=new T.MeshPhongMaterial({flatShading:true,color:0x73787b})
const shale=[0x495457,0x738080,0x867761,0x424749]
const slideAt=7.61, strike=2.12, collapse=3.4
const chipGeo=new T.TetrahedronGeometry()
const largeRock=new T.MeshPhongMaterial({color:0x68665e,flatShading:true})
const matrix=new T.Object3D()
function setRock(mesh,i,x,y,z,s,h,l,rx,ry,rz){
 matrix.position.set(x,y,z)
 matrix.scale.set(s,h,l)
 matrix.rotation.set(rx,ry,rz)
 matrix.updateMatrix()
 mesh.setMatrixAt(i,matrix.matrix)
}
function stones(root,geometry,material,count){
 const mesh=mount(root,new T.InstancedMesh(geometry,material,count))
 for(let i=0;i<count;i++)mesh.setColorAt(i,new T.Color(shale[i%4]).multiplyScalar(4.97))
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false
 return mesh
}
// Fine debris follows the larger chips, spilling out from each impact
// before settling. One instanced draw per fall, silent in reduced motion.
const dustMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`varying vec2 p;varying float alpha;
  void main(){
   vec4 eye=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   eye.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
   p=uv*2.-1.;alpha=instanceMatrix[2].z;
   gl_Position=projectionMatrix*eye;
  }`,
 fragmentShader:`varying vec2 p;varying float alpha;
  void main(){
   float r=length(p)+.08*sin(12.*p.x+3.*p.y)*cos(9.*p.y);
   gl_FragColor=vec4(.63,.61,.56,alpha*(1.-smoothstep(.08,.98,r)));
  }`
})
function impact(root){
 const cloud=mount(root,new T.InstancedMesh(glowGeo,dustMat,25))
 cloud.frustumCulled=false;cloud.raycast=()=>{}
 cloud.instanceMatrix.setUsage(T.DynamicDrawUsage)
 return cloud
}
function settle(cloud,t,k){
 cloud.visible=!!k&&t>0&&t<1.16
 if(!cloud.visible)return
 for(let i=0;i<cloud.count;i++){
  const u=clamp(t-.16*rand(i,77)),a=i*2.4,s=rand(i,528)
  const w=(1+2.4*s)*(.26+.96*u),r=(.53+2.41*u)*(1-.47*s)
  const x=Math.sin(a)*r+.22*u,y=.19+(.27+s)*u,z=Math.cos(a)*r
  setRock(cloud,i,x,y,z,w,.74*w,.421*ease(7*u)*(1-ease(u)),0,0,0)
 }
 cloud.instanceMatrix.needsUpdate=true
}
// Separate spur above the near bend. The first rock skips across the bonnet,
// throwing gravel towards the car. The second fall blocks the distant fork.
function rockfall(scene,blocked){
 if(!largeRock.map){rockSurface(largeRock,4.65);rockSurface(stone,4.19)}
 const spur=mount(scene,new T.Group())
 const p=roadPos(7,4.91)
 spur.position.copy(p)
 const d=roadPos(7,5.03).sub(p)
 spur.rotation.set(Math.atan2(d.y,Math.hypot(d.x,d.z)),-Math.atan2(d.x,-d.z),0,'YXZ')
 const skipper=mount(spur,new T.Mesh(crag,largeRock))
 skipper.scale.set(1.31,1.12,1.23)
 const spot=mount(spur,new T.Mesh(shadeGeo,shadeMat))
 const debris=[spur,blocked].map(root=>stones(root,chipGeo,stone,58))
 const boulders=stones(blocked,crag,stone,42)
 const shade=mount(blocked,new T.InstancedMesh(shadeGeo,shadeMat,42))
 shade.frustumCulled=false
 shade.raycast=()=>{}
 const falls=Array.from({length:boulders.count},(_,i)=>{
  const size=i===0?1.52:i<5?.78:.119+rand(i,841)*.46
  const x=i===0?0:i<5?(i%2?1:-1)*1.18:(rand(i,173)-.5)*3.41
  const z=i===0?0:i<5?(i>2?1:-1)*1.23:rand(i,82)*6.41-3.04
  return {x,z,size,at:i===0?collapse:2.91+rand(i,639)*.8}
 })
 return {spur,skipper,spot,debris,boulders,shade,falls,dust:[impact(spur),impact(blocked)]}
}
function scatter(mesh,t,k){
 mesh.visible=k===1&&t>0&&t<.76
 if(!mesh.visible)return
 for(let i=0;i<mesh.count;i++){
  const u=Math.max(0,t-.075*rand(i,12)),f=Math.min(1,u/.76)
  const x=rand(i,71)-.5,z=rand(i,33)-.24
  const scale=(.055+.149*rand(i,87))*ease((1-f)*2)
  const a=2.53+rand(i,19)*1.79
  setRock(mesh,i,x*(2+10*u),.16+u*(a-4.9*u),z*(1+11*u),
   scale,scale*.59,scale*1.22,i+u*11,i*4,i*.73+u*8)
 }
 mesh.instanceMatrix.needsUpdate=true
}
function tumble(road,t,k){
 const {spur,skipper,spot,debris,boulders,shade,falls,clear}=road
 const u=t-strike
 spur.visible=u> -1.24&&u<.82
 if(spur.visible){
  const x=-.65+u*8.82
  const hop=u<0?-13.7*u-4.9*u*u:Math.max(0,3.08*u-4.9*u*u)
  skipper.position.set(x,1.08+hop,.78*u)
  skipper.rotation.set(.14+k*u*2.19,.7+u*k,.12-k*u*5.84)
  spot.position.set(x,.052,.78*u);spot.scale.set(1.36,1,1.49)
  scatter(debris[0],u,k)
 }
 settle(road.dust[0],u,k)
 settle(road.dust[1],(t-collapse+.17)*1.23,k)
 scatter(debris[1],t-collapse,k)
 const active=t>1.66&&t<11.5
 boulders.visible=shade.visible=active
 if(!active)return
 const settled=t>=4.2
 if(settled&&road.settled)return
 road.settled=settled
 for(const [i,{x,z,size,at}] of falls.entries()){
  const q=t-at,drop=Math.max(-1.4,Math.min(0,q)),land=clamp(q/.43)
  const along=drop*6.82-.71*(1-land)**2
  const hop=-11.9*drop-4.9*drop*drop+4.9*.43**2*land*(1-land)
  const X=x+clear*along,Z=z-.53*along
  setRock(boulders,i,X,size*(i?.54:.79)+.104+hop,Z,size,size*(i?.92:1.22),size*1.11,
   i+k*along*.4,i*.471,i*.07-k*clear*along*.68)
  setRock(shade,i,X,.135,Z,size*1.36,1,size*1.49,0,0,0)
 }
 boulders.instanceMatrix.needsUpdate=shade.instanceMatrix.needsUpdate=true
 boulders.boundingSphere=null
}
// The mirror sees the same bus, bend and traffic. Keep its small framebuffer
// private to this scene and dispose it with the glass on chapter changes.
function rearView(w){
 const {r,road:{dash}}=w
 const W=288,H=88,aspect=W/H
 const camera=new T.PerspectiveCamera(22,aspect,.2,58)
 const group=mount(dash.cabin,new T.Group())
 const cpu=r.software
 const rear=cpu?new r.constructor(document.createElement('canvas')):new T.WebGLRenderTarget(W,H)
 if(cpu)rear.setSize(W,H)
 const map=cpu?new T.CanvasTexture(rear.canvas):rear.texture
 if(cpu)map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map,color:0xd1e9ea,fog:false,side:T.DoubleSide})
 const glass=mount(group,new T.Mesh(new T.PlaneGeometry(2,2),material),0,0,.013)
 glass.scale.x=-1
 glass.userData.local=true
 glass.geometry.addEventListener('dispose',()=>{
  material.dispose()
  if(cpu)map.dispose()
  else rear.dispose()
 })
 build(group,box=>{
  box(0,0,-.02,2.096,2.26,.043,ink,-2)
  box(0,1.37,-.028,.18,.71,.04,ink,-2)
  box(0,1.74,-.047,.28,.25,.05,ink,-2)
  box(0,-1.09,0,1.99,.035,.012,steel,-2)
  box(0,-1.23,-.024,.29,.21,.022,ink,-2)
  box(.72,-1.065,.003,.051,.062,.012,0x59efb6,-2)
 })
 return {group,camera,map,glass,rear,aspect,last:-1}
}
function reflect(w,s){
 const t=s.t
 if(!w.r?.software&&!w.r?.setRenderTarget)return
 const {road,c,r,scene}=w
 // As the coach enters the fog, the driver checks the actual rear glass.
 const pitch=w.opt.reduce?+(t>1.21&&t<12.72):ease((t-.68)/.74)*ease((13.12-t)/1.09)
 const age=t-(s.at?.[5]??100)
 const check=ease((t-11.68)/1.45)*ease((19.05-t)/.74)
 const reply=ease(age/.16)*ease((1.82-age)/.93)
 mirrorTint(w.road.convoy,reply)

 const mirror=road.mirror??=rearView(w)
 const {camera,group,aspect,map,rear}=mirror
 group.visible=false
 if(pitch===1)return
 camera.fov=22-check*4
 camera.updateProjectionMatrix()
 const wide=c.aspect>1.1,width=Math.min(.68,.54/c.aspect)*(1+.235*check)
 mirror.glass.material.color.setRGB(.68+reply*.31,.82+.15*reply,.86-.19*reply)
 const y=wide?.57:t<2?.57:.365
 group.position.set(wide?.59*(1-check):0,y+pitch*.78-check*(wide?.515:.34),-1)
 group.scale.set(width,width*c.aspect/aspect,1)
 if(Math.abs(mirror.last-t)>(r.software?.09:.038)){
  mirror.last=t
  camera.position.copy(c.position)
  camera.lookAt(road.rearAim)
  if(r.software){
   rear.render(scene,camera)
   map.needsUpdate=true
  }else{
   const previous=r.getRenderTarget()
   r.setRenderTarget(rear)
   try{r.render(scene,camera)}finally{r.setRenderTarget(previous)}
  }
 }
 group.visible=true
}
function mirrorTint(coach,reply){
  for(const m of coach?.userData?.lamps49||[]){
   m.material.color.setRGB(.06+.94*reply,.085+.74*reply,.1+.33*reply)
  }
}
function reliefCoach(scene){
 const bus=mount(scene,prop('bus'))
 coachTrim(bus)
 shadow(bus,0,.061,0,1.52,5.63)
 build(bus,(box,b)=>{
  // Cream front seen in the mirror, teal flanks and rear at the overtake.
  box(0,.96,5.504,2.31,.43,.055,0xf3ead7)
  box(0,.61,5.49,2.24,.19,.09,0xc7c3b5)
  box(0,.96,5.54,.96,.191,.035,ink)
  box(0,3.086,5.23,1.98,.095,.39,0xf3ead7)
  for(const d of sides){
   box(d*.935,.79,5.541,.35,.131,.019,0xfff4cc,-2)
   box(d*.931,.81,-5.544,.38,.161,.028,signal,-2)
   box(d*.93,2.85,-5.407,.11,.36,.091,signal,-2)
  }
  box(0,2.64,-5.405,1.65,.476,.129,ink)
  plate(b,'MIREN',0,2.775,5.55,1.94,.344, '#111918','#ffc64a')
 })
 bus.userData.lamps49=sides.map(d=>{
  const lamp=mount(bus,new T.Mesh(new T.PlaneGeometry(.38,.153),new T.MeshBasicMaterial({color:0xffec97})),d*.938,2.927,5.561)
  lamp.userData.local=true
  return lamp
 })
 const back=mount(bus,new T.Group(),0,2.63,-5.482,pi)
 plate({group:back},'MIREN',0,0,0,1.47,.373,'#111918','#ffc64a')
 return bus
}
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
 const slide=rockfall(scene,blocked)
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
 const convoy=reliefCoach(scene)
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
 const relief=['van','truck','truck','van'].map((name,i)=>{
  const vehicle=mount(scene,new T.Group())
  mount(vehicle,prop(name))
  const y=name==='van'?2.45:3.12,z=name==='van'?1.96:3.47
  shadow(vehicle,0,.04,0,name==='van'?1.09:1.33,name==='van'?2.92:4.2)
  if(i===3)build(vehicle,(box,b)=>{
   // Road crew carrier. A chevron grille, amber bar and roof ladders.
   for(const d of sides){
    box(d*.713,2.426,-.46,.104,.151,3.35,ink)
    box(d*.342,2.524,-.46,.078,.094,3.76,amber)
    box(d*.994,.891,.03,.039,.156,4.84,amber,-2)
    for(let h=-2;h<=2;h++)box(d*.424,.741+h*.084,2.736,.82,.065,.026,h%2?ink:amber,-2,0,d*.244)
   }
   for(let h=-5;h<=5;h++)box(0,2.524,-.46+h*.321,.69,.057,.071,steel)
   plate(b,'MIREN',0,1.973,1.82,1.19,.31,'#182633','#ffc661')
  })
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
  diffuse(vehicle,name==='van'?1.38:1.82,name==='van'?.67:.79,name==='van'?2.733:4.047,0xffe3a2,1.12)
  return {vehicle,lamp}
 })
 return {clear,fall,blocked,safe,...slide,convoy,shelter,relief}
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
 const {c,road:{clear,fall,safe,blocked,convoy}}=w,t=s.t
 tumble(w.road,t,k)
 // Advance as soon as the player commits. The approach is common to
 // both lanes, so a late tap still has the entire original decision window.
 const commit=s.at?.[1]??8.55
 const lead=Math.max(0,8.55-commit)*.88
 const clock=t+lead*ease((t-commit)/(.62+.39*lead))*ease((23-t)/12)
 const surge=ease((t-17.97)/3.44)-ease((t-21.73)/4.01)
 const sprint=ease((t-27.1)/2.77)
 // After the relief trucks have passed, Safiya can ease onto the right
 // shoulder to wave the coach through. Time is relative to the actual vote.
 const guide=s.record?.[7]===0&&s.at?.[7]!=null
 const since=guide?Math.max(0,t-s.at[7]):0
 const yieldLane=ease(since/1.14)
 const over=ease(since/clamp(29.92-(s.at?.[7]??27.6),2.32,3.47))
 const time=crawl(clock)+1.2*surge+.58*sprint-.69*ease(since/1.98)
 w.road.time=time
 const route=s.routes?.[0]||0
 const join=ease((clock-8.59)/1.17)*ease((12.19-clock)/1.76)
 const lane=clear*2.11*join
 const eye=place(7,time,route,lane)
 const inspect=ease((t-2.33)/1.87)*ease((9.72-clock)/1.11)
 const high=ease((t-17.42)/4.71)*ease((27.9-t)/3.11)
 eye.y+=1.62+.946*inspect+high*.27+k*.055*Math.sin(t*6)
 const dodge=ease((t-1.71)/.74)*ease((3.58-t)/1.08)
 const bounce=Math.max(0,t-strike)
 const jolt=k*Math.sin(bounce*24)*Math.exp(-5.9*bounce)
 eye.x+=k*.228*Math.sin(t*1.87)-.94*dodge
 eye.y+=.17*jolt-.16*dodge
 const look=place(7,time+1.17,route,clear*1.91*ease((clock-8.4)/1.11)*ease((11.12-clock)/1.41))
 look.y+=1.29+.5*high+.68*ease((t-.56)/.93)*ease((2.42-t)/.57)
 look.x-=1.32*dodge
 const pin=fall.localToWorld(new V(0,.53,.46))
 look.lerp(pin,inspect)
 const pass=ease((clock-10.52)/2.03)*ease((23.8-t)/2)
 const shoulder=1.83*pass+1.64*sprint
 eye.x+=shoulder+(2.31-shoulder)*yieldLane
 const glance=k*ease((since-.49)/.72)*ease((3.05-since)/1.11)
 look.x+=(1.3*pass+1.9*sprint)*(1-yieldLane)-1.46*yieldLane-4.37*glance
 eye.y-=.141*glance
 c.position.copy(eye)
 const dist=look.distanceTo(eye)
 const half=(1-inspect)*dist*(.46+k*(surge*.08+sprint*.059))+inspect*5.14
 const height=(1-inspect)*dist*(.561+k*(surge*.097+sprint*.069))+inspect*3.39
 const turn=route*(ease((time-8)/1.76)-2*ease((time-10.1)/2.13)+ease((time-13)/2))
 const roll=.022*Math.sin(t*1.76)+.018*Math.sin(t*.79)+turn*.077-clear*join*.043
 aim(c,look,half,height,k*(roll+.056*dodge+.026*jolt-.063*glance))
 const gap=1.41-.41*ease((t-17.42)/4.1)
 const lost=guide?0:ease((t-(s.at?.[7]??27.6))/3.64)
 const follow=time-gap+2.246*over-2.13*lost
 const tail=1.84*pass+clear*2.11*ease((follow-6.3)/.83)*ease((8.71-follow)/.67)*(1-pass)
 const change=ease(since/.87)
 steer(convoy,7,follow,route,tail*(1-change)-1.91*change)
 convoy.rotation.y+=pi
 convoy.position.y+=.06
 w.road.rearAim=place(7,time-gap,route,tail)
 w.road.rearAim.y+=1.56
 for(const [i,{vehicle,lamp}] of w.road.relief.entries()){
  const eta=[12.65,19.73,21.11,15.7][i]
  const dt=i===0?eta-clock:eta-t
  const loc=crawl(eta)+dt*.81+(i===0||i===3?0:1.08)
  const oncoming=roadPos(7,loc,route)
  oncoming.x-=1.82
  const approach=place(7,loc-.13,route,-1.82)
  vehicle.position.copy(oncoming);vehicle.lookAt(approach)
  // Keep passing trucks alive until they have left the rear mirror too.
  vehicle.visible=clock>9.65&&dt>(i===0?-.54:-3.5)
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
  const tunnel=s.routes?.[0]===-1?(s.m===1?ease((s.t-11.14)/.85)*ease((26.33-s.t)/.83):
   ease((w.road.time-11.33)/.65)*ease((23.62-w.road.time)/.56)):0
  w.rain.material.opacity=(s.m===1?.2:.198)*(1-tunnel)
  if(s.m===1){
   w.rain.rotation.y=w.c.rotation.y
   w.road.dash.wiper.rotation.z=.035+(w.road.dash.wiper.rotation.z-.035)*(1-tunnel)
   if(w.key){
    // Overhead sodium and daylight housings briefly tint the van roof.
    const strip=.5+.5*Math.cos(w.c.position.z*pi/4)
    const section=.5+.5*Math.sin(w.c.position.z*pi/96)
    w.key.intensity=1.95-tunnel*(.97-k*.42*strip)
    w.key.color.setRGB(1-.35*tunnel*section,.847+.128*tunnel*section,.646+tunnel*(.595*section-.211))
   }
  }
  if(s.m===7){
   w.rain.rotation.y=w.c.rotation.y
   w.rain.visible=!!k
   w.road.dash.wiper.rotation.z=.035+(w.road.dash.wiper.rotation.z-.035)*(1-tunnel)
   // Clouds blow across the exposed bend as the driver loses sight of it.
   const mist=ease((s.t-18.36)/3.58)*ease((27.38-s.t)/3.62)
   if(w.scene.fog)w.scene.fog.density=.0089+.026*mist*(1-tunnel)
   headland(w,mist)
  }
 }
 if(w.fill){w.fill.position.copy(w.c.position);w.fill.position.y+=.83}
 if(s.m===7){
  reflect(w,s)
  if(id===5&&w.road.mirror?.group.visible)marks.push({object:w.road.mirror.glass,side:1,safe:true})
 }
 w.scene.updateMatrixWorld()
 return marks
}
