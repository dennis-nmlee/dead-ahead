// The courier follows a collection van at walking pace through the market.
// Metres along the street, independent of aspect ratio, roll and focal length.
import * as T from './three.js'
import {at,ease,clamp} from './routes.js?v=36'
import {Block,prop,sign} from './graphics.js?v=36'
const V=T.Vector3
const body=new T.BoxGeometry()
const shadow=new T.CircleGeometry(.5,24)
const shade=new T.MeshBasicMaterial({color:0x071219,transparent:true,opacity:.56,depthWrite:false})
const paint=new Map()
function part(group,x,y,z,w,h,d,color){
 if(!paint.has(color))paint.set(color,new T.MeshPhongMaterial({color,shininess:39}))
 const m=new T.Mesh(body,paint.get(color))
 m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m
}
const plate=new T.PlaneGeometry(),stock=new Map()
function lettering(text,w,h,color){
 if(stock.has(text))return stock.get(text)
 const c=document.createElement('canvas');c.height=192;c.width=Math.round(c.height*w/h)
 const ctx=c.getContext('2d')
 ctx.fillStyle='#101e23';ctx.fillRect(0,0,c.width,c.height)
 ctx.fillStyle=color;ctx.font='900 144px Arial, sans-serif';ctx.textAlign='center';ctx.fillText(text,c.width/2,151,c.width*.92)
 ctx.strokeStyle=color;ctx.lineWidth=5;ctx.strokeRect(4,4,c.width-8,c.height-8)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map});stock.set(text,mat);return mat
}
function print(group,text,x,y,z,w,h,color){
 const p=new T.Mesh(plate,lettering(text,w,h,color))
 p.position.set(x,y,z);p.scale.set(w,h,1);group.add(p);return p
}
function build(world){
 const pedestrian=prop('umbrella')
 world.scene.add(pedestrian)
 const rack=new T.Group(),van=prop('van'),crate=new T.Group()
 const pool=new T.Mesh(shadow,shade)
 pool.rotation.x=-Math.PI/2;pool.scale.set(2.75,6.4,1);pool.position.set(0,.036,-2.72)
 van.rotation.y=Math.PI;van.position.z=-2.72
 rack.add(van,pool,crate)
 const b=new Block(),iron=0x21303a,trim=0x939fa6,amber=0xe69219
 // Steel hitch, splash guard, two latches and striped reflectors.
 b.box(0,.67,.31,1.8,.11,.78,iron)
 b.box(0,.735,.29,1.8,.028,.77,trim)
 for(const d of [-1,1]){
  b.box(.73*d,.55,.14,.1,.13,.84,iron)
  b.box(.815*d,.9,.32,.058,.42,.68,trim)
  b.box(.846*d,1.07,.31,.038,.044,.66,iron)
  b.box(.84*d,1.05,.69,.09,.31,.046,0xfd4242,-2)
  b.box(.84*d,1.09,.718,.09,.045,.02,0xffcf80,-2)
  b.box(.789*d,1.82,.046,.047,.85,.025,iron)
  for(let j=0;j<4;j++)b.box(d*(.52+j*.102),.666,.71,.059,.094,.012,0xffb338,-2,0,-.45)
 }
 rack.add(b.finish())
 const post=print(rack,'L U M A    /    POST',0,2.11,.052,1.24,.195,'#e9e3c8')
 part(crate,0,1.08,.33,1.35,.61,.55,amber)
 part(crate,0,1.398,.33,1.4,.12,.58,0xffbf34)
 part(crate,0,1.33,.33,1.38,.028,.59,iron)
 part(crate,0,.797,.33,1.39,.094,.59,iron)
 for(const d of [-1,1]){
  part(crate,d*.59,1.108,.33,.094,.734,.61,iron)
  part(crate,d*.59,1.291,.655,.117,.155,.039,trim)
  part(crate,d*.59,1.292,.68,.07,.08,.02,iron)
  for(let k=0;k<3;k++)part(crate,d*(.4+k*.052),1.08,.609,.025,.42,.024,0xf8ae30)
 }
 const mark=print(crate,'U48',0,1.1,.627,.65,.363,'#ffe9af')
 const dest=print(rack,'BELLAC',.33,1.764,.06,.767,.31,'#fff3c7')
 const badge=print(rack,'19',-.38,1.764,.06,.433,.35,'#83eada')
 const reg=print(rack,'LU 407',0,.609,.74,.93,.272,'#fee698')
 // The focus light is mounted beside each printed label, never on the lens.
 const lamps=[mark,badge,dest,reg].map(p=>{
   const mat=new T.MeshBasicMaterial({color:0xffefad})
   const bar=new T.Mesh(body,mat)
   bar.position.copy(p.position);bar.position.y-=p.scale.y*.5+.025;bar.position.z+=.006
   bar.scale.set(p.scale.x,.037,.01)
   p.parent.add(bar)
   return bar
 })
 const lights=new T.Group()
 for(const d of [-1,1])part(lights,d*.839,1.013,.714,.097,.277,.03,0xbc2419)
 rack.add(lights);world.scene.add(rack)
 return {scene:world.scene,rack,pedestrian,lights,van,crate,mark,dest,badge,post,reg,lamps}
}
const brake=t=>t<19.25?t:19.25+.87*(1-Math.exp(-(t-19.25)/.87))
const restart=t=>Math.max(0,t-24.6)
const walk=t=>brake(t)+restart(t)-.66*(1-Math.exp(-restart(t)/.66))
export function blocking(s){
 const {t}=s
 const b=brake(t)
 const ahead=3.02-.87*ease((b-2)/4)+.48*Math.sin(b*.735)+.68*ease((b-17)/3)
 const rear=brake(t)+ahead+restart(t)**2*.22+restart(t)*.48
 const origin=new V(...at(s,rear)),tail=new V(...at(s,rear+.35)).sub(new V(...at(s,rear-.35))).normalize()
 const right=new V(-tail.z,0,tail.x)
 origin.addScaledVector(right,.35)
 return {origin,tail,right}
}
export function streetLens(s,reduce){
 const {origin,tail,right}=blocking(s),t=s.t,k=reduce?0:1
 const focus=ease((t-4.2)/1.1)*ease((20.4-t)/1.45)
 const crouch=ease((t-20)/1.15)*ease((25.8-t)/1.1)
 const dodge=s.slipAt?ease((t-s.slipAt)/.47)*ease((10.85-t)/.68):0
 const cam=new V(...at(s,walk(t))).addScaledVector(right,k*(.25*Math.sin(.79*t)-.2+.38*dodge))
 cam.z=at(s,walk(t))[2]
 cam.y=1.57+k*(.052*Math.sin(.71*t)+.025*Math.cos(walk(t)*9))-.31*crouch
 const look=origin.clone().addScaledVector(right,-.35+.29*focus-.34*crouch)
 look.y=1.18-.27*crouch+.21*ease((t-8)/3)*ease((20-t)/2)-.56*ease((t-24.5)/.89)*ease((27.8-t)/1.25)
 return {pos:cam.toArray(),look:look.toArray(),roll:k*.023*Math.cos(t*.92),fov:78-9*focus,wideFov:50-12*focus}
}
export function pursuit(world,s,swarm,items){
 const a=world.pursuit?.scene===world.scene?world.pursuit:world.pursuit=build(world)
 const {t}=s,{origin,tail,right}=blocking(s)
 const {actor,foot}=world
 a.rack.position.copy(origin)
 a.rack.rotation.y=Math.atan2(-tail.x,-tail.z)
 const trip=ease((t-20.05)/.61),help=s.record[0]===0?ease((t-(s.helpAt??22))/.81):0
 const ground=trip*(1-help),stop=blocking({...s,t:20.5})
 const man=origin.clone().addScaledVector(right,-1.38).addScaledVector(tail,-.22)
 man.lerp(stop.origin.clone().addScaledVector(stop.right,-1.37-.63*help-1.2*ease((t-24.7)/1.3)).addScaledVector(stop.tail,-.4),trip)
 actor.position.copy(man);actor.rotation.set(-ground*1.08,a.rack.rotation.y+Math.PI-.1*trip,ground*.39,'YXZ')
 actor.position.y=.03+.022*Math.sin(t*14)*(1-trip)+ground*.072
 foot.position.copy(man);foot.position.y=.046
 // A commuter cuts across Yan’s path. A tap starts a short sidestep.
 const ped=a.pedestrian
 ped.visible=t>6.6&&t<11.02
 if(ped.visible){
   const f=t-8.75
   const from=new V(...at(s,8.75+.72*f))
   const to=blocking({...s,t:8.75+.72*f}).origin
   const axis=to.sub(from).normalize()
   const across=new V(-axis.z,0,axis.x)
   ped.position.copy(from).addScaledVector(axis,2.28).addScaledVector(across,-.14+f*(.54+f*f*.1+1.8*ease((Math.abs(f)-.7)/1.2)))
   ped.position.y=.027*Math.abs(Math.sin(t*8))
   ped.rotation.y=Math.atan2(across.x-axis.x,across.z-axis.z)
   ped.rotation.z=.034*Math.cos(t*8)
 }
 const decel=t>9.55&&t<11.05||t>19.6&&t<24.6
 a.lights.children.forEach(o=>{o.material.emissive.setHex(decel?0xff3214:0x41130a)})
 const pts=[],ev=items[0]
 const id=swarm[0]?.serial??null
 a.lamps.forEach((o,i)=>{
   o.visible=i===id||s.combat.resolved[i]===1
   o.material.color.setHex(i===id?0xffe699:0x37e9c8)
   o.scale.y=i===id?.047+(world.opt.reduce?0:.016*Math.sin(t*8)):.019
 })
 a.rack.updateMatrixWorld();actor.updateMatrixWorld()
 const expose=(e,object,label)=>({...e,object,focus:label.getWorldPosition(new V()),stunt:true})
 for(const p of swarm)pts.push(expose(p,[a.crate,a.badge,a.dest,a.reg][p.serial],[a.mark,a.badge,a.dest,a.reg][p.serial]))
 if(!swarm.length)for(const item of items){
   if(item.sceneId===7)pts.push(item.side?expose(item,a.rack,a.mark):{...item,object:actor,focus:actor.localToWorld(new V(0,.92,0)),stunt:true})
   else if(item.sceneId===2)pts.push({...item,object:ped,focus:ped.localToWorld(new V(0,1.38,0)),stunt:true})
   else if(item.sceneId===3)pts.push(expose(item,a.lights,a.lights.children[0]))
   else if(item.sceneId===4)pts.push(expose(item,a.post,a.post))
 }
 return pts
}
export const photoCue=[
 'Any order · Tap U48, 19, BELLAC, LU 407|顺序不限 · 点 U48、19、BELLAC、LU 407|次序任揀 · 撳 U48、19、BELLAC、LU 407',
 'Photograph 19|拍下19号|影低19號',
 'Tap BELLAC|点拍 BELLAC|影低 BELLAC',
 'Capture LU 407|拍下 LU 407|影低 LU 407'
]
export const photoNote=[
 'Union case · U48|工会箱 · U48|工會箱 · U48',
 'My old badge|我的旧工牌|我張舊證',
 'Wrong city · Bellac|错送贝拉克|送錯去貝拉克',
 'LU 407 · sent to Pilar|车牌已发给皮拉尔|車牌傳咗畀皮拉爾'
]
