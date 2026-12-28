import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3,Raycaster,Quaternion} from './three.js'
import {varda} from './varda37.js'
import {project,pick} from './picking.js?v=36'
import {release} from './graphics.js?v=49'

function world(){
 return {c:new PerspectiveCamera(60,16/9),opt:{},r:{render(){}}}
}
test('Varda keeps both balcony rails and the moving delivery box physically tappable',()=>{
 const w=world()
 for(const [W,H] of [[320,800],[844,390],[1280,720]])for(const reduce of [true,false]){
  w.opt.reduce=reduce;w.c.aspect=W/H
  for(const side of [-1,1])for(const [id,start,duration] of [[1,6,4.5],[5,15,4]]){
   for(const u of [.001,.19,.38,.54,.75,.91,.999]){
    const t=start+duration*u
    const list=varda(w,{t,routes:[side]},id)
    assert.equal(w.cut,w.tour)
    const pts=project(list,w.cut.c,W,H)
    assert.deepEqual(pts.map(p=>[p.side,p.safe]),id===1?[[-1,true],[1,false]]:[[1,true]])
    for(const p of pts){
     assert.ok(p.x>.08*W&&p.x<.92*W&&p.y>.28*H&&p.y<.71*H)
     assert.ok(pick(w.cut,pts,p.x,p.y,false,W,H)===p)
    }
   }
  }
 }
 release(w.cut.scene)
})
test('The same camera flies through the tower, either passage and both arches without crossing solid scenery',()=>{
 const w=world(),ray=new Raycaster(),eye=new Vector3(),dir=new Vector3(),last=new Quaternion()
 for(const side of [-1,1]){
  const rig=varda(w,{t:0,routes:[side]},null)
  assert.deepEqual(rig,[])
  const {scene,c}=w.cut
  eye.copy(c.position);last.copy(c.quaternion)
  const record={9:side<0?0:1}
  for(let i=1;i<=300;i++){
   const t=i/10
   assert.deepEqual(varda(w,{t,routes:[side],record},t>=23.25&&t<27.3?7:null),[])
   assert.ok(c===w.cut.c&&scene===w.cut.scene)
   assert.ok(last.angleTo(c.quaternion)<.35,'camera spin at '+t)
   dir.subVectors(c.position,eye)
   ray.far=dir.length()+.07
   assert.ok(ray.far<5,'jump at '+t)
   ray.set(eye,dir.normalize())
   const solids=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material.depthWrite!==false)solids.push(o)})
   assert.equal(ray.intersectObjects(solids,false).length,0,'collision at '+t)
   eye.copy(c.position);last.copy(c.quaternion)
   if(t===12)assert.ok(side===1?eye.y<3&&eye.x>0:eye.y>6&&eye.x<0)
   if(t===22.6||t===25)assert.ok(eye.y< -3&&eye.y> -6)
  }
 }
 release(w.cut.scene)
})
test('Tap inside the vacant balcony, then follow one physical sealed parcel to either recipient',()=>{
 const w=world()
 w.c.aspect=390/844
 const options=varda(w,{t:6.8},1),pts=project(options,w.cut.c,390,844)
 assert.equal(pick(w.cut,pts,110,400,false,390,844)?.side,-1)
 const {bike,c}=w.cut
 for(const choice of [0,1,2]){
  const record={9:choice}
  varda(w,{t:27.3,record})
  assert.equal(bike.body.position.z.toFixed(1),'-146.5')
  varda(w,{t:28.95,record})
  const stopped=bike.body.position.clone(),start=bike.parcel.getWorldPosition(new Vector3())
  varda(w,{t:30,record})
  assert.ok(stopped.distanceTo(bike.body.position)<.01)
  const delta=bike.parcel.getWorldPosition(new Vector3()).sub(start)
  assert.ok(choice===2?delta.length()===0:delta.z*(2*choice-1)>.5)
  assert.deepEqual(bike.bands.map(b=>b.visible),[choice===0,choice===1])
  const seal=bike.parcel.localToWorld(new Vector3(-.705,1.64,0)).project(c)
  assert.ok(Math.abs(seal.x)<.8&&Math.abs(seal.y)<.6)
 }
 release(w.cut.scene)
})
test('Both recipient palms follow opposite corners through the lowering and nod',()=>{
 const w=world()
 for(const side of [-1,1])for(const t of [29.6,29.74,29.87,30]){
  varda(w,{t,record:{9:side<0?0:1}})
  const {bike,scene,c}=w.cut
  for(const k of [-1,1]){
   const p=scene.getObjectByName('grip '+side+' '+k).getWorldPosition(new Vector3())
   const corner=bike.parcel.localToWorld(new Vector3(-1.011,1.197,.421*k))
   assert.ok(p.distanceTo(corner)<.005)
   p.project(c)
   assert.ok(Math.abs(p.x)<.96&&Math.abs(p.y)<.85)
  }
 }
 release(w.cut.scene)
})
