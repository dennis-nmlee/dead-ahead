import * as T from './three.js'
// Project cues from world geometry. Never place models using the camera.
const V=T.Vector3,box=new T.Box3(),ray=new T.Raycaster()
export function project(targets,c,w=innerWidth,h=innerHeight){
 const out=[]
 for(const p of targets){
  p.object.updateWorldMatrix(true,true)
  const point=p.focus||box.setFromObject(p.object).getCenter(new V())
  const q=point.clone().project(c)
  if(q.z>1||q.z< -1||Math.abs(q.x)>1.02||Math.abs(q.y)>1.02)continue
  out.push({...p,x:w*(1+q.x)/2,y:h*(1-q.y)/2})
 }
 return out
}
export function pick(world,pts,x,y,assist=false,w=innerWidth,h=innerHeight){
 if(!pts.length)return
 const owners=new Map()
 for(const p of pts)p.object.traverseVisible(o=>{if(o.isMesh)owners.set(o,p)})
 if(!owners.size)return
 const meshes=[...owners.keys()]
 const {scene,c}=world
 // Only perform a scene-depth test when a candidate ray hits real geometry.
 // The nearest solid object can occlude every target, including a blue one.
 scene.updateMatrixWorld()
 const solids=[]
 scene.traverseVisible(o=>{
  if(o.isMesh&&!owners.has(o)&&o.material.depthWrite!==false&&o.material.opacity!==0)solids.push(o)
 })
 const cast=(u,v)=>{
  if(u<0||v<0||u>w||v>h)return
  ray.setFromCamera({x:u/w*2-1,y:1-v/h*2},c)
  ray.far=c.far
  const hit=ray.intersectObjects(meshes,false)[0]
  if(!hit)return
  ray.far=hit.distance-.003
  for(const o of solids)if(ray.intersectObject(o,false).length)return
  const p=owners.get(hit.object)
  p.impact=hit.point
  return p
 }
 const direct=cast(x,y)
 if(direct)return direct
 // Fingertip tolerance only counts if an adjacent ray reaches a visible face.
 const r=assist?31:19
 for(const p of [...pts].sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))){
  if(Math.hypot(x-p.x,y-p.y)<=r){
   const hit=cast(p.x,p.y)
   if(hit)return hit
  }
 }
 for(const d of [r*.46,r])for(let i=0;i<8;i++){
  const hit=cast(x+d*Math.cos(i*Math.PI/4),y+d*Math.sin(i*Math.PI/4))
  if(hit)return hit
 }
}
