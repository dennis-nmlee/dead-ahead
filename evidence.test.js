import test from 'node:test'
import assert from 'node:assert/strict'
import {evidence} from './evidence.js'

test('source documents identify one answer per language without naming it in the question',()=>{
 for(let m=0;m<12;m++)for(const flip of [false,true]){
  const sheet=evidence(m,flip)
  if(![0,3,5,7,9,10].includes(m)){assert.equal(sheet,undefined);continue}
  assert.equal(sheet.paper,true)
  assert.equal(sheet.items.filter(x=>x.side===1).length,1)
  assert.equal(sheet.challenge.split('|').length,3)
  assert.equal(sheet.ref.split('|').length,3)
  for(let lang=0;lang<3;lang++){
   const labels=sheet.items.map(({label})=>label.split('|')[lang]||label)
   const answer=sheet.ref.split('|')[lang]
   assert.equal(new Set(labels).size,labels.length)
   assert.equal(sheet.items[labels.indexOf(answer)]?.side,1)
   assert.ok(!sheet.challenge.split('|')[lang].includes(answer))
  }
 }
})

test('hotel, fares and bank change sides, receipt and audit retain chronological order',()=>{
 for(const m of [0,3,5,7,9,10]){
  const first=evidence(m,false).items.map(i=>i.label)
  const second=evidence(m,true).items.map(i=>i.label)
  assert.deepEqual(second,[0,3,7,9].includes(m)?first.reverse():first)
 }
 assert.deepEqual(evidence(10).items.map(i=>i.label.split('|')[0]),['Eno','Vale','Irena'])
})
