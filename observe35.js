// Tasks on foot. All dimensions in metres. The touchable part is a separate
// mesh from its support so tapping a trolley or a passenger never counts.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=35'
import {at,ease,clamp} from './routes.js?v=35'

const tasks={
 3:'Tap mail to check tags|点信封，核对房号|撳信封，對房號',
 4:'Tap to strap down cases|点箱子，扣好绑带|撳個箱，扣好帶',
 8:'Tap bags to load them|点行李，帮家属装车|撳行李，幫屋企人搬上車',
 10:'Tap times to take photos|点时间戳，拍照留证|撳時間印，影相留底',
 11:'Tap the loose clasps|点松开的搭扣，防止文件进水|撳實鬆開嘅扣，唔好畀文件入水'
}
export function instruction(m,i){return tasks[m]||''}

// One physical hand-off at a time. The audit plays the two scans, upload,
// folder move and approval in order, then the correction before dispatch.
export function schedule(m,i,a,b,assist){
 const n=m===10?[2,3,1][i]:Math.max(1,Math.round((b-a)/(assist?2.16:m===8?1.8:1.54)))
 const tick=j=>j===n?b:a+(b-a)*j/n
 return Array.from({length:n},(_,j)=>({i,j,birth:tick(j),end:tick(j+1)}))
}

const ink=0x132432,metal=0x7f95a2,paper=0xfff6db,brass=0xdca15b,
 amber=0xffb31e,light=0xffdc70,red=0xb63624,green=0x4de7b0,teal=0x11656a
