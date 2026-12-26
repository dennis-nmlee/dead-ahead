import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from './three.js'
import {project,pick} from './picking.js?v=36'
import {release} from './graphics.js?v=36'
import {instruction,schedule,skiff,react} from './skiff36.js?v=36'
import {waves} from './salvo.js?v=36'
const plan=waves[5].flatMap(([a,b],i)=>schedule(5,i,a,b,false)).map((p,serial)=>({...p,serial}))
const rig=()=>({c:new PerspectiveCamera(),opt:{},r:{render(scene){scene.updateMatrixWorld()}}})

test('the towline handover and the paper comparison fit their story windows',()=>{
 for(const assist of [false,true])for(const [i,[a,b]] of waves[5].entries()){
  const row=schedule(5,i,a,b,assist)
  assert.equal(row[0].birth,a)
  assert.equal(row.at(-1).end,b)
  for(const [j,p] of row.entries()){
   assert.equal(instruction({},p).split('|').filter(Boolean).length,3)
   assert.equal(p.j,j)
   assert.ok(p.end-p.birth>=1)
   if(j)assert.equal(row[j-1].end,p.birth)
  }
 }
})
test('all six deck actions and both rescue choices can be touched on their actual meshes',()=>{
 const w=rig()
 for(const [width,height] of [[320,800],[390,844],[844,390],[1024,768]])for(const reduce of [false,true]){
  w.c.aspect=width/height
  w.opt.reduce=reduce
  const verify=(s,wave,items)=>{
   const targets=skiff(w,s,wave,items,.016),pts=project(targets,w.cut.c,width,height)
   const when=[s.t,width,height,reduce]
   assert.equal(pts.length,wave.length+items.length,String(when))
   for(const p of pts){
    const info=String([...when,p.x,p.y,p.side])
    assert.ok(p.x>width*.07&&p.x<width*.93&&p.y>height*.2&&p.y<height*.76,info)
    assert.ok(pick(w.cut,pts,p.x,p.y,false,width,height)===p,info)
    assert.ok(p.impact.isVector3)
   }
  }
  for(const p of plan)for(const u of [0,.25,.5,.75,.999]){
   const s={m:5,t:p.birth+(p.end-p.birth)*u,record:[]}
   verify(s,[p],[])
  }
  for(const t of [18.05,18.45,19,20.3,21.41,22.2])verify({m:5,t,record:[]},[],[{side:1},{side:0}])
 }
 release(w.launch.scene)
})

test('deck actions animate, and the tow and paper choices persist across the patrol shot',()=>{
 const w=rig(),s={m:5,record:[]}
 w.opt.reduce=true
 for(const p of plan){
  s.t=p.birth+.12
  const item=skiff(w,s,[p],[],0)[0]
  react(w,s,item,true)
  const moving=p.i===3&&!p.j?w.launch.coil:item.object
  const before=moving.matrixWorld.clone()
  s.t+=.48
  skiff(w,s,[],[],.48)
  assert.ok(!moving.matrixWorld.equals(before))
 }
 const run=choice=>{
  const s={m:5,t:19,record:[]}
  s.record[5]=choice
  skiff(w,s,[],[],0)
  s.t=24
  skiff(w,s,[],[],.2)
  return {boat:w.launch.boat.position.clone(),bag:w.launch.bag.position.clone()}
 }
 const tow=run(0),copy=run(1)
 assert.ok(tow.boat.z>copy.boat.z+1)
 assert.ok(copy.bag.y>tow.bag.y+.5)
 release(w.launch.scene)
})
