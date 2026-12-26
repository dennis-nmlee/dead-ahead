import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {road} from './road37.js'
import {point} from './routes.js'
import {release} from './graphics.js'

function rig(reduce=false){
 const scene=new T.Scene()
 scene.fog=new T.FogExp2(0xb0b9bc,.0105)
 return {scene,c:new T.PerspectiveCamera(50,390/844),opt:{reduce},rain:new T.LineSegments()}
}
test('Miren rock skips across the car with clearance, and debris clears before the lane cue',()=>{
 for(const reduce of [false,true]){
  const w=rig(reduce)
  const s={m:7,seed:4801,at:{},routes:[]}
  let before,after,min=Infinity
  for(let i=185;i<=270;i++){
   s.t=i/100
   road(w,s,null)
   const rock=w.road.skipper.getWorldPosition(new T.Vector3())
   min=Math.min(min,rock.distanceTo(w.c.position))
   w.c.worldToLocal(rock)
   if(i===192)before=rock.x
   if(i===226){
    after=rock.x
    assert.equal(w.road.debris[0].visible,!reduce)
   }
  }
  assert.ok(before<0&&after>0)
  assert.ok(min>2.5&&min<3.5)
  s.t=4.2
  const marks=road(w,s,1)
  assert.deepEqual(marks.map(m=>m.safe),[true,false])
  assert.equal(w.road.spur.visible,false)
  assert.equal(w.road.debris[1].visible,false)
  release(w.scene)
 }
})

test('Miren gallery stops rain and wipers at the roof even after an early tap',()=>{
 const w=rig()
 for(const at of [4.21,8.49]){
  const s={m:7,seed:1,routes:[-1],at:{1:at}}
  for(let frame=0;frame<195;frame++){
   s.t=9+frame/12
   road(w,s,null)
   const {time,dash}=w.road
   if(time>12&&time<23){
    assert.equal(w.rain.material.opacity,0)
    assert.equal(dash.wiper.rotation.z,.035)
   }else if(time<11||time>24)assert.ok(w.rain.material.opacity>.1)
  }
 }
 release(w.scene)
})

test('Only a guide vote yields to the coach on either route, including the last tenth of a second',()=>{
 for(const [seed,path] of [[1,-1],[4801,1],[1,0]]){
  const w=rig(path===0)
  for(const vote of [22.21,24.76,27.59]){
   const s={m:7,seed,at:{1:6,7:vote},record:{7:0},routes:[path]}
   let passed=false
   for(let i=0;i<=150;i++){
    s.t=vote+(29.99-vote)*i/150
    road(w,s,null)
    const {convoy}=w.road
    const p=convoy.worldToLocal(w.c.position.clone())
    if(i===0)assert.ok(p.z>12)
    if(Math.abs(p.z)<7.5){
     passed=true
     assert.ok(Math.abs(p.x)>2.68)
    }
    // Verify actual front and rear corners on both sweeping bends.
    for(const z of [-5.5,5.5])for(const x of [-1.24,1.24]){
     const v=convoy.localToWorld(new T.Vector3(x,0,z))
     assert.ok(Math.abs(v.x-point(7,-v.z/13,path)[0])<4.55)
    }
    if(i===150)assert.ok(p.z< -9)
   }
   assert.ok(passed)
   const guided=w.c.position.clone()
   s.record[7]=1
   road(w,s,null)
   assert.ok(w.road.convoy.position.z>w.c.position.z+17)
   assert.ok(guided.z-w.c.position.z>8)
  }
  release(w.scene)
 }
})
