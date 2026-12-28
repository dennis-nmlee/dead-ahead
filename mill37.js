import {receiver,retrieval} from './retrieval49.js?v=49'
import {compact} from './quality45.js?v=48'
import {reflectionUniforms,lookingGlass,ripple45} from './water45.js?v=48'
import {actor,perform} from './actors43.js?v=49'
import {millShot} from './rhythm43.js?v=48'
// Ostra. Coordinates in metres. An uninterrupted flight from the tank farm,
// through one of two intake stacks, to the broken ridge of the rolling hall.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=49'
import {rand,ease,clamp} from './routes.js?v=36'
const V=T.Vector3,pi=Math.PI,TAU=pi*2,rad=pi/180
const ink=0x101e28,slate=0x354753,steel=0x839399,rust=0xaf4929,gold=0xed9323,hot=0xff5c1a,cold=0xa4eeff
const sides=[-1,1]
const at=(o,x,y,z)=>{o.position.set(x,y,z);return o}
function build(scene,fn){
 const b=new Block()
 fn(b.box.bind(b),b)
 const g=b.finish();scene.add(g);return g
}
function label(b,str,x,y,z,w,h,color='#ffe49b',bg='#0b1921'){
 if(typeof document==='undefined')return
 const key=str+color+bg
 if(!labels.has(key)){
  const a=document.createElement('canvas');a.width=512;a.height=128
  const q=a.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,512,128)
  q.fillStyle=color;q.font='900 107px Arial, sans-serif';q.textAlign='center'
  q.fillText(str,256,103,475)
  const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  labels.set(key,new T.MeshBasicMaterial({map}))
 }
 const part=at(new T.Mesh(rect,labels.get(key)),x,y,z)
 part.scale.set(w,h,1);b.group.add(part)
}
const labels=new Map(),rect=new T.PlaneGeometry()
const cylinder=new T.CylinderGeometry(1,1,1,20)
const tinyPipe=new T.CylinderGeometry(1,1,1,9),iron45=0x536573
const metal=new T.MeshPhongMaterial({specular:0x475361,shininess:29})
// Each assembly batches pipes and shafts with per-instance enamel colours.
function pipework(root){
 const all=[],q=new T.Object3D()
 return {rod(x,y,z,r,h,col,axis='y'){
  q.position.set(x,y,z);q.rotation.set(axis==='z'?pi/2:0,0,axis==='x'?pi/2:0)
  q.scale.set(r,h,r);q.updateMatrix()
  all.push([q.matrix.clone(),new T.Color(col)])
 },end(){
  const m=new T.InstancedMesh(compact()?tinyPipe:cylinder,metal,all.length)
  all.forEach(([a,col],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,col)})
  root.add(m)
 }}
}
function mount(root,name,x,y,z,yaw=0,s=1){
 const p=at(prop(name),x,y,z);p.rotation.y=yaw;p.scale.setScalar(s);root.add(p);return p
}
function local(o){
 // Each effect owns its shader and its geometry for a single flight.
 o.userData.local=true
 o.geometry.addEventListener('dispose',()=>o.material.dispose())
 return o
}
// A tile of noise shared by the overcast, the smoke and the ripples. Separate
// time offsets move the three layers without regenerating image data.
const pixels=new Uint8Array(256*256)
for(let i=0;i<pixels.length;i++)pixels[i]=rand(484,i)*255
const noise=new T.DataTexture(pixels,256,256,T.RedFormat)
noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.minFilter=noise.magFilter=T.LinearFilter
noise.needsUpdate=true
const head=`
 uniform sampler2D grain;
 uniform float tick,flash,inside;
 uniform vec3 haze;
 varying vec3 pt;
 float n(vec2 p){return texture2D(grain,p/256.).r;}
 float clouds(vec2 p){return .51*n(p)+.27*n(p*2.1)+.15*n(p*4.4)+.07*n(p*9.3);}
`
function weather(scene,fx){
 const sky=new T.Mesh(new T.SphereGeometry(355,32,16),new T.ShaderMaterial({
  uniforms:fx,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 pt;void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:head+`
  void main(){
   vec3 d=normalize(pt);
   vec2 uv=d.xz/(max(.0,d.y)+.12)*2.3+vec2(tick*.126,10.);
   float front=clouds(uv)+.09*clouds(uv*3.2);
   float q=smoothstep(.27,.82,front);
   float sun=pow(max(0.,dot(d,normalize(vec3(.38,.14,-1.)))),14.);
   vec3 sky=mix(vec3(.016,.046,.082),vec3(.27,.38,.49),q);
   sky+=sun*(vec3(.9,.48,.19)*q*q+vec3(.18,.11,.063));
   sky=mix(haze,sky,smoothstep(-.01,.24,d.y));
   gl_FragColor=vec4(sky+flash*vec3(.43,.56,.75)*(.2+q),1.);
   #include <colorspace_fragment>
  }`
 }))
 local(sky);sky.renderOrder=-8;scene.add(sky)
 const water=new T.Mesh(new T.PlaneGeometry(480,570,1,1).rotateX(-pi/2),new T.ShaderMaterial({
  uniforms:fx,
  vertexShader:`varying vec3 pt;void main(){pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`,
  fragmentShader:head+`
  ${ripple45}
  uniform vec3 water;
  uniform float front;
  void main(){
   vec3 d=pt-cameraPosition;float dist=length(d);d/=dist;
   vec2 uv=pt.xz*vec2(.74,3.52);
   float a=n(uv+vec2(tick,-tick*1.85));
   float b=n(uv*2.8+vec2(tick*.69,tick*2.95));
   float c=n(uv*8.+vec2(-tick*2.,tick));
   float rip=a*.59+b*.26+c*.15-.5;
   vec3 refl=reflect(d,normalize(vec3((b-.5)*.14,1.,rip*.48)));
   vec3 col=mix(water,vec3(.071,.28,.4),smoothstep(-.14,.27,rip));
   vec2 pos=pt.xz+refl.xz*(8./max(.13,refl.y));
   float lamp=pow(abs(cos((pos.y+1.)*.2618)),10.);
   float edge=smoothstep(.72,.99,cos(pos.x*.36));
   col+=mix(vec3(.23,.29,.31)*(.6+rip),vec3(.14,.39,.53)*edge*lamp,inside);
   float strip=pow(abs(cos(pos.x*.188)),24.);
   col+=vec3(1.,.23,.036)*strip*lamp*(.6+inside);
   col+=pow(max(0.,dot(refl,normalize(vec3(.35,.18,-1.)))),48.)*(1.-inside)*vec3(1.,.52,.27);
   col+=vec3(.49,.74,.84)*smoothstep(.22,.42,rip);
   col=mix(col,vec3(.73,.94,.98),smoothstep(.73,1.,n(uv*.5)+.3*c)*(1.-smoothstep(0.,6.,abs(pt.z-front))));
   float fresnel=pow(1.-clamp(-d.y,0.,1.),2.);
   col=waveColour(col,pt,vec2(.013*(b-.5)+.006*rip,.093*rip+.018*(c-.5)),.31+.47*fresnel);
   float wake=abs(abs(pt.x)-11.3+.3*(b-.5));
   float froth=(1.-smoothstep(.0,.81,wake))*smoothstep(.27,.88,a*.52+b*.48+.26*c);
   col=mix(col,vec3(.54,.76,.83),froth*.68);
   col*=1.-.43*smoothstep(8.8,12.,abs(pt.x));
   col+=flash*vec3(.23,.32,.47);
   col=mix(col,haze,1.-exp(-pow(dist*mix(.009,.029,inside),2.)));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }))
 local(water);water.position.z=-68;scene.add(water)
 const g=new T.BufferGeometry(),p=[]
 for(let i=0;i<950;i++){
  const x=rand(46,i)*32-16,y=rand(64,i)*32-16,z=rand(25,i)*28-24
  p.push(x,y,z,x-.076,y+.51,z-.02)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const rain=local(new T.LineSegments(g,new T.LineBasicMaterial({color:0xd1e9ff,transparent:true,opacity:.32,depthWrite:false,fog:false})))
 scene.add(rain)
 return {rain,water,sky}
}
// Instanced camera-facing particles, with perspective and depth testing.
// Mode 0 is steam and smoke, 1 is light scatter, 2 is airborne spray.
function mist(scene,fx,mode){
 const pos=[],size=[],colors=[]
 function add(x,y,z,w,h,tint,alpha,life=0){
  pos.push(x,y,z);size.push(w,h,life,rand(227,pos.length));colors.push(...new T.Color(tint).toArray(),alpha)
 }
 function end(){
  const g=new T.InstancedBufferGeometry()
  g.index=rect.index;g.setAttribute('position',rect.attributes.position);g.setAttribute('uv',rect.attributes.uv)
  for(const [name,data,n] of [['site',pos,3],['shape',size,4],['tint',colors,4]])g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),n))
  g.instanceCount=pos.length/3
  const m=local(new T.Mesh(g,new T.ShaderMaterial({
   uniforms:fx,depthWrite:false,transparent:true,blending:mode===1?T.AdditiveBlending:T.NormalBlending,
   vertexShader:head+`
   attribute vec3 site;
   attribute vec4 shape,tint;
   varying vec2 st;varying vec4 shade;
   void main(){
    vec4 pos=modelMatrix*vec4(site,1.);
    float t=fract(shape.w+tick*(.22+.11*shape.w));
    float f=1.;float w=1.;
    if(shape.z>0.){
     pos.y+=t*shape.z;pos.x+=t*shape.z*(.23+.4*shape.w);pos.z-=t*shape.z*.18;
     f=smoothstep(0.,.13,t)*(1.-smoothstep(.53,1.,t));w=.67+1.35*t;
    }
    vec4 v=viewMatrix*pos;
    v.xy+=position.xy*shape.xy*w;
    st=uv-.5;pt=vec3(uv*3.2,shape.w*64.);
    shade=vec4(tint.rgb,tint.w*f*smoothstep(0.,1.,-v.z)*exp(-pow(abs(v.z)*mix(.009,.024,inside),2.)));
    gl_Position=projectionMatrix*v;
   }`,
   fragmentShader:head+`
   varying vec2 st;varying vec4 shade;
   void main(){
    float d=length(st)*2.;
    if(d>1.)discard;
    ${mode===1?'float mask=pow(1.-d,3.)+.64*pow(1.-d,16.);':`
    float a=clouds(pt.xy+vec2(pt.z,-.29*tick));
    float mask=smoothstep(.02,.46,a*.94-d*.64)*(1.-d*d);`}
    gl_FragColor=vec4(shade.rgb,shade.a*mask);
    #include <colorspace_fragment>
   }`
  })))
  m.frustumCulled=false;m.renderOrder=mode+1;m.raycast=()=>{}
  scene.add(m);return m
 }
 return {add,end}
}
function arc(scene,x,y,z,r){
 const g=new T.BufferGeometry(),n=66
 const p=new T.BufferAttribute(new Float32Array(n*6),3),tint=[]
 for(let j=0;j<n;j++)for(let v=0;v<2;v++)tint.push(...new T.Color(j%4?0xff8125:0xfffac8).toArray())
 g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 const sparks=at(local(new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))),x,y,z)
 sparks.frustumCulled=false;scene.add(sparks)
 return (t,power)=>{
  sparks.visible=power>0
  if(!sparks.visible)return
  sparks.material.opacity=power
  for(let j=0;j<n;j++){
   const a=(j*1.759),speed=rand(j,46)*1.1+.5
   for(let v=0;v<2;v++){
    const u=(t*1.7+rand(j,473))%1+v*.075
    p.setXYZ(j*2+v,Math.cos(a)*speed*r*u,r*(u*speed*.67-1.82*u*u),Math.sin(a)*u*speed*r*.69)
   }
  }
  p.needsUpdate=true
 }
}
function yard(root,smoke,glow){
 const far=new Block()
 const {rod,end}=pipework(root)
 build(root,(box,b)=>{
  function chimney(x,z,h,r){
   rod(x,h*.5-1,z,r,h+2,slate)
   for(let j=0;j<6;j++)rod(x,h-j*2.75-1.36,z,r+.06,2.76,j%2?0xdad3bf:0xb14425)
   for(let j=0;j<5;j++)rod(x,h-3-j*6.1,z,r+.17,.25,ink)
   rod(x,h-.4,z,r+.31,.61,ink)
   for(let i=0;i<6;i++){
    const a=i*TAU/6
    rod(x+(r+.09)*Math.cos(a),h*.5-7,z+(r+.09)*Math.sin(a),.081,h-16,steel)
   }
   for(const side of sides){
    box(x+side*r,h+.25,z,.26,.5,.26,hot,-2)
    glow(x+side*r,h+.25,z,3,3,hot,.94)
   }
   for(let j=0;j<19;j++)smoke(x+rand(j,h)*r-r*.5,h-5,z,6*r,6*r,0x222a35,.68,h*.72)
  }
  for(const [x,z,h,r] of [[-18,115,54,2.62],[12,98,41,3.3],[-28,53,66,2.45],[24,37,54,2.66],[-33,-7,45,3.4],[-21,-159,57,2.8],[29,-173,61,2.25],[-27,-194,37,3.4],[14,-219,49,2.9]])chimney(x,z,h,r)
  for(const side of sides){
   for(let i=0;i<9;i++){
    const z=138-i*20
    b.add('tank',side*(19+rand(side,i)*4),-.6,z,0,.74+rand(side*34,i)*.6)
    const h=8+rand(i,side)*18
    box(side*46,h*.5,z,18,h,22,0x8f9492,8)
    box(side*46,h+.21,z,19,.45,23,ink)
    for(let j=0;j<5;j++)box(side*36.93,h-3,z+j*3-6,.22,1.3,2.65,j%3?0xffc76b:ink,-2)
   }
   box(side*12,1,54,.5,3,108,0x657988,17)
   for(let j=0;j<24;j++){
    const z=110-j*4.33
    box(side*11.78,3.43,z,.25,2.13,.24,steel)
    if(!(j%3)){
     box(side*11.78,4.58,z,.32,.36,.36,hot,-2)
     glow(side*11.78,4.58,z,2.5,2.5,hot,1)
    }
   }
   for(const y of [3,4.37])rod(side*11.75,y,54,.054,108,gold,'z')
   for(let j=0;j<8;j++)b.add('container',side*(8+rand(j,side)),rand(j,77)*.72-1,j*13+13,rand(28,j)*.27)
   b.add('crane',side*23,0,side===1?31:76,-side*1.17,1.25)
   for(let i=0;i<(compact()?17:34);i++){
    const x=side*rand(557,i)*165,z=-209-rand(i,485)*92
    const h=5+rand(i,side+93)*38
    const width=7+rand(i,12)*9
    box(x,h*.5,z,width,h,16,0x70848c,8)
    box(x,h,z,width+.41,.63,16.41,ink)
    for(let k=-2;k<=2;k++)box(x+k*width*.18,h-2,z+8.05,width*.16,1.24,.12,k%2?0xffbd57:ink,-2)
    if(i%4===1)far.add('antenna',x,h,z)
    if(i%3===0)rod(x,h,z,1.21,35,slate)
   }
   for(let i=0;i<8;i++)far.add('tank',side*(23+rand(68,i)*34),0,-159-i*10,0,1.23)
   far.add('crane',side*21,0,-211,side*1.43,1.42)
   far.add('tug',side*4,0,-224+side*9,side*1.25,1.34)
   for(let j=0;j<10;j++){
    const x=side*47-2.7*j*side
    box(x,2.13,-221+j*.96,2.91,5,18,0x657988,17)
    box(x,5,-217+j*.96,.25,.96,.2,hot,-2)
   }
  }
  // Two pipe bridges. The first crosses just over the dive to water level.
  for(const [z,h] of [[78,9],[34,17]]){
   for(const x of [-9,9]){
    box(x,h*.5,z,.56,h,3,0x496171,20)
    box(x,h*.5,z+1.55,.21,h,.16,gold)
   }
   for(let j=0;j<3;j++)rod(0,h+.86,z+1.4-j*1.4,.65,53,j===0?rust:steel,'x')
   box(0,h,z,52,.56,4.66,ink)
   for(let i=-8;i<9;i++){
    box(i*2.6,h+1.44,z+2.3,.24,3.87,.24,slate,-1,0,(i%2?1:-1)*.735)
    if(!(i%3))box(i*2.6,h-.37,z+2.26,1.21,.14,.12,cold,-2)
   }
   box(0,h+2.85,z+2.3,45,.32,.3,gold)
  }
  // Salvage half submerged near the ruptured pump.
  b.add('truck',-6.1,-1.17,53,.25);b.add('van',7.1,-1.04,59,-.71)
  for(let j=0;j<5;j++)b.add('pallet',-5-j,-.03,50-j,.7*j)
 })
 end()
 const horizon=far.finish();root.add(horizon)
 return horizon
}
function intake(root,glow){
 build(root,(box,b)=>{
  // Leave two 4.8 m ducts through a physical wall.
  box(0,3.67,0,47,9.86,1,0x667884,24)
  box(0,20,0,47,13.2,1,0x8fa4af,22)
  box(0,11,0,1.6,4.8,1,ink)
  for(const x of [-14.55,14.55])box(x,11,0,17.9,4.8,1,0x496171,20)
  box(0,17.4,.72,47,5,.4,ink,11)
  label(b,'OSTRA   /   06',0,17.32,1.01,15,3.4,'#f1e7cf')
  // Rolled outer flanges and louvred intake vents catch the route lights.
  for(let j=-9;j<=9;j++){
   const x=j*2.43
   box(x-.96,22.96,.84,.06,3.32,.09,steel)
   box(x+.96,22.96,.84,.06,3.32,.09,steel)
   box(x,22.97,.84,2.23,.082,.09,ink)
   box(x,15.02,.93,2.41,.16,.18,0x2b3c43)
   box(x,19.96,.94,2.41,.16,.18,0x849da6)
   if(Math.abs(j)>3)box(x,5.61,.593,1.82,5.44,.12,0x607881,21)
  }
  for(let j=-9;j<=9;j++){
   box(j*2.43,23.01,.63,2.22,3.4,.25,!(j%4)?0xf6cc81:0x334451,-2)
   box(j*2.43,25.12,.75,2.35,.28,.33,rust)
   box(j*2.43,3.16,.56,.28,7.56,.66,steel)
  }
  for(const side of sides){
   const x=side*3.2,led=side===1?0x19cdff:0xff3526,paint=side===1?0x2280a1:0xcd4024
   box(x,7.28,.63,5,.98,.45,paint)
   for(let j=0;j<11;j++)box(x-2+j*.4,7.28,.875,.19,1,.04,ink,-1,0,-.44)
   for(const v of sides){
    box(x,11+v*2.65,-5.27,5.21,.51,13.72,paint,22)
    box(x+v*2.65,11,-5.27,.51,4.81,13.72,paint,22)
   }
   for(let k=0;k<7;k++){
    const z=1.58-k*2.18
    for(const v of sides){
     box(x,11+v*2.33,z,4.97,.27,.29,ink)
     box(x+v*2.33,11,z,.27,4.97,.29,ink)
     box(x,11+v*2.33,z+.16,4.97,.18,.04,led,-2)
     box(x+v*2.33,11,z+.16,.18,4.97,.04,led,-2)
     box(x+v*1.98,12.98,z,1.57,.42,.4,slate,-1,0,-v*.785)
     box(x+v*1.98,9.02,z,1.57,.42,.4,slate,-1,0,v*.785)
     if(!k){
      box(x+v*2.59,11,z,.19,5.77,.47,0x607884,22)
      for(let i=-4;i<=4;i++)box(x+v*2.59,11+i*.59,z+.23,.103,.103,.061,ink)
     }
     if(!k)glow(x+v*2.32,11,z+.3,4,6,led,.71)
    }
   }
   for(let i=0;i<4;i++){
    box(side*(8+i*3.9),7.24,.72,3.42,12,.6,0x496171,20)
    box(side*(8+i*3.9),8.1,1.12,2.93,2,.21,ink)
    box(side*(8+i*3.9),11.48,1.12,2.93,2,.21,0xec9f53,-2)
   }
   b.add('antenna',side*11,26,0)
  }
 })
}
function hall(root,glow,smoke){
 const {rod,end}=pipework(root),fans=[]
 build(root,(box,b)=>{
  box(0,26,-63,45,.72,126,0x66828c,22)
  box(-12.5,26,-139,20,.72,26,0x496171,20)
  box(18,26,-139,9,.72,26,0x496171,20)
  box(0,13,-152,45,26,.82,0x496171,20)
  for(let j=-4;j<=4;j++){
   const x=j*4.6
   box(x,14,-151.51,4.19,16,.31,j%3===0?0x528696:ink,-2)
   for(let i=0;i<4;i++)box(x,9+i*3.6,-151.31,4.2,.12,.1,steel)
   box(x,24,-151.5,3.91,.46,.2,cold,-2)
  }
  for(const side of sides){
   box(side*22.5,12.6,-76,.84,27,152,0x607684,8)
   box(side*17,1.53,-76,10,3.7,152,0x657988,17)
   for(const y of [3.5,14.5,20.5]){
    box(side*13.2,y,-76,5.6,.45,152,ink,10)
    for(let i=0;i<3;i++)rod(side*(15+i*1.73),y+1.35,-76,.68,149,i===0?rust:steel,'z')
    for(let i=0;i<34;i++)box(side*10.42,y+.76,-i*4.52,.09,1.21,.09,gold)
    box(side*10.42,y+1.36,-76,.09,.09,152,gold)
   }
  }
  for(let j=0;j<12;j++){
   const z=-6-j*12
   for(const side of sides){
    const x=side*11
    box(side*20,12,z,.9,27,1.71,ink,11)
    box(side*20.5,11.3,z-5.92,2.22,1.2,9.8,rust)
    for(let i=0;i<4;i++)box(side*21.6,18,z-i*2.74-1.69,.35,6.24,2.41,j%4===1?0xf0aa68:0x5c99a9,-2)
    box(x,13,z,3.61,.25,.56,slate)
    box(x,12.83,z,3.26,.11,.34,j%3?cold:hot,-2)
    glow(x,12.63,z,8,3,j%3?cold:hot,.64)
    box(side*12.3,19.4,z,15.6,.77,.49,slate,-1,0,side*-.68)
    box(side*13.2,.86,z,1.18,2.54,2.4,ink)
    box(side*11.91,2.1,z,1.1,.31,1.52,hot,-2)
   }
   if(j<10){
    box(0,23,z,44,.68,.67,slate)
    box(0,25.46,z,44,.3,.7,steel)
    for(let i=-6;i<=6;i++)box(i*3.2,24.18,z,.24,4.1,.23,steel,-1,0,i%2?.92:-.92)
    box(0,25.54,z-4.37,7,.21,4.54,0x9cdaeb,-2)
    for(let i=-1;i<=1;i++)box(i*2,25.32,z-4.37,.11,.32,4.54,ink)
    glow(0,25.13,z-4.37,19,11,cold,.34)
   }
  }
  // Exposed axial cooling fans above the generator jackets.
  for(const [x,z] of [[-9.3,-37],[10,-39],[-9.6,-61],[9,-70],[-10,-93],[10,-107],[-8,-136]]){
   const y=6.64
   box(x,2.35,z-2,7.73,6,5.9,0x6d858e,23)
   rod(x,y,z-2.6,4.56,6.9,steel,'z')
   rod(x,y,z+.56,4.75,1.48,rust,'z')
   rod(x,y,z+1.16,4.43,.58,ink,'z')
   rod(x,y,z+1.47,.85,.79,steel,'z')
   rod(x,y,z+1.91,.5,.16,gold,'z')
   for(let d of sides){
    box(x+d*3.05,2.82,z+1.64,.49,4.2,.43,0x706b62,23)
    box(x+d*3.05,3.65,z+1.88,.58,.41,.15,gold)
   }
   for(let j=0;j<20;j++){
    const a=TAU*j/20
    box(x+4.54*Math.cos(a),y+4.54*Math.sin(a),z+1.4,.36,.16,.12,j%2===0?gold:steel,-1,0,a)
   }
   const fan=build(root,blade=>{
    for(let j=0;j<13;j++){
     const a=TAU*j/13
     blade(2.29*Math.cos(a),2.29*Math.sin(a),0,3.67,.69,.14,j%2?0x74969f:0x476371,11,0,a+.19)
     blade(3.55*Math.cos(a+.066),3.55*Math.sin(a+.066),.074,.36,.69,.026,gold,-1,0,a+.19)
    }
   })
   fans.push(at(fan,x,y,z+1.57))
   rod(x,1.45,z+1.5,1.13,6.3,ink,'x')
   for(let i=0;i<5;i++)rod(x+1.22*i-2.44,1.45,z+1.5,1.26,.23,steel,'x')
  }
  for(const z of [-42,-63,-107]){
   box(0,15.91,z,39,2.45,2.6,0xcc7119,8)
   box(0,14.55,z,39,.25,2.98,ink)
   const x=z===-107?7.9:z===-63?2:-4.8
   crane(b,x,z)
   for(const d of sides)box(x+d,11.72,z,.05,6,.05,steel)
   box(x,8.82,z,3.7,.63,1,gold)
   for(let j=0;j<8;j++)box(x-1.53+j*.44,8.82,z+.51,.23,.67,.05,ink,-1,0,-.42)
   glow(x,8.79,z+.71,3,3,hot,.82)
  }
  for(let i=0;i<33;i++){
   const x=13*rand(i,33)-6.5,z=-20-rand(17,i)*112
   smoke(x,14,z,13,14,0x88afbc,.2,4)
  }
 })
 end()
 return fans
}
// A second, very sparse shell carries the reflections. The high-frequency
// rivets, cases and handrails are too small to survive the moving ripples.
function reflectedHall(scene){
 const shell=build(scene,(box,b)=>{
  box(0,13.6,0,47,27.2,1,0x273745)
  for(const d of sides){
   box(12.2*d,10.1,-76,.6,20.2,152,0x192832)
   box(12.2*d,2.6,51,.6,5.2,103,0x384555)
   for(let i=0;i<12;i++){
    const z=-6-12*i
    box(11*d,12.9,z,3.61,.59,.77,i%3?cold:hot)
    box(11*d,2.2,z,1.4,1.21,2.31,hot)
    box(11*d,5,z+.7,3.18,10,.76,i%3?0x18242d:rust)
   }
   box(3.2*d,11,1,4.8,4.8,.21,d===1?0x22bdee:0xdf3b22)
   for(let j=0;j<7;j++)box(8.4*d,1,13+j*13,2.5,3,6.2,(j+d)%3?rust:0x294756)
  }
  for(const z of [78,34])box(0,z===78?10:18,z,43,2.73,4.6,0x445362)
  for(const z of [-42,-63,-107])box(0,15.91,z,39,2.45,2.6,gold)
  box(.8,.53,-52,22,.74,1.54,0x1c2b35)
  box(.8,.59,-51.14,22,.21,.05,gold)
  for(const [x,z] of [[5,-37],[-6,-56],[4,-66],[-6,-88],[7,-102]])box(x,2,z,2,4,1,hot)
 })
 shell.traverse(o=>{o.layers.set(18);o.raycast=()=>{}})
}
function conduit(b){
 // Stamped knockout holes and braided power feeds exit beneath the panel.
 const stem=compact()?tinyPipe:cylinder
 for(const d of sides){
  b.box(.748*d,6.411,-27.847,.017,1.62,.021,ink)
  b.box(.661*d,6.395,-27.854,.05,1.11,.017,slate,22)
  b.box(.506*d,6.349,-27.823,.067,.61,.014,0x121c22)
  for(let j=0;j<7;j++){
   const y=6.09+j*.083
   b.form(stem,.509*d,y,-27.811,.019,.012,.019,steel,pi/2)
   b.box(.509*d,y,-27.804,.023,.003,.004,ink,-1,0,d*.55)
  }
  for(let i=0;i<3;i++){
   const x=(.17+i*.168)*d
   b.form(stem,x,5.105,-28.275,.047,.824,.047,ink)
   b.form(stem,x,5.454,-28.275,.086,.126,.086,steel)
   b.form(stem,x,5.406,-28.275,.09,.038,.09,gold)
  }
  for(let j=0;j<6;j++){
   b.box(1.01*d,6.87-j*.201,-28.474,.072,.073,.49,0x64737a,22)
   b.box(1.01*d,6.83-j*.201,-28.474,.072,.007,.49,ink)
  }
  b.box(.311*d,5.71,-27.891,.52,.051,.019,0x273542)
 }
}
function crane(b,x,z){
 for(const d of sides){
  b.box(x+d*.78,15.6,z+1.29,.26,2.12,.23,0x67462a)
  b.box(x+d*.78,14.61,z+1.37,.91,.28,.33,ink)
  b.form(tinyPipe,x+d*.85,13.82,z,.28,1.18,.28,iron45,0,0,pi/2)
  b.form(tinyPipe,x+d*.85,9.12,z,.43,.72,.43,0xe7b453,pi/2)
  b.form(tinyPipe,x+d*.85,9.12,z+.37,.21,.06,.21,iron45,pi/2)
  b.form(tinyPipe,x+d*.85,9.12,z+.48,.083,.09,.083,steel,pi/2)
 }
 b.box(x,13.61,z,3.66,.33,1.44,0xac6035)
 b.box(x,13.43,z,3.35,.133,1.28,ink)
 b.box(x,8.25,z,.44,.62,.45,iron45)
 b.form(new T.TorusGeometry(.57,.129,7,17,1.5*pi),x,7.79,z,1,1,1,steel,0,0,pi*.45)
}
function control(root,glow){
 build(root,(box,b)=>{
  box(-5.91,5.2,-29,13.79,.49,2.78,0x557079,21)
  box(-5.91,5.24,-27.59,13.79,.21,.07,gold)
  for(const x of [-11.2,-5.65,.49]){
   box(x,2,-29,.41,6,.56,steel)
   box(x,5.79,-28.72,.09,1.22,.09,gold)
  }
  box(-5.61,6.36,-29.7,12.76,.069,.069,gold)
  for(let j=0;j<4;j++)b.add('generator',-1.94-j*1.95,5.46,-28.63)
  conduit(b)
  box(0,6.48,-28.56,1.76,2.05,.91,0x98aebd,23)
  box(0,6.47,-28.07,1.64,1.87,.12,0x161f27)
  box(0,6.47,-28,1.59,1.82,.054,0xc28427,14)
  box(0,6.45,-27.959,1.44,1.67,.036,0xb7c4c6,22)
  box(0,6.36,-27.928,1.37,1.29,.046,0x617784,22)
  box(0,6.36,-27.893,1.26,1.21,.043,0x0b151e)
  box(0,6.36,-27.86,1.21,1.15,.043,0x566c74,21)
  for(const d of sides){
   // Galvanised hinge, rubber gasket and the two slotted switch guides.
   box(.76*d,6.45,-27.927,.042,1.85,.057,0x4a5661,14)
   box(.337*d,6.32,-27.828,.143,1.04,.048,0x536775,14)
   box(.337*d,6.32,-27.799,.103,.979,.018,0x08111b)
   box(.559*d,6.31,-27.828,.059,.59,.029,0x212d36)
   for(let j=0;j<8;j++){
    box(.554*d,6.07+j*.068,-27.808,j%3===0?.052:.035,.008,.015,steel)
   }
   for(const y of [5.89,6.76]){
    box(.752*d,y,-27.929,.118,.29,.094,slate,14)
    box(.729*d,y,-27.867,.163,.073,.036,steel,14)
   }
   for(let j=0;j<5;j++){
    box(.515*d,5.79+j*.041,-27.79,.097,.025,.048,ink)
    box(.515*d,6.73+j*.041,-27.79,.097,.025,.048,ink)
   }
   box(.193*d,6.3,-27.831,.035,.46,.048,ink)
   for(let j=0;j<3;j++)box(.05*d,6.395-j*.088,-27.81,.121,.026,.018,0xf1bd51,-1,0,d*.53)
  }
  receiver(b,.618,6.312,-27.694)
  // A brushed tag retained with four fasteners. There is only one
  // legible number and no instruction that competes with the HUD.
  box(0,7.166,-27.9,1.39,.278,.108,0xaeb8bf,14)
  label(b,'BELT   03',0,7.166,-27.835,1.21,.223,'#faf6d7')
  box(0,5.658,-27.929,1.415,.088,.053,ink)
  for(let j=0;j<14;j++)box(-.66+.101*j,5.658,-27.892,.051,.098,.012,0xffb237,-1,0,-.55)
  box(0,7.56,-28.47,1.93,.13,1.3,ink)
  box(0,7.513,-27.861,1.87,.097,.119,steel,14)
  box(0,7.482,-27.791,1.74,.044,.043,cold,-2)
  glow(0,7.47,-27.79,1.91,.24,cold,.38)
 })
 const fixed=pipework(root)
 // Handle rotates around the real horizontal pivot between the sleeves.
 fixed.rod(0,6.312,-27.694,.075,.741,0x85959d,'x')
 for(const d of sides){
  for(const y of [5.838,6.891,7.166])fixed.rod(.648*d,y,-27.817,.024,.071,0xccd3c4,'z')
  for(const y of [6.31,5.73,7.302])fixed.rod(.755*d,y,-27.87,.025,.081,0xc0c9cc,'z')
  for(const y of [5.89,6.76]){
   fixed.rod(.815*d,y,-27.917,.034,.268,0xb6c4c7)
   fixed.rod(.815*d,y,-27.917,.039,.038,ink)
  }
  fixed.rod(.337*d,6.312,-27.775,.086,.145,0x182633,'z')
  for(let j=0;j<2;j++){
   const x=(.149+j*.38)*d
   fixed.rod(x,8.25,-28.61,.058,1.41,0x586976)
   fixed.rod(x,7.72,-28.61,.103,.156,0x172631)
   fixed.rod(x,7.81,-28.61,.106,.038,steel)
  }
 }
 // The breaker's two state lamps are recessed in separate ferrules.
 for(const y of [6.73,5.917]){
  fixed.rod(0,y,-27.81,.106,.061,0x10191b,'z')
  fixed.rod(0,y,-27.775,.09,.019,0x889492,'z')
  fixed.rod(0,y,-27.762,.079,.016,0x192529,'z')
 }
 fixed.end()
 const lever=build(root,box=>{
  for(const d of sides){
   box(.337*d,.205,0,.073,.432,.088,0xa3b1bc,14)
   box(.337*d,.181,.046,.037,.237,.017,ink)
   box(.337*d,.181,.061,.017,.17,.015,0xf59d27)
  }
 })
 // Lathe a single moulded grip with rolled ends and raised finger ribs.
 // Its raised red enamel and nickel trim share the same pickable group.
 const profile=[[-.486,0],[-.486,.079],[-.481,.109],[-.465,.123],[-.452,.127],[-.418,.127],[-.404,.116],[-.386,.106],[-.316,.106],[-.31,.117],[-.301,.121]]
 for(let j=-8;j<=8;j++){
  const x=j*.034
  profile.push([x-.015,.118],[x-.009,.124],[x+.009,.124],[x+.014,.118])
 }
 profile.push([.301,.121],[.31,.117],[.316,.106],[.386,.106],[.404,.116],[.418,.127],[.452,.127],[.465,.123],[.481,.109],[.486,.079],[.486,0])
 const shaft=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),24).rotateZ(-pi/2)
 const grip=local(new T.Mesh(shaft,new T.MeshPhongMaterial({color:0xe62916,emissive:0x71100a,specular:0x785953,shininess:55})))
 lever.add(at(grip,0,.426,0))
 const pivot=pipework(lever)
 for(const d of sides){
  pivot.rod(d*.451,.426,0,.129,.026,0x492226,'x')
  pivot.rod(d*.487,.426,0,.074,.018,0x4d5b65,'x')
  pivot.rod(d*.499,.426,0,.046,.012,0xb9bfbc,'x')
  pivot.rod(d*.337,0,0,.104,.105,0x384957,'x')
  pivot.rod(d*.337,0,0,.078,.119,0xa2adb8,'x')
  pivot.rod(d*.337,0,0,.045,.13,0x263338,'x')
 }
 pivot.end()
 function bulb(y,color){
  const o=local(new T.Mesh(new T.SphereGeometry(.071,16,8),new T.MeshBasicMaterial({color})))
  root.add(o);o.scale.z=.45
  return at(o,0,y,-27.755)
 }
 // The upper lamp is exposed as the handle drops, confirming the stop.
 const indicator=bulb(6.73,0x3ef8a7),mark=bulb(5.917,0xff6a2a)
 const tell=build(root,box=>{
  box(.618,6.26,-27.58,.161,.021,.013,0x66fcbd,-2)
  box(0,6.504,-27.803,.315,.197,.023,0x142a2c)
  for(let i=0;i<2;i++)box((i?.042:-.047),6.504,-27.781,i?.169:.096,.035,.021,0x66fcbd,-2,0,i?.73:-.77)
 })
 at(lever,0,6.312,-27.694)
 return {lever,grip,indicator,mark,tell}
}
function conveyor(root){
 const y=.86,z=-52
 build(root,(box,b)=>{
  box(.8,y-.39,z,22,.71,1.54,slate,22)
  for(let j=0;j<21;j++){
   const x=-9+j
   box(x,y-.104,z+.774,.842,.109,.025,0x223444,21)
   box(x,y-.542,z+.778,.911,.113,.029,0x1e3040)
   box(x,y-.471,z+.778,.931,.025,.051,steel)
   for(let d of sides)b.form(tinyPipe,x+.39*d,y-.546,z+.81,.034,.034,.034,steel,pi/2)
  }
  box(.8,y-.27,z+.8,22,.125,.053,gold)
  box(.8,y-.27,z+.836,2.12,.18,.036,ink)
  for(let i=0;i<11;i++)box(-.09+i*.18,y-.27,z+.861,.071,.199,.02,gold,-1,0,-.49)
  for(let i=0;i<90;i++)box(-10+i*.241,y-.029,z,.226,.058,1.53,0x253947,21)
  for(let i=0;i<15;i++)box(-9.8+i*1.5,.23,z,.25,.9,1.53,ink)
  for(const d of sides){
   for(let j=0;j<4;j++)b.add(j%2?'toolbox':'crate',1+d*(4+j*1.57),y,z,.16*j)
   box(1+2.74*d,1.89,z,.16,2.49,.16,slate)
   box(1+2.74*d,3.12,z,.13,.18,1.64,steel)
   box(1+2.74*d,3.02,z,.13,.062,1.49,cold,-2)
  }
  b.add('forklift',-4.1,-.5,-55,-.13)
 })
 function luggage(real){
  return build(root,(box,b)=>{
   const col=real?0xffb912:0x677e88
   box(0,.28,0,1.14,.55,.58,col,real?-1:11)
   box(0,.53,0,1.17,.103,.61,real?0xffc132:0x839da6,real?-1:11)
   box(0,.464,0,1.167,.034,.612,real?0xe19124:0x607480)
   box(0,.105,0,1.16,.034,.6,real?0xffc43a:0x728892)
   box(0,.251,.309,.873,.295,.023,real?0x845422:0x354b56)
   box(0,.251,.323,.844,.279,.014,0xa1abb3,14)
   for(const d of sides)for(const y of [.152,.352])box(.411*d,y,.332,.012,.013,.009,ink)
   for(let i=0;i<9;i++)box((i-4)*.086,.585,.016,.018,.014,.548,real?0xfba528:0x495b69)
   box(0,.43,0,1.154,.029,.593,ink)
   if(real)for(const d of sides){
    box(.377*d,.332,0,.081,.551,.671,0x126199)
    box(.377*d,.334,0,.011,.556,.679,0xf3e9c3)
   }
   const handle=real?.742:.669
   box(0,handle,0,.34,.052,.057,ink)
   box(0,handle,.027,.213,.019,.011,steel,14)
   for(let i=0;i<5;i++)box(-.083+i*.041,handle,.037,.018,.021,.012,ink)
   for(const d of sides){
    box(.147*d,(handle+.55)/2,0,.046,handle-.55,.056,ink)
    box(.147*d,.592,0,.086,.027,.116,steel,14)
    for(const f of sides){
     box(.548*d,.544,.256*f,.086,.061,.143,0x3d4851,14)
     box(.546*d,.557,.33*f,.059,.021,.016,steel,14)
    }
    box(.491*d,.29,0,.081,.615,.64,ink)
    for(let f=0;f<5;f++){
     box(d*(.097+.061*f),.088,.294,.025,.106,.015,real?0xdaa035:0x4a6373)
     box(d*(.097+.061*f),.423,.293,.025,.082,.015,real?0xd79c33:0x455d6a)
    }
    box(.491*d,.39,.329,.131,.138,.048,steel,14)
    box(.491*d,.267,.336,.071,.084,.018,0xc9cbbd,14)
    box(.491*d,.26,.349,.038,.026,.009,ink)
    for(const y of [.046,.554])for(const q of [-1,1])box(.546*d+.032*q,y,.328,.018,.017,.014,0xbbc3bf)
    box(.491*d,.398,.356,.069,.079,.016,ink)
    for(let i=0;i<2;i++)box(.549*d,.044+i*.49,0,.101,.105,.646,ink)
   }
   // A broad dispatch docket remains readable between the webbing.
   // The low tool chest has a steel drawer pull above and below its tag.
   if(real){
    box(0,.25,.343,.866,.306,.015,0x14273a)
    label(b,'SCAN 16:20',0,.251,.354,.83,.256,'#14273a','#fff1b8')
   }else{
    for(const y of [.078,.42])box(0,y,.337,.63,.036,.04,steel,14)
    label(b,'P  26',0,.251,.336,.802,.247,'#b3ccd6')
   }
  })
 }
 const log=luggage(true),decoy=luggage(false)
 decoy.scale.set(1.08,.73,1)
 return {log,decoy,collect:retrieval(root)}
}
function landing(root,glow){
 const team=[],debris=[]
 build(root,(box,b)=>{
  for(let j=0;j<21;j++){
   const x=-12+.515*j,y=6.93,z=-106
   box(x,y,z,.513,.31,4,slate,10)
   if(j%4===0){
    box(x,y+.59,z+1.93,.078,1.39,.085,gold)
    box(x,y*.5,z,.241,y,.241,slate)
   }
  }
  for(const y of [7,7.57,8.14])box(-6.83,y,-104.07,10.71,.084,.092,gold)
  box(-6.83,6.76,-104.01,10.71,.24,.17,ink)
  for(let j=0;j<6;j++)box(-11+j*1.72,6.72,-103.86,1.21,.11,.09,hot,-2)
  b.add('generator',-8.71,7.093,-106)
  b.add('crate',-7.17,7.093,-106)
  box(-5.21,8.91,-107.87,8.34,3.65,.38,0x384753,8)
  for(let j=0;j<6;j++){
   box(-8.54+j*1.35,8.63,-107.61,1.26,2.01,.19,0xff9c4b,-2)
   glow(-8.54+j*1.35,8.63,-107.14,2.4,4,hot,.62)
  }
  box(-4.52,10.53,-106.13,10,.21,4.1,ink)
  for(let j=0;j<6;j++){
   const x=-8.54+j*1.35
   box(x,8.61,-107.49,1.29,.079,.081,0x40291d)
   box(x,8.65,-107.49,.068,2,.061,0x40291d)
   box(x,7.64,-107.37,1.36,.126,.34,0x374444)
   box(x,9.68,-107.37,1.36,.126,.34,0x8b5837)
   box(x,10.31,-104.33,.96,.07,.09,j%2?hot:cold,-2)
  }
  box(-6.92,6.52,-104.2,10.2,.23,.48,0x9fa6a4,21)
  for(let j=0;j<4;j++)box(-11.65+j*2.72,5.68,-104.69,.194,3.1,.16,steel,-1,0,-.79)

  // Jagged skylight remnants around the updraft.
  for(let i=0;i<13;i++){
   const z=-126.4-2*i
   box(-1+Math.sin(i),26,z,4.3,.24,1.79,steel,8,0,.14*i)
   box(12.4,26,z,4.18,.34,1.88,steel,8,.16,-.38*Math.cos(i))
   box(10.55,26.51,z,.18,.12,1.89,hot,-2)
   box(.63,26.51,z,.18,.12,1.89,cold,-2)
  }
  box(5.11,26,-126.5,13,.5,.92,gold)
  box(5.11,26,-151.32,13,.5,.92,gold)
  b.add('antenna',-7,26,-139)
 })
 for(let j=0;j<3;j++){
  const person=actor('worker',false)
  person.position.set(-5.73+j*1.83,7.092,-105.13-.45*(j%2))
  root.add(person);team.push(person)
 }
 const alarm=build(root,box=>box(-5.2,10.66,-104.43,6.4,.177,.16,0x75ffcd,-2))
 for(let i=0;i<17;i++){
  const wood=i%3===1
  const z=i<9?-92+3.12*i:43+(i-9)*5.8
  const x=(i%2?1:-1)*(i<9?1+rand(i,2)*4:4+rand(i,2)*2)
  const o=mount(root.parent,wood?'pallet':'drum',x,0,z)
  debris.push({o,x,z,wood})
 }
 return {team,alarm,debris}
}
function flood(root,fx){
 const width=compact()?38:66,depth=compact()?11:18
 const g=new T.PlaneGeometry(26,12,width,depth).rotateX(-pi/2)
 const p=g.attributes.position,colors=[]
 for(let j=0;j<p.count;j++){
  const d=p.getZ(j)
  colors.push(...new T.Color(d>-.6&&d<1.1?0xd5f9ff:d>1?0x1c708d:0x38809e).toArray())
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const wave=local(new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})))
 root.add(wave)
 const spray=mist(wave,fx,2)
 for(let i=0;i<72;i++)spray.add(rand(i,427)*20-10,1.5,rand(282,i)*2-1,2.5,3.64,0xd2ecf3,.97,2.76)
 spray.end()
 return (t,k)=>{
  const z=-126+(t-21)*13.7
  fx.front.value=z
  wave.visible=t>=20.5&&t<25
  if(!wave.visible)return
  wave.position.z=z
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),d=p.getZ(i)
   const h=2.31+Math.sin(x*1.46+t*4*k)*.41+.45*Math.sin(i+t*7*k)
   p.setY(i,h*Math.exp(-.098*d*d* (d>0?3:1))-.08)
  }
  p.needsUpdate=true
 }
}
// Nonuniform cubic Hermite, harmonic slopes keep the camera inside the
// measured clearance of each doorway even when it changes speed suddenly.
// t, x, y, z, heading right, elevation, bank, vertical FOV.
function path(side){
 return [
  [0,13,46,153,-19,-22,8,64],[1,-.3,35,128,-15,-29,15,70],
  [1.86,-8.4,21,107,2,-30,-11,76],[2.9,-6,4.2,84,15,-8,-17,77],
  [3.8,.2,1.8,67,6,5,6,72],[4.85,3,3.13,49,-4,9,9,66],
  [6.09,0,8.7,32,0,6,0,60],[7.5,0,11.62,15,0,-2,0,61],
  [7.96,side*2,11.31,6.63,7*side,-1,-13*side,73],[8.34,side*3.2,11,0,0,0,5*side,79],
  [8.78,side*3.2,10.96,-10,-4*side,-8,8*side,77],[9.34,side*1.88,8.72,-20,-11*side,-16,14*side,69],
  [10,side*.62,6.92,-24.88,0,0,3*side,53],[11,-.51,6.45,-25.69,0,0,-3,46],
  [12,-1.08,6.25,-26.32,0,0,-2,45],[13.4,-.25,6.77,-26.39,0,0,1,47],
  [14.46,.74,6.74,-26.11,0,0,3,52],[14.91,2.86,4.59,-29.81,-1,-15,-8,67],
  [15.3,3.11,1.35,-36.88,-8,-6,13,78],[15.61,1.97,.76,-43.91,-6,5,9,72],
  [16,1.21,1.76,-48.43,0,0,2,49],[16.8,.57,1.83,-49.52,0,0,-2,43],
  [17.91,.18,1.46,-49.77,0,0,-3,43],[19.32,1.24,1.97,-49.88,0,0,1,45],
  [20.51,1.68,2.01,-49.69,0,0,3,47],[21.13,1.22,2.29,-52.5,-12,-3,13,67],
  [21.93,-2.3,1.04,-63.5,-6,-1,11,76],[22.74,-3.91,1.38,-78,2,5,-6,72],
  [23.4,-2.8,3.82,-89,-2,9,-12,72],[24.1,-.61,7.5,-99,-24,5,-5,67],
  [24.45,.76,9.22,-104,-28,1,-3,69],[25,2.87,11.6,-113,4,16,-19,73],
  [25.85,5.5,17.2,-129,1,32,-7,72],[26.61,5.8,24.3,-138,-2,34,8,73],
  [27.26,4.6,32,-145,-8,7,14,72],[28,.9,39,-156,-14,-11,15,69],
  [29,-8.74,44,-170,-5,-22,-6,65],[30,-13,45,-185,12,-17,-13,64]
 ]
}
const left=path(-1),right=path(1)
function view(c,aspect,t,side,k){
 const a=side===1?right:left
 let i=1
 while(i<a.length-1&&a[i][0]<t)i++
 const A=a[Math.max(0,i-2)],B=a[i-1],C=a[i],D=a[Math.min(i+1,a.length-1)]
 const dt=C[0]-B[0],u=clamp((t-B[0])/dt)
 const slope=(a,b)=>a*b<=0?0:2*a*b/(a+b)
 const sample=j=>{
  const m=(C[j]-B[j])/dt
  const p=B[0]===7.5&&[1,4,6].includes(j)?0:A===B?m:slope((B[j]-A[j])/(B[0]-A[0]),m)
  const q=C[0]===7.5&&[1,4,6].includes(j)?0:C===D?m:slope(m,(D[j]-C[j])/(D[0]-C[0]))
  return B[j]+(C[j]-B[j])*ease(u)+dt*u*(1-u)*((1-u)*p-u*q)
 }
 const pos=c.position.set(sample(1),sample(2)+.018*k*Math.sin(t*7.1),sample(3))
 const breaker=ease((t-9.34)/.62)*ease((14.98-t)/.49)
 const belt=ease((t-15.61)/.38)*ease((21.11-t)/.605)
 const fork=ease((t-3.7)/1.61)*ease((8.24-t)/.74)
 const target=new V(1,1.27,-51.79)
 if(breaker)target.set(0,6.62,-27.7)
 const aim=breaker+belt,d=target.distanceTo(pos)
 // Release the gimbal before passing the subject. Bounded tracking avoids
 // turning to look back as the aircraft accelerates past the platform.
 const yaw=sample(4)*rad*(1-aim)+clamp(Math.atan2(target.x-pos.x,pos.z-target.z),-.44,.62)*aim
 const pitch=sample(5)*rad*(1-aim)+clamp(Math.asin((target.y-pos.y)/d),-.41,.22)*aim
 c.rotation.set(pitch,-yaw,sample(6)*rad*k,'YXZ')
 c.aspect=aspect
 const tan=Math.tan(sample(7)*rad/2)
 const forkWidth=Math.min(.67,6.46/Math.max(9,pos.z))*fork
 const travel=Math.max(tan*(1+clamp(1-aspect)*.53),forkWidth/aspect)
 const close=Math.max(tan,.493/aspect)
 const cases=Math.max(tan,Math.max(.53,1.87/Math.max(2.26,d))/aspect)
 c.fov=2/rad*(Math.atan(travel)*(1-aim)+Math.atan(close)*breaker+Math.atan(cases)*belt)
 c.updateProjectionMatrix();c.updateMatrixWorld()
}
// A late pickup can coincide with the start of the exit bank. Hover
// until the load clears the belt, then rejoin the path before the gallery.
// Both actions and the flood still run on the original clock.
function pickupView(c,aspect,t,side,k,grab){
 const age=grab==null?-1:t-grab
 if(age<0||age>1.92)return view(c,aspect,t,side,k)
 const hold=ease((grab-19.54)/.9)*ease((1.92-age)/1.16)
 view(c,aspect,t-Math.min(age,.69)*hold,side,k)
 c.position.y+=.52*ease(age/.6)*ease((1.61-age)/.77)
 c.updateMatrixWorld()
}
function setup(w){
 const scene=new T.Scene(),c=new T.PerspectiveCamera(60,1,.047,460)
 scene.background=new T.Color(0x7897ae);scene.fog=new T.FogExp2(scene.background,.01)
 const sun=at(new T.DirectionalLight(0xffe1b4,2.27),7,13,-3)
 const skyLight=new T.HemisphereLight(0xe2f6ff,0x84a4bd,1.6)
 const beam=new T.PointLight(0xe2f8ff,12,11)
 const fire=new T.PointLight(0xff4e11,60,14)
 scene.add(sun,skyLight,beam,fire)
 const fx={
  ...reflectionUniforms(),tick:{value:0},flash:{value:0},inside:{value:0},front:{value:-160},
  grain:{value:noise},water:{value:new T.Color(0x063954)},haze:{value:scene.background}
 }
 const smoke=mist(scene,fx,0),glow=mist(scene,fx,1)
 const outside=new T.Group(),interior=new T.Group(),entrance=new T.Group()
 scene.add(outside,interior,entrance)
 const horizon=yard(outside,smoke.add,glow.add)
 intake(entrance,glow.add)
 const rotors=hall(interior,glow.add,smoke.add)
 const controls=new T.Group(),belt=new T.Group(),balcony=new T.Group()
 interior.add(controls,belt,balcony)
 const controlRoom=control(controls,glow.add),cases=conveyor(belt)
 const workers=landing(balcony,glow.add)
 const surge=flood(interior,fx)
 const fires=[
   [7.88,13,98,5.8],[-6.62,2.58,53,3.37],[7,10.2,2,3.61],
   [-.8,7.58,-28.04,.89],[5.49,7,-37,2.69],[-6,1.56,-56.41,2.71],
   [4.5,3.25,-66,3.62],[-6.24,2.87,-88,3.7],[7.1,6.65,-102.32,3.46],
   [-3.76,16.45,-135,3.79],[-9,27,-151,5.4],[14,45,-216,5.19]
 ].map(([x,y,z,r],i)=>{
   const cloud=mist(scene,fx,1),sparks=arc(scene,x,y,z,r)
   for(let j=0;j<10;j++){
    smoke.add(x,y,z,r*1.7,r*1.64,0x141820,.93,r*4.11)
    cloud.add(x+(rand(i,j)-.5)*r,y-r*.34,z,r*.9,r*1.7,j%3?hot:0xffcc4b,.97,r*1.46)
   }
   cloud.add(x,y,z+.15,r*4.6,r*4.6,hot,.73)
   cloud.add(x,y,z+.1,r*2.23,r*.24,0xffd594,.96)
   return {pos:new V(x,y,z),r,sparks,flare:cloud.end()}
 })
 smoke.end();glow.end()
 const weatherFx=weather(scene,fx)
 if(!compact()&&w.r?.isWebGLRenderer)reflectedHall(scene)
 const mirror=lookingGlass(w,scene,c,weatherFx.water,fx)
 if(w.r?.software)weatherFx.sky.visible=false
 return {mirror,horizon,controls,balcony,belt,owner:w.scene,scene,c,skyLight,sun,beam,fire,fx,entrance,outside,interior,rotors,fires,controlRoom,cases,workers,surge,...weatherFx}
}
const outdoors=new T.Color(0x849dac),indoors=new T.Color(0x1d3543)
function animate(r,s,k,quality){
 const {c,scene,fx,beam,fire,skyLight,sun,sky,rain,water,controlRoom,cases,workers}=r
 const {travel:t,age}=millShot(s),off=s.at?.[0],grab=s.at?.[5]
 const handle=off==null?0:Math.max(0,t-off)
 const down=ease(handle/.414)
 const inside=ease((t-8.24)/.55)*ease((27.1-t)/1.28)
 const flash=k*(Math.exp(-(((t-1.11)/.13)**2))+.74*Math.exp(-(((t-5.33)/.21)**2))+Math.exp(-(((t-27.81)/.19)**2)))
 fx.inside.value=inside;fx.tick.value=t*(.38+.62*k);fx.flash.value=flash
 scene.background.copy(outdoors).lerp(indoors,inside)
 scene.fog.color.copy(scene.background);scene.fog.density=.0096+inside*.019
 // Visibility follows hard occlusion by the intake, service platforms
 // and solid wall. Preserve every active target through its full window.
 r.controls.visible=t>7.94&&t<15.21
 r.belt.visible=t>8.56&&t<21.39
 r.balcony.visible=t>14.45
 r.horizon.visible=t>25.74
 r.outside.visible=t<8.41||t>25.74
 r.entrance.visible=t<9.5;r.interior.visible=t>6.35&&t<27.8
 sky.position.copy(c.position)
 rain.visible=k>0&&inside<.98&&quality!==1
 rain.material.opacity=.29*(1-inside);rain.position.copy(c.position);rain.position.y-=t*16%8
 skyLight.intensity=1.63-inside*.85+flash*.84
 sun.intensity=2.28-inside*1.55+flash*2.9
 beam.position.copy(c.position);beam.position.y+=.36
 beam.intensity=8+inside*5
 r.surge(t,k)
 water.position.y=1.46*ease((t-23)/3.6)
 for(let i=0;i<r.rotors.length;i++){
  const stop=i<2&&off!=null?Math.max(t-off,0):0
  r.rotors[i].rotation.z=(t-stop+.63*(1-Math.exp(-stop/.63)))*(.54+k*1.09)*(i%2?1:-1)
 }
 let min=Infinity
 for(const [i,{pos,r:radius,sparks,flare}] of r.fires.entries()){
  const d=c.position.distanceTo(pos)
  const active=d<62&&(i!==3||down<.49)
  flare.visible=active
  const flicker=.86+k*.14*Math.sin(23*t+i)
  sparks(t,active?flicker:0)
  if(active&&d/radius<min){
   min=d/radius;fire.position.copy(pos);fire.position.z+=radius*.36
   fire.intensity=radius*radius*12*flicker
  }
 }
 if(min===Infinity)fire.intensity=0
 // The insulated grip springs against a lower stop. Reduced motion
 // preserves the state change and skips the brief mechanical rebound.
 const after=Math.max(0,handle-.414)
 const bounce=k*.119*Math.sin(after*37)*Math.exp(-after*13)
 controlRoom.lever.rotation.x=.27+2.63*down-bounce
 controlRoom.grip.material.emissiveIntensity=.84-.76*down
 controlRoom.tell.visible=down>.74
 controlRoom.mark.visible=down<.45;controlRoom.indicator.visible=down>=.45
 const side=rand(s.seed,28)<.5?-1:1
 cases.decoy.position.set(1-side*.754,.86,-52)
 cases.log.position.set(1+side*.754,.86,-52)
 cases.collect(c,cases.log,side,grab==null?-1:t-grab,k)
 const warn=s.record?.[6]===0&&s.t>=23
 workers.alarm.visible=warn
 for(const [i,{o,x,z,wood}] of workers.debris.entries()){
  const age=t-(z>0?4:22),a=.092*k*Math.sin(t*4+i)
  const drift=Math.min(4,Math.max(-4,age))
  const bob=z<0?1.8*Math.exp(-.19*(z-fx.front.value)**2):0
  o.position.set(x+.54*drift,water.position.y+a+(wood?-.052:.12)+bob,z+drift*.44)
  o.rotation.set(wood?a:1.51+a,i+.36*drift,wood?a:.31+a*2)
 }
 const clock=s.t<23?s.t:23+(Math.min(s.t,s.at?.[7]??28)-23)+age
 for(const [i,p] of workers.team.entries()){
  // Only the foreman answers the radio. The rear worker checks the
  // water over his right shoulder before sprinting to close the gap.
  const a=age-(warn?0:.61)-[.49,.68,.95][i]
  const signal=i===0&&warn?ease(age/.23)*(1-ease((age-.47)/.41)):0
  const glance=i===2?ease((a+.49)/.31)*(1-ease((a-.21)/.32)):0
  const turn=ease((a+.32)/.55)
  const speed=[2.18,2.45,3.06][i],run=Math.max(0,a)
  const distance=Math.min(4.72,speed*(run<.34?run*run/.68:run-.17))
  const walk=ease(run/.29)*ease((4.72-distance)/.32)
  p.position.x=-5.73+i*1.83-distance
  p.rotation.y=(.48-i*.18)*(1-turn)-turn*1.571
  p.visible=c.position.z<-56&&c.position.z>-109
  if(!p.visible)continue
  const reach={}
  for(const d of sides){
   const swing=d*Math.cos(distance*pi/.57)
   reach[d]=[d*.28,1.13+.14*swing,.26+.20*swing,walk]
  }
  if(signal)reach[1]=[.44+.13*Math.sin(8*clock),1.79,.22,signal]
  perform(p,clock,{seed:i*1.06,nod:.054*Math.sin(4*clock)-.15*signal+.13*glance,
   lean:(.16+.05*i)*walk,look:.18*Math.sin(clock*1.9)+1.08*glance,twist:.55*glance,
   walk,distance,reach})
 }
}
function target(object,x,y,z,side=1){return {object,focus:object.localToWorld(new V(x,y,z)),side}}
export function mill(w,s,id){
 if(!w.tour||w.tour.owner!==w.scene)w.tour=setup(w)
 const r=w.cut=w.tour,k=w.opt.reduce?0:1
 pickupView(r.c,w.c.aspect,millShot(s).travel,s.routes?.[0],k,s.at?.[5])
 animate(r,s,k,w.opt.quality)
 r.scene.updateMatrixWorld();r.mirror(s.t,r.c.position.z>-127&&Math.abs(r.c.position.z+26)>2.1);w.r?.render(r.scene,r.c)
 if(s.done?.[id])return []
 if(id===0)return [target(r.controlRoom.lever,0,.426,.119)]
 if(id===5)return [target(r.cases.log,0,.251,.336),target(r.cases.decoy,0,.251,.336,0)]
 return []
}
