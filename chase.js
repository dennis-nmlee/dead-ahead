// Moving props are batched like the rest of the level. Each pick comes from
// projecting the object pivot, including on the CPU renderer. No DOM offsets.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=35'

const cache=new WeakMap()
const steel=0x657987,black=0x15212b,ink=0x0b151c,paint=0xe8e7d7,amber=0xffac19
const red=0xff3b20,green=0x4ff3b5
function smooth(x){
 x=Math.max(0,Math.min(1,x))
 return x*x*(3-2*x)
}
export function sway(s){
 const a=s.swerve
 if(!a||s.m!==7)return 0
 const t=s.t-a.t
 return a.side*1.46*smooth(t/.53)*smooth((1.68-t)/.98)
}
function unit(parent,build){
 const b=new Block()
 build(b.box.bind(b),b)
 const g=b.finish()
 parent.add(g)
 return g
}
function rig(){
 return {root:new T.Group(),pivots:{}}
}
// The first aid case is coated safety yellow, the soft luggage is oxblood.
// Recolour only our local copies. Base geometry is shared by the other levels.
function cargo(name){
 const mesh=prop(name)
 mesh.geometry=mesh.geometry.clone();mesh.userData.local=true
 const c=mesh.geometry.attributes.color,hard=name==='case'
 const dye=new T.Color(hard?0xffcf08:0x971e23)
 for(let i=0;i<c.count;i++){
  const x=c.getX(i),y=c.getY(i),z=c.getZ(i)
  if(hard?x>y*2&&x>.25:(z>x*1.4||x>y*2))
   c.setXYZ(i,dye.r,dye.g,dye.b)
 }
 mesh.geometry.center()
 mesh.scale.setScalar(.49/mesh.geometry.boundingBox.getSize(new T.Vector3()).x)
 return mesh
}
function conveyor(){
 const r=rig()
 unit(r.root,(box)=>{
  box(0,-.316,0,4.6,.175,.56,black)
  box(0,-.236,0,4.6,.025,.55,steel)
  box(0,-.285,.285,4.6,.11,.04,0x275166)
  box(0,-.247,.307,4.6,.013,.007,amber,-2)
  box(0,-.37,.301,4.6,.03,.02,steel)
  for(let i=-3;i<=3;i++){
   const x=i*.66
   box(x,-1.28,.17,.079,1.87,.115,steel)
   box(x,-.47,.17,.098,.085,.13,black)
   box(x,-.302,.312,.12,.04,.01,ink)
   box(x,-.301,.321,.044,.014,.01,i%2?green:amber,-2)
   box(x+.18,-.67,.17,.049,.69,.038,steel,-1,0,-.58)
  }
 })
 r.rollers=unit(r.root,(box)=>{
  for(let i=-25;i<=25;i++){
   box(i*.1,-.215,0,.086,.038,.52,0x49535c)
   box(i*.1,-.196,0,.015,.006,.5,0x8b9ba4)
  }
 })
 r.pivots[0]=cargo('bag');r.pivots[1]=cargo('case')
 r.root.add(r.pivots[0],r.pivots[1])
 return r
}
function pass(){
 const r=rig()
 for(const side of [-1,1]){
  const group=new T.Group()
  r.pivots[side]=group;r.root.add(group)
  group.stop=unit(group,(box,b)=>{
   for(const x of [-.26,.26]){
    b.add('cone',x,-.32,.175,0,.34)
    box(x,-.34,0,.043,.68,.053,black)
    box(x,.18,0,.073,.029,.071,ink)
    box(x,.208,0,.057,.046,.053,red,-2)
   }
   box(0,.013,0,.662,.272,.052,black)
   box(0,.014,.03,.64,.24,.02,red,-2)
   for(const d of [-1,1])box(0,.015,.048,.07,.27,.02,0xfff4df,-2,0,.785*d)
   for(const d of [-1,1])for(let j=-1;j<=1;j++){
    box(d*.232,j*.071,.046,.091,.027,.01,0xffa215,-2)
   }
  })
  group.open=unit(group,(box)=>{
   for(const d of [-1,1]){
    box(.27*d,-.34,0,.042,.74,.055,black)
    box(.27*d,.076,0,.048,.19,.061,green,-2)
    box(.27*d,-.315,0,.13,.06,.21,steel)
   }
   box(0,0,0,.415,.29,.051,black)
   for(const x of [-.079,.079])for(const d of [-1,1])
    box(x+side*.004,d*.053,.031,.14,.046,.02,green,-2,0,-side*d*.78)
  })
 }
 return r
}
function checkpoint(){
 const r=rig()
 // The boom pivots on the near bollard. Mirror the whole frame for the far lock.
 unit(r.root,(box)=>{
  for(let i of [-1,1]){
   box(.585*i,-.815,0,.19,1.48,.245,0x284350)
   box(.585*i,-.18,0,.2,.29,.255,amber)
   box(.585*i,-.336,0,.21,.03,.27,black)
   box(.585*i,-.04,0,.21,.085,.27,steel)
   box(.585*i,-.47,.123,.135,.125,.009,black)
   for(let k=0;k<3;k++)box(.585*i,-.509+.034*k,.13,.108,.012,.01,steel)
  }
  box(.585,0,.147,.326,.339,.071,ink)
  box(.585,0,.193,.272,.284,.025,0x13625a)
  box(.585,0,.217,.259,.264,.024,black)
  for(const d of [-1,1])box(.585+.053*d,.027,.244,.173,.044,.021,green,-2,0,-d*.68)
  box(.585,-.028,.239,.055,.152,.022,green,-2)
 })
 r.boom=unit(r.root,(box)=>{
  box(.585,0,0,1.226,.143,.106,black)
  box(.585,0,.05,1.196,.12,.045,paint)
  for(let k=0;k<7;k++)box(.108+.16*k,0,.073,.074,.121,.014,red,-2,0,-.31)
  box(0,0,.067,.145,.171,.13,steel)
  box(0,0,.142,.084,.084,.047,black)
 })
 r.boom.position.set(-.585,0,.018)
 r.signal=unit(r.root,(box)=>{
  box(-.585,.122,.016,.089,.083,.085,red,-2)
 })
 const pivot=new T.Object3D()
 pivot.position.set(.585,0,.24);r.root.add(pivot)
 r.pivots[1]=r.pivots[-1]=pivot
 return r
}
const build={gate:checkpoint,belt:conveyor,bend:pass}
function place(g,c,depth,h,scale){
 const dir=c.getWorldDirection(new T.Vector3())
 dir.y=0;dir.normalize()
 g.position.copy(c.position).addScaledVector(dir,depth)
 g.position.y-=h
 g.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),dir)
 g.scale.setScalar(scale)
}
// The lens sets the station spacing. Vertical supports continue below the road
// so that crests and sloped approaches don't leave floating bollards.
export function setPiece(world,s,items,dt){
 const {scene,c}=world,first=items[0],kind=first?.stunt
 let r=cache.get(scene)
 if(!kind||!build[kind]){
  if(!r)return null
  const release=r.kind==='gate'&&s.lift?.t>=r.seen?s.lift.t:r.seen
  const exit=s.t-release
  if(exit<0||exit>.64||world.opt.reduce){r.root.visible=false;return null}
  if(!r.root.visible)return null
  if(r.kind==='gate'){
   r.boom.rotation.z=1.52*smooth(exit/.43)
   r.signal.visible=false
   r.root.position.copy(r.origin).addScaledVector(r.approach,smooth(exit/.64)*r.depth*.85)
  }
  if(r.kind==='bend'){
   for(const side of [-1,1]){
    const sign=r.pivots[side]
    if(sign.open.visible)sign.position.y=-1.3*smooth(exit/.26)
    else if(!s.swerve||s.t-s.swerve.t>.7)sign.rotation.x=-1.6*smooth(exit/.4)
   }
  }
  if(r.kind==='belt'){
   const k=s.pickup?.side
   if(k!=null&&s.t-s.pickup.t<.7){
    const box=r.pivots[k]
    box.position.y=.41*smooth(exit/.48)
    box.position.z=.85*smooth(exit/.5)
    box.rotation.z=.62*smooth(exit/.48)
    box.scale.setScalar(r.size[k]*(1-smooth(exit/.5)))
   }
   r.root.position.y=r.y-1.9*smooth(exit/.58)
  }
  return null
 }
 if(!r||r.kind!==kind){
  if(r)scene.remove(r.root)
  r=build[kind]();r.kind=kind
  scene.add(r.root);cache.set(scene,r)
 }
 const u=first.u,t=s.t,aspect=Math.min(c.aspect,1)
 const half=Math.tan(c.fov*Math.PI/360)
 const depth=kind==='bend'?11.3-5.4*u:kind==='gate'?6.1-2.55*u:4.15-1.58*u
 const span=half*depth*aspect
 r.seen=t;r.root.visible=true
 place(r.root,c,depth,kind==='bend'?.83:kind==='belt'?(c.aspect>1?.20:.47):c.aspect>1?.28:.48,span)
 r.y=r.root.position.y
 if(kind==='belt'){
  // The drone's pickup cradle banks with its camera. Keep its rollers below
  // the two cases even when the drone climbs through the next gantry.
  if(world.flying){
   r.root.quaternion.copy(c.quaternion)
   r.root.position.set(0,-.03*half*depth,-depth).applyMatrix4(c.matrixWorld)
   r.y=r.root.position.y
  }
  const slide=(u-.5)*(world.opt.reduce?.12:.39)
  r.rollers.position.x=slide%.1
  r.size??={}
  for(let i=0;i<2;i++){
   const mesh=r.pivots[items[i].side],x=(i?1:-1)*.435
   mesh.position.set(x+slide,0,0)
   mesh.rotation.set(0,i?-.15:.22,0)
   mesh.scale.setScalar(r.size[items[i].side]??=mesh.scale.x)
  }
 }else if(kind==='bend'){
  for(const p of items){
   const g=r.pivots[p.side]
   g.rotation.x=0
   g.stop.visible=!p.safe;g.open.visible=!!p.safe
   g.position.x=p.side*(.45+.085*u)
   g.position.y=.012*Math.sin(6*t)
   // Give the signs an independent vertical size on broad, shallow displays.
   g.scale.setScalar(Math.min(1,3.7/span))
  }
 }else{
  r.origin=r.root.position.clone()
  r.depth=depth
  r.approach=c.getWorldDirection(new T.Vector3()).negate()
  r.boom.rotation.z=0
  r.root.scale.x*=first.side
  r.signal.visible=world.opt.reduce||Math.sin(t*9)>-.18
 }
 r.root.updateMatrixWorld(true)
 return items.map(item=>{
  const p=r.pivots[item.side].getWorldPosition(new T.Vector3()).project(c)
  return {...item,ground:true,x:(1+p.x)*innerWidth*.5,y:(1-p.y)*innerHeight*.5}
 })
}
