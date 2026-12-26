import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from './three.js'
import {release} from './graphics.js?v=36'
import {dock} from './dock37.js'

function rig(software,reduce){
 const w={c:new PerspectiveCamera(58,390/844),opt:{reduce},r:{software,render(){}}}
 return (t,tap)=>{
  dock(w,{t,at:{10:tap},seed:42},null)
  return w.cut
 }
}
test('Ostra shows the wake at the voice cue, then a list, fall, splash and surfacing',()=>{
 for(const software of [true,false])for(const reduce of [true,false]){
  const at=rig(software,reduce)
  const {scene,c,wake,mail,eno,drops}=at(14.8)
  assert.ok(wake.visible&&wake.scale.y>.95)
  const crest=wake.localToWorld(new Vector3(11,1.9,11*.78)).project(c)
  assert.ok(Math.abs(crest.x)<1&&Math.abs(crest.y)<.7)
  assert.ok(wake.position.z<mail.position.z-12)
  at(15.91)
  assert.ok(mail.rotation.z>.24&&mail.position.y>.9)
  assert.ok(Math.abs(wake.position.z-mail.position.z-2)<.5)
  const feet=()=>mail.worldToLocal(eno.getWorldPosition(new Vector3()))
  assert.ok(Math.abs(feet().y-.95)<.01)
  at(16.56)
  assert.ok(feet().x< -1.6&&mail.rotation.z<-.08)
  const head=()=>eno.localToWorld(new Vector3(0,1.59,0))
  assert.ok(head().y>1)
  at(16.99)
  assert.ok(!wake.visible&&drops.visible&&head().y<.27)
  at(17.6)
  assert.ok(head().y>.32&&!drops.visible)
  release(scene)
 }
})
test('Both ring throws lift Eno clear of the tube before he lands inside it',()=>{
 const at=rig(true,false)
 for(const tap of [23.8,28.19,undefined]){
  const caught=tap===undefined?28.64:tap+.53
  const {scene,ring,line,eno}=at(caught,tap)
  assert.ok(ring.visible&&line.visible)
  assert.ok(eno.position.z>1.8&&eno.position.y<-.9)
  assert.ok(ring.position.distanceTo(eno.localToWorld(new Vector3(0,1.1,0)))<.15)
  at(caught+(tap===undefined?.68:.52),tap)
  assert.ok(eno.position.y>.42&&Math.abs(eno.position.z-1.4)<.18)
  at(29.99,tap)
  assert.ok(eno.position.y>0&&eno.position.z<1)
  assert.ok(ring.position.distanceTo(eno.localToWorld(new Vector3(0,.94,0)))<.1)
  if(tap===undefined)release(scene)
 }
})
