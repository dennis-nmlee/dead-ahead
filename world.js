import {installLens} from './lens49.js?v=49'
import {skyline} from './horizon45.js?v=48'
import {startStream,secondShot} from './stream45.js?v=48'
import {compact,enhanced,selectQuality,Scaler} from './quality45.js?v=48'
import {ensemble} from './actors43.js?v=49'
import {road} from './road37.js?v=49'
import {sea} from './skiff36.js?v=49'
import {dock} from './dock37.js?v=49'
import {mill} from './mill37.js?v=49'
import {varda} from './varda37.js?v=49'
import {walking} from './ground37.js?v=49'
import {lens} from './cinema.js?v=49'
import {pursuit} from './pursuit.js?v=49'
import {project} from './picking.js?v=36'
import {Software} from './software.js?v=36'
import {railView} from './interiors.js?v=49'
import * as T from './three.js'
import {block} from './blocks.js?v=49'
import {prop,release,clearKit} from './graphics.js?v=49'
import {at,point,stage,speeds,height,clamp,ease,rand} from './routes.js?v=36'
const V=T.Vector3
const fog=[0x5c8696,0x79929b,0x9dced5,0x694737,0xf0cab0,0xb0deee,0x22363b,0xb0b9bc,0xccc5af,0xe7a67c,0xa69c93,0x596f80]
const distances=[48,240,140,34,32,235,90,180,49,185,34,80]
const actors=['worker','van','tug','commuter','guard','boat','forklift','bus','worker','airplane','commuter','worker']
export class World{
 constructor(canvas,opt={}){
  selectQuality(opt)
  const options={antialias:!compact(),alpha:false,powerPreference:compact()?'default':'high-performance'}
  const context=canvas.getContext('webgl2',options)
  this.r=context?new T.WebGLRenderer({canvas,context,...options}):new Software(canvas)
  if(context){installCulling(this.r);installLens(this)}
  this.r.autoClear=true;this.c=new T.PerspectiveCamera()
  this.pool={};this.scaler=new Scaler();this.level=this.scaler.ratio
 }
 load(s,opt){
  if(this.scene)this.empty()
  selectQuality(opt);this.scaler??=new Scaler();this.scaler.reset();this.level=this.scaler.ratio
  startStream(this.r,s.m);secondShot(s)
  this.cut=null;this.pursuit=null;this.closing=0;this.pool={};this.opt=opt;this.kick=0
  const m=this.m=s.m,scene=this.scene=new T.Scene()
  this.flying=[2,6,9].includes(m);this.fast=speeds[m]>8;this.r.walk=m===0
  scene.background=new T.Color(fog[m])
  scene.fog=new T.FogExp2(m===10?0x304454:m===8?0xa3bac4:fog[m],(m===10?1.54:m===8?1.43:1.89)/distances[m])
  const office=m===10,port=m===11,early=m===8
  scene.add(new T.HemisphereLight(office?0xd5ebff:port?0xcddef6:early?0xffe9cc:0xfff8ef,
   office?0x605873:port?0x9a7660:early?0x63758b:0x8c9bab,office?1.49:port?1.25:early?1.45:m===0?1.26:1.94))
  const key=new T.DirectionalLight(office?0xc8edff:port?0xffcf91:early?0xffdeb1:0xffedd2,early?2.43:office?1.74:1.95);key.position.set(-5,9,early?-2:4);scene.add(key)
  // One small shadow frustum covers the interaction, never the whole city.
  // Update static worktops just once. Animate hand/character shadows at 20Hz.
  this.key=key;this.shadowTime=-100
  const contact=this.r.shadowMap
  if(contact){
   contact.enabled=enhanced()&&this.r.isWebGLRenderer&&[3,4,8,10,11].includes(m)
   if(contact.enabled){
    contact.type=T.PCFShadowMap;key.castShadow=true
    const extent=m===8?5.1:m===11?3.3:2.7
    const size=m===8?1024:768
    key.shadow.mapSize.set(size,size)
    key.shadow.bias=-.00024;key.shadow.normalBias=.0045
    const lens=key.shadow.camera
    Object.assign(lens,{left:-extent,right:extent,top:extent,bottom:-extent,near:.6,far:25})
    lens.updateProjectionMatrix()
    key.shadow.autoUpdate=false;key.shadow.needsUpdate=true
    scene.add(key.target)
   }
  }
  this.fill=new T.PointLight(office?0xffcd98:port?0xffb168:0xffcf84,office?4.5:port?4:6,8);scene.add(this.fill)
  this.actor=m===0?prop(actors[m]):new T.Group();if(m===0)scene.add(this.actor);this.actor.visible=m===0
  this.walker=[0,3,4,8,10,11].includes(m)
  if(m===0){
   const mesh=this.actor
   mesh.geometry=mesh.geometry.clone();mesh.userData.local=true
   this.baseLeg=mesh.geometry.attributes.position.array.slice()
  }
  this.foot=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.01,.02,.035,.65*(1.-smoothstep(.1,.5,distance(v,vec2(.5)))));}'
  }))
  this.foot.rotation.x=-Math.PI/2;this.foot.userData.local=true
  this.foot.scale.set(this.walker?1.65:4,this.walker?1.1:m===7?13:6,1)
  if(m===0)scene.add(this.foot)
  if([0,1,7,11].includes(m)){
   const g=new T.BufferGeometry(),p=[]
   for(let i=0;i<(compact()?240:560);i++){
    let x=rand(i,5)*12-6,y=rand(i,7)*14-7,z=-rand(i,32)*12
    p.push(x,y,z,x+.016,y+.18,z-.018)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   this.rain=new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,opacity:.28,color:0xceeaff,depthWrite:false}))
   this.rain.userData.local=true;scene.add(this.rain)
  }else this.rain=null
  this.resize()
 }
 pace(dt){
  if(!this.opt.quality&&this.scaler.step(dt,this.fast)){
   this.level=this.scaler.ratio
   this.resize()
  }
 }
 // Local and untagged parts include billboards, mirror targets, transient
 // lamps and particles. Releasing only Block meshes leaves those resident.
 retire(root){
  if(!root)return
  const unique=new Set()
  root.traverse(o=>{
   if(o.geometry&&!o.userData.local)unique.add(o.geometry)
   if(o.material)for(const mat of [].concat(o.material)){
    unique.add(mat)
    if(mat.map)unique.add(mat.map)
   }
  })
  release(root)
  for(const part of unique)part.dispose()
  root.clear()
 }
 shadeContact(t){
  const key=this.key
  if(!key?.castShadow||!this.ground)return
  if(this.shadowTime<0){
   const focus=this.ground.r
   const center=key.target.position.copy(focus.position)
   center.y+=.92
   if(this.m===8)center.z+=2
   key.position.add(center)
   focus.traverse(o=>{
    if(!o.isMesh||o.material.transparent||o.material.isMeshBasicMaterial)return
    o.castShadow=true;o.receiveShadow=true
   })
   // Follow moving occupants, while the receiver geometry remains static.
   for(const chunk of Object.values(this.pool))chunk.traverse(o=>{
    if(o.isMesh&&o.material.isMeshPhongMaterial)o.receiveShadow=true
   })
  }
  if(this.m!==10&&Math.abs(t-this.shadowTime)>.049||this.shadowTime<0){
   key.shadow.needsUpdate=true;this.shadowTime=t
  }
 }
 dropRoute(){
  this.key?.shadow?.dispose();this.key=null
  if(this.r.shadowMap)this.r.shadowMap.enabled=false
  for(const root of new Set([this.scene,this.launch?.scene,this.tour?.scene]))this.retire(root)
  this.launch=this.tour=this.road=this.ground=this.cut=this.pursuit=this.actor=this.foot=this.fill=this.rain=this.baseLeg=null
  this.pool={}
  this.r.renderLists?.dispose()
 }
 empty(){
  this.clearLens?.()
  this.dropRoute()
  clearKit()
  this.scene=null;this.m=-1;this.warmed=false
 }
 leaveStreet(){
  this.dropRoute()
 }
 resize(){
  const c=this.c,w=innerWidth,h=innerHeight,quality=this.opt.quality
  const pixels=compact()?490000:quality===2?2600000:1700000
  const ratio=Math.min(devicePixelRatio,Math.sqrt(pixels/Math.max(1,w*h)),quality===2?2:quality===1?.82:this.level)
  // setPixelRatio internally calls setSize. Resize the drawing buffer
  // once, and leave it intact across a resume or an unchanged pixel cap.
  if(this.bufferW!==w||this.bufferH!==h||this.bufferRatio!==ratio){
   if(this.r.setDrawingBufferSize)this.r.setDrawingBufferSize(w,h,ratio)
   else{this.r.setPixelRatio(ratio);this.r.setSize(w,h,false)}
   this.bufferW=w;this.bufferH=h;this.bufferRatio=ratio
  }
  c.aspect=w/h;c.zoom=1;c.fov=c.aspect<.82?77:58;c.near=.055;c.far=distances[this.m]*1.65;c.updateProjectionMatrix()
 }
 draw(s,id=null,dt=.016){
  this.shotTime=s.t
  const {scene,c,m,r,opt}=this,t=s.t,low=compact()||opt.quality===1||(!opt.quality&&this.level<.95),reduce=opt.reduce
  secondShot(s)
  this.cut=null
  if(this.flying||m===5){
   const raw=({2:dock,5:sea,6:mill,9:varda})[m](this,s,id)
   return project(raw,this.cut.c)
  }
  const interior=[3,4,8,10,11].includes(m)
  const forward=m===0?11:interior?Math.min(9,t):t
  const i=Math.floor(forward/6),end=i+Math.ceil(distances[m]/speeds[m]/6*(low?.86:1.1))
  const limited=m===8||m===10||m===11
  const first=limited?(t>10?1:0):i-1
  const last=limited?Math.min(end,m===11?low?3:4:low?2:3):end
  for(let k in this.pool)if(+k<first||+k>last){release(this.pool[k]);delete this.pool[k]}
  for(let k=first;k<=last;k++)if(!this.pool[k])scene.add(this.pool[k]=block(m,k,s.seed))
  const rig=lens(s,reduce)
  let pts=[]
  if(interior)pts=walking(this,s,id,rig)
  if(m===4)for(const chunk of Object.values(this.pool))railView(chunk,t,reduce)
  this.kick*=Math.exp(-dt*8)
  c.fov=(c.aspect<.82?rig.fov:rig.wideFov)+(reduce?0:this.kick*.46)
  c.zoom=1
  if(!m){
   const focus=ease((t-2.6)/2.2)*(1-ease((t-17.62)/2.65))
   const badge=ease((t-8.45)/3.9)*(1-ease((t-16.83)/1.3))
   c.zoom=1+focus*(c.aspect<.82?.31+.54*badge:.52+badge*.48)
  }
  c.position.set(...rig.pos);c.lookAt(...rig.look);c.rotateZ(rig.roll)
  if(m===0){
   const capture=id===1||id===5?[{serial:id===1?0:1,side:1}]:[]
   const pair=id===7?[{sceneId:7,side:0},{sceneId:7,side:1}]:[]
   pts=pursuit(this,s,capture,pair)
  }
  if(m===1||m===7)pts=road(this,s,id)
  c.updateProjectionMatrix();c.updateMatrixWorld()
  skyline(this,m,c)
  this.fill.position.copy(c.position);this.fill.position.y+=1
  if(this.rain){if(m===11)this.rain.material.opacity=.26*(1-ease((t-9.16)/3.2));this.rain.visible=!reduce;this.rain.position.copy(c.position);this.rain.position.y+=5-(t*9%6)}
  if(this.walker)for(const chunk of Object.values(this.pool))ensemble(chunk,c,t,m)
  if(interior)this.shadeContact(t)
  r.render(scene,c)
  return project(pts,c)
 }
}

