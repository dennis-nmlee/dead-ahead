// The PM 48 pouch uses the same local origin for the scale, the impact
// and the emergency stop. Dimensions in metres, +Z faces the aisle.
import * as T from './three.js'
import {compact} from './quality45.js?v=48'
import {Block} from './graphics.js?v=49'
import {ease} from './routes.js?v=36'
const brass=0xe5b467,ink=0x11202a,hide=0x47251c,rim=0x9f5636,ivory=0xffe2aa
const sides=[-1,1],pi=Math.PI
const cube=new T.BoxGeometry(),peg=new T.CylinderGeometry(1,1,1,12),ball=new T.SphereGeometry(1,16,9)
function pipe(b,points,r,color){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const tube=new T.TubeGeometry(curve,points.length*3,r,compact()?5:8)
 b.form(tube,0,0,0,1,1,1,color)
}
function die(b,x,y,z,w,h,d,r,color){
 const shape=new T.Shape(),W=w*.5,H=h*.5
 shape.moveTo(-W+r,-H);shape.lineTo(W-r,-H);shape.quadraticCurveTo(W,-H,W,-H+r)
 shape.lineTo(W,H-r);shape.quadraticCurveTo(W,H,W-r,H);shape.lineTo(-W+r,H)
 shape.quadraticCurveTo(-W,H,-W,H-r);shape.lineTo(-W,-H+r);shape.quadraticCurveTo(-W,-H,-W+r,-H)
 const bevel=Math.min(d*.18,.005)
 const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:1,curveSegments:3,bevelSize:bevel,bevelThickness:bevel})
 b.form(geo,x,y,z-d/2,1,1,1,color)
}
function rivet(b,x,y,z,r=.008){
 b.form(peg,x,y,z,r*1.25,.005,r*1.25,hide,pi/2)
 b.form(ball,x,y,z+.003,r,.99*r,.45*r,brass)
}
export function mailbag(b){
 const box=b.box.bind(b)
 // A continuous woven shell with rolled gussets, bulging corners and
 // gathered pleats below the clamped mouth. Texture coordinates follow cloth.
 const xyz=[],uv=[],ix=[],N=compact()?36:58
 const bands=[[.019,.289,.177],[.058,.315,.201],[.12,.328,.208],[.19,.331,.215],[.27,.324,.217],[.33,.314,.21],[.359,.308,.19],[.378,.315,.194],[.397,.302,.181],[.445,.28,.129],[.465,.273,.106]]
 const soften=x=>Math.sign(x)*Math.pow(Math.abs(x),.54)
 bands.forEach(([y,w,d],i)=>{
  for(let j=0;j<=N;j++){
   const a=2*pi*j/N,c=Math.cos(a),s=Math.sin(a)
   const pull=(.006*Math.sin(9*a+5*y)+.005*Math.cos(17*a-7*y))*(.3+2*y)
   xyz.push((w+pull)*soften(c),y+Math.sin(4*a+3*y)*y*.009,(d+pull)*soften(s))
   uv.push(2.9*j/N,y*1.55)
   const k=i*(N+1)+j
   if(j&&i)ix.push(k-N-2,k-1,k,k-N-2,k,k-N-1)
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 b.form(g,0,0,0,1,1,1,0x2f7675,0,0,0,12)
 die(b,0,.032,0,.596,.054,.359,.025,hide)
 box(0,.42,0,.525,.06,.203,ink)
 for(const s of sides){
  // Split brass jaws, webbing up both shoulders and roller buckles.
  box(0,.461,s*.109,.56,.032,.022,hide)
  box(0,.478,s*.108,.562,.008,.024,brass)
  const x=s*.228
  const path=[[x,.027,.174],[x,.159,.201],[x,.321,.196],[x,.385,.177],[x,.457,.105]]
  for(let i=1;i<path.length;i++){
   const [,y,z]=path[i-1],[,Y,Z]=path[i]
   b.form(cube,x,(y+Y)/2,(z+Z)/2,.055,Math.hypot(Y-y,Z-z)+.007,.025,rim,Math.atan2(Z-z,Y-y))
  }
  box(x,.339,.209,.061,.088,.017,hide)
  for(const q of sides){
   box(x+q*.031,.325,.219,.008,.055,.012,brass)
   box(x,.325+q*.026,.219,.069,.008,.013,brass)
  }
  box(x,.329,.226,.006,.037,.006,brass)
  rivet(b,x,.373,.208);rivet(b,x,.103,.207)
  pipe(b,[[s*.29,.04,.129],[s*.32,.25,.123],[s*.295,.39,.112],[s*.264,.464,.074]],.008,hide)
 }
 // Keep the stamped address and lashing clear beneath the grip.
 pipe(b,[[-.158,.376,.168],[-.141,.489,.141],[-.088,.533,.137],[.099,.533,.137],[.153,.485,.125],[.158,.376,.168]],.018,hide)
 b.form(peg,0,.537,.137,.025,.195,.025,0x391d16,0,0,pi/2)
 for(const d of sides){
  b.form(peg,d*.09,.537,.137,.026,.011,.026,brass,0,0,pi/2)
  box(d*.158,.363,.188,.043,.063,.022,hide)
  rivet(b,d*.158,.352,.201)
 }
 die(b,0,.217,.218,.391,.184,.027,.023,hide)
 die(b,0,.217,.236,.362,.15,.008,.013,brass)
 die(b,0,.217,.243,.347,.135,.008,.009,ink)
 b.plane('PM 48',0,.225,.249,.335,0,'#ffdf99')
 for(let i=0;i<22;i++){
  if(i%2===0||!compact())for(const s of sides)box(-.176+i*.0167,.217+s*.082,.235,.008,.002,.002,ivory)
  box(-.095+i*.009,.168,.25,i%3?.003:.005,.02,.002,ivory)
 }
 // Red wax over a tied brass hasp.
 pipe(b,[[.224,.476,.121],[.279,.457,.163],[.29,.369,.173]],.005,brass)
 b.form(peg,.279,.355,.184,.048,.023,.048,0xd43620,pi/2)
 b.form(peg,.279,.355,.197,.036,.004,.036,0x941b13,pi/2)
 box(.279,.355,.201,.042,.006,.007,0xff9147)
 for(const s of sides)box(.279+s*.009,.365,.201,.023,.004,.006,0xff9147,-1,0,-s*.58)
}
export function postmark(b){
 const box=b.box.bind(b)
 die(b,0,.026,0,.273,.043,.126,.013,ink)
 die(b,0,.085,0,.259,.079,.119,.013,0xa83221)
 box(0,.13,0,.254,.008,.118,brass)
 b.plane('PM 48',0,.083,.067,.194,0,'#f8df9b')
 for(const s of sides)rivet(b,s*.112,.084,.067,.005)
 const turned=new T.LatheGeometry([[.001,.134],[.058,.134],[.059,.142],[.043,.149],[.029,.18],[.03,.212],[.042,.232],[.056,.236],[.066,.252],[.062,.279],[.045,.298],[.02,.304],[.001,.306]].map(v=>new T.Vector2(...v)),18)
 b.form(turned,0,0,0,1,1,1,0x783623)
 for(const y of [.142,.228])b.form(peg,0,y,0,y<.15?.061:.043,.011,y<.15?.061:.043,brass)
}
export function scale(b,k){
 const box=b.box.bind(b)
 box(0,.086,.065,.79,.11,.65,0x606f78,14)
 box(0,.148,.065,.757,.014,.615,ink)
 for(const side of sides){
  box(side*.361,.159,.065,.012,.008,.57,brass)
  box(side*.309,.032,.318,.086,.061,.085,ink)
 }
 die(b,0,.48,-.251,.61,.8,.064,.04,ink)
 die(b,0,.69,-.205,.534,.304,.036,.027,0x859597)
 die(b,0,.686,-.181,.503,.263,.019,.024,0x10232b)
 const row=new Block()
 row.plane('PM  48',-.022,.726,-.164,.414,0,'#8ffad5')
 for(let i=0;i<15;i++)row.box(-.199+i*.028,.598,-.161,.017,.021,.005,i<11?0x5fefc6:0x2f4650,i<11?-2:-1)
 k.display=row.finish();b.group.add(k.display)
 for(const s of sides)for(const q of sides)rivet(b,s*.24,.685+q*.122,-.165,.006)
}
export function mailRack(b,kit){
 const box=b.box.bind(b)
 // The rack is lit under the cornice. Individual packets are strapped
 // and labelled only along the visible face of the pigeonholes.
 for(const s of sides){
  const X=s*1.47
  for(let j=0;j<4;j++){
   const x=X+(j-1.5)*.22
   box(x,1.55,-1.94,.012,.97,.17,0x8b6244)
   for(let i=0;i<5;i++){
    const y=1.173+.155*i
    box(x+.08,y,-1.876,.136,.066,.105,(j+i)%2?0x906543:0xd7b483)
    box(x+.09,y,-1.818,.021,.064,.007,ivory)
   }
  }
  box(s*.786,2.084,-1.963,.123,.445,.042,ink)
  box(s*.786,2.084,-1.927,.066,.407,.033,0xffdc9c,-2)
  // Polished highlights and inset dark panels on the doors.
  for(let j=0;j<8;j++)box(s*(.124+.069*j),.58,-2.061,.014,.407,.009,0x364c53)
 }
 for(const s of sides)box(s*1.265,2.777,.175,.079,.315,.077,brass)
 b.form(peg,0,2.672,.175,.032,2.72,.032,brass,0,0,pi/2)
 box(0,2.163,-2.007,.858,.176,.089,ink)
 const lamps=new Block()
 for(let j=-5;j<=5;j++)lamps.box(j*.069,2.16,-1.958,.05,.097,.026,0xff4b15,-2)
 kit.brake=lamps.finish()
 b.group.add(kit.brake)
}
// Passing bridge trusses modulate the light falling through the windows.
// Exponential decay on the final carriage sway when the brakes come on.
export function trainMotion(w,k,t,still,rig){
 const stop=ease((t-18.65)/2.75)
 const time=still?0:railTime(t)
 k.reflection.value=time
 k.display.visible=t<19.56
 k.brake.visible=t>=18.68&&t<26.5
 if(w.fill){
  const p=still?0:(.5+.5*Math.cos(time*5.43))**4
  w.fill.color.setHex(stop>.02?0xff9442:0xffcf84)
  w.fill.intensity=5.7-1.74*p+.8*stop
 }
 if(w.key){
  w.key.color.setHex(0xffdeb5)
  w.key.intensity=1.88+(still?0:.47*Math.sin(time*2.6))-.41*stop
 }
 if(!still){
  rig.roll+=.009*Math.sin(time*2.6)*(1-stop)
  rig.pos[0]+=.033*Math.sin(time*2.6)*(1-stop)
 }
}

// Integrated displacement of the carriage as it decelerates from cruise.
// All moving reflections and the parallax outside use this same clock.
export function railTime(t){
 const coast=Math.max(0,Math.min(t-18.65,2.75))
 return Math.min(t,18.65)+coast*(1-coast/5.5)
}
export function vault(b,z,L,i){
 const box=b.box.bind(b)
 // The curved steel clerestory narrows the reading of the broad saloon.
 // A single row of frosted brass lamps picks out the guard's route.
 for(const q of sides){
  box(q*1.261,2.831,z,.221,.15,L,0x56392c,13)
  box(q*1.171,2.762,z,.057,.054,L,brass)
  box(q*.709,2.908,z,.041,.046,L,0xa87e4b)
  for(let j=0;j<4;j++)box(q*(.223+.128*j),2.91,z,.116,.047,L-.01,0x976347,13)
 }
 for(let j=0;j<3;j++){
  const Z=z+(j-1)*L/3
  box(0,2.855,Z,2.519,.128,.082,0x80523d)
  box(0,2.821,Z+.048,2.522,.051,.028,brass)
  for(const q of sides){
   box(q*1.536,2.568,Z,.808,.139,.112,0x79492f,-1,0,-q*.68)
   box(q*1.536,2.581,Z+.062,.806,.039,.025,brass,-1,0,-q*.68)
   box(q*1.831,2.161,Z,.091,.402,.138,hide)
   box(q*1.831,1.974,Z,.123,.082,.163,brass)
  }
  for(const [y,r,h,color] of [[2.791,.321,.062,hide],[2.749,.274,.029,brass],[2.703,.222,.074,0xffd79b],[2.663,.227,.028,brass]]){
   b.form(peg,0,y,Z,r,h,r,color,0,0,0,color===0xffd79b?-2:-1)
  }
  b.form(ball,0,2.651,Z,.206,.064,.206,0xffe7a8,0,0,0,-2)
 }
 if(i===0){
  const Z=z-L*.31
  box(0,2.36,Z,2.814,.407,.125,ink)
  for(const q of sides){
   box(q*1.29,2.5,Z,.045,.626,.05,brass)
   box(0,2.36+q*.198,Z+.065,2.85,.022,.03,brass)
  }
  b.plane('04    MAIL     ↑',0,2.363,Z+.068,1.86,0,'#ffdf93')
 }
}

// The guard and Yan take different tools to the same chain-of-custody
// slip. Both actions run from the actual tap time and survive a reload.
const V=T.Vector3
const switchAt=(age,a,b)=>ease((age-a)/(b-a))
const flourish=new T.CatmullRomCurve3([
 [-83,13],[-66,-21],[-48,-12],[-70,9],[-58,18],[-34,-11],[-45,7],
 [-30,-3],[-22,6],[-9,-11],[-16,6],[5,-5],[4,8],[31,-20],[24,-7],
 [10,7],[34,1],[45,-3],[42,7],[71,-7],[-52,18],[63,13],[78,16]
].map(([x,z])=>new V(x*.001,.002,.033+z*.001)))

function custodyCard(k){
 const b=new Block()
 b.box(0,-.014,0,.293,.02,.233,0x503424,13)
 b.box(0,-.003,0,.266,.006,.204,0xffeed1)
 b.box(0,.001,-.026,.241,.001,.002,0x895a37)
 b.box(0,.001,.078,.241,.001,.002,0x895a37)
 for(let j=0;j<18;j++)b.box(-.105+j*.012,.001,-.016,j%3?.008:.005,.001,.004,0xd3af7e)
 for(const q of sides){
  b.box(.139*q,-.004,0,.002,.002,.23,brass)
  b.box(.093*q,.005,-.095,.031,.009,.031,0x344751)
  b.box(.093*q,.011,-.095,.026,.004,.009,brass)
 }
 const header=new Block()
 header.plane('U48   /   04',0,0,0,.219,0,'#ffdc9f')
 const head=header.finish();head.rotation.x=-pi/2;head.position.set(0,.002,-.056)
 b.group.add(head)
 // Yan supports the board from its near edge, away from the writing line.
 b.form(ball,-.119,-.036,.09,.048,.029,.058,0xba7e51)
 b.form(ball,-.124,.004,.072,.014,.014,.038,0xd39465,-.12,-.35)
 b.form(ball,-.115,.016,.054,.009,.003,.013,0xeab495,-.1,-.35)
 const cuff=new V(-.145,-.058,.122),elbow=new V(-.481,-.394,.708)
 const axis=elbow.clone().sub(cuff),L=axis.length()
 const angles=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()))
 for(const [dist,len,radius,color] of [[.48,L,.061,0x16354a],[.02,.047,.055,0x193246],[.044,.009,.058,0xcb9344]]){
  const center=cuff.clone().lerp(elbow,dist)
  b.form(peg,...center.toArray(),radius,len,radius,color,angles.x,angles.y,angles.z)
 }
 k.card=b.finish();k.r.add(k.card)
 // The wet postmark shows through the paper fibres. Render its ink
 // once on a transparent plane and reveal it exactly at contact.
 k.print=new T.Group()
 k.card.add(k.print)
 if(typeof document!=='undefined'){
  const pad=document.createElement('canvas')
  pad.width=512;pad.height=224
  const g=pad.getContext('2d')
  g.strokeStyle=g.fillStyle='#a02113'
  for(let i=0;i<2;i++){
   g.lineWidth=i?4:9
   g.beginPath();g.ellipse(256,112,241-13*i,103-13*i,0,0,2*pi);g.stroke()
  }
  g.textAlign='center'
  g.font='bold 85px monospace';g.fillText('PM 48',256,142)
  g.font='bold 29px monospace';g.fillText('B E L L A C',256,65)
  g.fillText('06:10',256,179)
  for(const d of sides){
   g.beginPath();g.arc(256+171*d,113,9,0,pi*2);g.fill()
  }
  for(let j=0;j<720;j++)g.clearRect((j*3571)%509,(j*479)%223,3,2)
  const tex=new T.CanvasTexture(pad)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2
  const geo=new T.PlaneGeometry(.172,.075)
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
  const seal=new T.Mesh(geo,mat)
  seal.userData.local=true
  geo.addEventListener('dispose',()=>{mat.dispose();tex.dispose()})
  k.print.add(seal)
 }
 k.print.position.set(0,.003,.031)
 k.print.rotation.set(-pi/2,0,.083)
 const inkStroke=new T.TubeGeometry(flourish,96,.00194,5,false)
 k.stroke=new T.Mesh(inkStroke,new T.MeshBasicMaterial({color:0x133c68}))
 k.stroke.userData.local=true
 inkStroke.addEventListener('dispose',()=>k.stroke.material.dispose())
 k.card.add(k.stroke)
 const nib=new Block()
 nib.form(peg,0,.089,0,.007,.151,.007,0x14283e)
 nib.form(new T.CylinderGeometry(.007,.001,1,10),0,.009,0,1,.018,1,brass)
 for(const h of [.029,.133,.15])nib.form(peg,0,h,0,.008,.006,.008,brass)
 nib.box(.009,.133,0,.002,.051,.004,brass)
 k.nib=nib.finish();k.r.add(k.nib)
 // A separate hand grips the turned handle throughout the downstroke.
 const glove=new Block(),skin=0xd89263
 glove.form(ball,.094,.255,.018,.103,.068,.109,skin,0,-.61)
 for(let i=0;i<4;i++)glove.form(ball,.016,.301-.032*i,-.039,.091,.022,.035,0xbf784d,0,.28)
 glove.form(ball,.033,.226,.071,.087,.026,.032,skin,0,-.49,.09)
 glove.form(ball,-.019,.23,.093,.023,.017,.021,0xf1b798)
 glove.form(ball,.193,.247,.103,.11,.067,.072,skin,0,-.61)
 glove.form(ball,.252,.237,.152,.054,.088,.097,brass,0,-.66)
 glove.form(ball,.492,.214,.367,.345,.111,.117,0x16364a,0,-.69,-.06)
 k.stampHand=glove.finish();k.witness.add(k.stampHand)
}
export function attest(k,rig,age,signing){
 if(!k.card){
  if(age<0)return
  custodyCard(k)
 }
 const raise=switchAt(age,.04,1.38),write=switchAt(age,1.46,2.85)
 const press=switchAt(age,.35,1.75),lift=switchAt(age,1.94,2.71)
 const close=switchAt(age,.52,1.5)
 const card=k.card
 card.visible=age>0
 card.position.set(signing?-.387:.127,.92-.52*(1-raise),.47+1.37*(1-raise)+(signing?0:.84))
 card.rotation.x=-.25*raise
 const local=v=>v.applyQuaternion(card.quaternion).add(card.position)
 k.print.visible=!signing&&age>=1.74
 k.stroke.visible=signing&&write>0
 k.stroke.geometry.setDrawRange(0,Math.ceil(write*96)*30)
 k.nib.visible=signing&&age>.13
 k.stampHand.visible=!signing&&age>.04
 if(age<0)return
 if(signing){
  const take=switchAt(age,.42,1.47)
  const start=k.palm.clone().applyQuaternion(k.guard.quaternion).add(k.guard.position)
  start.add(new V(.056,-.04,.14))
  const nib=local(flourish.getPointAt(write))
  nib.y+=.156*switchAt(age,2.85,3.39)
  nib.x-=.144*switchAt(age,2.85,3.39)
  k.nib.position.copy(start).lerp(nib,take)
  k.nib.rotation.set(-.34-.39*take,0,.47+.32*take)
 }else{
  // Pull the actual stamp out of the sliding bag. Convert the desk
  // coordinates into its parent's space, preserving the bag's rotation.
  const dest=local(new V(.29*lift,.004+.21*Math.sin(pi*press)+.29*lift,.031-.08*lift))
  const inv=k.bag.quaternion.clone().invert()
  k.witness.position.lerp(dest.sub(k.bag.position).applyQuaternion(inv),press)
  k.witness.quaternion.slerp(inv.multiply(card.quaternion),press)
  k.witness.scale.setScalar(1-.412*press)
  k.stampHand.position.set(.82*(1-switchAt(age,.04,.35)),.24*(1-switchAt(age,.04,.35)),0)
 }
 // Frame the mark until it can be read even on the last permitted tap.
 const reveal=switchAt(age,2.42,4.2)
 const lens=local(new V((signing?.081:-.075)*(1-reveal),.464-.047*reveal,.308-.129*reveal))
 const target=local(new V(0,.008,.003))
 for(const [key,point] of [['pos',lens],['look',target]]){
  rig[key]=new V(...rig[key]).lerp(k.r.localToWorld(point),close).toArray()
 }
}
export function penWrist(age){
 const p=flourish.getPointAt(switchAt(age,1.46,2.85))
 p.applyAxisAngle(new V(1,0,0),-.25)
 return p.add(new V(-.079,1.00,.315)).addScaledVector(new V(-.144,.156,0),switchAt(age,2.85,3.39))
}
