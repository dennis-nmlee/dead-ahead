import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,fresh} from './state.js?v=36'
import {score} from './rhythm.js?v=36'
import {active,resolve} from './encounters.js?v=36'
import {Block,release} from './graphics.js?v=36'
import {insert} from './insert36.js?v=36'
import {pick,project} from './picking.js?v=36'
import {incoming,shoot,settle} from './salvo.js?v=36'

test('photos can be taken out of order and recovered on a later pass',()=>{
 const s=begin(fresh(1))
 for(const [t,k] of [[5.7,3],[6.2,2],[16,0],[25.5,1]]){
  settle(s,t);s.t=t
  const p=incoming(s).items.find(p=>p.serial===k)
  assert.ok(p)
  assert.ok(shoot(s,p))
  assert.equal(shoot(s,p),false)
  assert.equal(incoming(s).items.some(p=>p.serial===k),false)
 }
 assert.equal(s.plateSet,true)
 assert.equal(s.combat.hits,4);assert.equal(s.combat.lost,0)
})

test('train, loading belt, bus and landing inserts keep every choice visible and pickable',t=>{
 t.mock.method(Block.prototype,'plane',()=>{})
 const errors=[]
 for(const m of [4,6,8,9]){
  const w={m,c:{},opt:{},r:{render(){}}}
  for(const [width,height] of [[320,800],[390,844],[844,390],[1280,720]])for(const lane of [-1,1]){
   w.c.aspect=width/height
   for(const [a,id,b] of score[m])for(const u of [.08,.43,.72]){
    const s=begin({...fresh(21),m});s.t=a+u*(b-a);s.routes=[lane]
    const e=active(s)
    const list=insert(w,s,e.items)
    if(!list)continue
    assert.equal(list.length,e.items.length)
    const pts=project(list,w.cut.c,width,height)
    if(pts.length!==list.length)errors.push([m,id,width,u,'outside'])
    for(const p of pts){
     const chosen=pick(w.cut,pts,p.x,p.y,false,width,height)
     if(chosen!==p)errors.push([m,id,width,u,p.name])
    }
   }
  }
  release(w.insert.scene)
 }
 assert.deepEqual(errors.slice(0,15),[])
})

test('choosing confidentiality is distinct from missing the final filing',()=>{
 const s=begin({...fresh(21),m:11});s.t=24
 const e=active(s)
 resolve(s,e,e.items.find(p=>p.side===0))
 assert.equal(s.defaultSealed,false)
 assert.equal(s.record[11],0)
})

import {ui} from './ui.js?v=36'
test('the first verdict card explains damage even when all proof targets were met',()=>{
 const s=begin({...fresh(90),m:11,hp:28,support:4,record:[1,1,0,1,0,0,1,0,1,1,1,0],proof:[0,1,2,3,4,6,7]})
 for(const lang of [0,1,2]){
  const text=ui('final',{opt:{lang}},s,11)
  assert.match(text,/28%/)
  assert.match(text,/30%|三成/)
 }
})
