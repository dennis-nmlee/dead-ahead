// DEAD AHEAD • Original metric prop kit. Static mesh data is shared by instances.
import * as T from './three.js'

export const names = `car taxi van truck bus worker commuter courier umbrella guard streetlight bollard hydrant bench bike trafficLight bin tree
case document phone radio gate cone cart panel rope camera lifeRing toolbox lamp bag lock switch beacon drum ticket binoculars
boat tug drone airplane tram train ferry forklift container pallet crate winch crane buoy antenna windsock turbine pine palm planter luggage seat desk chair sofa fountain cabinet monitor trolley barrier sign kiosk vending fan generator stairs rack chandelier statue suitcase terminal barrierArm
badge log photo register stub carbon order manifest cassette fax audit stamp
lighthouse tetrapod fender mooring lifeRaft yacht shipStand radome controlTower tank apronTractor dockBell badge91`.split(/\s+/)
const prototypes=new Map(), materials=new Map(), geometries=new Map()
const pi=Math.PI, h=pi/2, sides=[-1,1]
const black=0x151b23, rubber=0x20242a, steel=0x8192a1, chrome=0xc7d4d9, white=0xf0efdf, cream=0xd8c6a5, orange=0xe95b28, brass=0xc79b56, gold=0xffc03b, red=0xb6232b, navy=0x23374b, teal=0x1a737d, glass=0x193244, wood=0x87513b, bark=0x50443d, green=0x3c7159
const aqua='#74edee', amber='#ffbd48', tail='#ff3539', light='#fffadc'
const metal=[steel,chrome,brass]
function mat(c) {
  if(!materials.has(c)) materials.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:metal.includes(c)?.65:.12,roughness:c===glass?.21:metal.includes(c)?.38:.66}))
  return materials.get(c)
}
function geo(id,fn) { if(!geometries.has(id))geometries.set(id,fn()); return geometries.get(id) }
const cube=new T.BoxGeometry(), oval=new T.SphereGeometry(1,10,7)
let g
function add(geom,c,x,y,z,w=1,t=1,d=1,rx=0,ry=0,rz=0) {
  const m=new T.Mesh(geom,mat(c))
  m.position.set(x,y,z); m.rotation.set(rx,ry,rz);m.scale.set(w,t,d)
  g.add(m);return m
}
const b=(c,x,y,z,w,t,d,rx,ry,rz)=>add(cube,c,x,y,z,w,t,d,rx,ry,rz)
const e=(c,x,y,z,w,t,d,rx,ry,rz)=>add(oval,c,x,y,z,w,t,d,rx,ry,rz)
function cyl(c,x,y,z,r,t,rt=r,rx=0,rz=0,n=12) {
  const k=Math.round(rt/r*1e4)/1e4
  return add(geo('c'+n+'-'+k,()=>new T.CylinderGeometry(k,1,1,n)),c,x,y,z,r,t,r,rx,0,rz)
}
const disk=(c,x,y,z,r,d,n)=>cyl(c,x,y,z,r,d,r,h,0,n)
function ring(c,x,y,z,r,t,rx=0,ry=0,arc=2*pi) {
  const k=t/r
  return add(geo('t'+k+':'+arc,()=>new T.TorusGeometry(1,k,7,22,arc)),c,x,y,z,r,r,r,rx,ry)
}
function rod(c,x,y,z,X,Y,Z,r,r2=r,n=8) {
  const v = new T.Vector3(X-x,Y-y,Z-z)
  const m=cyl(c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,v.length(),r2,0,0,n)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), v.normalize());return m
}
// Each station specifies height, half width, front, rear and corner cut.
function loft(c,stations) {
  const p=[],idx=[]
  for(const [y,x,f,a,k=0.08] of stations){
    const s=Math.min(k,x*.9,(f-a)*.47)
    p.push(-x+s,y,f,x-s,y,f,x,y,f-s,x,y,a+s,x-s,y,a,-x+s,y,a,-x,y,a+s,-x,y,f-s)
  }
  const end=(stations.length-1)*8
  for(let i=0;i<end;i++){
    const j=(i%8===7)?i-7:i+1
    idx.push(i,j,i+8,j,j+8,i+8)
  }
  for(let i=1;i<=6;i++)idx.push(0,i+1,i,end,end+i,end+i+1)
  const geom=new T.BufferGeometry()
  geom.setIndex(idx);geom.setAttribute('position', new T.Float32BufferAttribute(p,3))
  // Keep broad glass panes flat. A smoothed normal interpolated from the
  // pillars would bend a reflection across the centre of a windscreen.
  const body=c===glass?geom.toNonIndexed():geom
  body.computeVertexNormals();add(body,c,0,0,0)
}
function wheels(x,z,r) {
  for(const s of sides){
    const axle=(c,dx,radius,d)=>cyl(c,s*(x+dx),r,z,radius,d,radius,0,h,16)
    axle(rubber,0,r,.23);axle(steel,.012,.68*r,.224)
    axle(black,.02,.47*r,.22);axle(chrome,.026,.32*r,.223)
  }
}
function auto(name){
  const taxi=name==='taxi',van=name==='van',truck=name==='truck',bus=name==='bus'
  const c=taxi?0xe6a529:van?0xe5e4d9:bus?0x087779:truck?0xb23326:0x556d8d
  const w=bus||truck?1.24:van?1:.92, l=bus?5.5:truck?4:van?2.7:2.25
  const r=bus||truck?.48:van?.365:.326
  const y=bus||truck?1.18:van?.97:.86
  b(black,0,r,.02,w*1.89,.27,2*l-.2)
  loft(c,[[r-.05,w-.09,l-.08,-l+.06,.18],[r+.18,w,l,-l,.16],[y-.07,w,l-.06,-l+.01,.19],[y,w-.07,l-.16,-l+.045,.2]])
  wheels(w-.095,l-(bus?2.5:truck?1.22:.91),r);wheels(w-.095,-l+(bus?2.8:truck?1.43:.9),r)
  if(truck)wheels(w-.095,-l+2.56,r)
  const top=bus?3.11:truck?2.92:van?2.35:1.48
  const f=bus||truck?l-.08:van?l-.54:1.28, a=truck?1.55:bus||van?-l+.08:-1.79
  const endF=f-(bus?.09:truck?.22:van?.59:.75),endA=a+(bus||truck||van?.035:.53)
  loft(glass,[[y-.02,w-.06,f,a,.125],[top-.09,w-.15,endF,endA,.125]])
  loft(c,[[top-.09,w-.145,endF,endA,.125],[top-.025,w-.18,endF-.02,endA+.02,.15],[top,w-.24,endF-.125,endA+.08,.16]])
  for(const s of sides){
    const x=s*(w-.071),xx=s*(w-.149)
    rod(c,x,y,f-.125,xx,top-.066,endF-.125,.055)
    rod(c,x,y,a+.125,xx,top-.066,endA+.125,.08)
    for(let z=a+(bus?1.35:van?3:1.45);z<f-.4;z+=bus?1.29:1.8)rod(black,x,y,z,xx,top-.06,z,.065)
    b(chrome,s*(w-.055),y-.026,(f+a)/2,.04,.04,f-a-.21)
    b(c,s*w,y+.09,f-.31,.32,.094,.15)
    b(black,s*(w+.114),y+.09,f-.31,.124,.115,.19)
    b(steel,s*w,y-.15,van?.68:truck?2.16:bus?3.03:-.09,.035,.044,.21)
    b(light,s*(w-.315),r+.31,l-.024,.345,.129,.083)
    b(tail,s*(w-.31),r+.277,-l+.015,.37,.18,.058)
    b(amber,s*(w-.105),r+.31,l-.076,.105,.09,.065)
    if(van)b(c,s*(w-.127),(top+y)/2,-.94,.12,top-y,3.19,0,0,s*.063)
  }
  // Shadow mask under the roof, paired rain wipers and rear hatch fittings.
  const height=top-.07-y,slope=(f-endF)/height
  b(black,0,top-.185,endF+.096*slope+.006,(w-.25)*2,.166,.021,-Math.atan(slope))
  for(const s of sides){
    const x=s*(w-.235)*.49
    rod(black,x-.28,y+.032,f-.052*slope+.019,x+.268,y+.144,f-.164*slope+.019,.015,.015,5)
    rod(black,x-.2,y,f-.02*slope+.012,x+.03,y+.09,f-.11*slope+.016,.012,.012,5)
    b(black,s*(w-.312),r+.275,-l+.023,.435,.216,.037)
    b(white,s*(w-.244),r+.281,-l-.014,.152,.045,.015)
    b(chrome,s*(w+.109),y+.09,f-.407,.1,.077,.011)
    b(rubber,s*w,y-.318,0,.02,.066,1.29*l)
    if(van){
      b(teal,s*(w-.036),1.45,-.939,.028,.176,3.17,0,0,s*.063)
      b(gold,s*(w-.025),1.273,-.939,.026,.065,3.17,0,0,s*.063)
      b(steel,s*(w-.058),1.864,-.94,.022,.03,3.14,0,0,s*.063)
      b(c,s*.435,1.606,-l+.073,.845,1.36,.109)
      b(black,s*.443,1.796,-l+.01,.689,.666,.044)
      b(glass,s*.443,1.8,-l-.017,.63,.591,.023)
      b(teal,s*.425,1.286,-l+.01,.82,.147,.04)
      b(black,s*.382,1.08,-l,.207,.078,.022)
    }
    if(truck){
      b(steel,s*1.163,2.167,-4.003,.096,2.74,.041)
      for(const y of [1.42,2.12,2.94]){
        b(steel,s*1.054,y,-4.004,.275,.095,.052)
        b(rubber,s*.583,y,-4.02,.084,.121,.042)
      }
    }
  }
  b(tail,0,top-.073,endA-.005,.37,.036,.028)
  b(black,0,r+.051,-l+.005,1.67*w,.124,.07)
  if(!truck&&!van){
    for(let i=1;i<5;i++){
      const t=i/5
      b(0x344a58,0,y-.02+t*height,a+(endA-a)*t-.003,(w-.276)*2,.011,.008)
    }
  }
  b(black,0,r+.28,l-.018,w*.85,.227,.061)
  for(let j=0;j<3;j++)b(steel,0,r+.208+j*.075,l+.016,w*.8,.012,.018)
  b(chrome,0,r+.044,l,w*1.75,.077,.08)
  for(const s of sides)b(white,0,r+.075,s*(l+.043),.445,.115,.024)
  if(taxi){b(black,0,top+.025,-.02,.67,.06,.29);b(amber,0,top+.116,-.02,.58,.15,.22)
    for(const s of sides)b(black,w*s,y-.24,0,.027,.165,3.42)
  }
  if(truck){
    b(0xced0c5,0,2.16,-1.29,2.48,2.81,5.39)
    for(const s of sides){
      for(let i=0;i<6;i++) b(steel,1.245*s,2.16,-3.89+i*1.04,.04,2.79,.063)
      b(red,1.264*s,1.29,-1.29,.02,.13,5.32)
      b(chrome,.58*s,2.2,-4,.06,2.66,.056)
    }
  }
  if(bus){ b(cream,0,3.19,-1,1.72,.22,5.6);b(black,0,2.77,l-.113,2.18,.38,.119)
    for(let j=0;j<5;j++)b(amber,-.48+j*.23,2.77,l-.05,.16,.16,.02)
    for(const s of sides){b(white,s*w,.887,0,.029,.09,10.54);b(c,s*(w-.074),1.66,0,.076,.114,10.64)}
  }
}
function person(name){
  const rain=name==='umbrella', work=name==='worker',guard=name==='guard',deliver=name==='courier'
  const skin=work?0x9b6043:guard?0xb37856:deliver?0xd49773:0xcd916b
  const coat=work?orange:guard?navy:rain?0x753957:deliver?0xc98e19:0x455263
  const pants=work?0x3c4848:guard?0x1a293b:0x283043
  const hair=work?0x392518:guard?0x52453a:0x231d23
  const step=guard?.04:work?.11:.19
  for(const s of sides){
    const k=s*step, x=.105*s
    e(black,x,.068,k+.046,.075,.067,.152)
    rod(pants,x,.12,k,x,.49,k*.45+.055,.067,.092)
    rod(pants,x,.474,k*.45+.055,x,.911,0,.094,.114)
    e(pants,x,.493,k*.45+.055,.09,.089,.1)
    if(work)cyl(chrome,x,.24,k*.86,.078,.05)
  }
  e(pants,0,.881,0,.207,.15,.131)
  loft(coat,[[.81,.22,.148,-.142],[1.02,.188,.142,-.138],[1.321,.23,.148,-.123],[1.423,.199,.09,-.092],[1.458,.085,.069,-.077]])
  b(black,0,1.124,.144,.016,.57,.011)
  // Jacket collar, zip, flap pockets and a clipped pass.
  cyl(pants,0,1.435,0,.118,.075,.092)
  b(steel,0,1.34,.142,.025,.046,.013)
  for(const s of sides){
    b(pants,s*.096,.942,.144,.104,.022,.017,0,0,s*.28)
    b(black,s*.106,.034,s*step+.047,.133,.019,.247)
    if(work||guard)b(work?chrome:0x3e495b,s*.11,1.219,-.131,.053,.334,.022)
  }
  b(cream,-.085,1.216,.151,.073,.081,.012)
  b(teal,-.085,1.245,.159,.071,.021,.008)
  b(steel,-.086,1.204,.16,.046,.013,.007)
  if(work||guard) {
    for(const s of sides) b(work?chrome:0x3e495b,s*.115,1.219,.141,.06,.36,.015)
    b(work?chrome:black,0,1.012,0,.393,.065,.305)
  }
  if(deliver){
    b(black,0,1.15,-.235,.421,.468,.265);b(orange,0,1.196,-.25,.435,.156,.266)
    b(chrome,0,1.3,-.369,.385,.028,.012)
    for(const s of sides){
      b(rubber,s*.159,1.144,-.368,.029,.435,.019)
      b(steel,s*.159,1.108,-.377,.047,.056,.012)
    }
    for(const s of sides) rod(black,s*.156,1.4,.098,s*.163,1.07,.138,.031)
  }
  for(const s of sides) {
    const x=.25*s, z=-s*step
    const reach=rain&&s>0
    const ax=reach?.137:guard?.06:x,ay=reach?1.275:guard?1:.825,az=reach?.264:guard?.198:z+.115
    e(coat,x*.85,1.319,0,.096,.095,.108)
    rod(coat,x*.85,1.33,0,x,1.085,z*.5,.095,.074)
    e(coat,x,1.085,z*.5,.074,.076,.074)
    rod(coat,x,1.085,z*.5,ax,ay,az,.076,.062)
    e(skin,ax,ay-.034,az,.056,.076,.061)
  }
  cyl(skin,0,1.464,0,.071,.148)
  e(skin,0,1.597,.025,.11,.145,.115);e(hair,0,1.648,-.015,.119,.121,.125)
  for(const s of sides){
    e(skin,s*.106,1.588,.022,.021,.033,.019)
    e(hair,s*.041,1.609,.129,.012,.008,.008)
    b(hair,s*.044,1.629,.126,.043,.009,.011,0,0,-.056*s)
    if(rain||deliver)e(hair,s*.098,1.555,-.02,.038,.143,.101)
  }
  b(0x814537,0,1.544,.131,.05,.008,.009)
  e(skin,0,1.58,.136,.019,.025,.023)
  if(work||guard) {
    e(work?gold:navy,0,1.712,0,.145,.105,.146)
    cyl(work?cream:steel,0,1.708,0,.146,.02,.145)
    b(work?gold:brass,0,1.742,.138,.056,.058,.012,.15)
    e(work?gold:black,0,1.681,.052,.155,.024,.19)
  }
  if(rain){
    cyl(steel,.137,1.607,.264,.014,.83)
    cyl(0x95435c,.137,1.938,.12,.574,.175,.19,0,0,10)
    cyl(0xc7606b,.137,2.044,.12,.202,.046,.015,0,0,10)
    cyl(black,.137,2.072,.12,.021,.037)
  }
}
// Wind-shaped crown. A darker faceted core supports small sprays around
// the silhouette. Foliage shares the parent tree's single instance draw.
function sprays(x,y,z,n){
 let a=(n+1)*77479
 const next=()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296)
 const group=[[],[],[]]
 for(let i=0;i<33;i++){
  const angle=i*2.39996,height=next()*1.96-.89
  const r=Math.sqrt(1-Math.min(.99,height*height))*(.71+.57*next())
  const u=Math.cos(angle),v=Math.sin(angle),w=.16+.19*next(),s=.23+.33*next()
  const X=x+r*u,Y=y+height*1.05,Z=z+r*v,dx=.32*u,dz=.32*v
  const leaves=group[Math.min(2,Math.max(0,Math.floor(1+height*1.43+next()*.83)))]
  leaves.push(X-dx,Y-s*.48,Z-dz,X-w*v,Y,Z+w*u,X+dx,Y+s*.6,Z+dz,
   X-dx,Y-s*.48,Z-dz,X+dx,Y+s*.6,Z+dz,X+w*v,Y+.095,Z-w*u)
 }
 for(const [i,verts] of group.entries()){
  if(!verts.length)continue
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals()
  add(geo,[0x2d4532,0x5a7937,0x94a84d][i],0,0,0)
 }
}
function street(name){
  if(name==='streetlight'){
    cyl(black,0,.43,0,.141,.86,.105);cyl(steel,0,2.94,0,.09,5.17,.055)
    rod(steel,0,5.04,0,0,5.54,.74,.061);b(black,0,5.553,.812,.344,.124,1.05)
    b(light,0,5.475,.897,.311,.047,.802)
  }else if(name==='bollard'){
    cyl(black,0,.41,0,.092,.82);cyl(steel,0,.843,0,.1,.065)
    for(let i=0;i<2;i++)cyl(gold,0,.55+.132*i,0,.096,.07)
  }else if(name==='hydrant'){
    cyl(red,0,.416,0,.15,.83);cyl(black,0,.051,0,.22,.102);e(red,0,.793,0,.155,.14,.155)
    cyl(steel,0,.937,0,.062,.087,.062,0,0,6);cyl(red,0,.568,0,.121,.561,.121,0,h)
    disk(red,0,.385,.115,.103,.264);disk(brass,0,.385,.271,.072,.08,6)
  }else if(name==='bench'){
    for(const s of sides){
      b(black,s*.78,.23,0,.089,.46,.489);b(steel,s*.78,.617,-.23,.067,.611,.07,-.15)
      b(black,s*.78,.592,0,.074,.054,.49);b(black,s*.78,.519,.208,.065,.16,.046)
    }
    for(let i=0;i<4;i++)b(wood,0,.441,-.18+.124*i,1.87,.064,.106)
    for(let i=0;i<3;i++)b(wood,0,.596+.124*i,-.204-.019*i,1.87,.105,.051,-.15)
  }else if(name==='bike'){
    for(const s of sides){
      ring(rubber,0,.33,s*.55,.305,.025,0,h);ring(steel,0,.33,s*.55,.283,.009,0,h)
      for(let j=0;j<5;j++)rod(steel,0,.33,s*.55,0,.33+Math.cos(j*1.256)*.29,s*.55+Math.sin(j*1.256)*.29,.005)
      rod(teal,0,.33,s*.55,0,.301,0,.023)
      rod(teal,0,.33,s*.55,0,.771,s*.314,.024)
      rod(teal,0,.771,s*.314,0,.3,0,.026)
    }
    rod(teal,0,.77,-.313,0,.77,.313,.024)
    rod(steel,0,.77,.313,0,1.05,.247,.021)
    b(black,0,1.053,.25,.585,.041,.049)
    b(black,0,.813,-.315,.142,.067,.245)
  }else if(name==='trafficLight'){
    cyl(steel,0,1.63,0,.066,3.26)
    b(black,0,3.12,.113,.43,1.141,.29)
    ;[0x294943,0x584029,tail].forEach((c,i)=>{disk(c,0,2.77+.35*i,.269,.145,.047);b(black,0,2.927+.35*i,.326,.305,.036,.258)})
  }else if(name==='bin'){
    cyl(black,0,.47,0,.267,.94,.316,0,0,10);cyl(steel,0,.87,0,.322,.066)
    cyl(green,0,.954,0,.34,.102,.258);cyl(black,0,1.01,0,.189,.022)
  }else if(name==='tree'){
    cyl(bark,0,1.72,0,.209,3.44,.099)
    for(let j=0;j<7;j++){
      const x=Math.sin(j*2.4)*1.08,z=Math.cos(j*2.4)*1.08,y=3.03+j*.351
      rod(bark,0,1.83+j*.24,0,x,y,z,.103,.043)
      const crown=geo('foliage',()=>new T.IcosahedronGeometry(1,0))
      add(crown,[0x233f2f,0x31563c,0x526635][j%3],x,y,z,.989,1.05,.977,0,j*1.1,.25)
      sprays(x,y,z,j)
    }
    add(geo("foliage",()=>new T.IcosahedronGeometry(1,0)),0x647934,0,5.47,0,1.14,.95,1.07);sprays(0,5.67,0,8)
  }
}
export function model(name){
  if(prototypes.has(name)) return prototypes.get(name).clone()
  const i=names.indexOf(name)
  if(i<0)throw Error('Unknown prop: '+name)
  g=new T.Group();g.name=name
  if(i<5)auto(name)
  else if(i<10)person(name)
  else if(i<18)street(name)
  else if(i<38)interactive(name)
  else environment(name)
  prototypes.set(name,g)
  return g.clone()
}

