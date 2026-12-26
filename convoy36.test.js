import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera} from './three.js'
import {instruction,convoy,react,schedule} from './convoy36.js?v=36'
import {waves,plan,incoming,shoot} from './salvo.js?v=36'
import {pick,project} from './picking.js?v=36'
import {release} from './graphics.js?v=36'

test('Pilar and Safiya actions fit the gaps and leave the main camera for plot choices',()=>{
 for(const m of [1,7])for(const assist of [false,true]){
  const w={scene:new Scene(),c:new PerspectiveCamera(),opt:{}}
  for(const [i,[a,b]] of waves[m].entries()){
   const row=schedule(m,i,a,b,assist)
   assert.equal(row[0].birth,a)
   assert.equal(row.at(-1).end,b)
   for(const [j,p] of row.entries()){
    assert.equal(instruction({m},p).split('|').filter(Boolean).length,3)
    assert.equal(p.j,j)
    assert.ok(p.end-p.birth>=1)
    if(j)assert.equal(row[j-1].end,p.birth)
   }
   convoy(w,{m,t:b},[])
   assert.equal(!!w.cut,m===1&&b===27.85)
  }
 }
})
test('All convoy choices are visible and physically reachable on narrow and wide screens',()=>{
 const errors=[]
 for(const m of [1,7]){
  const world={scene:new Scene(),c:new PerspectiveCamera(),opt:{}}
  for(const reduce of [true,false])for(const seed of [10,24])for(const [w,h] of [[320,800],[844,390],[1200,800]]){
   world.c.aspect=w/h;world.opt.reduce=reduce
   for(const p of plan(m))for(const u of [.001,.23,.51,.7,.999]){
    const s={m,t:p.birth+u*(p.end-p.birth),seed}
    const actions=convoy(world,s,[{...p,u}])
    assert.equal(actions.length,m===1&&p.serial%2===0?2:1)
    assert.equal(actions[0].wrong,false)
    if(actions.length===2)assert.equal(actions[1].wrong,true)
    const pts=project(actions,world.cut.c,w,h)
    assert.equal(pts.length,actions.length)
    for(const q of pts){
     const {x,y}=q
     const hit=pick(world.cut,pts,x,y,false,w,h)
     if(!(hit===q&&x>w*.05&&x<w*.95&&y>h*.2&&y<h*.78))
      errors.push([m,p.serial,q.wrong,w,u,hit===q,Math.round(x),Math.round(y)])
    }
   }
  }
  release(world.convoy.scene)
 }
 assert.deepEqual(errors.slice(0,24),[])
})
test('One tap removes the target while its reaction plays on the same camera',()=>{
 for(const m of [1,7]){
  const w={scene:new Scene(),c:new PerspectiveCamera(),opt:{}}
  for(const p of plan(m)){
   const s={m,t:p.birth+.05,seed:3,combat:{resolved:{},hits:0,shots:0,chain:0,best:0}}
   const [target]=convoy(w,s,incoming(s).items)
   assert.ok(shoot(s,target))
   const c=w.cut.c
   react(w,s,target,true)
   s.t+=.35
   assert.deepEqual(convoy(w,s,incoming(s).items),[])
   assert.equal(c,w.cut.c)
   assert.equal(w.convoy.hit[p.serial],p.birth+.05)
  }
  release(w.convoy.scene)
 }
})
