import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {flight,pulse} from './flight35.js?v=35'
import {incoming,plan} from './salvo.js?v=35'
import {lens} from './cinema.js?v=35'
import {pick,project} from './picking.js?v=35'
import {speeds} from './routes.js?v=35'

function rig(){
 return {scene:new T.Scene(),c:new T.PerspectiveCamera(60,.4,.055,400),opt:{}}
}
function camera(world,s,aspect=.4){
 const {c}=world,a=lens(s,world.opt.reduce)
 c.aspect=aspect;c.fov=aspect<.82?a.fov:a.wideFov
 c.updateProjectionMatrix()
 c.position.set(...a.pos);c.lookAt(...a.look);c.rotateZ(a.roll);c.updateMatrixWorld()
}

test('survey drones keep separate flight lanes and visible centres through banked and reduced-motion turns',()=>{
 const kinds=new Set()
 for(const m of [1,2,5,6,7,9]){
  const world=rig()
  for(const reduce of [false,true])for(const lane of [-1,0,1]){
   const s={m,t:0,routes:[lane],seed:917,combat:{resolved:{},assist:reduce}}
   world.opt.reduce=reduce
   for(let i=0;i<360;i++){
    s.t=i/12
    const wave=incoming(s,{reduce})
    const craft=flight(world,s,wave?.items||[])
    if(!craft.length)continue
    for(const aspect of [.4,16/9]){
     camera(world,s,aspect)
     const seen=[]
     for(const {focus,radius,kind} of craft){
      kinds.add(kind)
      const v=focus.clone().project(world.c)
      assert.ok(Math.abs(v.x)<.96&&Math.abs(v.y)<.77&&v.z<1&&v.z>0,'outside view at '+m+' / '+s.t)
      const d=-focus.clone().applyMatrix4(world.c.matrixWorldInverse).z
      const span=radius*world.c.projectionMatrix.elements[5]/d
      assert.ok(span>.034)
      for(const p of seen){
       const gap=Math.hypot((p.v.x-v.x)*aspect,p.v.y-v.y)
       assert.ok(gap>.67*(span+p.span),'overlap at '+m+' / '+s.t)
      }
      seen.push({v,span})
     }
    }
   }
  }
 }
 assert.equal(kinds.size,6)
})

test('changing the lens and moving the player cause parallax without changing the aircraft',()=>{
 const world=rig(),s={m:6,t:1,routes:[1],seed:71,combat:{resolved:{}}}
 const wave=incoming(s)
 camera(world,s)
 const p=flight(world,s,wave.items)[0],a=p.object.matrixWorld.clone()
 const old=p.focus.clone().project(world.c)
 world.c.position.x+=.5;world.c.updateMatrixWorld()
 assert.ok(p.focus.clone().project(world.c).distanceTo(old)>.03)
 world.c.rotateZ(.21);world.c.fov+=9
 world.c.updateProjectionMatrix();world.c.updateMatrixWorld()
 const q=flight(world,s,wave.items)[0]
 assert.ok(q.object.matrixWorld.equals(a))
 s.t+=.22
 const next=flight(world,s,incoming(s).items).find(x=>x.serial===p.serial)
 assert.ok(next.focus.z<p.focus.z-.7*speeds[s.m]*.22)
 assert.equal(next.radius,p.radius)
})

test('a hit connects with a real surface, changes the transponder and releases the craft from picking',()=>{
 for(const m of [1,2,5,6,7,9]){
  const world=rig(),s={m,routes:[-1],seed:83,combat:{resolved:{}}}
  for(const slot of plan(m)){
   s.t=(slot.birth+slot.end)/2
   camera(world,s)
   const craft=flight(world,s,incoming(s).items)
   const pts=project(craft,world.c,400,1000)
   const p=pts.find(x=>x.serial===slot.serial)
   const target=pick(world,pts,p.x,p.y,false,400,1000)
   assert.equal(target?.serial,p.serial)
   assert.ok(target.impact.distanceTo(p.focus)<p.radius)
   pulse(world,s,target,true)
   const ray=new T.Raycaster()
   ray.setFromCamera(p.focus.clone().project(world.c),world.c)
   assert.equal(ray.intersectObject(p.object,true).length,0)
   let linked=false
   p.object.traverse(o=>{if(o.material?.color.getHex()===0x06c6ff)linked=true})
   assert.ok(linked)
   s.combat.resolved[p.serial]=1
   s.t+=.125
   flight(world,s,incoming(s)?.items||[],.125)
   assert.ok(p.object.position.z<p.focus.z)
  }
 }
})

test('a wall placed between the pilot and the transponder blocks direct and assisted pulses',()=>{
 const world=rig(),s={m:2,t:.47,routes:[0],seed:124,combat:{resolved:{}}}
 camera(world,s)
 const craft=flight(world,s,incoming(s).items)
 const pts=project(craft,world.c,400,1000)
 const p=pts[0]
 assert.equal(pick(world,pts,p.x,p.y,false,400,1000),p)
 const wall=new T.Mesh(new T.BoxGeometry(4,4,.1),new T.MeshBasicMaterial())
 wall.position.copy(world.c.position).lerp(p.focus,.5)
 wall.quaternion.copy(world.c.quaternion)
 world.scene.add(wall)
 for(const assist of [false,true]){
  assert.equal(pick(world,pts,p.x,p.y,assist,400,1000),undefined)
 }
 wall.removeFromParent()
 assert.equal(pick(world,pts,p.x,p.y,false,400,1000),p)
})
