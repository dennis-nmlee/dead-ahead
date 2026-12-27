// Formed steel, glazed shelters, recessed kiosks and spill from the practicals.
// Static prop details fold into the parent Block's material bins. Each set's
// entire contact and illumination pass is one blended draw with baked RGBA.
import * as T from './three.js'
import {compact} from './quality45.js?v=45'
import {Block} from './graphics.js?v=45'
const sides=[-1,1],pi=Math.PI,ink=0x11212b,coal=0x0d171f,aluminium=0xa5b2b5,bronze=0xb88f51,pearl=0xdbe1dc,fire=0xffb449,ice=0xc3e9ff
const steel=new T.CylinderGeometry(1,1,1,10)
const pools=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`attribute vec4 gel;varying vec4 vGel;
 void main(){vGel=gel;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec4 vGel;void main(){gl_FragColor=vGel;}`
})
function bake(group,lights){
 const v=[],c=[],ix=[],color=new T.Color(),N=compact()?10:18
 for(const [x,y,z,w,h,tint,alpha,vertical=false,rect=false] of lights){
  color.setHex(tint).convertLinearToSRGB()
  const put=(s,t,a)=>{v.push(x+s*w,y+(vertical?t*h:0),z+(vertical?0:t*h));c.push(color.r,color.g,color.b,a)}
  const first=v.length/3
  put(0,0,alpha)
  for(const ring of [0,1]){
   for(let j=0;j<N;j++){
    const a=j*2*pi/N,r=ring?1:rect?.66:.39
    const f=k=>r*(rect?Math.sign(k)*Math.sqrt(Math.abs(k)):k)
    put(f(Math.cos(a)),f(Math.sin(a)),ring?0:alpha*(rect?.87:.57))
    const i=first+1+j,k=first+1+(j+1)%N
    if(!ring)ix.push(first,i,k)
    else ix.push(i,k,i+N,k,k+N,i+N)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('gel',new T.Float32BufferAttribute(c,4))
 g.setIndex(ix)
 const o=new T.Mesh(g,pools)
 o.userData.local=true;o.raycast=()=>{};group.add(o)
}
// The Miren ridge sits beyond the bus depot. Unlike the driving scene, the
// viewpoint only moves twenty metres and there is no need for a sky cylinder.
function hills(parent){
 if(typeof document==='undefined'||typeof Image==='undefined')return
 const g=new T.PlaneGeometry(164,54.67)
 const m=new T.MeshBasicMaterial({fog:false,transparent:true,opacity:.73,depthWrite:false,color:0xffe5be})
 const sky=new T.Mesh(g,m)
 sky.userData.local=true;sky.visible=false;sky.renderOrder=-15
 sky.position.set(-5,6.3,-47);sky.raycast=()=>{};parent.add(sky)
 let active=true
 const image=new Image()
 image.onload=()=>{
  if(!active)return
  let pixels=image
  if(compact()){
   pixels=document.createElement('canvas');pixels.width=1056;pixels.height=352
   pixels.getContext('2d').drawImage(image,0,0,1056,352)
  }
  const map=new T.Texture(pixels)
  map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;m.map=map;m.needsUpdate=true;image.onload=null
  sky.visible=true
 }
 image.src=new URL('miren44.webp',import.meta.url).href
 g.addEventListener('dispose',()=>{active=false;image.onload=null;m.map?.dispose();m.dispose()})
}
function taper(b,x,y,z,w,h,d,c1,c2,k=-1){
 b.box(x,y,z,w,h,d,c1,k)
 const bin=b.bins[k],p=bin.p,c=bin.c
 const low=new T.Color(c2)
 for(let j=p.length-72;j<p.length;j+=3)if(p[j+1]<y){
  c[j]=low.r;c[j+1]=low.g;c[j+2]=low.b
 }
}
export function depot(b,r){
 hills(r)
 const light=[
  [0,.026,.12,1.46,.72,0x0c121a,.77,false,true],
  [-1.9,.032,1.1,1.63,2.38,0x211d22,.42,false,true],
  [.14,.054,3.6,3.35,3.2,0xffda95,.12],
  [2.86,.034,-1.92,1.31,1.68,0x102230,.57,false,true],
  [.102,.976,0,.33,.17,0x16212a,.84,false,true],
  [-.422,.976,0,.41,.32,0x04080c,.74,false,true]
 ]
 // Controller's half of the shelter. The truss carries two sheets of
 // laminated roof glass and a warm check-in light above the operator.
 for(const q of sides){
  const z=-.57+q*1.47
  b.box(.979,3.12,z,3.791,.13,.105,ink)
  b.box(.979,3.19,z,3.83,.041,.18,aluminium,14)
  b.box(.98,3.075,z,3.629,.018,.044,0xffedd0,-2)
 }
 for(let j=0;j<6;j++){
  const x=-.547+j*.631
  taper(b,x,3.177,-.57,.614,.042,2.86,j%3?0xabc5c8:0x697d83,0x4c6771,20)
  b.box(x+.32,3.13,-.57,.056,.17,3.08,ink)
 }
 const X=1.68
 b.box(X,.13,-.72,.39,.26,.42,aluminium,17)
 b.box(X,1.64,-.72,.13,2.98,.16,ink)
 b.box(X-.086,1.64,-.72,.045,2.98,.22,aluminium,14)
 for(let j=0;j<5;j++)b.box(X,.401+j*.136,-.72,.198,.06,.228,fire)
 b.box(X-.41,2.67,-.72,.096,1.17,.089,ink,-1,0,.78)
 b.box(X+.39,2.67,-.72,.085,1.14,.083,ink,-1,0,-.73)
 b.box(.21,2.912,-.05,1.676,.12,.42,ink)
 b.box(.15,2.839,-.05,1.61,.048,.323,0xffdfb4,-2)
 b.box(.15,2.927,.173,1.714,.09,.02,bronze)
 // Ticket printer with feed path, torn stub, feed roller and indicator.
 b.box(-.42,1.198,-.01,.525,.042,.439,aluminium,14)
 b.box(-.42,1.223,-.035,.482,.016,.276,ink)
 b.box(-.42,1.241,-.048,.335,.02,.091,coal)
 b.box(-.42,1.249,.041,.248,.011,.219,0xece6d8)
 for(let i=0;i<9;i++)b.box(-.441,1.257,.024+i*.012,.172-i%3*.031,.003,.005,0x5d635e)
 b.box(-.243,1.144,.236,.061,.025,.014,0x84de97,-2)
 b.box(-.3,.975,.312,.519,.009,.026,0x456370)
 if(!compact()){
  for(let j=0;j<28;j++)b.box(-.545+j*.017,.982,.312,.003,.003,j%5?.013:.026,aluminium)
  // Sockets and latches on the radio's yellow charging cradle.
  for(const q of sides){
   b.box(.1+q*.12,1.018,.003,.019,.073,.119,blackRubber)
   b.form(steel,.1+q*.139,.999,.084,.007,.016,.007,aluminium,pi/2)
  }
  b.box(.177,1.002,.087,.043,.009,.007,0x93f391,-2)
 }
 // The active bay is marked by wheel tracks. The right bay has a raised kerb.
 for(let j=0;j<2;j++)b.box(-1.95+(j-.5)*1.92,.026,-5.68,.27,.007,11.18,0x534e45,18)
 b.box(4.95,.018,-1.85,5.76,.026,3.1,0xc8c5bc,17)
 b.box(4.95,.024,-.29,5.78,.025,.163,0xffbc5a)
 for(let j=0;j<3;j++){
  const x=2.94+1.8*j
  b.box(x,1.52,-3.13,1.773,2.61,.084,0x7e969a,20)
  b.box(x,2.68,-1.51,.07,.27,2.29,ink)
  b.box(x,2.72,-.84,1.3,.08,.084,0xffdeab,-2)
 }
 bake(b.group,light)
}
const blackRubber=0x121921
export function coachSkin(b){
 // Upper and lower reflected bands follow the curvature of the window tint.
 for(let j=0;j<9;j++){
  const z=-4.378+j*1.096
  taper(b,-1.208,2.402,z,.032,.764,.992,0x577788,0x96a9a8)
  taper(b,-1.208,1.969,z,.032,.139,.992,0x213741,0x34434a)
  taper(b,-1.208,1.556,z,.032,.744,.992,0x263944,0x0e2530)
  b.box(-1.227,2.672,z,.003,.029,.754,0xdee1c6)
  if(!compact()){
   b.box(-1.232,2.409,z-.438,.013,.727,.075,0x334a56)
   b.box(-1.229,1.78,z+.173,.009,.185,.328,0x152731)
   b.box(-1.231,1.806,z-.182,.009,.153,.28,0x16242c)
  }
 }
 b.box(-1.234,1.089,0,.021,.097,10.54,0x87a4a4,14)
 b.box(-1.231,2.903,0,.036,.047,10.275,0x608182)
 b.box(-1.255,1.231,-4.926,.053,.145,.636,0xb9b3a5,14)
 b.box(-1.277,1.233,-4.964,.008,.072,.427,ink)
 taper(b,0,2.086,-5.461,1.987,.638,.043,0x607781,0x193643)
 b.box(0,1.534,-5.448,1.927,.394,.019,0x4b5761,21)
 for(const q of sides){
  b.box(q*.946,1.823,-5.495,.042,1.27,.052,0x143641)
  b.box(q*.832,2.89,-5.49,.277,.047,.042,0xffad59,-2)
  for(let i=0;i<4;i++)b.form(steel,q*.836,.538+i*.085,-5.59,.014,.035,.014,aluminium,pi/2)
 }
}
// Rack hall. Bake the cold overhead spill into strips on the raised floor,
// with narrower occlusion between neighbouring racks and beneath the plinth.
export function machineRoom({b,z,x,L,h,i,edge:boundary}){
 const box=b.box.bind(b),patch=[]
 for(const q of sides){
  // Keep the tray fixed over the walking corridor through the lens move.
  const rail=x+q*1.27
  box(rail,h-.078,z,.35,.09,L-.123,ink)
  box(rail,h-.137,z,.174,.042,L-.75,ice,-2)
  box(rail+q*.285,h-.1,z,.256,.13,L-.19,0x455c6a,21)
  box(rail+q*.516,h-.123,z,.049,.091,L-.132,0xa8acb0,25)
  for(let j=-2;j<=2;j++){
   const Z=z+j*L/5
   box(x,h-.094,Z,2.18,.064,.041,0x67777e)
   box(rail+q*.28,h-.188,Z,.48,.058,.044,aluminium)
   box(rail,h-.169,Z,.212,.021,.044,0x566672)
  }
  patch.push([rail,.022,z,.54,L*.51,0x7fccef,.146,false,true])
 }
 // Indirect warm bounce under the rear rack lights. Visible up the aisle.
 if(i===1||i===0){
  for(const q of sides){
   const X=boundary(q,z+1.36,2.61)+q*2.72
   const Z=z+1.36
   box(X,.11,Z,1.656,.19,4.347,coal)
   box(X,2.61,Z,1.677,.098,4.321,0xb1c4c9,22)
   box(X-q*.837,1.35,Z,.041,2.46,4.264,0x53636e,21)
   const edge=X-q*.882
   for(let j=0;j<4;j++){
    const z1=Z-1.594+j*1.058
    box(edge,1.34,z1+.524,.075,2.57,.046,0x384855)
    box(edge,2.46,z1,.038,.135,.983,ink)
    box(edge-q*.026,2.43,z1,.021,.024,.909,fire,-2)
    box(edge-q*.03,1.163,z1+.382,.059,.427,.043,aluminium)
    for(let u=0;u<(compact()?3:8);u++){
     const y=.318+(compact()?.69:.261)*u
     box(edge-q*.023,y,z1-.188,.017,.027,.162,(u+j)%5?0x7bfbd1:fire,-2)
     box(edge,y+.072,z1,.031,.028,1.015,0x172632)
    }
   }
   box(X,1.35,Z+2.174,1.636,2.46,.049,0x64727b,21)
   box(X,1.65,Z+2.208,1.677,.09,.022,0x394351)
   box(X,2.44,Z+2.218,1.43,.023,.021,fire,-2)
   patch.push([X,.028,Z,1.69,3.41,0x050f17,.82,false,true])
  }
 }
 bake(b.group,patch)
}
export function consoleDetail(b){
 const box=b.box.bind(b)
 // The panel is a recessed tabletop console. Its edge catches the overhead
 // light independently of the evidence rows and never changes their bounds.
 box(0,1.155,-.007,1.611,.048,.137,0x6e787e,25)
 box(0,1.16,.067,1.596,.042,.015,ink)
 box(0,1.145,.076,1.541,.003,.004,0xa0adb1)
 for(const q of sides){
  box(q*.793,.636,-.016,.021,1.071,.118,0x7e9398,25)
  box(q*.742,.626,.039,.023,.948,.024,0x233139)
  box(q*.723,.633,.048,.006,.934,.009,0x718186)
  box(q*.774,.626,.063,.038,.937,.009,0x516368,21)
  for(const y of [.156,1.089])b.form(steel,q*.773,y,.071,.011,.008,.011,aluminium,pi/2)
 }
 box(-.161,.137,.06,.804,.012,.011,0x89c6c8,-2)
 box(.615,.143,.062,.17,.015,.013,0x263a4b)
 box(.631,.14,.071,.032,.007,.005,0x90daac,-2)
 for(let i=0;i<3;i++)box(-.025+.043*i,1.047,.036,.021,.019,.006,0x557588)
 for(const y of [.687,.421])box(0,y,.049,1.42,.009,.011,0x344857)
 // Mouse, dock and keys. At the nearest view the large letters remain a
 // separate texture and the small key legends are just white enamel dashes.
 box(.457,.004,.225,.182,.006,.212,0x354952)
 box(.452,.052,.229,.013,.01,.026,ink)
 b.form(steel,.453,.054,.221,.013,.008,.013,0x657a81,0,0,pi/2)
 box(.453,.052,.256,.044,.001,.002,blackRubber)
 if(!compact()){
  for(let j=0;j<4;j++)for(let i=0;i<17;i++){
   const x=i*.039-.312,z=.215+j*.031
   box(x-.004,.0414,z,.006+.002*(i%3),.0018,.0026,i===16&&j===2?ink:0xc4d0d2)
   if(j===0||i%6===0)box(x-.005,.0414,z+.004,.005,.0017,.0016,0xa7b0b1)
  }
  for(let i=0;i<21;i++)box(-.371+.022*i,.151,.065,.011,.004,.011,0x354651)
 }
 // A leather-bound panel under the desk, with a narrow scuffed toe kick.
 box(0,-.561,-.242,2.474,.527,.031,0x967967,26)
 for(const q of sides){
  box(q*1.214,-.561,-.224,.024,.52,.024,0x8a999a,25)
  box(q*.936,-.562,-.22,.355,.424,.028,0x243037,21)
 }
 box(0,-.796,-.216,2.38,.03,.016,0x6d8b91)
 // Baked soft penumbra from the screen, keyboard and mouse.
 bake(b.group,[
  [0,.002,.269,.45,.147,0x03090e,.86,false,true],
  [.457,.008,.231,.079,.116,0x071016,.91,false,true],
  [-.976,.003,-.075,.128,.175,0x030911,.9,false,true],
  [.16,1.036,.049,.551,.101,0x4888a5,.12,true],
  [0,-.937,-.062,2.08,.9,0x071321,.9,false,true]
 ])
}
// Senda at last light, viewed from outside then from the paper counter.
// Passengers approach the sides of the booth, keeping the gate switch clear.
export function gateFinish(b){
 const box=b.box.bind(b)
 const light=[]
 for(const q of sides){
  const x=q*2.17
  box(x,.294,0,.433,.238,.43,0xa2a0a1,22)
  box(x,2.992,.016,.247,1.262,.204,0x536575,23)
  box(x,3.568,.076,.335,.105,.356,coal)
  box(x,2.221,0,.361,.105,.359,ink)
  box(q*1.847,3.296,.038,.087,.93,.127,0x40525a,22,0,-q*.716)
  box(q*1.19,3.678,.023,1.19,.124,.213,ink)
  for(let i=0;i<3;i++){
   const y=.483+i*.487
   for(const s of sides)b.form(steel,x+.132*s,y,.18,.018,.031,.018,aluminium,pi/2)
  }
  // A tapered reflection from the gate signal and overhead practical.
  light.push([x,.028,0,.796,.96,0x030710,.76],[x,.026,1.79,.334,2.13,0xd94320,.37],
   [x,2.883,.306,.256,.249,0xff4424,.36,true],[q*1.11,.026,1.51,.286,3,0xffcc83,.21])
 }
 box(-.77,1.464,.027,.506,.028,.701,coal)
 box(-.77,1.473,.022,.49,.018,.681,0xe3b677,22)
 box(-.77,1.5,-.139,.221,.067,.153,ink)
 box(-.77,1.537,-.139,.158,.013,.069,0xffd999,-2)
 for(const q of sides){
  box(-.77+q*.217,.785,.276,.025,1.285,.052,0xb4b6ae,22)
  box(-.77+q*.218,1.041,.301,.048,.668,.068,blackRubber)
 }
 box(-.77,.506,.271,.347,.418,.043,0x25363e,21)
 box(-.77,.807,.3,.413,.053,.113,0xd8af61)
 light.push([-.77,.033,.017,.79,.856,0x060c10,.83],
  [-.77,1.01,.489,.283,.236,0x44eaa3,.21,true],
  [-.77,.031,1.338,.245,1.419,0x52cd92,.27],
  [-.77,.031,2.07,.051,1.36,0x7ed3ad,.17])
 // Drained threshold with a rubber compression strip.
 box(0,.021,-.597,4.76,.023,.273,0x46535d,21)
 for(const dz of [-.15,.15])box(0,.033,-.597+dz,4.76,.016,.052,aluminium,22)
 if(!compact())for(let j=0;j<26;j++)box(-2.31+j*.181,.038,-.597,.039,.017,.263,0x53636a)
 bake(b.group,light)
}
export function claimsCounter(b){
 const box=b.box.bind(b)
 // Casing, weather seals, cable ducting and the warm back-lit service strip.
 box(0,2.32,-1.667,3.116,.586,.044,0x66757b,23)
 box(0,2.49,-1.575,3.107,.144,.213,ink)
 box(0,2.431,-1.483,2.817,.027,.051,0xffdc9e,-2)
 box(0,2.023,-1.597,3.139,.073,.133,0xb2c1c1,22)
 box(0,1.011,-1.583,3.096,.053,.133,aluminium,22)
 for(let j=-2;j<=2;j++){
  const x=j*.603
  box(x+.298,1.512,-1.582,.028,.981,.068,ink)
  box(x,1.226,-1.633,.564,.397,.013,0x385066,28)
 }
 box(0,2.591,-.511,2.937,.021,2.111,0x617275,21)
 for(let j=-3;j<=3;j++)box(j*.421,2.568,-.417,.028,.032,2.196,aluminium,22)
 // Rain visor, riveted brackets, seams and copper eaves.
 for(const q of sides){
  const x=q*1.611
  box(x,1.639,-.721,.134,1.263,1.55,0x879291,23)
  box(x,1.7,.16,.148,.522,.126,aluminium,22)
  box(x,2.462,.168,.185,.151,.171,ink)
  box(x*.883,2.272,.155,.072,.589,.071,0x859295,22,0,-q*.77)
  for(let i=0;i<3;i++)box(x,1.938+.216*i,.232,.092,.026,.023,ink)
  box(x,2.837,.742,.186,.084,.054,0xFFF3CC,-2)
 }
 box(0,2.89,.779,3.899,.054,.137,aluminium,22)
 box(0,2.591,.782,3.852,.093,.067,0x58462d,22)
 box(0,2.518,.783,3.842,.007,.033,0xffd082,-2)
 // Port wall clock at 17:35. The encounter is shorter than one minute.
 b.form(steel,.657,2.225,-1.603,.184,.094,.184,ink,pi/2)
 b.form(steel,.657,2.225,-1.549,.157,.024,.157,0xc4b9a6,pi/2)
 for(let j=0;j<12;j++){
  const a=j*pi/6
  box(.657-.133*Math.sin(a),2.225+.133*Math.cos(a),-1.534,.007,.021,.008,ink,-1,0,a)
 }
 box(.6247,2.1691,-1.525,.008,.129,.007,ink,-1,0,-pi/6)
 box(.6672,2.1791,-1.52,.012,.094,.012,ink,-1,0,pi*12.5/180)
 // Rail and metal ticket sorter sit by the officer's left shoulder.
 box(-.813,1.922,-1.356,.844,.05,.338,0x66848f,22)
 for(const q of sides)box(-.81+q*.389,1.544,-1.333,.018,.697,.28,aluminium,22)
 for(let j=0;j<6;j++){
  box(-.82,1.208+j*.11,-1.214,.718,.014,.049,0x262f34)
  for(const q of sides)b.form(steel,-.82+q*.291,1.226+j*.11,-1.232,.008,.02,.008,aluminium,pi/2)
 }
 if(!compact()){
  for(let j=0;j<7;j++){
   box(-1.081+j*.083,1.995,-1.33,.08,.118+.053*Math.sin(j),.157,j%3?0x66432e:0xa4895e)
   box(-1.081+j*.083,1.99,-1.245,.063,.041,.015,creamPaper)
  }
 }
 // Split skirt beneath the visitor counter. The original filing label stays clear.
 box(0,.443,.233,2.389,.614,.094,0x637d88,23)
 box(0,.497,.29,.781,.219,.034,0x14292f)
 b.plane('U48    /    36-048',0,.497,.31,.59)
 for(const x of [-1.01,-.592,.592,1.01]){
  box(x,.452,.298,.024,.57,.031,0x2c3740)
  for(const y of [.216,.653])b.form(steel,x,y,.317,.012,.014,.012,aluminium,pi/2)
 }
 box(0,.174,.309,2.426,.042,.058,0x43515d,22)
 box(0,.748,.302,2.436,.018,.049,0x8e7249)
 bake(b.group,[
  [0,2.159,-1.413,1.562,.479,0xffb452,.34,true],
  [-.799,1.881,-1.171,.61,.288,0xffd897,.17,true],
  [0,2.523,.832,1.963,.223,0xffd77c,.21,true,true],
  [0,.072,.287,1.623,1.06,0x080f17,.85,false,true],
  [.325,1.041,.046,.644,.379,0xffd390,.11],
  [-.702,.038,1.73,.245,1.419,0xffc081,.24],
  [.628,.038,1.76,.177,1.342,0xffd18b,.17]
 ])
}
const creamPaper=0xf2dfb9

// Bellac's walnut letter rack is seen twice, once from the hotel corridor
// and again over the clerk's shoulder. Both use the same counter datum.
function bellac(b,y,z){
 const box=(x,h,depth,...args)=>b.box(x,h+y,z+depth,...args)
 const umber=0x583020,oak=0xf2c492,trim=0xd19c52,cream=0xffedbc
 const light=[]
 box(0,2.08,-.31,8.44,4.46,.24,oak,13)
 box(0,2.13,-.168,2.13,3.24,.09,0x19383a)
 box(0,3.72,.01,8.52,.34,.67,umber)
 box(0,3.546,.287,8.42,.037,.051,trim)
 box(0,3.505,.156,8.22,.021,.035,cream,-2)
 for(const d of sides){
  // Twin banks of pigeonholes with folded envelopes and numbered brass pulls.
  const a=d*2.59
  box(a,2.035,-.101,2.57,2.065,.137,0x191616)
  for(let j=0;j<7;j++){
   const h=1.086+.28*j
   box(a,h,.085,2.61,.038,.236,oak,13)
   box(a,h,.206,2.61,.024,.016,trim)
   for(let k=0;k<5;k++){
    const x=a+(k-2)*.517
    const n=(k*83+17*j+13*d+27)%13
    if(n>3){
     const count=compact()?1:1+n%3
     for(let l=0;l<count;l++)box(x+.024*Math.sin(n*l),h+.045+l*.036,.069,.354+n*.005,.032,.189+l*.029,
      (n+l)%3?0xebdbb7:0xbd7e47,-1,.032*Math.sin(n))
    }
   }
  }
  for(let k=0;k<6;k++)box(a+(k-2.5)*.517,2.05,.073,.043,1.993,.252,umber)
  box(a,3.1,.071,2.77,.144,.486,umber)
  box(a,3.018,.142,2.48,.027,.058,cream,-2)
  box(a,.494,.18,2.976,.998,.469,oak,13)
  box(a,.998,.2,3,.089,.57,0xb78044)
  box(a,1.046,.2,3,.023,.59,0xffda9e,5)
  const x=1.164*d
  box(x,1.883,.046,.283,3.34,.49,umber)
  for(const q of sides){
   box(x+.105*q,1.87,.306,.025,3.375,.064,trim)
   box(q*.939,2.12,-.11,.014,2.614,.015,trim)
  }
  for(const h of [1.75,2.48])box(x,h,.364,.192,.074,.19,bronze)
  box(x,2.112,.377,.121,.67,.107,cream,-2)
  for(const h of [1.85,2.365])box(x,h,.44,.136,.018,.027,trim)
  light.push([x,y+2.12,z+.462,.55,1.08,0xffb35d,.32,true],[a,2.96+y,z+.22,1.66,.91,0xffc76c,.18,true],
   [x,y+.027,z+1.1,.71,2.05,0xfec475,.14])
 }
 // Fan of narrow brass rays on green lacquer, milled medallion and serif B.
 for(let j=-6;j<=6;j++){
  const a=.16*j
  box(.645*Math.sin(a),2.19+.645*Math.cos(a),-.092,.022,.642,.028,trim,-1,0,-a)
 }
 for(const [r,c,d] of [[.407,trim,-.073],[.382,umber,-.052],[.33,trim,-.03],[.302,0x19383a,-.008]]){
  b.form(dial,0,y+2.242,z+d,r,.028,r,c,pi/2)
 }
 for(const q of sides){
  box(q*.04,2.242+q*.092,.024,.15,.022,.021,trim)
  b.form(arc,.052,2.242+y+q*.091,z+.029,.091,.091,.091,trim,0,0,-pi/2)
 }
 box(-.079,2.242,.029,.032,.372,.022,trim)
 for(const h of [2.059,2.425])box(-.016,h,.029,.191,.019,.021,trim)
 b.plane('B E L L A C',0,y+1.584,z-.064,1.374,0,'#f9d693')
 light.push([0,y+2.964,z-.074,1.3,.95,0xffc785,.14,true])
 bake(b.group,light)
}
const dial=new T.CylinderGeometry(1,1,1,36)
const arc=new T.TorusGeometry(1,.15,6,14,pi)
function trolley(b){
 const box=b.box.bind(b)
 for(const d of sides){
  const x=d*.55
  // Lower bump rail, leather push grips, plated wheel hubs and brass collars.
  for(const z of [-.23,.23]){
   b.form(steel,x,.647,z,.021,1.031,.021,bronze)
   for(const y of [.208,.72,1.085])b.form(steel,x,y,z,.031,.066,.031,0xecc17c)
   b.form(dial,x,.087,z,.059,.095,.059,ink,0,0,pi/2)
   b.form(steel,x,.087,z,.034,.096,.034,bronze,0,0,pi/2)
  }
  for(const h of [.188,.773,1.142]){
   box(0,h,.267*d,1.17,.022,.012,bronze)
   box(0,h-.024,.267*d,1.146,.016,.012,0x351e16)
  }
  b.form(arc,x,1.139,0,.226,.127,.226,bronze,0,pi/2)
  b.form(steel,x,1.263,0,.025,.19,.025,0x472716,pi/2)
 }
 for(const x of [-.34,0,.34]){
  box(x,.912,.218,.048,.203,.005,0xcda573)
  box(x,.986,.001,.049,.041,.44,0xcda573)
  box(x-.064,.917,.223,.141,.07,.007,0xf0e2bd,-1,0,x*.11)
  for(let j=0;j<4;j++)box(x-.08,.9+j*.01,.228,.078+.022*Math.sin(j*9+x*3),.003,.001,0x635446)
  box(x-.012,.929,.228,.019,.022,.003,0x94452c)
 }
 bake(b.group,[
  [0,.048,.039,.986,.59,0x090d13,.85,false,true],
  [0,.79,.018,.67,.332,0x221718,.9,false,true],
  [0,.99,.236,.75,.136,0x2a1209,.59,true],
  [0,.208,.011,.651,.378,0x130e11,.8,false,true]
 ])
}

// The sunrise is reflected by the gangway glass. Perspective from the
// camera and the two different speeds keep the rail and the ridge separate.
function dawn(b,x,y,z,width,height){
 const time={value:0}
 const pane=new T.PlaneGeometry(width,height)
 const glass=new T.ShaderMaterial({uniforms:{time},
  vertexShader:`varying vec2 st;
  void main(){
   vec3 eye=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
   st=uv+vec2(.14,.11)*eye.xy/max(.2,abs(eye.z));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`uniform float time;varying vec2 st;
  void main(){
   float a=st.x+.13*time;
   float h=st.y-.05*st.x;
   vec3 sky=mix(vec3(.96,.69,.48),vec3(.17,.34,.47),smoothstep(.30,.94,h));
   float ridge=.33+.05*sin(a*9.)+.022*sin(a*17.)+.019*sin(a*31.);
   sky=mix(vec3(.26,.34,.39),sky,smoothstep(ridge,ridge+.014,h));
   float f=st.x+.67*time;
   sky=mix(vec3(.078,.18,.24),sky,smoothstep(.18,.21,h+.03*sin(f*9.)+.032*sin(f*32.)));
   float post=abs(fract(.4*st.x-1.07*time)-.5);
   sky*=.61+.39*smoothstep(.004,.026,post);
   sky*=.8+.2*smoothstep(.002,.007,abs(h-.71+.018*sin(f*4.)));
   sky+=vec3(.14,.16,.17)*smoothstep(.25,.27,st.x-.31*h)*(1.-smoothstep(.28,.54,st.x-.31*h));
   gl_FragColor=vec4(sky,1.);
  }`
 })
 const o=new T.Mesh(pane,glass)
 o.userData.local=true;o.position.set(x,y,z);o.raycast=()=>{}
 pane.addEventListener('dispose',()=>glass.dispose())
 b.group.add(o)
 return time
}
function mailCoach(b){
 const box=b.box.bind(b),door=-2.15,light=[]
 const clock=dawn(b,0,1.516,door+.078,1.33,.885)
 box(0,1.524,door+.09,.158,.965,.02,0x394651)
 for(const q of sides){
  const x=.375*q
  // Recessed glazing, rubber seals, hasp and kick plate.
  box(x,.528,door+.052,.714,1.027,.054,0x6d8687,22)
  for(const dx of sides){
   box(x+.284*dx,1.52,door+.086,.029,.944,.038,coal)
   box(x+.305*dx,1.52,door+.082,.015,.975,.035,bronze)
   box(x,1.52+.45*dx,door+.09,.576,.025,.033,coal)
   box(x,1.52+.47*dx,door+.085,.615,.014,.041,bronze)
   box(x+.304*dx,.539,door+.088,.01,.84,.025,aluminium)
  }
  box(q*.024,1.15,door+.115,.04,2.283,.046,ink)
  box(x,.155,door+.096,.68,.262,.045,0x859396,14)
  for(let j=0;j<5;j++)box(x,.107+j*.026,door+.12,.496,.009,.008,0x233742)
  b.form(steel,q*.139,.922,door+.152,.019,.243,.019,bronze)
  for(const h of [.813,1.03])box(q*.139,h,door+.116,.047,.036,.088,aluminium)
  // Berth rails and sprung luggage nets frame the aisle.
  const X=q*1.046
  box(X,2.28,-.624,.053,.125,2.86,0xd0be99,14)
  box(X,2.224,-.624,.059,.024,2.86,0xffdea3,-2)
  for(let j=0;j<6;j++){
   const z=-1.917+j*.522
   box(q*1.45,2.202,z,.858,.037,.037,bronze)
   box(X,2.378,z,.035,.303,.042,bronze)
  }
  box(X,2.534,-.62,.043,.046,2.88,bronze)
  for(const h of [1.045,1.893])box(q*1.521,h,door+.168,.931,.045,.055,bronze)
  for(let j=-2;j<=2;j++){
   box(q*1.519,1.465+j*.16,door+.185,.867,.048,.046,0x42565e)
   box(q*1.445,1.508+j*.16,door+.177,.468,.039,.023,j%2?0xd8c499:0xb49162)
  }
  box(q*.939,1.446,door+.172,.125,.321,.082,q<0?0xa53528:ink)
  for(const h of [1.37,1.524])box(q*.94,h,door+.218,.089,.021,.02,q<0?pearl:fire)
  box(q*.989,.449,-.384,.038,.814,.035,bronze)
  light.push([q*1.36,.044,-.74,.711,2.318,0x0c141b,.75,false,true],
   [q*.74,1.39,door+.225,.245,1.395,0xffbf70,.265,true],
   [q*.73,.049,-.94,.168,1.392,0xffce85,.21])
 }
 box(0,2.31,door+.106,1.48,.033,.071,0xffdd94,-2)
 box(0,.051,door+.02,1.52,.023,.24,ink)
 for(let j=0;j<4;j++)box(0,.067,door-.037+.042*j,1.473,.011,.017,aluminium)
 // Travel scale under the structural mailbag. Don't add anything over
 // its display face, which must stay clear when the bag slides forward.
 const x=.31
 for(const q of sides){
  box(x+q*.36,.103,.318,.041,.062,.037,ink)
  box(x+q*.286,.527,-.293,.022,.712,.069,0x6e848c,14)
 }
 box(x,.096,.319,.473,.069,.024,ink)
 box(x,.101,.335,.348,.012,.012,0x7dd1be,-2)
 box(x,.587,-.289,.432,.068,.042,0x303d47)
 for(let j=0;j<11;j++)box(x-.181+.0362*j,.587,-.264,.008,j%5?.019:.044,.008,pearl)
 light.push([x,.041,.093,.693,.591,0x030e17,.9,false,true],
  [0,1.14,door+.239,.811,.911,0x94c6ec,.14,true])
 bake(b.group,light)
 return clock
}
function records(b){
 const box=b.box.bind(b),light=[]
 // A proper rear partition ends the rack room. Through the partly open
 // blinds, another office block across Varda's narrow street catches the sun.
 box(0,1.858,-4.43,14.93,4.28,.095,0xa4bed1,28)
 box(0,.54,-3.365,12,1.08,.198,0x253946,21)
 box(0,1.083,-3.21,12,.052,.442,0x9b8f7b,22)
 for(let j=-5;j<=5;j++){
  box(1.024*j,2.004,-3.361,.058,3.993,.117,ink)
  box(1.024*j+.022,2.238,-3.309,.019,2.403,.033,aluminium)
 }
 for(let j=0;j<11;j++){
  const h=2.011+j*.116
  box(0,h,-3.221,11.4,.043,.144,j%3?0x496373:0x637883)
  box(0,h+.021,-3.141,11.4,.014,.014,0xacb8bc)
 }
 for(const q of sides){
  box(q*.805,2.589,-3.112,.014,1.319,.018,ink)
  box(2.679*q,1.217,-2.496,.91,2.435,.71,0x283d4b,21)
  for(let i=0;i<4;i++){
   const h=.44+.525*i
   box(2.679*q,h,-2.122,.861,.501,.068,0x77909b,22)
   box(2.679*q,h+.107,-2.079,.282,.114,.033,ink)
   box(2.679*q,h+.107,-2.058,.238,.068,.013,pearl)
   box(2.679*q,h-.042,-2.045,.337,.038,.105,aluminium)
  }
  const X=1.81*q
  for(let j=0;j<5;j++){
   const x=X-.224+j*.114
   const h=.306+.077*Math.cos(j*5)
   box(x,1.542+h/2,-1.412,.102,h,.322,[0x80402b,0x525f57,0xa2774b,0x28404a,0x2b535d][j])
   box(x,1.702,-1.244,.077,.106,.018,pearl)
   box(x,1.74,-1.232,.044,.008,.011,ink)
  }
  light.push([q*1.48,2.13,-1.641,.44,.774,0xf9b066,.295,true],
   [q*1.71,.027,-.75,1.1,1.63,0x091721,.8,false,true],
   [q*1.65,.028,.34,.286,2.617,0xffc779,.156])
 }
 box(0,2.782,-1.823,2.938,.12,.12,ink)
 box(0,2.723,-1.847,2.64,.047,.053,0xffdfa7,-2)
 // Phone, notes and ceramic mug make this workstation somebody's desk.
 mug(b,-.797,.969,.184,.059)
 for(let j=0;j<3;j++){
  box(-.548+j*.094,.973,.19,.079,.004,.08,j?0xdbc883:0x62b2ad,-1,-.08*j)
  for(let k=0;k<3;k++)box(-.557+j*.094,.976,.171+.013*k,.038+.012*Math.sin(k),.002,.003,0x65523d)
 }
 light.push([0,2.558,-1.592,1.624,.52,0xffc38e,.148,true],
  [-.782,.974,.2,.149,.104,0x08151d,.85],[.27,.975,.251,.71,.196,0x6ec9f9,.16])
 bake(b.group,light)
}
function mug(b,x,y,z,r){
 b.form(dial,x,y+r,z,r,2*r,r,0xd6c6a2)
 b.form(dial,x,y+1.969*r,z,1.018*r,.14*r,1.018*r,0x284954)
 b.form(dial,x,y+2.048*r,z,.892*r,.032*r,.892*r,0x35201c)
 b.form(arc,x-.964*r,y+1.016*r,z,.655*r,.636*r,.636*r,0xcfc7a5,0,0,pi/2)
}
export function dressRoute(kit,m,t,quiet){
 if(![3,4,10].includes(m))return
 if(!kit.setDressed){
  const b=new Block()
  if(m===3){bellac(b,0,-3.96);trolley(b)}
  if(m===4)kit.reflection=mailCoach(b)
  if(m===10)records(b)
  kit.r.add(b.finish())
  kit.setDressed=true
 }
 if(m===4)kit.reflection.value=quiet?0:t
}

// The writing pad, ticket tray and desk bell stay on the table as the
// camera leans over it. Leave the centre clear for both moving documents.
export function dressInsert(b,m,mov,scene){
 if(m!==3&&m!==4&&m!==10)return
 const box=b.box.bind(b),light=[]
 // Cabinet face and ceiling close off the low angles of the opening move.
 box(0,-.458,.263,2.92,.776,.122,m===4?0x385463:0x965332,m===4?14:13)
 box(0,-.118,.334,2.95,.027,.044,m===4?aluminium:bronze)
 for(const q of sides)box(.464*q,-.484,.337,.018,.715,.018,m===4?aluminium:bronze)
 if(m!==3){
  const trim=m===4?0x234355:0x182d3a
  box(0,1.922,-.588,8,.957,.154,trim)
  box(0,1.523,-.457,8,.044,.065,aluminium)
  box(0,1.568,-.456,7.79,.017,.042,m===4?0xffdd9c:ice,-2)
  box(0,1.961,.451,8,.148,3.03,trim)
  for(let i=-3;i<=3;i++)box(i*.63,-.393,.347,.005,.586,.01,ink)
 }
 if(m===3){
  box(0,3.942,-2.87,21,.116,12,0x3e2a24)
  box(0,3.071,-4.09,8.51,.482,.41,0x59382b)
  box(0,3.33,-4.045,8.58,.048,.463,bronze)
  box(0,3.658,-4.098,8.4,.624,.28,0x372827)
  bellac(b,-.85,-4.17)
  // A turned brass desk bell, sprung button and black lacquered foot.
  const x=.367,z=-.192
  for(const [h,r,d,c] of [[.01,.078,.022,ink],[.024,.073,.008,bronze],[.035,.067,.017,ink],[.103,.006,.047,bronze],[.128,.02,.008,bronze]]){
   b.form(dial,x,h,z,r,d,r,c)
  }
  b.form(new T.SphereGeometry(1,24,9,0,pi*2,0,pi*.5),x,.042,z,.071,.063,.071,bronze)
  box(0,-.002,.344,2,.003,.005,bronze)
  box(0,-.002,.359,2,.003,.002,bronze)
  light.push([.381,.0001,z,.146,.114,0x0c1115,.78],[-.34,.0001,.04,.4,.41,0xffae51,.18],
   [.057,.0001,-.258,.323,.243,0x140e13,.72,false,true])
  const warm=new T.PointLight(0xffcb8e,1.19,2.84)
  warm.position.set(-.62,1.17,-.38);scene.add(warm)
 }else if(m===4){
  // Reflected dawn sweeps over wet steel. A few pooled drops outline
  // the raised edge of the drip tray and the removed red mail seal.
  const time=dawn(b,0,.752,-.604,7.49,1.268)
  for(const q of sides){
   box(1.524*q,.714,-.532,.245,1.384,.14,ink)
   box(.722*q,.714,-.526,.053,1.384,.158,bronze)
   box(.748*q,.714,-.397,.018,1.162,.028,aluminium)
  }
  for(const q of sides){
   box(.307*q,.009,0,.017,.026,.446,0x798e92,14)
   box(0,.009,.22*q,.626,.026,.017,0x798e92,14)
   box(0,.003,.183*q,.576,.007,.007,0x627e87)
   light.push([q*.101,.0001,0,.138,.167,0x03090e,.61,false,true])
  }
  for(let i=0;i<27;i++){
   const x=.275*Math.sin(i*1.7),z=.152*Math.cos(i*2.6)
   if(Math.abs(x)<.202&&Math.abs(z)<.126)continue
   const r=.005+.0037*Math.sin(i*18)
   b.form(steel,x,.0003,z,r,.002,r*.74,0x59717c)
   b.form(steel,x+r*.183,.0017,z-r*.39,r*.37,.0007,r*.148,0xbce0ed,0,0,0,-2)
  }
  mug(b,-.44,0,-.231,.06)
  box(.222,.006,-.153,.072,.011,.016,0xb62b16,-1,.315)
  box(.196,.01,-.145,.023,.014,.026,0xc64221,-1,.315)
  light.push([-.444,.0001,-.224,.146,.108,ink,.83],[.22,.0001,-.152,.08,.031,ink,.53])
  const spill=new T.PointLight(0xffba78,.28,1.56)
  spill.position.set(-.3,.49,-.28);scene.add(spill)
  mov.push((t,r)=>{
   time.value=t*r
   spill.position.x=.39*Math.sin(1.68*t*r)
   spill.intensity=.21+.105*Math.sin(2.26*t*r)
  })
 }else{
  box(0,-.0017,.004,.526,.0024,.389,0x315858,16)
  for(const q of sides){
   box(q*.248,-.00036,.004,.0014,.0006,.365,bronze)
   box(0,-.00036,.004+q*.18,.498,.0006,.0014,bronze)
  }
  // Rings on the blotter, account books, binder tabs, a clip and the
  // same coffee mug that sits beside the audit keyboard.
  mug(b,-.337,0,-.214,.056)
  b.form(new T.TorusGeometry(.042,.0015,5,28),-.185,-.0003,-.083,1,1,1,0x162529,pi/2)
  for(let j=0;j<4;j++){
   const x=.213+.021*Math.sin(j),z=-.322+.011*Math.cos(j),h=.016+j*.033
   box(x,h,z,.329,.029,.212,0xebe0c1)
   box(x,h+.016,z,.342,.004,.221,j%2?0xb17b39:0x255061)
   box(x-.02,h,z+.109,.156,.015,.005,pearl)
   for(let k=0;k<5;k++)box(x-.063+.014*k,h,z+.112,.004,.006,.003,ink)
  }
  box(-.123,.009,-.113,.031,.019,.018,ink,-1,.243)
  for(const q of sides)b.form(arc,-.123,.009,-.127,.009,.019,.009,aluminium,pi/2+q*.27)
  box(0,.618,-6.447,16,12,.08,0xa8bcd0,28)
  for(let j=0;j<6;j++)box(0,1.316-j*.069,-.491,6.1,.022,.081,0x324c59)
  for(let j=-3;j<=3;j++)box(j*.557,.972,-.446,.009,.79,.014,ink)
  light.push([0,.0002,0,.122,.155,0x03080e,.86,false,true],
   [-.338,.0001,-.193,.114,.098,ink,.8],[.214,.0001,-.276,.295,.14,ink,.73,false,true])
  const task=new T.PointLight(0xffdfb3,.43,1.42)
  task.position.set(-.279,.45,-.146);scene.add(task)
 }
 bake(b.group,light)
}

// A pair of arms cradles the canvas from below. Their wrist positions
// follow the bag throughout the lift, well clear of the postmark.
export function catchBag(kit,amount){
 if(!kit.cradle&&amount>0){
  const b=new Block(),glove=0x1c2b34,sleeve=0x183448
  const ball=new T.SphereGeometry(1,12,7)
  const cuff=new T.CylinderGeometry(.054,.102,1,16)
  for(const q of sides){
   const x=q*.251
   b.form(ball,x,-.028,.146,.079,.069,.128,glove)
   for(let j=0;j<4;j++)b.form(ball,x+q*(.041-j*.027),-.013,.046,.019,.034,.081,glove,.22,-.2*q)
   b.form(ball,x+.048*q,.046,.193,.028,.079,.039,glove,-.37,0,-.16*q)
   b.form(ball,x+.06*q,.116,.174,.026,.051,.028,glove,-.42)
   const start=new T.Vector3(q*.809,-.439,.99)
   const end=new T.Vector3(x,-.031,.223)
   const axis=end.clone().sub(start)
   const middle=start.clone().lerp(end,.5)
   const rotation=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize()))
   const angles=[rotation.x,rotation.y,rotation.z]
   b.form(cuff,...middle.toArray(),1,axis.length(),1,sleeve,...angles)
   for(const u of [.01,.04,.075]){
    const pos=end.clone().lerp(start,u)
    b.form(steel,...pos.toArray(),.06,.026,.06,u===.04?bronze:glove,...angles)
   }
  }
  kit.cradle=b.finish();kit.bag.add(kit.cradle)
 }
 if(kit.cradle){
  kit.cradle.visible=amount>0
  kit.cradle.position.set(0,-.132*(1-amount),.285*(1-amount))
 }
}
