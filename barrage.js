// Original signal interceptors. A station consists of a depth, a radius and a
// surface colour. Joining stations bakes the bevels, ducts and optics into the
// same vertex-colour batches that draw the level, also on the CPU renderer.
import * as T from './three.js'
import {Block} from './graphics.js?v=33'
const rigs=new WeakMap()
const clamp=x=>Math.min(1,Math.max(0,x))
const tau=Math.PI*2
const carbon=0x101921, rubber=0x080d13, steel=0x465969, edge=0xc5d4d5, white=0xf7f5d6
const red=0xff3519, gold=0xffad28
const paint=[0xfe642d,0xf8a41b,0xf5e9c9,0xc8ddee,0xff7835,0xfdb331,
 0x72e7db,0xface52,0x76d6da,0xf0eff0,0xf4a643,0xff6426]
const sides=[-1,1]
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
function led(b,x,y,z,w,h,col=red,a=0){
 b.box(x,y,z,w,h,.028,col,-2,0,a)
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
// Hotel scanning heads run along brass rails. A silent pulse closes the
// iris. The mechanism never sprays debris into a room occupied by guests.
function scanner(){
 const group=new T.Group(),b=new Block()
 b.box(0,.93,-.32,.074,1.21,.065,steel)
 b.box(0,1.54,-.32,.46,.092,.22,carbon)
 for(const x of [-.202,.202])b.box(x,1.53,-.31,.026,.106,.202,0xcf9c58)
 for(const side of sides){
  b.box(side*.61,.24,-.23,.081,.75,.162,0xc89552)
  b.box(side*.592,0,.018,.171,.162,.372,steel)
  b.box(side*.323,.598,-.26,.667,.097,.151,0xb88955)
 }
 shell(b,0,0,[[-.44,0],[-.35,.35,steel],[-.1,.56,0xd5af78],[.16,.535,carbon],[.21,.484,edge],[.24,.414,0x754824],[.23,.393,rubber],[.275,.31,steel],[.28,0,carbon]],20)
 for(let j=0;j<12;j++){
  const a=tau*j/12
  b.box(Math.cos(a)*.36,Math.sin(a)*.36,.269,.053,.035,.027,0xfad48b,-2,0,a)
 }
 group.add(b.finish())
 const iris=new Block()
 shell(iris,0,0,[[0,.29],[.09,.238,0x283845],[.11,.184,0xff9745],[.12,.13,red],[.14,0,0xffdda2]],16,1,-2)
 led(iris,.027,.048,.147,.201,.026,white,-.2)
 const lens=iris.finish();lens.position.z=.31;group.add(lens)
 group.userData.lens=lens;group.userData.rotors=[]
 return group
}
function machine(kind,mission,cpu){
 if(mission===3&&kind!==5)return scanner()
 const group=new T.Group(),b=new Block()
 const coat=kind===5?0x00bae4:paint[mission%paint.length],flash=kind===5?0x11faff:kind===2?0xff6310:red
 const rotors=[]
 function duct(x,y,r,tilt=0){
  const s=Math.sign(x)||1
  shell(b,x,y,[[-.11,r],[.045,r,carbon],[.104,r*.91,coat],[.106,.8*r,edge],[.04,.719*r,steel],[-.09,.66*r,carbon],[-.09,0,rubber]],cpu?10:14)
  const fan=makeFan(r*.695,s)
  fan.position.set(x,y,.035)
  fan.rotation.x=tilt
  group.add(fan);rotors.push({fan,s})
  led(b,x,y-r*.86,.124,r*.48,.038)
 }
 function wing(s,x,y,w,h,a,bright=true){
  b.box(x*s,y,0,w,h,.27,carbon,-1,0,a*s)
  b.box(x*s,y,.086,w*.93,h*.79,.182,bright?coat:steel,-1,0,a*s)
  if(bright)led(b,x*s,y-.012,.181,w*.56,.029,white,a*s)
 }
 // The fuselage is broad enough to be picked out even at the far end of a run.
 shell(b,0,0,[[-.33,0],[-.33,.28,steel],[-.11,.51,carbon],[.103,.482,coat],[.193,.385,steel],[.207,0,carbon]],8,kind===2?1.28:.84)
 for(const s of sides){
  if(kind===0||kind===5){
   // Petrel. Twin forward-facing turbines, suspended chin sensors.
   wing(s,.46,.04,.51,.222,.25,false)
   duct(.701*s,.126,.319)
   wing(s,.43,-.243,.363,.108,-.45)
  }else if(kind===1){
   // Kite. Four outboard impellers and a plated vertical spine.
   for(const up of sides){
    wing(s,.496,up*.297,.635,.136,up*.605,false)
    duct(.72*s,up*.464,.245)
   }
   wing(s,.336,0,.139,.663,0)
  }else if(kind===2){
   // Drop. A large ducted crown and long ventral stabilisers.
   wing(s,.398,.229,.192,.742,.44)
   wing(s,.43,-.429,.177,.767,.585)
   b.box(s*.625,-.659,.12,.152,.136,.13,steel)
   led(b,s*.636,-.677,.204,.105,.052)
   for(let i=0;i<3;i++)b.box(.353*s,-.198-i*.072,.198,.185,.042,.087,rubber,-1,0,-s*.398)
  }else if(kind===3){
   // Manta. Swept amber-tipped wings and recessed induction vanes.
   wing(s,.657,.176,.81,.151,.389)
   wing(s,.675,-.195,.709,.129,-.254,false)
   duct(s*.532,0,.19)
   b.box(s*.931,.067,-.051,.082,.55,.31,steel,-1,-.12*s,.09*s)
   led(b,s*.923,.048,.12,.051,.426,gold,.09*s)
   for(let j=0;j<4;j++)b.box(s*(.66+j*.061),.023,.024,.039,.281+j*.031,.06,carbon,-1,0,-s*.231)
  }else{
   // Pincer. Inverted crescent nacelles guard a dual optical port.
   wing(s,.597,0,.356,.9,0)
   for(const up of sides){
    wing(s,.495,up*.46,.519,.143,-up*.58)
    b.box(s*.742,up*.414,0,.185,.11,.25,steel,-1,0,-s*up*.748)
   }
   duct(.687*s,.053,.231)
   for(let j=0;j<3;j++)led(b,s*.642,-.251-j*.054,.223,.15,.028)
  }
  // Two diagonal shoulder stripes and the central cold sensor.
  b.box(.293*s,.218,.193,.197,.079,.121,carbon,-1,0,-.48*s)
  led(b,.293*s,.218,.259,.126,.041,flash,-.48*s)
  b.box(.223*s,-.254,.2,.117,.091,.112,edge,-1,0,.534*s)
  led(b,.224*s,-.253,.262,.059,.023,0x9cddff,.534*s)
 }
 if(kind===2)duct(0,.557,.368)
 // Nested lens, dark mechanical shutter and a hot core under a glass lip.
 shell(b,0,0,[[.167,.322],[.268,.32,carbon],[.314,.286,edge],[.318,.245,rubber],[.361,.22,steel]],cpu?12:20)
 shell(b,0,0,[[.362,.221],[.368,.171,flash],[.37,.153,0x71140d],[.391,.121,0xff390b],[.414,.089,gold],[.418,0,white]],cpu?10:16,1,-2)
 led(b,-.067,.074,.426,.076,.032,white,-.21)
 if(kind===4)led(b,0,0,.431,.365,.039,rubber)
 for(let j=0;j<6;j++){
  const a=tau*j/6
  b.box(Math.cos(a)*.279,Math.sin(a)*.279,.328,.032,.032,.035,rubber)
 }
 if(kind===5){
  b.box(0,0,.46,.94,.62,.13,0x009bbb,-2)
  for(const d of sides)b.box(d*.22,.081,.55,.56,.064,.03,white,-2,0,d*.54)
 }
 group.add(b.finish())
 if(!cpu){
  const eye=halo(kind===5?0x00dbff:0xff3b0b)
  eye.position.z=.445
  group.add(eye)
  group.userData.eye=eye
 }
 group.userData.rotors=rotors
 return group
}
// A monotone light texture shared by hot optics and short contact sparks.
let bloom
function halo(col){
 if(!bloom){
  const size=48,data=new Uint8Array(size*size*4)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const d=Math.hypot(x+.5-size/2,y+.5-size/2)/(size/2)
   data.set([255,255,255,Math.round(255*clamp(1-d)**3)],(x+y*size)*4)
  }
  bloom=new T.DataTexture(data,size,size);bloom.magFilter=T.LinearFilter;bloom.needsUpdate=true
 }
 return new T.Sprite(new T.SpriteMaterial({map:bloom,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
}
function rig(world){
 const {scene}=world
 let r=rigs.get(scene)
 if(r)return r
 const group=new T.Group()
 const light=new T.PointLight(0xff842e,0,5.5)
 group.add(light);scene.add(group)
 r={scene,group,light,live:[],effects:[],cpu:!!world.r?.software}
 rigs.set(scene,r)
 return r
}
function lens(c){
 return Math.tan(c.fov*Math.PI/360)
}
function place(c,x,y,d){
 const hh=lens(c)*d
 return new T.Vector3(x*hh*c.aspect,y*hh,-d)
}
export function paintShots(world,s,items=[],dt=.016){
 const {c,scene}=world
 // Install the flash light on the first draw to avoid recompiling level shaders at the first attack.
 const r=rig(world),t=s.t,reduce=world.opt?.reduce
 const g=r.group,aspect=Math.min(c.aspect,1)
 g.position.copy(c.position);g.quaternion.copy(c.quaternion)
 if(r.t>t)for(const f of r.effects)f.root.visible=false
 r.t=t
 for(const o of r.live)o.visible=false
 const projected=[]
 for(const p of items){
  const kind=p.kind??0,x=p.x*aspect/c.aspect,y=p.y,u=clamp(p.u??0),d=2.7-u*1.46
  let o=r.live.find(v=>!v.visible&&v.userData.kind===kind)
  if(!o){
   o=machine(kind,s.m,r.cpu);o.userData.kind=kind
   r.live.push(o);g.add(o)
  }
  o.visible=true;o.userData.serial=p.serial
  const seed=Number.isFinite(p.serial)?p.serial:kind
  const bank=Math.sin(t*4.8+seed*1.81)
  const w=lens(c)*d*aspect*(.17+.046*u)
  o.position.copy(place(c,x,y,d))
  o.scale.setScalar(w*(kind===2||kind===4?1.1:1))
  if(o.userData.lens){
   o.rotation.set(0,-x*.18,0)
   o.userData.lens.rotation.y=reduce?0:.64*Math.sin(t*4.4+seed)
   o.userData.lens.rotation.x=reduce?0:.21*Math.cos(t*3+seed)
  }else o.rotation.set((reduce?0:bank*.12)+.15, (reduce?0:Math.cos(t*4.9+seed)*.19)-x*.3,reduce?0:bank*.21,'YXZ')
  for(const {fan,s:side} of o.userData.rotors)fan.rotation.z=t*side*(reduce?2.7:18+u*12)
  const eye=o.userData.eye
  if(eye)eye.scale.setScalar(1.05+u*.52+(reduce?0:.18*Math.sin(10*t+seed)))
  projected.push({...p,x:(1+x)*innerWidth*.5,y:(1-y)*innerHeight*.5})
 }
 r.light.intensity=0
 for(const f of r.effects)if(f.root.visible)animate(r,f,dt,reduce)
 return projected
}
// Recycle the same small set of projectiles and impact assemblies even when the
// player clears several objects on consecutive frames. The late debris is kept
// distinct from a clean miss, which only sends a blue tracer into the distance.
const tube=new T.CylinderGeometry(1,1,1,6)
const ball=new T.IcosahedronGeometry(1,0)
const ring=new T.RingGeometry(.94,1,30)
const up=new T.Vector3(0,1,0)
const effectMaterials=new Map()
function fx(parent,geometry,color){
 if(!effectMaterials.has(color)){
  effectMaterials.set(color,new T.MeshBasicMaterial({color,side:T.DoubleSide,depthWrite:true,fog:false}))
 }
 const o=new T.Mesh(geometry,effectMaterials.get(color))
 parent.add(o);return o
}
function buildEffect(r){
 const root=new T.Group(),impact=new T.Group(),beam=new T.Group()
 r.group.add(root);root.add(beam,impact)
 const shaft=fx(beam,tube,0x22d9ff),core=fx(beam,tube,0xfbfeff)
 const flash=fx(impact,ball,0xffeb9f),arc=fx(impact,ring,0xffcd61)
 const shards=[],smoke=[]
 for(let i=0;i<(r.cpu?6:10);i++){
  const pieces=new Block()
  const dir=i*2.39996
  // One side peels off in plates, the other breaks up into shrapnel.
  pieces.box(0,0,0,.08+(i%3)*.034,.044,.073,i%2?steel:carbon)
  pieces.box(.01,.023,0,.092,.025,.07,i%3?0xd9681d:edge)
  const metal=pieces.finish()
  const spark=fx(impact,tube,i%2?0xff722b:0xffea92)
  impact.add(metal)
  shards.push({metal,spark,dir,factor:.48+.46*((i*7+2)%11)/10})
 }
 for(let i=0;i<3;i++){
  const puff=r.cpu?fx(impact,ball,i===1?0x49525a:0x2b3743):halo(i===1?0x919599:0x343739)
  if(!r.cpu){
   puff.material.blending=T.NormalBlending
   impact.add(puff)
  }
  smoke.push(puff)
 }
 let glow
 if(!r.cpu){
  glow=halo(0xff842d)
  impact.add(glow)
 }
 return {root,beam,shaft,core,flash,impact,arc,shards,smoke,glow}
}
const delta=new T.Vector3()
function tracer(o,from,to,radius){
 delta.copy(to).sub(from)
 o.position.copy(from).addScaledVector(delta,.5)
 o.scale.set(radius,delta.length(),radius)
 o.quaternion.setFromUnitVectors(up,delta.normalize())
}
export function fire(world,s,p,hit){
 const r=rig(world),c=world.c
 let f=r.effects.find(v=>!v.root.visible)
 if(!f){
  if(r.effects.length>=8)f=r.effects.reduce((a,b)=>a.age>b.age?a:b)
  else {f=buildEffect(r);r.effects.push(f)}
 }
 const x=2*p.x/innerWidth-1,y=1-2*p.y/innerHeight
 const target=hit&&r.live.find(o=>o.visible&&o.userData.serial===p.serial)
 const d=target?-target.position.z:hit?1.95:3.38
 const end=place(c,x,y,d)
 if(target)target.visible=false
 f.age=0
 f.fresh=true
 f.hit=!!hit&&s.m!==3
 f.phase=(r.turn=(r.turn||0)+1)*2.4
 f.root.visible=true
 f.beam.visible=true
 f.impact.visible=f.hit
 f.impact.position.copy(end)
 f.radius=d*lens(c)*Math.min(1,c.aspect)
 f.impact.scale.setScalar(f.radius)
 const from=place(c,r.turn%2?.177:-.177,-1.22,.36)
 f.end=end;f.from=from
 animate(r,f,0,!!world.opt?.reduce)
}
function animate(r,f,dt,reduce){
 // Do not age out an effect before it reaches its first displayed frame on a
 // slower device. Further frames respect the simulation clock, including pause.
 if(!f.fresh)f.age+=Math.min(.12,Math.max(0,dt))
 if(dt>0)f.fresh=false
 const a=f.age,life=reduce?.185:f.hit?.59:.142
 if(a>=life){f.root.visible=false;return}
 const u=a/life
 f.beam.visible=a<.123
 if(f.beam.visible){
  const t=clamp(a/.123)
  const start=f.from.clone().lerp(f.end,t*t*.988)
  const v=f.end.clone().lerp(f.from,.018)
  const width=f.radius*(reduce?.0018:.0028)*(1-.65*t)
  const side=(f.from.x<0?-1:1)
  tracer(f.shaft,start,v,width*1.9)
  start.x+=width*side*1.44;v.x+=width*side*1.44
  tracer(f.core,start,v,width)
 }
 if(!f.hit)return
 const flare=clamp(1-a/.178)
 f.flash.visible=a<.15
 f.flash.scale.setScalar((reduce?.055:.182)*flare)
 if(f.glow){
  f.glow.scale.setScalar((reduce?.36:.97)*(.6+.4*flare))
  f.glow.material.opacity=flare
 }
 f.arc.visible=a<.19
 f.arc.scale.setScalar((reduce?.17:.28)*Math.sqrt(clamp(a/.19))+.024)
 if(!reduce){
  const strength=flare*flare*13
  if(strength>r.light.intensity){
   r.light.position.copy(f.end);r.light.position.z+=.24
   r.light.intensity=strength
  }
 }
 const distance=Math.sqrt(u)*(reduce?.19:.61)
 for(const {metal,spark,dir,factor} of f.shards){
  const rad=dir+f.phase,cs=Math.cos(rad),sn=Math.sin(rad)
  const spread=distance*factor
  metal.visible=!reduce
  spark.visible=a<.192
  if(!reduce){
   metal.position.set(cs*spread*.74,sn*spread*.74-u*u*.78,-.12+factor*.22*u)
   metal.rotation.set(a*10+rad,a*(18+factor),a*14)
   metal.scale.setScalar((1-u*u)*factor)
  }
  spark.position.set(cs*spread,sn*spread-.12*u*u,.115+spread*.15)
  spark.rotation.z=rad-Math.PI/2
  spark.scale.set(.006,(.175-.72*a)*factor,.006)
 }
 for(let i=0;i<f.smoke.length;i++){
  const puff=f.smoke[i]
  puff.visible=!reduce&&a>.025
  if(!puff.visible)continue
  const q=i-1
  puff.position.set(q*(.034+u*.083),u*(.34-.05*i)-.06+q*q*.05,-.12)
  const size=(1-u)*(.68+u*.48)
  puff.scale.setScalar(r.cpu?size*.099:size)
  if(!r.cpu)puff.material.opacity=(1-u)*.89
 }
}
