import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {approach,clearApproach} from './approaches39.js'
import {varda} from './varda37.js'
import {filmed} from './witness41.js'
import {clockTime} from './cable41.js'
for(const time of [10.02,13,16.98,null])test('The FPV clears the tram and stays on the same camera at clock '+time,()=>{
 const w={c:new T.PerspectiveCamera(60,time===13?16/9:390/844),opt:{},r:{render(){}}}
 const s={m:9,at:time?{20:time}:{},routes:[],record:[],t:0,done:{20:true},seed:1}
 const start=clockTime(s)
 approach(w,s,start-.001,null)
 const {c,scene,tramway}=w.cut
 const last=c.position.clone()
 approach(w,s,start+.001,null)
 assert.ok(last.distanceTo(c.position)<.1)
 approach(w,s,start+(30-start)*.405,null)
 const cabin=tramway.cabins[0].position
 assert.ok(Math.abs(c.position.z-cabin.z)<.1)
 assert.ok(time?c.position.y<cabin.y-1:c.position.y>47)
 approach(w,s,30,null)
 const at=c.position.clone(),q=c.quaternion.clone(),lens=c.fov
 clearApproach(w)
 varda(w,s,null)
 assert.ok(w.cut.scene===scene&&w.cut.c===c)
 assert.ok(c.position.distanceTo(at)<.001)
 assert.ok(c.quaternion.angleTo(q)<.005,c.quaternion.angleTo(q))
 assert.ok(Math.abs(c.fov-lens)<.01)
})
test('A filmed handover requires all three decisions',()=>{
 for(const followed of [false,true])for(const tracked of [true,false])for(const d of [0,1,2]){
  const record=[];record[9]=d
  assert.equal(filmed({m:9,followed,record,at:tracked?{5:16}:{}}),followed&&tracked&&d!==2)
 }
})
