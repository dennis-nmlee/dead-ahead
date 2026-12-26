// Three spaces filmed at human scale. Only the selected actor/gear moves.
// Camera framing uses a minimum vertical and horizontal angle for rotations.
import {conveyor} from './chase.js?v=36'
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=36'
import {ease,clamp} from './routes.js?v=36'
const V=T.Vector3,pi=Math.PI,steel=0x486071,ink=0x13212a,yellow=0xffbf32,cream=0xf3e6d0
function batch(parent,draw){
 const b=new Block()
 draw(b.box.bind(b),b)
 const g=b.finish();parent.add(g);return g
}
function init(w){
 const scene=new T.Scene(),c=new T.PerspectiveCamera(50,1,.04,145)
 scene.background=new T.Color(w.m===9?0xe8ad89:0xc6d8df)
 scene.fog=new T.FogExp2(scene.background,w.m===9?.027:.038)
 const sun=new T.DirectionalLight(0xffe6c1,2.25)
 sun.position.set(-4,6,4)
 scene.add(sun,new T.HemisphereLight(0xfff0dc,0x8f9eab,1.95))
 const add=name=>{const a=prop(name);scene.add(a);return a}
 return w.insert={scene,c,play:({4:rail,6:mill,8:coach,9:apron})[w.m](scene,add)}
}
function rail(scene,add){
 batch(scene,(box,b)=>{
  box(0,-.08,0,3.55,.16,28,0x4e5b66,12)
  box(0,2.61,0,3.55,.1,28,cream,5)
  for(const k of [-1,1]){
   box(k*1.7,.41,0,.14,.82,26,0xa36c44,6)
   box(k*1.7,2.22,0,.17,.77,26,cream,5)
   box(k*1.6,.83,0,.24,.06,26,steel,5)
   box(k*1.22,1.92,0,.76,.064,26,steel,5)
   box(k*.68,2.54,0,.195,.05,25,0xfff6d9,-2)
   for(let i=-5;i<4;i++){
    box(k*1.7,1.34,i*2.4,.19,1.12,.37,cream)
    box(k*1.26,.24,i*2.4,.61,.48,1.28,0x203c47,12)
    box(k*1.46,.64,i*2.4,.23,.87,1.32,0x2a5362,12)
    box(k*1.25,1.77,i*2.4,.84,.29,.044,steel)
   }
  }
  box(0,1.3,-9,3.4,2.6,.2,0x89644e,6)
  b.plane('PM  48',0,1.87,-8.88,1.28)
 })
 const outside=batch(scene,box=>{
  for(let i=-15;i<8;i++)for(const d of [-1,1])box(d*7,0,i*4,1,2+Math.sin(i)*1.6,2.8,steel,1)
 })
 const bag=add('bag'),guard=add('guard'),suitcase=add('suitcase'),file=add('case')
 batch(bag,(box,b)=>{b.plane('PM 48',0,.23,.206,.44,0,'#ffcf66')})
 return ({s,t,items,put,aim,motion})=>{
  const find=t<12.03, stumble=t>=18.23,a=ease((t-18.23)/1.8),b=ease((t-(s.savedAt?.[7]??30))/.68)
  outside.position.z=motion*(t*13%4)
  guard.position.set(stumble?-.42:-.13,0,stumble?-.7+a*.75:-2.06)
  guard.rotation.z=stumble?(.24*a-.06)*(1-b):.02
  guard.rotation.y=.26
  bag.position.set(.41,.01,stumble?.42+a*.64:0)
  bag.rotation.y=stumble?-.29*a:-.08
  suitcase.position.set(-.42,.012,find?.03:.64*ease((t-15.82)/1.3))
  suitcase.rotation.z=find?.03:-.22*ease((t-15.82)/1.1)
  file.position.set(.38,.018,.88*ease((t-17.04)/1.1))
  file.rotation.y=-.19
  file.visible=!find&&!stumble&&t>=17.04
  suitcase.visible=!stumble&&t<17.04
  bag.visible=find||stumble
  if(stumble){
   if(s.record[4]===1)bag.position.z+=.52*b
   else if(s.record[4]===0)guard.position.z+=.39*b
   aim([.14*motion,1.29,3.2-.18*a],[0,.76,.37],34,43,motion*.045*(1-b))
  }else aim([find?0:(t<17.04?-.23:.18),1.28,2.35],[0,.48,.27],42,43,find?0:.055*motion)
  for(const p of items)put(p,({bag,case:file,suitcase,courier:guard})[p.name])
 }
}
function coach(scene,add){
 // The coach door stays open as the three passengers step inside in tap order.
 batch(scene,(box,b)=>{
  box(0,-.09,0,21,.16,16,0x676966,4)
  box(0,.006,1.2,18,.015,.09,yellow)
  for(const d of [-1,1]){
   box(d*2.88,1.54,-1.94,4.57,2.12,1.68,0x256078,5)
   box(d*2.88,1.91,-1.08,4.51,1.17,.066,ink,5)
   box(d*2.88,.99,-1.08,4.57,.135,.07,yellow)
   box(d*.59,1.5,-1.04,.075,2.4,.085,yellow)
   for(let i=1;i<=4;i++)box(d*(i+.21),1.91,-1.01,.08,1.2,.07,steel)
  }
  box(0,2.85,-1.89,10.34,.62,1.8,cream)
  box(0,1.3,-2.78,10,.99,.09,ink)
  for(let i=0;i<4;i++)box(0,.08+i*.16,-1.21-i*.29,1.15,.16,.31,steel,5)
  b.plane('MIREN    ↑',0,2.81,-.98,1.63,0,'#ffe681')
 })
 const people=['worker','commuter','courier'].map(add)
 return ({s,t,items,put,aim,motion})=>{
  const id=t<10?6:10
  people.forEach((p,i)=>{
   const at=s.savedAt?.[id+'-'+i],u=at==null?0:ease((t-at)/(motion?.53:.12))
   const x=(i-1)*(id===6?.91:-.91)
   p.visible=u<1
   p.position.set(x*(1-u),u*.56+Math.abs(Math.sin(10*u))*.06,(i===1?-.29:.38)-2.13*u)
   p.rotation.y=(1-u)*(-x*.21+.05*motion*Math.sin(t*3+i))+pi*u
   p.scale.setScalar(i===2&&id===6?.72:1)
  })
  aim([.27*motion*Math.sin(t),1.42,4.36],[0,1.16,0],40,43)
  for(const p of items)put(p,people[p.side])
 }
}
function mill(scene,add){
 // Switching from flight to the salvage camera shows why the line is stopped.
 const belt=conveyor()
 scene.add(belt.root)
 belt.root.position.y=1.29
 batch(scene,(box,b)=>{
   box(0,-.11,0,13,.2,30,0x3d6774,4)
   box(0,3.1,-4,11,6,.2,0x304450,8)
   box(0,1.44,-2.1,2.6,3.2,.38,0x31424a,5)
   for(const d of [-1,1]){
    box(d*.81,1.55,-1.806,.08,3.11,.208,yellow)
    box(d*1.89,1.18,-.16,.21,3.6,.21,steel,5)
    b.add('drum',d*1.68,.04,-1.69)
    box(d*.66,2.65,-1.6,.66,.081,.13,0xe5e9e6,-2)
   }
   b.plane('OSTRA  /  48',0,1.92,-1.86,1.34,0,'#f3cc60')
 })
 return ({s,t,items,put,aim,motion})=>{
  const second=t>20,start=second?23.74:6.4,u=clamp((t-start)/(second?1.66:1.9))
  const shift=motion*(u-.5)*.37
  belt.rollers.position.x=shift%.1
  for(const side of [0,1]){
   const g=belt.pivots[side],direction=side===Number(second)?1:-1
   const lift=s.pickup?.side===side&&s.pickup.t>=start?ease((t-s.pickup.t)/.64):0
   g.position.set(direction*.45+shift,lift*.98,lift*.11)
   g.rotation.set(0,direction*.18,lift*.045)
  }
  aim([.12*motion*Math.sin(t*1.46),1.76,2.23],[0,1.28,0],46,35)
  for(const item of items)put(item,belt.pivots[item.side])
 }
}
function apron(scene,add){
 batch(scene,(box,b)=>{
  box(0,-.14,0,62,.27,160,0x686970,4)
  for(let i=0;i<15;i++){
   const z=25-i*6
   for(const k of [-1,1]){
    box(k*2.52,.01,z,.08,.026,6,yellow)
    box(k*2.66,.04,z,.12,.09,.5,0xeae1b4,-2)
    box(k*6.1,3,z,.24,6,.36,steel,5)
    box(k*6,5.8,z,2,.18,.72,cream,-2)
    box(k*12,1,z,4,2,3.5,steel,1)
   }
   box(0,.012,z,.11,.01,3,cream)
  }
  b.plane('CARGO    04',0,2.15,-10,5.2)
  box(0,2.1,-10.21,12,4.2,.36,ink,5)
 })
 const lamps=[-1,1].map(k=>{
  const g=batch(scene,(box,b)=>{
   box(0,.45,0,.26,.9,.28,steel,5);box(0,.15,0,.63,.26,.52,ink)
   box(0,1,0,.74,.66,.42,ink);box(0,1,.225,.62,.53,.04,0xff8a21,-2)
   for(let j=-1;j<=1;j++)box(0,.99+.13*j,.25,.47,.028,.02,0xffebae,-2)
  });g.position.set(k*1.29,0,0);return g
 })
 const pad=batch(scene,box=>{
  box(0,.09,0,2.87,.18,2.87,ink,5)
  for(let k of [-1,1]){
   box(.41*k,.191,0,.18,.012,1.42,cream)
   box(1.37*k,.19,0,.07,.02,2.8,steel)
  }
  box(0,.191,0,.83,.012,.16,cream)
 })
 const lit=[0xe9952a,0x4effaf].map(color=>batch(pad,box=>{
   for(let d of [-1,1]){
    box(1.24*d,.226,0,.15,.07,2.6,color,-2)
    box(0,.226,1.24*d,2.6,.07,.15,color,-2)
   }
 }))
 const drone=add('drone')
 return ({s,t,items,put,aim,motion,assist})=>{
  const dock=t>=27.95,idx=t<26.42?0:1,side=(s.routes[0]||1)*(idx?1:-1)
  const z=idx?0:9, u=clamp((t-(idx?26.42:24.96))/1.5)
  lamps.forEach((a,i)=>{a.visible=!dock&&i===(side+1)/2;a.position.z=z})
  drone.visible=dock
  pad.position.z=-5
  const down=ease((t-(s.savedAt?.[9]??30))/.49)
  const green=assist||down>0
  lit[0].visible=!green;lit[1].visible=green
  drone.position.set((1-down)*motion*.29*Math.cos(4*t),.21+(1-down)*1.47,-5+.52*(1-down))
  if(dock)aim([.46,3.67,0],[0,.68,-5],37,36)
  else aim([side*.22,1.78-.51*u,z+6.82-2.65*u],[side*.21,.85,z],49,34,side*motion*.09)
  for(const p of items)put(p,dock?pad:lamps[(p.side+1)/2],dock?new V(0,.19,-4.03):undefined)
 }
}
export function insert(w,s,items){
 const {m,t}=s
 if(!(m===4&&(t>=9.6&&t<12.03||t>=15.82&&t<22.4)||m===6&&(t>=6.4&&t<8.3||t>=23.74&&t<25.4)||m===8&&(t>=5.08&&t<7.73||t>=23.88&&t<26.92)||m===9&&t>=24.96))return
 const r=w.insert||init(w),{scene,c}=r,points=[]
 c.aspect=w.c.aspect
 const aim=(pos,look,h,v,roll=0)=>{
  c.fov=360/pi*Math.atan(Math.max(Math.tan(v*pi/360),Math.tan(h*pi/360)/c.aspect))
  c.updateProjectionMatrix();c.position.set(...pos);c.lookAt(...look);c.rotateZ(roll);c.updateMatrixWorld()
 }
 const put=(p,object,focus)=>points.push({...p,object,focus})
 r.play({t,s,items,aim,put,motion:w.opt.reduce?0:1,assist:w.dockGreen})
 scene.updateMatrixWorld();w.cut=r;w.r.render(scene,c)
 return points
}
