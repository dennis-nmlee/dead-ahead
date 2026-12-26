// Formed steel, glazed shelters, recessed kiosks and spill from the practicals.
// Static prop details fold into the parent Block's material bins. Each set's
// entire contact and illumination pass is one blended draw with baked RGBA.
import * as T from './three.js'
import {compact} from './quality45.js?v=45'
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
