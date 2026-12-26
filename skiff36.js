// Senda. Camera positions are measured from the launch's stern. The free
// end of the towline is the same piece of gear from first catch to handover.
import * as T from './three.js'
import {prop,Block} from './graphics.js?v=36'
import {clamp,ease,rand} from './routes.js?v=36'
import {model} from './models.js?v=36'
const V=T.Vector3,pi=Math.PI,up=new V(0,1,0)
const jobs=[
 ['Pull out the yellow copy|抽出黄色存根|抽出黃色底單'],
 ['Open the scan on the phone|点手机打开扫描件|撳手機睇掃描檔','Slide the yellow copy alongside|把黄色存根移到旁边|將黃色底單移到隔籬'],
 ['Catch the coiled towline|接住抛来的绳圈|接實掟過嚟嘅繩圈'],
 ['Pass the line to the patrol boat|把拖绳抛给巡逻艇|掟條纜畀巡邏艇','Pull the red release lever|拉动红色脱钩杆|拉紅掣鬆纜']
]
export function schedule(m,i,a,b,assist){
 const n=jobs[i].length,h=(b-a)/n
 return jobs[i].map((_,j)=>({i,j,birth:a+h*j,end:j===n-1?b:a+h*(j+1)}))
}
export function instruction(s,p){return jobs[p?.i??0][p?.j??0]}
export function react(w,s,p,ok){
 if(ok&&p?.i!=null)(s.deckAt??={})[p.i+'-'+p.j]=s.t
}
function mount(g,o,x,y,z,a=1,yaw=0){
 g.add(o);o.position.set(x,y,z);o.scale.setScalar(a);o.rotation.y=yaw
 return o
}
const hullMat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
function dinghy(){
 // Open clinker hull, transom, gunwales, cross-benches and outboard.
 const mesh=new T.Group(),b=new Block(),pos=[],colors=[]
 const sections=[[-1.94,.69],[-.65,.94],[.64,.88],[1.58,.56],[2.14,.06]]
 const ribs=[[.0,.8],[.34,.95],[.45,.97],[.67,1],[.74,1],[.74,.896],[.16,.73]]
 const side=[0x234558,0xfdf0d5,0xee4c18,0xe5ede3,0x955135,0xd1c2a2]
 const face=(a,b,c,d,color)=>{
  const tone=new T.Color(color)
  for(const v of [a,b,c,a,c,d]){pos.push(...v);colors.push(...tone.toArray())}
 }
 const pt=(i,k,s)=>{
  const [z,x]=sections[i],[y,f]=ribs[k]
  return [s*f*x,y+Math.max(0,z-.65)*.13*y,z]
 }
 for(let k=0;k<ribs.length-1;k++){
  for(const i of [0,4])face(pt(i,k,-1),pt(i,k,1),pt(i,k+1,1),pt(i,k+1,-1),side[k])
  for(let i=0;i<4;i++)for(const s of [-1,1])face(pt(i,k,s),pt(i+1,k,s),pt(i+1,k+1,s),pt(i,k+1,s),side[k])
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));shape.computeVertexNormals()
 const body=new T.Mesh(shape,hullMat);body.userData.local=true;mesh.add(body)
 b.box(0,.16,0,1.28,.12,2.9,0x756454)
 b.box(0,.55,-.91,1.59,.084,.34,0x924321)
 b.box(0,.65,1.24,1.22,.086,.37,0xaa5c32)
 b.box(0,.32,-2.11,.29,1.15,.27,0x142a34)
 b.box(0,.93,-2.15,.52,.56,.6,0x172737)
 b.box(0,.9,-2.15,.53,.095,.612,0xf35227)
 b.add('mooring',0,.7,1.24,0,.42)
 b.add('fender',.88,-.11,0,pi/2,.65)
 b.add('fender',-.88,-.11,0,-pi/2,.65)
 mesh.add(b.finish())
 const hand=mount(mesh,prop('worker'),0,.217,.34)
 // Rotate the outer sleeve about the shoulder as the boatman hails us.
 hand.geometry=hand.geometry.clone();hand.userData.local=true
 const cloth=hand.geometry.attributes.position
 const arm=[]
 let offset=0
 // The baked worker preserves each original part's contiguous vertices.
 // Move all five pieces together to avoid stretching the coat or trousers.
 for(const o of model('worker').children){
  const count=o.geometry.attributes.position.count
  if(o.position.x>.19)for(let j=offset;j<offset+count;j++)arm.push([j,cloth.getX(j)-.208,cloth.getY(j)-1.33])
  offset+=count
 }
 mesh.wave=a=>{
  const co=Math.cos(a),sn=Math.sin(a)
  for(const [j,x,y] of arm)cloth.setXY(j,.208+x*co-y*sn,1.33+x*sn+y*co)
  cloth.needsUpdate=true
 }
 return mesh
}
function stern(scene){
 const b=new Block()
 b.box(0,.61,1.65,3.26,.43,3.52,0x173743,11)
 b.box(0,.87,1.65,3.23,.14,3.52,0xc2c9bd,11)
 b.box(0,.96,.334,3.08,.08,.83,0x885132,6)
 for(let i=-3;i<=3;i++)b.box(i*.421,.999,.334,.006,.004,.83,0x43362f)
 for(const x of [-1.53,1.53]){
  b.box(x,1.2,1.82,.068,.56,3.31,0xdbe4d5,11)
  b.box(x,1.5,1.82,.128,.08,3.31,0x955339)
  b.add('mooring',x*.82,1,.18,.26,.41)
 }
 b.add('radio',-1.03,1,.356,.33,1.93)
 b.add('case',1.14,1,.55,-.29,1.16)
 b.box(.441,1.071,.26,.34,.142,.44,0x1b303a,11)
 b.box(.441,1.158,.26,.307,.048,.414,0xc3cbce)
 for(const x of [.311,.574])b.box(x,1.27,.21,.067,.212,.236,0x273846)
 scene.add(b.finish())
 const bar=new Block()
 bar.box(0,.146,0,.052,.365,.063,0xc6d7d7)
 bar.box(0,.294,0,.332,.112,.125,0xef3016,-2)
 for(const x of [-.144,.144])bar.box(x,.294,0,.025,.118,.126,0x901f16)
 const lever=mount(scene,bar.finish(),.441,1.241,.245)
 const box=new Block()
 for(const s of [-1,1]){
  box.box(0,.179,s*.122,.599,.358,.018,0xb27747)
  box.box(0,.336,s*.13,.599,.046,.012,0xe1ad6f)
  box.box(s*.291,.179,0,.017,.358,.24,0x956038)
  box.box(s*.177,.34,.145,.022,.15,.02,0x825737)
 }
 box.box(0,.415,.145,.375,.024,.021,0x825737)
 box.box(0,.165,.135,.349,.128,.005,0x21333d)
 if(typeof document!=='undefined')box.plane('U48',0,.165,.139,.329)
 const papers=new T.Group();scene.add(papers)
 const bag=mount(papers,box.finish(),-.32,1,.231)
 // Use the same receipt, including its ink blot, on both sides of the cut.
 const note=new Block()
 note.add('carbon',0,-.19,0,0,2.35)
 if(typeof document!=='undefined')note.plane('36-048',-.095,.109,.012,.234,0,'#ffd767')
 const copy=mount(papers,note.finish(),-.32,1.449,.27)
 const phone=mount(scene,prop('phone'),.023,1.029,.724,2.15)
 const scan=new Block()
 scan.box(0,.08,.011,.072,.136,.003,0x112a38)
 scan.box(0,.08,.013,.069,.071,.002,0xfff5e3)
 if(typeof document!=='undefined')scan.plane('36-048',0,.102,.015,.062)
 for(let j=0;j<5;j++)scan.box(-.017+j*.008,.058,.015,.014,.002,.001,0x204474,-1,0,Math.cos(j*2.97))
 scan.box(.002,.08,.015,.054,.004,.001,0x556578)
 const photo=scan.finish();phone.add(photo)
 return {papers,bag,copy,phone,photo,lever}
}
const cableGeo=new T.CylinderGeometry(.021,.021,1,8)
const cableMat=new T.MeshPhongMaterial({color:0xff6621,emissive:0x621604})
function line(scene){
 const n=24,o=new T.InstancedMesh(cableGeo,cableMat,n)
 o.visible=false;o.frustumCulled=false;o.raycast=()=>{};scene.add(o)
 const segment=new T.Object3D(),d=new V(),q=new V()
 return (a,b,sag,visible=true)=>{
  o.visible=visible
  if(!visible)return
  const prev=a.clone()
  for(let j=1;j<=n;j++){
   const u=j/n
   q.lerpVectors(a,b,u);q.y-=4*sag*u*(1-u)
   d.subVectors(q,prev)
   segment.position.lerpVectors(q,prev,.5)
   segment.scale.y=d.length()+.008
   segment.quaternion.setFromUnitVectors(up,d.normalize())
   segment.updateMatrix();o.setMatrixAt(j-1,segment.matrix)
   prev.copy(q)
  }
  o.instanceMatrix.needsUpdate=true
 }
}
// Local wind ripples move across the stern even when the launch slows.
// The two oriented footprints let each hull cast a shadow and trail foam.
const wind=new Uint8Array(128*128)
for(let i=0;i<wind.length;i++)wind[i]=rand(42,i)*255
const chopMap=new T.DataTexture(wind,128,128,T.RedFormat)
chopMap.wrapS=chopMap.wrapT=T.RepeatWrapping
chopMap.minFilter=chopMap.magFilter=T.LinearFilter
chopMap.needsUpdate=true
const tide=new T.ShaderMaterial({
 fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),water:{value:new T.Color(0x145c68)},time:{value:0},
  grain:{value:chopMap},skiff:{value:new T.Vector4()},patrol:{value:new T.Vector4()}},
 vertexShader:`
 #include <fog_pars_vertex>
 varying vec2 sea;
 void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  sea=world.xz;
  vec4 mvPosition=viewMatrix*world;
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,
 fragmentShader:`
 #include <fog_pars_fragment>
 uniform vec4 skiff,patrol;
 uniform sampler2D grain;
 float gust(vec2 p){return texture2D(grain,p/128.).r-.5;}
 uniform float time;
 uniform vec3 water;
 varying vec2 sea;
 vec3 wake(vec3 color,vec4 hull,float scale,float chop){
  vec2 q=(sea-hull.xy)/scale;
  float a=cos(hull.z),b=sin(hull.z);
  q=vec2(a*q.x-b*q.y,b*q.x+a*q.y);
  float r=length(q*vec2(1.,.43))+.042*chop;
  float keel=smoothstep(.5,1.57,r);
  float lip=1.-smoothstep(.04,.25,abs(r-1.));
  float v=abs(abs(q.x)-.82+.195*q.y+.092*chop);
  float foam=(1.-smoothstep(.06,.3,v))*smoothstep(-6.,-1.,q.y)*(1.-smoothstep(-1.,.44,q.y));
  return mix(color*(.28+.72*keel),vec3(.86,1.,.97),(.04+.55*hull.w)*(lip+foam)*(.6+.4*chop));
 }
 void main(){
  vec3 view=normalize(cameraPosition-vec3(sea.x,0.,sea.y));
  float x=sea.x,z=sea.y;
  float swell=sin(2.3*x+.8*z+time)+sin(4.1*z+sin(x*2.1)-time*1.7);
  vec2 uv=sea*vec2(1.4,4.77)+swell*.33;
  float gusts=gust(uv+vec2(time,-1.3*time));
  float chop=2.77*gusts+1.87*gust(uv*2.26+time*1.7)+1.31*gust(uv*7.13-time);
  swell+=1.65*gusts;
  vec3 n=normalize(vec3(swell*.071,1.,chop*.13));
  float shine=pow(max(0.,dot(normalize(vec3(-.31,.42,-.85)),reflect(-view,n))),96.);
  vec3 col=mix(water*(1.+.18*swell),fogColor,.5*pow(max(0.,1.-dot(n,view)),3.));
  col+=vec3(.05,.1,.12)*max(0.,chop-.2)+vec3(.96,.87,.63)*shine;
  col=wake(col,skiff,1.,chop);
  col=wake(col,patrol,1.41,chop);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`
})
function port(w){
 const scene=new T.Scene(),c=new T.PerspectiveCamera(49,w.c.aspect,.04,175)
 scene.background=new T.Color(0xaad8ed);scene.fog=new T.FogExp2(0xb2dada,.019)
 const sun=new T.DirectionalLight(0xffebb9,2.15);sun.position.set(-5,8,3)
 scene.add(sun,new T.HemisphereLight(0xf1f7ff,0x87a0b3,1.54))
 const b=new Block()
 const surface=mount(scene,new T.Mesh(new T.PlaneGeometry(334,175),tide),0,.049,-51)
 surface.userData.local=true;surface.rotation.x=-pi/2
 for(let j=0;j<32;j++){
  const x=4+rand(22,j)*4,z=-4.61-rand(78,j)*17
  b.add('tetrapod',x,-.45,z,7*rand(628,j),.52+rand(j,756))
 }
 b.add('lighthouse',7,-.08,-27,0,.73)
 b.add('ferry',-14,0,-58,1.24)
 b.add('yacht',-19,0,-26,.4)
 b.add('buoy',-3.9,0,-15)
 for(let j=0;j<17;j++){
  const h=3+rand(j,52)*18
  b.box(j*7-54,h*.5,-76,7,h,11,0xbca995,j%4)
  if(j%4===2)b.add('crane',j*7-54,1,-65,.79,.79)
 }
 scene.add(b.finish())
 const boat=dinghy(),patrol=new T.Group(),coil=new T.Group()
 mount(patrol,prop('boat'),0,0,0,.86)
 mount(patrol,prop('guard'),0,.821,2.38,.94)
 mount(patrol,prop('lifeRing'),0,.92,1.27)
 const flash=mount(patrol,prop('beacon'),.42,2.263,.42,1.31)
 mount(coil,prop('rope'),0,-.245,0)
 const flare=new Block()
 flare.box(0,0,0,.202,.361,.167,0xec4219)
 flare.box(0,0,.087,.205,.098,.024,0xffe9ad)
 coil.add(flare.finish())
 scene.add(boat,patrol,coil)
 return w.launch={scene,c,boat,patrol,flash,coil,hawser:line(scene),tail:line(scene),bridle:line(scene),...stern(scene)}
}
export function skiff(w,s,swarm,items,dt){
 const t=s.t,p=swarm[0],k=w.opt.reduce?0:1
 // The channel approach and fork keep the original chase camera.
 if(t<1.8||t>=3.6&&t<5.93||t>=10.53&&t<15.36)return []
 const r=w.launch||port(w)
 const {scene,c,bag,copy,phone,photo,lever,boat,patrol,flash,coil}=r
 const bob=k*Math.sin(t*2.78),roll=k*Math.sin(t*1.98)
 const act=(id,len,auto)=>ease((t-(s.deckAt?.[id]??auto))/len)
 const world=(o,x=0,y=0,z=0)=>o.localToWorld(new V(x,y,z))
 const out=[]
 const add=(item,object,focus)=>out.push({...item,object,focus,stunt:true})
 const aim=(pos,look,narrow,wide)=>{
  c.aspect=w.c.aspect
  c.fov=360/pi*Math.atan(Math.max(Math.tan(wide*pi/360),Math.tan(narrow*pi/360)/c.aspect))
  c.updateProjectionMatrix()
  c.position.set(...pos);c.lookAt(...look);c.rotateZ(.017*roll);c.updateMatrixWorld()
 }
 const files=t<15.36,read=t<3.6
 const opened=act('0-0',.53,3.6),lit=act('1-0',.29,8.23),slide=act('1-1',.43,10.53)
 const caught=act('2-0',.62,18.05)
 const cast=act('3-0',.98,26.85),letgo=act('3-1',.46,30)
 const choice=s.record?.[5]
 if(choice!=null&&s.pilarAt==null)s.pilarAt=clamp(t,18.05,22.21)
 const picked=choice==null?0:ease((t-s.pilarAt)/.72)
 const tow=choice===0?picked:0,saved=choice===1?picked:0
 const moved=choice===0?ease((t-s.pilarAt)/2.49):0
 const approach=ease((t-20)/3.62)
 const depart=act('3-1',2.6,30)
 const loose=1-tow
 const dip=k*.08*Math.sin(3*t)
 coil.visible=boat.visible=patrol.visible=!files
 boat.position.set(1.67+.14*roll-.68*moved-2.4*depart,-.042+dip,-5.84+.25*bob+1.6*moved-2.1*depart)
 boat.rotation.set(.046*roll,-.41-.25*loose-.85*depart,.117*bob)
 boat.wave((2.54+.35*Math.cos(4*t)*k)*(1-.96*Math.max(tow,cast)))
 patrol.position.set(-13+10.12*approach-5.7*depart,-.087-dip*.6,-17+10.46*approach-1.7*depart)
 patrol.rotation.set(-.028*bob,.44-1.71*depart,.04*roll)
 flash.visible=!k||Math.sin(t*11)>-.22
 lever.rotation.x=-.47+1.57*letgo
 bag.visible=read||!files
 const slip=saved?0:Math.max(tow,cast)
 const speed=k*(1-Math.abs(depart*2-1))
 const sea=tide.uniforms
 sea.time.value=t*k
 sea.skiff.value.set(boat.position.x,boat.position.z,boat.rotation.y,speed+2*moved*(1-moved))
 sea.patrol.value.set(patrol.position.x,patrol.position.z,patrol.rotation.y,speed+3*approach*(1-approach))
 bag.position.set(-.32+.18*slip-.46*saved,1-.58*slip+.38*Math.sin(saved*pi),.231-.547*slip+.58*saved)
 bag.rotation.set(-.76*slip,-.07*roll-.21*saved,-.27*slip+.22*Math.sin(saved*pi))
 copy.position.copy(world(bag,0,.468,.02))
 copy.rotation.copy(bag.rotation)
 phone.visible=files&&!read
 phone.rotation.set(-pi/2,.0,-.22*(1-lit))
 photo.visible=lit>.15
 if(read){
  copy.position.y+=.206*opened;copy.position.z+=.183*opened
  copy.rotation.x=-.19*opened;copy.rotation.z=-.11*opened
  aim([-.32+.06*roll,1.875,1.47],[-.32,1.412+.24*opened,.28],43,42)
  if(p)add(p,copy,copy.position.clone())
 }else if(files){
  const wobble=(1-slide)*k*Math.sin(t*5)
  copy.position.set(-.447+.1*slide+.03*wobble,1.017+.024*Math.sin(slide*pi),.516+.039*wobble)
  copy.rotation.set(-pi/2+.045*wobble,0,(1-slide)*(.31+.092*roll))
  aim([-.23+.031*bob,2.14,1.067],[-.221,1.024,.54],49,37)
  if(p)p.j?add(p,copy,copy.position.clone()):add(p,phone,world(phone,0,.08,.014))
 }else{
  // The rope comes off the bow, arcs towards the camera and snags the
  // handle on the near side of the bag before feeding into the tow hook.
  const eye=world(boat,0,.884,1.24),hook=new V(.441,1.29,.2)
  const snag=world(bag,.115,.402,.145)
  const u=clamp((Math.min(t,s.deckAt?.['2-0']??t)-15.36)/2.69)
  const ball=new V(.83-1.33*u,1.45+.79*Math.sin(u*pi)+.054*bob,-3.37+2.63*u)
  const seat=new V(-.124,1.102,.536)
  coil.position.lerpVectors(ball,seat,caught)
  coil.position.y+=.41*Math.sin(caught*pi)
  coil.position.x+=.5*Math.sin(caught*pi)
  coil.rotation.set(-pi*.5*caught,-.32*roll*(1-caught),.31*roll*(1-caught)+u*pi*1.8)
  const grip=world(patrol,0,1.74,2.49)
  if(cast>0){
   coil.position.lerpVectors(seat,grip,cast);coil.position.y+=2.13*Math.sin(cast*pi)
   coil.rotation.x+=pi*1.48*cast
  }
  const anchor=hook.clone().lerpVectors(snag,hook,Math.max(saved,tow,cast))
  anchor.lerpVectors(coil.position.clone(),anchor,caught)
  anchor.lerpVectors(anchor.clone(),grip,letgo)
  anchor.y-=.34*Math.sin(letgo*pi)
  const cleat=anchor.clone().lerp(hook,caught*(1-letgo))
  r.hawser(eye,anchor,.31*loose+.09*bob)
  r.bridle(anchor,cleat,.047,caught>0&&Math.max(saved,tow,cast)<1)
  r.tail(cleat,coil.position,.14*cast,caught>0&&letgo<1)
  if(t<18.05){
   const x=.2*ball.x*(1-caught)
   const drop=ease(caught)
   aim([.05+.09*roll,2.21+dip,1.93],[x,ball.y*(1-drop)+1.16*drop-.185*Math.sin(pi*u)*(1-drop),ball.z*(1-drop)-1.39*drop],37+6*drop,37+8*drop)
   if(p)add(p,coil,coil.position.clone())
  }else if(t<23.7){
   aim([.027,2.19+dip*.32,2.08],[.061,1.17,-1.87],43,45)
   if(t<22.21)for(const item of items){
    if(item.side)add(item,r.papers,copy.position.clone())
    else add(item,boat,world(boat,0,1.386,.34))
   }
  }else if(t<26.85){
   aim([.19*roll,2.43+dip,2.16],[-1.28+.53*cast,1.38,-5.1],59,42)
   if(p)add(p,patrol,world(patrol,0,1.62,1.11))
  }else{
   const view=ease((t-(s.deckAt?.['3-1']??30)-.162)/.57)
   aim([.421-.33*view,1.89+.66*view,1.461+view],[.43-3.23*view,1.488,-.066-7*view],41+19*view,34+9*view)
   if(p)add(p,lever,world(lever,0,.294,0))
  }
 }
 w.cut=r
 w.r.render(scene,c)
 return out
}

// One continuous look from the launch in chapter six. The copy moves from
// its bag to the phone and back before the skiff's line catches the handle.
export function sea(w,s,id){
 const r=w.launch||port(w),t=s.t,k=w.opt.reduce?0:1
 const {scene,c,bag,copy,phone,photo,lever,boat,patrol,flash,coil,papers}=r
 w.cut=r
 const pos=(o,x,y,z)=>o.localToWorld(new V(x,y,z))
 const fade=(a,b)=>ease((t-a)/(b-a))
 const bob=k*Math.sin(2.38*t),roll=k*Math.cos(1.85*t)
 const lift=ease((t-(s.at?.[1]??8.35))/.77)
 const desk=fade(9.22,11.46)*(1-fade(16.9,18.51))
 const out=lift*(1-fade(18.19,19.04))
 const choice=s.record?.[5],when=s.at?.[7]??26.85
 const pull=choice===0?fade(when,when+1.87):0
 const saved=choice===1?fade(when,when+1.04):0
 const drop=choice===1?0:fade(when+.05,when+1.44)
 const take=fade(27.11,28.66),leave=fade(28.4,30.85)
 const snag=fade(19,20.88),tight=fade(20.73,21.65)
 const ready=fade(1,4.03),inspect=fade(8.89,11.26)*(1-fade(16.51,18.58))
 const warning=fade(16.58,18.91),compare=fade(19.6,21.55)
 const pivot=fade(26.85,29.22)
 const boatIn=fade(14.2,19.31)
 const patrolIn=fade(18.6,27.04)
 const ripple=.075*bob
 // Keep the stern in launch coordinates. The two vessels close on the
 // transom from different bearings. Their wakes rotate with their hulls.
 boat.visible=patrol.visible=bag.visible=phone.visible=true
 boat.position.set(-.86-1.42*boatIn+.12*roll+.94*pull-1.49*leave,-.059+ripple,-23.4+17.86*boatIn+.21*roll+1.68*pull-1.94*leave)
 boat.rotation.set(.045*roll,.64-.45*pull-.43*leave,.114*bob)
 boat.wave((2.44+.42*k*Math.sin(t*4.61))*(1-.91*Math.max(snag,pull)))
 patrol.position.set(1.16+.19*roll-.19*leave,-.088-ripple*.76,-32.71+23.36*patrolIn-2.67*leave)
 patrol.rotation.set(-.032*bob,-.033-.31*leave,.041*roll)
 flash.visible=!k||Math.sin(t*9)>-.21
 lever.rotation.x=-.47+1.3*pull-.9*take*pull
 const water=tide.uniforms
 water.time.value=t*k
 water.skiff.value.set(boat.position.x,boat.position.z,boat.rotation.y,k*(2*boatIn*(1-boatIn)+3*pull*(1-pull)+leave))
 water.patrol.value.set(patrol.position.x,patrol.position.z,patrol.rotation.y,k*(3*patrolIn*(1-patrolIn)+leave))
 // When saved, the bag comes inboard. Losing it sends the same sheet
 // over the transom. Its low edge clears the gunwale before it falls.
 const falling=drop*drop
 bag.position.set(-.32+.115*tight-.189*saved-.35*drop,1+.035*roll*tight+.46*Math.sin(saved*pi)+.21*Math.sin(drop*pi)-.96*falling,
   .229-.096*tight+.462*saved-1.17*drop-.81*leave*drop)
 bag.rotation.set(-.17*saved-.88*drop,-.06*roll-.17*saved,-.083*tight+.32*Math.sin(saved*pi)-.23*drop)
 copy.position.copy(pos(bag,0,.475,.016))
 copy.position.y+=.222*out
 copy.position.z+=.267*out
 copy.rotation.copy(bag.rotation)
 copy.rotation.x-=.31*out
 copy.position.lerp(new V(-.385,1.025+.14*Math.sin(pi*desk),.567),desk)
 copy.rotation.x+=(-1.565-copy.rotation.x)*desk
 copy.rotation.z+=.091*desk
 phone.position.set(.031,1.026,.74)
 phone.rotation.set(-pi*.5,0,-.13+.13*desk)
 photo.visible=t>9.25
 // The coil starts in the boatman's raised hand and falls over the handle.
 // Once the patrol is alongside, the free end travels into the guard's hand.
 const eye=pos(boat,0,.887,1.24),hand=pos(boat,.52,1.88,.41)
 const handle=pos(bag,-.171,.333,.157),hook=new V(.441,1.29,.205)
 const guard=pos(patrol,0,1.72,2.52)
 const secure=choice===0?fade(when,when+.52):choice===1?fade(when,when+.36):drop
 const knot=hand.lerp(handle,snag).lerp(hook,secure).lerp(guard,take)
 knot.y+=1.24*Math.sin(snag*pi)+1.27*Math.sin(take*pi)
 coil.position.copy(knot)
 coil.rotation.set(-pi*.24*tight,roll*.18,pi*(snag+take)*1.63)
 coil.scale.setScalar(.63)
 if(coil.parent!==papers)papers.add(coil)
 coil.visible=t>14
 r.hawser(eye,knot,.39*(1-pull)+.06*roll,t>14)
 r.tail(knot,hook,.17,tight>0&&secure<1)
 r.bridle(eye,hook,.1,false)
 // Blend viewing directions instead of distant look-at points. This keeps
 // the horizon from snapping when focus moves down to the yellow carbon.
 const home=new V(-.32+.045*roll,1.84+.019*bob,1.54)
 const camera=new V(.72-.216*t,2.74+ripple,2.78).lerp(home,ready)
 const head=new V(2,2.2,-19).sub(camera).normalize()
 const paper=copy.position.clone().sub(camera).normalize()
 const aim=head.lerp(paper,ready).normalize()
 camera.lerp(new V(-.234+.008*roll,1.992+.014*bob,.852),inspect)
 aim.lerp(new V(-.236,1.043,.565).sub(camera).normalize(),inspect).normalize()
 const wide=new V(-.52+.047*roll,2.12+.043*bob,2.27)
 camera.lerp(wide,warning)
 const look=pos(boat,.12,1.48,.4).lerp(knot,.35*snag*(1-compare))
 look.lerp(new V(-.67,1.19,-1.51),compare)
 aim.lerp(look.sub(camera).normalize(),warning).normalize()
 camera.lerp(new V(-.12+.067*roll,2.54+.036*bob,2.11),pivot)
 aim.lerp(new V(-.69,1.23,-4.97).sub(camera).normalize(),pivot).normalize()
 c.position.copy(camera);c.lookAt(camera.add(aim));c.rotateZ(.022*roll)
 const narrow=54-12*ready+13*inspect+7*warning+5*pivot
 const vertical=51-13*ready+2*inspect+6*warning
 c.aspect=w.c.aspect
 c.fov=360/pi*Math.atan(Math.max(Math.tan(vertical*pi/360),Math.tan(narrow*pi/360)/c.aspect))
 c.updateProjectionMatrix();c.updateMatrixWorld();scene.updateMatrixWorld()
 w.r.render(scene,c)
 if(id===1)return [{object:copy,focus:copy.position.clone(),side:0}]
 if(id===7)return [{object:boat,focus:pos(boat,0,1.39,.34),side:0},{object:papers,focus:copy.position.clone(),side:1}]
 return []
}
