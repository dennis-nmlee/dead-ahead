import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera} from './three.js'
import {mill} from './mill37.js'
import {project,pick} from './picking.js?v=36'
import {release} from './graphics.js?v=49'
test('Ostra breaker, case and decoy remain visible and ray-pickable on both duct routes',()=>{
 const w={scene:new Scene(),c:new PerspectiveCamera(),opt:{}}
 const s={t:0,seed:19,routes:[],done:{},at:{}}
 for(const [width,height] of [[320,800],[844,390],[1200,800]]){
  w.c.aspect=width/height
  for(const route of [-1,0,1]){
   s.routes=[route];s.seed=route+42
   w.opt.reduce=route===0
   s.t=8.55
   mill(w,s,null)
   assert.equal(Math.sign(w.cut.c.position.x),route||-1)
   for(const [id,start] of [[0,10],[5,16]])for(const u of [.001,.32,.55,.95,.999]){
    s.t=start+u*4.5
    const pts=project(mill(w,s,id),w.cut.c,width,height)
    assert.deepEqual(pts.map(q=>q.side),id===5?[1,0]:[1])
    for(const p of pts){
     assert.ok(p.x>width*.1&&p.x<width*.9&&p.y>height*.25&&p.y<height*.75)
     assert.ok(pick(w.cut,pts,p.x,p.y,false,width,height)===p)
    }
   }
  }
 }
 s.at={0:11,5:16};s.done={0:true,5:true};s.t=17
 assert.deepEqual(mill(w,s,5),[])
 assert.equal(w.cut.cases.log.visible,false)
 assert.equal(w.cut.controlRoom.indicator.visible,true)
 release(w.cut.scene)
})
test('The rear worker hesitates and runs to catch up, with or without a warning',()=>{
 const w={scene:new Scene(),c:new PerspectiveCamera(),opt:{}}
 for(const choice of [0,1,2]){
  const s={seed:28,routes:[],done:{},at:{7:24},record:{6:choice}}
  const positions=age=>{
   s.t=24+(age+(choice===0?0:.61))*6/6.65
   mill(w,s,null)
   return w.cut.workers.team.map(p=>p.position.x)
  }
  const start=positions(0),turn=positions(.84),run=positions(1.32),end=positions(1.57)
  assert.ok(turn[0]<start[0]&&turn[1]<start[1]&&turn[2]===start[2])
  assert.ok(run[2]-end[2]>run[0]-end[0]+.16)
  assert.ok(w.cut.cases.decoy.scale.y<w.cut.cases.log.scale.y*.8)
 }
 release(w.cut.scene)
})
