import test from 'node:test'
import assert from 'node:assert/strict'
import {hearingPair} from './hearing49.js'
import {act39,cue39} from './extension39.js'
test('Hearing exhibits require first-hand evidence and survive a reload in three languages',()=>{
 const s={m:11,phase:'tail',extra:13,done:{},logs:[],proof:[],hp:75,hit:0,miss:0,at:{}}
 assert.equal(hearingPair(s),null)
 s.logs[10]={finding47:true}
 assert.equal(hearingPair(s),null)
 s.logs[8]={finding47:true}
 for(const amount of ['36 × 48','16:20']){
  const ch=hearingPair(JSON.parse(JSON.stringify(s)))
  assert.equal(ch.safe[2],amount)
  for(const item of [ch.prompt,ch.success,ch.miss,...ch.safe.slice(0,2),...ch.risk.slice(0,2)])assert.equal(item.split('|').filter(Boolean).length,3)
  for(const safe of [true,false]){
   const copy=structuredClone(s)
   act39(copy,{safe})
   assert.equal(cue39(copy).text,safe?ch.success:ch.miss)
   assert.equal(copy.miss,+!safe)
  }
  s.proof.push(6)
 }
})
