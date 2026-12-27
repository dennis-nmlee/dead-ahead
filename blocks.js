import {compact} from './quality45.js?v=45'
import {flightBlock} from './fpv.js?v=45'
import {city,mirror} from './city.js?v=40'
import {pass} from './pass.js?v=45'
import {coast} from './coast.js?v=36'
import {interior} from './interiors.js?v=46'
import {point,trunk,split,width,speeds,rand,clamp} from './routes.js?v=36'
import {Block} from './graphics.js?v=45'
export function block(m,i,seed){
 if(m===2||m===6||m===9)return flightBlock(m,i,seed)
 // Five scenery sections change every six seconds, independently of the one fork.
 const b=new Block(),a=speeds[m],w=width[m],L=6*a,n=i*6,t=n+3,j=clamp(i,0,4),x=trunk(m,t),z=-a*t,f=split(t),r=k=>rand(seed+m*500,i*53+k),pick=(ar,k)=>ar[Math.floor(r(k)*ar.length)]
 const box=b.box.bind(b),add=b.add.bind(b)
 const road=(d,off,h,W,c,k=-1,dash=false)=>{
 // Do not lay diverging paint over the Senda queue or coach stands. All
 // pavement ribbons remain in place, including the vehicle loading bays.
 if(d&&(m===8||m===11)&&W<.3)return
 for(let p=n;p<n+6;p+=.5){
  if(dash&&Math.round(p*2)%2)continue
  let A=point(m,p,d),B=point(m,p+.5,d)
  if(d&&split(p)+split(p+.5)===0)continue
  b.strip(A[0]+off,A[1]+h,A[2],B[0]+off,B[1]+h,B[2],W,c,k)
 }}
 const lanes=f>.05?[-1,0,1]:[0]
 const building=(X,Z,W,D,H,k,c=0xffffff)=>{
  box(X,H/2,Z,W,H,D,c,k)
  box(X,H+.2,Z,W+.3,.42,D+.3,0x324653)
  if(H>18)box(X,H+1.8,Z,W*.4,3.3,D*.7,0x4d616d,7)
 }
 if(m===0||m===1){
  city({m,i,seed,b,a,w,L,n,t,j,x,z,f,r,pick,box,add,road,lanes,building})
  return mirror(b.finish())
 }
 if([3,4,10].includes(m))interior({m,i,seed,b,a,w,L,n,t,j,x,z,f,r,pick,box,add,road,lanes,building})
 if([5,11].includes(m))coast({m,i,seed,b,a,w,L,n,t,j,x,z,f,r,pick,box,add,road,lanes,building})
 if([7,8].includes(m))pass({m,i,seed,b,a,w,L,n,t,j,x,z,f,r,pick,box,add,road,lanes,building})
 // Miren has six ambient extras per bay, separate from the three actors
 // who take part in the scene. Remove distant extras and their matching
 // footprint shadows together at construction time on the compact tier.
 if(m===8&&compact()){
  const shadows=b.group.children.find(o=>o.isInstancedMesh&&o.geometry.type==='CircleGeometry')
  for(const name of ['commuter','worker','guard','courier']){
   if(!b.objs[name])continue
   b.objs[name]=b.objs[name].filter(o=>{
    const X=o.elements[12],Z=o.elements[14]
    const row=Math.round((-Z/a-n-.72)/2.18)
    if(i===0||row===1||i===1&&row===2)return true
    if(shadows){
     const mat=shadows.instanceMatrix.array
     for(let k=0;k<mat.length;k+=16)if(Math.abs(mat[k+12]-X)+Math.abs(mat[k+14]-Z)<.02){
      mat[k]=mat[k+10]=0
      break
     }
    }
    return false
   })
   if(!b.objs[name].length)delete b.objs[name]
  }
 }
 return b.finish()
}