const two=[-1,1],scenes=new WeakMap()
function batch(parent,build){
 const b=new Block()
 build(b.box.bind(b),b)
 const g=b.finish()
 parent.add(g)
 return g
}
function label(b,text,y,z,w,color,stretch=1){
 if(typeof document==='undefined')return
 b.plane(text,0,y,z,w,0,color)
 b.group.children.at(-1).scale.y*=stretch
}
function wheelbase(g,color){
 batch(g,(box,b)=>{
  // Rubber castors and a shadow beneath the loaded service trolley.
  box(0,.045,0,.81,.012,.63,0x222729)
  for(const q of two){
   for(const r of two){
    box(.36*q,.108,r*.254,.069,.146,.12,ink)
    box(.36*q,.18,r*.254,.105,.08,.084,metal)
   }
   box(.424*q,.676,-.214,.043,.998,.055,color)
   box(.424*q,1.17,-.214,.054,.094,.066,metal)
  }
  box(0,.226,0,.91,.087,.628,color)
  box(0,.536,-.12,.786,.53,.35,ink,12)
  for(let i=0;i<3;i++)box(0,.33+i*.177,.06,.747,.142,.054,color)
  box(0,.829,0,.89,.051,.605,metal)
  box(0,1.191,-.214,.86,.048,.055,metal)
 })
}
function trolley(g){
 wheelbase(g,0x813b29)
 batch(g,(box,b)=>{
  // Brass-framed hotel mail sorter with a recessed outgoing slot.
  box(0,1.126,0,.788,.55,.39,0x693725,6)
  for(const q of two){
   box(q*.399,1.25,0,.036,.795,.435,brass)
   for(let j=0;j<3;j++){
    box(q*.192,1.016+.13*j,.198,.359,.11,.02,ink)
    for(let k=0;k<(q===1?3:2);k++)
     box(q*.192, .981+.13*j+.016*k,.208,.298+.015*k,.014,.018,k%2?0xb48f6e:paper)
    box(q*.192,1.078+.13*j,.221,.377,.023,.046,brass)
   }
  }
  box(0,1.38,.025,.771,.044,.394,ink)
  box(0,1.438,.218,.797,.126,.034,0x5d3221)
  box(0,1.5,.239,.803,.014,.012,brass)
  label(b,'B E L L A C',1.434,.238,.435)
 })
}
function envelope(g,p){
 const mail=batch(g,(box,b)=>{
  box(0,0,0,.518,.331,.037,0xe0981b)
  box(0,.004,.02,.503,.308,.014,amber)
  for(const q of two){
   box(q*.123,.085,.03,.292,.009,.003,0xaa621c,-1,0,.516*q)
   for(let i=0;i<10;i++)box((i-4.5)*.048,.142*q,.031,.032,.016,.004,i%2?red:paper,-1,0,.32)
  }
  box(0,-.04,.034,.349,.116,.007,paper)
  label(b,p.i===2?'IRENA':p.j%2?'VALE 806':'806',-.033,.042,.324,'#fff0cf',1.42)
  for(let i=0;i<12;i++)box((i-5.5)*.017,-.087,.04,i%3?.005:.011,.014,.003,ink)
  box(.195,.084,.035,.068,.082,.006,paper)
  box(.195,.084,.041,.056,.069,.006,red)
  for(let k=0;k<3;k++)box(.195,.081+.014*k,.046,.056,.006,.003,paper)
 })
 const mark=batch(mail,(box)=>{
  box(-.17,-.012,.046,.063,.143,.008,teal,-1,0,.31)
  box(-.173,-.012,.051,.029,.114,.004,green,-2,0,.31)
 })
 return {object:mail,tick(u,v,ok,q){
  mail.position.set(q*(.077+.055*u),1.682-.032*u-.49*v,.108+.024*u)
  mail.rotation.set(-.12,.08*q,q*(.104-.14*v))
  mark.visible=ok
 }}
}
function rack(g){
 wheelbase(g,teal)
 batch(g,(box,b)=>{
  box(0,1.028,0,.806,.346,.47,0x634438,12)
  for(const q of two){
   box(q*.24,1.026,0,.049,.357,.486,ink)
   box(q*.24,1.123,.253,.06,.062,.014,brass)
   box(q*.44,1.275,-.235,.034,.936,.047,metal)
  }
  box(0,1.722,-.239,.91,.047,.042,metal)
  box(0,1.218,0,.922,.038,.529,ink)
  for(let i=-6;i<=6;i++)box(i*.066,1.241,0,.052,.026,.475,metal)
  label(b,'S E N D A',1.011,.245,.343)
 })
}
function freight(g,p){
 const obj=prop('case');g.add(obj)
 obj.geometry=obj.geometry.clone();obj.userData.local=true
 const c=obj.geometry.attributes.color,dye=new T.Color([amber,0xffd44a,0xf58a17][(p.j+p.i)%3])
 for(let i=0;i<c.count;i++)if(c.getX(i)>.22&&c.getX(i)>c.getY(i)*2)c.setXYZ(i,dye.r,dye.g,dye.b)
 batch(obj,(box,b)=>label(b,'R '+(p.i+1)+' · '+(p.j+1),.212,.111,.162))
 const belt=batch(g,box=>{
  box(0,.147,0,.58,.069,.041,teal,12)
  box(0,.147,.025,.132,.086,.022,metal)
  box(0,.147,.041,.093,.054,.019,ink)
  box(0,.147,.053,.049,.024,.006,green,-2)
 })
 return {object:obj,focus:[0,.188,.096],tick(u,v,ok,q){
  const drift=q*(u-.32)*.328
  obj.position.set((1-v)*drift+(ok?0:q*v),1.252-(ok?0:.75*v*v),.047-.099*v)
  obj.rotation.set(0,.21*q*(1-v),ok?0:-q*v)
  belt.visible=ok;belt.position.copy(obj.position);belt.position.z+=.149
  belt.scale.x=.2+.8*ease(v*3)
 }}
}
function handoff(g,p){
 // A passenger wheels their duffel up on a suitcase. Only the bag can
 // be picked up and lifted off to the coach.
 const person=prop(['worker','commuter','courier'][(p.i+p.j)%3])
 g.add(person)
 const roll=prop('suitcase')
 roll.scale.set(1.24,1.43,1.31)
 const bag=prop('bag')
 g.add(bag,roll)
 batch(bag,(box,b)=>{
  box(0,.154,.187,.311,.166,.036,amber,12)
  box(0,.201,.211,.308,.014,.011,ink)
  box(.092,.178,.222,.026,.054,.012,metal)
  for(let q of two)box(.157*q,.18,0,.054,.307,.298,amber,12)
  label(b,'M I R E N',.134,.209,.244)
 })
 bag.scale.setScalar(1.18)
 return {object:bag,focus:[0,.153,.17],person,tick(u,v,ok,q){
  const lateral=q*(.159+.055*Math.sin(4*u))
  person.position.set(lateral-.461*q,0,-.086)
  person.rotation.y=.39*q
  roll.position.set(lateral,0,.153)
  bag.position.set(lateral,.977+.27*Math.sin(v*Math.PI)-.85*v*v,.238+.833*v)
  bag.rotation.set(.38*v,-q*.16,q*.24*v)
 }}
}
function scanner(g){
 // Inspection copy stand. The paper advances up between the feed rollers.
 batch(g,(box,b)=>{
  for(const q of two)for(const r of two)box(.266*q,.089,.195*r,.071,.132,.091,ink)
  box(0,.174,0,.644,.084,.552,ink)
  box(0,.637,-.084,.189,.91,.116,metal)
  box(0,.807,-.04,.509,.158,.353,ink)
  for(let k=0;k<4;k++)box(0,.905+.009*k,.04,.389,.008,.294,k%2?paper:metal)
  box(0,1.397,-.093,.684,.827,.149,ink)
  box(0,1.391,-.016,.645,.768,.051,teal)
  box(0,1.008,.046,.677,.156,.141,ink)
  box(0,1.093,.061,.648,.016,.112,metal)
  label(b,'V A R D A',1.004,.119,.321,'#addfe0')
  for(const q of two){
   box(q*.315,1.381,.024,.019,.538,.032,metal)
   box(q*.274,1.056,.126,.039,.013,.009,green,-2)
  }
 })
}
const times=[['16:20','16:45'],['17:00','18:00','09:00'],['14:00']]
function audit(g,p){
 const page=batch(g,(box,b)=>{
  box(0,0,0,.488,.614,.016,paper)
  box(-.065,.242,.011,.305,.037,.006,teal)
  box(0,.062,.014,.446,.153,.009,amber)
  label(b,times[p.i][p.j],.062,.022,.413,'#ffdb72',1.59)
  for(let i=0;i<6;i++){
   const y=-.062-.028*i
   box(-.056,y,.011,i%3?.3:.277,.008,.004,0x76888c)
   box(.159,y,.011,.088,.012,.004,ink)
  }
  box(.136,-.222,.014,.143,.028,.006,red,-1,0,.16)
  for(const q of two)box(q*.209,.242,.017,.018,.015,.006,metal)
 })
 const scan=batch(page,box=>{
  box(0,0,.042,.477,.023,.013,0xb9fffe,-2)
  box(0,-.021,.047,.474,.014,.009,green,-2)
 })
 return {object:page,focus:[0,.062,.018],tick(u,v,ok,q){
  page.position.set(.018*q,1.37+.053*u-.565*ease((v-.55)/.45),.057)
  page.rotation.z=.036*q
  scan.visible=ok
  scan.position.y=.25-.522*ease(v*1.7)
 }}
}
const hasps=[-.237,.237,0]
function satchel(g){
 // A document case strapped to Yan's two-wheel hand truck. The deck and
 // knees of the frame support the load as the courier runs along the quay.
 batch(g,(box,b)=>{
  box(0,.178,0,.79,.098,.417,ink)
  box(0,.658,-.097,.662,.912,.207,teal,12)
  box(0,1.179,0,.848,.038,.358,metal)
  for(const q of two){
   box(.349*q,.105,0,.094,.17,.167,ink)
   box(.351*q,.926,-.129,.047,1.479,.057,metal)
   box(.262*q,.651,.042,.036,.927,.034,ink)
   box(.262*q,.977,.091,.056,.063,.035,metal)
  }
  box(0,1.655,-.129,.714,.052,.062,ink)
  for(let k=0;k<4;k++)box(0,.76-.152*k,.017,.42,.043,.034,0x245055)
 })
 const pack=batch(g,(box,b)=>{
  box(0,0,0,.845,.46,.233,ink)
  box(0,.106,.019,.833,.222,.234,0x295c66,12)
  box(0,-.119,.011,.814,.181,.232,0x224653,12)
  box(0,-.002,.141,.857,.028,.029,metal)
  for(const q of two){
   box(.134*q,.275,0,.035,.119,.054,metal)
   box(.402*q,0,.025,.043,.481,.246,ink)
   for(const y of [-.159,.161])box(.396*q,y,.131,.071,.098,.025,metal)
  }
  box(0,.321,0,.273,.047,.062,ink)
  label(b,'S E N D A',.163,.14,.29,'#fff6db')
  for(const x of hasps){
   box(x,0,.159,.169,.213,.047,ink)
   for(const y of [-.077,.077])box(x,y,.186,.135,.027,.021,metal)
   box(x,0,.187,.111,.103,.028,0x597c80)
  }
 })
 pack.position.y=1.43
 // A seated clasp exposes its green strip until the next gate.
 const strips=hasps.map(x=>batch(g,box=>box(x,1.43,.205,.085,.03,.006,green,-2)))
 return (s,p)=>{
  strips.forEach(o=>o.visible=false)
  for(let j=0;j<p.j;j++)
   strips[(p.i+j)%3].visible=s.combat?.resolved?.[p.serial-p.j+j]===1
 }
}
function clasp(g,p){
 const lever=batch(g,box=>{
  box(0,-.057,0,.164,.203,.042,amber)
  box(0,.031,0,.184,.039,.061,metal)
  box(0,-.056,.025,.113,.074,.016,ink)
  for(const y of [-.012,.012])box(0,-.056+y,.037,.085,.009,.009,light,-2)
  box(0,-.135,.026,.146,.019,.011,0xc07a17)
 })
 const snap=batch(lever,box=>box(0,-.056,.045,.096,.047,.009,green,-2))
 return {object:lever,focus:[0,-.058,.016],tick(u,v,ok,q){
  lever.position.set(hasps[(p.i+p.j)%3],1.487,.234)
  lever.rotation.x=(-.81+.119*Math.sin(u*8))*(1-v)
  snap.visible=ok
 }}
}

