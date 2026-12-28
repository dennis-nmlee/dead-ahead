import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {railTime} from './train49.js?v=49'
import {walking} from './ground37.js?v=49'
import {Block} from './graphics.js?v=49'
import {pick,project} from './picking.js?v=36'

test('Mailed pouch stays on the scale until braking, then both actions remain pickable',t=>{
 t.mock.method(Block.prototype,'plane',()=>{})
 const w={scene:new T.Scene(),m:4,c:new T.PerspectiveCamera(),opt:{}}
 for(const [width,height] of [[320,568],[667,375]]){
  const camera=w.c
  camera.aspect=width/height
  for(const time of [13.42,16.3,18.3,21.24,23.8,26.41]){
   const rig={pos:[0,0,0],look:[0,0,0],fov:50,wideFov:50,roll:0}
   const id=time<18.6?5:7
   const targets=walking(w,{m:4,t:time,record:[],at:{1:5.6,5:15}},id,rig)
   const {bag,display}=w.ground
   assert.ok(Math.abs(bag.position.y-(id===5?.155:.026))<.001)
   assert.equal(display.visible,id===5)
   camera.position.set(...rig.pos);camera.lookAt(...rig.look);camera.rotateZ(rig.roll)
   camera.fov=camera.aspect<.82?rig.fov:rig.wideFov
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   const marks=project(targets,camera,width,height)
   assert.equal(marks.length,id===5?1:2)
   for(const p of marks)assert.equal(pick(w,marks,p.x,p.y,false,width,height)?.side,p.side)
  }
 }
})
test('Carriage parallax decelerates without reversing and remains stationary after the brake',()=>{
 let prior=0
 for(let frame=0;frame<=900;frame++){
  const t=frame/30,now=railTime(t)
  assert.ok(now>=prior)
  if(t<18.65)assert.equal(now,t)
  if(t>=21.4)assert.equal(now,railTime(30))
  prior=now
 }
})

test('A late witness choice still draws a full signature or stamps the card, never both',t=>{
 t.mock.method(Block.prototype,'plane',()=>{})
 for(const side of [0,1]){
  const w={scene:new T.Scene(),m:4,c:{aspect:1.78},opt:{reduce:!!side}}
  const record=[];record[4]=side
  function at(age){
   const rig={pos:[0,0,0],look:[0,0,0],fov:50,wideFov:50,roll:0}
   walking(w,{t:26.49+age,m:4,at:{7:26.49},record},null,rig)
   return w.ground
  }
  const k=at(1.68)
  assert.equal(k.print.visible,false)
  if(!side){
   const g=k.stroke.geometry
   assert.ok(g.drawRange.count>0&&g.drawRange.count<g.index.count)
  }
  at(1.82)
  assert.equal(k.print.visible,!!side)
  if(side){
   // The press faces the same way as the tilted board when ink lands.
   const foot=k.witness.getWorldPosition(new T.Vector3())
   assert.ok(k.card.worldToLocal(foot).distanceTo(new T.Vector3(0,.004,.031))<.001)
  }
  at(3.5)
  assert.ok(k.card.visible)
  assert.equal(k.stroke.visible,!side)
  assert.equal(k.print.visible,!!side)
  if(!side)assert.equal(k.stroke.geometry.drawRange.count,k.stroke.geometry.index.count)
 }
})
