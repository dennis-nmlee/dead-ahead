import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera} from './three.js'
import {release} from './graphics.js?v=36'
import {road} from './road37.js'

// The front of the van is 5.3 m ahead of its rear plate. Check both the
// horizontal sweep of the gate and the last car Pilar passes on her right.
test('The postal lane clears its gate before LU 407 arrives and the rail link stays separate',()=>{
 for(const reduce of [true,false])for(const route of [-1,0,1]){
  const w={scene:new Scene(),c:new PerspectiveCamera(50,390/844),opt:{reduce}}
  const s={m:1,seed:47,at:{},routes:[route]}
  let vanThrough=false,front=false,back=false
  for(let i=0;i<=320;i++){
   s.t=26.8+i/100
   road(w,s,null)
   const {arm,stop,train,traffic,post,lamps}=w.road
   const van=stop.worldToLocal(post.g.position.clone())
   const observer=stop.worldToLocal(w.c.position.clone())
   const passing=traffic[5].worldToLocal(w.c.position.clone())
   if(Math.abs(passing.z)<5.3)assert.ok(passing.x < -2.4)
   assert.ok(arm.position.y+Math.sin(arm.rotation.z)*4.17+.08<5.62)
   assert.notEqual(lamps[0].visible,lamps[1].visible)
   if(train.position.x < -28)front=true
   if(train.position.x > 28)back=true
   if(van.z-5.3<=arm.position.z){
    assert.ok(arm.rotation.z>1.4&&lamps[1].visible)
    assert.ok(van.x < -2.85 && van.x > -3.45)
    if(van.z<0)vanThrough=true
   }
   if(i===320)assert.ok(observer.z>6&&observer.x>2.4)
  }
  assert.ok(front&&back&&vanThrough)
  release(w.scene)
 }
})