const fixtures={3:trolley,4:rack,10:scanner,11:satchel}
const parts={3:envelope,4:freight,8:handoff,10:audit,11:clasp}
function setup(scene,m){
 const root=new T.Group()
 scene.add(root)
 const rig={root,display:fixtures[m]?.(root),parts:new Map()}
 scenes.set(scene,rig)
 return rig
}
// Follow the aisle itself. Heading is the chord of the approaching bend.
// A change of FOV or aspect, camera shake and head turns leave the rig alone.
const ahead={3:1.85,4:1.5,8:1.46,10:1.48,11:1.03}
function move(root,s,u,still,elapsed){
 const {m,t}=s
 const [x,,z]=at(s,t),[X,,Z]=at(s,t+ahead[m])
 const yaw=Math.atan2(x-X,z-Z)
 // Catch up with a rolling cart at each stop. Successive passengers
 // approach from further back in the queue.
 const approach=still?0:1.16*(1-ease(elapsed/1.19))+.148*Math.sin(1.61*t)
 const travel=m===8?4.03-1.6*u:(m===11?2.06:m===4?2.11:1.89)+approach
 const slide=still?0:.048*Math.sin(t*1.87)
 root.position.set(x-travel*Math.sin(yaw)+slide,0,z-travel*Math.cos(yaw))
 root.rotation.set(0,yaw,0)
 if(m===11)root.rotateY(slide)
}

