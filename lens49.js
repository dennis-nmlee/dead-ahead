// A single full-screen triangle. The auxiliary water and rear-view cameras
// keep their own buffers. Colour is sampled in linear light, including the
// highlight mip chain. Z comparisons are in metres, never in clip space.
import * as T from './three.js'
import {compact} from './quality45.js?v=48'
const vertexShader=`
 varying vec2 screen;
 void main(){screen=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
`
const fragmentShader=`
 uniform sampler2D frame,depth49;
 uniform vec2 pixel,clip49;
 uniform float aperture,glow;
 uniform vec3 balance;
 uniform vec2 shower;
 varying vec2 screen;
 float distance49(vec2 p) {
  float depth=texture2D(depth49,p).r;
  return clip49.x/(1.-depth*clip49.y);
 }
 // Opposing horizon samples cancel each other on a sloped plane.
 // Reject unrelated silhouettes across a large gap and distant sky.
 float horizon(vec2 axis,float z,float r) {
  vec2 offset=axis*pixel;
  vec2 diff=(z-vec2(distance49(screen+offset),distance49(screen-offset)))/r;
  vec2 proj=diff*inversesqrt(1.+diff*diff);
  return max(0.,proj.x+proj.y-.075)*(1.-smoothstep(2.,7.,max(abs(diff.x),abs(diff.y))));
 }
 vec3 fetch49(vec2 offset){return texture2D(frame,screen+pixel*offset).rgb;}
 float luma(vec3 col){return dot(col,vec3(.2126,.7152,.0722));}
 void main(){
  vec3 c=fetch49(vec2(0.));
  float z=distance49(screen);
  float rad=clamp(.12/max(.01,z*aperture),3.,14.);
  float scale=z*aperture*rad;
  float contact=0.;
  if(z<60.){
   contact=horizon(vec2(.31,.0)*rad,z,.31*scale)+horizon(vec2(0.,.31)*rad,z,.31*scale)
      +horizon(vec2(.69,.724)*rad,z,scale)+horizon(vec2(.724,-.69)*rad,z,scale);
   contact*=1.-smoothstep(23.,60.,z);
  }
  vec3 x0=fetch49(vec2(-1.,0.)),x1=fetch49(vec2(1.,0.));
  vec3 y0=fetch49(vec2(0.,-1.)),y1=fetch49(vec2(0.,1.));
  vec3 avg=.25*(x0+x1+y0+y1);
  // Only smooth across very steep edges. Keep ink, grain and surface
  // grooves sharp. Blur a light source over adjacent surfaces, not HUD.
  vec2 g=vec2(luma(x1-x0),luma(y1-y0));
  vec2 tang=vec2(-g.y,g.x)*inversesqrt(dot(g,g)+.0001);
  vec3 aa=(fetch49(.71*tang)+fetch49(-.71*tang))*.5;
  c=mix(c+clamp((c-avg)*.21,-.008,.014),aa,.72*smoothstep(.085,.41,length(g)));
  vec3 nearLight=textureLod(frame,screen,2.25).rgb;
  vec3 farLight=textureLod(frame,screen,4.1).rgb;
  vec3 flare=nearLight*smoothstep(.42,.93,max(nearLight.r,nearLight.g))*.14
      +farLight*smoothstep(.20,.68,max(farLight.r,farLight.g))*.105;
  c*=1.-min(vec3(.49),vec3(.207,.185,.163)*contact);
  c=c*balance+flare*glow;
  // Print response, restrained green-blue in shade and warm whites.
  float y=max(0.,luma(c));
  c=mix(c,vec3(y),.065);
  c=max(vec3(.0),c)*(1.105-.12*y)+vec3(.001,.002,.003);
  c*=mix(vec3(.85,.935,1.02),vec3(1.04,1.,.94),smoothstep(.0,.42,y));
  c=1.08*c/(.99+.195*c);
  // Clear the centre of the windscreen. Individual beads refract nearby
  // brake lights at the periphery. No second camera or particles.
  if(shower.y>.001) {
   vec2 q=screen-.5;
   float margin=smoothstep(.24,.53,length(q));
   if(margin>0.){
    vec2 plane=screen*vec2(pixel.y/pixel.x,1.)*31.;
    plane.y+=shower.x*.55;
    vec2 p=floor(plane);
    vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    h+=dot(h,h.yzx+33.33);
    vec3 v=fract((h.xxy+h.yzz)*h.zyx);
    vec2 d=(fract(plane)-.2-.6*v.xy)*vec2(1.,.72);
    float r=length(d)/(.032+.129*v.z*v.z);
    float wet=margin*shower.y*(1.-smoothstep(.46,1.,r));
    vec3 bent=textureLod(frame,clamp(screen+d*.17,.0,1.),1.1).rgb;
    float edge=smoothstep(.23,.69,r)*smoothstep(-.01,.046,-d.y);
    c=mix(c,bent*.62+vec3(.52,.61,.71)*edge,wet*.8);
   }
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
const temperatures=[
 [1.02,1.,.97],[.96,1.,1.025],[1.,1.,1.03],[1.065,1.01,.95],
 [1.04,1.02,.995],[.98,1.,1.015],[.98,1.02,1.05],[1.02,1.,.99],
 [1.045,1.01,.99],[1.04,1.01,.995],[.965,1.,1.04],[1.015,1.,1.02]
]
export function installLens(w){
 const r=w.r,render=r.render.bind(r),size=new T.Vector2()
 let rt,stage,eye,screen,failed=false
 const u={shower:{value:new T.Vector2()},frame:{value:null},depth49:{value:null},pixel:{value:new T.Vector2()},clip49:{value:new T.Vector2()},aperture:{value:0},balance:{value:new T.Vector3()},glow:{value:1}}
 function release(){
  rt?.dispose();screen?.geometry.dispose();screen?.material.dispose()
  rt=screen=stage=eye=null;u.depth49.value=u.frame.value=null
 }
 function prepare(width,height){
  rt=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType)})
  stage=new T.Scene();eye=new T.Camera()
  const tri=new T.BufferGeometry()
  tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  screen=new T.Mesh(tri,new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,depthWrite:false,depthTest:false}))
  screen.frustumCulled=false;stage.add(screen)
  u.frame.value=rt.texture;u.depth49.value=rt.depthTexture
 }
 w.clearLens=release
 r.render=(scene,camera)=>{
  if(!scene.isScene||!camera.isPerspectiveCamera||r.getRenderTarget()||failed||globalThis.baking45)return render(scene,camera)
  if(compact()||(!w.opt?.quality&&w.level<.97)){
   if(rt)release()
   return render(scene,camera)
  }
  r.getDrawingBufferSize(size)
  const width=size.x,height=size.y
  if(!rt||rt.width!==width||rt.height!==height){
   release()
   prepare(width,height)
   r.setRenderTarget(rt)
   const gl=r.getContext()
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
    r.setRenderTarget(null);release();failed=true
    return render(scene,camera)
   }
  }else r.setRenderTarget(rt)
  try{render(scene,camera)}finally{r.setRenderTarget(null)}
  u.pixel.value.set(1/width,1/height)
  u.clip49.value.set(camera.near,1-camera.near/camera.far)
  u.aperture.value=2/(height*camera.projectionMatrix.elements[5])
  u.glow.value=camera.near<.02?.28:.9
  u.shower.value.set(w.shotTime||0,w.m===1&&scene===w.scene&&w.rain?.visible&&!w.opt?.reduce?Math.min(1,w.rain.material.opacity*5):0)
  u.balance.value.fromArray(temperatures[w.m]||temperatures[11])
  const reset=r.info.autoReset
  r.info.autoReset=false
  try{render(stage,eye)}finally{r.info.autoReset=reset}
 }
}
