// Ripples break up the actual projected silhouette. An isolated camera layer
// carries only hulls, buildings or the proxy shell of the mill, no lights,
// particles, labels, weather, skinning, or recursive render of the water.
import * as T from './three.js'
import {compact} from './quality45.js?v=48'
const layer=18
export function reflectable(group){
 group.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.color)o.layers.enable(layer)})
 return group
}
export function reflectionUniforms(){
 return {reflection45:{value:null},matrix45:{value:new T.Matrix4()},enabled45:{value:0}}
}
export const ripple45=`
 uniform mat4 matrix45;
 uniform sampler2D reflection45;
 uniform float enabled45;
 vec3 waveColour(vec3 base,vec3 point,vec2 ripples,float strength){
  if(enabled45<.01)return base;
  vec4 ndc=matrix45*vec4(point,1.);
  if(ndc.w<=.01)return base;
  vec2 uv=ndc.xy/ndc.w*.5+.5+ripples;
  vec2 edge=smoothstep(vec2(.0),vec2(.048),min(uv,1.-uv));
  vec4 sample45=texture2D(reflection45,uv);
  float cover=strength*edge.x*edge.y;
  return base*(1.-cover*sample45.a)+sample45.rgb*cover;
 }
`
export function lookingGlass(w,scene,c,water,uniforms){
 if(!w.r?.isWebGLRenderer||w.opt?.quality===1||compact())return ()=>{}
 const r=w.r,eye=new T.PerspectiveCamera(),target=new T.Vector3(),clear=new T.Color()
 eye.layers.set(layer)
 // RGBA8 with depth, under 0.5 MB. Skip reflections on small devices.
 const rt=new T.WebGLRenderTarget(288,196,{type:T.UnsignedByteType,generateMipmaps:false})
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,uniforms:{surface:{value:0}},
  vertexShader:`
   varying vec3 colour45;
   varying float height45;
   void main(){
    vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
     p=instanceMatrix*p;
    #endif
    p=modelMatrix*p;
    colour45=color.rgb;
    height45=p.y;
    gl_Position=projectionMatrix*viewMatrix*p;
   }
  `,
  fragmentShader:`
   uniform float surface;
   varying vec3 colour45;
   varying float height45;
   void main(){
    if(height45<surface)discard;
    gl_FragColor=vec4(colour45*vec3(.78,.84,.86),1.);
   }
  `
 })
 water.geometry.addEventListener('dispose',()=>{
  if(uniforms.reflection45.value===rt.texture){
   uniforms.reflection45.value=null;uniforms.enabled45.value=0
  }
  rt.dispose();material.dispose()
 })
 let last=-100,aspect=0
 return (t,show=true)=>{
  if(!show||compact()||w.opt?.quality===1){uniforms.enabled45.value=0;last=-100;return}
  if(Math.abs(t-last)<.041&&c.aspect===aspect)return
  last=t;aspect=c.aspect
  const y=water.position.y
  eye.position.copy(c.position);eye.position.y=2*y-c.position.y
  c.getWorldDirection(target);target.y*=-1;target.add(eye.position)
  eye.up.set(0,1,0).applyQuaternion(c.quaternion);eye.up.y*=-1
  eye.lookAt(target)
  eye.projectionMatrix.copy(c.projectionMatrix);eye.updateMatrixWorld()
  uniforms.matrix45.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  material.uniforms.surface.value=y
  const prev=r.getRenderTarget(),mat=scene.overrideMaterial,bg=scene.background,alpha=r.getClearAlpha()
  r.getClearColor(clear)
  scene.overrideMaterial=material;scene.background=null
  try{
   r.setClearColor(0,0);r.setRenderTarget(rt)
   r.render(scene,eye)
   uniforms.reflection45.value=rt.texture;uniforms.enabled45.value=1
  }finally{
   scene.overrideMaterial=mat;scene.background=bg
   r.setRenderTarget(prev);r.setClearColor(clear,alpha)
  }
 }
}
