import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {road} from './road37.js'
import {release} from './graphics.js?v=36'
import {rand} from './routes.js?v=36'
const make=reduce=>({scene:new T.Scene(),c:new T.PerspectiveCamera(50,390/844),opt:{reduce}})

test('Overtakes leave space between the camera, postal van and centre of each passing vehicle',()=>{
 const w=make(false)
 const s={m:1,seed:1,routes:[],at:{}}
 for(const d of [-1,0,1])for(const brake of [13.27,17.74,null]){
  s.at[1]=brake
  s.routes=[d]
  let prev,peak=0
  const overtaken=new Set()
  for(let i=0;i<=600;i++){
   s.t=i/20
   road(w,s,null)
   const eye=w.c.position,{post,other,traffic}=w.road
   if(prev){
    const speed=prev.distanceTo(eye)*20
    assert.ok(speed>4&&speed<32)
    peak=Math.max(speed,peak)
   }
   prev=eye.clone()
   assert.ok(eye.z-post.g.position.z>4)
   if(other.g.visible)assert.ok(other.g.position.distanceTo(post.g.position)>2.4)
   for(const vehicle of traffic)if(vehicle.visible){
    const local=vehicle.worldToLocal(eye.clone())
    const half=vehicle===traffic[4]?5.5:vehicle===traffic[2]?4:2.25
    if(Math.abs(local.z)<half+1)assert.ok(Math.abs(local.x)>2.2)
    if(local.z<0)overtaken.add(vehicle)
   }
  }
  assert.equal(overtaken.size,6)
  assert.ok(peak>25)
 }
 release(w.scene)
})
test('Brake response moves the observer back from the same lead vehicle',()=>{
 const w=make(false),s={m:1,seed:4,routes:[1],t:15,at:{}}
 road(w,s,null)
 const lead=w.road.post.g.position.clone(),eye=w.c.position.clone()
 s.at[1]=13.6
 road(w,s,null)
 assert.ok(w.road.post.g.position.distanceTo(lead)<1e-6)
 assert.ok(w.c.position.z-eye.z>3)
 assert.ok(w.road.post.brakes.visible&&!w.road.other.brakes.visible)
 release(w.scene)
})
test('Miren releases the car earlier after a lane tap without moving the obstruction',()=>{
 for(const seed of [1,2,3]){
  const w=make(true),s={m:7,seed,routes:[],t:8,at:{}}
  road(w,s,1)
  const before=w.c.position.clone(),pin=w.road.fall.position.clone()
  s.at[1]=4.5;s.routes=[rand(seed,73)<.5?-1:1]
  road(w,s,null)
  assert.ok(before.z-w.c.position.z>17)
  assert.equal(w.road.fall.position.distanceTo(pin),0)
  assert.equal(w.road.dash.wiper.visible,false)
  release(w.scene)
 }
})
