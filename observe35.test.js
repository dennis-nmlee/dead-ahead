import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,Vector3} from './three.js'
import {instruction,observe,react,schedule} from './observe35.js?v=35'
import {lens} from './cinema.js?v=35'
import {waves,plan,couriers} from './salvo.js?v=35'
import {pick,project} from './picking.js?v=35'
import {block} from './blocks.js?v=35'
import {Block,release} from './graphics.js?v=35'
const scenes=[3,4,8,10,11]

test('civilian actions fit between story beats and never create escort drones',()=>{
 for(const m of scenes){
  assert.equal(couriers[m].length,0)
  for(const [i,[a,b]] of waves[m].entries()){
   assert.equal(instruction(m,i).split('|').filter(Boolean).length,3)
   for(const assist of [false,true]){
    const row=schedule(m,i,a,b,assist)
    assert.equal(row[0].birth,a)
    assert.equal(row.at(-1).end,b)
    for(const [j,p] of row.entries()){
     assert.equal(p.j,j)
     assert.ok(p.end-p.birth>=1)
     if(j)assert.equal(row[j-1].end,p.birth)
    }
   }
  }
 }
})

test('the actual props are reachable on each path including a narrow phone',()=>{
 const original=Block.prototype.plane
 try{
  // Text requires a browser canvas. Keep all opaque scenery and fixtures.
  Block.prototype.plane=()=>{}
  for(const m of scenes){
   const scene=new Scene(),c=new PerspectiveCamera(76,.4,.055,90)
   const world={scene,c,opt:{}}
   for(let i=-1;i<=6;i++)scene.add(block(m,i,3377))
   for(const d of [-1,0,1])for(const p of plan(m))for(const u of [0,.5,.999]){
    const s={m,routes:[d],t:p.birth+(p.end-p.birth)*u},rig=lens(s)
    const items=observe(world,s,[{mail:true},p],0)
    assert.equal(items.length,1)
    const anchor=items[0].object.getWorldPosition(new Vector3())
    c.position.set(...rig.pos);c.lookAt(...rig.look);c.rotateZ(rig.roll);c.updateMatrixWorld()
    for(const [w,h] of [[320,800],[844,390]]){
     c.aspect=w/h;c.fov=w<h?rig.fov:rig.wideFov;c.updateProjectionMatrix()
     const pts=project(items,c,w,h)
     assert.equal(pts.length,1)
     const {x,y}=pts[0]
     assert.ok(x>w*.06&&x<w*.94&&y>h*.2&&y<h*.78)
     assert.equal(pick(world,pts,x,y,false,w,h)?.serial,p.serial)
     assert.ok(pts[0].impact.isVector3)
     assert.deepEqual(observe(world,s,[p],0)[0].object.getWorldPosition(new Vector3()),anchor)
    }
   }
   release(scene)
  }
 }finally{Block.prototype.plane=original}
})

test('successful touches animate the picked object and release it before a decision',()=>{
 for(const m of scenes){
  const s={m,t:plan(m)[0].birth,routes:[0]},world={scene:new Scene()}
  const p=observe(world,s,[plan(m)[0]],0)[0]
  const before=p.object.matrix.clone()
  p.impact=p.focus.clone()
  react(world,s,p,true)
  s.t+=.24
  assert.deepEqual(observe(world,s,[],.24),[])
  assert.ok(!p.object.matrix.equals(before))
  s.t=p.end
  observe(world,s,[],0)
  let any=false
  world.scene.traverseVisible(o=>{if(o.isMesh)any=true})
  assert.equal(any,false)
 }
})
