import {test} from 'node:test'
import assert from 'node:assert/strict'
import {harbour,clearHarbour} from './harbour39.js'

const rig=software=>({c:{aspect:390/844},r:{software,render(scene){scene.updateMatrixWorld()}}})
test('Both renderers share a finite, bounded 44 m silhouette and the same radar, signal and pennant',()=>{
 let vertices=Infinity
 for(const software of [false,true]){
  const w=rig(software),h=harbour(w,1,2)
  const body=h.boat.children[0].geometry
  assert.ok(body.attributes.position.count<vertices)
  vertices=body.attributes.position.count
  assert.ok(vertices<40000)
  for(const attr of Object.values(body.attributes))assert.ok(attr.array.every(Number.isFinite))
  assert.ok(body.index.array.every(i=>i<vertices))
  body.computeBoundingBox()
  assert.ok(body.boundingBox.min.x<=-20&&body.boundingBox.max.x>22)
  assert.ok(body.boundingBox.min.z>=-5.6&&body.boundingBox.max.z<=5.6)
  const before=h.radar.rotation.y,flag=h.flag.geometry.attributes.position.array.slice()
  assert.equal(h.lamps.length,3)
  harbour(w,1,14)
  assert.notEqual(h.radar.rotation.y,before)
  assert.notDeepEqual(h.flag.geometry.attributes.position.array,flag)
  assert.equal(h.lamps[2].material.color.getHex(),0x28fdb4)
  if(!software){
   assert.ok(h.halos.count>0&&h.halos.count<=h.halos.instanceMatrix.count)
   assert.ok(h.halos.instanceMatrix.array.every(Number.isFinite))
  }
  clearHarbour(w)
  assert.equal(h.scene.children.length,0)
 }
})
