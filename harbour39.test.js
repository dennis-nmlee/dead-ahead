import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Raycaster} from './three.js'
import {harbour,clearHarbour} from './harbour39.js'

const rig=aspect=>({c:{aspect},r:{render(scene){scene.updateMatrixWorld()}}})
test('Senda maintains both lines through the storm and public hold, including the swell',()=>{
 const w=rig(390/844)
 for(const id of [-1,0]){
  for(let j=0;j<=180;j++){
   const h=harbour(w,id,j/5)
   assert.equal(h.boat.position.x,0)
   assert.equal(Math.abs(h.boat.position.z),0)
   assert.ok(Math.abs(h.boat.position.y)<=.12)
   for(const [k,rope] of h.ropes.entries()){
    assert.ok(rope.visible)
    const dock=rope.localToWorld(new Vector3(0,-.5,0))
    const ship=rope.localToWorld(new Vector3(0,.5,0))
    assert.ok(dock.distanceTo(new Vector3(k?17:-21,2.38,8.77))<1e-5)
    assert.ok(h.boat.worldToLocal(ship).distanceTo(new Vector3(k?11:-15,3.31,5.26))<1e-5)
   }
  }
 }
 clearHarbour(w)
 assert.equal(w.harbour39,null)
})
test('The permit precedes release, lines lift before motion and the outbound hull clears buoys',()=>{
 const w=rig(844/390)
 for(const [id,permit] of [[1,3],[2,10],[3,3],[4,5],[5,9]]){
  const h=harbour(w,id,permit-.2)
  assert.ok(h.ropes.every(o=>o.visible))
  assert.notEqual(h.lamps[2].material.color.getHex(),0x28fdb4)
  let prev=0
  for(let j=0;j<=110;j++){
   harbour(w,id,permit+j*.25)
   assert.equal(h.lamps[2].material.color.getHex(),0x28fdb4)
   const pos=h.boat.position
   assert.ok(pos.x>=prev)
   if(pos.x>0)assert.ok(h.ropes.every(o=>!o.visible))
   for(const buoy of h.buoys)assert.ok(pos.z-buoy.position.z>6.2)
   prev=pos.x
  }
  assert.ok(prev>50)
 }
 clearHarbour(w)
})
test('Seven continuous camera moves keep the lens above water and clear of solid geometry',()=>{
 const w=rig(390/844),ray=new Raycaster(),ends=new Set()
 for(let id=-1;id<=5;id++){
  const h=harbour(w,id,0),solids=[]
  h.scene.traverse(o=>{if(o.isMesh&&o.material.depthWrite&&!o.material.isShaderMaterial)solids.push(o)})
  for(const aspect of [390/844,844/390])for(const reduced of [false,true]){
   w.c.aspect=aspect
   let prev,rot
   for(let j=0;j<=120;j++){
    const {c}=harbour(w,id,j/4,reduced)
    if(prev){
     const d=c.position.clone().sub(prev)
     ray.far=d.length()+.1
     ray.set(prev,d.normalize())
     assert.ok(!ray.intersectObjects(solids,false).length,[id,j/4,reduced].join(' '))
     assert.ok(rot.angleTo(c.quaternion)<.14)
    }
    assert.ok(c.position.y>3)
    prev=c.position.clone();rot=c.quaternion.clone()
   }
   ends.add([reduced,w.c.aspect,...prev.toArray()].join(','))
  }
 }
 assert.equal(ends.size,28)
 const h=w.harbour39
 clearHarbour(w)
 assert.equal(h.scene.children.length,0)
})