function handle(c,x,y,z,w,t,r) {
  for(const s of sides) cyl(c,x+s*w/2,y+t/2,z,r,t)
  cyl(c,x,y+t,z,r*1.4,w+r*2,r*1.4,0,h)
}
function castors(x,r,z=0) {
  for(const s of sides) {
    cyl(black,x*s,r,z,r,r*.9,r,0,h)
    cyl(steel,x*s,r,z,r*.55,r,r*.55,0,h)
  }
}
function interactive(name) {
  switch(name) {
  case 'case':
    loft(0xde5828,[[0,.239,.088,-.088,.011],[.027,.254,.098,-.098,.011],[.321,.254,.098,-.098,.011],[.348,.239,.088,-.088,.011]])
    for(const s of sides){
      for(const y of [.061,.279]){
        b(0xab3e21,0,y,s*.098,.415,.018,s===1?.016:.007)
        b(0xfd8143,0,y+.01,s*.099,.402,.009,.007)
      }
      b(steel,s*.081,.355,0,.04,.022,.048)
      b(rubber,s*.251,.17,0,.009,.302,.012)
      b(black,s*.183,.173,0,.036,.35,.205)
      b(steel,s*.183,.302,.109,.052,.066,.024)
      b(black,s*.183,.303,.122,.023,.031,.01)
      for(const y of [.026,.32]) b(rubber,s*.23,y,0,.057,.053,.202)
    }
    b(cream,0,.187,.099,.219,.124,.009)
    b(black,0,.214,.105,.164,.021,.004)
    for(let j=0;j<8;j++)b(black,-.078+j*.022,.165,.105,j%3===0?.015:.007,.032,.004)
    handle(black,0,.351,0,.161,.056,.014)
    break
  case 'document':
    b(wood,0,.166,0,.247,.33,.018)
    b(white,0,.163,.014,.224,.309,.012)
    b(teal,-.016,.266,.022,.141,.024,.004)
    b(steel,0,.314,.023,.115,.034,.016)
    b(rubber,0,.314,.03,.079,.01,.002)
    b(0x35669e,-.045,.076,.024,.079,.009,.004,0,0,.21)
    b(0x35669e,-.042,.078,.024,.034,.009,.004,0,0,-.5)
    ring(red,.059,.071,.025,.034,.004)
    for(let j=0;j<7;j++) b(navy,-.006,.225-j*.019,.022,j%3===1?.113:.176,.006,.003)
    break
  case 'phone':
    loft(black,[[0,.034,.006,-.006,.003],[.008,.039,.006,-.006,.003],[.15,.039,.006,-.006,.003],[.158,.034,.006,-.006,.003]])
    b(steel,0,.077,0,.078,.139,.009)
    b(navy,0,.076,-.005,.072,.136,.0023)
    for(const y of [.116,.134])disk(chrome,-.021,y,-.0056,.008,.00142)
    for(const y of [.116,.134])disk(glass,-.021,y,-.0059,.005,.001)
    b(0x126476,0,.079,.006,.071,.133,.002)
    b(steel,0,.151,.006,.021,.002,.002)
    disk(aqua,0,.11,.007,.016,.003); disk(teal,0,.115,.009,.006,.002)
    e(teal,0,.101,.009,.01,.006,.001)
    for(let j=0;j<6;j++)b(light,-.019+.007*j,.068,.008,.003,.011+.007*Math.cos(j*2),.002)
    for(const s of sides)disk(s>0?'#48ffb3':tail,.016*s,.032,.009,.009,.002)
    break
  case 'radio':
    b(rubber,0,.071,0,.074,.142,.047)
    cyl(black,-.023,.197,0,.006,.119,.004)
    cyl(steel,.019,.151,0,.011,.021)
    cyl(steel,-.023,.153,0,.008,.018)
    cyl(rubber,.019,.156,0,.012,.008)
    b(aqua,0,.117,.024,.059,.021,.003)
    for(let j=0;j<4;j++)b(navy,-.021+.005*j,.114+.001*j,.026,.003,.005+.002*j,.002)
    b(navy,.013,.117,.026,.023,.008,.002)
    for(let i=0;i<6;i++)b(steel,0,.092-.008*i,.025,.055,.003,.005)
    for(let j=0;j<3;j++)b([orange,chrome,amber][j],-.02+j*.02,.027,.026,.013,.014,.006)
    b(orange,-.038,.095,0,.009,.037,.026)
    break
  case 'gate':
    for(const s of sides){
      b(steel,s*1.91,1.206,0,.164,2.412,.211)
      cyl(amber,s*1.91,2.491,0,.084,.16)
      for(let j=0;j<6;j++)b(navy,s*(.104+.297*j),1.052,0,.066,1.93,.061)
      rod(steel,s*.08,1.978,0,s*1.792,.153,0,.044)
    }
    for(const y of [.135,1.054,1.988]) b(black,0,y,0,3.76,.131,.107)
    b(gold,0,1.17,.058,.662,.637,.057);disk(red,0,1.17,.102,.272,.04)
    b(white,0,1.17,.127,.406,.098,.02)
    break
  case 'cone':
    b(rubber,0,.033,0,.423,.066,.423)
    cyl(orange,0,.379,0,.179,.627,.034)
    for(let j=0;j<2;j++)cyl(white,0,.282+.211*j,0,.145-.049*j,.103,.121-.049*j)
    cyl(black,0,.692,0,.022,.006)
    break
  case 'cart':
    for(const s of sides)castors(.296,.082,s*.386)
    b(steel,0,.166,0,.681,.091,.997)
    handle(black,0,.208,-.464,.562,.773,.023)
    b(orange,0,.238,0,.705,.082,1.02)
    for(const s of sides){
      b(cream,s*.159,.443,0,.297,.331,.698)
      b(wood,s*.159,.608,0,.052,.008,.698)
    }
    b(0xb58352,-.03,.762,-.095,.497,.304,.39)
    b(cream,-.03,.91,-.095,.061,.011,.39)
    break
  case 'panel':
    b(steel,0,.375,0,.566,.75,.18)
    b(navy,0,.38,.093,.509,.701,.05)
    b(aqua,0,.552,.12,.416,.241,.011)
    for(let j=0;j<9;j++) b(teal,-.153+j*.037,.5,.126,.018,.044+Math.sin(j*.735)**2*.119,.004)
    for(let j=0;j<3;j++){
      disk(black,-.139+j*.139,.315,.121,.056,.035)
      disk([tail,amber,aqua][j],-.139+j*.139,.315,.14,.038,.019)
    }
    for(let j=0;j<3;j++)b(steel,0,.112+.031*j,.119,.381,.011,.011)
    break
  case 'rope':
    for(let j=0;j<5;j++)ring(j%2?brass:cream,0,.245,-.078+j*.039,.218,.026)
    for(const s of sides)b(red,0,.245+s*.215,0,.087,.063,.221)
    rod(cream,.221,.245,.076,.311,.019,.116,.025)
    rod(orange,.29,.072,.109,.311,.019,.116,.027)
    break
  case 'camera':
    b(rubber,0,.062,0,.177,.119,.068)
    b(chrome,0,.108,0,.182,.025,.072)
    b(black,-.067,.058,.025,.044,.113,.066)
    b(black,.012,.127,0,.071,.043,.055)
    b(light,.012,.133,.03,.056,.013,.006)
    cyl(orange,-.064,.125,0,.014,.012)
    disk(black,.017,.061,.067,.053,.08,20)
    disk(steel,.017,.061,.095,.055,.017,20)
    disk(teal,.017,.061,.11,.041,.009,20)
    disk(glass,.017,.061,.115,.033,.008,20)
    disk(aqua,.003,.073,.121,.009,.003)
    break
  case 'lifeRing':
    ring(orange,0,.384,0,.281,.091)
    ring(cream,0,.386,0,.377,.011)
    for(let j=0;j<4;j++)ring(white,0,.384,0,.281,.094,0,0,.373).rotation.z=j*h-.186
    break
  case 'toolbox':
    b(red,0,.092,0,.497,.184,.251)
    b(black,0,.179,0,.504,.021,.261)
    loft(orange,[[.189,.249,.127,-.127,.012],[.245,.209,.095,-.095,.011]])
    handle(black,0,.24,0,.176,.053,.014)
    for(const s of sides)b(chrome,s*.157,.177,.129,.05,.089,.022)
    b(white,0,.112,.128,.113,.029,.007);b(white,0,.112,.128,.029,.113,.007)
    break
  case 'lamp':
    cyl(black,0,.028,0,.12,.056,.098)
    cyl(brass,0,.187,0,.021,.271)
    cyl(light,0,.376,0,.151,.166,.089,0,0,18)
    cyl(brass,0,.302,0,.152,.019,.148,0,0,18);cyl(brass,0,.462,0,.09,.014)
    break
  case 'bag':
    e(teal,0,.186,0,.246,.186,.175)
    b(navy,0,.131,0,.405,.207,.274)
    b(orange,0,.152,.149,.278,.152,.065)
    b(black,0,.19,.186,.248,.014,.013)
    for(const s of sides)ring(black,0,.295,s*.081,.093,.014,0,0,pi)
    break
  case 'lock':
    ring(chrome,0,.116,0,.045,.012,0,0,pi)
    for(const s of sides)cyl(chrome,.045*s,.096,0,.012,.042)
    b(brass,0,.045,0,.133,.09,.06)
    disk(black,0,.052,.031,.014,.006);b(black,0,.037,.032,.015,.027,.005)
    break
  case 'switch':
    b(gold,0,.142,0,.221,.284,.058)
    b(black,0,.142,.031,.127,.213,.023)
    disk(steel,0,.142,.05,.045,.039)
    rod(chrome,0,.142,.052,0,.21,.135,.017)
    e(red,0,.213,.137,.036,.045,.038)
    for(const s of sides)for(const j of sides)disk(steel,.083*s,.142+.113*j,.033,.012,.009)
    break
  case 'beacon':
    cyl(black,0,.037,0,.134,.074,.128,0,0,16)
    cyl(steel,0,.077,0,.121,.021)
    cyl(orange,0,.158,0,.11,.151,.096);e(orange,0,.226,0,.097,.052,.097)
    for(let j=0;j<3;j++)cyl(amber,0,.123+.043*j,0,.111-j*.004,.023)
    break
  case 'drum':
    cyl(0xb44024,0,.438,0,.29,.876,.29,0,0,18)
    for(const y of [.015,.292,.584,.864])cyl(steel,0,y,0,.302,.029,.302,0,0,18)
    cyl(brass,.166,.888,0,.048,.026)
    b(white,0,.441,.287,.165,.165,.017,0,0,pi/4)
    b(black,0,.465,.299,.021,.081,.009);disk(black,0,.396,.299,.013,.009)
    break
  case 'ticket':
    b(cream,0,.047,0,.203,.094,.006)
    b(red,0,.079,.004,.203,.024,.004)
    for(let j=0;j<9;j++)b(navy,-.089+j*.009,.035,.004,j%2?.005:.002,.039,.004)
    b(navy,.035,.047,.004,.061,.009,.003)
    b(navy,.022,.027,.004,.036,.006,.003)
    for(let j=0;j<7;j++)b(navy,.077,.007+j*.013,.004,.003,.007,.003)
    break
  case 'binoculars':
    for(const s of sides){
      const x=s*.061
      disk(black,x,.052,.025,.052,.115)
      disk(steel,x,.052,.074,.053,.012)
      disk(teal,x,.052,.084,.043,.009);disk(glass,x,.052,.089,.034,.006)
      disk(aqua,x-.014,.069,.093,.009,.002)
      disk(rubber,x,.052,-.064,.032,.072)
    }
    b(black,0,.052,-.01,.148,.045,.079);disk(steel,0,.052,-.031,.024,.042)
    break
  }
}

