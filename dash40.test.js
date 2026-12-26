import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,PerspectiveCamera} from './three.js'
import {Block} from './graphics.js?v=36'
import {underpass} from './dash40.js'

// Separating axes in world XZ. The postal van pivots about its rear bumper,
// so its centre follows a different curve from the centre of the road.
function rectangle(x,z,yaw,w,l,shift=0){
 const c=Math.cos(yaw),s=Math.sin(yaw)
 return {x:x+s*shift,z:z+c*shift,w,l,right:[c,-s],ahead:[s,c]}
}
function radius(o,x,z){
 return o.w*Math.abs(x*o.right[0]+z*o.right[1])+o.l*Math.abs(x*o.ahead[0]+z*o.ahead[1])
}
function separation(a,b){
 let best=-Infinity
 for(const [x,z] of [a.right,a.ahead,b.right,b.ahead]){
  const span=Math.abs((a.x-b.x)*x+(a.z-b.z)*z)
  best=Math.max(best,span-radius(a,x,z)-radius(b,x,z))
 }
 return best
}

test('Underpass traffic clears both guard rails and each other through four passes',t=>{
 const walls=[]
 const box=Block.prototype.box
 t.mock.method(Block.prototype,'plane',()=>{})
 t.mock.method(Block.prototype,'box',function(...args){
  const [x,y,z,w,h,l,,,a=0]=args
  if(w<1&&l>7.8&&y<4)walls.push(rectangle(x,z,a,w/2,l/2))
  return box.call(this,...args)
 })
 const scene=new Scene(),camera=new PerspectiveCamera(),radio=new Group()
 const tick=underpass(scene,camera,radio)
 assert.ok(walls.length>320)
 // Widths include wing mirrors, plus 2 cm of roll allowance for the cabin.
 // Each footprint contains [half width, half length, longitudinal centre].
 const sizes=[[1.22,2.54,0],[1.3,2.77,-2.64],[1.1,2.31,0],[1.42,4.06,0],[1.1,2.31,0],[1.1,2.31,0]]
 const cars=scene.children.slice(1)
 assert.equal(cars.length,sizes.length)
 assert.equal(cars[0],radio.parent)
 assert.ok(cars[1].userData.plate)
 const state={at:{20:10}}
 let prev=null
 for(let i=0;i<=3600;i++){
  const time=i/120
  tick(state,time,1)
  const footprints=cars.map((g,j)=>rectangle(g.position.x,g.position.z,g.rotation.y,...sizes[j]))
  for(const [j,car] of footprints.entries()){
   if(prev)assert.ok(car.z<prev[j].z,'reversing car '+j+' at '+time)
   for(const wall of walls){
    if(Math.abs(wall.z-car.z)>10)continue
    if(separation(wall,car)<.3)assert.fail('rail clearance for car '+j+' at '+time)
   }
   for(let k=0;k<j;k++){
    if(separation(car,footprints[k])<.3)assert.fail('traffic clearance '+k+' and '+j+' at '+time)
   }
  }
  if(i===0||i===3600){
   for(const traffic of footprints.slice(2))assert.equal(traffic.z<footprints[0].z,i===0)
  }
  prev=footprints
 }
})
