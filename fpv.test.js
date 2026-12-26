import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Block,proto} from './graphics.js?v=36'
import {droneCam,flightBlock} from './fpv.js'
import {speeds,duration} from './routes.js'

const hz=180, lanes=[-1,0,1], ticks=duration*hz
for(const m of [2,6,9])test('FPV stage '+(m+1)+' · three clear routes, controlled bank and repeated dives',()=>{
 const speed=speeds[m]
 const runs=lanes.map(side=>{
  const samples=[]
  let low=Infinity,high=-Infinity,dives=0,climbs=0,last,bank=0
  for(let i=0;i<=ticks;i++){
   const t=i/hz, s={m,t,routes:[side]}
   const {pos:[x,y,z],look,roll,fov}=droneCam(s)
   assert.ok(Number.isFinite(x+y+z+roll+fov)&&look[2]<z)
   assert.ok(Math.abs(roll)<.46&&(!i||Math.abs(bank-roll)<.025))
   assert.equal(droneCam(s,true).roll,0)
   bank=roll
   if(last){
    const v=(y-last.y)*hz
    if(v<-7&&last.v>=-7)dives++
    if(v>7&&last.v<=7)climbs++
    assert.ok(Math.hypot(x-last.x,y-last.y,z-last.z)<speed*1.5/hz)
    last={x,y,z,v}
   }else last={x,y,z,v:0}
   samples.push(last)
   low=Math.min(low,y);high=Math.max(high,y)
  }
  assert.ok(high-low>12&&dives>=5&&climbs>=5)
  return samples
 })
 const {box,finish}=Block.prototype
 // Invert yaw and roll for a distance test in local box coordinates.
 // The minimum margin includes a 30cm allowance for the sample spacing.
 function check(x,y,z,w,h,d,c,k,yaw=0,roll=0){
  const a=Math.sin(yaw),b=Math.cos(yaw),p=Math.sin(roll),q=Math.cos(roll)
  const bound=.5*(Math.abs(a)*w+Math.abs(b)*d)+.8
  const first=Math.max(0,Math.floor((-z-bound)*hz/speed))
  const end=Math.min(ticks,Math.ceil((-z+bound)*hz/speed))
  for(const path of runs)for(let i=first;i<=end;i++){
   const pos=path[i],dx=pos.x-x,dy=pos.y-y,dz=pos.z-z
   const u=b*dx-a*dz
   const X=Math.max(0,Math.abs(u*q+dy*p)-w*.5)
   const Y=Math.max(0,Math.abs(-u*p+dy*q)-h*.5)
   const Z=Math.max(0,Math.abs(dx*a+dz*b)-d*.5)
   if(X*X+Y*Y+Z*Z<.60*.60)assert.fail('Close pass at '+i/hz+' seconds on lane '+lanes[runs.indexOf(path)]+' near '+[x,y,z,w,h,d])
  }
 }
 try{
  Block.prototype.box=check
  Block.prototype.finish=function(){
   for(const [name,matrices] of Object.entries(this.objs))for(const matrix of matrices){
    const {min:A,max:B}=proto(name).g.boundingBox.clone().applyMatrix4(matrix)
    check((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,B.x-A.x,B.y-A.y,B.z-A.z)
   }
   for(const plane of this.group.children){
    check(0,plane.position.y,plane.position.z,plane.scale.x,.01,plane.scale.y)
   }
  }
  for(let i=-1;i<=duration/6;i++)flightBlock(m,i,773)
 }finally{Object.assign(Block.prototype,{box,finish})}
})
