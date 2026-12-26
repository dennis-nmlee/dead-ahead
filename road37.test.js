import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera} from './three.js'
import {block} from './blocks.js?v=36'
import {Block,release} from './graphics.js?v=36'
import {project,pick} from './picking.js?v=36'
import {road} from './road37.js'
test('Real road geometry exposes both plates, the radio van and both avalanche lanes',t=>{
 t.mock.method(Block.prototype,'plane',()=>{})
 const errors=[]
 for(const m of [1,7])for(const seed of [1,11,15]){
  const w={scene:new Scene(),c:new PerspectiveCamera(),opt:{}}
  for(let i=0;i<4;i++)w.scene.add(block(m,i,seed))
  for(const [width,height] of [[320,800],[844,390],[1200,800]]){
   w.c.aspect=width/height
   for(const [a,b,id] of m===1?[[4,8.6,5],[13.25,17.75,1]]:[[4.2,9,1]]){
    for(const route of m===1&&id===1?[-1,0,1]:[0])for(const u of [.001,.24,.52,.83,.999]){
     const s={m,seed,routes:[route],t:a+u*(b-a),done:{},at:{}}
     const targets=road(w,s,id),pts=project(targets,w.c,width,height)
     const count=m===7||id===5?2:1
     assert.equal(targets.length,count)
     if(pts.length!==count)errors.push(['missing',m,seed,id,u,width,route])
     if(m===7)assert.ok(targets[0].safe&&!targets[1].safe&&Math.abs(targets[0].side)===1)
     for(const p of pts){
      const hit=pick(w,pts,p.x,p.y,false,width,height)===p
      if(!hit||p.x<width*.07||p.x>width*.93||p.y<height*.23||p.y>height*.77)
       errors.push([m,seed,id,u,width,route,p.side,hit,Math.round(p.x),Math.round(p.y)])
     }
    }
   }
  }
  release(w.scene)
 }
 assert.deepEqual(errors.slice(0,20),[])
})
