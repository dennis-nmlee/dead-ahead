import {test} from 'node:test'
import assert from 'node:assert/strict'
import {millRelease,millShot,sceneRate,airReply} from './rhythm43.js'

test('The mill camera stays with the reply before climbing and clears the roof on time',()=>{
 for(const tap of [23.1,25,27.95,undefined]){
  const s={m:6,t:23,at:{7:tap},record:{6:tap==null?undefined:0}}
  const r=millRelease(s)
  let last=23
  for(let i=1;i<=700;i++){
   s.t=23+i*.01
   const {travel,age}=millShot(s)
   assert.ok(travel>=last&&travel-last<.07)
   if(age<=1.12)assert.ok(travel<24)
   last=travel
  }
  assert.equal(last,30)
  s.t=r
  assert.ok(Math.abs((30-r)/sceneRate(s)-6.65)<.001)
  s.t+=sceneRate(s)
  assert.match(airReply(s),tap==null?/see the water/:/heard you/)
 }
})
