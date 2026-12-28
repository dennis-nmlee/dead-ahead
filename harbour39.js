import {finalProbe} from './stream45.js?v=48'
import {compact} from './quality45.js?v=48'
import {reflectionUniforms,reflectable,lookingGlass,ripple45} from './water45.js?v=48'
import {buildFerry,buildSignal,halos,illuminate,shoreline} from './maritime44.js?v=49'
import {actor,perform,ensemble} from './actors43.js?v=49'
// Senda. The departure signal, lines, hull and wake share a clock. Positive
// X is the outbound channel. The quay starts at Z=8, the deck is at Y=2.
import * as T from './three.js'
import {Block,prop,release} from './graphics.js?v=49'
import {ease,clamp,rand} from './routes.js?v=36'
const V=T.Vector3,pi=Math.PI,{cos,sin,abs}=Math
const sides=[-1,1], steel=0x536879, oil=0x142836, brass=0xffbb45, ice=0xe8ebdb, rust=0xeb5b38
const cobalt=0x17536b,ink=0x112430,trim=0x95aaa9, cream=0xffedbd
const gate=(a,b,t)=>ease((t-a)/(b-a))
// Time of the harbourmaster's release. The public hearing keeps the ferry tied up.
const casts=[Infinity,3,10,3,5,9]
const palettes=[
 [0x172939,0x7c99a5,0xffba7e,0x172e40], // storm
 [0x2a4966,0xe28e69,0xffda84,0x193743], // public hearing
 [0x254d78,0xf7aa73,0xffdb9b,0x214d60],
 [0x284370,0xa698b0,0xffad77,0x283c59],
 [0x121f43,0xba6670,0xff994f,0x172d48],
 [0x18273c,0x65748b,0xd4a892,0x1c3447],
 [0x175b8e,0xf2b888,0xffedb6,0x195369]
]
function put(parent,node,x=0,y=0,z=0,ry=0,s=1){
 parent.add(node);node.position.set(x,y,z);node.rotation.y=ry;node.scale.setScalar(s);return node
}
function mesh(h,parent,g,m,...p){
 const o=put(parent,new T.Mesh(g,m),...p)
 o.userData.local=true;h.materials.add(m)
 return o
}
function colour(hex){return [hex>>16,(hex>>8)&255,hex&255]}
const add=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f)
// A cylindrical sky painting made in memory. Rolling a perspective camera
// beneath it preserves compass direction, the height of the sun and parallax.
function sky(h){
 const [zenith,haze,warm]=h.palette.map(colour)
 const N=1280,H=384,pixels=new Uint8ClampedArray(N*H*4)
 const R=128,field=Float32Array.from({length:R*R},(_,i)=>rand(i,714))
 const value=(x,y)=>field[(x&127)+((y&127)<<7)]
 function noise(x,y){
  const i=x|0,j=y|0,a=x-i,b=y-j
  return (value(i,j)*(1-a)+value(i+1,j)*a)*(1-b)+(value(i,j+1)*(1-a)+value(i+1,j+1)*a)*b
 }
 const storm=h.id<0||h.id===4,contrast=storm?.48:.27
 for(let y=0;y<H;y++){
  const pitch=(1.21-y/H*1.4),v=abs(pitch)
  const base=add(haze,zenith,1-Math.exp(-v*3.4))
  for(let x=0;x<N;x++){
   const angle=(x/N-.5)*5.4,d=Math.hypot(angle-h.sun,pitch-h.alt)
   const k=(y*N+x)*4,xx=x*.013,yy=y*.057
   const n=noise(xx,yy)*.52+noise(xx*2.3,yy*3.6)*.22+noise(xx*4.7,yy*6.3)*.18+noise(xx*12,yy*10)*.08
   const veil=gate(storm?.27:.39,.7,n)*contrast*gate(.02,.18,v)
   const light=(storm?.56:1)*Math.exp(-d*2.9)
   const corona=(storm?.38:1)*Math.exp(-d*12)
   const disk=storm?0:1-gate(.027,.032,d)
   for(let c=0;c<3;c++){
    const sky=base[c]+(warm[c]-base[c])*light
    pixels[k+c]=sky*(1-veil)+(255-c*61)*corona*.72+disk*225+rand(x,y)*3
   }
   pixels[k+3]=255
  }
 }
 const canvas=document.createElement('canvas')
 canvas.width=N;canvas.height=H
 canvas.getContext('2d').putImageData(new ImageData(pixels,N,H),0,0)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const g=new T.PlaneGeometry(1,1,60,18),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const a=p.getX(i)*5.4,el=(p.getY(i)+.5)*1.4-.19
  p.setXYZ(i,245*sin(a)*cos(el),245*sin(el),-245*cos(a)*cos(el))
 }
 return mesh(h,h.scene,g,new T.MeshBasicMaterial({map,fog:false,side:T.DoubleSide,depthWrite:false}))
}
// The software rasteriser samples the same plane using its depth-tested
// water routine. In WebGL two wave trains distort the reflection band.
function ocean(h,world){
 const values=h.palette.map(v=>new T.Color(v).convertLinearToSRGB())
 const mat=new T.ShaderMaterial({
  uniforms:{...reflectionUniforms(),water:{value:new T.Color(h.palette[3])},deep:{value:values[3]},sky:{value:values[1]},fire:{value:values[2]},sun:{value:h.sun},boat:{value:new T.Vector2()},clock:{value:0},power:{value:0}},
  vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
  fragmentShader:`
  ${ripple45}
  varying vec3 v;
  uniform vec2 boat;
  uniform vec3 deep,sky,fire;
  uniform float sun,clock,power;
  float hash(vec2 p){vec3 r=fract(p.xyx*vec3(.1031,.103,.0973));r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);}
  float noise(vec2 q){
   vec2 a=floor(q),f=fract(q); f=f*f*(3.-2.*f);
   return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),f.x),f.y);
  }
  void main(){
   vec2 p=v.xz, h=p-boat;
   vec3 eye=normalize(cameraPosition-v);
   float t=clock;
   float swell=sin(.44*p.x+1.32*p.y+1.5*t);
   float n=noise(vec2(p.x*.8+t*.35,p.y*4.+swell+t*.67));
   float m=noise(vec2(p.x*1.77-t*.63,p.y*9.-1.7*t+4.*n));
   float j=.6*n+.4*m-.5;
   float d=abs(eye.x+sin(sun)*eye.z+j*.43);
   float glow=exp(-d*8.4)*(1.-eye.y*.87);
   vec3 c=mix(deep,sky,.54*pow(max(.0,1.-eye.y),4.)+.28*j+.045*swell);
   c=mix(c,fire,.47*glow);
   c+=.11*j+.07*m;
   c+=vec3(1.,.85,.56)*smoothstep(.15,.39,j+.085*glow)*glow*1.68;
   // A broken virtual silhouette below the ferry rather than a second render pass.
   float mirror=(1.-smoothstep(19.,24.,abs(h.x-5.*eye.x+3.*j)))*(1.-smoothstep(5.,16.,abs(h.y)+j*13.));
   c=mix(c,vec3(.04,.15,.18)+vec3(.4,.46,.44)*smoothstep(7.,10.,h.y+j*5.),mirror*.72);
   float fresnel=pow(1.-clamp(eye.y,0.,1.),2.);
   vec3 physical=waveColour(c*c,v,vec2(j*.029+.003*swell,.126*j+.009*(m-.5)),.31+fresnel*.46);
   c=sqrt(max(physical,vec3(.0)));
   float edge=abs(h.y)-max(0.,min(5.3,(22.6-h.x)*.66))-max(0.,-h.x-13.)*.19;
   float wake=(1.-smoothstep(.05,2.2,abs(edge+.41*swell+2.*j)))*smoothstep(-60.,-18.,h.x)*(1.-smoothstep(21.,25.,h.x));
   float froth=1.-smoothstep(0.,1.,length((h+vec2(23.,0.))/vec2(10.,5.)));
   // The shadow, cabin lights and portholes stretch toward the eye
   // along uneven ripples. No offscreen colour or depth pass is needed.
   float side=smoothstep(4.8,6.3,h.y)*(1.-smoothstep(16.,23.,abs(h.x-eye.x*6.)));
   float smear=noise(p*vec2(1.4,8.1)+vec2(t,-t*1.34));
   float cabin=abs(fract((h.x-.9-eye.x*6.+j*1.2)/5.)-.5);
   c+=vec3(1.,.58,.23)*side*(1.-smoothstep(.01,.16,cabin))*smoothstep(.44,.89,smear)*.49;
   float roll=noise(vec2(h.x*.44+t,h.y*1.8+swell-t));
   float churn=noise(p*vec2(2.5,6.4)+vec2(t*2.1,t*.66)+roll*2.);
   float frothTrail=(1.-smoothstep(3.,10.,abs(h.y+1.9*j)))*smoothstep(-58.,-17.,h.x)*(1.-smoothstep(-22.,-18.,h.x));
   float crest=clamp((wake*.84+froth*.93+frothTrail*.62)*power,0.,1.);
   float foam=crest*(.24+.68*churn+.31*roll)+smoothstep(.41,.89,crest*churn)*.41;
   float contact=1.-smoothstep(.04,.7,abs(edge+.115*swell+.3*j));
   contact*=smoothstep(-24.,-21.,h.x)*(1.-smoothstep(22.,23.,h.x));
   c*=1.-.27*contact;
   foam+=contact*smoothstep(.17,.63,churn)*(.19+.45*power);
   c=mix(c,vec3(.72,.91,.92),min(foam,.97));
   c+=vec3(.21,.25,.27)*smoothstep(.32,.64,churn*roll*crest);
   c=mix(c,sky,.29*smoothstep(35.,145.,length(cameraPosition-v)));
   gl_FragColor=vec4(c,1.);
  }`})
 const sea=mesh(h,h.scene,new T.PlaneGeometry(510,395),mat,15,0,-84);sea.rotation.x=-pi/2
 h.sea=mat.uniforms
 reflectable(h.boat.children[0])
 h.mirror=lookingGlass(world,h.scene,h.c,sea,h.sea)
}
function shade(h,x,z,w,l,parent=h.scene,angle=0){
 const g=new T.CircleGeometry(1,18)
 g.rotateX(-pi/2)
 const o=mesh(h,parent,g,new T.MeshBasicMaterial({color:0x142333,transparent:true,depthWrite:false,opacity:.64}),x,parent===h.scene?2.044:.044,z,angle)
 o.scale.set(w,1,l)
}
function shore(h){
 const b=new Block(),{id}=h
 const sole=new T.CircleGeometry(1,10)
 const append=b.add.bind(b)
 b.add=(name,x,y,z,ry=0,sc=1)=>{
  append(name,x,y,z,ry,sc)
  if(y===2){
   const radius=['worker','commuter','courier','guard','umbrella'].includes(name)?.32:.47
   shade(h,x-.25,z+.49,radius,.88,h.scene,-.39)
   // The long cast shadow fades behind the heels. Plant each sole
   // separately in the existing opaque quay batch, including oblique views.
   if(radius===.32)for(const side of sides){
    const dx=.122*side,dz=.075+.046*side
    b.form(sole,x+dx*cos(ry)+dz*sin(ry),2.006,z+dz*cos(ry)-dx*sin(ry),.103,.196,1,0x263744,-pi/2,0,ry)
   }
  }
 }
 // Old city, breakwater, harbour entrance, two cargo berths and viaduct.
 b.box(-58,.3,-109,300,2,38,steel)
 b.box(145,.5,-117,93,2.4,38,steel)
 if(!h.soft&&!h.coarse)shoreline(h,rand)
 else for(let i=0;i<53;i++){
  const x=i*7-176,height=5+rand(i,10)**2*32,z=-105-rand(i,11)*26
  if(x>58&&x<94)continue
  b.box(x,height*.38,z+5,6.32,height*.75,3.8,0x364a60)
  b.box(x,height*.5+1,z,6.72,height,8,rand(i,12)>.5?0x567082:0x696b72)
  if(height>21)b.box(x,height+2,z,4.5,2.3,4.9,steel)
  for(let j=4;j<height;j+=h.soft||h.coarse?7.2:3.6)b.box(x,j,j<height*.75?z+6.98:z+4.08,5,.8,.14,rand(i,j*5)>.62?0xfac579:0x303f50,-2)
 }
 for(let j=0;j<2;j++){
  b.box(-97,-.15,-46-j*28,79,2.7,23,steel)
  b.add('crane',-68-j*15,1,-48-j*23,.5,1.2)
  for(let i=0;i<11;i++)b.box(-125+i*6,2,-44-j*25,5.8,2+3*rand(j,i),4,[cobalt,rust,steel][i%3])
 }
 b.box(-71,.35,-75,205,2.8,6,steel)
 b.add('lighthouse',28,1.7,-75,.4,.88)
 b.add('controlTower',-28,1.27,-99,0,.76)
 b.box(21,8,-81,220,.9,3,steel)
 for(let i=-7;i<11;i++)b.box(i*12,3.9,-81,1.45,8,2.52,trim)
 for(let i=0;i<2;i++){
  const x=-11+i*46
  b.box(x,15,-81,1.65,30,1.65,trim)
  b.box(x,30,-81,.54,.45,.54,0xff625c,-2)
  for(let f of sides)for(let j=0;j<6;j++){
   const q=2+j*1.4,a=4+j*3.13,d=Math.hypot(q,a)
   b.box(x+a*f*.5,8.5+q*.5,-80.65,d,.161,.165,trim,-1,0,-f*Math.atan2(q,a))
  }
 }
 // Lamps and horizontal rubbers give near-field depth cues during the pullback.
 b.box(0,.75,19.4,135,1.79,22.7,0x5f7884,17)
 b.box(0,1.81,19.4,135,.38,22.74,0x9aacb9,18)
 // The service road connects to the mainland. Fence the turning head.
 b.box(0,.77,75.765,135,2.46,90,0x9aacb9,18)
 b.box(67.21,2.15,19.4,.54,.3,22.74,steel)
 b.box(67.18,2.75,19.4,.146,.082,22.72,trim)
 for(let i=0;i<12;i++)b.box(67.18,2.48,8.44+i*2,.095,.64,.098,steel)
 for(let i=0;i<7;i++){
  b.box(67.43,.89,9.65+i*3.26,.31,1.77,.48,oil)
  b.box(67.51,1.62,9.65+i*3.26,.39,.24,.54,brass)
 }
 for(let x=-59;x<65;x+=8){
  b.box(x,2.14,28.4,7.37,.29,.34,trim)
  b.box(x,2.62,28.4,7.41,.07,.077,steel)
  for(const f of sides)b.box(x+f*3.61,2.46,28.4,.1,.42,.14,steel)
 }
 b.box(0,2.016,9.94,135,.035,.17,brass)
 b.box(0,2.016,15.1,135,.035,.1,ice)
 for(let x=-62;x<=64;x+=4){
  b.box(x,1.77,7.97,2,.41,.09,brass)
  b.box(x,1.77,7.97,1.45,.41,.1,oil)
  b.box(x,.78,7.83,.54,1.69,.46,ink)
  b.box(x,2.02,20.4,2.3,.032,.08,0xced9d3)
  if(x%12===2&&x!==14)b.add('bollard',x,2,9.36)
 }
 for(const x of [-52,-34,36,48]){
  b.add('streetlight',x,2,12.1,.2)
  b.add('crate',x+2.1,2,13.28,.4)
 }
 b.add('mooring',-21,2,8.77);b.add('mooring',17,2,8.77)
 b.add('worker',-19.1,2,9.65,-2.5);b.add('worker',18.7,2,9.48,2.67)
 // Three steel treads bring the signaller to the switch pedestal.
 // One live close-up replaces the original static guard instance.
 for(let i=0;i<3;i++){
  const y=2.18+.18*i,z=10.05+.14*i,d=1.97-.28*i
  b.box(-9.07,y-.09,z,1.62,.18,d,steel)
  b.box(-9.07,y-.018,z-d*.5,1.63,.035,.036,brass)
 }
 h.officer=put(h.scene,actor('guard',!h.soft&&!h.coarse),-9.05,2.54,10.57,.22)
 b.form(sole,-9.05,2.546,10.62,.32,.26,1,0x172630,-pi/2)
 sole.dispose()
 if(id===0){
  b.add('courier',-6,2,10.17,3.35)
  b.add('commuter',-4.96,2,10.49,-2.39)
 }else if(id===1){
  for(let i=0;i<4;i++)b.add(i%2?'commuter':'worker',5.5+2*i,2,12+i%2,.48)
  b.add('luggage',7,2,12,.8)
 }else if(id===2){
  b.add('guard',13,2,11.5,.57)
  b.add('commuter',13.6,2,12.5,3.69)
  b.add('suitcase',12.8,2,12.7,.27)
 }else if(id===3){
  b.add('courier',-1.95,2,10.3,pi)
  b.add('worker',-.91,2,10.63,-2.16)
 }else if(id===4){
  b.add('umbrella',-6.65,2,11.45,-2.96)
 }else if(id===5){
  b.add('courier',-3.4,2,10.3,pi)
  b.add('worker',-2.47,2,10.54,3.87)
  b.add('commuter',-1.4,2,10.3,3.45)
 }
 h.tram=put(h.scene,prop('tram'),0,8.47,-81,pi/2)
 if([1,4,5].includes(id))h.auto=put(h.scene,prop(id===1?'bus':'car'),0,2,16.9,pi/2)
 if(h.auto)shade(h,0,0,id===1?1.62:1.21,id===1?6.7:2.56,h.auto)
 h.tug=put(h.scene,prop(h.soft?'boat':'tug'),0,0,-23,pi/2,h.soft?1.34:.78)
 h.buoys=[-21,15,51,82].map(x=>put(h.scene,prop('buoy'),x,0,-17.45,0,.79))
 put(h.scene,b.finish())
}
function activity(h){
 const lamp=new T.MeshBasicMaterial({color:0xfff4bc})
 h.flash=mesh(h,h.scene,new T.SphereGeometry(1,10,6),lamp,28,19.6,-73.66)
 const line=new T.MeshLambertMaterial({color:0xce9b61})
 h.ropes=sides.map(()=>mesh(h,h.scene,new T.CylinderGeometry(.058,.058,1,7),line))
 // Separate wings bound to a central body. The birds bank across the sun.
 h.gulls=Array.from({length:h.id===5?14:7},()=>{
  const g=put(h.scene,new T.Group()),body=new Block()
  body.box(0,0,0,.42,.094,.12,ice)
  body.box(.21,.043,0,.15,.1,.11,ice)
  put(g,body.finish())
  const wings=sides.map(k=>{
   const wing=new Block()
   wing.box(-.02,0,k*.32,.18,.042,.65,ice)
   wing.box(-.135,0,k*.69,.101,.039,.22,ink,-1,-.31*k)
   return put(g,wing.finish())
  })
  return {g,wings}
 })
 // Glints and bow spray are actual camera-independent fragments.
 const g=new T.CircleGeometry(.5,7)
 g.rotateX(-pi/2)
 for(const [n,key,c] of [[h.soft||h.coarse?58:155,'foam',0xd7edef],[h.soft||h.coarse?40:146,'glints',0xffd18c]]){
  const mat=new T.MeshBasicMaterial({color:c,side:T.DoubleSide})
  const cells=h[key]=put(h.scene,new T.InstancedMesh(g.clone(),mat,n))
  h.materials.add(mat);cells.frustumCulled=false;cells.userData.local=true
 }
 g.dispose()
 if(h.id<0||h.id===4){
  const p=[]
  for(let j=0;j<610;j++){
   const x=(rand(j,1)-.5)*42,y=rand(j,2)*17,z=rand(j,3)*38-20
   p.push(x,y,z,x-.089,y+.33,z)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  const mat=new T.LineBasicMaterial({color:0xdffbff,transparent:true,opacity:.3})
  h.rain=put(h.scene,new T.LineSegments(g,mat))
  h.materials.add(mat);h.rain.userData.local=true
 }
}
function createHarbour(world,id){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.115,420)
 const h=world.harbour39={scene,c:camera,id,materials:new Set(),palette:palettes[id+1],soft:!!world.r.software,sun:[.12,-.31,.14,.83,-.56,1.35,-.94][id+1],alt:id===5?.205:id===3?.09:.143,lamps:[]}
 h.coarse=!!world.r.isWebGLRenderer&&compact()
 scene.background=new T.Color(h.palette[1])
 scene.fog=new T.FogExp2(h.palette[1],id===-1?.0068:.0054)
 scene.add(new T.HemisphereLight(id<0?0xd5deee:0xfff5e2,0x577890,id<0?1.13:1.46))
 const key=new T.DirectionalLight(id<0?0xfdf4ee:0xffd6aa,id<0?1.37:2.24)
 key.position.set(21,22,-9);scene.add(key)
  // Near objects lead the CPU z-buffer; reserve sky fill for uncovered pixels.
 buildFerry(h);buildSignal(h)
 // The watch stands on the outer walkways. Parent to the hull so each
 // foot shares its rise, drift and roll, including after clearance.
 h.watch=[]
 const crew=h.soft?[[-2.1,3.32,4.72]]:[[-2.1,3.32,4.72],[-.95,3.32,4.76],[4.24,6.06,3.89],[-6.4,3.32,4.76]]
 for(const [i,[x,y,z]] of crew.entries()){
  const hand=put(h.boat,actor(i===1?'guard':'worker',false),x,y,z,-.26+i*.25)
  h.watch.push(hand)
 }

 if(!h.soft)halos(h)
 shore(h);activity(h);ocean(h,world)
 if(typeof document!=='undefined')h.sky=sky(h)
 return h
}
export function clearHarbour(world){
 const h=world.harbour39
 if(!h)return
 release(h.scene)
 for(const m of h.materials){m.map?.dispose();m.dispose()}
 h.scene.clear()
 world.harbour39=null
}
// Each row is time, eye position, point of attention, vertical lens.
// The eye follows the ship only after the order and lines have cleared.
const moves=[
 [[0,-12,3.65,15,-8,5.15,9,45],[3,-10,4.21,14,-8,5.35,9,42],[7,-3,6.7,14,3,4.9,0,49],[12,13,6.52,12.5,15,4,0,47],[18,30,5.2,12,14,5,0,39],[22,25,9,19,6,6,0,41],[26,7,8.5,22,0,5,0,44],[30,-9,6.3,19,-6,5.32,5,44]],
 [[0,-9,5.27,15,-8,5.4,9,40],[4,-11,5,17,-7,5,7,45],[9,-12,6,24,-3,6,1,41],[15,4,12,31,1,5.3,0,45],[20,15,12,37,0,4,0,41],[24,18,12,42,-.6,5,0,39]],
 [[0,20,4.8,24,10,3.74,16,50],[5,16,8,25,8,3.9,8,50],[12,17,12,30,10,5,0,46],[18,4,16,33,4,5.5,0,43],[24,-9,18,46,0,4,0,38]],
 [[0,20,4.85,14,16,2.97,8,48],[4,17,5.34,14,14,4,5,47],[9,6,7.7,17,6,5.6,0,44],[14,-11,9,21,0,6,0,49],[20,-19,13,24,0,5,0,43],[24,-25,11,36,0,6,0,41]],
 [[0,2,4.27,17,-1,3.4,10,47],[4,8,5.65,16,6,5,0,52],[10,30,8.88,13,12,5,0,40],[17,37,8.62,18,6,5,0,36],[24,37,9,28,2,6,0,35]],
 [[0,-10,3.65,16,-6.5,3.6,11.43,44],[4,-6,4.3,18,-7.7,5,8,44],[11,-7,5.1,22,3,4,0,44],[18,-28,6.8,17,3,5,0,36],[24,-49,8,13,-6,5,0,31]],
 [[0,-13,3.45,21,-6,3.1,16,47],[5,-9,5.18,22,-3,3.65,10,47],[9,1,8,24,4,6,0,44],[15,23,15,29,6,5,0,44],[20,33,13,35,2,6,0,37],[24,39,7.8,37,2,6.6,0,34]]
]
function view(h,t,aspect,reduce){
 const row=moves[h.id+1],end=row.at(-1)[0],u=Math.min(t,end)
 let j=0
 while(j<row.length-2&&row[j+1][0]<u)j++
 const a=row[j],b=row[j+1],dt=b[0]-a[0],f=(u-a[0])/dt
 const tangent=(j,k)=>j<=0||j>=row.length-1?0:(row[j+1][k]-row[j-1][k])/(row[j+1][0]-row[j-1][0])
 function v(k){
  const curve=a[k]+(b[k]-a[k])*ease(f)+dt*f*(1-f)*((1-f)*tangent(j,k)-f*tangent(j+1,k))
  return reduce?.48*curve+.52*row.at(-1)[k]:curve
 }
 const c=h.c
 c.aspect=aspect
 c.fov=v(7)*(aspect<1?Math.min(1.83,1/Math.pow(aspect,.74)):1)
 c.position.set(v(1)+h.boat.position.x,v(2),v(3)+h.boat.position.z*.48)
 const anchor=new V(v(4)+h.boat.position.x,v(5),v(6)+h.boat.position.z)
 if(aspect<.83){
  const dolly=gate(9,24,t)*clamp((.83-aspect)*2.58)*(h.id===-1?0:.24)
  c.position.lerp(anchor,-dolly)
 }
 // Match the approach to the very same lamp in the verdict. Track
 // the order for a beat before pulling out along each ending's own arc.
 const until=(casts[h.id]===Infinity?1.5:casts[h.id]||0)
 const hold=h.id<0?gate(20.1,24.9,t):1-gate(until+.7,until+7.7,t)
 // Keep the officer and all three lenses above the portrait caption,
 // or together on the left of the landscape verdict panel.
 const portrait=aspect<1
 c.position.lerp(new V(-8.8,portrait?4.25:3.38,portrait?14.15:14.9),hold)
 anchor.lerp(new V(portrait?-8.62:-6.38,portrait?4.13:4.52,9.05),hold)
 c.fov=c.fov*(1-hold)+hold*(portrait?64:51)
 c.lookAt(anchor)
 c.updateProjectionMatrix();c.updateMatrixWorld()
 if(h.sky)h.sky.position.copy(c.position)
 if(h.rain){
  h.rain.visible=!reduce
  h.rain.position.copy(c.position);h.rain.position.y-=7+t*9%2
 }
}
const up=new V(0,1,0),mooring=new V(),toward=new V(),m=new T.Matrix4()
function handleLines(h,t,releaseAt,reduce){
 const {boat,id}=h
 const delta=t-releaseAt
 h.watch.forEach((person,i)=>{
  const f=reduce?0:t+i*2.52
  const gaze=.32*sin(f*.76)
  const react=id===-1?gate(22,26,t):gate(.2,1.6,t)
  perform(person,f,{look:gaze-.24*react,nod:.041*sin(f*2.09),weight:.4*sin(f*.72),lean:.09,twist:gaze*.43,
   reach:{1:[.21,1.08,.39,.81],'-1':[-.23,1.09+.18*react,.34,.78]}})
 })
 // The officer looks up at the lamp, raises a stop hand on a hold,
 // or sweeps the opposite arm down-channel only after clearance.
 const stop=id===0||id===2&&delta<0
 const bar=stop?gate(.06,.82,t)*(1-gate(3,5,t)):0
 const go=gate(0,.88,delta)*(1-gate(2.1,4,delta))
 const point=reduce?go*.7:go
 const signal=reduce?bar*.7:bar
 perform(h.officer,reduce?0:t,{
  look:.45+.32*point-.57*signal,nod:-.28+.29*(signal+point),
  twist:.22*point-.12*signal,brace:.3,signal,
  reach:{'-1':[-.39,1.74,.25,signal],1:[.71,1.43,.17,point]},
  hands:{'-1':[0,0,.07,signal],1:[.04,0,-1.4,point]}
 })
 h.lamps.forEach((o,i)=>{
  const k=id===-1?1:id===0?0:delta<0&&id===2?0:delta<0?1:2
  const light=i===k
  const pulse=light&&i===1&&!reduce&&t<24&&sin(t*4)<-.3
  o.material.color.set(light?[0xff3931,pulse?0xad6416:0xffc041,0x28fdb4][i]:0x27373d)
 })
 const ran=clamp(delta-2,0,24)
 const gain=gate(0,23,ran)
 boat.position.set(52*gain,(reduce?.03:.12)*sin(t*1.46),-4.75*gate(0,13,ran)-4*gain)
 boat.rotation.z=reduce?0:.003*sin(t*1.15)
 boat.rotation.x=reduce?0:.009*cos(t*1.24)
 const power=id===-1?.07+.09*gate(14,29,t):id===0?.14*(1-gate(0,5,t)):.12+.88*gate(1.8,9,delta)
 h.sea.power.value=power
 h.sea.boat.value.set(boat.position.x,boat.position.z)
 h.sea.clock.value=t
 const flag=h.flag.geometry.attributes.position
 for(let i=0;i<flag.count;i++){
  const k=.8-flag.getX(i)
  flag.setZ(i,k*.086*sin((reduce?2:8)*t-k*4.7))
 }
 flag.needsUpdate=true
 h.radar.rotation.y=t*(reduce?.55:1.83)
 h.ropes.forEach((line,i)=>{
  const gather=gate(.28+i*.38,1.45+i*.35,delta)
  line.visible=gather<1
  if(!line.visible)return
  mooring.set(i?17:-21,2.38,8.77)
  toward.set(i?11:-15,3.31,5.26).applyQuaternion(boat.quaternion).add(boat.position)
  mooring.lerp(toward,gather)
  line.position.copy(mooring).lerp(toward,.5)
  line.scale.y=mooring.distanceTo(toward)
  line.quaternion.setFromUnitVectors(up,toward.sub(mooring).normalize())
 })
}
function life(h,t,reduce){
 const {id,boat}=h,bx=boat.position.x,bz=boat.position.z
 const light=gate(0,6,t)
 h.pole.rotation.y=-.12+.12*light
 if(h.auto){
  if(id===5)h.auto.position.x=-9.6+6.4*gate(-2,4.2,t)
  else if(id===1)h.auto.position.x=8.6+42*gate(2,18,t)
  else h.auto.position.x=-40+42*gate(2,17,t)
 }
 h.tug.position.set(-39+t*2.23,.14*sin(t*2),-25+2*sin(t*.2))
 h.tug.rotation.z=reduce?0:.015*cos(t)
 h.tram.position.x=92-(t*5.2+id*3)%175
 h.flash.scale.setScalar(.32+1.06*(reduce?.33:Math.pow(.5+.5*sin(t*1.7),17)))
 h.buoys.forEach((o,j)=>{o.position.y=.173*sin(t*1.9+j*.8);o.rotation.z=.103*cos(t*1.9+j*.8)})
 for(const [j,bird] of h.gulls.entries()){
  const s=rand(j,5)
  bird.g.position.set(t*4.9-58+s*9.6+j*1.97,13+s*7+sin(t*.92+j)*.68,-7-j*.88+sin(t*.26+s)*2)
  for(const [k,o] of bird.wings.entries())o.rotation.x=sides[k]*(.1+.42*Math.sin(t*6+j)*(reduce?.33:1))
 }
 for(let i=0;i<h.glints.count;i++){
  const x=rand(i,15),z=rand(i,26),p=.18+.82*abs(sin(t*1.7+i*.85))
  const depth=4-83*z
  const width=(x-.5)*(19+14*z)
  m.makeScale((.12+.67*x)*p,1,.012+p*.09).setPosition(width+h.c.position.x+sin(h.sun)*(h.c.position.z-depth)+.39*sin(t+i),.03,depth)
  h.glints.setMatrixAt(i,m)
 }
 h.glints.instanceMatrix.needsUpdate=true
 const power=h.sea.power.value
 h.foam.visible=power>.03
 for(let j=0;j<h.foam.count;j++){
  const wake=j%3===0,phase=(t*.39+rand(j,6))%1,f=rand(j,3),k=j%2?1:-1
  const x=wake?-19-phase*12:21.8-f*42-phase*2
  const z=wake?(f-.5)*(7+3*phase):k*(Math.min(5.45,(23-x)*.69)+phase*1.6)
  const scale=power*sin(pi*phase)
  m.makeScale(scale*(.28+.42*f),1,scale*.16).setPosition(x+bx,.055+scale*.11,z+bz)
  h.foam.setMatrixAt(j,m)
 }
 h.foam.instanceMatrix.needsUpdate=true
}
export function harbour(world,endingId,seconds,reduce=false){
 finalProbe(endingId)
 if(world.harbour39?.id!==endingId)clearHarbour(world)
 const h=world.harbour39||createHarbour(world,endingId)
 const t=Math.max(0,seconds)
 handleLines(h,t,casts[endingId]??Infinity,reduce)
 view(h,t,world.c.aspect||1,reduce)
 life(h,t,reduce)
 illuminate(h)
 h.c.updateMatrixWorld()
 h.mirror(t)
 ensemble(h.scene,h.c,t,'quay')
 world.r.render(h.scene,h.c)
 return h
}
