import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Raycaster,Vector3} from './three.js'
import {pick,project} from './picking.js?v=36'
import {release} from './graphics.js?v=48'
import {dock} from './dock37.js'
const rig=()=>({c:new PerspectiveCamera(),opt:{},r:{render(){}}})
test('Ostra flight clears all three passages, even on a last-frame turn',()=>{
 const w=rig(),s={seed:17,t:0,routes:[0]},ray=new Raycaster()
 dock(w,s,null)
 const scene=w.cut.scene,c=w.cut.c,solids=[]
 scene.traverseVisible(o=>{if(o.isMesh&&o.material.depthWrite!==false)solids.push(o)})
 for(const route of [-1,0,1]){
  let pos,rot
  for(let j=0;j<=330;j++){
   s.t=j/30;s.routes[0]=s.t<7?0:route
   dock(w,s,1)
   assert.equal(c,w.cut.c)
   if(pos){
    const d=c.position.clone().sub(pos)
    ray.far=d.length()+.11;ray.set(pos,d.normalize())
    assert.equal(ray.intersectObjects(solids,false).length,0,String(s.t))
    assert.ok(rot.angleTo(c.quaternion)<.123,String(s.t))
   }
   if(j===250){
    assert.ok(Math.abs(c.position.x-15*route)<1)
    assert.ok(route===-1?c.position.y<6:route===1?c.position.y>20:c.position.y>7&&c.position.y<10)
   }
   pos=c.position.clone();rot=c.quaternion.clone()
  }
 }
 release(scene)
})
test('U48, Eno and the raft stay touchable, either launch can make the rescue',()=>{
 const w=rig(),s={seed:42,record:[],routes:[0],at:{}}
 for(const [x,y] of [[320,800],[390,844],[844,390],[1280,720]])for(const reduce of [false,true]){
  w.c.aspect=x/y;w.opt.reduce=reduce
  for(const [id,a,b] of [[5,10,14.5],[7,18,23],[10,23.8,28.2]])for(let j=0;j<=16;j++){
   s.t=a+(b-a)*j/16
   const targets=dock(w,s,id),pts=project(targets,w.cut.c,x,y)
   assert.deepEqual(pts.map(p=>p.side),id===5?[1]:id===7?[0,1]:[0])
   for(const p of pts){
    assert.ok(p.x>x*.1&&p.x<x*.9&&p.y>y*.2&&p.y<y*.75)
    assert.equal(pick(w.cut,pts,p.x,p.y,false,x,y),p)
   }
  }
 }
 for(const at of [23.8,28.199,undefined]){
  s.at[10]=at;s.t=23.79;dock(w,s,null)
  assert.ok(w.cut.eno.position.y<-.8)
  s.t=29.99;dock(w,s,null)
  assert.ok(w.cut.eno.position.y>-.01&&w.cut.eno.position.z<1)
  assert.ok(w.cut.line.visible&&w.cut.ring.visible)
 }
 release(w.cut.scene)
})
test('The deckhand stays in view and the caught float never dives under the raft',()=>{
 const w=rig()
 w.c.aspect=320/800
 for(const tap of [24,28.19,undefined]){
  let last
  const start=tap==null?28.64:tap+.53
  for(let t=start;t<Math.min(start+1.26,29.82);t+=1/30){
   dock(w,{seed:14,t,at:{10:tap}},null)
   const {crew,raft,ring,c}=w.cut
   assert.equal(crew.parent,raft)
   const head=crew.localToWorld(new Vector3(0,.98,.25)).project(c)
   assert.ok(Math.abs(head.x)<.92&&Math.abs(head.y)<.8)
   const p=raft.worldToLocal(ring.position.clone())
   assert.ok(p.y>.03)
   if(last)assert.ok(p.distanceTo(last)<.19)
   last=p
  }
 }
 release(w.cut.scene)
})
