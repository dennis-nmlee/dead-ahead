import test from 'node:test'
import assert from 'node:assert/strict'
import {positions,markPair,cast,fileLine} from './inquiry47.js?v=47'
import {act39,step39} from './extension39.js?v=47'
function state(m,seed=0){
 return {m,seed,phase:'tail',extra:8,hit:0,miss:0,at:{},done:{},trust:[0,0,0,0],hp:86}
}
test('The two references match in either order and every seating of the three entries',()=>{
 const orders=new Set()
 for(let seed=0;seed<6;seed++){
  const order=positions(state(10,seed))
  orders.add(order.join(''))
  assert.deepEqual([...order].sort(),[0,1,2])
  for(const first of order)for(const last of order){
   const s=state(10,seed)
   assert.equal(markPair(s,first),'select')
   const loaded=JSON.parse(JSON.stringify(s))
   assert.deepEqual(positions(loaded),order)
   const result=markPair(loaded,last)
   if(first===last){
    assert.equal(result,'select')
    assert.equal(loaded.first47,null)
    continue
   }
   const good=first!==2&&last!==2
   assert.equal(result,good?'pair':'other')
   assert.equal(act39(loaded,{safe:result==='pair'}),good)
   assert.equal(markPair(loaded,0),'ignore')
   assert.equal(loaded.hit,Number(good))
   assert.equal(loaded.miss,Number(!good))
  }
 }
 assert.equal(orders.size,6)
})
test('No accidental second tap, bad row or timeout can earn a match',()=>{
 const s=state(10)
 for(const invalid of [null,undefined,NaN,1.5,5,-1])assert.equal(markPair(s,invalid),'ignore')
 markPair(s,1)
 step39(s,12,false)
 assert.equal(s.hit,0)
 assert.equal(s.miss,1)
 assert.equal(markPair(s,0),'ignore')
})
test('The welder’s lines can trade places without losing their identity',()=>{
 assert.deepEqual(positions(state(8,0)),[0,1])
 assert.deepEqual(positions(state(8,1)),[1,0])
 for(const m of cast)assert.equal(fileLine(m).split('|').filter(Boolean).length,3)
})
