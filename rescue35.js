// Ostra harbour. The rescue launch shares its forward camera with Safiya.
// Its own coordinate frame is in metres. The FPV feed resumes after the throw.
import * as T from './three.js'
import {basin} from './fpv.js?v=36'
import {Block,prop,release} from './graphics.js?v=36'
import {ease,clamp} from './routes.js?v=36'
import {project} from './picking.js?v=36'
const V=T.Vector3,pi=Math.PI
export const onboard=s=>s.m===2&&s.t>=18.1&&s.t<25.45
function port(w){
 if(w.launch)release(w.launch.scene)
 const scene=new T.Scene(),c=new T.PerspectiveCamera(57,w.c.aspect,.07,205)
 scene.background=new T.Color(0xafdbdf);scene.fog=new T.FogExp2(0xafdbdf,.017)
 const sun=new T.DirectionalLight(0xffe3bc,2.4);sun.position.set(-6,8,3)
 scene.add(sun,new T.HemisphereLight(0xf2faff,0x8ba9ae,1.9))
 const b=new Block()
 basin(b,2,-62,195)
 for(const d of [-1,1]){
   b.box(23*d,.8,-44,9,1.9,128,0x9e9684,8)
   for(let i=0;i<14;i++){
     b.add('bollard',19*d,1.78,-i*6)
     b.add('container',21*d,1.76,-i*8,Math.PI/2)
     if(i%4===2)b.add('crane',25*d,1.71,-i*8,-d*.93,.97)
   }
 }
 b.add('ferry',4,0,-61)
 b.add('yacht',-10,0,-29,.75)
 scene.add(b.finish())
 const raft=new T.Group(),float=prop('lifeRaft'),eno=prop('commuter')
 float.scale.setScalar(.63);float.position.y=-.072
 eno.position.set(0,.055,.25)
 raft.add(float,eno)
 const mail=new T.Group(),boat=prop('boat'),cargo=prop('case')
 const paint=cargo.geometry.clone(),color=paint.attributes.color
 for(let i=0;i<color.count;i++)if(color.getX(i)>color.getZ(i)*1.6)color.setXYZ(i,1,.56,.024)
 cargo.geometry=paint;cargo.userData.local=true
 mail.add(boat,cargo)
 boat.rotation.y=Math.PI
 cargo.position.set(0,1.47,3.72);cargo.scale.setScalar(2.1)
 const label=new Block()
 label.box(0,1.37,3.76,1.86,.2,.62,0x213042)
 label.plane('S 04    /    U48',0,1.267,4.111,1.66,0,'#fdd067')
 mail.add(label.finish())
 const ring=new T.Group(),tube=prop('lifeRing')
 tube.position.y=-.384;ring.add(tube)
 const cord=new T.Mesh(new T.CylinderGeometry(.012,.012,1,6),new T.MeshBasicMaterial({color:0xffdf93}))
 cord.userData.local=true;cord.raycast=()=>{}
 const spray=new T.Group()
 for(let i=0;i<13;i++){
   const whitecap=new T.Mesh(new T.SphereGeometry(.067,5,4),new T.MeshBasicMaterial({color:0xe2f7ff}))
   whitecap.userData.local=true
   const a=i*2.4
   whitecap.position.set(Math.cos(a)*.52,.18+Math.sin(i)*.17,Math.sin(a)*.47)
   whitecap.scale.y=1.32+i%3
   spray.add(whitecap)
 }
 scene.add(spray)
 const rescue=prop('boat'),flag=prop('beacon')
 rescue.scale.setScalar(.85);flag.position.set(.48,.58,.69);raft.add(flag)
 scene.add(raft,mail,ring,cord,rescue)
 return w.launch={scene,c,raft,eno,flag,mail,cargo,ring,cord,rescue,spray}
}
export function watch(w,s,items){
 const r=w.launch||port(w)
 const {scene,c,raft,eno,flag,mail,cargo,ring,cord,rescue,spray}=r,t=s.t-18.1,k=w.opt.reduce?0:1
 const marked=s.record[2]===0||s.combat.hits>=6,throwing=t>=4.2,cast=s.ringAt!=null
 const above=ease((t-3.72)/1.43)
 const win=cast?ease((s.t-s.ringAt-.27)/.73):0
 const backup=!cast?ease((t-5.78)/1.5):0
 const lean=.095*k*Math.sin(2.2*t)
 c.aspect=w.c.aspect;c.fov=(c.aspect<.82?72:49)-6*above;c.updateProjectionMatrix()
 c.position.set(.33*k*Math.sin(t*.6),3.78+.14*k*Math.cos(t*2.7),9.5-t*.38)
 c.lookAt(1.01*(1-above),.69+lean,-1.18+above*2.25)
 c.rotateZ(lean*.43);c.updateMatrixWorld()
 const drift=(marked?.18:.65)*Math.sin(t*2.69)
 raft.position.set(2.36-1.8*above+drift*.64-.86*backup,.04+lean,.58*Math.cos(t*.7)+.62*win)
 raft.rotation.set(lean*.54,-.32+.17*Math.cos(t),lean)
 // Eno has one arm over the tube. The throw hauls him onto the raft.
 const safe=Math.max(win,backup*.72)
 eno.position.set(.19,-1.00+.83*safe+lean*.5,1.87-1.3*safe)
 eno.rotation.set(.11-.41*safe,.04+.21*Math.cos(t*2.24),-.052+lean*.5)
 flag.visible=marked
 mail.position.set(-.63-.159*t,-.04-lean,-6-t*.45-6*above)
 mail.rotation.set(lean*.33,.22,lean*.47)
 // The rescue feed catches the slip. The raft remains beside him.
 const fall=clamp(t/.68),splash=clamp((t-.56)/.45)
 if(k&&fall<1){
  const deck=mail.localToWorld(new V(.95,1.29,3.64))
  const water=raft.localToWorld(eno.position.clone())
  deck.lerp(water,fall)
  deck.y+=1.13*4*fall*(1-fall)
  eno.position.copy(raft.worldToLocal(deck))
  eno.rotation.z-=.65*Math.sin(pi*fall)
 }
 spray.visible=k>0&&splash>0&&splash<1
 if(spray.visible){
   spray.position.copy(raft.localToWorld(new V(.18,0,1.91)))
   spray.scale.set(.54+splash,Math.sin(splash*pi)*1.45,.54+splash)
 }
 rescue.position.set(7.51-4.47*backup,-.11+lean,1.42*t-12.86)
 rescue.rotation.y=.16-.24*backup
 rescue.visible=!cast
 ring.visible=cord.visible=cast
 if(cast){
   const v=clamp((s.t-s.ringAt)/.48)
   const start=c.position.clone().add(new V(.28,-.74,-.64))
   const end=eno.localToWorld(new V(0,1.23,0))
   ring.position.lerpVectors(start,end,v)
   ring.position.y+=1.4*Math.sin(v*Math.PI)
   ring.rotation.set(-Math.PI*.5*v,0,3*v)
   const delta=ring.position.clone().sub(start)
   cord.position.lerpVectors(start,ring.position,.5);cord.scale.y=delta.length()
   cord.quaternion.setFromUnitVectors(new V(0,1,0),delta.normalize())
 }
 scene.updateMatrixWorld()
 const subjects=items.map(p=>({...p,object:p.side?mail:raft,focus:p.side?cargo.getWorldPosition(new V()):raft.localToWorld(new V(0,.5,1.55)),stunt:true}))
 w.r.render(scene,c)
 return project(subjects,c)
}
