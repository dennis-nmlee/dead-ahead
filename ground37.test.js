import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {Block} from './graphics.js?v=48'
import {walking} from './ground37.js'

test('The guard hangs on through the jolt and Yan catches only his free arm',t=>{
 t.mock.method(Block.prototype,'plane',()=>{})
 const w={scene:new T.Scene(),m:4,c:{aspect:.7},opt:{}}
 const v=new T.Vector3()
 for(const [time,choice] of [[20.5,2],[21.5,2],[22.5,0],[22.5,1],[23.8,0],[23.8,1]]){
  const rig={pos:[0,0,0],look:[0,0,0],fov:50,wideFov:50,roll:0}
  const record=[];record[4]=choice
  walking(w,{t:time,m:4,at:{5:14,7:22},record},7,rig)
  const {guard,strap,arm,palm}=w.ground
  guard.updateMatrix()
  const p=guard.geometry.attributes.position
  let contact=Infinity
  for(let i=0;i<p.count;i++)contact=Math.min(contact,v.fromBufferAttribute(p,i).applyMatrix4(guard.matrix).distanceTo(strap))
  assert.equal(contact<.048,choice!==0||time<23)
  assert.equal(arm.visible,choice===0&&time===22.5)
  if(arm.visible){
   arm.updateMatrix()
   const grasp=v.set(0,1.09,0).applyMatrix4(arm.matrix)
   assert.ok(grasp.distanceTo(palm.clone().applyMatrix4(guard.matrix))<.001)
  }
 }
})
