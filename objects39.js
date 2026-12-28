import {device,validate} from './close49.js?v=49'
import {reliefCoach,stampDesk,stampCamera,strikeHand} from './depot49.js?v=49'
import {claim,irenaInk48} from './inquiry47.js?v=49'
import {dressInsert,hills} from './sets45.js?v=49'
import {documentFace,stampFace} from './paper46.js?v=48'
import {postalCase,painterInk} from './continuity46.js?v=49'
import {timestamp} from './sets44.js?v=49'
import {woodland} from './conifer44.js?v=44'
import {actor,perform,ensemble} from './actors43.js?v=49'
import {underpass} from './dash40.js?v=49'
// Eight miniature sets. Keep a common surface at y=0 and author the actual
// object dimensions in metres so near-table dolly moves hold their scale.
import * as T from './three.js'
import {Block,prop,release} from './graphics.js?v=49'
import {ease,rand} from './routes.js?v=36'
import {project} from './picking.js?v=36'
const V=T.Vector3,pi=Math.PI,sides=[-1,1],S=(t,a,b)=>ease((t-a)/(b-a))
const ink=0x142639,black=0x101922,trim=0x97acb6,cream=0xe5dcbd,oak=0x744330,gold=0xf2a238
const group=(root,x=0,y=0,z=0)=>{const g=new T.Group();root.add(g);g.position.set(x,y,z);return g}
function model(root,n,x,y,z,scale=1,ry=0){
 const a=prop(n);a.scale.setScalar(scale);a.position.set(x,y,z);a.rotation.y=ry;root.add(a);return a
}
// The table holds a loose sheet and a sheaf on its stiff backing.
// Print the fold and the tide mark in paper space so they follow the lift.
function receipt(g,w,h,stack){
 const base=g.createLinearGradient(0,0,w,h)
 base.addColorStop(0,stack?'#e9d8ad':'#d8ccab')
 base.addColorStop(.5,stack?'#fff4d7':'#ede4ca')
 base.addColorStop(1,'#b5916c')
 g.fillStyle=base;g.fillRect(0,0,w,h)
 g.fillStyle='#37545b';g.fillRect(0,0,w,72)
 g.fillStyle='#fff2db';g.font='bold 41px monospace';g.fillText('U48',24,51)
 g.font='bold 34px monospace';g.fillText(stack?'36-048':'36-047',246,50)
 // The lost heading is deliberately faded. Pilar recovers it on the dry copy.
 g.fillStyle='#948770';g.font='bold 40px monospace';g.fillText('36',302,134)
 for(let i=0;i<7;i++)g.fillRect(25+i*35,101,22+9*rand(i,17),14)
 g.fillStyle='#785f46';g.fillRect(0,153,w,5)
 g.fillStyle='#fffae8';g.fillRect(0,158,w,6)
 for(let i=0;i<5;i++){
  g.fillStyle='#6f726a'
  g.fillRect(24,190+i*25,115+rand(i,stack?2:6)*119,5)
  g.fillRect(310,190+i*25,60,5)
 }
 g.fillStyle='#75664d';g.fillRect(26,429,338,3)
 if(stack)painterInk(g,29,333,323,91)
 else{
  g.lineWidth=5;g.strokeStyle='#3d5970';g.beginPath();g.moveTo(55,401)
  g.bezierCurveTo(224,217,80,509,135,379);g.lineTo(161,326);g.lineTo(146,402)
  g.bezierCurveTo(211,322,120,454,250,375);g.lineTo(288,385);g.stroke()
 }
 const crease=stack?161:229
 const shade=g.createLinearGradient(0,crease-33,0,crease+26)
 for(const [u,c] of [[0,'#64412500'],[.45,'#49230b77'],[.5,'#fff9dfed'],[1,'#ffedc900']])shade.addColorStop(u,c)
 g.save();g.transform(1,stack?-.027:.043,0,1,0,0);g.fillStyle=shade;g.fillRect(0,crease-33,w,61);g.restore()
 // Brine blooms and running blue ink collect along the lower edge.
 for(let j=0;j<3;j++){
  g.beginPath();g.moveTo(0,h)
  for(let i=0;i<=80;i++){
   const x=i/80,y=292+105*Math.sin(x*pi)+15*Math.sin(x*28+j)+12*rand(i,4)+j*46
   g.lineTo(w*x,stack?y:y-53+42*Math.cos(x*8))
  }
  g.lineTo(w,h);g.closePath()
  g.fillStyle=['#77664147','#566e7169','#6f51334f'][j];g.fill()
  g.strokeStyle='#694c2d59';g.lineWidth=3;g.stroke()
 }
 for(let i=0;i<22;i++){
  const x=68+rand(i,6)*244,y=386+rand(i,10)*15
  const ink=g.createLinearGradient(0,y,0,h)
  ink.addColorStop(0,'#20446173');ink.addColorStop(1,'#27446000')
  g.fillStyle=ink;g.fillRect(x,y,3+rand(i,2)*7,35+rand(i,11)*81)
 }
}
function set(m,language){
 const scene=new T.Scene(),c=new T.PerspectiveCamera(50,1,.009,145),dispose=[],mov=[],targets=[]
 const night=m===3||m===0||m===7,wood=m===8||m===10||m===3,sea=m===5
 const fog=[0x85a3af,0xb3c7c8,0,0x875844,0xc9d9db,0x8cbbcc,0,0x9dabb3,0xb78b65,0,0x8f9fa6][m]
 scene.background=new T.Color(fog);scene.fog=new T.FogExp2(fog,night?.064:.033)
 scene.add(new T.HemisphereLight(wood?0xfff3dc:0xf7fafb,0x86909c,1.46))
 const key=new T.DirectionalLight(night?0xffcf96:0xffefd7,1.95)
 key.position.set(-4,6,-2);scene.add(key)
 const lamp=new T.PointLight(wood?0xffc57f:0x9fdaff,.58,1.6,1.75)
 lamp.position.set(.36,.4,.12);scene.add(lamp)
 const b=new Block(),back=new Block(),set=group(scene),table=group(scene)
 const stripe=wood?0xb07d52:0x3c5864
 const cut=m===0?.36:.49
 if(m!==0){
 b.box(0,-.042,0,3,.078,cut*2,wood?0xffe9de:m===4?0xbed2d9:0x829aaa,wood?13:m===4?14:17)
 for(const j of sides)b.box(0,-.012,j*cut,3,.024,.015,stripe)
 }
 if(m===1){
  // Kiosk on an island platform. The train brakes alongside the shelter.
  b.box(0,-.87,-4,85,.2,17,0x787e80,6)
  b.box(0,-.764,-2.96,85,.012,.15,gold)
  for(let i=-7;i<8;i++){
   b.box(i*3+.9,.75,-2,.13,3.12,.13,ink)
   b.box(i*3+.9,2.27,-2,3.02,.11,3,0x415663,5)
   b.box(i*3+.9,2.2,-1.5,2.1,.07,.15,0xffecb1,-2)
   if(i%5===0)b.add('luggage',i*2,-.75,-1.52,0,.78)
   if(i%3===1)b.add('commuter',i*2-.51,-.75,-2.38,2.7,.98)
  }
  for(let j=-5;j<=5;j++){
   b.box(j*3,.19,-9,2.9,2.2,.6,0x324655,6)
   b.box(j*3,1.13,-8.6,2.84,.14,.22,0xfce4a4,-2)
   b.box(j*3,.022,-8.53,1.3,.75,.08,j%2?0xb2784b:0x416063,5)
  }
  b.plane('02   /   BELLAC',0,1.67,-1.99,1.7,0,'#ffca76')
  back.add('train',0,-.86,-5.3,pi/2,.85)
  mov.push((t,r)=>set.position.x=-2+21*(1-S(t,0,9))-39*S(t,20,30))
 }else if(m===3||m===8){
  b.box(0,-.9,-3,24,.1,19,0xd2bfa4,15)
  b.box(0,2,-7,23,7,.3,0x836148,8)
  for(let i=-5;i<=5;i++){
   b.box(i*1.8,1.55,-6.8,.17,5,.15,0x462e24)
   b.box(.88+i*1.8,2.15,-6.8,1.22,1.48,.16,0xffd193,-2)
   b.box(.88+i*1.8,2.15,-6.7,.05,1.48,.08,ink)
   b.add(m===3?'planter':'bench',i*1.8,-.84,-4.8,0,.9)
   if(m===8&&Math.abs(i)>1&&i%2){
    const x=i*1.8+.63
    b.add('worker',x,-.84,-5.55,1.15,.96)
    b.add('commuter',x+.84,-.84,-5.43,-1.27,1)
   }
  }
  if(m===3){
   b.add('lamp',-.4,0,-.13,0,.75)
   const agent=actor('commuter')
   scene.add(agent);agent.position.set(-.21,-.86,-.94)
   mov.push((t,r,u,pressed)=>{
    const check=S(u,1.5,3.2)*(1-S(u,5.2,7.8))
    agent.rotation.y=.18+.15*check
    perform(agent,t,{lean:.12+.17*check,look:.22-.51*check,nod:.13+.17*check+.09*Math.sin(t*2.7),talk:S(u,2,3)*(1-S(u,7,9)),reach:{1:[.27,1.02,.45,check]}})
   })
   const parcel=postalCase()
   table.add(parcel);parcel.position.set(.05,0,-.31);parcel.scale.setScalar(.94)
   const docket=new Block()
   docket.box(0,.23,.15,.238,.051,.004,cream)
   docket.plane('IRENA',0,.23,.153,.166,0,'#f7ecbf')
   parcel.add(docket.finish())
   mov.push((t,r,u)=>{
    const offer=S(u,5.8,12.8)
    parcel.position.x=.05-.047*offer
    parcel.position.z=-.31+.088*offer
    parcel.rotation.y=.18*offer
   })
   for(let i=0;i<4;i++)b.add('chandelier',-4+i*3,2.53,-3.4,0,.7)
  }else{
   b.add('chair',-1.07,-.84,-1.88,pi+.48,1.06)
   const welder=actor('witness')
   scene.add(welder);welder.position.set(.03,-.843,-1.61);welder.rotation.y=-.23
   mov.push((t,r,u,pressed)=>{
    const concern=S(t,2.3,4.8)*(1-S(u,0,1.6)),relief=pressed?S(u,.36,1.67):0
    const nod=relief*(1-S(u,1.9,3.6))
    const voice=S(u,1.7,2.2)*(1-S(u,7.75,9.2))
    const gesture=voice*(.53+.41*Math.sin(2.72*u))
    welder.rotation.y=-.23+.28*relief-.16*gesture
    perform(welder,t,{weight:.69*relief,twist:.12*Math.sin(u)*voice,lean:.11*concern+.16*voice,nod:.32*concern+.18*nod*Math.sin(6.4*u),talk:voice,
     look:.32*relief-.48*(1-relief)*S(u,0,1.8)-.67*gesture,
     reach:{'-1':[-.31,1.28,.47,concern+gesture*(1-concern)],1:[.087,1.022+.058*relief,.291,1]}})
   })
   b.add('suitcase',.44,-.84,-.88,.14,.89)
  }
  const passer=actor('commuter',false,4);if(m===3)scene.add(passer);passer.position.set(-5,-.85,-3.3);passer.rotation.y=pi/2
  mov.push((t,r)=>{passer.position.x=-5+.52*t;perform(passer,t,{walk:1,distance:.52*t,look:.28*Math.sin(t)})})
 }else if(sea){
  b.box(0,-1.05,-18,110,.04,95,0x438ca0,4)
  for(const d of sides){
   b.box(.375*d,.016,-.164,.074,.029,.358,0x9d7646,26)
   b.add('mooring',d*.352,.027,-.09,.23,.126)
   b.box(d*.35,.014,-.27,.043,.052,.072,0x2d343a)
   for(let j=0;j<3;j++)b.box(d*(.214+.011*j),.003,-.155,.006,.003,.238,0x435661)
  }
  b.box(.139,.005,-.012,.096,.004,.142,0xecd394)
  b.box(.139,.009,-.012,.095,.004,.14,0xffdea1)
  for(let j=0;j<9;j++)b.box(.141,.0115,-.024+j*.008,.051+(j%4)*.007,.001,.0017,0x957244)
  b.box(.14,.012,-.059,.071,.001,.017,0x244151)
  b.box(0,.13,-.49,3,.026,.026,trim)
  for(const d of sides)b.box(.34*d,-.1,-.49,.024,.48,.022,trim)
  for(let i=0;i<24;i++){
   back.box(i*3-28,-.96,-4-i%5,1.5,.01,.18,0xb8e6ea)
   back.box(i*3-28,1,-26,3,3+rand(i,37)*7,4,0xe5d4b7,i&3)
  }
  back.add('tug',-6,-1,-9.5,pi/2,.8)
  mov.push((t,r)=>{set.position.x=t*.43;table.rotation.z=r*.04*Math.sin(t);table.position.y=r*.012*Math.sin(t*2)})
 }else{
  for(const d of sides)b.box(.65*d,.61,-.55,.085,1.8,.12,ink)
  b.box(0,.06,-.55,4,.15,.13,ink)
  b.box(0,1.43,-.55,4,.18,.18,ink)
  if(m===7){
   // The coach now parks in a bay. Ground the front tyres above the sill
   // sightline, with the conifers entirely beyond the retaining wall.
   const ground=-.91
   b.box(0,ground-.1,-14,52,.2,31,0x5b6464,6)
   b.box(0,ground+.21,-17.9,43,.42,.4,0x898577,6)
   for(let i=-8;i<=8;i++){
    b.add('pine',i*2.3,ground,-20-rand(i,8)*4,rand(i,13),.9+rand(i,21)*.62)
    b.box(i*3.3,ground-1,-31,4,7+rand(i,7)*13,6,0x354d44,7)
   }
   for(const side of sides){
    b.box(side*3.24,ground+.007,-10,.095,.012,12,0xd8c794)
    for(let j=0;j<5;j++)b.box(side*(3.7+j*.64),ground+.02,-4,.31,.04,.16,0xf0c782)
    b.add('bollard',side*2.85,ground,-3.7,0,.85)
    b.add('streetlight',side*4.4,ground,-8,0,.78)
   }
   b.box(0,ground+.005,-4,6.45,.01,.1,0xf0edd4)
   const bay=group(scene,-.76,ground,-10.6)
   bay.rotation.y=.37
   const coach=model(bay,'bus',0,0,0)
   reliefCoach(coach,mov)
   stampDesk(b,scene,bay,mov)
   hills(scene)
   scene.fog.color.setHex(0x8ba5b8);scene.fog.density=.036
   scene.background.setHex(0xa3bacb)
   const patch=new T.Mesh(new T.PlaneGeometry(2.28,9.52),new T.MeshBasicMaterial({color:0x121c1f}))
   patch.rotation.x=-pi/2;patch.position.y=.009;bay.add(patch)
   dispose.push(patch.geometry,patch.material)
   for(let i=0;i<2;i++){
    const person=actor(i?'worker':'commuter',false)
    person.position.set(3.49+i*.33,ground+.109,-6.86-i*.45)
    person.rotation.y=-1.2;scene.add(person)
    mov.push((t,r)=>{
     const walk=S(t,19+i,28+i)*r
     person.position.z=-6.86-i*.45-4.51*walk
     person.rotation.y=-1.2-1.94*S(walk,0,.21)
     perform(person,t+i,{look:.33*Math.sin(t+i),walk:Math.sin(pi*walk),distance:walk*4.51})
    })
   }
  }
  for(let i=-5;i<(m===4?32:18);i++){
   if(m===4){
    back.add('tree',5*i,-1.8,-8.4,0,.94)
    back.box(5*i,-2,-22,5,7+rand(i,8)*7,6,0x5e776f,7)
   }else if(m===10)back.box(5*i,-2,-17+rand(i,9)*6,4.7,9+rand(i,35)*16,5,0xadc1bf,i&3)
  }
  if(m===4){
   b.box(0,-2.1,-12,110,.05,43,0x657d80)
   mov.push((t,r)=>set.position.x=-t*4*r)
  }
 }
 if(m===7)woodland(b)
 dressInsert(b,m,mov,scene)
 scene.add(b.finish());set.add(back.finish())
 const cube=new T.BoxGeometry(),sheet=new T.PlaneGeometry(),can=new T.CylinderGeometry(1,1,1,28)
 dispose.push(cube,sheet,can)
 const material=new Map()
 function part(p,x,y,z,w,h,d,color,g=cube){
  if(!material.has(color)){
   const mat=new T.MeshPhongMaterial({color,shininess:42})
   dispose.push(mat);material.set(color,mat)
  }
  const a=new T.Mesh(g,material.get(color));p.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a
 }
 function print(p,x,y,z,w,d,fn){
  const tex=document.createElement('canvas')
  tex.width=768;tex.height=Math.round(768*d/w)
  const g=tex.getContext('2d');g.scale(768/400,768/400)
  fn(g,400,400*d/w)
  const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map})
  dispose.push(mat,map)
  const a=new T.Mesh(sheet,mat);a.rotation.x=-pi/2;a.position.set(x,y,z);a.scale.set(w,d,1);p.add(a);return a
 }
 const target=(o,index=0)=>{targets.push({object:o,side:index,safe:!index});return o}
 const shadow=(x,z,w,d)=>part(table,x,-.001,z,w,.003,d,0x15212a)
 const pocket=m===0||m===5||m===8
 if(pocket){
  const unit=target(group(table)),phone=m===5,rec=m===8
  unit.rotation.y=rec?.24:phone?-.11:.08
  const h=phone?.016:.05
  const shade=shadow(.002,.003,.117,.216)
  shade.rotation.y=unit.rotation.y
  device(unit,phone,h)
  if(!phone){
   for(let j=0;j<9;j++)part(unit,0,h+.007,-.096+j*.004,.089,.003,.002,black)
   part(unit,.04,h/2,-.13,.012,.035,.012,trim,can)
   if(!rec)part(unit,-.047,h/2,-.18,.009,.015,.17,black)
   part(unit,-.064,h/2,.01,.009,.025,.062,gold)
   for(let j=0;j<4;j++)part(unit,-.037+.024*j,h+.008,.084,.018,.008,.017,j===3?gold:0x576b70)
  }
  const panel=print(unit,0,h+.009,phone?0:-.019,.099,phone?.191:.079,(g,w,a)=>{
   g.fillStyle='#0b2737';g.fillRect(0,0,w,a)
   g.fillStyle='#9decdf';g.font='bold 45px monospace';g.fillText(phone?'MIREN':rec?'REC   01':'19  /  U48',26,60)
   for(let j=0;j<40;j++){const u=14+60*rand(j,21);g.fillRect(21+j*9,150-u/2,5,u)}
   if(phone){
    g.fillStyle='#315061';g.fillRect(23,205,350,236)
    g.fillStyle='#ffcf76';g.font='bold 76px monospace';g.fillText('36',53,310)
    g.font='bold 31px monospace';g.fillText('07:42    ●',58,394)
   }else{g.fillStyle='#f1ba54';g.font='bold 38px monospace';g.fillText(rec?'00:12:03':'CH 04',23,266)}
  })
  if(m===0){
   const locked=print(unit,0,h+.0096,-.019,.099,.079,(g,w,a)=>{
    g.fillStyle='#153837';g.fillRect(0,0,w,a);g.fillStyle='#a1ffcf'
    g.font='bold 117px monospace';g.fillText('19',34,148)
    g.lineWidth=19;g.strokeStyle=g.fillStyle
    g.beginPath();g.arc(287,81,42,Math.PI,0);g.stroke()
    g.fillRect(225,77,124,85);g.font='bold 64px monospace'
    g.fillText(['BLOCKED','已停用','已停用'][language],32,274)
   })
   mov.push((t,r,u,ok)=>{locked.visible=ok&&u>=0;panel.visible=!locked.visible})
  }
  if(rec){
   const paused=print(unit,0,h+.009,-.019,.099,.079,(g,w,a)=>{
    g.fillStyle='#092f30';g.fillRect(0,0,w,a)
    g.fillStyle='#a5fff1';g.font='bold 48px monospace';g.fillText('Ⅱ PAUSED',25,69)
    g.fillRect(20,146,355,4)
    g.fillStyle='#f1ba54';g.font='bold 38px monospace';g.fillText('00:12:03',23,266)
   })
   mov.push((t,r,u,pressed)=>{
    paused.visible=pressed&&u>=0
    panel.visible=!paused.visible
   })
  }
  const button=part(unit,0,h+.012,phone?.06:.043,.022,.012,.022,rec?0xdd342d:gold,can)
  if(!m)targets[0].switchMesh=button
  const light=part(unit,.044,h+.01,phone?.084:.06,.005,.007,.005,0xff3621,can)
  if(rec)for(let j=0;j<2;j++)part(unit,-.005+j*.01,h+.019,.043,.005,.002,.016,ink)
  if(!rec)for(let j=-2;j<=2;j++)part(unit,j*.005,h+.019,phone?.06:.043,.003,.002,phone?.014-.002*j:.019-.004*Math.abs(j),ink)
  if(phone){
   const display=print(unit,0,h+.0095,-.021,.089,.095,(g,w,h)=>{
    g.fillStyle='#173d48';g.fillRect(0,0,w,h);g.fillStyle='#bbe1cc'
    g.font='bold 64px monospace';g.fillText('07:42',90,223)
   })
   const tex=display.material.map
   const src=new Image()
   src.onload=()=>{
    tex.image.getContext('2d').setTransform(1,0,0,1,0,0)
    const photo=tex.image.getContext('2d'),w=tex.image.width,h=tex.image.height
    photo.drawImage(src,250,100,218,256,0,0,w,h)
    const glass=photo.createLinearGradient(0,0,w,h)
    glass.addColorStop(0,'#e6feff44');glass.addColorStop(.4,'#e6feff0a');glass.addColorStop(.74,'#120d1600');glass.addColorStop(1,'#04131799')
    photo.fillStyle=glass;photo.fillRect(0,0,w,h);tex.needsUpdate=true
   }
   src.src='details39b.webp'
   // The attachment is the alternate source for the hearing if the skiff
   // cost Pilar her photograph. Keep it on the glass, in the same hand.
   const attachment=print(unit,0,h+.010,-.021,.089,.095,(g,w,a)=>{
    g.fillStyle='#0d2332';g.fillRect(0,0,w,a)
    g.translate(191,211);g.rotate(-.064)
    g.fillStyle='#ffdc86';g.fillRect(-169,-182,342,369)
    g.fillStyle='#382813';g.font='bold 64px monospace';g.fillText('36-048',-129,-109)
    g.fillRect(-149,-83,299,5)
    g.font='bold 48px sans-serif';g.fillText(['FARE','车费','車費'][language],-142,-8)
    g.font='bold 68px monospace';g.fillText('36',54,2)
    g.fillRect(-149,39,299,3);g.fillRect(-149,43,299,2)
    painterInk(g,-147,72,289,81)
   })
   const strip=part(unit,-.041,h+.0102,.032,.082,.0007,.0022,0x73f2c2)
   mov.push((t,r,u,ok)=>{
    const message=ok&&u>.28
    attachment.visible=message;display.visible=!message
    strip.visible=message
    const progress=S(u,.28,10.8)
    strip.scale.x=.082*Math.max(.001,progress)
    strip.position.x=-.041+.041*progress
   })
  }
  if(phone){
   // Set the handset on a ridged nonslip pad. Move the camera, not the phone.
   for(let j=0;j<6;j++)for(const d of [-1,1])part(table,d*(.087+j*.009),.001,.003,.005,.003,.24,0x2a3d45)
  }
  if(rec){
   part(table,.149,.05,-.063,.041,.1,.041,cream,can)
   part(table,.149,.101,-.063,.043,.005,.043,0xf4e6d0,can)
   part(table,.149,.104,-.063,.039,.002,.039,oak,can)
  }
  mov.push((t,r,u)=>{
   button.position.y=h+.012-.006*Math.sin(pi*S(u,0,.4))
   light.visible=u<0&&(!r||Math.sin(8*t)>-.23)
   const lift=phone&&r?.091*S(u,0,1)*(1-S(u,6,10)):0
   unit.position.y=.003+.048*lift
   unit.rotation.x=-.34*lift
  })
 }else{
  const n=m===10?1:2
  let stamp
  if(m===7){
   const press=new Block()
   timestamp(press,'MIREN')
   stamp=press.finish();stamp.scale.setScalar(.26);stamp.position.set(.27,0,-.04)
   table.add(stamp)
   strikeHand(stamp,mov)
  }
  for(let j=0;j<n;j++){
   const safe=[1,4].includes(m)?j===1:j===0
   const x=n===1?0:j?.102:-.102
   const f=target(group(table,x,0,0),safe?0:1)
   f.rotation.y=(j?-.08:.075)
   const thick=m===4?safe?.029:.0016:.007
   const shade=shadow(x+.002,.002,m===4&&!safe?.175:.18,m===4&&!safe?.226:.231)
   shade.rotation.y=f.rotation.y
   if(m===4&&safe){
    part(f,0,.003,0,.192,.006,.246,0x8b7d64)
    for(let i=0;i<7;i++){
     const page=part(f,(rand(i,3)-.5)*.005,.0076+i*.00328,(rand(i,5)-.5)*.006,.174,.0033,.225,i%2?0xc7b18a:0x907e65)
     page.rotation.y=(rand(i,6)-.5)*.05
    }
   }else part(f,0,thick/2,0,.174,thick,.225,m===4?0x988462:0xbcac91)
   const face=print(f,0,thick+.0008,0,.174,.225,(g,w,h)=>{
    if(m===4)return receipt(g,w,h,safe)
    if(m===3)return claim(g,w,h,safe,language)
    documentFace(g,w,h,m,safe,language)
   })
   if(m===1&&safe)validate(f,print,mov,language)
   if(m===4&&safe){
    const cut=print(f,0,thick+.0019,-.024,.174,.112,(g,w,h)=>{
     g.fillStyle='#f8be6599';g.fillRect(0,0,w,h)
     g.fillStyle='#a53820'
     for(let i=0;i<12;i++)g.fillRect(34*i,h-10,21,9)
     g.font='bold 38px sans-serif';g.fillText(['CROPPED OUT','这行被裁掉','呢行剪走咗'][language],24,h-28)
    })
    mov.push((t,r,u,ok)=>{cut.visible=ok&&u>.28&&u<13.3})
   }
   if(safe){
    const seal=m===7?print(f,.04,thick+.0011,.04,.078,.052,stampFace):{}
    const pen=group(f)
    if(m===10){
     part(pen,0,0,0,.006,.153,.006,ink,can)
     part(pen,0,-.066,0,.0065,.019,.0065,gold,can)
     part(pen,0,.05,0,.0067,.006,.0067,gold,can)
     part(pen,.003,.052,.002,.002,.043,.001,gold)
     // Keep the fingertips and cuff on a wrist frame, independent of
     // the nib's small pivot during a stroke. The hand lifts out to camera right.
     const hand=group(f),finger=new T.SphereGeometry(1,14,10)
     hand.scale.setScalar(.85)
     dispose.push(finger)
     const limb=(x,y,z,a,b,d,color,tilt=0,turn=0)=>{
      const joint=part(hand,x,y,z,a,b,d,color,finger)
      joint.rotation.z=tilt;joint.rotation.y=turn
     }
     limb(.061,.006,.014,.053,.024,.039,0xc68966,-.17,-.22)
     limb(.011,-.004,-.012,.026,.009,.01,0xcd906d,.32,-.26)
     limb(.029,.011,-.011,.032,.011,.011,0xd69f80,.21,-.19)
     limb(.008,-.007,.013,.026,.011,.012,0xe0a582,.32,-.22)
     limb(-.005,-.004,.021,.008,.005,.004,0xe6b49c,.12)
     for(let i=0;i<3;i++)limb(.037+i*.01,-.015,.007+i*.012,.029,.008,.009,0xb97656,.26,-.28)
     limb(.12,.006,.029,.048,.03,.035,0xba7958,-.05,-.28)
     limb(.143,.007,.037,.026,.034,.04,0xe5dec9,0,-.29)
     limb(.247,.007,.069,.126,.052,.055,0x203447,.03,-.29)
     // A full looping initial and a return flourish. The nib and the
     // printed line sample the same path in local paper coordinates.
     const path=irenaInk48
     const points=new T.CatmullRomCurve3(path.map(([x,z])=>new V(x*.001,.008,z*.001))).getSpacedPoints(124)
     const map=face.material.map,g=map.image.getContext('2d')
     const plain=g.getImageData(0,0,map.image.width,map.image.height)
     const nib=new V(0,-.076,0)
     let drawn=0
     mov.push((t,r,u,pressed)=>{
      const q=Math.max(0,Math.min(1,(u-(pressed?.24:.84))/4.2))
      const n=Math.round(124*S(q,0,1)),where=points[n]
      if(n!==drawn){
       if(n<drawn){g.putImageData(plain,0,0);drawn=0}
       g.strokeStyle='#193959';g.lineWidth=3.1;g.lineCap='round';g.lineJoin='round';g.beginPath()
       for(let j=drawn;j<=n;j++)g.lineTo(200+points[j].x*400/.174,(.1125+points[j].z)*400/.174)
       g.stroke();map.needsUpdate=true;drawn=n
      }
      const lift=S(u,5.1,7.2)
      pen.rotation.set(.27+.066*Math.sin(q*18),.2,-.59-.052*Math.cos(q*23)-.96*lift)
      pen.position.copy(where).sub(nib.clone().applyQuaternion(pen.quaternion))
      pen.position.y+=.026*(1-S(u,0,.26))+.019*Math.sin(lift*pi)
      pen.position.z+=.043*lift
      pen.position.x+=.26*(1-S(u,-.01,.28)+lift)
      hand.position.set(0,-.036,0).applyQuaternion(pen.quaternion).add(pen.position)
      hand.rotation.y=.06*Math.sin(q*7)
      pen.visible=hand.visible=u>-.01&&lift<1
     })
    }
    mov.push((t,r,u)=>{
     const pull=S(u,0,1.5)
     f.position.y=.001+pull*(m===7||m===10?0:.066)
     f.position.z=m===10?0:.032*pull
     f.rotation.x=(m===7||m===10?0:-.26*pull)
     seal.visible=m===7&&u>.8
     if(m===7){
      const v=S(u,.2,.75)*(1-S(u,.95,1.52))
      stamp.position.set(.313+v*(x+.04-.313),.009*v+.083*Math.sin(pi*v),.04-.12*(1-v))
     }
     if(m===1){
      f.position.x=x-.026*pull
      f.position.z=.05*pull
      f.rotation.y=-.08-.055*pull
     }
     if(m===3||m===4){
      const leave=S(u,5.3,12)
      f.position.x=x+(m===3?.046:-.087)*leave
      f.position.z+=.051*leave
      f.rotation.y=(j?-.08:.075)+(m===3?-.36:.16)*leave
     }
    })
   }
  }
 }
 scene.add(set,table)
 const chase=m===0?underpass(scene,c,table):null
 return {scene,c,m,targets,mov,dispose,chase}
}
export function clearObjects(w){
 if(!w.objects39)return
 release(w.objects39.scene)
 w.objects39.dispose.forEach(a=>a.dispose())
 w.objects39=null
}
export function objects(w,s,t,id){
 if(w.objects39?.m!==s.m||w.objects39.language!==w.opt.lang){clearObjects(w);w.objects39=set(s.m,w.opt.lang);w.objects39.language=w.opt.lang}
 const state=w.cut=w.objects39,{c,scene,targets,mov}=state,m=s.m
 const k=w.opt.reduce?0:1,u=t-(s.at[20]??(s.done[20]?20:99))
 mov.forEach(f=>f(t,k,u,s.at[20]!=null))
 const single=targets.length===1
 // A message is a brief cut-in. Give the player a look back out of
 // the vehicle once the response has played, even when the cue was missed.
 const pocket=m===0||m===1||m===5||m===8
 const outAt=Math.max(18.5,(s.at[20]??18.5)+5.4)
 const r=S(t,.25,m===0?9:5.98)*(pocket?1-S(t,outAt,28.9):1),l=pocket?0:S(t,19,26),a=w.c.aspect
 const w0=m===10?.402:single?.34:m===3||m===4?.454:.47
 const d=(1-r)*(.94+k*.46)+(w0*(.99+.35*Math.sin(l*2)))*r
 const evidence=m===3||m===4||m===7
 const elevation=.11+(evidence?1.24:.97)*r-.25*l
 c.aspect=a;c.fov=360/pi*Math.atan(Math.max(.414,.5/a))
 c.position.set(k*((1-r)*(.22*Math.sin(t*.45)-.35)+(evidence?.029:.078)*Math.sin(t*.33)*r),.19*(1-r)+d*Math.sin(elevation),d*Math.cos(elevation))
 c.lookAt(.04*(1-r),.39*(1-r)+.025*r,-3.7*(1-r)**3)
 if(evidence&&a>1.04){
  // Keep the table level under both slips. Shift the whole lens sideways
  // so the reference on the left never competes with the right-hand slip.
  const offset=Math.min(.103,.054*a),tween=S(t,3.3,5.9)*(1-S(u,0,3.8))
  c.position.lerp(new V(-offset,.407,.154),tween)
  const aim=new V(.04*(1-r),.39*(1-r)+.025*r,-3.7*(1-r)**3)
  c.lookAt(aim.lerp(new V(-offset,.013,.012),tween))
 }
 if(m===5&&s.done[20]){
  const listen=S(u,.06,1.16)*(1-S(u,5.4,8.9))
  c.position.lerp(new V(.052,.203,.132),listen)
  c.lookAt(.04*(1-r)*(1-listen),.39*(1-r)+.025*r,-3.7*(1-r)**3-.018*listen)
 }
 if(m===10&&s.done[20]){
  const stroke=S(u,.25,1.57)*(1-S(u,4.37,6.8))
  c.position.lerp(new V(-.063,.219,.142),stroke)
  c.lookAt(-.012*stroke+.024*stroke*S(u,1,4),.025,.034*stroke)
 }
 if(m===1&&s.done[20]){
  // Follow the booked ticket to the edge of the counter.
  const read=S(u,.1,1.4)*(1-S(u,5.6,8.1))
  c.position.lerp(new V(.062,.317,.17),read)
  c.lookAt(.04*(1-r)+.095*read,.025*r,-3.7*(1-r)**3+.028*read)
 }
 if(m===7&&s.done[20]){
  const ink=S(u,0,1.33)*(1-S(u,5.5,9.5))
  c.position.lerp(new V(-.152,.286,.129),ink)
  c.lookAt(-.063*ink,.025,.035*ink)
 }
 if(m===3&&s.done[20]){
  const hand=S(u,7.8,13)
  const read=S(u,0,1.4)*(1-hand)
  c.position.lerp(new V(-.041,.462,.212),read)
  c.position.lerp(new V(.096,.44,.312),hand)
  c.lookAt(.025-.21*hand-.055*read,.025+hand*.664,-.93*hand+.023*read)
 }
 if(m===4&&s.done[20]){
  const read=S(u,2.5,10.5)
  c.position.lerp(new V(.049,.375,.196),read)
  c.lookAt(.04,.025+read*.066,.032*read)
 }
 if(m===8&&s.done[20]){
  const rise=S(u,1.12,4.3),hear=S(u,9,14)
  c.position.lerp(new V(.17-.16*hear,.59,.54-.49*hear),rise)
  const gaze=new V(.04*(1-r),.39*(1-r)+.025*r,-3.7*(1-r)**3)
  c.lookAt(gaze.lerp(new V(.03,.51,-1.61),rise))
  c.fov-=rise*(a<.82?15:4)
 }
 if(m===7)stampCamera(c,t,k,s.done[20])
 if(state.chase)state.chase(s,t,k)
 c.updateProjectionMatrix();c.updateMatrixWorld();scene.updateMatrixWorld()
 if(m===3||m===8)ensemble(scene,c,t,m)
 w.r.render(scene,c)
 // The sleeve is out of frame until the pen moves. Raycast the actual
 // document and keep its anchor on the signature line in every orientation.
 if(id===20&&m===10)targets[0].focus=targets[0].object.localToWorld(new V(0,.009,.039))
 if(id===20&&!m)targets[0].focus=targets[0].switchMesh.getWorldPosition(new V())
 return id===20?project(targets,c):[]
}
