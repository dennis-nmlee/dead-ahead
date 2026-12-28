import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {Scaler,selectQuality} from './quality45.js?v=48'
import {installCulling,World} from './world.js'

test('compact Auto reacts to sustained delay and recovers on its actual 30 Hz clock',()=>{
 selectQuality({quality:1})
 const scaler=new Scaler(),initial=scaler.ratio
 const feed=(n,dt)=>{for(let i=0;i<n;i++)scaler.step(dt,true)}
 feed(1,.25);feed(41,1/30)
 assert.equal(scaler.ratio,initial)
 feed(14,.051)
 const lower=scaler.ratio
 assert.ok(lower<initial)
 feed(28,.051);feed(125,1/30)
 assert.equal(scaler.ratio,lower)
 feed(1,1/30)
 assert.ok(scaler.ratio>lower)
})

test('compact culling preserves colour, ordering and full picking data between cameras and after failure',()=>{
 selectQuality({quality:1})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,100)
 const mesh=new T.InstancedMesh(new T.SphereGeometry(1,16,12),new T.MeshPhongMaterial(),3)
 scene.add(mesh)
 for(let i=0;i<3;i++){
  mesh.setMatrixAt(i,new T.Matrix4().makeTranslation((i-1)*25,0,-6))
  mesh.setColorAt(i,new T.Color().setRGB(0,i*.5,0))
 }
 const orig=mesh.instanceMatrix.array,colors=mesh.instanceColor.array,hook=scene.onBeforeRender
 const renderer={shadowMap:{enabled:false},render(a,c){
  a.updateMatrixWorld();c.updateMatrixWorld();a.onBeforeRender(this,a,c)
  if(c.position.z>0)throw Error('lost context')
  return [mesh.count,mesh.instanceMatrix.array[12],mesh.instanceColor.array[1]]
 }}
 installCulling(renderer)
 assert.deepEqual(renderer.render(scene,camera),[1,0,.5])
 camera.position.x=25
 assert.deepEqual(renderer.render(scene,camera),[1,25,1])
 camera.position.z=1
 assert.throws(()=>renderer.render(scene,camera),/lost context/)
 assert.equal(mesh.count,3)
 assert.equal(mesh.instanceMatrix.array,orig)
 assert.equal(mesh.instanceColor.array,colors)
 assert.equal(scene.onBeforeRender,hook)
 const ray=new T.Raycaster(new T.Vector3(-25,0,0),new T.Vector3(0,0,-1))
 assert.equal(ray.intersectObject(mesh)[0].instanceId,0)
 selectQuality({quality:2});camera.position.z=0
 assert.deepEqual(renderer.render(scene,camera),[3,-25,0])
})

test('a resume reuses the drawing buffer while a rotation or Auto adjustment allocates once',()=>{
 selectQuality({quality:1})
 globalThis.innerWidth=375;globalThis.innerHeight=667;globalThis.devicePixelRatio=2
 const calls=[]
 const w=Object.assign(Object.create(World.prototype),{r:{setDrawingBufferSize(...args){calls.push(args)}},m:1,opt:{quality:0},c:new T.PerspectiveCamera(),level:.93})
 w.resize();w.resize();w.level=.76;w.resize()
 globalThis.innerWidth=667;globalThis.innerHeight=375;w.resize()
 assert.deepEqual(calls,[[375,667,.93],[375,667,.76],[667,375,.76]])
 assert.equal(w.c.aspect,667/375)
})

test('leaving the opening cancels its delayed detail upgrades',async t=>{
 const {startStream,stopStream,bindSurface,settled}=await import('./stream45.js?v=48')
 const renderer={isWebGLRenderer:true,getContext:()=>({getExtension:()=>true})}
 const original=globalThis.fetch
 t.after(()=>{stopStream();globalThis.fetch=original})
 globalThis.fetch=async()=>({ok:false})
 selectQuality({quality:2})
 startStream(renderer,0);await settled()
 const timers=new Set()
 t.mock.method(globalThis,'setTimeout',(fn,ms)=>{
  const timer={fn,ms}
  timers.add(timer)
  return timer
 })
 t.mock.method(globalThis,'clearTimeout',timer=>timers.delete(timer))
 for(const slot of [1,2]){
  const mat=new T.MeshBasicMaterial()
  bindSurface(slot,mat,()=>new T.Texture())
  mat.onBeforeRender()
 }
 assert.equal(timers.size,2)
 stopStream()
 assert.equal(timers.size,0)
})