function ship(name){
  const ferry=name==='ferry', tug=name==='tug', w=ferry?4.86:tug?3.06:1.41, l=ferry?18:tug?8.72:4.26, d=ferry?2.12:tug?1.83:.87
  const c=ferry?white:tug?0x1c3537:navy
  loft(c,[[0,w*.843,l*.69,-l*.93,w*.31],[d*.84,w,l,-l,w*.61],[d,w,l,-l,w*.61]])
  loft(ferry?teal:tug?orange:chrome,[[d*.781,w*1.006,l+.02,-l-.02,w*.615],[d*.912,w*1.006,l+.02,-l-.02,w*.615]])
  loft(cream,[[d,w,l,-l,w*.61],[d+.084,w,l,-l,w*.61]])
  const rear=-l*(ferry?.74:.42), front=l*(ferry?.62:.31)
  const deck=(bottom,t,f,a,x,windows)=>{
    b(white,0,bottom+t*.25,(f+a)/2,x*2,t*.5,f-a)
    b(glass,0,bottom+t*.743,(f+a)/2,x*1.92,t*.525,f-a-.09)
    b(white,0,bottom+t,(f+a)/2,x*2+.21,.167,f-a+.31)
    for(const s of sides){
      for(let j=0;j<=windows;j++) b(white,s*x*.953,bottom+t*.761,a+.104+(f-a-.208)*j/windows,.145,t*.504,.198)
      for(let i=-1;i<=1;i++)b(white,x*i*.526,bottom+t*.757,s>0?f-.048:a+.048,.135,t*.5,.144)
    }
  }
  const t=ferry?2.75:tug?2.28:1.56
  deck(d+.08,t,front,rear,w*.861,ferry?13:tug?4:2)
  if(tug||ferry)deck(d+t+.08,t*.902,front+.18,front-l*.52,w*.776,ferry?5:2)
  if(name==='boat'){
   // Pilot launch. Lifted rubbing strake, rack, perimeter grab line,
   // radio whips, mooring horns and outboard glazing with separate seals.
   const top=d+t+.08
   for(const s of sides){
    const x=s*1.227
    for(const z of [-1.68,-.275,1.15]){
     rod(chrome,x,top+.013,z,x,top+.196,z,.026)
     cyl(black,x,top+.033,z,.054,.056)
    }
    rod(steel,x,top+.196,-1.68,x,top+.196,1.15,.024)
    rod(black,s*1.42,.779,-3.37,s*1.42,.779,3.37,.071)
    b(teal,x,1.48,-.221,.035,.112,3.11)
    b(black,x,1.643,-.221,.042,.067,3.11)
    for(const z of [-2.92,-.75,.26,2.31]){
     rod(cream,s*1.32,1.54,z,s*1.53,1.14,z+.019,.019)
     rod(navy,s*1.53,1.14,z+.019,s*1.55,.38,z+.055,.109,.087)
     cyl(white,s*1.53,1.06,z+.025,.12,.067)
    }
    for(const z of [-3.45,3.45]){
     cyl(black,s*.927,1.012,z,.112,.138)
     rod(steel,s*.756,1.091,z,s*1.091,1.091,z,.044)
    }
    b(black,0,1.62,s<0?rear:front,2.36,.071,.063)
    rod(black,.59*s,top+.17,-.88,.61*s,top+1.51,-1.1,.016)
    cyl(steel,.59*s,top+.09,-.88,.072,.22)
    b(gold,s*1.1,top-.093,-1.92,.163,.067,.034)
    for(let j=0;j<2;j++)rod(black,s*(.19+j*.66),2.37,rear-.041,s*(-.03+j*.66),1.763,rear-.062,.016)
   }
   b(black,0,top+.162,-.324,.65,.247,.54)
   cyl(cream,0,top+.395,-.324,.367,.261,.329)
   cyl(navy,0,top+.365,-.324,.369,.026)
   for(let j=0;j<5;j++)b(black,-.64+j*.093,1.21,rear-.017,.035,.169,.031)
  }
  const top=d+t*(tug||ferry?1.902:1)+.08
  for(const s of sides){
    if(tug||ferry){
      cyl(tug?red:navy,s*w*.558,d+t+.41,rear+l*.116,l*.06,t*1.245)
      cyl(black,s*w*.558,d+t*1.62+.41,rear+l*.116,l*.062,.33)
    }
    if(tug) for(let j=0;j<5;j++)ring(rubber,s*w,d*.613,-5.99+j*2.99,.558,.172,0,h)
    const y=d+(tug||ferry?.96:.67)
    rod(steel,s*w*.932,y,-l*.76,s*w*.932,y,l*.73,.036)
    for(let j=0;j<=6;j++)cyl(steel,s*w*.932,(y+d)/2,-l*.76+j*l*.248,.029,y-d)
    disk(light,s*w*.45,d*.54,l*(ferry?.907:tug?.892:.87),.13,.11)
    cyl(s>0?'#51ff82':tail,s*w*.709,top+.151,front-.28,.082,.167)
  }
  cyl(steel,0,top+.886,front-.83,.092,1.93,.042)
  b(black,0,top+1.328,front-.83,w*.68,.187,.12)
  cyl(light,0,top+1.862,front-.83,.09,.177)
}
function rail(name) {
  const tram=name==='tram', c=tram?0x8b3532:0xc7cbc6,w=tram?1.18:1.47,l=tram?6.42:10.35
  const y=tram?3.35:3.86
  for(const s of sides) {
    for(const dz of [-.84,.84])wheels(.768,s*(l-2.41+dz),.375)
    b(black,0,.49,s*(l-2.41),1.93,.399,3.21)
  }
  b(black,0,.457,0,1.92,.412,2*l-3.227)
  loft(c,[[.63,w-.093,l-.14,-l+.14,.331],[1.29,w,l,-l,.336],[1.788,w,l,-l,.336]])
  loft(glass,[[1.788,w,l,-l,.336],[y-.37,w-.09,l-.486,-l+.486,.318]])
  loft(c,[[y-.371,w-.09,l-.486,-l+.486,.318],[y-.092,w-.11,l-.569,-l+.569,.345],[y,w-.391,l-.84,-l+.84,.292]])
  b(steel,0,y+.127,0,w*1.424,.297,2*l-4)
  for(const s of sides){
    b(tram?cream:teal,s*w,1.36,0,.043,.316,2*l-.62)
    for(let i=0;i<(tram?8:12);i++){
      const z=-(l-.92)+i*(2*l-1.84)/(tram?7:11)
      const door=i===1||i===(tram?6:10)
      const x=s*(w-.034)
      b(door?steel:c,x,door?1.969:(1.788+y-.37)/2,z,.138,door?2.323:y-2.149,door?1.151:.133)
      if(door){
        b(black,x+s*.072,1.975,z,.014,2.324,.024)
        for(const f of sides)b(glass,x+s*.082,2.342,z+f*.272,.019,.961,.412)
      }
    }
    for(const j of sides) b(light,w*.538*j,1.36,s*l,.328,.158,.077)
    b(amber,0,y-.24,s*(l-.5),1.043,.167,.063)
    rod(steel,0,1.77,s*l,0,y-.36,s*(l-.48),.039)
  }
  // Recessed vestibule steps, inter-car hoses and destination lamps.
  for(const s of sides){
   for(const z of [-1,1]){
    const end=z*(l-.92-(2*l-1.84)/(tram?7:11))
    b(black,s*(w-.022),.69,end,.13,.26,1.48)
    b(steel,s*w,.66,end,.22,.058,1.39)
    b(gold,s*(w+.11),.68,end,.032,.037,1.37)
    b(gold,s*(w+.065),2.73,end,.02,.036,1.06)
    b(steel,s*(w+.051),1.22,end,.018,.25,.89)
   }
   b(black,0,.85,s*l,.71,.38,.11)
   b(steel,0,.8,s*(l+.13),.41,.24,.36)
   for(let i=0;i<4;i++)b(black,s*(w-.016),1.11-i*.07,0,.047,.028,5.2)
   b(black,s*(w-.075),y-.452,0,.053,.052,l*2-1.38)
  }
  if(tram){
    rod(black,0,y+.25,-3.29,0,y+.85,-4.89,.054)
    rod(black,0,y+.85,-4.89,0,y+1.49,-3.32,.054)
    b(steel,0,y+1.49,-3.32,1.827,.076,.066)
  }
}
function aerial(name) {
  if(name==='drone'){
    loft(white,[[.103,.104,.146,-.164,.032],[.165,.145,.209,-.19,.044],[.229,.126,.167,-.169,.037]])
    for(const s of sides){
      for(const j of sides){
        const x=.323*s,z=.281*j
        rod(black,.103*s,.17,.069*j,x,.214,z,.038,.023)
        cyl(steel,x,.226,z,.056,.091)
        cyl(orange,x,.274,z,.052,.027)
        b(black,x,.295,z,.423,.014,.043,0,s*.661*j)
        cyl(s<0?tail:aqua,x,.172,z,.037,.024)
        rod(steel,s*.096,.166,j*.095,s*.145,.012,j*.163,.011)
      }
      b(black,s*.145,.009,0,.029,.018,.439)
    }
    e(black,0,.073,.167,.068,.066,.072)
    disk(aqua,0,.075,.23,.039,.024);disk(glass,0,.075,.246,.029,.016)
  }else{
    // The mail jet crosses a few metres in front of the drone. Use a
    // longitudinal hull with a continuous sill, rather than an ellipsoid.
    const stations=[[-12.12,.12,2.72],[-10,.54,2.57],[-7.1,1.18,2.31],[-4.95,1.475,2.24],[5.7,1.475,2.24],[7.6,1.414,2.22],[8.91,1.12,2.05],[9.69,.71,1.94],[10.32,.28,1.91],[10.46,.01,1.9]]
    const path=[],tri=[]
    for(let j=0;j<stations.length;j++){
     const [z,r,y]=stations[j]
     for(let i=0;i<28;i++){
      const a=i*pi/14,k=j*28+i,next=j*28+(i+1)%28
      path.push(r*Math.cos(a),y+r*Math.sin(a),z)
      if(j)tri.push(k-28,next-28,k,k,next-28,next)
     }
    }
    const tube=new T.BufferGeometry()
    tube.setAttribute('position',new T.Float32BufferAttribute(path,3));tube.setIndex(tri);tube.computeVertexNormals()
    add(tube,white,0,0,0)
    for(const s of sides){
     b(glass,.41*s,2.787,9.025,.839,.484,.07,-.64,.29*s)
     b(glass,1.007*s,2.789,8.46,.079,.472,1.045,.0,.389*s,-.446*s)
     b(teal,1.473*s,2.06,.38,.029,.164,10.89)
     b(steel,1.476*s,2.187,.38,.022,.026,10.92)
     for(const z of [-4.27,5.24]){
      b(0xacbabb,1.464*s,2.287,z,.054,1.453,.806)
      b(white,1.48*s,2.287,z,.029,1.386,.738)
      b(glass,1.499*s,2.545,z,.018,.31,.26)
      b(red,1.499*s,2.187,z,.018,.049,.237)
     }
     for(let j=0;j<14;j++){
      const a=j*pi/7
      b(0x465662,s*4.517+Math.cos(a)*.46,1.181+Math.sin(a)*.46,3.185,.553,.089,.109,0,.42,a+.34)
     }
     for(let i=1;i<5;i++)b(steel,s*(3+i*1.55),1.911+i*.083,-1.53-i*.316,.226,.197,1.12)
    }
    cyl(tail,0,3.76,.66,.132,.099)
    e(teal,0,2.145,-9.335,.583,1.073,4.761)
    b(teal,0,4.243,-10.721,.337,5.754,2.495,-.536)
    b(orange,0,6.291,-11.962,.352,.414,2.493,-.536)
    for(const s of sides){
      b(white,s*5.991,1.938,-.061,11.679,.341,2.302,0,s*.196,s*.054)
      b(orange,s*11.673,2.659,-1.204,.246,1.154,1.563,0,0,-s*.274)
      e(s>0?'#66ff94':tail,s*11.714,3.276,-1.151,.179,.172,.175)
      b(white,s*2.671,3.076,-9.98,5.429,.276,1.544,0,s*.354,s*.092)
      disk(teal,s*4.517,1.181,1.263,.947,3.645,18)
      ring(chrome,s*4.517,1.181,3.101,.824,.128)
      disk(black,s*4.517,1.181,3.138,.762,.083)
      disk(steel,s*4.517,1.181,3.207,.287,.143)
      rod(steel,s*4.517,1.192,3.227,s*4.517,1.192,3.624,.238,.032)
      for(let j=0;j<13;j++){
        const z=-3.37+j*.635
        add(geo('porthole',()=>new T.SphereGeometry(1,7,5)),steel,s*1.415,2.621,z,.066,.206,.147)
        add(geo('porthole',()=>new T.SphereGeometry(1,7,5)),glass,s*1.438,2.621,z,.062,.171,.116)
      }
    }
  }
}
function environment(name){
  if(['boat','tug','ferry'].includes(name))ship(name)
  else if(name==='train'||name==='tram')rail(name)
  else if(name==='drone'||name==='airplane')aerial(name)
  else if(names.indexOf(name)<56)industrial(name)
  else if(names.indexOf(name)<67)lobby(name)
  else if(names.indexOf(name)<80)fixtures(name)
  else if(names.indexOf(name)<92||name==='badge91')clue(name)
  else marine(name)
}
function industrial(name){
  switch(name){
  case 'forklift':
    wheels(.542,-.79,.314);wheels(.574,.898,.369)
    b(gold,0,.634,-.086,1.263,.668,2.392)
    b(black,0,.912,-.994,1.29,.328,.594)
    for(const s of sides){
      for(const j of sides)b(black,s*.551,1.538,j*.705,.078,1.413,.097)
      b(black,s*.482,1.235,1.261,.147,2.47,.171)
      b(steel,s*.305,.136,1.962,.157,.082,1.431)
      b(steel,s*.305,.628,1.263,.152,1.048,.128)
      b(light,s*.487,2.218,.817,.221,.139,.216)
    }
    b(black,0,1.033,0,.75,.188,.582);b(black,0,1.277,-.323,.75,.663,.169,-.086)
    rod(steel,0,.881,.728,0,1.313,.54,.043)
    ring(rubber,0,1.319,.544,.223,.029,-1.123)
    b(gold,0,2.218,.031,1.341,.136,1.721)
    cyl(amber,0,2.36,-.632,.087,.177)
    for(const y of [.646,1.162,2.325])b(navy,0,y,1.245,1.143,.158,.14)
    break
  case 'container':
    b(0x944334,0,1.295,0,2.37,2.55,6.045)
    for(const y of [.073,2.517])b(0x78332a,0,y,0,2.438,.146,6.088)
    for(const s of sides){
      for(let i=0;i<18;i++)b(0xa24b39,s*1.19,1.29,-2.82+i*.332,.062,2.356,.154)
      b(0x884032,s*.598,1.29,3.021,1.169,2.357,.041)
      for(const j of sides)b(steel,s*.598+j*.351,1.293,3.073,.045,2.382,.045)
      b(chrome,s*.53,1.006,3.108,.572,.062,.046)
      b(0xbb6047,s*1.176,1.295,3.009,.09,2.578,.094)
    }
    b(cream,.588,1.891,3.048,.489,.294,.034)
    for(let i=0;i<3;i++)b(black,.586,1.954-i*.062,3.069,.381,.019,.019)
    break
  case 'pallet':
    for(const x of [-.523,0,.523])b(wood,x,.071,0,.116,.142,1.016)
    for(let i=0;i<6;i++)b(i%2?0xb1855b:0xc19161,0,.155,-.436+i*.175,1.221,.041,.136)
    break
  case 'crate':
    b(0xb78855,0,.454,0,.962,.908,.956)
    for(const s of sides){
      for(const j of sides){
        b(wood,s*.462,.456,j*.462,.084,.921,.086)
        b(wood,0,.458+.397*j,s*.478,.996,.101,.046)
        b(wood,s*.471,.459+.397*j,0,.049,.106,.971)
      }
      b(wood,0,.449,s*.486,1.084,.081,.046,0,0,.708)
      b(steel,s*.276,.466,0,.042,.94,.979)
    }
    b(cream,.219,.591,.514,.287,.222,.019)
    break
  case 'winch':
    b(navy,0,.074,0,1.574,.148,1.102)
    for(const s of sides){
      b(teal,s*.64,.375,0,.124,.626,.463)
      cyl(black,s*.507,.652,0,.532,.081,.532,0,h,20)
    }
    cyl(steel,0,.65,0,.178,1.564,.178,0,h)
    for(let i=0;i<11;i++)cyl(i%2?0xad7844:brass,-.429+i*.085,.651,0,.414,.087,.414,0,h,16)
    rod(cream,.387,.822,.328,.471,.061,1.756,.035)
    break
  case 'crane':
    for(const s of sides) {
      b(black,s*4.185,.644,0,1.173,1.288,9.765)
      for(const j of sides){
        rod(orange,s*4.185,.72,j*3.274,s*2.621,14.331,j*2.546,.54,.426)
        rod(orange,s*4.185,1.495,j*3.274,s*2.621,13.703,-j*2.546,.247)
      }
      b(orange,s*2.524,14.251,5.162,.696,.843,28.327)
      rod(orange,s*2.524,14.297,-.881,s*1.411,21.815,-1.274,.379,.321)
      for(const z of [-8.89,9.622,18.993])rod(steel,s*1.411,21.815,-1.274,s*2.524,14.61,z,.087)
      for(const j of sides)cyl(black,s*1.016,10.725,13.445+j*1.844,.049,6.77)
    }
    for(let i=0;i<8;i++)b(red,0,14.181,-8.735+i*3.946,5.488,.387,.412)
    b(steel,0,13.977,-6.542,5.23,2.638,4.591)
    b(orange,2.411,13.294,3.69,2.663,2.564,3.314)
    b(glass,2.417,13.523,3.712,2.761,1.419,3.41)
    b(black,0,13.993,13.447,3.174,.99,4.683)
    b(gold,0,7.33,13.447,2.581,.541,6.17)
    b(orange,0,21.812,-1.274,3.438,.477,.575)
    cyl(tail,0,22.264,-1.274,.185,.471)
    break
  case 'buoy':
    cyl(red,0,.297,0,.761,.594,.568)
    cyl(white,0,.617,0,.582,.112)
    cyl(red,0,1.053,0,.366,.782,.188)
    cyl(black,0,1.439,0,.265,.118);cyl(amber,0,1.673,0,.173,.357)
    ring(steel,0,1.125,0,.529,.038,h)
    for(const s of sides)rod(steel,.521*s,1.132,0,.387*s,.596,0,.033)
    break
  case 'antenna':
    cyl(steel,0,4.4,0,.26,8.8,.088);cyl(red,0,7.7,0,.119,1.11)
    for(const s of sides){
      rod(steel,0,6.15,0,s*.945,6.15,0,.058)
      b(white,s*.963,6.393,0,.377,2.207,.243)
      rod(steel,0,6.123,0,s*2.632,.054,1.966,.024)
    }
    e(chrome,0,4.49,.572,.948,.941,.172,-.37)
    rod(black,0,3.631,.286,0,4.716,1.642,.049)
    disk(white,0,4.72,1.644,.123,.233);cyl(tail,0,8.913,0,.097,.226)
    break
  case 'windsock':
    cyl(steel,0,2.632,0,.073,5.264,.043)
    rod(black,0,5.196,0,.411,5.438,0,.024)
    rod(black,0,5.196,0,.411,4.854,0,.024)
    for(let j=0;j<6;j++)rod(j%2?white:orange,.413+j*.352,5.144-j*.077,0,.413+(j+1)*.352,5.144-(j+1)*.077,0,.312-j*.036,.276-j*.036,12)
    break
  case 'turbine':
    cyl(white,0,23,0,1.814,46,.915)
    b(cream,0,46,0,2.834,2.299,4.89)
    e(white,0,46,2.738,1.712,1.714,1.81)
    for(let j=0;j<3;j++){
      const x=Math.sin(.3+j*2*pi/3),y=Math.cos(.3+j*2*pi/3)
      rod(white,0,46,2.731,x*5,46+y*5,2.731,.416,.927)
      rod(white,x*5,46+y*5,2.731,x*20,46+y*20,2.731,.927,.167)
      rod(orange,x*20,46+y*20,2.731,x*22,46+y*22,2.731,.166,.056)
    }
    cyl(tail,0,47.446,-1.442,.199,.572)
    break
  case 'pine':
    cyl(bark,0,2.942,0,.259,5.884,.074)
    for(let j=0;j<6;j++)cyl([0x163b34,0x20483d,0x315746,0x456551,0x52795b,0x679160][j],0,2.521+j*.94,0,1.882-j*.181,2.886-j*.108,.067,0,0,9).rotation.y=j*.685
    break
  }
}
function lobby(name){
  switch(name){
  case 'palm':
    rod(wood,0,0,0,.26,3.84,-.33,.35,.259)
    rod(wood,.26,3.84,-.33,0,6.04,0,.259,.186)
    for(let j=0;j<13;j++){
      const a=j*2.4,x=Math.cos(a),z=Math.sin(a),u=j%3
      rod(green,0,6,0,1.23*x,6.53+.37*u,1.23*z,.067,.112)
      e([0x326044,0x426e4c,0x68874c][u],1.97*x,6.123+.57*u,1.97*z,1.612,.109,.398,0,-a,-.523+.196*u).rotation.order='YXZ'
    }
    break
  case 'planter':
    cyl(0x724737,0,.248,0,.243,.496,.325,0,0,16)
    cyl(brass,0,.471,0,.331,.061);cyl(bark,0,.51,0,.312,.03)
    for(let j=0;j<13;j++){
      const a=j*2.4
      e([0x1e5446,0x417053,0x689055][j%3],.174*Math.cos(a),.756+j*.022,.174*Math.sin(a),.071,.321+j*.017,.121,0,-a,-.861+j*.053).rotation.order='YXZ'
    }
    break
  case 'luggage':
    for(const s of sides)castors(.312,.081,.453*s)
    b(0x702c2e,0,.174,0,.721,.109,1.032)
    for(const s of sides){
      handle(brass,0,.207,s*.416,.624,1.169,.026)
      ring(brass,0,1.365,s*.416,.311,.026,0,0,pi)
    }
    rod(brass,0,1.683,-.453,0,1.683,.453,.027)
    b(teal,0,.458,.106,.517,.469,.438)
    b(wood,0,.853,.121,.484,.296,.302)
    for(const s of sides)b(brass,.166*s,.853,.121,.033,.302,.321)
    handle(black,0,1.011,.125,.127,.046,.013)
    break
  case 'seat':
    b(black,0,.212,0,.193,.424,.452)
    b(navy,0,.473,.051,.557,.167,.568)
    b(0x264d5a,0,.878,-.22,.573,.964,.198,-.117)
    b(cream,0,1.21,-.191,.387,.277,.128,-.117)
    for(const s of sides){
      b(steel,s*.293,.534,.051,.036,.241,.233)
      b(rubber,s*.295,.666,.022,.075,.054,.47)
    }
    b(steel,0,.807,-.345,.434,.322,.036,-.117)
    break
  case 'desk':
    b(wood,0,.749,0,1.729,.079,.825)
    b(black,0,.537,-.312,1.496,.396,.067)
    for(const s of sides){
      b(black,s*.746,.354,0,.071,.708,.692)
      b(brass,s*.746,.046,0,.088,.092,.714)
    }
    b(0x724234,-.484,.405,0,.43,.61,.636)
    for(let j=0;j<3;j++)b(brass,-.484,.235+.191*j,.326,.229,.041,.031)
    b(white,.43,.81,.114,.311,.052,.37,0,.229)
    b(teal,.43,.835,.114,.323,.013,.385,0,.229)
    break
  case 'chair':
    for(let j=0;j<5;j++){
      const x=.302*Math.sin(j*2*pi/5),z=.302*Math.cos(j*2*pi/5)
      rod(steel,0,.115,0,x,.068,z,.042,.024)
      e(black,x,.042,z,.037,.042,.037)
    }
    cyl(chrome,0,.267,0,.053,.391)
    b(rubber,0,.471,.022,.531,.096,.457)
    b(black,0,.721,-.232,.101,.546,.062,-.121)
    e(navy,0,.832,-.218,.254,.282,.076,-.121)
    for(const s of sides){
      cyl(black,s*.251,.558,0,.024,.234)
      b(rubber,s*.251,.683,.052,.074,.045,.289)
    }
    break
  case 'sofa':
    b(wood,0,.123,0,2.092,.184,.735)
    b(0x633830,0,.268,0,2.211,.179,.851)
    for(const s of sides){
      b(0x824637,s*1.019,.488,0,.181,.451,.848)
      b(0x915645,s*.454,.431,.084,.895,.147,.692)
      b(0x885040,s*.456,.665,-.329,.897,.603,.203,-.114)
      b(s>0?cream:teal,s*.728,.715,-.027,.352,.363,.157,-.39,0,-s*.145)
      b(brass,s*.99,.074,0,.065,.148,.692)
    }
    break
  case 'fountain':
    cyl(0x967960,0,.139,0,1.541,.278,1.637,0,0,24)
    cyl(teal,0,.284,0,1.517,.034,1.517,0,0,24)
    ring(cream,0,.296,0,1.584,.075,h)
    cyl(brass,0,.742,0,.286,.938,.147)
    cyl(cream,0,1.174,0,.203,.227,.893,0,0,20)
    cyl(teal,0,1.288,0,.813,.023)
    for(let j=0;j<8;j++){
      const x=Math.sin(j*pi/4),z=Math.cos(j*pi/4)
      rod(0x88afbb,.823*x,1.285,.823*z,1.16*x,.304,1.16*z,.021,.041)
      e(0xbee6e9,1.16*x,.318,1.16*z,.154,.022,.132)
    }
    cyl(brass,0,1.444,0,.145,.368,.084)
    e(brass,0,1.684,0,.165,.165,.165)
    break
  case 'cabinet':
    b(steel,0,.767,0,.615,1.534,.622)
    for(let j=0;j<4;j++){
      const y=.231+j*.363
      b(0x405766,0,y,.319,.563,.338,.041)
      b(chrome,0,y+.049,.342,.258,.056,.037)
      b(white,0,y-.034,.342,.135,.069,.017)
      disk(black,.213,y+.051,.344,.019,.012)
    }
    break
  case 'monitor':
    b(black,0,.014,0,.257,.028,.19)
    b(steel,0,.121,-.04,.093,.212,.051)
    b(black,0,.303,0,.601,.358,.049)
    b(0x0b3347,0,.304,.025,.575,.33,.006)
    b(aqua,-.146,.425,.029,.212,.027,.004)
    for(let j=0;j<7;j++){
      b(0x8fb2bb,-.15,.375-.032*j,.029,.18+(j%3)*.016,.014,.004)
      const t=.171+.113*Math.cos(j*1.441)
      b(j===2?amber:teal,.013+.04*j,.169+t/2,.03,.032,t,.005)
    }
    break
  case 'trolley':
    for(const s of sides){
      castors(.289,.062,.452*s)
      handle(steel,0,.109,.441*s,.596,.834,.021)
    }
    for(let i=0;i<3;i++)b(steel,0,.156+.349*i,0,.696,.057,.963)
    for(let i=0;i<4;i++)cyl(white,.139*(i-1.5),.967,-.087,.058,.176,.061)
    cyl(chrome,0,.637,0,.206,.203)
    break
  }
}
function fixtures(name){
  switch(name){
  case 'barrier':
    for(const s of sides){
      b(rubber,.766*s,.059,0,.248,.118,.707)
      b(steel,.766*s,.539,0,.113,1.043,.087)
      cyl(amber,.766*s,1.124,0,.077,.147)
    }
    for(const y of [.426,.844]){
      b(white,0,y,0,2.123,.281,.122)
      for(let i=0;i<6;i++)b(red,-.855+i*.345,y,0,.177,.303,.134,0,0,.442)
    }
    break
  case 'sign':
    cyl(steel,0,1.284,0,.069,2.568)
    b(white,0,2.329,0,2.271,1.12,.146)
    b(teal,0,2.328,.075,2.201,1.053,.026)
    b(white,-.693,2.308,.093,.086,.608,.034)
    for(const s of sides)b(white,-.693+s*.114,2.491,.093,.09,.368,.034,0,0,s*.714)
    b(white,.227,2.469,.093,1.106,.112,.042)
    b(white,.106,2.175,.093,.865,.082,.041)
    break
  case 'kiosk':
    b(black,0,.096,0,1.799,.192,1.435)
    b(0x276a70,0,.581,0,1.712,.871,1.382)
    b(cream,0,1.047,.326,1.943,.103,1.038)
    for(const s of sides)for(const j of sides)b(steel,.802*s,1.706,.609*j,.09,1.526,.09)
    b(navy,0,1.692,-.622,1.678,1.38,.064)
    b(glass,0,1.708,-.574,1.397,1.198,.064)
    b(teal,0,2.441,0,2.071,.224,1.725)
    for(let j=0;j<7;j++)b(j%2?cream:orange,-.868+.289*j,2.348,.893,.289,.342,.251,-.28)
    b(light,0,2.219,.65,1.455,.087,.071)
    break
  case 'vending':
    b(0xb13436,0,.934,0,1.106,1.868,.759)
    b(black,-.108,1.108,.391,.811,1.387,.047)
    for(let i=0;i<5;i++){
      const y=.61+i*.252
      b(steel,-.108,y-.104,.444,.767,.032,.133)
      for(let j=0;j<5;j++)cyl([orange,teal,white,red,gold][(i+j)%5],-.395+j*.142,y,.447,.052,.164)
    }
    b(black,0,.244,.393,.729,.19,.043)
    b(navy,.423,1.125,.396,.177,.643,.057)
    b(aqua,.424,1.347,.43,.128,.083,.024)
    for(let j=0;j<3;j++)disk(cream,.426,1.167-j*.108,.432,.037,.017)
    break
  case 'fan':
    b(steel,0,.043,0,.47,.086,.389);cyl(steel,0,.415,0,.035,.718)
    ring(black,0,.974,0,.379,.034)
    disk(steel,0,.974,-.098,.107,.221)
    for(let j=0;j<5;j++){
      const a=j*2*pi/5
      e(teal,.178*Math.sin(a),.974+.178*Math.cos(a),0,.094,.193,.027,.217,0,-a).rotation.order='ZXY'
      rod(steel,0,.974,.085,.379*Math.sin(a),.974+.379*Math.cos(a),.029,.012)
    }
    disk(chrome,0,.974,.076,.077,.047)
    break
  case 'generator':
    b(rubber,0,.121,0,1.733,.242,1.078)
    b(gold,0,.697,0,1.642,.938,1.013)
    b(navy,-.283,.711,.519,.946,.719,.046)
    for(let j=0;j<8;j++)b(steel,-.283,.419+j*.083,.553,.862,.042,.051,-.45)
    b(black,.506,.778,.512,.372,.432,.059)
    b(aqua,.516,.876,.551,.282,.132,.042)
    for(const s of sides)disk(s<0?tail:amber,.506+.084*s,.676,.549,.059,.037)
    cyl(steel,-.608,1.271,-.328,.083,.282)
    cyl(black,-.608,1.425,-.328,.119,.068)
    break
  case 'stairs':
    for(let j=0;j<10;j++){
      b(steel,0,.161+j*.179,1.341-j*.299,1.544,.056,.301)
      b(gold,0,.178+j*.179,1.481-j*.299,1.545,.032,.032)
    }
    for(const s of sides){
      rod(black,s*.683,.058,1.412,s*.683,1.672,-1.291,.061)
      rod(steel,s*.729,1.058,1.412,s*.729,2.672,-1.291,.043)
      for(let j=0;j<=3;j++)cyl(steel,s*.729,.58+j*.533,1.372-j*.891,.032,.989)
    }
    break
  case 'rack':
    for(const s of sides)for(const j of sides)b(navy,.962*s,1.252,.394*j,.079,2.504,.079)
    for(let i=0;i<4;i++){
      const y=.187+.721*i
      b(steel,0,y,0,2.037,.073,.898)
      b(orange,0,y-.026,.446,2.037,.137,.041)
      for(let j=0;j<3;j++){
        if((i+j)%4===0)continue
        const x=-.56+j*.56
        b(i%2?cream:0xb48a56,x,y+.269,0,.514,.464,.679)
        b(white,x,y+.341,.343,.223,.126,.015)
        b(wood,x,y+.49,0,.066,.032,.668)
      }
    }
    break
  case 'chandelier':
    cyl(brass,0,1.065,0,.025,1.761)
    for(let i=0;i<3;i++){
      const r=.339+i*.286, y=.164+i*.297
      ring(brass,0,y,0,r,.034,h)
      for(let j=0;j<8;j++){
        const a=j*pi/4+i*.345
        cyl(light,r*Math.sin(a),y,r*Math.cos(a),.041,.309,.064)
        if(j%2===0)rod(brass,0,y,0,r*Math.sin(a),y,r*Math.cos(a),.016)
      }
    }
    break
  case 'statue':
    b(0x485458,0,.244,0,.839,.488,.798)
    b(brass,0,.246,.405,.441,.161,.025)
    for(let j=0;j<4;j++)ring(j%2?brass:0x89613e,0,1.298+j*.254,0,.716-j*.096,.092,.295*j,.573*j)
    e(brass,0,1.618,0,.217,.366,.217)
    break
  case 'suitcase':
    castors(.163,.037)
    loft(0x216070,[[.056,.19,.097,-.097,.027],[.092,.213,.122,-.122,.023],[.642,.213,.122,-.122,.023],[.681,.19,.097,-.097,.027]])
    for(const s of sides){
      b(rubber,s*.154,.368,0,.037,.604,.259)
      b(brass,s*.154,.534,.133,.043,.062,.021)
    }
    handle(chrome,0,.667,-.076,.173,.365,.012)
    b(black,0,1.035,-.076,.213,.038,.038)
    b(cream,0,.492,.137,.181,.106,.012,0,0,.147)
    break
  case 'terminal':
    b(black,0,.06,0,.597,.12,.551)
    b(steel,0,.664,0,.468,1.14,.421)
    b(navy,0,1.305,0,.768,.692,.257,-.131)
    b(aqua,0,1.326,.126,.664,.482,.027,-.131)
    for(let j=0;j<4;j++)b(teal,-.048,1.471-j*.091,.124+j*.012,.458,.037,.024,-.131)
    b(black,0,.822,.23,.321,.074,.096)
    b(white,0,.815,.302,.246,.011,.114,.471)
    disk(amber,.301,1.038,.179,.041,.026)
    break
  case 'barrierArm':
    b(gold,-1.834,.593,0,.425,1.186,.388)
    b(black,-1.834,1.103,0,.431,.204,.396)
    b(white,0,1.095,.201,4.186,.162,.121)
    for(let j=0;j<7;j++)b(orange,-1.534+j*.569,1.095,.201,.266,.168,.126)
    disk(black,-1.834,1.095,.272,.122,.069)
    cyl(amber,-1.834,1.303,0,.101,.196)
    break
  }
}
// Wordless evidence. Only numbers visible use seven-segment strokes.
function numeral(value,x,y,z,s,c=navy){
  const parts=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'][value]
  for(const id of parts){
    const dx='bc'.includes(id)?.5:'fe'.includes(id)?-.5:0
    const dy=id==='a'?1:id==='d'?-1:'bf'.includes(id)?.5:'ce'.includes(id)?-.5:0
    b(c,x+dx*s,y+dy*s,z,dx===0?s:s*.166,dx===0?s*.166:s,s*.077)
  }
}
function clue(name){
  switch(name){
  case 'badge91':
  case 'badge':
    b(chrome,0,.061,0,.093,.122,.008)
    b(white,0,.061,.005,.084,.112,.003)
    b(teal,0,.097,.008,.085,.033,.003)
    disk(navy,-.02,.054,.01,.012,.003)
    e(navy,-.02,.027,.009,.016,.013,.002)
    numeral(name==='badge'?1:9,.007,.041,.012,.013)
    numeral(name==='badge'?9:1,.026,.041,.012,.013)
    b(steel,0,.128,.002,.029,.038,.013)
    ring(black,0,.151,.001,.014,.004)
    break
  case 'log':
    b(navy,0,.083,0,.229,.166,.023)
    for(const s of sides){
      b(cream,s*.055,.084,.013,.101,.148,.014)
      b(red,s*.055,.14,.021,.09,.014,.002)
      for(let j=0;j<5;j++)b(black,s*.055,.033+j*.019,.021,.079,.004,.002)
    }
    for(let j=0;j<5;j++)ring(chrome,0,.035+.024*j,.01,.019,.002,h)
    b(orange,.071,.067,.026,.009,.144,.01,0,0,-.328)
    break
  case 'photo':
    b(white,0,.096,0,.183,.191,.003)
    b(0x557480,0,.108,.002,.165,.152,.003)
    b(0x365461,0,.068,.004,.165,.072,.002)
    b(steel,0,.109,.006,.165,.017,.003)
    b(black,-.016,.073,.008,.116,.034,.002)
    b(cream,-.033,.092,.009,.05,.032,.004)
    b(glass,-.033,.096,.012,.036,.012,.003)
    b(orange,.013,.094,.01,.029,.021,.004)
    b(navy,.052,.127,.009,.014,.034,.003)
    disk(black,.052,.149,.01,.009,.004)
    break
  case 'register':
    b(0x5b2726,0,.161,0,.254,.322,.034)
    b(cream,.013,.161,.02,.208,.289,.018)
    b(brass,-.108,.161,.021,.019,.322,.017)
    for(let i=0;i<9;i++){
      b(i===5?red:wood,.014,.043+.028*i,.03,.181,i===5?.012:.003,.001)
      b(navy,-.066,.05+.028*i,.03,.022,.005,.001)
    }
    b(teal,.013,.281,.03,.182,.02,.002)
    b(brass,.046,.158,.033,.003,.218,.002)
    ring(brass,-.029,.278,.034,.017,.004)
    break
  case 'stub':
    b(cream,0,.044,0,.121,.088,.003)
    for(const s of sides)b(teal,0,.044+s*.037,.003,.121,.013,.003)
    b(orange,-.038,.044,.003,.023,.058,.002)
    for(let j=0;j<7;j++)b(black,-.013+j*.009,.04,.004,j%3?.003:.006,.039,.002)
    disk(red,-.033,.046,.005,.018,.002)
    break
  case 'carbon':
    b(0xf4d359,0,.08,0,.208,.16,.003)
    b(wood,-.038,.126,.003,.108,.015,.002)
    numeral(3,.037,.121,.003,.021);numeral(6,.066,.121,.003,.021)
    for(let j=0;j<3;j++)b(wood,0,.046+.018*j,.003,.167,.004,.002)
    for(let j=0;j<6;j++)b(navy,-.052+j*.013,.024,.003,.022,.004,.002,0,0,Math.cos(j*2.97))
    disk(navy,.025,.022,.003,.009,.002)
    break
  case 'order':
    b(white,0,.155,0,.221,.309,.012)
    b(steel,-.026,.26,.008,.131,.021,.005)
    for(let j=0;j<7;j++)b(navy,0,.054+j*.026,.008,.164,.006,.003)
    for(const s of sides){
      b(red,.083*s,.194,.012,.008,.073,.004)
      b(red,.062*s,.169,.012,.08,.008,.004)
    }
    b(red,0,.169,.012,.148,.007,.003)
    break
  case 'manifest':
    b(navy,0,.168,0,.238,.334,.022)
    b(cream,0,.164,.015,.214,.296,.011)
    b(steel,0,.309,.021,.102,.042,.018)
    for(let i=0;i<9;i++){
      b(black,0,.038+.027*i,.022,.18,.004,.002)
      b(teal,-.062,.051+.027*i,.022,.04,.007,.002)
    }
    for(const s of sides)b(black,s*.029,.146,.022,.003,.238,.002)
    ring(red,.048,.081,.027,.031,.005)
    numeral(4,.035,.081,.028,.014,red);numeral(8,.057,.081,.028,.014,red)
    break
  case 'cassette':
    b(black,0,.039,0,.117,.078,.01)
    b(white,0,.046,.006,.104,.051,.003)
    b(red,0,.059,.008,.103,.01,.003)
    b(steel,0,.015,.006,.073,.023,.003)
    for(const s of sides){
      disk(black,s*.026,.039,.009,.012,.002)
      disk(white,s*.026,.039,.01,.006,.002)
      disk(rubber,s*.027,.011,.009,.003,.002)
    }
    b(navy,0,.039,.009,.021,.009,.002)
    break
  case 'fax':
    b(cream,0,.046,0,.337,.092,.229)
    b(navy,0,.094,.037,.296,.008,.126)
    b(aqua,-.066,.099,.041,.097,.004,.032)
    for(const s of sides)for(let i=0;i<4;i++)b(i===3?teal:chrome,.026+i*.029,.102,.031+s*.027,.021,.007,.031)
    b(black,0,.098,-.057,.261,.032,.056)
    b(white,0,.202,-.057,.211,.222,.007)
    b(teal,-.027,.275,-.052,.127,.019,.003)
    for(let j=0;j<6;j++)b(navy,0,.143+j*.019,-.052,.175,.005,.002)
    break
  case 'audit':
    b(black,0,.127,0,.337,.254,.021)
    b(0x164564,0,.126,.013,.313,.225,.008)
    for(let i=0;i<5;i++){
      b(i===3?amber:aqua,-.052,.042+i*.032,.018,.166,.017,.004)
      b(white,.079,.042+i*.032,.018,.073,.01,.004)
    }
    b(white,-.049,.204,.019,.167,.022,.003)
    for(let j=0;j<3;j++)b(amber,.059+j*.029,.195,.019,.021,.019+j*.013,.003)
    break
  case 'stamp':
    b(black,0,.018,0,.147,.036,.086)
    b(red,0,.044,0,.142,.022,.084)
    cyl(wood,0,.078,0,.034,.056,.021)
    e(wood,0,.131,0,.048,.041,.044)
    cyl(brass,0,.106,0,.038,.011)
    b(white,0,.03,.044,.118,.037,.005)
    numeral(1,-.038,.03,.047,.014);numeral(7,-.018,.03,.047,.014)
    for(const s of sides)disk(navy,.002,.03+s*.007,.048,.002,.002)
    numeral(3,.021,.03,.047,.014);numeral(6,.042,.03,.047,.014)
    break
  }
}
// Quay hardware and distant approach landmarks.
function marine(name){
  switch(name){
  case 'lighthouse':
    cyl(steel,0,.826,0,4.853,1.652,4.014,0,0,18)
    for(let j=0;j<5;j++)cyl(j%2?red:white,0,3.37+3.47*j,0,3.248-j*.306,3.475,2.942-j*.306,0,0,18)
    cyl(black,0,19.194,0,2.482,.403)
    cyl(amber,0,20.389,0,1.312,2.114)
    ring(steel,0,20.271,0,2.339,.059,h)
    for(let j=0;j<8;j++){
      const a=j*pi/4
      cyl(black,1.332*Math.sin(a),20.411,1.332*Math.cos(a),.093,2.221)
      cyl(steel,2.339*Math.sin(a),19.798,2.339*Math.cos(a),.056,.946)
    }
    cyl(red,0,21.999,0,1.962,1.233,.376)
    cyl(steel,0,23.193,0,.078,1.351)
    cyl(tail,0,23.944,0,.146,.251)
    break
  case 'tetrapod':
    for(let j=0;j<3;j++)rod(0x777b78,0,.851,0,1.531*Math.cos(j*2*pi/3),.359,1.531*Math.sin(j*2*pi/3),.537,.391,7)
    cyl(0x8a8d88,0,1.427,0,.687,2.148,.317,0,0,7)
    break
  case 'fender':
    ring(black,0,.614,0,.434,.171)
    for(let j=0;j<12;j++)b(rubber,.581*Math.sin(j*pi/6),.614+.581*Math.cos(j*pi/6),0,.161,.081,.18,0,0,-j*pi/6)
    for(const s of sides)rod(steel,.224*s,.899,0,.543*s,1.488,-.199,.031)
    break
  case 'mooring':
    b(black,0,.071,0,1.247,.142,.617)
    for(const s of sides){
      cyl(brass,.283*s,.288,0,.181,.312,.214)
      cyl(gold,.283*s,.48,0,.268,.089)
      for(const j of sides)cyl(steel,s*.518,.154,.21*j,.049,.064,.049,0,0,6)
    }
    break
  case 'lifeRaft':
    loft(rubber,[[0,1.61,2.245,-2.245,.573],[.184,1.61,2.245,-2.245,.573]])
    for(const s of sides){
      rod(orange,s*1.536,.389,-1.967,s*1.536,.389,1.967,.265)
      rod(orange,-1.391,.391,s*2.147,1.391,.391,s*2.147,.267)
      for(const j of sides){
        rod(orange,s*1.535,.391,j*1.886,s*1.275,.39,j*2.144,.261)
        rod(white,s*1.536,.389,j*1.031,s*1.536,.389,j*1.357,.269)
      }
    }
    // Inflation chambers, valve collars, lifelines and stitched canopy.
    for(const s of sides){
     for(let j=-2;j<=2;j++){
      const z=j*.78
      cyl(rubber,1.536*s,.389,z,.279,.068,.279,h)
      cyl(black,1.54*s,.645,z,.069,.058)
      if(j<2){
       rod(cream,1.54*s,.66,z,1.67*s,.559,z+.39,.023)
       rod(cream,1.67*s,.559,z+.39,1.54*s,.66,z+.78,.023)
      }
     }
     for(const x of [-.91,.91]){
      cyl(white,x,.389,2.147*s,.273,.184,.273,0,h)
      b(black,x,.656,2.147*s,.31,.047,.1)
     }
     rod(orange,s*1.41,.612,-.354,s*.86,1.634,-.57,.038)
     rod(orange,s*.86,1.634,-.57,s*.86,1.634,-1.919,.035)
    }
    loft(gold,[[.543,1.426,-.324,-2.061,.172],[1.625,.869,-.566,-1.936,.157]])
    b(rubber,0,1.063,-.411,1.175,.723,.056,-.213)
    ring(white,0,.269,.626,.41,.117,h)
    break
  case 'yacht':
    loft(white,[[0,1.218,4.245,-3.915,.863],[1.391,1.814,5.547,-4.967,1.628]])
    loft(teal,[[.774,1.581,5.02,-4.531,1.26],[.965,1.673,5.199,-4.681,1.37]])
    b(cream,0,1.622,-.721,2.46,.514,4.231)
    b(glass,0,1.961,-.621,2.343,.221,3.586)
    cyl(steel,0,7.291,.164,.098,10.52,.061)
    rod(wood,0,2.397,.124,.81,2.397,-4.689,.073)
    for(const s of sides)rod(steel,1.593*s,1.372,-.104,0,11.943,.148,.021)
    rod(white,0,12.397,.164,0,1.368,5.044,.026)
    rod(white,0,11.937,.139,.783,2.432,-4.598,.034)
    b(orange,.352,2.495,-2.085,.244,.414,4.367,0,-.17)
    break
  case 'shipStand':
    for(const s of sides){
      b(steel,1.363*s,.147,0,.68,.291,1.66)
      for(const j of sides)rod(gold,1.363*s,.24,.633*j,1.014*s,2.312,0,.133)
      b(black,1.048*s,2.357,0,.862,.305,1.05,0,0,.397*s)
    }
    b(red,0,.458,0,2.752,.26,.421)
    break
  case 'radome':
    cyl(steel,0,2.369,0,4.217,4.738,3.814)
    cyl(teal,0,4.813,0,4.086,.666)
    e(white,0,8.875,0,5.176,5.111,5.176)
    ring(chrome,0,8.875,0,5.176,.131,h)
    b(black,0,1.39,4.092,1.682,2.78,.439)
    cyl(tail,0,14.032,0,.161,.332)
    break
  case 'controlTower':
    cyl(0xaaa491,0,12,0,4.42,24,3.24,0,0,8)
    cyl(steel,0,24.214,0,4.143,2.81,7.819,0,0,8)
    cyl(glass,0,27.923,0,7.819,4.761,8.881,0,0,8)
    cyl(cream,0,30.68,0,9.035,.772,9.035,0,0,8)
    for(let j=0;j<8;j++){
      const a=j*pi/4
      rod(steel,7.819*Math.cos(a),25.578,7.819*Math.sin(a),8.889*Math.cos(a),30.378,8.889*Math.sin(a),.188)
    }
    cyl(black,0,33.738,0,.359,5.612)
    b(white,0,35.974,0,7.867,1.128,.804)
    cyl(tail,0,36.852,0,.242,.629)
    break
  case 'tank':
    cyl(white,0,5.781,0,6.314,11.562,6.314,0,0,20)
    cyl(orange,0,8.972,0,6.347,1.177,6.347,0,0,20)
    cyl(steel,0,11.889,0,6.39,.673,1.834,0,0,20)
    ring(steel,0,12.541,0,5.817,.087,h)
    for(const s of sides)cyl(black,s*.623,5.964,6.449,.083,11.928)
    for(let j=0;j<14;j++)b(chrome,0,.537+j*.83,6.449,1.283,.117,.117)
    break
  case 'apronTractor':
    wheels(.894,-1.135,.39);wheels(.894,1.163,.39)
    b(white,0,.574,0,1.941,.736,3.787)
    b(orange,0,.733,0,1.978,.217,3.813)
    b(glass,0,1.452,.486,1.551,1.018,1.234)
    b(white,0,2.027,.486,1.682,.133,1.443)
    cyl(amber,0,2.21,.486,.13,.24)
    for(const s of sides)b(light,.661*s,.712,1.927,.378,.163,.061)
    break
  case 'dockBell':
    b(black,0,.071,0,.655,.14,.452)
    rod(steel,0,.108,-.114,0,2.051,-.114,.051)
    rod(steel,0,2.018,-.114,0,2.018,.263,.051)
    cyl(brass,0,1.748,.228,.239,.477,.077)
    cyl(brass,0,1.492,.228,.278,.053)
    e(black,0,1.434,.228,.067,.067,.067)
    rod(cream,0,1.419,.228,.048,1.077,.269,.017)
    break
  }
}
