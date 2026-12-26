import {ensemble} from './actors43.js?v=44'
import {road} from './road37.js?v=44'
import {sea} from './skiff36.js?v=44'
import {dock} from './dock37.js?v=44'
import {mill} from './mill37.js?v=44'
import {varda} from './varda37.js?v=44'
import {walking} from './ground37.js?v=44'
import {lens} from './cinema.js?v=44'
import {pursuit} from './pursuit.js?v=44'
import {project} from './picking.js?v=36'
import {Software} from './software.js?v=36'
import {railView} from './interiors.js?v=36'
import * as T from './three.js'
import {block} from './blocks.js?v=44'
import {prop,release} from './graphics.js?v=44'
import {at,point,stage,speeds,height,clamp,ease,rand} from './routes.js?v=36'
const V=T.Vector3
const fog=[0x5c8696,0x79929b,0x9dced5,0x694737,0xf0cab0,0xb0deee,0x22363b,0xb0b9bc,0xccc5af,0xe7a67c,0xa69c93,0x596f80]
const distances=[48,240,140,34,32,235,90,180,49,185,34,80]
const actors=['worker','van','tug','commuter','guard','boat','forklift','bus','worker','airplane','commuter','worker']
export class World{
 constructor(canvas){
  const options={antialias:true,alpha:false,powerPreference:'high-performance'}
  const context=canvas.getContext('webgl2',options)
  this.r=context?new T.WebGLRenderer({canvas,context,...options}):new Software(canvas)
  this.r.autoClear=true;this.c=new T.PerspectiveCamera()
  this.pool={};this.level=1.25;this.frames=[]
 }
 load(s,opt){
  if(this.scene)release(this.scene)
  if(this.launch){release(this.launch.scene);this.launch=null}
  this.road=null;this.ground=null
  for(const key of ['tour']){
    if(this[key])release(this[key].scene)
    this[key]=null
  }
  this.cut=null;this.pursuit=null;this.closing=0;this.pool={};this.opt=opt;this.kick=0
  const m=this.m=s.m,scene=this.scene=new T.Scene()
  this.flying=[2,6,9].includes(m);this.fast=speeds[m]>8;this.r.walk=m===0
  scene.background=new T.Color(fog[m])
  scene.fog=new T.FogExp2(m===10?0x304454:m===8?0xa3bac4:fog[m],(m===10?1.54:m===8?1.43:1.89)/distances[m])
  scene.add(new T.HemisphereLight(0xfff8ef,0x8c9bab,m===0||m===11?1.26:1.94))
  const key=new T.DirectionalLight(0xffedd2,1.95);key.position.set(-5,9,4);scene.add(key)
  this.fill=new T.PointLight(0xffcf84,6,8);scene.add(this.fill)
  this.actor=prop(actors[m]);if(!this.flying)scene.add(this.actor);this.actor.visible=m===0
  this.walker=[0,3,4,8,10,11].includes(m)
  if(this.walker){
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
   for(let i=0;i<560;i++){
    let x=rand(i,5)*12-6,y=rand(i,7)*14-7,z=-rand(i,32)*12
    p.push(x,y,z,x+.016,y+.18,z-.018)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   this.rain=new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,opacity:.28,color:0xceeaff,depthWrite:false}))
   this.rain.userData.local=true;scene.add(this.rain)
  }else this.rain=null
  this.resize()
 }
 leaveStreet(){
  // The in-car radio and ticket desk each own a separate scene. Release
  // the streamed district before allocating a second set of buffers.
  if(this.m!==0&&this.m!==1)return
  for(const chunk of Object.values(this.pool))release(chunk)
  this.pool={}
  this.r.renderLists?.dispose()
 }
 resize(){
  const c=this.c,w=innerWidth,h=innerHeight,quality=this.opt.quality
  this.r.setPixelRatio(Math.min(devicePixelRatio,quality===2?2:quality===1?.72:this.level))
  this.r.setSize(w,h,false);c.aspect=w/h;c.zoom=1;c.fov=c.aspect<.82?77:58;c.near=.055;c.far=distances[this.m]*1.65;c.updateProjectionMatrix()
 }
 draw(s,id=null,dt=.016){
  const {scene,c,m,r,opt}=this,t=s.t,low=opt.quality===1||(!opt.quality&&this.level<.95),reduce=opt.reduce
  if(!opt.quality){
   this.frames.push(dt)
   if(this.frames.length>=90){
    const avg=this.frames.reduce((a,b)=>a+b,0)/this.frames.length
    const next=clamp(this.level+(avg>.038?-.25:avg<.021?.125:0),.72,this.fast?1.25:1.75)
    this.frames=[];if(next!==this.level){this.level=next;this.resize()}
   }
  }
  this.cut=null
  if(this.flying||m===5){
   const raw=({2:dock,5:sea,6:mill,9:varda})[m](this,s,id)
   return project(raw,this.cut.c)
  }
  const interior=[3,4,8,10,11].includes(m)
  const forward=m===0?11:interior?Math.min(9,t):t
  const i=Math.floor(forward/6),end=i+Math.ceil(distances[m]/speeds[m]/6*(low?.86:1.1))
  for(let k in this.pool)if(+k<i-1||+k>end){release(this.pool[k]);delete this.pool[k]}
  for(let k=i-1;k<=end;k++)if(!this.pool[k])scene.add(this.pool[k]=block(m,k,s.seed))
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
  this.fill.position.copy(c.position);this.fill.position.y+=1
  if(this.rain){if(m===11)this.rain.material.opacity=.26*(1-ease((t-9.16)/3.2));this.rain.visible=!reduce;this.rain.position.copy(c.position);this.rain.position.y+=5-(t*9%6)}
  if(this.walker)for(const chunk of Object.values(this.pool))ensemble(chunk,c,t,m)
  r.render(scene,c)
  return project(pts,c)
 }
}
