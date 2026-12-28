import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {actor,perform,stride,ensemble} from './actors43.js'
import {Block} from './graphics.js?v=49'
import {pose} from './opening41.js'

test('A grounded foot stays still for the planting half of each step',()=>{
 for(const d of [-1,1]){
  let last
  for(let i=0;i<300;i++){
   const distance=i/100
   const {z,lift}=stride(distance,d)
   if(lift<1e-6){
    if(last!=null)assert.ok(Math.abs(last-distance-z)<1e-6)
    last=distance+z
   }else last=null
   assert.ok(lift>=0&&lift<=.112)
  }
 }
})
test('The guard keeps a rigid coat and flat soles while he braces. Duplicate actors are independent.',()=>{
 const a=actor('guard'),b=actor('guard')
 const geo=a.geometry,p=geo.attributes.position
 const before=p.array.slice(),wrist=new T.Vector3()
 perform(a,22,{lean:.34,duck:.17,roll:.16,grip:wrist,reach:{'-1':[-.29,1.19,.66,1]}})
 assert.deepEqual(before,b.geometry.attributes.position.array)
 assert.ok(wrist.z>.4)
 assert.ok(p.array.every(Number.isFinite))
 for(let i=0;i<geo.index.count;i+=3){
  const x=geo.index.getX(i)*3,y=geo.index.getX(i+1)*3
  const len=v=>Math.hypot(v[x]-v[y],v[x+1]-v[y+1],v[x+2]-v[y+2])
  assert.ok(Math.abs(len(before)-len(p.array))<.018)
 }
 const bounds=new T.Box3().setFromBufferAttribute(p)
 assert.ok(Math.abs(bounds.min.y)<.001)
})
test('Visible onlookers move with distinct phases. The umbrella and witness cup use intact geometry.',()=>{
 const block=new Block(),camera=new T.PerspectiveCamera(69,1,.01,80)
 for(const [i,name] of ['worker','worker','umbrella'].entries())block.add(name,i-1,0,-6)
 const group=block.finish()
 ensemble(group,camera,19,0)
 const [a,b]=group.children
 const before=a.geometry.attributes.position.array.slice()
 assert.notDeepEqual(before,b.geometry.attributes.position.array)
 ensemble(group,camera,21,0)
 assert.notDeepEqual(before,a.geometry.attributes.position.array)
 for(const o of [...group.children,actor('witness')])assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
})
test('Porter signals to the driver on approach then resets for the original slip',()=>{
 const hands=t=>pose({t}).palms[1].palm
 assert.ok(hands(1.7).y-hands(0).y>.34)
 assert.ok(hands(17).y>1.6)
 assert.ok(hands(19.75).y<1)
})

test('The mail guard, driver and claims officer have different uniforms and one draw per actor',()=>{
 const uniforms=[4,8,11].map(m=>actor('guard',true,m))
 const counts=new Set()
 for(const o of uniforms){
  const g=o.geometry,a=g.attributes
  assert.equal(o.children.length,0)
  assert.equal(a.position.count,a.garment.count)
  assert.equal(a.position.count,a.normal.count)
  assert.ok(g.index.count/3<10000)
  counts.add(g.index.count)
  const before=a.garment.array.slice()
  perform(o,14,{lean:.27,reach:{'-1':[-.24,1.38,.59,1]}})
  assert.deepEqual(a.garment.array,before)
 }
 assert.equal(counts.size,3)
})
test('Distant costumes use a smaller mesh and every triangle stays within its vertex buffer',()=>{
 for(const role of ['worker','courier','commuter','guard','witness','umbrella']){
  const g=actor(role).geometry,far=actor(role,false).geometry
  assert.ok(far.index.count<g.index.count*.6)
  for(const mesh of [g,far]){
   assert.ok(mesh.index.array.every(i=>i<mesh.attributes.position.count))
   assert.ok(mesh.attributes.normal.array.every(Number.isFinite))
  }
 }
})

test('The mail coach uses its own guard face even if a generic guard already loaded',()=>{
 const street=actor('guard'),post=actor('guard',true,4)
 assert.notEqual(post.geometry.index.count,street.geometry.index.count)
 const {array:pattern}=post.geometry.attributes.garment
 assert.equal(actor('guard',true,4).geometry.attributes.garment.array,pattern)
 for(const role of ['worker','witness','commuter'])assert.ok(actor(role,true,3).geometry.index.count/3<10000)
})
