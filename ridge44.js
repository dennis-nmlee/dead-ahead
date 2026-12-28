// Miren's far mountains are beyond the driveable grade. Nearer scree,
// exposed cuts and the rock slide use their own depth-tested surfaces.
import * as T from './three.js'
import {texture} from './surfaces.js?v=48'
let terrain
// A cold jump into the slide can beat the quarry atlas decode. Seed the
// same canvas with tilted mineral bands for that first frame, or for the
// whole drive if the sheet request fails. No second GPU texture or draw.
function slate(){
 const map=texture(T,19)
 if(!map)return null
 const ctx=map.image.getContext('2d'),N=map.image.width
 const tile=document.createElement('canvas')
 tile.width=tile.height=128
 const c=tile.getContext('2d'),field=c.createImageData(128,128),p=field.data
 let seed=412
 const grain=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const i=(128*y+x)*4
  const u=(x-y)*.0490874,v=(x+y)*.0490874
  const seam=u*7+.6*Math.sin(v*3)+.43*Math.sin(x*.49)
  const grey=105+18*Math.sin(seam)+11*Math.cos(u*3-v)+grain()*68
   +(Math.cos(1.8*seam+.51*Math.sin(7*v))>.92?61:0)
  p[i]=grey+3;p[i+1]=grey+4;p[i+2]=grey+2;p[i+3]=255
 }
 c.putImageData(field,0,0)
 ctx.drawImage(tile,0,0,N,N)
 ctx.save();ctx.globalAlpha=.42
 ctx.fillStyle=ctx.createPattern(tile,'repeat')
 ctx.fillRect(0,0,N,N)
 ctx.restore()
 return map
}
export function rockSurface(mat,scale=1){
 const map=terrain??=slate()
 if(!map)return
 mat.map=map
 mat.bumpMap=map;mat.bumpScale=.036
 mat.color.multiplyScalar(scale)
 mat.needsUpdate=true
}
export function headland(w,mist){
 if(!w.r?.isWebGLRenderer||typeof document==='undefined')return
 let ridge=w.road.horizon
 if(!ridge){
  const map=new T.TextureLoader().load(new URL('./miren44.webp',import.meta.url).href,t=>{
   if(ridge.parent){ridge.visible=true;t.needsUpdate=true}
  })
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=T.MirroredRepeatWrapping
  map.repeat.x=2
  const mat=new T.MeshBasicMaterial({map,side:T.BackSide,fog:false,transparent:true,opacity:.86,depthWrite:false})
  // The plate fades into the same haze as the final strip of live terrain.
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    diffuseColor.a*=smoothstep(0.,.18,vMapUv.y)*(1.-smoothstep(.85,1.,vMapUv.y));
    #include <opaque_fragment>`)
  }
  const geo=new T.CylinderGeometry(139,139,161,80,1,true,-Math.PI/2)
  ridge=w.road.horizon=new T.Mesh(geo,mat)
  ridge.renderOrder=-12;ridge.visible=false
  ridge.raycast=()=>{}
  ridge.userData.local=true
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()})
  w.scene.add(ridge)
 }
 ridge.position.copy(w.c.position)
 ridge.position.y+=8.6
 ridge.material.opacity=.88-.65*mist
}
