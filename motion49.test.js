import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {release} from './graphics.js?v=49'
import {road} from './road37.js'
import {varda} from './varda37.js'

function world(reduce){
 return {scene:new T.Scene(),c:new T.PerspectiveCamera(50,375/812),opt:{reduce},r:{render(){}}}
}
test('The call frames LU 407 on either side, then brake response opens the view',()=>{
 for(const reduce of [false,true])for(const side of [-1,1]){
  const w=world(reduce),s={m:1,t:7.9,at:{5:5},routes:[side]}
  const [post,other]=road(w,s,5)
  const x=post.focus.project(w.c).x
  assert.ok(Math.abs(x)<.17)
  assert.ok((x-other.focus.project(w.c).x)*side>.53)
  s.t=15.7
  road(w,s,1)
  // Measure the apparent width between the two rear lamps. The lens
  // also changes focal length as the car falls back under braking.
  const lamp=x=>new T.Vector3(x,1.24,.044).applyMatrix4(w.road.post.g.matrixWorld).project(w.c).x
  const width=()=>lamp(.904)-lamp(-.904)
  const approach=width()
  assert.ok(w.road.post.lights.value>.8&&w.road.other.lights.value<.2)
  s.at[1]=14.8
  road(w,s,1)
  assert.ok(width()<.8*approach)
  release(w.scene)
 }
})
test('Miren clears both plumes by the lane cue and suppresses dust in reduced motion',()=>{
 for(const reduce of [false,true]){
  const w=world(reduce),s={m:7,t:2.29,at:{},routes:[1]}
  road(w,s)
  const {dust}=w.road
  assert.equal(dust[0].visible,!reduce)
  s.t=3.56;road(w,s)
  assert.equal(dust[1].visible,!reduce)
  s.t=4.21;road(w,s,1)
  assert.ok(dust.every(o=>!o.visible))
  release(w.scene)
 }
})
test('Varda clears both hulls and the rising flock in normal and reduced motion',()=>{
 const box=new T.Box3()
 for(const reduce of [false,true]){
  const w=world(reduce)
  let launch=Infinity,pilot=Infinity,bird=Infinity
  for(let i=0;i<272;i++){
   varda(w,{t:21.95+i/50,routes:[-1],at:{1:7.2}},null)
   const {survey,c,boats,birds}=w.tour
   const clearance=o=>box.setFromObject(o).distanceToPoint(c.position)
   if(survey.visible)launch=Math.min(launch,clearance(survey))
   pilot=Math.min(pilot,clearance(boats[2]))
   for(const {g} of birds)if(g.visible)bird=Math.min(bird,clearance(g))
  }
  assert.ok(launch>1&&launch<2.4)
  assert.ok(pilot>2&&pilot<3)
  assert.ok(bird>.45&&bird<2)
  release(w.tour.scene)
 }
})
