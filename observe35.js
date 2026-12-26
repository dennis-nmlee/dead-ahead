// Close work on the same route. All controls are the faces of physical props.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=36'
import {at,ease,clamp,rand} from './routes.js?v=36'

const briefs={
 3:'Tap the matching room, name or case number.|按提示点对应的房号、姓名或箱号。|照提示撳啱房號、人名或者箱號。',
 4:'Tap sliding luggage and secure the loose straps.|点滑动的行李，扣好松开的绑带。|撳實跣緊嘅行李，扣返好條帶。',
 8:'Match yellow bags to bus 1 and blue bags to bus 2.|黄签上1号车，蓝签上2号车。|黃牌上1號車，藍牌上2號車。',
 10:'Tap the matching time to photograph each entry.|点对应的时间，拍下每条记录。|撳啱時間，影低每項紀錄。',
 11:'Seal the case. Save the loose receipts and file them before six.|扣好箱子，抢回散落的收据，六点前交到申诉处。|扣好個箱，執返啲收據，六點前交到申訴處。'
}
const mail=[
 ['806','608','Tap suite 806|点套房 806|撳套房 806'],
 ['VALE','PARK','Find VALE’s mail|点 VALE 的邮件|撳 VALE 嘅信'],
 ['IRENA','VALE','Find IRENA’s mail|点 IRENA 的邮件|撳 IRENA 嘅信'],
 ['U48',null,'Check seal · Tap U48|点 U48 核对封条|撳 U48 對封條'],
 ['YAN','VALE','Send to YAN|点 YAN，转交阿欣|撳 YAN，交畀阿欣']
]
const cargo=[
 'Catch the sliding case|点箱子，别让它滑落|撳實個箱，唔好畀佢跌',
 'Tap the loose strap|点松开的绑带|撳實鬆開嘅帶',
 'Catch the mailbag|点邮袋，别让它滑落|撳實個郵袋',
 'Catch the suitcase|点滑动的行李箱|撳實跣緊嘅行李喼',
 'Buckle the strap|点绑带扣紧|撳條帶扣實',
 'Secure U48 for Senda|点 U48，固定好再下车|撳實 U48 先落車'
]
const records=[
 ['16:45','Tap 16:45 · Cropped scan|点 16:45 · 裁图|撳 16:45 · 裁圖'],
 ['17:00','Tap 17:00 · Eno’s upload|点 17:00 · 埃诺上传|撳 17:00 · 埃諾上載'],
 ['18:00','Tap 18:00 · Vale’s move|点 18:00 · 韦尔转存|撳 18:00 · 韋爾搬檔'],
 ['09:00','Tap 09:00 · Approval|点 09:00 · 审批|撳 09:00 · 批核'],
 ['14:00','Tap 14:00 · Correction|点 14:00 · 更正|撳 14:00 · 更正']
]
const jobs={3:[3,1,1],4:[1,1,1,2,1],8:[1,1,2,1,1],10:[1,3,1],11:[1,2,1,2,2]}
export function instruction(m,i,s,p){
 if(i==null||!jobs[m])return briefs[m]||''
 const serial=p?.serial??jobs[m].slice(0,i).reduce((a,b)=>a+b,0)
 if(m===3)return mail[serial][2]
 if(m===4)return cargo[serial]
 if(m===8)return i>=2?'Bus 2 · Tap blue tag|2 号车 · 点蓝签行李|2 號車 · 撳藍牌行李':'Bus 1 · Tap yellow tag|1 号车 · 点黄签行李|1 號車 · 撳黃牌行李'
 if(m===10)return records[serial][1]
 if(serial<3)return 'Seal case · Shut yellow latch|封箱 · 扣紧黄扣|封箱 · 撳實黃扣'
 return finishTasks[p?.i===4?6+p.j:serial][0]
}
export function schedule(m,i,a,b,assist){
 const n=m===11&&assist&&i===3?1:jobs[m][i]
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
// Print at the aspect ratio of the tag. The general signage texture leaves
// too little room for a short room number on a phone. Share inks across runs.
const labels=new Map(),face=new T.PlaneGeometry()
function label(b,text,y,z,w,color='#e5ae59',stretch=1,x=0){
 if(typeof document==='undefined')return
 const key=text+color+stretch
 let material=labels.get(key)
 const h=w*.195*stretch
 if(!material){
  const canvas=document.createElement('canvas')
  canvas.width=256
  canvas.height=Math.round(256*h/w)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#12202a'
  ctx.fillRect(0,0,256,canvas.height)
  ctx.font='bold '+Math.round(canvas.height*.91)+'px sans-serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle=color
  ctx.fillText(text,128,canvas.height*.55,229)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  material=new T.MeshBasicMaterial({map})
  labels.set(key,material)
 }
 const mesh=new T.Mesh(face,material)
 mesh.position.set(x,y,z)
 mesh.scale.set(w,h,1)
 b.group.add(mesh)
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
// Brass keys, air mail and the sealed case share the hotel cart. The item
// turns toward the clerk when selected. A wrong address stays in the rack.
function key(g,text){
 const o=batch(g,(box,b)=>{
  box(0,0,0,.327,.203,.042,brass,5)
  box(0,0,.022,.296,.175,.011,0x32231f)
  label(b,text,0,.03,.285,'#fed480',2.64)
  box(0,-.177,-.01,.05,.201,.031,brass)
  box(.037,-.237,-.01,.077,.035,.031,brass)
  box(.029,-.186,-.01,.062,.025,.031,brass)
  box(0,.13,0,.024,.071,.027,metal)
  box(0,.16,.021,.047,.043,.033,brass)
 })
 return o
}
function letter(g,text){
 return batch(g,(box,b)=>{
  box(0,0,0,.392,.279,.022,0xc1945a,12)
  box(0,.004,.012,.389,.266,.012,0xf7e2b2)
  for(const q of two){
   box(q*.091,.071,.022,.202,.005,.003,0xbfa274,-1,0,.465*q)
   for(let i=0;i<9;i++)box((i-4)*.041,.119*q,.022,.027,.012,.003,i%2?red:0x38729a,-1,0,.35)
  }
  box(.132,.067,.023,.052,.061,.004,paper)
  box(.132,.067,.026,.046,.054,.004,red)
  for(let k=0;k<3;k++)box(.132,.054+.013*k,.03,.039,.004,.002,paper)
  for(let i=0;i<14;i++)box((i-6)*.014,-.092,.024,i%3?.004:.008,.016,.005,ink)
  label(b,text,-.026,.026,.303,'#fff3d2',1.76)
 })
}
function yellowCase(g){
 const obj=prop('case')
 g.add(obj)
 obj.geometry=obj.geometry.clone()
 obj.userData.local=true
 const c=obj.geometry.attributes.color,dye=new T.Color(amber)
 for(let i=0;i<c.count;i++)if(c.getX(i)>.22&&c.getX(i)>c.getY(i)*2)c.setXYZ(i,dye.r,dye.g,dye.b)
 batch(obj,(box,b)=>label(b,'U48',.201,.116,.239,'#fff7dd',2.39))
 return obj
}
function envelope(g,p){
 const [text,other]=mail[p.serial],keys=!p.serial
 const make=keys?key:letter
 const object=other?make(g,text):yellowCase(g)
 const wrong=other?make(g,other):null
 const mark=batch(object,box=>{
  box(0,-.053,.016,.018,.058,.012,green,-2,0,.8)
  box(.052,-.024,.016,.019,.135,.012,green,-2,0,-.61)
 })
 mark.position.set(other?.127:.154,other?.081:.253,other?.03:.133)
 const focus=other?[0,0,.03]:[0,.206,.122]
 return {object,focus,others:other?[{object:wrong,focus}]:[],tick(u,v,ok,q){
  const slide=.085*(1-ease(u*7))
  const x=other?q*.221:0
  object.position.set(x*(1-v),1.606+(keys?.091:0)-(other?0:.166)-slide-.064*v,.322+slide+.154*v)
  object.rotation.set(-.11,.108*q*(1-v),q*(.034+.13*v))
  if(wrong){
   wrong.position.set(-x,1.606+(keys?.091:0)-slide,.322+slide)
   wrong.rotation.set(-.11,-.108*q,-q*.04)
  }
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
// The trains lurch. A catch centres the load on its roller bed. The next
// buckle joins two real lengths of webbing across the secured luggage.
function freight(g,p){
 const n=p.serial,needsBelt=n===1||n===4,bag=n===2,roll=n===3||n===4
 const load=bag||roll?prop(bag?'bag':'suitcase'):yellowCase(g)
 if(bag||roll)g.add(load)
 if(roll)load.scale.setScalar(.73)
 if(bag)batch(load,(box,b)=>label(b,'POST',.128,.192,.223,'#fff2cf',2))
 const belt=new T.Group()
 g.add(belt)
 const buckle=batch(belt,box=>{
  box(0,0,0,.147,.168,.038,ink)
  box(0,0,.018,.116,.129,.027,brass)
  box(0,0,.038,.093,.093,.02,amber,-2)
  for(let k=-1;k<=1;k++)box(0,.025*k,.051,.071,.009,.008,ink)
 })
 const locked=batch(buckle,box=>box(0,0,.054,.096,.079,.013,green,-2))
 const ends=two.map(()=>batch(belt,box=>{
  box(0,0,0,1,.089,.021,0xf19919,12)
  for(const y of [-.031,.031])box(0,y,.012,1,.007,.003,ink)
 }))
 const object=needsBelt?belt:load
 const focus=needsBelt?[]:[0,roll?.39:.177,bag?.188:.119]
 return {object,focus,tick(u,v,ok,q){
  const slip=ease(u*.97),dir=n===4?1:q
  const x=needsBelt?0:dir*(.42*slip-.066)*(1-v)
  load.position.set(x,1.256-.052*slip*(1-v)*(needsBelt?0:1),.009)
  load.rotation.z=needsBelt?0:-dir*ease((u-.62)/.38)*.445*(1-v)
  const y=1.467+.082*(roll?1:0)
  const z=bag?.234:.191
  const f=needsBelt?1-v:0,edge=.25*f*dir
  buckle.visible=needsBelt||ok&&(n===2||n===5)
  buckle.position.set(edge,y-.117*f,z+.036*f)
  buckle.rotation.z=f*dir*(.54+.14*Math.sin(12*u))
  if(needsBelt)focus.splice(0,3,edge,buckle.position.y,buckle.position.z+.051)
  locked.visible=ok
  ends.forEach((end,k)=>{
   const side=two[k],loose=dir===side
   end.visible=buckle.visible
   const start=.416*side,endX=loose?edge:side*.183*f
   const drop=loose?-.116*f:0
   end.scale.x=Math.hypot(start-endX,drop)*(needsBelt?1:v)
   end.position.set((start+endX)/2,y+drop/2,z-.031)
   end.rotation.z=Math.atan(drop/(endX-start))
  })
 }}
}
// Looking into the coach luggage hold. The small shuttle's bags keep their
// blue 2 tags. The yellow 1 matches the paint and number over the open hatch.
function coach(g){
 batch(g,(box,b)=>{
  box(0,1.481,-.976,4,2.428,.366,0x264953)
  box(0,.303,-.267,3.995,.203,.817,ink)
  box(0,2.576,-.158,4.026,.176,.373,amber)
  box(0,1.12,-.76,2.16,1.14,.047,0x0e1d25)
  box(0,.498,-.396,2.17,.077,1.051,0x526977,8)
  box(0,.394,.112,2.394,.153,.122,amber)
  box(0,1.639,.066,2.314,.147,.116,amber)

  box(0,1.737,.296,2.193,.042,.646,ink)
  for(const side of two){
   box(side*1.102,.992,-.267,.147,1.164,.827,0xf3e2bb)
   box(side*1.284,1.011,.044,.265,1.345,.17,amber)
   box(side*.931,1.59,.267,.033,.021,.584,metal)
   box(side*.941,2.095,-.069,1.839,.756,.104,0x366575,1)
   box(side*.861,1.009,.127,.035,.94,.051,metal)
  }
  for(let i=-5;i<=5;i++)box(.133*i,.535,-.353,.016,.017,.93,metal)
  box(0,.736,.494,1.44,.064,.62,metal)
  for(const q of two)box(q*.583,.36,.438,.058,.711,.069,ink)
 })
}
function handoff(g,p){
 const single=p.i===1,second=p.i>=2
 batch(g,(box,b)=>{
  if(second)box(0,1.639,.122,2.314,.147,.01,0x245bbc)
  label(b,second?'2':'1',1.638,.134,.26,second?'#9acfff':'#ffcc36',2.48)
 })
 function luggage(correct){
  const tall=correct===[0,3,4].includes(p.serial)
  const o=prop(tall?'suitcase':'bag')
  g.add(o)
  o.scale.setScalar(tall?.875:1.13)
  const first=correct!==second,color=first?0xffc000:0x2672dc,y=tall?.344:.148,z=tall?.139:.193
  batch(o,(box,b)=>{
   for(const q of two)box((tall?.159:.172)*q,y,0,.057,tall?.582:.279,tall?.279:.306,color,-2)
   box(0,y,z,.297,.174,.018,color,-2)
   label(b,first?'1':'2',y,z+.011,.202,first?'#ffcf31':'#a1ceff',3.8)
   box(-.123,y+.052,z+.011,.022,.022,.006,metal)
  })
  return {object:o,focus:[0,y,z+.019],tall}
 }
 const load=luggage(true),other=single?null:luggage(false)
 return {...load,others:other?[other]:[],tick(u,v,ok,q){
  const x=single?0:q*.349
  const drift=.081*(1-ease(5*u))
  if(other){
   other.object.position.set(-x,.762,.469+drift)
   other.object.rotation.set(0,q*.115,0)
  }
  load.object.position.set(x*(1-.36*v),.762+.281*Math.sin(v*Math.PI)-.227*v*v,.495+drift-.89*v)
  load.object.rotation.set(-.12*Math.sin(Math.PI*v),-q*(.093+.334*v),0)
 }}
}

// The log is one continuous printout. A photographed row retains its ink
// mark while the remaining entries stay available to inspect.
function scanner(g){
 batch(g,(box,b)=>{
  box(0,1.242,-.17,1.48,.063,.698,0x6a3826,6)
  box(0,.603,-.193,1.186,1.242,.526,ink,6)
  box(0,1.519,-.098,.234,.636,.228,metal)
  box(0,1.533,.023,.702,.761,.048,ink)
  box(0,1.535,.053,.654,.721,.021,teal)
  box(0,1.503,.067,.568,.613,.018,paper)
  for(const q of two){
   box(.319*q,1.52,.073,.019,.613,.024,metal)
   box(.198*q,1.856,.117,.06,.043,.044,metal)
  }
  box(0,1.82,.107,.49,.086,.065,metal)
  label(b,'V A R D A',1.823,.141,.325,'#fff5d9')
  box(0,1.209,.108,.603,.067,.118,ink)
  box(0,1.234,.13,.59,.009,.084,brass)
  box(.241,1.206,.17,.067,.012,.007,green,-2)
 })
}
const pages=[
 [['16:20','ENO'],['16:45','ENO']],
 [['17:00','ENO'],['18:00','VALE'],['09:00','IRENA']],
 [['09:00','IRENA'],['14:00','IRENA']]
]
function audit(g,p){
 const lines=pages[p.i],time=records[p.serial][0]
 const entries=lines.map(([stamp,name],k)=>{
  const y=1.523+((lines.length-1)*.5-k)*.151
  const object=batch(g,(box,b)=>{
   box(0,0,0,.549,.146,.012,paper)
   box(0,-.071,.008,.512,.003,.003,0x849698)
   label(b,stamp,.008,.014,.252,'#ffe3a0',2.1,-.125)
   label(b,name,.008,.014,.201,'#ffffff',2.22,.132)
  })
  object.position.set(0,y,.083)
  const mark=batch(object,box=>{
   box(0,0,0,.504,.017,.004,teal)
   box(0,.004,.005,.496,.006,.004,green,-2)
  })
  mark.position.set(0,-.052,.019)
  const mask=stamp==='09:00'&&p.i===1?batch(object,(box,b)=>{
    box(.132,.008,.018,.207,.104,.004,ink)
    label(b,'? ? ?',.008,.023,.177,'#ffcf65',2,.132)
  }):null
  return {object,mark,mask,stamp,focus:[-.125,.008,.016]}
 })
 const chosen=entries.find(r=>r.stamp===time)
 return {...chosen,others:entries.filter(r=>r!==chosen),tick(u,v,ok,q,s){
  for(const r of entries){
   const taken=p.i===1&&s.combat?.resolved?.[records.findIndex(x=>x[0]===r.stamp)]===1
   if(r.mask)r.mask.visible=!taken&&!(r===chosen&&ok)
   r.mark.visible=taken||r===chosen&&ok
   if(r===chosen){
    r.object.position.z=.083+.013*Math.sin(v*Math.PI)
    r.mark.scale.x=v
    r.mark.position.x=(v-1)*.252
   }
  }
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
}
const finishTasks={
 3:['Wind! Catch the loose receipt|起风了！接住收据|大風！接實張收據','36-048'],
 4:['Slip it under the blue strap|把收据塞到蓝带下面|將收據攝入藍帶','U48'],
 5:['Pull the rain cover down|拉下防雨罩|拉低防雨罩','↓'],
 6:['Find the port copy|找港口存根|搵碼頭嗰聯','PORT'],
 7:['Press the red arrival stamp|按红印，登记到达|撳紅印，登記到達','17:59']
}
function finalRun(g,p){
 const id=p.i===4?6+p.j:p.serial
 const ticket=(x,y,z,code,color=paper)=>{
  const sheet=batch(g,(box,b)=>{
   box(0,0,0,.364,.23,.009,color)
   label(b,code,.028,.009,.319,'#ffffff',1.55)
   for(let i=0;i<3;i++)box(-.026,-.044-i*.021,.011,.23-i*.055,.009,.004,ink)
  })
  sheet.position.set(x,y,z)
  return sheet
 }
 if(id===3){
  const object=ticket(0,1.54,.42,'36-048',0xffdb76)
  return {object,focus:[0,.03,.01],tick(u,v,ok,q){
   object.position.set((1-v)*q*(.26-.52*u),1.52+.066*Math.sin(u*7)-.078*v,.42-.123*v)
   object.rotation.z=(.38*Math.sin(u*5)-.18)*(1-v)
  }}
 }
 if(id===4||id===5){
  const cover=id===5
  const page=ticket(.08,1.53,.31,'36-048',0xffdb76)
  const object=batch(g,(box,b)=>{
   box(0,0,0,.76,.1,.034,cover?amber:0x277bf0)
   label(b,cover?'▼  ▼  ▼':'U48',0,.022,.32,'#ffffff',1.42)
   for(const side of two)box(.354*side,0,.014,.031,.104,.017,metal)
  })
  const flap=cover&&batch(object,box=>box(0,.235,-.019,.781,.424,.044,teal,12))
  return {object,focus:[0,0,.019],tick(u,v){
   object.position.set(0,cover?1.634-v*.36:1.352,.36)
   if(cover)flap.scale.y=.09+.91*v
   page.position.y=cover?1.4:1.54-.147*v
  }}
 }
 if(id===6){
  const object=ticket(-.207,1.453,.328,'PORT',0xffdb76)
  const other=ticket(.207,1.453,.328,'BANK')
  return {object,focus:[0,.03,.01],others:[{object:other,focus:[0,.03,.01]}],tick(u,v,ok,q){
   object.position.x=-q*.209*(1-v);other.position.x=q*.209
   object.position.z=.328+.081*v
   other.position.y=1.453-.32*v
  }}
 }
 const sheet=ticket(-.13,1.444,.317,'PORT',0xffdb76)
 const object=batch(g,(box,b)=>{
   box(0,0,0,.262,.147,.049,0xa52e1a)
   box(0,.076,0,.097,.11,.042,0x7e2119)
   box(0,.143,0,.19,.042,.069,red)
   label(b,'17:59',0,.029,.229,'#ffdf94',1.85)
 })
 const seal=batch(sheet,(box,b)=>label(b,'17:59',-.062,.018,.179,'#ff8565',1.64))
 return {object,focus:[0,0,.028],tick(u,v){
  object.position.set(.197-.326*v,1.441,.41-.056*v)
  seal.visible=v>.82
  object.visible=v<.91
 }}
}
function clasp(g,p){
 if(p.serial>=3)return finalRun(g,p)
 const index=[1,2,0,1,0,2,1,0][p.serial]
 let object
 hasps.forEach((x,j)=>{
  const active=j===index
  const lever=batch(g,box=>{
   box(0,-.057,0,.163,.202,.042,active?amber:0x425b67)
   box(0,.031,0,.184,.039,.061,metal)
   box(0,-.056,.025,.113,.074,.016,ink)
   for(const y of [-.012,.012])box(0,-.056+y,.037,.085,.01,.009,active?light:green,-2)
   box(0,-.135,.026,.146,.019,.011,active?0xc07a17:metal)
  })
  lever.position.set(x,1.487,.232)
  if(active)object=lever
 })
 const snap=batch(object,box=>box(0,-.056,.045,.096,.047,.009,green,-2))
 // The safety flap flutters as the rain reaches the exposed seam.
 const flap=batch(object,box=>{
  box(0,-.183,0,.146,.09,.023,amber,-2)
  for(let i=-1;i<=1;i++)box(.042*i,-.186,.013,.018,.074,.004,ink,-1,0,-.37)
 })
 return {object,focus:[0,-.062,.038],tick(u,v,ok){
  object.rotation.x=(-.74+.22*Math.sin(u*13))*(1-v)
  flap.rotation.x=.18*Math.sin(u*18)
  flap.visible=!ok
  snap.visible=ok
 }}
}

const fixtures={3:trolley,4:rack,8:coach,10:scanner,11:satchel}
const parts={3:envelope,4:freight,8:handoff,10:audit,11:clasp}
function setup(scene,m){
 const root=new T.Group()
 scene.add(root)
 fixtures[m](root)
 const rig={root,parts:new Map(),c:new T.PerspectiveCamera(57,1,.055,90)}
 scenes.set(scene,rig)
 return rig
}
// Camera heights, work surface depth, frame width and minimum frame height.
// The camera tracks the cart rather than attaching any object to the lens.
const frames={
 3:[1.565,.226,1.101,.826],
 4:[1.459,.126,1.54,1.18],
 8:[1.101,.617,1.68,1.42],
 10:[1.523,.098,.788,.833],
 11:[1.432,.269,1.099,.868]
}
function closeup(world,rig,s,still){
 const {m,t}=s,{root,c}=rig,scene=world.scene
 const [x,,z]=at(s,t),[X,,Z]=at(s,t+1)
 const yaw=Math.atan2(x-X,z-Z)
 const walk=still?0:Math.sin(t*1.19)
 root.position.set(x-1.93*Math.sin(yaw),0,z-1.93*Math.cos(yaw))
 root.rotation.set(0,yaw,0)
 const [y,depth,w,h]=frames[m]
 const size=Math.max(h,w/(world.c?.aspect||1))
 const distance=Math.max(.989,size*.737)
 const angle=m===8?.244:m===4?.193:.092
 c.aspect=world.c?.aspect||1
 c.fov=Math.atan(size/(2*distance))*360/Math.PI
 c.updateProjectionMatrix()
 c.position.copy(root.localToWorld(new T.Vector3(walk*.107,y+distance*angle,depth+distance)))
 c.lookAt(root.localToWorld(new T.Vector3(0,y,depth)))
 c.rotateZ((m===11?.035:.01)*walk)
 c.updateMatrixWorld()
 world.cut={scene,c}
 world.r?.render(scene,c)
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
  let r=rig.parts.get(p.serial)
  if(!r){
   const g=new T.Group()
   root.add(g)
   r={...parts[m](g,p),g}
   rig.parts.set(p.serial,r)
  }
  if(rig.live!==r){
   if(rig.live)rig.live.g.visible=false
   rig.live=r
  }
  r.p=p
  r.hit=null
 }
 const r=rig.live
 if(!r||t<r.p.birth||t>=r.p.end){
  root.visible=false
  return []
 }
 root.visible=true
 const {birth,end,serial}=r.p
 const ok=r.hit!=null
 const u=still?.45:clamp(((ok?r.hit:t)-birth)/(end-birth))
 const v=ok?ease((t-r.hit)/(still?.14:.46)):0
 const q=rand(s.seed||0,serial+35*m)<.5?-1:1
 r.g.visible=true
 r.tick(u,v,ok,q,s)
 if(ok&&!still&&(m===8||m===3))r.object.rotateZ(-r.twist*Math.sin(Math.PI*v))
 root.updateMatrixWorld(true)
 closeup(world,rig,s,still)
 if(!p)return []
 return [r,...(r.others||[])].map(({object,focus},k)=>({
  ...p,object,wrong:k!==0,focus:object.localToWorld(new T.Vector3(...focus))
 }))
}
export function react(world,s,p,ok){
 const r=scenes.get(world.scene)?.live
 if(ok&&r&&r.object===p?.object){
  r.hit=s.t
  r.twist=p.impact?clamp(r.object.worldToLocal(p.impact.clone()).x,-.22,.22):0
 }
}