// Three culls an InstancedMesh as one sphere. A single visible seat,
// vehicle or rock can pull in a whole street. On compact WebGL, submit
// just the instances in this camera's view. Keep original CPU transforms
// and ordering intact for ray tests, animation and the next camera.
export function installCulling(renderer){
 const render=renderer.render.bind(renderer)
 const cache=new WeakMap(),changed=[]
 const frustum=new T.Frustum(),clip=new T.Matrix4(),pose=new T.Matrix4(),sphere=new T.Sphere()
 function filter(o){
  if(!o.isInstancedMesh||o.count<2||!o.frustumCulled||o.morphTexture||
     o.material.isShaderMaterial||o.material.transparent||o.instanceMatrix.usage!==T.StaticDrawUsage)return
  const g=o.geometry
  if((g.index?.count??g.attributes.position.count)*o.count<1200||!frustum.intersectsObject(o))return
  const matrix=o.instanceMatrix,color=o.instanceColor
  let row=cache.get(o)
  if(!row||row.matrix!==matrix||row.color!==color){
   row={matrix,color,poses:new Float32Array(matrix.array.length),tints:color&&new Float32Array(color.array.length)}
   cache.set(o,row)
  }
  if(!g.boundingSphere)g.computeBoundingSphere()
  let count=0
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,pose)
   sphere.copy(g.boundingSphere).applyMatrix4(pose).applyMatrix4(o.matrixWorld)
   if(!frustum.intersectsSphere(sphere))continue
   pose.toArray(row.poses,count*16)
   if(color)for(let k=0;k<3;k++)row.tints[3*count+k]=color.array[3*i+k]
   count++
  }
  if(count===o.count)return
  row.object=o;row.count=o.count;row.orig=matrix.array;row.rgb=color?.array
  changed.push(row)
  o.count=count
  matrix.array=row.poses;matrix.needsUpdate=true
  if(color){color.array=row.tints;color.needsUpdate=true}
 }
 // Three calls this hook after updating the camera and scene transforms,
 // before uploading any attributes. Restore even if a draw fails.
 renderer.render=(scene,camera)=>{
  if(!compact()||!scene.isScene||renderer.shadowMap.enabled)return render(scene,camera)
  const before=scene.onBeforeRender
  scene.onBeforeRender=function(...args){
   before.apply(this,args)
   frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   scene.traverseVisible(filter)
  }
  try{return render(scene,camera)}
  finally{
   scene.onBeforeRender=before
   for(const row of changed){
    const {object,matrix,color}=row
    object.count=row.count
    matrix.array=row.orig;matrix.needsUpdate=true
    if(color){color.array=row.rgb;color.needsUpdate=true}
   }
   changed.length=0
  }
 }
}
