import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3} from './three.js'
import {block} from './blocks.js'
import {point,duration} from './routes.js'
import {Block,proto} from './graphics.js'

// Headless swept-path check. Remove the horizontal road markings and canvas
// lettering, then compare floor-level solids against all three possible paths.
test('interiors leave room for the camera and an offset guide', () => {
 const {plane,strip,finish} = Block.prototype
 try {
  Block.prototype.plane=Block.prototype.strip=()=>{}
  for(const m of [3,4,6,10]){
   for(let i=-1;i<=duration/6+1;i++){
    const points=[]
    for(let tick=-20;tick<=140;tick++){
     const t=i*6+tick/20
     for(const side of [-1,0,1]){
      const [x,,z]=point(m,t,side)
      points.push({x,z,t,side})
     }
    }
    const offset=m===4||m===6?.74:1.02
    const radius=m===6?.71:.22
    function check(name,box){
     if(box.max.y<.14||box.min.y>1.84)return
     for(const {x,z,t,side} of points){
      const inRange=(v,d)=>v>=box.min.x-d&&v<=box.max.x+d&&z>=box.min.z-d&&z<=box.max.z+d
      if(inRange(x,.32)||inRange(x+offset,radius)){
       assert.fail('Obstruction '+name+' at mission '+m+', time '+t+', side '+side)
      }
     }
    }
    Block.prototype.finish=function(){
     for(const [name,transforms] of Object.entries(this.objs)){
      for(const matrix of transforms)check(name,proto(name).g.boundingBox.clone().applyMatrix4(matrix))
     }
     for(const batch of Object.values(this.bins)){
      // Each BoxGeometry contributes 24 XYZ vertices.
      for(let p=0;p<batch.p.length;p+=72)check('wall',new Box3().setFromArray(batch.p.slice(p,p+72)))
     }
     return this.group
    }
    block(m,i,22)
   }
  }
 } finally {
  Object.assign(Block.prototype,{plane,strip,finish})
 }
})
