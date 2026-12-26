import {watch,onboard} from './rescue35.js?v=35'
import {lens} from './cinema.js?v=35'
import {pursuit} from './pursuit.js?v=35'
import {flight} from './flight35.js?v=35'
import {observe} from './observe35.js?v=35'
import {project} from './picking.js?v=35'
import {setPiece,sway} from './chase.js?v=35'
import {Software} from './software.js?v=35'
import {railView} from './interiors.js?v=35'
import * as T from './three.js'
import {block} from './blocks.js?v=35'
import {prop,proto,release} from './graphics.js?v=35'
import {at,point,stage,speeds,height,clamp,ease,rand} from './routes.js?v=35'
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
  this.pursuit=null;this.closing=0;this.reaction=null;this.pool={};this.targets=[];this.opt=opt;this.kick=0
  const m=this.m=s.m,scene=this.scene=new T.Scene()
  this.flying=[2,6,9].includes(m);this.fast=speeds[m]>8;this.r.walk=m===0
  scene.background=new T.Color(fog[m])
  scene.fog=new T.FogExp2(fog[m],1.89/distances[m])
  scene.add(new T.HemisphereLight(0xfff8ef,0x8c9bab,m===0||m===11?1.26:1.94))
  const key=new T.DirectionalLight(0xffedd2,1.95);key.position.set(-5,9,4);scene.add(key)
  this.fill=new T.PointLight(0xffcf84,6,8);scene.add(this.fill)
  this.actor=prop(actors[m]);if(!this.flying)scene.add(this.actor)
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
  if(![2,5,6,9].includes(m))scene.add(this.foot)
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
 resize(){
  const c=this.c,w=innerWidth,h=innerHeight,quality=this.opt.quality
  this.r.setPixelRatio(Math.min(devicePixelRatio,quality===2?2:quality===1?.72:this.level))
  this.r.setSize(w,h,false);c.aspect=w/h;c.fov=c.aspect<.82?77:58;c.near=.055;c.far=distances[this.m]*1.65;c.updateProjectionMatrix()
 }
 react(e,p,fx){
  if(p.stunt||p.box)return
  const obj=this.targets[p.pick]||this.targets.find(o=>o.name===p.name&&o.visible)
  if(!obj)return
  const fly=obj.clone()
  this.reaction?.fly.removeFromParent()
  this.scene.add(fly)
  this.reaction={fly,age:0,base:fly.scale.x,local:this.c.worldToLocal(fly.position.clone()),way:p.side||Math.sign(p.x-innerWidth/2)||1,drop:fx==='miss',heavy:p.ground}
 }
 draw(s,items=[],dt=.016,swarm=[]){
  const {scene,c,m,r,opt}=this,t=s.t,low=opt.quality===1||(!opt.quality&&this.level<.95),reduce=opt.reduce
  if(!opt.quality){
   this.frames.push(dt)
   if(this.frames.length>=90){
    const avg=this.frames.reduce((a,b)=>a+b,0)/this.frames.length
    const next=clamp(this.level+(avg>.038?-.25:avg<.021?.125:0),.72,this.fast?1.25:1.75)
    this.frames=[];if(next!==this.level){this.level=next;this.resize()}
   }
  }
  const i=Math.floor(t/6),end=i+Math.ceil(distances[m]/speeds[m]/6*(low?.86:1.1))
  for(let k in this.pool)if(+k<i-1||+k>end){release(this.pool[k]);delete this.pool[k]}
  for(let k=i-1;k<=end;k++)if(!this.pool[k])scene.add(this.pool[k]=block(m,k,s.seed))
  if(this.flying)for(const k in this.pool){
   const start=+k*6
   this.pool[k].visible=t<start+6.35&&(start-t)*speeds[m]<distances[m]*1.14
  }
  if(onboard(s))return watch(this,s,items)
  const air=this.flying,boat=m===5,h=height[m],bob=reduce?0:boat?.14*Math.sin(t*2):this.fast?.011*Math.sin(12*t):.03*Math.sin(t*10)
  const rig=lens(s,reduce)
  this.kick*=Math.exp(-dt*7)
  c.fov=(c.aspect<.82?rig.fov:rig.wideFov)+(reduce?0:this.kick*2)
  c.updateProjectionMatrix()
  c.position.set(...rig.pos);c.lookAt(...rig.look);c.rotateZ(rig.roll)
  if(!reduce)c.rotateX(this.kick*.027)
  if(!reduce&&s.bank&&t-s.bank.t<1.16)c.rotateZ(s.bank.side*.112*Math.sin(Math.PI*(t-s.bank.t)/1.16)**2)
  c.updateMatrixWorld()
  this.fill.position.copy(c.position);this.fill.position.y+=1
  if(this.rain){this.rain.visible=!reduce;this.rain.position.copy(c.position);this.rain.position.y+=5-(t*9%6)}
  if(!air){
  if(m===1){
   const goal=s.combat.best>=6?1:0
   this.closing=(this.closing||0)+(goal-(this.closing||0))*(1-Math.exp(-dt*2))
  }
  const lead=m===1?1.52-.62*this.closing:this.fast?2.4:5.3,tt=t+lead+Math.sin(t*.35)*(m===1?.16:this.fast?.62:1.6)
  const follow=d=>point(m,d,(s.routes[0]||0)*ease((t-(s.turnTime??0))/1.6))
  const a=new V(...follow(tt));a.x+=this.fast?1.6:m===4||m===6?.74:1.02;a.y+=m===9?h-16:m===2?-at(s,tt)[1]:Math.abs(bob)*1.5
  this.actor.position.copy(a);const aim=new V(...follow(tt+.25));aim.x+=a.x-follow(tt)[0];this.actor.lookAt(aim.setY(a.y));this.actor.rotateZ(bob*.68)
  this.foot.position.copy(a);this.foot.position.y=at(s,tt)[1]+.045
  if(this.walker){
   const pos=this.actor.geometry.attributes.position,A=pos.array,B=this.baseLeg
   const phase=tt*speeds[m]*4.25,step=m===4?.04:m===8||m===11?.11:.19
   for(let i=0;i<A.length;i+=3){
    const y=B[i+1],x=B[i],k=Math.sign(x),r=clamp((.87-y)/.78)
    if(y<.87){
     A[i+2]=B[i+2]+r*k*(.32*Math.sin(phase)-step)
     A[i+1]=y+r*Math.max(0,k*Math.cos(phase))*.13
    }
   }
   pos.needsUpdate=true
  }
  }
  const subjects=m===0?pursuit(this,s,swarm,items):this.fast?flight(this,s,swarm,dt):observe(this,s,swarm,dt)
  if(!m){
    r.render(scene,c)
    return project(subjects,c)
  }
  const jets=project(subjects,c)
  const list=setPiece(this,s,items,dt)||[]
  if(list.length)items=[]
  for(let i=0;i<Math.max(items.length,this.targets.length);i++){
    let item=items[i],o=this.targets[i]
    if(!item){if(o)o.visible=false;continue}
    if(!o||o.name!==item.name){
     if(o)o.removeFromParent()
     this.targets[i]=o=prop(item.name);o.name=item.name;scene.add(o)
    }
    const {mid,size}=proto(o.name),u=item.u
    const depth=(item.depth||(air?1.15:2.1))*(1.6-.84*u),fh=Math.tan(c.fov*Math.PI/360)*depth
    const span=fh*Math.min(c.aspect,1)
    const target=new V(item.x*span,item.y*fh,-depth).applyMatrix4(c.matrixWorld)
    o.scale.setScalar(span*(item.small?.31:.36+.13*u)/size)
    o.quaternion.copy(c.quaternion);o.rotateX(.18);o.rotateY(.28*Math.sin(t*2+i))
    if(item.slip){o.rotateZ((reduce?.85:ease(u*4))*1.04);o.rotateX(-.26)}
    o.position.copy(target).sub(mid.clone().multiplyScalar(o.scale.x).applyQuaternion(o.quaternion));o.visible=true
    // Large roadside objects stay on the surface. Their rings follow their projected centres.
    const ground=(!air&&!boat&&!item.symbol&&['cone','gate','worker','guard','bag','luggage','barrier','van','cart','trolley','bus','courier'].includes(o.name))
    if(ground){
      const length=clamp(3.4*size,5,14),distance=length*(1.38-.78*u),ahead=t+distance/speeds[m]
      const floor=new V(...at(s,ahead))
      const slide=clamp(item.x*distance*.37,-1.7,1.7)
      const sc=clamp(distance*.28/size,.4,1.3)
      floor.x+=slide
      o.position.copy(floor);o.scale.setScalar(sc);o.rotation.set(0,o.name==='bus'||o.name==='van'?Math.PI:0,0)
      target.copy(mid).applyQuaternion(o.quaternion).multiplyScalar(sc).add(floor)
      const q=target.clone().project(c)
      if(Math.abs(q.x)>.62||q.y<-.37||q.y>.38){
       const correct=new V(clamp(q.x,-.60,.60),clamp(q.y,-.34,.34),q.z).unproject(c).sub(target)
       o.position.add(correct);target.add(correct)
      }
    }
    target.project(c);list.push({...item,pick:i,ground,x:(target.x+1)*innerWidth/2,y:(1-target.y)*innerHeight/2})
  }
  if(m===4) for(const chunk of Object.values(this.pool))railView(chunk,t,reduce)
  if(this.reaction){
   const a=this.reaction,u=clamp((a.age+=dt)/.34),fly=a.fly
   fly.position.copy(a.local)
   fly.position.y+=(a.drop?-1:1)*Math.sin(u*Math.PI)*.2
   fly.position.x+=a.way*u*u*(a.heavy?2:.56)
   fly.position.z+=u*(a.heavy?1:1.9)
   fly.position.applyMatrix4(c.matrixWorld);fly.rotateZ(dt*a.way*(a.heavy?.6:3))
   fly.scale.setScalar(a.base*(1-u*u))
   if(u===1||reduce){fly.removeFromParent();this.reaction=null}
  }
  r.render(scene,c);return swarm.length?jets:list
 }
}
