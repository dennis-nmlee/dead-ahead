// Miren ticket hut. The coach, officer and ticket stamp share one clock,
// so reloading in the middle of the dispatch call restores the same view.
import * as T from './three.js'
import {actor,perform} from './actors43.js?v=49'
import {Block} from './graphics.js?v=49'
import {coachSkin} from './sets45.js?v=49'
import {compact} from './quality45.js?v=48'
import {ease} from './routes.js?v=36'
const pi=Math.PI,side=[-1,1],ink=0x132632,steel=0x87999c,gold=0xd59449,lit=0xffda91
const pin=new T.CylinderGeometry(1,1,1,14)
const S=(u,a,b)=>ease((u-a)/(b-a))

// Dispatches in the same fleet share a double stripe, high wing mirrors,
// rain visors, coach number and an orange row of roof clearance lights.
export function reliefCoach(bus,mov){
 // Replace only the upright front glazing and its stock wipers on this
 // individual coach. Keep the shared vehicle prototype intact.
 const cab=bus.geometry.clone(),tri=cab.index.array,p=cab.attributes.position,out=[]
 for(let i=0;i<tri.length;i+=3){
  const ids=[tri[i],tri[i+1],tri[i+2]]
  const glass=ids.every(k=>p.getZ(k)>5.32&&p.getY(k)>1.14&&p.getY(k)<3.04&&Math.abs(p.getX(k))<1.11)
  if(!glass)out.push(...ids)
 }
 cab.setIndex(out);bus.geometry=cab;bus.userData.local=true
 const b=new Block(),box=b.box.bind(b)
 coachSkin(b)
 box(0,1.246,5.23,2.152,.177,.295,ink)
 box(0,1.355,5.23,2.108,.048,.301,steel)
 box(0,2.487,5.28,2.108,.164,.163,ink)
 box(0,2.397,5.27,2.047,.022,.095,lit,-2)
 box(0,1.878,3.104,2.212,1.724,.113,0x102633)
 for(const q of side){
  box(q*.995,1.886,5.361,.092,1.568,.098,ink)
  box(q*.931,1.916,5.361,.018,1.531,.08,steel)
  box(q*.474,1.69,4.102,.516,.792,.249,0x315460)
  box(q*.474,2.075,4.107,.428,.219,.235,0x53666a)
  box(q*.474,2.063,4.237,.365,.089,.021,0xf7e9c8)
 }
 const driver=actor('guard',false,8)
 driver.position.set(.473,.482,4.66);bus.add(driver)
 b.form(new T.TorusGeometry(.214,.023,6,24),.476,1.51,5.059,1,1,1,ink,-.564)
 box(.476,1.512,5.059,.396,.047,.054,ink)
 box(.476,1.562,5.092,.073,.074,.092,steel)
 box(0,1.95,5.389,.043,1.24,.046,ink)
 // Blue-grey sky reflected in laminated panes with a clear upper sweep.
 const screen=new T.PlaneGeometry(2.094,1.26)
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 pane; void main(){pane=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 pane;void main(){
   float shine=pane.x+.38*pane.y;
   float sky=smoothstep(.42,.62,shine)*(1.-smoothstep(.62,.7,shine));
   float tint=.14+.17*pane.y+.17*sky;
   gl_FragColor=vec4(.47,.66,.75,tint);
  }`})
 const glass=new T.Mesh(screen,material);glass.userData.local=true;glass.position.set(0,1.938,5.425)
 screen.addEventListener('dispose',()=>material.dispose());bus.add(glass)
 const wipers=[]
 for(const q of side){
  const arm=new Block()
  arm.box(.254,0,0,.503,.025,.014,ink)
  arm.box(.499,0,0,.486,.047,.026,0x0a1015)
  arm.form(pin,0,0,0,.034,.048,.034,steel,pi/2)
  const blade=arm.finish();blade.position.set(-.301+q*.472,1.373,5.462)
  bus.add(blade);wipers.push(blade)
 }
 mov.push((t,r)=>{
  const wipe=.5-.5*Math.cos(t*3.71)
  for(const blade of wipers)blade.rotation.z=.046+1.42*wipe*r
  perform(driver,t,{look:-.27*S(t,19,23),nod:.107*S(t,2.46,4.5),reach:{1:[.197,1.061,.352,1],'-1':[-.194,1.068,.36,1]}})
 })
 box(0,2.79,5.497,2.067,.404,.051,ink)
 b.plane('MIREN   /   01',0,2.785,5.528,1.73,0,'#ffbd67')
 box(0,1.079,5.505,2.08,.051,.049,0xffd893)
 box(0,.971,5.523,1.493,.059,.022,ink)
 box(0,.784,5.531,.886,.228,.028,ink)
 b.plane('MR 628',0,.786,5.556,.754,0,'#ecdcaa')
 box(0,.567,5.535,2.123,.056,.053,steel)
 for(const q of side){
  const x=q*.925
  box(q*1.18,2.67,5.353,.554,.069,.097,ink)
  box(q*1.43,2.449,5.34,.06,.44,.078,ink)
  box(q*1.42,2.17,5.328,.165,.436,.207,0x19696e)
  box(q*1.42,2.22,5.438,.145,.041,.014,gold,-2)
  box(x,3.019,5.31,.184,.048,.053,lit,-2)
  box(x,.764,5.522,.426,.246,.057,ink)
  for(const d of side){
   b.form(pin,x+.098*d,.772,5.572,.088,.051,.088,steel,pi/2)
   b.form(pin,x+.098*d,.772,5.606,.071,.019,.071,0xffebaa,pi/2,0,0,-2)
  }
  box(x,.939,5.569,.331,.028,.028,lit,-2)
  for(let i=0;i<4;i++)box(q*.557,.666+.063*i,5.554,.153,.022,.024,ink)
  box(q*1.239,.973,0,.029,.072,10.533,0xf6ba5b)
  // Tyre contact remains visible below the dark front bumper.
  for(const z of [-2.7,3]){
   b.form(pin,q*1.084,.482,z,.481,.284,.481,0x0b1017,0,0,pi/2)
   box(q*1.091,.249,z-.392,.276,.394,.031,0x15191c)
   b.form(pin,q*1.271,.48,z,.219,.034,.219,steel,0,0,pi/2)
   for(let k=0;k<8;k++){
    const a=pi*k/4
    b.form(pin,q*1.294,.48+.153*Math.cos(a),z+.153*Math.sin(a),.022,.023,.022,ink,0,0,pi/2)
   }
  }
 }
 bus.add(b.finish())
}
export function stampDesk(b,scene,bay,mov){
 const box=b.box.bind(b)
 // Along the head of the bay, a striped wet kerb and a glazed platform.
 for(const q of side){
  const x=q*4.93
  box(x,-.852,-10,3.6,.119,11,0xa39785,17)
  box(q*3.164,-.794,-10,.124,.032,10.9,0xe4b35a)
  for(let i=0;i<15;i++)box(q*3.147,-.866,-5.1-i*.7,.049,.076,.36,ink)
  box(x,2.675,-10,4.23,.225,11.3,ink)
  box(x,2.821,-10,4.34,.077,11.4,gold)
  box(x,2.537,-10,3.72,.059,11.14,steel)
  for(let i=0;i<4;i++){
   const z=-4.92-3.42*i
   box(q*4.19,.862,z,.14,3.45,.14,ink)
   box(q*4.19,-.596,z,.219,.425,.219,steel)
   box(q*4.19,2.496,z,3.58,.06,.067,lit,-2)
   box(q*3.802,2.111,z,.074,1.16,.094,ink,-1,0,-q*.768)
   box(q*6.32,1.042,z,.117,2.863,2.91,0x5f797e,20)
  }
  box(q*3.665,2.144,-4.62,1.352,.566,.09,ink)
  b.plane(q===1?'02':'01',q*3.665,2.14,-4.56,1.125)
 }
 // Rubber-edged blotter, brass datum and sliding steel ticket clips.
 box(0,-.0018,.002,.547,.003,.387,0x2c4d4a,12)
 for(const q of side){
  box(q*.267,.0004,.002,.0017,.001,.371,gold)
  box(0,.0005,.002+q*.183,.534,.001,.0016,gold)
  box(.638*q,.71,-.47,.127,1.448,.067,0x744c32,13)
  box(.58*q,.71,-.431,.014,1.448,.017,gold)
  box(.563*q,.71,-.471,.013,1.448,.123,ink)
  for(let i=0;i<7;i++)b.form(pin,.602*q,.175+.176*i,-.429,.005,.009,.005,steel,pi/2)
  box(q*.107,.006,-.149,.136,.014,.036,steel,14)
  box(q*.107,.017,-.153,.079,.009,.039,ink)
  for(let j=0;j<3;j++) box(q*.107,.022,-.166+j*.009,.063,.002,.002,gold)
  box(q*.273,.075,-.419,.53,.126,.118,0x714434,13)
  box(q*.272,.143,-.439,.551,.013,.149,steel,14)
 }
 for(let j=0;j<44;j++)box(-.214+j*.01,.0016,.166,.001,.001,j%5?.007:.014,0xc19353)
 // Dispatch radio and pulse lamp framed against the coach on the exit.
 const X=.295,Z=-.25
 box(X,.017,Z,.205,.034,.171,ink)
 box(X,.118,Z,.176,.19,.132,0x425258,14)
 box(X,.173,Z+.066,.155,.054,.009,ink)
 b.plane('MIREN',X,.175,Z+.072,.14,0,'#ffd799')
 for(let j=0;j<8;j++)box(X-.019,.054+.011*j,Z+.068,.096,.005,.009,ink)
 for(let j=0;j<2;j++)b.form(pin,X+.052,.075+.041*j,Z+.073,.014,.019,.014,ink,pi/2)
 b.form(pin,X+.055,.253,Z,.009,.105,.009,ink)
 b.form(pin,X+.055,.369,Z,.003,.17,.003,steel)
 b.form(pin,X-.025,.219,Z,.032,.024,.032,ink)
 // Ribbed radio lens, brass rings and a recessed pair of selector knobs.
 for(const q of side){
  box(X+q*.083,.118,Z+.066,.008,.185,.006,ink)
  box(X+q*.079,.118,Z+.07,.002,.185,.006,gold)
  for(const h of [.038,.202])b.form(pin,X+q*.072,h,Z+.068,.004,.011,.004,steel,pi/2)
  const h=.095+q*.0205
  b.form(pin,X+.052,h,Z+.082,.01,.003,.01,steel,pi/2)
  box(X+.052,.005+h,Z+.085,.002,.009,.002,gold,-1,0,.46*q)
 }
 for(let i=0;i<4;i++)box(X-.056+i*.023,.032,Z+.07,.017,.006,.009,i===0?0x6edad2:ink,i===0?-2:-1)
 b.form(pin,X-.025,.277,Z,.029,.006,.029,ink)
 b.form(pin,X-.025,.238,Z,.03,.008,.03,gold)
 const light=new Block()
 light.form(pin,X-.025,.254,Z,.028,.046,.028,0xff5428,0,0,0,-2)
 for(let j=0;j<3;j++)light.form(pin,X-.025,.247+.01*j,Z,.029,.003,.029,0xfd9c4e,0,0,0,-2)
 light.form(pin,X-.025,.253,Z+.027,.004,.034,.004,0xffd49c,0,0,0,-2)
 const signal=light.finish();scene.add(signal)
 const beam=new T.PointLight(0xff832c,0,.86)
 beam.position.set(X-.025,.283,Z+.043);scene.add(beam)
 // Reflect the headlights in the wet paving under the arriving coach.
 const patch=new Block()
 for(const q of side){
  for(let i=0;i<14;i++){
   patch.box(q*.91+.105*Math.sin(i*12),.019,5.56+.098*i,.216-.01*i,.003,.018+.013*Math.cos(i*19),i%3?0x715e43:0xb9a678,-2)
  }
 }
 bay.add(patch.finish())
 const blink=new Block()
 for(const q of side)blink.box(q*1.12,.951,5.593,.146,.067,.025,0xff760e,-2)
 const flasher=blink.finish();bay.add(flasher)
 mov.push((t,r,u)=>{
  const exit=S(t,19.8,21.4)
  const phase=r?(.5+.5*Math.sin(6*t))**2:.48
  signal.visible=exit>.01
  signal.position.y=.002*phase
  beam.intensity=.096*exit*(.55+phase)
  flasher.visible=exit>.01&&(!r||phase>.16)
  const remain=(1-S(t,-1.4,4.1))*r
  bay.position.set(-1.65-1.93*remain,-.906,-9.7-7.7*remain)
  bay.rotation.y=.259+.009*remain
 })
 // Rain tracks cross only the outside opening, behind both slips.
 const a=[]
 for(let i=0;i<(compact()?105:260);i++){
  const x=2.28*Math.sin(71*i),y=6*(i*.618%1),z=-.63-1.88*(i*.734%1)
  a.push(x,y,z,x+.014,y+.071,z)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const rain=new T.LineSegments(g,new T.LineBasicMaterial({color:0xeffaff,transparent:true,opacity:.31,depthWrite:false}))
 rain.userData.local=true;rain.raycast=()=>{};scene.add(rain)
 g.addEventListener('dispose',()=>rain.material.dispose())
 mov.push((t,r)=>{rain.visible=!!r;rain.position.y=-.77-(t*4.57)%3.84})
}
// The cases stay still during the question. Once the receipt's stamp has
// landed, rack back through the rain to the depot receiving the next call.
export function stampCamera(c,t,k,done){
 const arrive=1-S(t,2.16,5.88),exit=done?S(t,19.13,24.03):0
 const mix=arrive+exit
 if(!mix)return
 const end=new T.Vector3(.088-.221*arrive+.037*k*Math.sin(t*.48),.515-.166*exit,.487+.145*arrive)
 const look=new T.Vector3(-.337*arrive+.225*exit,.562-.382*exit,-3.47+2.87*exit)
 c.position.lerp(end,mix)
 const ahead=c.getWorldDirection(new T.Vector3())
 const at=c.position.clone().addScaledVector(ahead,.39)
 c.lookAt(at.lerp(look,mix))
 c.fov-=mix*(c.aspect<.82?24:2)
}

// The spring press is just under nine centimetres high on the blotter.
// Key the fingers to its moving knob and withdraw before the ink close-up.
export function strikeHand(stamp,mov){
 const b=new Block(),skin=0xbf7b58
 const round=new T.SphereGeometry(1,12,8)
 const joint=(x,y,z,w,h,d,tone=skin,rx=0,ry=0,rz=0)=>b.form(round,x,y,z,w,h,d,tone,rx,ry,rz)
 joint(.035,.079,.014,.033,.021,.042,skin,-.11,-.67,.36)
 joint(.017,.074,.024,.029,.011,.012,0xd99570,0,-.35)
 joint(-.004,.072,.015,.013,.009,.009,0xd59271)
 joint(-.009,.077,.019,.006,.004,.004,0x8c291e)
 for(let j=0;j<4;j++){
  const y=.086-.011*j,z=-.011+.004*j
  joint(.013,y,z-.004,.021,.008,.01,0xd8926d,0,.31,.21)
  joint(-.007+.002*j,y-.004,z,.015,.008,.009,0xc48563,0,.66,.38)
 }
 joint(.078,.09,.038,.045,.021,.024,skin,0,-.59,.15)
 joint(.091,.092,.046,.019,.028,.032,0xfff1cb,0,-.53,.17)
 joint(.177,.117,.105,.106,.042,.043,ink,0,-.56,.2)
 const hand=b.finish()
 stamp.add(hand)
 hand.scale.setScalar(1/.26)
 mov.push((t,r,u)=>{
  const hold=S(u,.01,.21)*(1-S(u,1.39,1.77))
  hand.visible=hold>.01
  hand.position.set((1-hold)*.91,(1-hold)*.29,(1-hold)*.36)
 })
}
