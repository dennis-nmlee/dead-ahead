import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,Vector3} from './three.js'
import {instruction,observe,react,schedule} from './observe35.js?v=36'
import {lens} from './cinema.js?v=36'
import {waves,plan,couriers} from './salvo.js?v=36'
import {pick,project} from './picking.js?v=36'
import {block} from './blocks.js?v=36'
import {Block,release} from './graphics.js?v=36'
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
    assert.ok(items.length>=1)
    const anchor=items[0].object.getWorldPosition(new Vector3())
    c.position.set(...rig.pos);c.lookAt(...rig.look);c.rotateZ(rig.roll);c.updateMatrixWorld()
    for(const [w,h] of [[320,800],[844,390]]){
     c.aspect=w/h;c.fov=w<h?rig.fov:rig.wideFov;c.updateProjectionMatrix()
     observe(world,s,[p],0)
     const pts=project(items,world.cut.c,w,h)
     assert.equal(pts.length,items.length)
     const {x,y}=pts[0]
     assert.ok(x>w*.06&&x<w*.94&&y>h*.2&&y<h*.78)
     for(const row of pts)assert.equal(pick(world.cut,pts,row.x,row.y,false,w,h)?.object===row.object,true,m+"."+p.serial+" : "+u+" "+w+" "+row.wrong)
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

test('hotel tags, coach bags and audit rows match the cue in each language',()=>{
 for(const [m,words] of [
  [3,['806','VALE','IRENA','U48','YAN']],
  [8,['1','1','2','2','2','2']],
  [10,['16:45','17:00','18:00','09:00','14:00']]
 ]){
  const world={scene:new Scene(),opt:{reduce:true}}
  const planForScene=plan(m)
  assert.equal(planForScene.length,words.length)
  for(const p of planForScene){
   const s={m,t:p.birth,routes:[0]}
   const cues=instruction(m,p.i,s,p).split('|')
   assert.equal(cues.length,3)
   for(const text of cues)assert.ok(text.includes(words[p.serial]),text)
   const [right,...wrong]=observe(world,s,[p],0)
   assert.equal(right.wrong,false)
   if(!(m===3&&p.i===1||m===8&&p.i===1))assert.ok(wrong.length)
   for(const other of wrong){
    assert.equal(other.wrong,true)
    assert.equal(other.serial,right.serial)
    assert.notEqual(other.object,right.object)
    const before=right.object.matrix.clone()
    react(world,s,other,false)
    assert.equal(observe(world,s,[p],0)[0].object,right.object)
    assert.ok(right.object.matrix.equals(before))
   }
  }
  release(world.scene)
 }
})
