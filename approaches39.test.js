import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {approach,clearApproach} from './approaches39.js'
import {mill} from './mill37.js'
import {release} from './graphics.js?v=36'
import {pick,project} from './picking.js?v=36'
const make=()=>({c:new T.PerspectiveCamera(),opt:{},r:{render(){}}})
test('Mill yard chimneys and crane line up across the descent cut',()=>{
 const world={...make(),scene:new T.Scene()},s={m:6,t:0,at:{},done:{},routes:[],seed:2}
 for(const aspect of [.4,1,16/9]){
  world.c.aspect=aspect
  approach(world,s,30,null)
  const before=world.cut.c
  mill(world,s,null)
  for(const [x,y,z] of [[-18,40,115],[12,41,98],[-23,12,76]]){
   const a=new T.Vector3(x,y,z-380).project(before)
   const b=new T.Vector3(x,y,z).project(world.cut.c)
   assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.005)
  }
 }
 release(world.cut.scene)
 clearApproach(world)
})
for(const m of [2,6,9]){
 test('Launch '+m+' varies the framing by seed and keeps both sides in view',()=>{
  const world=make(),v=new T.Vector3()
  for(const aspect of [.4,1,1.42,16/9,844/390]){
   world.c.aspect=aspect
   const sides=new Set()
   for(const seed of [0,2,4,6])for(let t=10;t<=17;t+=.5){
    const raw=approach(world,{m,seed,at:{}},t,20)
    const {c,target}=world.cut
    const x=v.copy(raw[0].focus).project(c).x
    assert.ok(Math.abs(x)>.15&&Math.abs(x)<.45)
    sides.add(Math.sign(x))
    target.traverse(o=>{
     if(!o.isMesh)return
     const points=o.geometry.attributes.position
     for(let i=0;i<points.count;i++){
      v.fromBufferAttribute(points,i).applyMatrix4(o.matrixWorld).project(c)
      if(Math.max(Math.abs(v.x),Math.abs(v.y))>.98)
       assert.fail([aspect,seed,t,v.x,v.y].join(' '))
     }
    })
   }
   assert.equal(sides.size,2)
  }
  world.opt.reduce=true
  const raw=approach(world,{m,seed:2,at:{}},12,20)
  assert.ok(Math.abs(v.copy(raw[0].focus).project(world.cut.c).x)<.001)
  clearApproach(world)
 })
 test('Launch '+m+' has an unobscured physical target during the entire cue',()=>{
  const world=make()
  for(const [w,h] of [[320,800],[390,844],[844,390],[1280,720]]){
   world.c.aspect=w/h
   for(let j=0;j<=28;j++){
    const t=10+j/4,raw=approach(world,{m,at:{}},t,20)
    const points=project(raw,world.cut.c,w,h)
    assert.equal(points.length,1,String(t))
    const p=points[0]
    assert.equal(p.side,1)
    assert.ok(p.x>w*.16&&p.x<w*.84&&p.y>h*.2&&p.y<h*.75)
    assert.ok(pick(world.cut,points,p.x,p.y,false,w,h)===p,String(t))
   }
  }
  assert.deepEqual(approach(world,{m,at:{20:12}},14,20),[])
  clearApproach(world)
  assert.equal(world.cut,null)
 })
 test('Launch '+m+' keeps its camera clear and branches on an early or late tap',()=>{
  const world=make(),ray=new T.Raycaster(),ends=[],routes=[]
  approach(world,{m,at:{}},0,null)
  const {c,scene}=world.cut
  const solids=[]
  scene.traverse(o=>{if(o.isMesh&&o.material.depthWrite!==false)solids.push(o)})
  for(const at of [{},{20:10},{20:16.95}]){
   let prev,q
   for(let j=0;j<=360;j++){
    const t=j/12
    approach(world,{m,at},t,null)
    assert.equal(c,world.cut.c)
    if(j===Math.round(12*({2:16,6:20,9:23})[m]))routes.push(c.position.clone())
    if(prev){
     const step=c.position.clone().sub(prev)
     ray.far=step.length()+.051
     ray.set(prev,step.normalize())
     const hits=ray.intersectObjects(solids,false)
     assert.equal(hits.length,0,[t,c.position.toArray(),hits[0]?.point.toArray()].join(' '))
     assert.ok(q.angleTo(c.quaternion)<.31,[t,q.angleTo(c.quaternion)])
    }
    prev=c.position.clone();q=c.quaternion.clone()
   }
   ends.push(prev)
  }
  assert.ok(routes[0].distanceTo(routes[1])>1.3)
  assert.ok(ends[0].distanceTo(ends[2])<.001)
  clearApproach(world)
 })
}