export function observe(world,s,swarm,dt){
 const {m,t}=s,p=swarm.find(v=>!v.mail)
 let rig=scenes.get(world.scene)
 if(!rig){
  if(!p||!parts[m])return []
  rig=setup(world.scene,m)
 }
 const {root}=rig,still=world.opt?.reduce
 if(p){
  const key=p.i+'/'+p.j
  let part=rig.parts.get(key)
  if(!part){
   const g=new T.Group()
   root.add(g)
   part={...parts[m](g,p),g}
   rig.parts.set(key,part)
  }
  if(rig.live!==part){
   if(rig.live)rig.live.g.visible=false
   rig.live=part
  }
  part.p=p
  part.hit=null
  rig.display?.(s,p)
 }
 const r=rig.live
 if(!r||t<r.p.birth||t>=r.p.end){
  root.visible=false
  return []
 }
 root.visible=true
 const {birth,end,i,j}=r.p
 const u=still?.45:clamp((t-birth)/(end-birth)),ok=r.hit!=null
 const v=ok?ease((t-r.hit)/(still?.16:.43)):0
 const q=(i+j)%2?-1:1
 move(root,s,u,still,t-birth+j*(end-birth))
 r.g.visible=true
 r.tick(u,v,ok,q)
 // A press away from centre turns the loose side of a bag or envelope.
 if(ok&&!still&&(m===8||m===3))r.object.rotateZ(-r.twist*Math.sin(Math.PI*v))
 if(ok&&v===1&&m!==4&&m!==11)r.g.visible=false
 root.updateMatrixWorld(true)
 return p?[{...p,object:r.object,focus:r.object.localToWorld(new T.Vector3(...(r.focus||[0,0,0])))}]:[]
}

export function react(world,s,p,ok){
 const r=scenes.get(world.scene)?.live
 if(ok&&r&&r.object===p?.object){
  r.hit=s.t
  r.twist=p.impact?clamp(r.object.worldToLocal(p.impact.clone()).x,-.22,.22):0
 }
}
