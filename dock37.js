import {postalCase} from './continuity46.js?v=48'
// Ostra, from the cargo apron to the outer buoy. All distances in metres.
// The flight, the chase and the rescue share one lens and one world clock.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=48'
import {actor,perform} from './actors43.js?v=48'
import {clamp,ease,rand} from './routes.js?v=36'
const V=T.Vector3,pi=Math.PI,up=new V(0,1,0)
const rust=0xc95026,steel=0x435362,coal=0x182938,cream=0xfff1c2,yellow=0xffc02d,seafoam=0x66f6ec
const sides=[-1,1],colors=[0xc34a32,0x2b7084,0x356996,0xb97024,0x417c72,0xac3421,0xbbc4b6]
const frame=(a,b,t)=>ease((t-a)/(b-a))
function put(g,o,x=0,y=0,z=0,k=1,ry=0){
 g.add(o);o.position.set(x,y,z);o.scale.setScalar(k);o.rotation.y=ry
 return o
}
function plaque(b,...args){if(typeof document!=='undefined')b.plane(...args)}
// Hermite tangents are in metres per second, including at the fork.
function rail(rows,t){
 let i=0
 while(i+2<rows.length&&rows[i+1][0]<t)i++
 const a=rows[i],b=rows[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h)
 const slope=(j,k)=>{
  const p=rows[j-1]||rows[j],q=rows[j+1]||rows[j]
  return (q[k]-p[k])/(q[0]-p[0])
 }
 const v=k=>a[k]+(b[k]-a[k])*ease(u)+u*(1-u)*h*((1-u)*slope(i,k)-u*slope(i+1,k))
 return new V(v(1),v(2),v(3))
}
const approach=[
 [0,2.45,3,428],[.77,2.2,3.8,422],[1.38,3.3,10,408.8],[2.1,6.6,24,380],
 [2.56,3,26,361.6],[3.22,-7,14.6,335.2],[3.91,-2,2.94,307.6],
 [4.57,9,9.6,281.2],[5.05,6,16.7,262],[5.78,-8,4.2,232.8],
 [6.2,-7.1,2.35,216],[6.72,2,8,195.2],[7.12,4,12,179.2],
 [7.8,1,11.2,152],[8.36,0,8.8,129.6],[8.96,0,5.4,105.6],
 [9.4,.6,3.2,88],[9.86,1.2,3.45,69.6],[10.5,.3,3.35,60]
]
function flight(t,side){
 const p=rail(approach,t),f=frame(7.29,8.36,t)*(1-frame(8.4,9.94,t))
 p.x+=side*14.85*f
 p.y+=f*side*(side>0?14:5.1)
 return p
}
function crossbeam(b,x,y,z,w,title){
 for(const s of sides){
  b.box(x+s*w,y*.5,z,.42,y,.81,steel,11)
  b.box(x+s*(w-.25),y-.81,z,.17,1.66,1.1,seafoam,-2)
 }
 b.box(x,y+.55,z,w*2+.71,1.21,1.32,rust,8)
 b.box(x,y,z,w*2+.78,.21,1.61,coal)
 b.box(x,y-.03,z+.82,w*1.8,.083,.037,cream,-2)
 for(let j=-w;j<w;j+=1.12)b.box(x+j,y+1.51,z,.054,.75,.054,steel)
 b.box(x,y+1.86,z,w*2+.18,.083,.072,yellow)
 if(title)plaque(b,title,x,y+.63,z+.69,Math.min(4.5,w*1.52))
}
function port(scene,seed){
 const b=new Block()
 b.box(0,.45,414,159,1.12,77,0x909494,9)
 b.add('airplane',-8.5,1,405,.39,1.34)
 b.add('controlTower',-42,.94,390,0,.96)
 for(let j=0;j<8;j++){
  b.box(-2.1,1.02,422-j*6,.18,.017,3,cream)
  b.box(2.1,1.02,422-j*6,.18,.017,3,cream)
  b.add('cone',7.9,1,422-j*4)
 }
 for(let j=0;j<3;j++){
  b.add('tank',27+j*14,1,390)
  b.add('pallet',9+j*1.6,1.02,416)
  b.add('crate',9+j*1.6,1.18,416)
 }
 b.add('forklift',11,1,411,-pi*.5)
 b.add('worker',-2.43,1.01,417,.4)
 crossbeam(b,0,4.2,409,4.2,'SOUTH PIER')
 scene.add(b.finish())
 const tug=new T.Group()
 put(tug,prop('apronTractor'),0,0,0,1,pi)
 put(tug,postalCase(),0,.95,1.23,2.24)
 scene.add(tug)
 const yard=new Block()
 // Two banks of individual container bays follow the corkscrew. Place the
 // inside faces on each secant, with a narrow apron just above the tide.
 for(let j=0;j<17;j++){
  const p=flight(3+j*.25,0),q=flight(3.25+j*.25,0)
  const x=(p.x+q.x)/2,z=(p.z+q.z)/2,a=Math.atan2(p.x-q.x,10),len=p.distanceTo(new V(q.x,p.y,q.z))
  for(const s of sides){
   const H=4+Math.floor(4*rand(seed,j+27*s)),face=x+s*3.17
   const wall=(y,w,h,d,c,mat,offset=0)=>yard.box(face+s*(w*.5+offset)/Math.cos(a),y,z,w,h,d,c,mat,a)
   wall(.46,5,1.15,len+.25,steel,9)
   wall(1,.18,.15,len,yellow,-2,-.13)
   for(let k=0;k<H;k++){
    const y=2.35+2.63*k
    wall(y,2.48,2.55,len-.07,colors[Math.floor(rand(seed+k*33,j*7+s)*7)],8)
    wall(y-1.25,2.51,.112,len,coal,11,-.019)
    wall(y+.73,.055,.21,len*.47,cream,11,-.06)
    yard.box(face+s*.16,y,z,.37,2.58,.13,steel)
   }
   if(j%3===1){
    yard.box(face+s*.34,1.39+H*2.63,z,.16,.87,.16,coal)
    yard.box(face+s*.34,1.88+H*2.63,z,.23,.22,.22,yellow,-2)
   }
  }
 }
 for(const [i,t] of [3.41,3.99,4.55,5.63,6.18,6.79].entries()){
  const p=flight(t,0)
  crossbeam(yard,p.x,p.y+2.15,p.z,2.82,i%2?'':'OSTRA   /   0'+(i+1))
  if(i===2||i===5){
   yard.box(p.x,p.y-2.88,p.z,6,1.1,2,rust,8)
   yard.box(p.x,p.y-2.32,p.z,6,.13,2.05,yellow,-2)
  }
 }
 for(const s of sides){
  yard.box(s*42,.45,265,46,1.1,173,0x81776f,9)
  for(let j=0;j<12;j++){
   for(let k=0;k<3;k++)yard.box(s*(25+5*k),3.77,188+j*14,4.9,5.27,12.52,colors[(j+k)%7],8)
   if(j%3===1)yard.add('crane',s*38,1,188+j*14,-s*pi/2,1.29)
  }
 }
 scene.add(yard.finish())
 const gate=new Block(),z=129.6
 crossbeam(gate,0,11.54,z,6,'SOUTH PIER')
 gate.box(15,.57,z,15,1.34,31,steel,9)
 for(let i=0;i<7;i++)for(let j=0;j<5;j++){
  gate.box(9+3*j,2.49+i*2.61,z,2.91,2.54,12.61,colors[(i+3*j)%7],8)
  gate.box(9+3*j,1.29+i*2.61,z,2.98,.11,12.85,coal,11)
  for(const s of sides)gate.box(9+3*j+s*.87,2.49+i*2.61,z+6.38,.092,2.5,.092,0xbcc9ce)
 }
 for(const s of sides){
  gate.box(s*38,.51,z,31,1.23,63,0x868380,9)
  for(let j=0;j<4;j++)gate.add('tank',s*45,1,z+j*14-23)
 }
 gate.box(-15,.46,z,14,1.05,27,steel,11)
 for(const s of sides)gate.box(-15+s*4.6,1.07,z,.41,.13,26,coal)
 scene.add(gate.finish())
 const cranes=[]
 for(const [x,y,z,a,k] of [[-15,1,129.6,0,1.08],[34,1.13,108,-pi/2,1.4],[-34,1.13,146,pi/2,1.59],[-31,1,71,pi/2,1.22],[31,1,43,-pi/2,1.3]]){
  const o=put(scene,prop('crane'),x,y,z,k,a)
  put(o,prop('container'),0,4.47,13.44)
  cranes.push({o,z})
 }
 const basin=new Block()
 for(const d of sides){
  basin.box(d*35,.42,59,23,1.19,79,0x827c74,9)
  for(let j=0;j<10;j++){
   basin.add('bollard',d*24,1,22+7*j)
   if(j%2)basin.add('container',d*41,1,22+7*j,pi/2)
   if(j%3===1)basin.add('buoy',d*14,0,7*j)
   basin.box(d*(63+j),7,19+j*10,19,14+rand(78,j)*13,10,0x979ea8,j%4)
  }
 }
 basin.add('lighthouse',-14,-.12,-37,.17,.82)
 for(let i=0;i<24;i++)basin.add('tetrapod',-11-i*1.45,-.45,-34-5*rand(3,i),i,1.31)
 basin.add('yacht',18,-.05,-26,-.23,1.3)
 basin.add('tug',-15,0,41,-.29)
 basin.add('ferry',16,0,77,.2)
 for(let i=0;i<33;i++){
  const h=8+rand(87,i)*32
  basin.box(i*8-136,h*.5,-136+rand(21,i)*23,8.8,h,8,0xbbb4a4,i%4)
 }
 scene.add(basin.finish())
 return {cranes,tug,ferry:put(scene,prop('ferry'),0,0,-51,1.13,-1.48)}
}
// The tide keeps moving as the drone brakes. Foam follows each moving hull.
const spray=new Uint8Array(256*256)
for(let i=0;i<spray.length;i++)spray[i]=rand(133,i)*255
const ripple=new T.DataTexture(spray,256,256,T.RedFormat)
ripple.minFilter=ripple.magFilter=T.LinearFilter
ripple.wrapS=ripple.wrapT=T.RepeatWrapping
ripple.needsUpdate=true
const tide=new T.ShaderMaterial({
 fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time:{value:0},grain:{value:ripple},water:{value:new T.Color(0x086070)},mail:{value:new V()},raft:{value:new V()},backup:{value:new V()}},
 vertexShader:`
 varying vec3 world;
 #include <fog_pars_vertex>
 uniform float time;
 void main(){
  world=(modelMatrix*vec4(position,1.)).xyz;
  world.y+=.073*sin(world.x*1.2+world.z*.94-time*2.)+.05*sin(world.z*1.95-time*3.1);
  vec4 mvPosition=viewMatrix*vec4(world,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,
 fragmentShader:`
 #include <fog_pars_fragment>
 varying vec3 world;
 uniform vec3 water,mail,raft,backup;
 uniform sampler2D grain;
 float wind(vec2 p){return texture2D(grain,p/256.).r-.5;}
 uniform float time;
 vec3 foam(vec3 base,vec3 hull,vec2 size,float crest,float speed){
  vec2 q=world.xz-hull.xz;
  float a=cos(hull.y),b=sin(hull.y);
  q=vec2(a*q.x-b*q.y,b*q.x+a*q.y)/size;
  float r=length(q)+crest*.033;
  float lip=1.-smoothstep(.01,.217,abs(r-.94));
  float wake=abs(abs(q.x)-.93-.51*q.y+.15*crest);
  float v=1.-smoothstep(.025,.39,wake);
  float wash=1.-smoothstep(.15,1.16,abs(q.x)*.68-crest*.18);
  float trail=(v+.68*wash)*smoothstep(-.75,.43,q.y)*(1.-smoothstep(.7,5.9,q.y));
  float froth=clamp((lip*(.24+.46*speed)+trail*speed)*(.68+.29*crest),.0,.96);
  return mix(base*(.32+.68*smoothstep(.74,1.39,r)),vec3(.85,1.,.97),froth);
 }
 void main(){
  vec3 eye=normalize(cameraPosition-world);
  float x=world.x,z=world.z,t=time;
  float near=1.-smoothstep(35.,110.,distance(cameraPosition,world));
  float swell=sin(1.2*x+.94*z-2.*t)+.7*sin(1.95*z-3.1*t)+.48*sin(4.*x+1.6*z+2.5*t);
  vec2 q=world.xz*vec2(1.73,4.3)+vec2(.49*swell,.35*swell);
  float eddy=wind(q*.67+vec2(t,-t*1.6));
  float froth=wind(q*2.4+vec2(-t*2.3,t*3.1));
  float fleck=wind(q*6.1+vec2(.61*t,t*4.9));
  float chop=eddy*1.62+froth*1.48+fleck*.95+.29*sin(5.*x+11.*z+4.*swell-t);
  swell+=1.3*froth;
  vec3 n=normalize(vec3(.108*swell,1.,.29*chop*near+.065*sin(z*3.+t)));
  float glint=pow(max(0.,dot(normalize(vec3(-.24,.32,-.91)),reflect(-eye,n))),89.);
  float rim=pow(1.-max(0.,dot(eye,n)),3.);
  vec3 c=mix(water*(1.+.22*swell),fogColor,.54*rim);
  c+=vec3(.09,.19,.24)*max(0.,chop-.39)*near+vec3(1.,.91,.72)*glint;
  c=foam(c,mail,vec2(1.45,4.48),chop,1.-.94*smoothstep(15.7,17.8,t));
  c=foam(c,raft,vec2(1.12,1.62),chop,.53-.44*smoothstep(15.7,17.8,t));
  c=foam(c,backup,vec2(1.29,3.79),chop,.55);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`
})
const sky=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec3 dir;
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  float u=dot(i,vec2(1.,119.));
  vec4 h=fract(sin(u+vec4(0.,1.,119.,120.))*43758.55);
  return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
 }
 void main(){
  vec3 d=normalize(dir);
  vec3 c=mix(vec3(.66,.88,.95),vec3(.059,.33,.61),smoothstep(.0,.67,d.y));
  vec2 p=d.xz/max(.035,d.y)*vec2(1.4,2.);
  float clouds=noise(p)*.61+noise(p*2.4)*.24+noise(p*5.7)*.15;
  c=mix(c,vec3(.98,.96,.89),smoothstep(.46,.72,clouds)*smoothstep(.03,.22,d.y)*.86);
  float sun=max(0.,dot(d,normalize(vec3(-.24,.32,-.91))));
  c+=vec3(.84,.69,.41)*(.52*pow(sun,33.)+.91*pow(sun,1900.));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
})
function ocean(scene,cpu){
 const sea=put(scene,new T.Mesh(new T.PlaneGeometry(530,794,cpu?1:114,cpu?1:198),tide),0,.029,160)
 sea.userData.local=true;sea.rotation.x=-pi/2;sea.raycast=()=>{}
 if(cpu)return
 const dome=put(scene,new T.Mesh(new T.SphereGeometry(285,32,16),sky))
 dome.userData.local=true;dome.raycast=()=>{};dome.renderOrder=4
 return dome
}
// Break up the crest with the same wind noise as the tide. The baked
// colours also describe the whole wave on the software renderer.
const wakeSurface=new T.ShaderMaterial({
 vertexColors:true,side:T.DoubleSide,uniforms:{grain:tide.uniforms.grain,time:tide.uniforms.time},
 vertexShader:`
  varying vec3 tint,p;
  void main(){
   tint=color;
   p=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
 fragmentShader:`
  uniform sampler2D grain;
  uniform float time;
  varying vec3 tint,p;
  void main(){
   vec2 uv=vec2(p.x*.9,p.z-.78*p.x-p.y*.6)*4.+vec2(.6,-4.)*time;
   float eddy=texture2D(grain,uv/256.).r;
   float speck=texture2D(grain,(uv*3.8+eddy*2.)/256.).r;
   float froth=smoothstep(1.18,1.7,eddy+.56*speck+.49*p.y);
   vec3 c=mix(tint*(.57+.48*eddy+.38*speck),vec3(.9,1.,1.),froth);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
})
// A travelling crest crosses the launch diagonally, starboard bow first.
// One indexed strip includes the foaming lip, deep face and following swell.
// Both renderers use the same geometry, independent of the ocean shader.
function ferryWake(scene){
 const g=new T.BufferGeometry(),vertices=[],colors=[],indices=[]
 const rows=[
  [-10,-.15,0x085666],[-7,.16,0x14768a],[-5.7,.53,0x46a6b9],[-5.2,.62,0xacede9],
  [-4.5,.22,0x237990],[-3.3,.13,0x075065],[-2.4,.59,0x127f8f],[-1.4,1.31,0x31afbc],
  [-.55,1.79,0x81dedf],[0,1.95,0xf5ffff],[.45,1.89,0xecffff],[.39,1.52,0x91dfed],
  [.52,1.24,0x1e9ab4],[.98,.69,0x08768e],[1.62,.31,0x064d66],[2.7,-.16,0x086070]
 ]
 const n=rows.length
 for(let j=0;j<=104;j++){
  const x=(j-42)*.48,rough=(.85+.15*rand(841,j)+.082*Math.sin(x*4))*frame(0,7,j)*(1-frame(97,104,j))
  for(const [d,h,color] of rows){
   const i=vertices.length/3
   const v=rand(972,i)
   vertices.push(x,h*rough*(.93+.13*v),d+.78*x+.3*Math.sin(x*2)+.29*v)
   const froth=h>1.18&&v>.72
   colors.push(...new T.Color(froth?0xe5ffff:color).multiplyScalar(.83+.24*v).toArray())
   if(j&&d!==rows[0][0])indices.push(i-n-1,i-n,i,i-n-1,i,i-1)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 const wake=put(scene,new T.Mesh(g,wakeSurface))
 wake.userData.local=true;wake.raycast=()=>{}
 return wake
}
function birds(scene){
 const g=new T.BufferGeometry(),p=[0,0,.22,.55,.23,.11,0,0,-.125,.52,.23,-.192,1.06,.022,-.31]
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex([0,1,2,2,1,3,1,4,3])
 g.setAttribute('color',new T.Float32BufferAttribute([.63,.74,.87,.72,.86,.95,.48,.53,.62,.33,.39,.44,.014,.035,.059],3))
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const body=new T.SphereGeometry(1,7,5),white=new T.MeshBasicMaterial({color:0xfff8e9})
 const flock=[]
 for(let j=0;j<12;j++){
  const o=new T.Group();scene.add(o)
  for(const s of sides){
   const wing=put(o,new T.Mesh(g,mat))
   wing.scale.x=s;wing.userData.local=true
  }
  const chest=put(o,new T.Mesh(body,white));chest.userData.local=true
  chest.scale.set(.09,.082,.32)
  flock.push(o)
 }
 return flock
}
function updatePort(r,t,k){
 const {cranes,ferry,tug,flock}=r
 tug.position.set(0,1.04,420.9-6.5*Math.min(t,5.4))
 ferry.position.x=107-4.55*t
 for(const {o,z} of cranes)o.position.z=z+k*3*Math.sin(1.12*t+z)
 for(const [j,o] of flock.entries()){
  const a=j%4,group=Math.floor(j/4),phase=j*1.46+t*.64
  const f=group===0?t-6.95:group===1?t-9.4:t-22
  o.position.set(f*(group===2?-3:5.4)+a*3.1-3,2.4+a*1.45+Math.cos(phase)+(group===0?11:0),[161,76,-14][group]-a*3+f*3.84)
  o.rotation.set(.05,group===2?-.97:.57,.22*Math.sin(phase))
  for(const [i,s] of sides.entries())o.children[i].rotation.z=s*k*.39*Math.sin(5*t+j*.96)
 }
}
// Contact points live in the raft frame. A roll of the sea therefore
// moves the deckhand's grasp, the gunwale and Eno's palm together.
function recover({eno,crew},t,clock,level,brace,grip,safe){
 const w=Math.sin(7*clock),aboard=frame(.57,1,safe),heave=frame(0,.59,safe)
 const join=frame(16.72,17.85,t)
 const shared=new V(-.165,.49+.38*heave,1.49-.39*heave-.19*aboard)
 const local=(o,p)=>p.clone().sub(o.position).applyQuaternion(o.quaternion.clone().invert()).toArray()
 const reach={},feet={}
 // Brace on the crown of the tube, haul the leading leg over it, then
 // bring the trailing boot aboard. Settle on one knee instead of standing.
 const hip=-.24+.83*heave-.035*aboard
 const roll=frame(.12,.8,safe)
 for(const d of sides){
  const wave=d>0?1.71+.094*w:1.36+.084*w
  const hand=new V(d*.51,1.05+(wave-1.05)*level,.17+.04*w*level)
  if(t>17){
   const p=d<0?shared:new V(.353,.39,1.406)
   const point=new V(...local(eno,p))
   point.lerp(new V(.25*d,.596,.26),aboard)
   hand.lerp(point,grip)
  }
  reach[d]=[...hand.toArray(),Math.max(level+grip,brace)]
  if(grip){
   const knee=frame(d<0?.2:.4,d<0?.81:.98,safe)
   const boot=new V(.21+d*.134,-1.06+1.22*knee+.71*Math.sin(pi*knee),1.98-1.16*knee-.18*d*knee)
   // Let the trailing boot rise with the pelvis once the leg is straight.
   const ankle=new V(...local(eno,boot)),socket=new V(.105*d,hip-eno.position.y,0)
   ankle.sub(socket).clampLength(0,.846).add(socket)
   feet[d]=new V(.14*d,.09,0).lerp(ankle,grip).toArray()
  }
 }
 perform(eno,clock,{look:-.42*level+.18*w*level-.37*aboard,lean:.43*roll-.23*aboard,
  duck:grip*(eno.position.y+.908-hip),nod:-.13*level+.17*roll,brace:Math.max(brace,grip),
  roll:.04*w*level,twist:.08*w*level,feet,reach})
 // The deckhand leans over the bow, plants one hand and shifts his
 // weight backwards under load. Keep him aboard before and after the fall.
 const pull=join*(1-.69*heave)
 crew.position.set(-.505,.084,.81+.136*pull)
 crew.rotation.y=.42+.69*heave
 if(t>13.5||crew.userData.active)perform(crew,t>13.5?clock:0,{brace:1,duck:.41+.105*pull,lean:.26+.59*pull,
  look:.21*join,nod:.06+.12*pull,feet:{1:[.163,.085,.05],'-1':[-.158,.085,-.32]},
  reach:{1:[...local(crew,shared),join*(1-aboard)],
   '-1':[...local(crew,new V(-.69,.394,1.37)),pull]}})
 crew.userData.active=t>13.5
}
function build(w,seed){
 const scene=new T.Scene(),c=new T.PerspectiveCamera(58,w.c.aspect,.054,320)
 scene.background=new T.Color(0xcfeff9);scene.fog=new T.FogExp2(0xcfeff9,.0094)
 const sun=put(scene,new T.DirectionalLight(0xffe1ae,2.2),-7,9,3)
 scene.add(new T.HemisphereLight(0xebf7ff,0x98b3c1,1.61))
 const dome=ocean(scene,w.r.software),flock=birds(scene)
 const mail=put(scene,new T.Group()),raft=put(scene,new T.Group()),ring=put(scene,new T.Group())
 put(mail,prop('boat'),0,0,0,1,pi)
 const cargo=put(mail,postalCase(),.22,1.33,3.4,2.24)
 const labels=new Block()
 labels.box(.22,1.137,3.4,1.62,.379,.76,0x17324b)
 plaque(labels,'MAIL   /   S 04',.22,1.14,3.79,1.55,0,'#fde07d')
 mail.add(labels.finish())
 put(raft,prop('lifeRaft'),0,-.046,0,.65)
 const eno=put(raft,actor('eno')),flag=put(raft,prop('beacon'),.79,.35,.41)
 const crew=put(raft,actor('worker',false),-.505,.084,.81)
 perform(crew,0,{brace:1,duck:.41,lean:.26})
 const backup=put(scene,new T.Group())
 put(backup,prop('boat'),0,0,0,.85)
 const rescuer=put(backup,actor('worker',false),0,.81,2.38)
 perform(rescuer,0,{brace:1,lean:.1,reach:{1:[.12,1.08,.45]}})
 put(backup,prop('beacon'),0,2.23,.92,1.44)
 put(backup,prop('lifeRing'),0,.8,1.52)
 put(ring,prop('lifeRing'),0,-.422,0,1.1)
 const line=put(scene,new T.Mesh(new T.CylinderGeometry(.017,.017,1,7),new T.MeshBasicMaterial({color:0xffce55})))
 line.userData.local=true;line.raycast=()=>{}
 const drops=new T.InstancedMesh(new T.SphereGeometry(.048,5,4),new T.MeshBasicMaterial({color:0xa7dce1}),27)
 drops.userData.local=true;drops.frustumCulled=false;drops.raycast=()=>{};scene.add(drops)
 const portObjects=port(scene,seed),wake=ferryWake(scene)
 return w.tour={scene,c,dome,flock,mail,raft,cargo,eno,crew,flag,ring,line,backup,drops,wake,...portObjects}
}
function follow(r,w,t,side,cast){
 const {eno,cargo,raft,c}=r,k=w.opt.reduce?0:1
 const start=frame(.6,1.76,t),chase=frame(8.98,10.16,t)
 const wide=frame(14.35,17.65,t),rescue=frame(22.45,24.79,t)
 side*=frame(7,7.39,t)
 const pos=flight(t,side)
 const track=rail([
  [9.44,.6,3.2,86.5],[9.86,1.2,3.45,69.6],[10.32,1.97,3.6,62.36],
  [11.22,3.37,3.1,51.75],[12.28,2.18,2.36,40.95],[13.5,-.21,2.75,29.36],
  [14.49,-2.37,3.36,20.58],[15.39,-3.67,4.21,13.48],[16.6,-3.41,3.44,4.75],
  [17.64,-2.37,3.9,3.36],[19.24,-1.63,4.86,3.35],[21.69,-2.15,3.38,2.95],
  [22.99,-2.63,3.14,2.29],[24.64,-4.42,2.08,.35],[27,-3.33,1.67,-.66],
  [28.1,-3.2,1.84,-.88],[29,-3.81,2.62,-.25],[30.3,-6.5,4.38,1.48],[31.55,-7.84,5.84,4.09]
 ],t)
 const early=flight(t-.19,side),next=flight(t+.26,side),future=flight(t+.46,side)
 const a=next.clone().sub(early).normalize(),b=future.clone().sub(next).normalize()
 const bank=clamp((a.x-b.x)*1.13,-.44,.44)*start*(1-chase)
 const lead=next.clone().sub(pos).normalize()
 pos.lerp(track,frame(9.4,9.86,t))
 pos.y+=k*.057*Math.cos(2.28*t)*chase
 const intro=new V(-.5,2.95,421.9-t*6.5)
 intro.lerp(new V(0,5.16,408),frame(.52,1.12,t))
 intro.lerp(new V(3,14,370),frame(.97,1.83,t)).sub(pos).normalize()
 const target=cargo.localToWorld(new V(-.042,.198,0))
 const man=eno.localToWorld(new V(0,1.28,0))
 const both=target.clone().lerp(man,.506)
 const aboard=frame(15.02,16.39,t)
 const focus=target.clone().lerp(man,aboard*.74).lerp(both,frame(16.87,17.94,t))
 const watch=frame(13.9,14.89,t)*(1-frame(15.67,16.53,t))
 pos.y+=.65*watch
 focus.y+=.39*watch
 const close=raft.localToWorld(new V(-.13,.56,1.08))
 close.lerp(man,.29)
 focus.lerp(close,rescue)
 if(!cast&&t>28.2)focus.x-=.97*frame(28.2,29.49,t)
 const dir=intro.lerp(lead,frame(1.34,2.35,t)).lerp(focus.sub(pos).normalize(),chase).normalize()
 c.position.copy(pos);c.lookAt(pos.add(dir))
 c.rotateZ(k*(bank+.025*Math.sin(t*1.5)*chase))
 c.aspect=w.c.aspect
 const hf=45+13*start-21*chase+8*wide-15*rescue+9*watch
 const vf=49+22*start-32*chase-2*wide-2*rescue+5*watch
 c.fov=360/pi*Math.atan(Math.max(Math.tan(vf*pi/360),Math.tan(hf*pi/360)/c.aspect))
 c.updateProjectionMatrix();c.updateMatrixWorld()
 if(r.dome)r.dome.position.copy(c.position)
}
function splash(drops,where,f){
 drops.visible=f>0&&f<1
 if(!drops.visible)return
 const m=new T.Matrix4(),scale=new V(),fade=Math.sin(pi*f)**.35
 for(let i=0;i<drops.count;i++){
  const a=i*2.399,q=(.16+i%9*.056)*(1+f*1.66)
  const size=(.22+.06*(i%5))*fade
  m.makeRotationZ(.58*Math.cos(a)*(2*f-1))
  m.scale(scale.set(size,size*(1.5+i%3),size))
  m.setPosition(where.x+q*Math.cos(a),where.y+(.13+i%7*.071)*4*f*(1-f),where.z+q*Math.sin(a))
  drops.setMatrixAt(i,m)
 }
 drops.instanceMatrix.needsUpdate=true
}
function action(r,s,k){
 const {mail,raft,backup,eno,ring,flag,drops}=r,t=s.t
 const tap=s.at?.[10],cast=tap!=null&&tap>=23.8&&t>=tap
 const win=cast?frame(tap+.53,tap+1.45,t):0
 const save=cast?0:frame(28.56,29.82,t)
 const safe=Math.max(win,save),tag=s.record?.[2]===0
 const phase=k*.064*Math.sin(3.9*t),roll=k*.055*Math.cos(2.42*t)
 const braking=clamp(t-15.8,0,2)
 const launch=frame(23.15,27.15,t)
 const z=(16-t)*9.3+2.1625*braking*braking+8.65*Math.max(0,t-17.8)-16.5*launch
 const pulse=(a,b,c)=>frame(a,b,t)*(1-frame(b,c,t))
 const hit=pulse(15.39,15.93,16.38),recoil=pulse(16.06,16.53,17.51)
 const lift=pulse(15.8,16.24,16.8),response=.65+.35*k
 r.wake.visible=t>=12.6&&t<16.68
 r.wake.position.z=2.7+6.2*(t-15.95)
 r.wake.scale.y=frame(12.6,14.23,t)*(1-frame(15.98,16.68,t))
 r.wake.position.y=-.25*(1-r.wake.scale.y)
 mail.position.set(.18*Math.sin(t*1.31),-.1+phase+1.13*hit+.17*recoil,z)
 mail.rotation.set(.34*roll+.17*pulse(15.29,15.66,15.98)-.14*pulse(15.84,16.12,16.58),
  .033*Math.cos(t*1.31),phase*.63+response*(.43*hit-.21*recoil))
 const apart=frame(14.7,16.24,t)*(1-frame(16.58,17.85,t))
 raft.position.set(-3.51+.3*Math.sin(t*1.63)*k-1.05*apart,-.03-.68*phase+.86*lift,
  Math.max(z+2.45,-5.65)-.12*Math.max(t-17.8,0)-1.17*apart)
 raft.rotation.set(-.56*phase+.15*lift,.08*Math.sin(t),roll*1.31+.23*lift*response)
 flag.visible=tag
 flag.scale.setScalar(1.15+.32*Math.sin(9*t)*k)
 const help=frame(23.18,29.14,t)*(1-.24*win)
 // Come alongside on the swimmer's left so the line stays clear of
 // the canopy even when a player calls for the earliest possible cast.
 const alongside=frame(18.2,24.08,t)
 backup.position.set(-12.9+3.09*alongside,-.093+phase,-27+22.91*alongside+2.15*help)
 backup.rotation.set(roll*.41,.137+.48*help,.66*phase)
 // Eno plants a hand on the case. His stance is relative to the deck
 // until his grip breaks, then his centre of mass falls towards the raft.
 const brace=frame(14.11,14.96,t),slip=frame(15.82,16.17,t)
 const fall=clamp((t-16.02)/.93),tip=frame(16,16.56,t)*(1-frame(16.66,17.32,t))
 const dunk=pulse(16.64,16.98,17.41),haul=4*safe*(1-safe)
 const deck=mail.localToWorld(new V(-1.02-.27*slip,.95,3.19+.33*slip))
 const over=frame(.1,.59,safe),land=frame(.59,1,safe)
 const water=raft.localToWorld(new V(.055+1.32*apart+.151*over,
  -1.15-.38*dunk+1.62*over-.37*land,1.96+1.55*apart-.576*over-.664*land))
 const feet=deck.lerp(water,fall)
 feet.y+=3.47*fall*(1-fall)
 eno.position.copy(raft.worldToLocal(feet))
 const stand=raft.quaternion.clone().invert().multiply(mail.quaternion)
 const lean=new T.Quaternion().setFromEuler(new T.Euler(0,0,.089*brace+.31*slip))
 const swim=new T.Quaternion().setFromEuler(new T.Euler(-.21*(1-over),.16*Math.sin(2.17*t)*(1-over)-1.24*over+.87*land,tip*1.08-roll))
 eno.quaternion.copy(stand.multiply(lean)).slerp(swim,frame(16.01,16.54,t))
 const grip=cast?frame(tap+.4,tap+.7,t):frame(28.51,28.81,t)
 recover(r,t,t*k,slip*(1-grip),brace*(1-slip),grip,safe)
 if(t<16.48)splash(drops,mail.localToWorld(new V(1.18,.51,2.72)),(t-15.67)/.81)
 else if(t>21&&haul>.02){
  const edge=raft.localToWorld(new V(.055,.02,1.93-1.24*safe*safe))
  edge.x+=.39;edge.y-=.21
  splash(drops,edge,safe*1.48)
 }else splash(drops,raft.localToWorld(new V(.67*apart,0,1.93+1.45*apart)),(t-16.66)/.79)
 const sea=tide.uniforms
 sea.time.value=t
 for(const [name,o] of Object.entries({mail,raft,backup}))sea[name].value.set(o.position.x,o.rotation.y,o.position.z)
 ring.visible=cast||t>=28.22
 return {cast,win,safe,tap}
}
function throwLine({ring,line,c,eno,backup},{cast,safe,tap},t){
 line.visible=ring.visible
 if(!ring.visible)return
 const v=cast?clamp((t-tap)/.53):clamp((t-28.22)/.42)
 const origin=backup.localToWorld(new V(0,1.9,2.56))
 const end=eno.localToWorld(new V(0,1.13-.25*safe,.032))
 // The float bears against the jacket while the torso folds over the tube.
 const float=eno.parent.localToWorld(new V(eno.position.x,.043+.748*frame(0,.59,safe),eno.position.z))
 end.y=Math.max(float.y,end.y-.81*frame(0,.59,safe)*(1-frame(.64,1,safe)))
 ring.position.lerpVectors(origin,end,v)
 ring.position.y+=3.5*v*(1-v)
 ring.rotation.set((-1.44-.145*safe)*v,0,v*4)
 const knot=ring.localToWorld(new V(.308,0,0))
 const d=knot.clone().sub(origin)
 line.position.lerpVectors(origin,knot,.5)
 line.scale.y=d.length()
 line.quaternion.setFromUnitVectors(up,d.normalize())
}
export function dock(w,s,id){
 const r=w.tour||build(w,s.seed),{scene,c,mail,raft,cargo,eno}=r,k=w.opt.reduce?0:1
 w.cut=r
 // Once even the backup line is secure, let the camera climb and
 // the sea keep rolling. Keep the original input and save coordinates.
 const t=s.t+Math.max(0,s.t-29.82)*8
 updatePort(r,t,k)
 const state=action(r,t===s.t?s:{...s,t},k)
 follow(r,w,t,s.routes?.[0]||0,state.cast)
 throwLine(r,state,t)
 scene.updateMatrixWorld()
 w.r.render(scene,c)
 const boat={object:mail,focus:cargo.localToWorld(new V(0,.182,.108)),side:1}
 const rescue={object:raft,focus:eno.localToWorld(new V(0,1.36,.118)),side:0}
 return id===5?[boat]:id===7?[rescue,boat]:id===10?[rescue]:[]
}
