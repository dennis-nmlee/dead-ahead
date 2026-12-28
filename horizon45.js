// Distant weather beyond Luma and Senda. The far cylinder only occupies
// sky pixels, behind the road, buildings and real foreground silhouettes.
import * as T from './three.js'
import {compact} from './quality45.js?v=48'
export function skyline(w,m,c){
 if(!w.r?.isWebGLRenderer||![1,11].includes(m)||typeof document==='undefined')return
 const scene=w.scene
 let plate=scene.userData.plate45
 if(!plate){
  const path=(m===1?'luma45':'senda45')+(compact()?'-small':'')+'.webp'
  const map=new T.TextureLoader().load(new URL(path,import.meta.url).href,()=>{
   if(plate.parent)plate.visible=true
  })
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=T.MirroredRepeatWrapping;map.repeat.x=2
  const mat=new T.MeshBasicMaterial({map,side:T.BackSide,transparent:true,fog:false,depthWrite:false,opacity:m===1?.82:.72})
  mat.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
    'diffuseColor.a*=smoothstep(0.,.23,vMapUv.y)*(1.-smoothstep(.66,1.,vMapUv.y));\n#include <opaque_fragment>')
  }
  plate=new T.Mesh(new T.CylinderGeometry(1,1,1.08,56,1,true,-Math.PI/2),mat)
  plate.visible=false;plate.renderOrder=-12
  scene.add(plate);scene.userData.plate45=plate
  plate.geometry.addEventListener('dispose',()=>{delete scene.userData.plate45})
 }
 plate.scale.setScalar(c.far*.77)
 plate.position.copy(c.position)
 plate.position.y+=plate.scale.x*(m===1?.22:.26)
}
