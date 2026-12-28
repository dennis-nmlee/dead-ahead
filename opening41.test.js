import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {makePorter,pose,reaction,bend} from './opening41.js'
import {streetLens,blocking} from './pursuit.js'
import {project,pick} from './picking.js?v=36'
import {postalVan} from './van40.js?v=40'
const state=(t,side,when=21.5)=>({t,m:0,record:[side],at:{7:when},routes:[0]})
const V=T.Vector3

test('The sliding foot leads the fall. Palm and pelvis stay on the road until a decision',()=>{
 const before=pose(state(20.09)),slip=pose(state(20.4))
 assert.ok(slip.feet[1].z>before.feet[1].z+.22)
 assert.ok(slip.hips.y>.6)
 for(const t of [20.86,21.4,22.5,24.6,25.14]){
  const p=pose(state(t))
  assert.ok(p.hips.y<.18&&p.hips.y>.15)
  assert.ok(p.palms[0].palm.y<.06)
  assert.ok(p.feet[0].distanceTo(before.feet[0])<.001)
 }
})
test('The grip precedes the assisted lift. Filming and missing both leave the porter to rise alone',()=>{
 for(const when of [20.86,22,25.14]){
  const assist=state(when+.48,0,when)
  assert.equal(reaction(assist).grip,1)
  assert.equal(reaction(assist).rise,0)
  for(const side of [0,1,2]){
   const s=state(when+1.3,side,when)
   if(side!==0)assert.equal(reaction(s).grip,0)
   assert.ok(side===0?reaction(s).rise>.5:reaction(s).rise<.3)
   s.t=27.75
   assert.equal(reaction(s).rise,1)
   assert.equal(reaction(s).grip,0)
  }
 }
})
test('The knee and elbow chains can reach the planted contacts throughout recovery',()=>{
 for(const side of [0,1,2])for(let i=0;i<1080;i++){
  const {hips,attitude,feet,palms}=pose(state(19+i/120,side))
  for(let j=0;j<2;j++){
   const hip=new V(j?.102:-.102,0,0).applyEuler(attitude).add(hips)
   const knee=bend(hip,feet[j],new V(0,0,1),.433,.434)
   assert.ok(Math.abs(hip.distanceTo(knee)-.433)<1e-5)
   assert.ok(Math.abs(feet[j].distanceTo(knee)-.434)<.004)
   const {palm,shoulder}=palms[j]
   assert.ok(palm.distanceTo(shoulder)<.615)
  }
 }
})
test('Both choices can be picked directly throughout the decision in portrait, landscape and reduced motion',()=>{
 const scene=new T.Scene(),c=new T.PerspectiveCamera(),w={scene,c,actor:new T.Group(),foot:new T.Group(),opt:{}}
 const man=makePorter(w),van=postalVan()
 scene.add(van)
 for(const [width,height] of [[320,800],[390,844],[844,390]])for(const reduce of [true,false])for(const t of [20.85,21.08,22,23,24,25.14]){
  const s=state(t),rig=streetLens(s,reduce),stop=blocking({...s,t:0}),{origin,tail}=blocking(s)
  w.opt.reduce=reduce
  c.aspect=width/height;c.fov=c.aspect<.82?rig.fov:rig.wideFov;c.updateProjectionMatrix()
  c.position.set(...rig.pos);c.lookAt(...rig.look);c.rotateZ(rig.roll);c.updateMatrixWorld()
  van.position.copy(origin);van.rotation.y=Math.atan2(-tail.x,-tail.z)
  const chest=man.update(s,stop,c)
  const pts=project([{object:man.actor,focus:chest},{object:van,focus:van.localToWorld(new V(0,1.16,.02))}],c,width,height)
  assert.equal(pts.length,2)
  for(const p of pts)assert.equal(pick(w,pts,p.x,p.y,false,width,height)?.object===p.object,true)
 }
})

test('The recovering porter has moving pupils, brows, lip and jaw, then plants his boot on the grate',()=>{
 const scene=new T.Scene(),c=new T.PerspectiveCamera(),w={scene,c,actor:new T.Group(),foot:new T.Group(),opt:{}}
 const man=makePorter(w),stop=blocking(state(0))
 const piece=name=>man.actor.getObjectByName(name)
 const sample=t=>{
  man.update(state(t,0),stop,c)
  for(const d of [-1,1])assert.equal(piece('iris'+d).parent,piece('eyes'))
  return [piece('iris1').position.x,piece('brows').position.y,piece('lip').scale.y,piece('jaw').position.y]
 }
 const down=sample(21.4),up=sample(24.6)
 for(let j=0;j<down.length;j++)assert.notEqual(down[j],up[j])
 const sole=piece('shoe1').position.y-.085
 assert.ok(Math.abs(sole-.018)<.002)
})
