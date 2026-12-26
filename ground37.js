// Physical staging for the five walking interiors and the quay.
// All measurements are in metres. Furniture stays fixed as the lens travels.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=36'
import {point,ease,speeds} from './routes.js?v=36'
const V=T.Vector3
const gold=0xfebb38,ink=0x172637,trim=0x829599,ivory=0xeae2c8
const place=(g,o,x,y,z,a=0,k=1)=>{
 g.add(o);o.position.set(x,y,z);o.rotation.y=a;o.scale.setScalar(k);return o
}
const build=(parent,x,y,z,fill)=>{
 const b=new Block();fill(b);return place(parent,b.finish(),x,y,z)
}
const arrival={3:11.9,4:10.9,8:10.75,10:8.4,11:12.65}
function stage(w){
 const m=w.m,h=arrival[m],r=new T.Group()
 w.scene.add(r);r.position.set(...point(m,h))
 const ahead=new V(...point(m,h-.4));r.lookAt(ahead)
 const kit={r}
 const human=(name,x,z,k=1,yaw=0)=>place(r,prop(name),x,.025,z,yaw,k)
 const leg=(b,x,z)=>b.box(x,.48,z,.036,.91,.05,trim,7)
 function desk(width,wood){
  build(r,0,0,0,b=>{
   b.box(0,.92,0,width,.085,.74,wood?0x815340:trim,wood?5:7)
   b.box(0,.83,0,width-.02,.12,.69,ink)
   for(const x of [-1,1])for(const z of [-1,1])leg(b,x*(width/2-.09),z*.27)
   b.box(0,.4,-.26,width-.17,.55,.052,ink)
   b.plane('U48    /    36-048',0,.51,-.224,.59)
  })
 }
 if(m===3){
  kit.clerk=human('commuter',-.72,-.72,1,.41)
  build(r,0,0,0,b=>{
   for(const x of [-.54,.54])for(const z of [-.23,.23]){
    b.box(x,.64,z,.027,1.04,.039,0xb28749,7)
    b.box(x,.088,z,.076,.14,.11,ink)
   }
   for(const y of [.17,.76,1.13])b.box(0,y,0,1.15,.046,.53,0x67402b,5)
   b.add('suitcase',0,.21,0,0,.48)
   b.add('bag',.34,.2,0,0,.64);b.add('case',-.33,.2,0,0,.68)
   for(const x of [-.34,0,.34])b.box(x,.9,0,.32,.21,.43,0xb99b75)
  })
  kit.mail=[0,1].map(i=>build(r,(i-.5)*.512,1.16,0,b=>{
   b.box(0,.166,0,.48,.33,.37,0xc09d6a)
   b.box(0,.168,0,.092,.335,.375,0xf1d297)
   b.box(0,.164,.19,.44,.18,.014,ivory)
   b.plane(i?'806':'608',0,.164,.201,.408,0,'#ffdd96')
   for(let j=0;j<15;j++)b.box(-.16+j*.009,.098,.2,.003+j%4*.001,.025,.002,ink)
  }))
 }else if(m===4){
  kit.guard=human('guard',-.19,3.55)
  kit.guard.geometry=kit.guard.geometry.clone()
  kit.guard.userData.local=true
  kit.rest=kit.guard.geometry.attributes.position.array.slice()
  kit.bag=build(r,.31,.1,.04,b=>{
   b.add('bag',0,0,0,0,1.38)
   b.box(0,.25,.255,.48,.17,.023,0xaf7437)
   b.plane('PM 48',0,.256,.27,.45)
   b.box(.17,.364,.23,.049,.08,.085,0xc0231b)
  })
  kit.witness=build(kit.bag,0,.43,.02,b=>{
   b.box(0,.084,0,.31,.11,.13,0xa03c2b)
   b.box(0,.013,0,.335,.05,.151,ink)
   b.box(0,.201,0,.065,.126,.075,0xa98043)
   b.box(0,.252,0,.174,.061,.088,0x642810)
   b.plane('PM 48',0,.081,.071,.274)
  })
  build(r,.31,0,-.08,b=>{
   b.box(0,.084,.065,.79,.118,.65,trim,7)
   b.box(0,.48,-.251,.61,.8,.06,ink)
   b.plane('48',0,.77,-.216,.38)
  })
 }else if(m===8){
  kit.bus=human('bus',-1.95,-5.75,1,Math.PI)
  kit.family=[human('courier',.37,3.65,1,-.23),human('worker',-.28,3.35,.96,.12)]
  kit.family.push(human('suitcase',.87,3.68,.85))
  desk(1.68,false)
  kit.driver=human('guard',.58,-.61,1,-.48)
  build(r,0,.97,0,b=>{
   b.box(-.42,.11,0,.52,.22,.45,0x435969,7)
   for(let i=0;i<7;i++)b.box(-.56,.063+i*.015,.229,.16,.006,.01,ink)
   b.plane('MIREN',-.342,.17,.236,.278)
   b.box(.1,.023,-.02,.38,.052,.21,ink)
   b.box(.1,.046,-.02,.336,.014,.18,gold,-2)
   b.add('bag',.6,0,0,Math.PI*.7,.69)
  })
  kit.log=place(r,prop('radio'),.1,1.024,0,0,1.79)
 }else if(m===10){
  desk(2.65,true)
  kit.rows=[]
  build(r,0,.97,0,b=>{
   b.box(0,.55,0,1.56,1.03,.07,ink,7)
   b.box(0,.064,-.04,.15,.128,.18,trim)
   b.box(0,.006,0,.68,.015,.46,ink)
   for(let j=0;j<5;j++)b.box(1,.039+j*.026,.01,.34,.025,.46,j%2===0?ivory:0x977243)
   b.add('radio',-.94,0,0,.17,1)
   b.plane('U48   /   AUDIT',0,.975,.046,.64,0,'#b6ceda')
  })
  for(let i=0;i<3;i++){
   const row=build(r,0,1.726-i*.265,.043,b=>{
    b.box(0,0,0,1.42,.242,.019,0x27404a)
    b.plane(['17:00    ENO','18:00    VALE','09:00    • • •'][i],0,0,.013,1.062,0,i===2?'#ffcd75':'#faebd0')
    b.box(-.638,0,.012,.012,.137,.011,[0x84b3aa,0xed8d5c,0xe1be77][i],-2)
   })
   kit.rows.push(row)
  }
  kit.signature=build(r,0,1.196,.067,b=>b.plane('09:00   IRENA',0,0,.005,1.062,0,'#ffcd75'))
 }else if(m===11){
  const gate=speeds[m]*(h-7.8)
  const pos=new V(...point(11,7.8))
  r.updateWorldMatrix(true,false);r.worldToLocal(pos)
  const base=place(r,new T.Group(),pos.x,0,gate)
  kit.gateX=pos.x
  build(base,0,0,0,b=>{
   b.box(-.77,.71,0,.43,1.42,.54,ink,7)
   b.box(-.77,1.04,.26,.37,.57,.08,0xfeb539)
   b.plane('PORT  6',-.77,1.216,.31,.33)
   for(const x of [-2.17,2.17]){b.box(x,1.95,0,.125,3.9,.125,trim,7);b.box(x,1.1,0,.34,2.2,.34,0xd4a64a)}
   b.box(0,3.82,0,4.44,.36,.38,ink)
   b.plane('S E N D A',0,3.819,.205,1.68)
  })
  kit.button=build(base,-.77,1,.33,b=>{
   b.box(0,0,0,.29,.24,.137,0x0eab70)
   b.box(0,0,.082,.248,.21,.07,0x49ff96,-2)
   b.plane('GO',0,0,.123,.169,0,'#40ffa2')
  })
  kit.arm=build(base,-.73,1.15,0,b=>{
   b.box(1.35,0,0,2.77,.15,.12,ivory)
   for(let j=0;j<6;j++)b.box(.26+.438*j,0,.065,.2,.15,.014,0xe64926)
  })
  desk(2.48,false)
  kit.officer=human('guard',.48,-.73,1,-.32)
  build(r,0,.972,0,b=>{
   b.box(-.025,.041,0,.93,.08,.62,0xd8c194)
   b.plane('U48',-.03,.044,.319,.32)
   b.box(-.72,.051,0,.28,.103,.32,ink)
   b.box(-.72,.106,0,.23,.014,.26,0x89251b)
   b.add('radio',.84,0,0,0,1.28)
  })
  kit.stamp=build(r,0,1.071,.05,b=>{
   b.box(0,.07,0,.48,.135,.313,0xb52e1e)
   b.box(0,.008,0,.485,.02,.32,ink)
   b.box(0,.21,0,.092,.18,.091,trim,7)
   b.box(0,.3,0,.28,.082,.149,0xd83a20)
   b.plane('U48',0,.075,.163,.377)
  })
  kit.seal=build(r,0,1.067,.09,b=>{b.plane('17:42   U48',0,0,0,.49,0,'#ffc6a6')})
  kit.seal.rotation.x=-Math.PI/2
 }
 return kit
}
export function walking(w,s,id,rig){
 const {m,t}=s,k=w.ground??=stage(w),{r}=k,pts=[],a=w.c.aspect,quiet=w.opt.reduce
 const at=(n,time=.7,fallback=60)=>ease((t-(s.at[n]??fallback))/time)
 const push=(x,y,z,u,v,d,vertical,horizontal,start,length)=>{
  const blend=ease((t-start)/length)
  const h=quiet?0:.055*Math.sin(.58*t)
  const dest=r.localToWorld(new V(x+h,y+.44*h,z)),aim=r.localToWorld(new V(u,v,d))
  const fov=360/Math.PI*Math.atan(Math.max(Math.tan(vertical*Math.PI/360),Math.tan(horizontal*Math.PI/360)/a))
  for(const key of ['pos','look'])rig[key]=new V(...rig[key]).lerp(key==='pos'?dest:aim,blend).toArray()
  for(const key of ['wideFov','fov'])rig[key]+=(fov-rig[key])*blend
  rig.roll*=1-blend
 }
 const offer=(o,side,x,y,z)=>pts.push({side,object:o,focus:o.localToWorld(new V(x,y,z))})
 if(m===3){
  const view=ease((t-9.8)/2.28)*ease((21-t)/2.6)
  const grab=at(5)
  k.mail[1].position.y=1.16+.13*grab;k.mail[1].position.z=.19*grab
  k.clerk.rotation.y=.41+.67*ease((t-18)/2)
  push(.43-.36*view,1.58,2.67-1.22*view,-.21+.21*view,1.22+.084*view,0,53-19*view,46-.1*view,6,4)
  if(id===5)k.mail.forEach((o,i)=>offer(o,i,0,.164,.2))
 }else if(m===4){
  const move=ease((t-5)/5.7),search=ease((t-9.35)/3.45)*ease((20.7-t)/2.6)
  const slide=ease((t-18.7)/1.7),grab=at(7),saved=s.record[4]===0?grab:0
  k.guard.position.set(-.12-.29*move,.035,3.55-3.5*move+slide*.23)
  // Keep the shoes planted under braking, flex the knees, then turn the upper body.
  const stumble=slide*(1-saved),pos=k.guard.geometry.attributes.position
  const stride=Math.sin(4*Math.PI*move)*Math.sin(Math.PI*move)
  k.guard.rotation.set(0,-.38*search+.25*move,0)
  for(let i=0;i<pos.count;i++){
   const j=i*3,x=k.rest[j],y=k.rest[j+1],z=k.rest[j+2]
   const torso=ease((y-.44)/1.24),knee=Math.sin(Math.PI*Math.min(1,y/.96))
   const step=stride*Math.sign(x)*(1-ease(y/.79))
   const reach=stumble*ease((Math.abs(x)-.155)/.053)*ease((y-.71)/.16)*ease((1.43-y)/.47)
   pos.setXYZ(i,x-stumble*torso*.22+Math.sign(x)*reach*.18,y-.154*stumble*ease(y/1.01)+Math.max(0,step)*.065+reach*.26,
    z+torso*(search*.21+stumble*.39)+knee*stumble*.133+step*.178+reach*.225)
  }
  pos.needsUpdate=true
  const out=s.record[4]===1?grab:0
  k.bag.position.set(.31+.08*slide-.18*out,.15+.14*at(5)-.238*slide+.69*out,.04+.63*slide+.32*out)
  const visible=at(5,.56)
  k.witness.position.y=.055+visible*.365
  k.bag.rotation.z=-.22*slide+.22*out
  push(.12,1.57-.71*search-.44*slide,5.81-3.51*move-.93*search+.49*slide,-.15+.15*move+.28*search-.105*slide,1.19-.73*search-.395*slide,3.55-3.55*move+.32*slide,55-15*search,43-1*search+9*slide,1.2,2.9)
  if(!quiet)rig.roll+=.104*Math.sin((t-18.6)*5.8)*slide*(1-ease((t-19.6)/1.56))
  if(id===1||id===7)offer(k.guard,0,0,1.06,0)
  if(id===5||id===7)offer(k.bag,1,0,.25,.27)
 }else if(m===8){
  const aboard=ease((t-(s.at[1]??9.2))/2.9),step=ease((t-9.3)/3.7),log=ease((t-11)/2.25)*ease((21-t)/2.5)
  k.family.forEach((o,i)=>{
   o.position.x=[.37,-.28,.87][i]-2.28*ease(aboard*1.8)
   o.position.z=[3.65,3.35,3.68][i]-5.25*ease((aboard-.23)/.77)
   o.rotation.y=-Math.PI*ease(aboard*1.55)
   o.position.y=.025+.042*Math.abs(Math.sin(aboard*21))*(1-aboard)
  })
  k.log.rotation.y=-.68*at(5);k.log.position.y=1.024+at(5)*.16
  push(.19+.28*step,1.57,7.31-5.06*step-.88*log,.02+.13*step,1.17+.115*step,2.94-2.94*step,50-16*log,40+13*step-5*log,1.25,3.01)
  if(id===1)for(const o of k.family.slice(0,2))offer(o,0,0,1.09,0)
  if(id===5)offer(k.log,1,0,.09,0)
 }else if(m===10){
  const first=ease((t-5.05)/3)*ease((26-t)/3.7),sig=at(0,.5,21.01)
  k.signature.visible=sig>.04;k.signature.position.y=1.188+.008*sig
  k.rows[1].position.z=.043+.046*at(5)
  push(-.49+.39*first,1.55,2.51-.94*first,0,1.5-.19*sig-(a>1?.34:.135)*ease((t-22)/2.5),0,46-6*first,57-4*first,3.7,3)
  if(id===5||id===0)k.rows.forEach((o,i)=>{if(id===5&&i<2||id===0&&i===2)offer(o,+(i===1),0,0,.016)})
 }else{
  const gate=at(1,1.15,8.68),pull=ease((t-18)/3.6)
  k.arm.rotation.z=gate*1.53
  k.button.position.z=.33-.065*gate
  const stamped=at(5,.62)
  k.stamp.position.set(-.65*stamped,1.071+.38*Math.sin(Math.PI*stamped)+.076*stamped,.05)
  k.seal.visible=stamped>.25
  push(k.gateX-.38,1.44,speeds[m]*(arrival[m]-7.8)+2.24,k.gateX-.52,1.1,speeds[m]*(arrival[m]-7.8),44,39,1.5,2.68)
  push(.3+.4*pull,1.59,1.61+1.4*pull,.175*pull,1.24+.14*pull,0,37+16*pull,42+14*pull,8.65,4.26)
  if(id===1)offer(k.button,1,0,0,.08)
  if(id===5)offer(k.stamp,1,0,.08,.16)
 }
 return pts
}
