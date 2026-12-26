import {compact} from './quality45.js?v=45'
import {depot,coachSkin,consoleDetail,gateFinish,claimsCounter} from './sets45.js?v=45'
// Close-up props for the evacuation, audit and port filing.
// Work at desk height in metres. Batch mechanical parts by finish.
import * as T from './three.js'
import {Block} from './graphics.js?v=45'
const sides=[-1,1],ink=0x17232b,blue=0x204b59,steel=0x9cabb0,cream=0xe5e1d5,
 gold=0xe6a747,black=0x0c161c,lit=0xffe0a5,red=0x991f17,pi=Math.PI
const pin=new T.CylinderGeometry(1,1,1,12),tube=new T.CylinderGeometry(1,1,1,32)
const round=new T.SphereGeometry(1,16,9)
const fix=(b,x,y,z,r=.004,c=steel)=>b.form(pin,x,y,z,r,.004,r,c,pi/2)
const slab=(b,x,y,z,w,h,d,c,r=.01)=>{
 b.box(x,y,z,w-2*r,h,d,c)
 for(const side of sides){
  b.box(x+side*(w-r)/2,y,z,r,h,d-2*r,c)
  for(const j of sides)b.form(pin,x+side*(w/2-r),y,z+j*(d/2-r),r,h,r,c)
 }
}
function label(parent,x,y,z,w,h,paint,rx=0){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 const width=compact()?512:1024,height=Math.ceil(width*h/w)
 canvas.width=width;canvas.height=height
 const c=canvas.getContext('2d')
 if(typeof c?.createLinearGradient!=='function'||!c.createLinearGradient(0,0,1,1)?.addColorStop)return
 if(width<1024)c.scale(width/1024,width/1024)
 paint(c,1024,Math.ceil(1024*h/w))
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=compact()?1:4
 const g=new T.PlaneGeometry(w,h),mat=new T.MeshBasicMaterial({map:tex})
 const obj=new T.Mesh(g,mat);obj.position.set(x,y,z);obj.rotation.x=rx
 obj.userData.local=true;parent.add(obj)
 g.addEventListener('dispose',()=>{tex.dispose();mat.dispose();canvas.width=canvas.height=1})
 return obj
}
const contact=new T.PlaneGeometry(),falloff=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 st;void main(){vec2 a=abs(st-.5);float d=length(a*a);gl_FragColor=vec4(.009,.012,.017,.56*(1.-smoothstep(.03,.225,d)));}'})
function shade(parent,x,y,z,w,d){
 const patch=new T.Mesh(contact,falloff)
 patch.position.set(x,y,z);patch.rotation.x=-pi/2
 patch.scale.set(w,d,1);patch.raycast=()=>{};parent.add(patch)
 return patch
}
export function ledgerRow(b,i,revealed=false){
 b.box(0,0,0,1.42,.242,.019,ink)
 label(b.group,0,0,.0105,1.418,.24,(g,w,h)=>{
  const tint=['#91d6c6','#f59d6c','#f1c579'][i]
  const glass=g.createLinearGradient(0,0,w,h)
  glass.addColorStop(0,'#163440');glass.addColorStop(.51,'#122734');glass.addColorStop(1,'#091622')
  g.fillStyle=glass;g.fillRect(0,0,w,h)
  g.fillStyle=tint;g.fillRect(0,0,7,h)
  g.font='600 24px monospace';g.fillText('0'+(i+1),41,49)
  g.strokeStyle=tint;g.lineWidth=3;g.beginPath();g.arc(57,105,11,0,Math.PI*2);g.stroke()
  g.fillStyle='#54717a';g.fillRect(108,25,2,h-50)
  g.fillStyle='#c1d5dc';g.font='500 63px monospace'
  g.fillText(['17:00','18:00','09:00'][i],152,118)
  g.fillStyle=tint;g.fillRect(408,88,51,3)
  g.font='bold 72px sans-serif';g.fillStyle=i===2?tint:'#f9f0da'
  g.fillText(i===2?revealed?'IRENA':'• • •':i?'VALE':'ENO',507,118)
  g.fillStyle='#6c8a95'
  for(let j=0;j<32;j++)g.fillRect(863+j*4,48,1+(j*7%3),j%3?30:38)
  g.font='24px monospace';g.fillText(['UP / 48','PAY / 48','ID / 01'][i],868,120)
  g.save()
  const gloss=g.createLinearGradient(0,0,w*.92,0)
  gloss.addColorStop(0,'#d6faf712');gloss.addColorStop(.333,'#d6faf702')
  gloss.addColorStop(.67,'#d6faf708');gloss.addColorStop(.68,'#c6f0fa03')
  gloss.addColorStop(.94,'#d6faf70e');gloss.addColorStop(1,'#c8d7f404')
  g.fillStyle=gloss;g.fillRect(0,0,w,h)
  g.restore()
  g.fillStyle='#c1e8ff0a'
  for(let j=1;j<h;j+=4)g.fillRect(0,j,w,1)
 })
}
export function terminal(b){
 consoleDetail(b)
 // A deep-set display, ventilation slots, swivelling stand and a split keyboard.
 slab(b,0,.008,-.056,.68,.024,.4,ink)
 b.box(0,.23,-.083,.124,.42,.13,steel,14)
 b.box(0,.633,-.032,1.56,1.04,.105,0x101d25)
 b.box(0,.632,.025,1.492,.974,.011,0x071720)
 b.box(0,.111,.014,1.57,.032,.056,steel,14)
 for(const q of sides){
  b.box(.777*q,.633,.0,.018,1.021,.064,steel,14)
  for(let i=0;i<10;i++)b.box(q*(.46+.023*i),1.155,-.034,.012,.003,.052,black)
 }
 b.plane('U48    /    AUDIT',-.34,1.04,.036,.63,0,'#b9deef')
 for(let j=0;j<3;j++)b.box(.624+.025*j,1.048,.035,.016,.016,.004,j===2?gold:0x69c4a0,-2)
 for(let i=0;i<5;i++){
  const x=.974+.006*Math.sin(i),y=.018+i*.031
  b.box(x,y,-.016,.348,.027,.48,0xe2d6bc)
  b.box(x,y+.014,-.018,.356,.004,.49,i%2?blue:0xb28854)
  b.box(x,y,.227,.356,.031,.009,i%2?blue:0xb28854)
  b.box(x-.044,y,.232,.175,.023,.002,cream)
  for(let j=0;j<5;j++)b.box(x-.119+.018*j,y,.234,.009+j*.003,.005,.002,ink)
 }
 b.add('radio',-.985,0,-.075,.17,1)
 b.box(0,.016,.275,.68,.022,.173,0x59636a,14)
 for(let j=0;j<5;j++)for(let i=0;i<17;i++){
  if(j===4&&i>3&&i<11)continue
  b.box(i*.039-.312+(j===4&&i===3?.137:0),.033,.215+j*.031,j===4&&i===3?.307:.035,.015,.027,i===16&&j===2?gold:ink)
 }
 b.form(round,.453,.022,.236,.052,.031,.086,ink)
 b.box(.453,.05,.211,.005,.01,.024,steel)
 shade(b.group,0,.003,.093,.92,.45)
 shade(b.group,.98,.001,0,.54,.7)
 // Surface light falls on the papers when the ledger is opened.
 if(compact())return
 const spill=new T.PointLight(0x94cce5,.49,1.32)
 spill.position.set(.32,.48,.13);b.group.add(spill)
}
export function timestamp(b,office='U48'){
 // Steel punch press carried by two posts with a return spring and a turned grip.
 slab(b,0,.012,0,.296,.024,.193,0x151923,.024)
 slab(b,0,.032,0,.283,.019,.184,steel,.02)
 slab(b,0,.064,0,.266,.048,.164,red,.022)
 slab(b,0,.092,0,.274,.012,.171,0xbc3520,.019)
 b.box(0,.065,.083,.182,.038,.006,black)
 if(typeof document!=='undefined')b.plane(office,0,.066,.087,.133,0,'#ffd09d')
 for(const q of sides){
  b.form(tube,.104*q,.131,0,.009,.108,.009,steel)
  for(let j=0;j<8;j++)b.form(pin,.104*q,.108+j*.009,0,.014,.004,.014,j%2?0x8296a0:ink)
  fix(b,.113*q,.064,.081,.006)
  b.form(pin,.104*q,.187,0,.015,.009,.015,ink)
 }
 slab(b,0,.18,0,.246,.017,.073,0xa7b7bd)
 const curve=[[0,.092],[.052,.093],[.054,.106],[.043,.122],[.031,.133],[.025,.191],[.033,.213],[.025,.23],[.052,.25],[.073,.266],[.079,.29],[.077,.314],[.058,.332],[.036,.34],[0,.341]]
 b.form(new T.LatheGeometry(curve.map(p=>new T.Vector2(...p)),32),0,0,0,1,1,1,0xb82617)
 for(const y of [.116,.201,.208,.225])b.form(tube,0,y,0,y<.12?.049:.034,.006,y<.12?.049:.034,gold)
 b.form(tube,0,.34,0,.031,.002,.031,0xeac27e)
}
function manifest(b){
 slab(b,0,.019,0,.85,.035,.564,0xb08957,.015)
 for(let j=0;j<9;j++){
  b.box(.013*Math.sin(j),.035+j*.004,0,.795,.0037,.523,j%3?0xe1d8c5:0xc2b49e)
 }
 label(b.group,0,.071,0,.79,.523,(g,w,h)=>{
  g.fillStyle='#f6e8c9';g.fillRect(0,0,w,h)
  g.fillStyle='#20333d';g.font='bold 46px monospace';g.fillText('SENDA   /   U48',38,70)
  g.fillRect(35,95,w-70,7)
  g.font='28px monospace';g.fillText('36–048',870,64)
  for(let j=0;j<13;j++){
   g.fillStyle='#b0a797';g.fillRect(36,128+39*j,w-72,2)
   g.fillStyle='#766f66'
   for(let i=0;i<5;i++)g.fillRect(42+178*i,144+39*j,55+((i*23+j*14)%99),5)
  }
  g.fillStyle='#313d45';for(let i=0;i<43;i++)g.fillRect(794+i*4,545,1+(i%3),65)
 },-pi/2)
 b.box(-.351,.074,0,.028,.003,.544,0x345260)
 slab(b,-.65,.028,.054,.302,.054,.286,0x0d1c28)
 b.box(-.65,.06,.054,.273,.012,.257,0x7e251d)
 b.add('radio',.86,0,0,0,1.32)
 shade(b.group,0,.004,.015,1.13,.83);shade(b.group,-.65,.006,.05,.46,.42)
}
export function portDesk(r){
 const b=new Block()
 manifest(b)
 const mounted=b.finish();mounted.position.y=.967;r.add(mounted)
 const canopy=new Block(),box=canopy.box.bind(canopy)
 // Three-sided shelter behind the case officer. Open toward the passenger.
 box(0,1.39,-1.78,3.39,2.78,.084,0x163241,20)
 box(0,1.41,-1.715,3.13,1.14,.081,0x22303b)
 for(let i=-2;i<=2;i++){
  const x=.604*i
  box(x,1.46,-1.66,.568,.96,.045,0x385364)
  for(let j=0;j<11;j++)box(x,1.91-j*.036,-1.627,.567,.023,.054,0x6f8891,14,0,-.025)
  box(x,1.01,-1.61,.562,.017,.05,gold)
 }
 for(const q of sides){
  const x=q*1.613
  box(x,1.386,-.82,.12,2.77,1.8,0x6b8991,20)
  box(x,1.45,.14,.118,2.9,.12,steel,14)
  for(let j=0;j<8;j++)box(x,1.03+.116*j,.206,.114,.055,.018,j%2?ink:gold)
  for(const z of [-1.71,.32])box(q*1.8,.45,z,.22,.9,.25,0xf3b546)
  box(x*.73,2.565,-.636,.981,.067,.158,lit,-2)
 }
 box(0,2.744,-.55,3.84,.215,2.58,0x526e79,20)
 box(0,2.612,-.55,3.805,.055,2.57,ink)
 box(0,2.72,.75,3.84,.327,.047,ink)
 box(0,2.537,.737,3.84,.024,.056,gold,-2)
 canopy.plane('SENDA    /    06',0,2.724,.778,1.37,0,'#ffce7c')
 canopy.plane('U48',-.826,2.226,-1.682,.451,0,'#cbe3e7')
 box(-.82,1.524,-1.403,.789,.694,.26,0x2d4452)
 for(let j=0;j<6;j++){
  box(-.82,1.22+j*.11,-1.26,.749,.097,.047,0x67828a,14)
  box(-.82,1.22+j*.11,-1.232,.264,.052,.023,ink)
  box(-.82,1.22+j*.11,-1.216,.18,.018,.014,cream)
 }
 box(0,.018,-.26,3.53,.035,2.79,0xa8b4bb,17)
 for(let j=0;j<2;j++)box(0,.061,-.221+1.212*j,3.39,.009,.041,gold)
 claimsCounter(canopy)
 r.add(canopy.finish())
 const warm=new T.PointLight(0xffcf91,2.6,4.8)
 warm.position.set(-.41,2.35,-.25);r.add(warm)
}
export function gateDetail(root){
 const b=new Block()
 for(const q of sides){
  const x=q*2.17
  b.box(x,.106,.012,.68,.213,.648,0xb4b6aa,17)
  for(const j of [-1,1])b.box(x+.132*j,1.29,.185,.022,1.72,.023,ink)
  for(let i=0;i<5;i++)b.box(x,.41+i*.312,.183,.24,.136,.021,ink,-1,0,q*.37)
  b.box(x,2.76,.084,.231,.542,.254,ink)
  for(let j=0;j<2;j++)b.form(tube,x,2.65+.229*j,.224,.081,.056,.081,j===1?0xff663d:0x24464b,pi/2,0,0,j===1?-2:-1)
  b.box(q*1.16,3.618,0,.976,.046,.119,lit,-2)
 }
 const x=-.77
 b.box(x,.095,.004,.68,.174,.725,0xdbd0b8,17)
 b.box(x,1.44,.053,.46,.043,.656,steel,14)
 b.box(x,1.486,-.115,.234,.052,.104,ink)
 for(const q of sides){
  b.box(x+q*.167,.484,.304,.018,.599,.041,steel,14)
  for(let i=0;i<3;i++)fix(b,x+q*.14,.285+i*.224,.282,.012)
 }
 b.box(x,.494,.276,.242,.306,.013,steel)
 for(let i=0;i<9;i++)b.box(x,.372+i*.03,.285,.203,.012,.022,ink)
 b.box(x,1.343,.297,.425,.023,.252,ink)
 b.box(x,.808,.307,.366,.02,.086,steel)
 for(let j=0;j<12;j++)b.box(x-.154+j*.028,.70,.28,.018,.065,.023,j%2?ink:gold,-1,0,.26)
 gateFinish(b)
 root.add(b.finish())
}
export function coachDetails(bus,r){
 const b=new Block()
 // Coach faces away from the column of people. Z negative is the engine hatch.
 b.box(0,1.795,-5.429,2.07,1.265,.034,0x113440)
 b.box(0,2.667,-5.438,1.92,.361,.041,ink)
 b.box(0,2.669,-5.464,1.24,.011,.015,gold,-2)
 for(let j=0;j<5;j++)b.box(0,1.39+.086*j,-5.469,1.84,.032,.061,0x174248)
 const sign=new T.Group();sign.rotation.y=pi;sign.position.set(0,0,-5.511)
 const a=new Block()
 a.plane('MIREN    02',0,2.668,0,1.397,0,'#ffbc6a')
 a.plane('MR  627',0,.748,.115,.68,0,'#e3bd79')
 sign.add(a.finish());bus.add(sign)
 for(const q of sides){
  const x=q*1.056
  b.box(x,.916,-5.496,.222,.674,.066,ink)
  for(let j=0;j<4;j++)b.box(x,.723+j*.138,-5.538,.171,.103,.026,j===3?gold:j===0?cream:0xf3442f,-2)
  b.box(1.23*q,.986,0,.02,.068,10.48,cream)
  for(let i=-4;i<=4;i++){
   b.box(q*1.185,2.043,i*1.096,.105,1.689,.075,0x0e1f2a)
   b.box(q*1.257,.65,1.094*i,.028,.017,.214,steel)
   b.box(q*1.246,.843,i*1.094-.517,.029,.597,.014,0x102b33)
   b.box(q*1.257,.472,i*1.096,.023,.068,.113,lit,-2)
  }
  b.box(q*1.186,2.834,0,.098,.126,10.389,0x133543)
  for(let i=0;i<3;i++){
   b.box(q*.846,.587+i*.092,-5.567,.28,.038,.027,0x254454)
  }
 }
 b.box(0,.478,-5.502,2.277,.158,.102,0x1e2a33)
 b.box(0,1.15,-5.487,1.969,.055,.035,cream)
 b.box(0,2.977,-5.431,1.11,.052,.059,0xff5332,-2)
 coachSkin(b)
 bus.add(b.finish())
 shade(bus,0,.042,0,3.9,14.1)
 const q=new Block()
 for(let i=0;i<3;i++){
  const x=2.93+i*1.8
  q.box(x,1.43,-1.76,.074,2.86,.074,steel,14)
  q.box(x,2.815,-1.75,1.8,.083,3.01,0xb8d1d0,20)
  q.box(x,2.27,-.25,1.82,.29,.065,ink)
  q.box(x,2.076,-.26,1.82,.037,.073,gold)
  q.plane(['02','03','04'][i],x,2.273,-.21,.947,0,'#ffc683')
  q.add('bench',x,.02,-2.22,0,.92)
  q.add('suitcase',x+.42,.03,-1.37,.11,.84)
  q.add('bag',x,.012,-1.3,.17,.77)
 }
 depot(q,r)
 r.add(q.finish())
}
// The serial, amount, signature and ink mark have to survive the moving close-up.
export function fareCopy(parent){
 label(parent,0,-.002,.0165,.488,.375,(g,w,h)=>{
  const paper=g.createLinearGradient(0,0,w,h)
  paper.addColorStop(0,'#ffe790');paper.addColorStop(.58,'#ebc666');paper.addColorStop(.64,'#f6d475');paper.addColorStop(1,'#dca94f')
  g.fillStyle=paper;g.fillRect(0,0,w,h)
  g.fillStyle='#4f33150e'
  for(let i=0;i<17000;i++)g.fillRect((i*9317)%w,((i*32719)%13523)*h/13523,2,1)
  g.fillStyle='#79552a'
  for(let i=0;i<2;i++)for(let y=26;y<h;y+=42){
   g.beginPath();g.arc(i?w-22:22,y,8,0,2*Math.PI);g.fill()
  }
  g.fillStyle='#212e35';g.fillRect(52,43,492,105)
  g.font='bold 79px monospace';g.fillStyle='#ffe583';g.fillText('36-048',88,124)
  g.fillStyle='#222b33';g.font='bold 44px monospace';g.fillText('MIREN',736,118)
  g.fillRect(52,166,w-104,6)
  g.font='bold 260px monospace';g.fillText('36',630,410)
  g.fillRect(61,250,227,86);g.fillRect(50,334,252,35)
  g.fillStyle='#e8c567'
  for(let i=0;i<5;i++)g.fillRect(74+42*i,265,33,47)
  for(const x of [101,251]){
   g.fillStyle='#222b33';g.beginPath();g.arc(x,371,26,0,2*Math.PI);g.fill()
   g.fillStyle='#edce6c';g.beginPath();g.arc(x,371,11,0,2*Math.PI);g.fill()
  }
  g.fillStyle='#342c27';g.font='bold 38px monospace';g.fillText('×  1',351,363)
  g.fillRect(52,460,w-104,4);g.fillRect(52,661,710,3)
  g.strokeStyle='#202b4c';g.lineWidth=8;g.lineJoin='round'
  g.beginPath();g.moveTo(105,636)
  g.bezierCurveTo(421,380,169,722,190,642);g.bezierCurveTo(274,542,172,700,324,605)
  g.bezierCurveTo(329,667,376,524,373,611);g.bezierCurveTo(378,683,495,538,509,627)
  g.bezierCurveTo(592,617,683,624,293,649);g.stroke()
  g.fillStyle='#202b4c';g.beginPath();g.ellipse(640,626,33,20,-.43,0,2*Math.PI);g.fill()
  for(let j=0;j<7;j++)g.fillRect(634+53*Math.sin(j*4),627+34*Math.cos(j*2),4+j,5)
  g.font='bold 30px monospace';g.fillText('048 / 048',52,722)
  for(let x=800;x<972;x+=7)g.fillRect(x,563,2+Math.sin(x)*2,147)
 })
}
// Weathered document satchel. It rests entirely on the right of the radio.
export function depotBag(b){
 const x=.611,z=.071,hide=0x67432b,trim=0x39291c
 slab(b,x,.017,z,.347,.029,.197,trim,.028)
 const shape=new T.Shape()
 shape.moveTo(-.145,.006)
 shape.quadraticCurveTo(-.186,.081,-.166,.157)
 shape.quadraticCurveTo(-.151,.213,-.123,.218)
 shape.quadraticCurveTo(0,.246,.125,.219)
 shape.quadraticCurveTo(.167,.211,.172,.154)
 shape.quadraticCurveTo(.181,.074,.151,.007)
 shape.closePath()
 const shell=new T.ExtrudeGeometry(shape,{depth:.148,bevelEnabled:true,bevelSegments:compact()?1:2,curveSegments:compact()?2:4,bevelSize:.014,bevelThickness:.019})
 b.form(shell,x,.02,z-.074,1,1,1,hide)
 b.box(x,.181,z+.095,.293,.099,.011,0x855837,16)
 b.box(x,.133,z+.101,.287,.007,.012,trim)
 b.box(x,.191,z+.103,.083,.016,.004,0xb99853)
 if(!compact())for(let j=0;j<16;j++)b.box(x-.127+.017*j,.15,z+.102,.009,.002,.002,0xd2b680)
 for(const side of sides){
  const a=x+side*.095
  b.box(a,.125,z+.106,.028,.18,.014,trim)
  b.box(a,.113,z+.117,.038,.033,.007,0xe1bb70)
  b.box(a,.113,z+.121,.029,.022,.004,trim)
  b.box(a,.116,z+.125,.006,.023,.004,0xeac084)
  b.box(a,.217,z+.068,.028,.012,.093,trim)
  b.box(a,.257,z,.029,.045,.036,trim)
  b.box(a,.271,z,.035,.014,.041,0xb78b44)
 }
 const arc=new T.TorusGeometry(.091,.012,6,16,pi)
 b.form(arc,x,.275,z,1,.61,1,trim)
 shade(b.group,x,.002,z,.516,.367)
}
