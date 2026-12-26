import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from './three.js'
import {postalVan} from './van40.js'

function rear(van,x,y){
 van.updateMatrixWorld(true)
 const ray=new T.Raycaster(new T.Vector3(x,y,4),new T.Vector3(0,0,-1))
 return ray.intersectObject(van)[0]
}
test('U48 and its ticket can be seen inside the open van and hidden behind the latched doors',()=>{
 const van=postalVan({open:true})
 for(const [x,y] of [[-.335,1.075],[0,.953],[.31,1.013]]){
  assert.ok(rear(van,x,y).point.z < -2.55)
 }
 for(const u of [.05,.12,.36,.52,.73,.91,1]){
  van.userData.shut(u)
  assert.equal(rear(van,0,.505).object,van.userData.plate)
  assert.ok(van.children.every(o=>o.matrixWorld.elements.every(Number.isFinite)))
 }
 for(const x of [-.335,.31])assert.ok(rear(van,x,1.03).point.z>0)
 van.userData.shut(0)
 assert.ok(rear(van,.31,1.013).point.z < -2.55)
})
test('Postal vans have independent lights, legible plate surfaces and a shared mesh budget',()=>{
 const a=postalVan({plate:'LU 407'}),b=postalVan({plate:'LU 704',plateScale:1.35})
 assert.notEqual(a.userData.plate.material,b.userData.plate.material)
 assert.notEqual(a.userData.lamps.children[0].material,b.userData.lamps.children[0].material)
 assert.ok(b.userData.plate.scale.x>a.userData.plate.scale.x)
 let count=0,faces=0
 a.traverse(o=>{if(o.isMesh){count++;faces+=o.geometry.index.count/3}})
 assert.ok(count<=11&&faces<=10000)
 const box=new T.Box3().setFromObject(a)
 assert.ok(box.min.y>=0&&box.min.y<.01&&box.max.y<2.4)
 assert.ok(box.min.z>=-5.41&&box.max.z<.13)
 for(const d of [-1,1])assert.equal(rear(a,d*.904,1.24).object.parent,a.userData.lamps)
})
