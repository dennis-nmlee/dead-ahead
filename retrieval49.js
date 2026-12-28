// Hardware shared by Ostra's motorised switchgear and the field unit.
// The receiver's gear shaft exits on the left, in line with the pivot.
import * as T from './three.js'
import {Block} from './graphics.js?v=49'
import {ease} from './routes.js?v=36'
const carbon=0x182531,boot=0x0e151d,steel=0xabb8bd,trim=0x526675,amber=0xf49d22
const rod=new T.CylinderGeometry(1,1,1,10),pi=Math.PI
export function receiver(b,x,y,z,s=1){
 const box=(u,v,w,a,h,d,color,lit=-1)=>b.box(x+u*s,y+v*s,z+w*s,a*s,h*s,d*s,color,lit)
 const shaft=(u,v,w,r,h,c,axis=0)=>b.form(rod,x+u*s,y+v*s,z+w*s,r*s,h*s,r*s,c,0,0,axis)
 box(0,0,-.055,.25,.36,.235,carbon)
 box(0,0,.069,.26,.322,.044,amber)
 box(0,.044,.096,.211,.147,.018,boot)
 for(let i=0;i<4;i++){
  box(-.064+.043*i,.019+.012*i,.107,.022,.043+.024*i,.006,0x65e4ff,-2)
  box(0,-.062-i*.02,.097,.166,.012,.013,carbon)
 }
 shaft(-.201,0,0,.047,.166,steel,pi/2)
 shaft(-.144,0,0,.087,.072,trim,pi/2)
 shaft(-.166,0,0,.07,.049,boot,pi/2)
 shaft(.071,.184,0,.041,.087,trim)
 shaft(.071,.378,0,.019,.346,boot)
 shaft(.071,.536,0,.021,.027,amber)
}

function group(parent,make){
 const b=new Block()
 make(b)
 const mesh=b.finish()
 parent.add(mesh)
 return mesh
}
const up=new T.Vector3(0,1,0)
// The FPV camera looks under a telescopic boom. Its self-levelling wrist
// slips the jaws around the handle before the inner stage retracts.
export function retrieval(parent){
 const rig=new T.Group()
 parent.add(rig)
 const barrel=group(rig,b=>{
  b.form(rod,0,.21,0,.062,.42,.062,carbon)
  b.form(rod,0,.54,0,.044,.30,.044,steel)
  b.form(rod,0,.82,0,.032,.36,.032,trim)
  for(const y of [.38,.425,.645,.691,.954]){
   const r=y<.5?.068:y<.8?.051:.039
   b.form(rod,0,y,0,r,.026,r,boot)
   b.form(rod,0,y+.017,0,r,.01,r,amber)
  }
 })
 const wrist=group(rig,b=>{
  b.box(0,.118,0,.191,.133,.136,carbon)
  b.box(0,.121,.067,.196,.072,.021,amber)
  b.box(0,.121,.081,.13,.037,.009,boot)
  b.form(rod,0,.18,0,.058,.223,.058,trim,0,0,pi/2)
  for(const d of [-1,1]){
   b.form(rod,.112*d,.18,0,.032,.028,.032,steel,0,0,pi/2)
   b.box(.084*d,.068,0,.019,.033,.21,steel)
  }
 })
 const jaws=[-1,1].map(d=>group(wrist,b=>{
  b.box(0,.015,0,.129,.141,.029,steel)
  b.box(0,.018,.013*d,.132,.074,.014,amber)
  b.box(0,-.045,-.019*d,.13,.024,.055,steel)
  b.box(0,-.034,-.021*d,.127,.011,.043,boot)
 }))
 const locked=group(wrist,b=>b.box(0,.12,.089,.106,.022,.009,0x5affbd,-2))
 const pin=new T.Vector3(),base=new T.Vector3(),target=new T.Vector3(),axis=new T.Vector3()
 return (camera,log,side,age,k)=>{
  rig.visible=age>=0&&age<.82
  log.visible=age<.82
  log.rotation.set(0,0,0)
  if(!rig.visible)return
  const extend=ease(age/.22),close=ease((age-.22)/.105)
  const haul=ease((age-.325)/.495),swing=Math.sin(pi*haul)
  // Clear the belt edge before drawing the case into the belly cradle.
  // The handle remains fixed inside the jaws through the entire arc.
  camera.localToWorld(target.set(side*.43,-1.41,.55))
  const lane=log.position.x
  log.position.lerp(target,haul)
  // Keep travel in the chosen lane until the low steel tool chest
  // clears the corner guards, even when picking up across the lens.
  log.position.x=lane+(target.x-lane)*ease((haul-.34)/.66)
  log.position.y+=.39*swing+.13*Math.sin(2*pi*haul)
  log.rotation.set(-.22*haul,.11*k*swing,-.082*side*k*swing)
  const grip=log.localToWorld(pin.set(0,.742,0))
  camera.localToWorld(base.set(.44*side,.43,.03))
  wrist.position.lerpVectors(base,grip,extend)
  wrist.position.y+=.25*Math.sin(pi*extend)
  wrist.quaternion.copy(log.quaternion)
  for(let i=0;i<2;i++)jaws[i].position.z=(i?1:-1)*(.123-.075*close)
  locked.visible=close>.9
  wrist.localToWorld(axis.set(0,.18,0)).sub(base)
  barrel.position.copy(base)
  barrel.scale.y=axis.length()
  barrel.quaternion.setFromUnitVectors(up,axis.normalize())
 }
}
