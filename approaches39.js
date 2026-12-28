import {receiver} from './retrieval49.js?v=49'
import {postalCase} from './continuity46.js?v=49'
import {vardaStage} from './varda37.js?v=49'
import {bankRun,crossing,linkPhase,clockTime} from './cable41.js?v=49'
// Three launch runs. Coordinates and lens keys use metres and seconds. A key
// has time, position, aim point, vertical field of view and optional bank.
// The outgoing shots inherit the bearing and altitude of the original dives.
import * as T from './three.js'
import {Block,prop,release} from './graphics.js?v=49'
import {project} from './picking.js?v=36'
import {clamp,ease,rand} from './routes.js?v=36'
const V=T.Vector3,pi=Math.PI,{sin,cos}=Math,L=[-1,1]
const iron=0x293949,dark=0x132534,white=0xfff5da,sea=0x1d737f,gold=0xffb326,rust=0xab502a,red=0xee3011,steel=0x899a9e
const phase=(t,a,b)=>ease((t-a)/(b-a))
function sample(rows,t){
 let i=0
 while(i+2<rows.length&&t>rows[i+1][0])i++
 const A=rows[i],B=rows[i+1],h=B[0]-A[0],u=clamp((t-A[0])/h)
 const slope=(j,k)=>{
  const a=rows[j-1]||rows[j],b=rows[j+1]||rows[j]
  return ((b[k]||0)-(a[k]||0))/(b[0]-a[0])
 }
 const p=k=>(A[k]||0)*(1-ease(u))+(B[k]||0)*ease(u)+u*(1-u)*h*((1-u)*slope(i,k)-u*slope(i+1,k))
 return [new V(p(1),p(2),p(3)),new V(p(4),p(5),p(6)),p(7),p(8)]
}
function put(parent,o,x=0,y=0,z=0,size=1,ry=0){
 parent.add(o);o.position.set(x,y,z);o.scale.setScalar(size);o.rotation.y=ry
 return o
}
const batch=(g,fn)=>{const b=new Block();fn(b);return put(g,b.finish())}
const label=(b,...args)=>{if(typeof document!=='undefined')b.plane(...args)}
function piece(g,geometry,col,x=0,y=0,z=0,lit=false){
 const material=col.isMaterial?col:lit?new T.MeshBasicMaterial({color:col}):new T.MeshPhongMaterial({color:col,specular:0x49545d,shininess:30})
 const o=put(g,new T.Mesh(geometry,material),x,y,z)
 o.userData.local=true
 geometry.addEventListener('dispose',()=>material.dispose())
 return o
}
function disc(g,r,d,col,x,y,z,emissive=false){
 const o=piece(g,new T.CylinderGeometry(r,r,d,48),col,x,y,z,emissive)
 o.rotation.x=pi/2
 return o
}
function sky(scene,m){
 const cloudy=m===6,tones=cloudy?[0x7d9ba2,0x142c43,0xb5ced3]:m===2?[0xd2e0dc,0x2580ab,0xffffec]:[0xffdfae,0x5891b1,0xfff4d9]
 scene.background=new T.Color(tones[0])
 scene.fog=new T.FogExp2(tones[0],cloudy?.012:.0067)
 scene.add(new T.HemisphereLight(cloudy?0x9ce4ff:0xfff3d6,cloudy?0x61787e:0xb3aca3,cloudy?1.52:1.7))
 put(scene,new T.DirectionalLight(cloudy?0xc1eafe:0xffedd2,cloudy?1.3:1.85),-7,9,5)
 // Aurora of moving high clouds is confined to infinity, below all silhouettes.
 const sky=piece(scene,new T.SphereGeometry(435,22,14),new T.ShaderMaterial({
  depthWrite:false,side:T.BackSide,
  uniforms:{tick:{value:0},base:{value:new T.Color(tones[0])},blue:{value:new T.Color(tones[1])},tint:{value:new T.Color(tones[2])}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float tick;uniform vec3 base,blue,tint;
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9,72.3)))*43587.2);}
  float noise(vec2 p){vec2 q=floor(p),r=smoothstep(vec2(0.),vec2(1.),fract(p));return mix(mix(hash(q),hash(q+vec2(1,0)),r.x),mix(hash(q+vec2(0,1)),hash(q+vec2(1)),r.x),r.y);}
  void main(){vec3 d=normalize(v);vec2 p=d.xz*2.75/max(.06,d.y);p.x+=tick*.036;
   float f=noise(p)*.49+noise(p*2.36)*.32+noise(p*6.38)*.13+noise(p*19.)*.06;
   float sun=max(0.,dot(d,normalize(vec3(-.42,.45,-1.))));
   vec3 sky=mix(base,blue,smoothstep(-.03,.7,d.y));
   sky=mix(sky,tint,smoothstep(.4,.75,f)*smoothstep(.01,.34,d.y)*.78);
   gl_FragColor=vec4(sky+(pow(sun,450.)*.76+pow(sun,27.)*.28)*tint,1.);
   #include <colorspace_fragment>
  }`
 }))
 sky.renderOrder=-8
 return sky
}
function water(scene,color){
 const mat=new T.ShaderMaterial({
  uniforms:{water:{value:new T.Color(color)},mist:{value:scene.background},tick:{value:0}},
  vertexShader:'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`varying vec3 p;uniform vec3 water,mist;uniform float tick;void main(){
   vec2 uv=p.xz;
   vec3 v=normalize(cameraPosition-p);
   float length49=distance(cameraPosition,p);
   // Two cross swells plus a much finer train of capillary waves.
   // Differentiate the height analytically, avoiding horizon shimmer.
   vec2 slope=.126*cos(dot(uv,vec2(.83,2.4))+tick*1.7)*vec2(.33,1.)
      +.096*cos(dot(uv,vec2(-1.51,1.13))-tick*1.38)*vec2(-1.,.75);
   float ripple=dot(uv,vec2(4.2,8.7))+1.97*sin(dot(uv,vec2(1.5,6.3))+tick*2.1)+tick*3.2;
   slope+=.082*vec2(sin(2.14*ripple-uv.y*18.),cos(ripple))*(1.-smoothstep(26.,85.,length49));
   vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
   vec3 reflected=reflect(-v,n);
   float rim=pow(1.-max(0.,dot(v,n)),3.);
   float hall=(1.-smoothstep(14.,23.,abs(p.x)))*step(-36.,p.z)*step(p.z,100.)*step(water.g,.09);
   vec3 sky=mix(mist,vec3(.15,.31,.47),smoothstep(-.12,.48,reflected.y));
   vec2 roof=p.xz+reflected.xz*(14.-p.y)/max(.16,reflected.y);
   float lamps=(1.-smoothstep(.07,.25,abs(abs(roof.x)-5.76)))*smoothstep(.12,.52,reflected.y);
   vec3 steel=mix(vec3(.047,.064,.072),vec3(.19,.30,.38),.5+.5*cos(roof.x*.55));
   vec3 env=mix(sky,steel+lamps*vec3(.37,.99,1.4),hall);
   float spec=pow(max(.0,dot(reflected,normalize(vec3(-.42,.4,-1.)))),165.);
   vec3 col=mix(water*(.77-.49*slope.y),env,.1+.83*rim)+spec*vec3(.95,.9,.67);
   gl_FragColor=vec4(mix(col,mist,smoothstep(38.,190.,distance(p,cameraPosition))),1.);
   #include <colorspace_fragment>
  }`
 })
 const o=piece(scene,new T.PlaneGeometry(860,980),mat)
 o.rotation.x=-pi/2
 return o
}
function gulls(scene,count,x,y,z){
 const flock=[]
 for(let i=0;i<count;i++){
  const parent=put(scene,new T.Group())
  for(const side of L)batch(parent,b=>{
   b.box(.34*side,0,0,.73,.046,.23,white,-2,.27*side,.2*side)
   b.box(.88*side,.019,-.21,.5,.042,.167,iron,-2,.54*side,-.21*side)
  })
  flock.push(parent)
 }
 return (t,k)=>flock.forEach((g,j)=>{
  g.position.set(x+t*6.3+j*.8,y+.53*j+.33*sin(t+j),z-1.89*j+t*.75)
  g.rotation.y=1.43
  g.children.forEach((wing,i)=>wing.rotation.z=L[i]*k*.46*cos(t*5.25+j))
 })
}
function runway(scene){
 const w=water(scene,0x267c91)
 const birds=gulls(scene,7,-29,8,191)
 // The survey office opens over the breakwater. The runway sits on fill.
 batch(scene,b=>{
  b.box(0,1.4,254,18,3,15,steel,9)
  b.box(0,6.7,254,19,.34,15.6,iron,11)
  for(const s of L){
   b.box(4.48*s,4.8,246.6,5.16,3.64,.328,sea)
   b.box(1.85*s,4.8,246.6,.092,3.73,.45,gold)
   b.add('desk',2.2*s,2.9,248.7)
   b.add('monitor',2.2*s,3.69,248.48)
   b.add('worker',3.45*s,2.9,249.45)
   b.add('buoy',s*7,0,231)
   b.add('fender',s*2,0,196)
  }
  label(b,'OSTRA · SURVEY',0,6.32,246.88,3.6)
  b.box(0,.4,0,224,1.4,387,0x969d9e,9)
  b.box(0,1.115,154,218,.017,35,0x545b62,4)
  for(let i=-12;i<=12;i++){
   b.box(i*9,1.14,154,5,.026,.47,white)
   for(const s of L){
    b.box(i*9,1.142,154+s*15.85,9,.021,.22,white)
    b.box(i*9,1.21,154+s*17,.29,.18,.24,0x95ebff,-2)
   }
  }
  b.add('windsock',13,1.1,179)
  b.add('controlTower',-44,1.1,118)
  b.add('radome',-32,1.1,131)
  b.add('boat',26,0,225,1.1)
  b.add('yacht',-23,0,217,.3)
  b.add('tug',53,0,209,.37)
  b.add('lighthouse',-67,0,220)
  b.box(0,1.13,8,14,.049,235,0x626c71,4)
  for(let i=-13;i<=14;i++){
   b.box(0,1.17,i*8,.128,.032,4,gold)
   for(const s of L)b.box(s*6.16,1.17,i*8,.1,.033,8,white)
  }
 })
 for(let i=0;i<6;i++)batch(scene,b=>{
  const z=97-i*33
  for(const s of L){
   const x=s*(19+4*(i%3))
   b.box(x,7.1,z,19,12,30,i%2?0x8197a5:0xccc5aa,8)
   b.box(x,13.3,z,19.6,.56,30.9,i%2?sea:rust,11)
   for(let j=-3;j<=3;j++){
    b.box(x-s*9.55,9.3,z+4*j,.21,2.75,3.47,0x244757)
    b.box(x-s*9.54,4.03,z+4*j,.19,5.86,3.49,j%3?steel:iron,11)
    b.box(x-s*9.88,7.15,z+4*j,.88,.14,3.96,white)
   }
   b.add('streetlight',s*7.09,1.16,z+12,-pi/2*s)
   b.add('worker',s*8.5,1.16,z+5,.37)
   b.add(i%2?'forklift':'pallet',s*8.45,1.16,z-3,-pi/2*s)
   b.add('cone',s*5.93,1.16,z-8)
   b.add('truck',s*41,1.16,z)
  }
  if(i===2||i===4){
   for(const s of L)b.box(s*7.5,4.7,z,.54,7.43,.62,iron)
   b.box(0,8,z,32,2.83,3.54,sea,8)
   b.box(0,6.69,z,32,.26,3.8,gold)
   label(b,i===2?'AIR MAIL':'PIER TRANSFER',0,8,z+1.79,9)
  }
 })
 batch(scene,b=>{
  b.add('airplane',-9,1.1,-132,.39,1.34)
  b.add('controlTower',-42,1.1,-148)
  for(let i=0;i<8;i++){
   b.add('container',20,1.1,-113-i*7,.08)
   b.add('crane',-70+i*21,1,-178)
   b.add('container',23,1.1,-113-i*7,.08)
  }
  for(const s of L)b.box(4.2*s,3.2,-128,.42,4.2,.62,iron)
  b.box(0,5.7,-128,9.2,1.24,.79,rust)
  label(b,'SOUTH PIER',0,5.75,-127.58,4.6)
 })
 const plane=put(scene,prop('airplane'),0,1.25,154,1.54,pi/2)
 // Add deployed twin wheels to the taxiing cargo aircraft.
 batch(plane,b=>{
  const tyre=new T.CylinderGeometry(1,1,1,14)
  for(const x of [-2,2,0]){
   const z=x?-.42:6.54,y=x?.21:.145
   b.box(x,x?.92:.48,z,.086,x?1.42:.75,.095,steel)
   for(const d of L){
    b.form(tyre,x+.128*d,y,z,y+.083,.151,y+.083,dark,0,0,pi/2)
    b.form(tyre,x+.204*d,y,z,.143,.027,.143,steel,0,0,pi/2)
    b.form(tyre,x+.221*d,y,z,.071,.013,.071,iron,0,0,pi/2)
   }
  }
 })
 const van=put(scene,new T.Group())
 const cab=put(van,prop('van'),0,0,0,1,pi)
 cab.geometry=cab.geometry.clone();cab.userData.local=true
 const colors=cab.geometry.attributes.color
 for(let i=0;i<colors.count;i++)if(colors.getX(i)>.68&&colors.getY(i)>.64&&colors.getZ(i)>.58)colors.setXYZ(i,1,.51,.003)
 batch(van,b=>{
  b.box(0,2.41,.44,1.76,.13,2.86,gold,-2)
  b.box(0,1.79,2.77,1.73,.64,.044,0xffcc15,-2)
  label(b,'OSTRA   POST',0,1.79,2.81,1.61)
  b.box(0,.007,0,1.88,.012,4.73,dark)
 })
 const tractor=put(scene,prop('apronTractor'),0,1.17,-109,1,pi)
 const load=put(scene,postalCase(),0,0,0,2.24)
 // A closed transfer bay with a lateral parcel conveyor. The airside van
 // enters from the front. The post tug collects its sealed case to the right.
 batch(scene,b=>{
  b.box(-5,7.55,-104,6.7,1.36,18.7,sea,8)
  b.box(-5,8.27,-104,7,.24,19,gold,11)
  b.box(-8.12,4.15,-104,.35,6,18.71,steel,8)
  b.box(-5,4.15,-113,6.67,6,.33,iron,8)
  b.box(-2,4.15,-100.99,.35,6,12.76,iron,8)
  b.box(-2,4.15,-110.8,.35,6,4.87,iron,8)
  b.box(-2,5.26,-107.77,.35,3.52,1.33,sea,8)
  b.box(-2,1.49,-107.77,.35,.7,1.33,iron,8)
  b.box(-1.95,3.23,-107.77,.45,.09,1.14,white,-2)
  for(const x of [-8.1,-1.99]){
   b.box(x,4.08,-94.59,.29,6,.29,gold,11)
   for(let i=0;i<5;i++)b.box(x,1.41+i*.53,-94.42,.3,.19,.09,iron)
   b.add('beacon',x,6.54,-94.23)
  }
  b.box(-5,6.7,-95.25,5.88,.14,.36,white,-2)
  label(b,'TRANSFER  ·  4',-5,7.49,-94.62,5.98)
  b.box(-5,4.64,-98.66,5.8,.22,.32,white,-2)
  label(b,'PIER',-1.8,4.39,-107.77,1.12,pi/2)
  b.box(-1.65,1.91,-107.77,1.21,.24,1,iron)
  for(let i=0;i<8;i++)b.box(-2.17+i*.155,2.053,-107.77,.098,.09,.92,steel)
  for(const delta of [-.47,.47])b.box(-1.65,2,-107.77+delta,1.24,.128,.12,gold)
  b.add('worker',-1.46,1.17,-105.41,1.7)
  b.add('forklift',6.9,1.1,-100,1.28)
  for(let j=0;j<3;j++){
   b.add('pallet',9.3,1.1,-100-j*2.1)
   b.add('crate',9.3,1.24,-100-j*2.1)
   b.add('cone',3.5,1.17,-108-j*2)
  }
  for(let j=0;j<8;j++){
   b.add('container',-34,1.12,-103+j*4,pi/2)
   b.add('container',-34,3.71,-103+j*4,pi/2)
   b.add('streetlight',12,1.1,-140+j*8,-pi/2)
  }
 })
 const shutter=batch(scene,b=>{
  b.box(0,0,0,5.98,5.64,.18,steel,8)
  b.box(0,-2.8,0,5.99,.18,.23,gold)
  label(b,'MAIL',0,.52,.15,3.41)
 })
 shutter.position.set(-5,6.91,-95.21)
 return {target:van,animate(t,k,hit){
  w.material.uniforms.tick.value=t*k
  birds(t,k)
  plane.position.x=(t-5.2)*12
  plane.visible=t<13
  const dz=Math.max(0,24.3-t)
  // The transfer vehicle leaves from the sorting sheds on the far side
  // of the runway. Its lane never crosses the taxiing aircraft.
  const pos=t<6?117.4-2.5*Math.max(0,t-3.6)**2:-104+(dz<2.1?dz*dz*12/4.2:(dz-1.05)*12)
  const off=phase(t,20,23.4)
  shutter.scale.y=.04+.96*phase(t,23.7,24.75)
  shutter.position.y=6.91-shutter.scale.y*2.81
  van.position.set(-2-3*off,1.17,pos)
  van.rotation.y=.116*sin(off*pi)
  tractor.position.z=-109-7.2*phase(t,28,30.25)
  // Lateral sorting cradle serves both bays.
  const transfer=phase(t,25,27.76)
  load.visible=t>=25
  load.position.set(-3.33+3.33*transfer,2.12,tractor.position.z+1.23)
  return new V(-2,2.64,pos+1.95)
 }}
}
// Rescue flight above the tank farm. The drone climbs past its port door
// as the helicopter turns toward the flooded works.
function airlift(scene){
 const body=put(scene,new T.Group())
 const skin=(x,y,z,a,b,c,col)=>{
  const part=piece(body,new T.SphereGeometry(1,22,13),col,x,y,z)
  part.scale.set(a,b,c);return part
 }
 const amber=0xf7631e,carbon=0x233440
 skin(0,0,.12,1.276,1.244,3.49,0xeee2bc)
 skin(0,-.46,.2,1.247,.922,3.31,amber)
 skin(0,.19,1.91,1.163,1.01,1.803,0x193241)
 skin(0,.98,-.71,1.08,.65,1.96,amber)
 const boom=piece(body,new T.CylinderGeometry(.17,.692,6.54,16),amber,0,.46,-5.19)
 boom.rotation.x=-1.455
 const blade=batch(body,b=>{
  for(let i=0;i<4;i++){
   const a=i*pi/2
   b.box(3.07*cos(a),0,-3.07*sin(a),5.95,.07,.275,carbon,7,a)
   b.box(5.97*cos(a),0,-5.97*sin(a),.35,.082,.28,0xffdc63,7,a)
  }
 })
 blade.position.set(0,2.05,-.38)
 const rotor=batch(body,b=>{
  for(let i=0;i<2;i++)b.box(0,0,0,.09,i?2.43:.15,i?.15:2.43,carbon)
 })
 rotor.position.set(.285,1.53,-8.42)
 batch(body,b=>{
  b.box(0,1.636,-.38,.21,.79,.21,carbon)
  b.box(0,.6,2.96,.085,1.39,1.15,carbon)
  b.box(0,1.492,-8.31,.17,2.43,.74,amber,7,0,0,-.2)
  b.box(0,.74,-6.84,3.38,.09,.7,white)
  b.box(0,.02,-2.91,2.22,1.07,1.54,amber)
  for(const side of L){
   b.box(side*1.003,-1.83,0,.124,.123,4.97,carbon)
   for(const z of [-1.42,1.27])b.box(.835*side,-1.33,z,.116,1.05,.14,0x818680,7,0,-.32*side)
   for(const z of [-1.19,-.316,.634]){
    b.box(side*(z<-1?1.142:1.232),.281,z,.067,.707,.759,carbon)
    b.box(side*(z<-1?1.189:1.273),.535,z,.054,.12,.703,0x8ba9b7)
   }
   b.box(1.275*side,-.209,.16,.043,.052,.28,carbon)
   b.box(.68*side,1.16,-2.5,.42,.477,1.02,carbon)
  }
 })
 const light=piece(body,new T.SphereGeometry(.162,10,7),0xff4020,0,2.716,-8.45,true)
 return {body,fly(t,k,signalled){
  body.visible=t>21
  if(!body.visible)return
  body.position.set(18.3-(t-26)*3.21,42+2.21*(t-26),-161-(t-26)*15)
  body.rotation.set(-.059,-.32-.18*(t-26)-.42*signalled,-.19+.33*signalled)
  light.material.color.setHex(signalled>0?0x49ffce:0xff4228)
  light.visible=!k||signalled>0||sin(t*8)>.15
  blade.rotation.y=t*21;rotor.rotation.x=t*33
 }}
}

function pump(scene,software){
 const rescue=airlift(scene)
 const flood=water(scene,0x114453)
 // The yard in mill37 starts 380 m further down the channel. Keep the same
 // red and cream chimneys on both sides of the cut, down to the top lights.
 const stacks=[[-18,115,54,2.62],[12,98,41,3.3],[-28,53,66,2.45],[24,37,54,2.66]]
 for(const [x,z,h,r] of stacks){
  const drum=(y,radius,height,color)=>piece(scene,new T.CylinderGeometry(radius,radius,height,20),color,x,y,z-380)
  // The CPU renderer draws mill37's instanced pipework in plain enamel.
  drum(h/2-1,r,h+2,software?0xffffff:0x354753)
  if(!software){
   for(let i=0;i<6;i++)drum(h-1.375-i*2.75,r+.06,2.75,i%2?0xdad3bf:0xb14425)
   drum(h-.4,r+.31,.61,0x101e28)
  }
 }
 // Half-submerged turbine canal widens into a boiler house. Massive flywheels
 // can continue turning on stored momentum after the spray gate is closed.
 const wheels=[]
 for(const side of L)batch(scene,b=>{
  b.box(side*15.5,1.2,56,9,5,216,0x74808b,9)
  b.box(side*11,4,56,.55,.79,215,gold,11)
  b.box(side*22,10,2,12,25,162,0x587581,8)
  for(let i=0;i<17;i++){
   const z=151-11*i
   b.box(10.8*side,5.1,z,.28,2.1,.31,iron)
   b.box(10.8*side,6.1,z,.22,.17,11,gold)
   b.box(9.45*side,1.2,z,.67,3,.5,iron)
   b.box(9.45*side,2.35,z,.82,.29,.66,white,-2)
   if(i%2===1)b.add('streetlight',14*side,3.76,z,side>0?-pi/2:pi/2)
   if(i<9&&i%2===0)b.add('tank',24*side,2,z)
  }
  for(let i=0;i<7;i++){
   const z=63-i*13
   b.box(12.5*side,9.1,z,1.1,19,1.3,iron,11)
   b.box(9.2*side,17.8,z,6.79,.7,.83,rust,11,0,.54*side)
   b.box(5.94*side,19.5,z,12.2,.8,.83,rust,11)
   b.box(5.76*side,19.01,z,.26,.14,4.8,0xb8f7ff,-2)
   b.box(8.4*side,20.35,z,11.37,.86,13.2,iron,8)
   b.box(14.65*side,11.32,z,2,3.2,12.2,0x528890,8)
   b.box(14.65*side,12.59,z,2.2,.46,12.2,0xaeffff,-2)
   b.add('generator',13*side,3.9,z+4)
   if(i===0||i===2||i===5){
    b.box(side*9.6,4.9,z,5.12,1.38,1.38,steel,11)
    const wheel=put(scene,new T.Group(),side*8.17,4.78,z)
    wheel.rotation.y=-side*pi/2
    wheels.push(wheel)
    piece(wheel,new T.TorusGeometry(4.09,.41,6,32),rust)
    disc(wheel,.91,1.82,steel,0,0,0)
    batch(wheel,b=>{
     for(let n=0;n<10;n++){
      const a=2*pi*n/10
      b.box(2*cos(a),2*sin(a),0,4,.39,.53,rust,11,0,a)
      b.box(4.19*cos(a),4.19*sin(a),0,.61,.21,1.85,gold,11,0,a)
     }
    })
   }
  }
 })
 batch(scene,b=>{
  for(let i=0;i<6;i++){
   const z=156-i*19
   b.box(0,8.8,z,36,1.1,2.34,steel,8)
   for(const s of L){
    b.box(9*s,4.7,z,.77,9,1.2,iron)
    b.box(4*s,8.1,z,2.2,.16,.32,0xe8ffff,-2)
   }
   if(i===4)label(b,'PUMP  03',0,8.8,z+1.19,4.98)
  }
  // Motor-driven spill gate with a local manual override.
  b.box(-4.45,2.93,4,1.8,7.84,2.68,steel,11)
  b.box(-4.45,6.93,4,2.2,.18,3,gold)
  b.box(-4.45,4.74,5.4,3.78,3.95,.5,dark,11)
  b.box(-4.45,6.92,5.41,3.9,.61,.49,gold)
  label(b,'SPRAY   ·   03',-4.45,6.95,5.67,3.03)
  receiver(b,-2.52,4.74,5.92,2.4)
  b.box(-4.45,2.27,5.45,2.42,.81,.62,0xbbc6c8,11)
  b.box(-4.45,3.98,-3,1.09,1.13,14,steel,11)
  b.box(-4.45,4.29,-9,2.2,1.55,1.33,steel,11)
  b.box(-4.45,4.21,-9.7,1.76,1,.21,dark)
  for(let i=0;i<6;i++)b.box(-5.55+i*.42,2.33,5.78,.21,.76,.076,dark)
  for(let i=0;i<6;i++)for(const s of L){
   const z=-65-29*i
   b.add('tank',s*27,0,z,0,2.43)
   b.add('generator',s*16,0,z,0,1.71)
   b.box(s*42,8,z,23,20,22,0x69818a,8)
   b.add('crane',s*55,0,z+5)
  }
  for(const [x,z,h,r] of stacks)for(const s of L)b.box(x+s*r,h+.25,z-380,.26,.5,.26,0xff5c1a,-2)
  for(const s of L){
   for(let i=0;i<8;i++){
    const z=-242-20*i,h=8+rand(i,s)*18
    b.add('tank',s*(19+rand(s,i)*4),-.6,z,0,.74+rand(s*34,i)*.6)
    b.box(s*46,h*.5,z,18,h,22,0x8f9492,8)
    b.box(s*46,h+.21,z,19,.45,23,dark)
    for(let j=0;j<5;j++)b.box(s*36.93,h-3,z+j*3-6,.22,1.3,2.65,j%3?0xffc76b:dark,-2)
    b.add('container',s*(8+rand(i,s)),rand(i,77)*.72-1,-367+i*13,rand(28,i)*.27)
   }
   b.add('crane',s*23,0,s===1?-349:-304,-s*1.17,1.25)
  }
  for(const [z,h] of [[-302,9],[-346,17]]){
   b.box(0,h,z,52,.56,4.66,dark)
   b.box(0,h+.86,z,53,1.3,3.9,rust)
   b.box(0,h+2.85,z+2.3,45,.32,.3,gold)
   for(const s of L)b.box(s*9,h/2,z,.56,h,3,iron)
  }
  for(const z of [-38,-68]){
   b.box(0,12,z,52,4,4,0x526871,8)
   b.box(0,10.1,z,52,.61,4.51,rust)
   for(const s of L)b.box(9*s,5,z,1.2,10,2.8,iron)
   label(b,z===-38?'TANK YARD':'OSTRA   /   06',0,12.2,z+2.04,11)
  }
 })
 const wheel=put(scene,new T.Group(),-4.45,4.74,6.33)
 disc(wheel,1.53,.14,iron,0,0,-.42)
 disc(wheel,.45,.65,red,0,0,-.19)
 disc(wheel,.21,.22,white,0,0,.18)
 piece(wheel,new T.TorusGeometry(1.34,.154,10,44),0xf63520)
 piece(wheel,new T.TorusGeometry(.49,.058,7,24),steel,0,0,.107)
 disc(wheel,.27,.035,iron,0,0,.302)
 disc(wheel,.119,.09,steel,0,0,.348)
 const hex=new T.CylinderGeometry(1,1,1,6)
 batch(wheel,b=>{
  for(let i=0;i<5;i++){
   const a=2*pi*i/5
   b.box(.69*cos(a),.69*sin(a),0,1.39,.17,.15,red,-1,0,a)
   b.box(.89*cos(a),.89*sin(a),.084,.826,.056,.024,rust,-1,0,a)
   b.form(hex,.381*cos(a),.381*sin(a),.157,.051,.053,.051,steel,pi/2)
   b.form(hex,1.351*cos(a+.5),1.351*sin(a+.5),-.3,.073,.09,.073,steel,pi/2)
  }
  b.box(0,1.34,.23,.42,.13,.35,white)
 })
 const lamp=disc(scene,.125,.13,0xffcb36,-3,6.17,5.71,true)
 const spill=put(scene,new T.Group(),-4.45,4.23,-9.72)
 const streams=[]
 for(let j=0;j<5;j++){
  const part=batch(spill,b=>{
   for(let i=0;i<67;i++){
    const u=rand(53+j,i),x=rand(j,i+21)-.5
    b.box(1.3*x+u*(3+2.1*x),.87*cos(5*i)-4.54*u*u,-.24-8*u,.04+.14*u,.08+.14*u,.5+.37*u,i%4?0x8de1ea:white,-2)
    b.box(2.66+x*6,-4.22+.23*cos(i*2),-7+4*(u-.5),.33,.25,.73,0xb1edf7,-2)
   }
  })
  streams.push(part)
 }
 const spray=put(scene,new T.PointLight(0x78ddff,79,16),-3.7,6,10)
 const rain=[]
 for(let i=0;i<4;i++)rain.push(batch(scene,b=>{
  for(let j=0;j<170;j++){
   b.box(30*rand(11*i,j)-15,27*rand(33+i,j),30*rand(7+i,j)-23,.011,.26,.012,0xb0d6dd,-2,0,.29)
  }
 }))
 return {target:wheel,rescue,animate(t,k,hit,pos){
  flood.material.uniforms.tick.value=t*k
  for(const [i,o] of wheels.entries())o.rotation.z=(i<3?1:-1)*(.68*t+i)
  const shut=phase(hit,0,1.72)
  wheel.rotation.z=-pi*2.23*shut
  lamp.material.color.set(shut>.93?0x72ffb7:0xffcc37)
  spray.intensity=40+33*(1-shut)
  const collapse=phase(hit,1.75,3.35)
  spill.visible=collapse<1
  streams.forEach((o,i)=>{
   const u=(i/5+t*3.3)%1
   o.position.set(.53*u,-.72*u-collapse*4.8,-1.29*u)
  })
  rain.forEach((o,i)=>{
   o.visible=k>0&&(pos.z>70||pos.z<-34)
   o.position.set(pos.x,pos.y-((i*5+t*21)%16),pos.z)
  })
  return wheel.position
 }}
}
function varda(scene){
 const stone=0xdba770,linen=0xfee2ad,roof=0x486171,teal=0x378279
 const birds=gulls(scene,12,-156,70,33)
 // Bankside boulevard. Carved arcades and shuttered roofs frame the climb.
 const tram=put(scene,prop('tram'),2,0,168,1,0)
 const cars=L.map(s=>put(scene,prop(s===1?'taxi':'car'),s*4.35,0,0,1,s===1?0:pi))
 batch(scene,b=>{
  b.box(0,-.5,156,585,.99,216,stone,9)
  b.box(0,.01,169,14,.036,195,0x675e5c,9)
  for(const s of L){
   b.box(s*7,.13,169,.31,.28,195,linen)
   for(const d of [-.74,.74])b.box(2*s+d,.045,169,.09,.033,195,iron)
   for(let j=0;j<12;j++){
    const z=225-12*j
    b.add('streetlight',7.31*s,.08,z,-s*pi/2,.76)
    b.add('commuter',8.7*s,.08,z+3,.73*s)
    b.add('tree',7.74*s,.08,z-3,0,1.3)
   }
   for(let j=0;j<13;j++)for(let k=0;k<6;k++){
    const H=11+rand(j,k)*18
    b.box(s*(52+25*k),H/2,j*24-64,20,H,19,[0xdec89f,0xbe9989,0xffdb99][j%3])
    b.box(s*(52+25*k),H,j*24-64,20,2.75,19,roof)
   }
  }
  // The tram turns back at the bank. Crosswalk and stone curbs separate
  // passengers from the street and the two rows of trees.
  for(let j=0;j<9;j++)b.box((j-4)*1.44,.059,91,.64,.04,2.9,linen)
  for(const x of [-6,6]){
   b.add('bench',x,.2,86,pi)
   b.add('commuter',x*.9,.1,87.36,x*.17)
   b.add('worker',x-.83,.1,87.97,x*.1)
   b.add('bollard',x,.1,89)
  }
  for(let i=0;i<5;i++){
   for(let j=0;j<4;j++)b.add('tree',(j-1.5)*18,0,48-i*24,i*.73,2.3)
  }
 })
 for(let i=0;i<10;i++)batch(scene,b=>{
  for(const s of L){
   const x=s*20,z=215-i*19,h=14+4*(i%3)
   const color=[0xe0bb91,0xe8d7c3,0xc18c72][(i+(s>0?1:0))%3]
   b.box(x,h/2,z,18,h,18.9,color,9)
   for(let j=0;j<h;j+=4){
    b.box(x,j+.25,z,18.6,.37,19.21,linen)
    for(let k=-2;k<=2;k++){
     b.box(s*10.92,j+1.82,z+k*3.47,.24,2.68,1.85,roof)
     b.box(s*10.75,j+1.82,z+k*3.47,.16,2.68,.09,linen)
     b.box(s*10.75,j+2.38,z+k*3.47,.16,.1,1.86,linen)
     b.box(s*10.59,j+3.27,z+k*3.47,.76,.22,2.41,linen)
    }
   }
   b.box(x,h,z,19,.8,19.5,linen)
   b.box(x,h+1.68,z,17,3.2,18,roof)
   b.box(s*16,h+4,z+4,1.4,3.5,1.4,rust)
   b.box(s*10.07,3.6,z,2.09,.18,14,i%2?teal:rust,11,0,.36*s)
  }
 })
 batch(scene,b=>{
  b.box(0,18,72,16,36,14,stone,9)
  for(const s of L){
   b.box(s*14,9.5,73,11,19,11,stone,9)
   b.box(s*14,19.3,73,11.73,.66,11.7,linen)
   b.box(s*6,16,79,.91,31,.64,linen)
   for(let i=0;i<4;i++)b.box(s*(i*1.78+1.19),7,79.31,.78,14,.92,linen)
   b.box(0,14.46,79.5,16.19,.85,1.84,linen)
   for(let i=0;i<5;i++)b.box(s*(i*1.72+9.8),8,78.44,1.14,12,.4,roof)
   b.add('tree',s*8.55,.1,83,0,1.49)
  }
  for(const h of [1,3.6,15,18,30,36])b.box(0,h,72,16.9,.59,15.81,linen)
  b.box(0,5.86,79.36,1.7,8.95,.27,roof)
  for(const x of [-.79,0,.79])b.box(x,4.37,79.62,.11,5.9,.13,gold)
  for(const y of [5.69,7.24])b.box(0,y,79.62,1.69,.07,.13,gold)
  for(let i=0;i<7;i++)b.box(0,.12+.2*i,82-.43*i,15-i*.34,.24,1.9,linen)
  b.box(0,24,79.18,11.34,11.32,.43,roof)
  label(b,'VARDA   BANK',0,16.53,79.1,11.2)
  b.box(0,33.4,79.15,8.3,.44,.4,linen)
  for(let i=-3;i<=3;i++)b.box(1.2*i,32,79.05,.63,1.98,.36,roof)
 })
 // Ribbed verdigris dome, overhanging drip courses and cut stone
 // voussoirs. Relief follows the clock and casts a stepped silhouette.
 batch(scene,b=>{
  const mould=new T.CylinderGeometry(1,1,1,12)
  for(const s of L){
   for(let i=0;i<4;i++){
    const x=s*(i*1.78+1.19)
    for(const h of [1.47,1.75,13.28,13.8])b.form(mould,x,h,79.51,.67,.28,.68,linen)
    for(let j=-1;j<=1;j++)b.box(x+.212*j,7.4,79.791,.058,10.96,.024,0xbe9c74)
   }
   for(let j=0;j<12;j++)b.box(s*7.31,18.94+j*1.445,79.127,1.294,1.339,.53,j%3?0xdabb94:0xe6c79e)
  }
  for(let j=0;j<28;j++){
   const a=j*pi/14
   b.box(5.447*cos(a),24+5.447*sin(a),79.66,.417,1.15,.39,j%2?linen:0xd7b992,-1,0,a)
  }
  for(let j=-11;j<=11;j++)b.box(j*.71,35.38,79.66,.272,.687,.75,linen)
 })
 const dome=piece(scene,new T.SphereGeometry(7,36,18),teal,0,36,72)
 batch(scene,b=>{
  for(let j=0;j<8;j++){
   const rib=new T.TorusGeometry(7,.078,5,22,pi)
   b.form(rib,0,36,72,1,1.25,1,0x548777,0,j*pi/8)
   rib.dispose()
  }
  for(const y of [.3,.66,5.59]){
   const ring=new T.TorusGeometry(Math.sqrt(49-y*y),.086,5,40)
   b.form(ring,0,36+y*1.25,72,1,1,1,0x153739,pi/2);ring.dispose()
  }
 })
 dome.scale.y=1.25
 disc(scene,.73,2.27,gold,0,44,72).rotation.x=0
 const clock=put(scene,new T.Group(),0,24,79.63)
 disc(clock,5.16,.42,iron,0,0,0)
 disc(clock,4.98,.22,gold,0,0,.17)
 const face=disc(clock,4.62,.13,white,0,0,.29,true)
 batch(clock,b=>{
  for(let i=0;i<60;i++){
   const a=i*pi/30
   b.box(sin(a)*4.19,cos(a)*4.19,.4,i%5?.063:.19,i%5?.29:.78,.15,iron,-2,0,-a)
  }
 })
 // Leaf-edged chapter ring, recessed winding bosses and twin
 // counterweights. These follow the hands rather than the view.
 for(const [r,t,z,tint] of [[4.87,.065,.31,0xb17a35],[4.55,.033,.373,0x5b4331],[3.63,.028,.371,0x705434],[1.04,.05,.391,0x926735]]){
  piece(clock,new T.TorusGeometry(r,t,6,64),tint,0,0,z)
 }
 const pivots=new T.CylinderGeometry(1,1,1,8)
 batch(clock,b=>{
  for(let i=0;i<12;i++){
   const x=sin(i*pi/6),y=cos(i*pi/6)
   b.form(pivots,x*4.745,y*4.745,.347,.091,.079,.091,iron,pi/2)
   b.box(x*3.33,y*3.33,.388,.193,.193,.046,0x855838,-1,0,pi/4-i*pi/6)
  }
 })
 const clockHands=[2.41,3.61].map(l=>batch(clock,b=>b.box(0,.5*l,.53,.23,l,.12,dark,-2)))
 const hand=batch(clock,b=>b.box(0,1.23,.67,.063,4.54,.07,red,-2))
 for(const [i,a] of clockHands.entries()){
  const l=i?3.6:2.4
  batch(a,b=>{
   b.box(0,.45*l,.597,.062,.83*l,.018,0x855d23)
   b.box(0,l-.17,.6,.27,.27,.03,iron,-1,0,pi/4)
   b.box(0,-.38,.504,.15,.85,.08,dark)
  })
 }
 disc(clock,.37,.28,rust,0,0,.71)
 disc(clock,.197,.075,gold,0,0,.89)
 const tramway=crossing(scene)
 return {target:clock,tramway,animate(t,k,hit,p,run){
  tramway.slide(t,run,k)
  tram.position.z=168+t*7
  cars.forEach((o,i)=>o.position.z=i?87+t*11:95+Math.max(0,9.8-t)*10)
  // Approach at 12:09:30. The clock strikes as the dive begins.
  const seconds=570+t
  hand.rotation.z=(30-t)*pi/30
  clockHands[0].rotation.z=-seconds*pi/21600
  clockHands[1].rotation.z=-seconds*pi/1800
  face.material.color.set(hit>0&&hit<.84?0xffc665:white)
  birds(t,k)
  return clock.position
 }}
}
const routes={
 2:[
 [0,0,4,252,0,4.65,237,55],[1.12,.5,4.7,246,1,5.7,225,66,-.04],
 [2.6,3,3.2,222,-6,4,186,74,-.19],[4,-2,7.5,189,-11,5,155,62,.13],
 [5.3,-5,13,168,1,4,154,43,.11],[6.5,1,17,148,11,4,140,59,-.19],
 [7.9,6,13.1,126,-2,2.8,92,61,.18],[9,1,8.2,108,-2,2.5,77,55,.08],
 [10,-4,5.9,72,-2,2.64,63,47,-.03],[12,-7,4.9,46,-2,2.64,39,43,-.15],
 [14,-1,3.6,22,-2,2.64,15,41,.16],[16,1,4.6,-1,-2,2.64,-9,49,.03],
 [18,-2,3.2,-26,-2,2.64,-33,47,-.11],[20,-5,4.1,-51,-2,2.64,-57,59,.09],
 [22,.78,6.2,-74,-4,2.64,-85,60,-.12],[24,2,5.8,-90,-4,3.5,-98,54,-.06],
 [25.7,1.83,4.5,-103,-2,2.7,-107.58,44,.12],[27.6,.3,3.07,-104.4,-.21,2.56,-107.72,37,.07],
 [29,1.85,3.22,-105.9,.2,2.57,-112,55,-.04],[30,2.45,3.12,-109,0,2.33,-116,61,.02]],
 6:[
 [0,-4,6,170,0,4,149,59],[2,1,2.5,134,0,2,114,74,-.12],
 [3.25,5,.96,104,2,3,83,76,.19],[5.33,-4,3.61,58,0,5.6,34,78,-.17],
 [7.03,.7,10,38,-4.4,5,6,65,.17],[9,-.3,7.8,17,-4.45,4.74,6.33,51,-.04],
 [10,-2,5.52,13,-4.45,4.74,6.33,43,.025],[13,-5.4,4.48,11.3,-4.45,4.74,6.33,54,-.083],
 [15,-5.8,4.26,10.6,-4.45,4.74,6.33,54,.023],[17,-4.3,5.31,11.6,-4.45,4.74,6.33,57,.042],
 [18.2,-1.4,5.82,8.7,1,5,-4,71,-.18],[19.6,2,4.1,-5,.53,3,-24,68,.06],
 [21,-1,2.13,-26,0,3,-53,74,.21],[22.5,3,5,-52,0,4,-81,67,-.19],
 [24,-6,7,-88,-6,17,-123,77,.15],[25.5,-1,22,-117,24,45,-169,68,-.15],
 [27,9,49,-152,36,46,-182,69,-.14],[28.8,21,55,-195,15,42,-237,64,.14],
 [30,13,46,-227,.26,30.19,-264,64,.14]],
 9:[
 [0,-3,2.53,215,1,3.11,190,60],[1.8,-.1,4.8,191,2,3,163,72,-.11],
 [3.4,3,7.65,151,0,2.43,112,77,.16],[5.5,-1,3.4,114,-.1,14,79,63,-.13],
 [7.47,2,11,102,0,23.1,79.63,55,.14],[9,-1,20,98,0,24,79.63,48,.07],
 [10,-4,22,96,0,24,79.63,42,.04],[13,-2,27,94,0,24,79.63,49,-.05],
 [16,5,26.1,92.8,0,24,79.63,55,-.08],[17,5,25.51,92,0,24,79.63,56,-.04],
 [18.1,4,30,91,0,28,79,72,.06],[19,2,44,89,0,44,72,67,.02],
 [20,1,52,71,0,58,0,67,-.12],[21.7,-3,40,37,0,58,0,72,.18],
 [23.4,-1,46,19,0,64,0,65,.15],[25,-5,69,13,0,84,0,66,-.13],
 [27,4,88,11,0,95,0,69,-.08],[28.55,1,102,15,0,95,0,62,.12],
 [29.5,-3,102,9,0,98,0,61,.02],[30,-2.6,100,5.1,0,96,0,66,-.08]]
}
export function clearApproach(world){
 const r=world.approach39
 if(!r)return
 release(r.bank||r.scene)
 if(world.cut===r)world.cut=null
 world.approach39=null
}
export function approach(world,s,t,id){
 const m=s.m
 if(world.approach39?.m!==m){
  clearApproach(world)
  if(m===9){
   const {scene,c,sky:heavens}=vardaStage(world)
   const bank=new T.Group()
   scene.add(bank)
   world.approach39={scene,c,m,heavens,bank,...varda(bank)}
  }else{
  const scene=new T.Scene(),c=new T.PerspectiveCamera(65,1,.055,550)
  const heavens=sky(scene,m)
  world.approach39={scene,c,m,heavens,...({2:runway,6:pump})[m](scene,world.r.software)}
  }
 }
 const r=world.cut=world.approach39,{scene,c,target,heavens}=r
 const run=m===9?linkPhase(t,clockTime(s)):0
 const [p,look,fov,roll]=m===9?bankRun(sample,routes[m],t,s):sample(routes[m],t)
 const k=world.opt.reduce?0:1
 const hit=s.at?.[20]==null?-1:t-s.at[20],acquired=phase(hit,0,1.2)
 const focus=r.animate(t,k,hit,p,run)
 if(m===6)r.rescue.fly(t,k,phase(t-(s.airCall49??40),0,1.3))
 if(m===2){
  const a=phase(t,8.2,9.84)*phase(t,22.3,20.4)
  p.lerp(focus,.39*acquired*a)
  // After the transfer bridge, a missed van is reacquired over the
  // loading bay from the right, instead of following its tail lights.
  const search=phase(t,19.26,21.7)*phase(t,26,22.2)*(1-acquired)
  p.x+=4.64*search;p.y+=9.6*search
  look.lerp(focus,a)
 }
 if(m===6){
  // Opening the bypass leaves time to glance past the control to the
  // curtain of spray before the long acceleration through the turbine hall.
  const glance=phase(hit,.35,2.6)*phase(t,19,16.5)
  p.x+=5.1*glance;p.y+=1.44*glance
  look.lerp(focus,phase(t,14,15)*phase(t,18.2,17))
  look.lerp(new V(-1.78,3.55,-12.8),glance)
  p.y+=9*(1-acquired)*phase(t,17.4,19.8)*phase(t,22,20)
 }
 c.position.copy(p)
 c.aspect=world.c.aspect
 const zoom=k*.09*phase(hit,0,.17)*phase(hit,.62,.18)
 // Ease into a different shoulder of the shot each run. Turn the actual
 // lens so the projection and the depth-tested touch ray always agree.
 const frame=k*phase(t,7.8,10)*phase(t,19,17)*(1-acquired)
 const side=rand(s.seed??0,39+m)<.5?-1:1
 const drift=sin((t-10)*.83+2*pi*rand(s.seed??0,79+m))
 const offset=side*frame*((m===2?.18:m===6?.14:.13)+.028*drift)
 const tan=Math.tan(pi*fov/360),narrow=Math.tan(pi*fov/374)
 // Leave room for the entire rim of the clock and valve even on a phone.
 const spread=Math.max(tan,narrow/c.aspect)
 const margin=m===2?0:Math.max(0,.53-spread,.75/c.aspect-spread)
 const yard=m===6?phase(t,28,30):0
 const lens=(1-zoom)*((spread+margin*frame)*(1-yard)+tan*(1+clamp(1-c.aspect)*.53)*yard)
 c.fov=360/pi*Math.atan(lens)
 c.lookAt(look);c.rotateZ(k*roll)
 c.rotateY(Math.atan(2*offset*lens*Math.min(c.aspect,2)))
 if(run>0){
  const peak=phase(run,.04,.23),dive=phase(run,.865,1)
  const ref=Math.max(tan,Math.tan(65*pi/360)/c.aspect)
  const after=Math.max(tan,Math.tan((47+run*15)*pi/360)/c.aspect)
  c.fov+=(360/pi*Math.atan(after+(ref-after)*dive)-c.fov)*peak
  c.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.52,-.23,-.08*k,'YXZ')),dive)
 }
 c.updateProjectionMatrix();c.updateMatrixWorld()
 scene.updateMatrixWorld()
 heavens.position.copy(p);if(m!==9)heavens.material.uniforms.tick.value=t*k
 heavens.visible=!world.r.software
 world.r.render(scene,c)
 if(id!==20||hit>=0)return []
 return project([{object:target,focus:focus.clone(),side:1,safe:true}],c,globalThis.innerWidth||390,globalThis.innerHeight||844)
}
