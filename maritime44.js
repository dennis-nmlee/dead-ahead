import {radiance,power} from './stream45.js?v=45'
// Senda, 44 m car / passenger ferry. Coordinates are metres, bow toward +X.
// The waterline sits at y=0 and the promenade at 3.3. One indexed batch
// carries the fixed outfitting, deckhouse glazing and formed hull plates.
import * as T from './three.js'
import {prop} from './graphics.js?v=45'
const {PI:pi,cos,sin}=Math,V=T.Vector3,M=T.Matrix4
const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,8,1,true)
const circle=new T.CylinderGeometry(1,1,1,16),orb=new T.SphereGeometry(1,12,7)
const cheapTube=new T.CylinderGeometry(1,1,1,5,1,true),cheapDisc=new T.CylinderGeometry(1,1,1,8),cheapOrb=new T.SphereGeometry(1,7,4)
const up=new V(0,1,0),tmp=new V(),p=new V(),n=new V(),a=new V(),b=new V(),m=new M(),nm=new T.Matrix3()
const ice=0xececdc,deck=0x708888,nickel=0x9caeb4,mid=0x536574,iron=0x182734,black=0x0b1820,
 blue=0x10445b,ochre=0xe5a350,red=0xc84923,light=0xffdfa5,smoke=0x3b5365
const sides=[-1,1],color=new T.Color()
function place(h,parent,g,material,x=0,y=0,z=0){
 const o=new T.Mesh(g,material)
 o.position.set(x,y,z);parent.add(o);h.materials.add(material);o.userData.local=true
 return o
}
const waterline=0,glazing=1,lamp=2,plank=3,wall=4,metal=5,canvas=6,city=7
function paint(h){
 const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:35,specular:0x29343a,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>'senda-44-plate'
 mat.onBeforeCompile=s=>{
  s.uniforms.roomMap45=radiance;s.uniforms.roomPower45=power
  s.uniforms.sky44={value:new T.Color(h.palette[1])}
  s.uniforms.sun44={value:new T.Color(h.palette[2])}
  s.vertexShader='attribute float part; varying float part44; varying vec3 p44;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n part44=part;p44=position;')
  s.fragmentShader='uniform sampler2D roomMap45; uniform float roomPower45; varying float part44; varying vec3 p44; uniform vec3 sky44,sun44;\n'+s.fragmentShader.replace('#include <opaque_fragment>', `
   vec3 q=p44;
   vec3 E=normalize(vViewPosition);
   vec3 R=inverseTransformDirection(reflect(-E,normal),viewMatrix);
   float rim=pow(1.-clamp(dot(normal,E),0.,1.),3.);
   float shine=smoothstep(-.09,.4,R.y);
   vec3 reflected=mix(vec3(.033,.065,.085),mix(sky44,vec3(.08,.19,.32),.48),shine);
   float band=smoothstep(.0,.06,R.y)*(1.-smoothstep(.055,.19,R.y));
   if(roomPower45>.01){
    vec2 coord45=vec2(atan(R.z,R.x)*.15915494+.5,asin(clamp(R.y,-1.,1.))*.31830989+.5);
    vec3 c45=textureLod(roomMap45,coord45,2.1).rgb;
    c45*=c45;
    reflected=mix(reflected,min(vec3(1.3),c45/max(1.-c45,vec3(.09))),roomPower45*.54);
   }
   reflected+=band*sun44*.34;
   float run=q.x+q.z;
   float streak=.44*sin(run*17.)+.17*sin(run*79.)+.39*sin(run*4.9);
   float dent=sin(dot(q,vec3(2.7,3.4,5.5)))*.029+streak*.033;
   vec2 weld=vec2(run/3.26,q.y/1.02);
   vec2 w=max(fwidth(weld),vec2(.0001));
   vec2 seams=1.-smoothstep(vec2(0.),w*.76+.001,abs(fract(weld+.5)-.5));
   float line=max(seams.x,seams.y)*(1.-smoothstep(.025,.11,max(w.x,w.y)));
   if(part44<.5){
    float wet=1.-smoothstep(.15,.97+streak*.21,q.y);
    float scale45=1.-smoothstep(.015,.092,fwidth(run));
    float pin45=abs(fract(.307*run)-.5);
    float scuff45=scale45*smoothstep(.31,.7,streak)*(1.-smoothstep(.001,.13,pin45));
    float chine45=1.-smoothstep(.01,.25,abs(q.y+.064*streak-.33));
    outgoingLight=mix(outgoingLight,vec3(.125,.077,.036),.44*scuff45+.21*chine45);
    reflected+=wet*vec3(.027,.047,.061)*(.35+.65*cos(17.*q.y+3.*streak+6.*R.x));
    outgoingLight*=vec3(.74,.79,.89)+smoothstep(.4,3.,q.y)*.36+dent-.14*line;
    outgoingLight=mix(outgoingLight,reflected,.034+wet*.11+rim*.22);
    outgoingLight+=vec3(.018,.03,.031)*(1.-smoothstep(.016,.71,q.y));
   }else if(part44<1.5){
    float height=fract((q.y-3.3)/2.75);
    float blinds=smoothstep(.68,.73,height)*.28;
    float room=smoothstep(.7,.78,height)*(1.-smoothstep(.78,.84,height));
    float lit=smoothstep(.3,.52,diffuseColor.r);
    float frames=smoothstep(.13,.19,fract(2.9*R.x+q.x*.12));
    float interior=.45+.41*smoothstep(.2,.64,height)+blinds;
    // A recessed wall slides behind the windows as the eye crosses.
    float u=q.x-.48*R.x;
    float glass44=abs(fract(u*.68)-.5);
    float chair=(1.-smoothstep(.05,.16,glass44))*(1.-smoothstep(.52,.56,height));
    float curtain=smoothstep(.31,.5,glass44)*(.54+.27*cos(u*56.));
    interior*=1.-.44*chair-.37*curtain;
    room*=smoothstep(.1,.16,fract(u*.68))*(1.-smoothstep(.78,.85,fract(u*.68)));
    outgoingLight=diffuseColor.rgb*interior+lit*room*vec3(.8,.55,.18);
    outgoingLight=mix(outgoingLight,reflected*(.42+.55*frames),.29+rim*.57);
    outgoingLight+=vec3(.22,.29,.33)*max(0.,shine-.2)*.21;
   }else if(part44<2.5){
    outgoingLight=diffuseColor.rgb*1.53;
   }else if(part44<3.5){
    float slit=abs(fract(q.z*4.)-.5);
    float edge=1.-smoothstep(0.,.011+fwidth(q.z)*3.,slit);
    outgoingLight*=.8+dent-.21*edge*(1.-smoothstep(.02,.09,fwidth(q.z)));
   }else if(part44<4.5){
    float e=fract((q.y-3.3)/2.75);
    float ao=.65+.38*smoothstep(0.,.31,e)-.29*smoothstep(.74,.95,e);
    outgoingLight*=ao+.018*streak-.08*line;
    outgoingLight+=vec3(.055,.079,.089)*(.4+.46*sin(1.13*q.x+1.5*q.y));
   }else if(part44<5.5){
    outgoingLight+=reflected*(.25+.47*rim);
   }else if(part44<6.5){
    outgoingLight*=.9+dent-.09*line;
   }else{
    vec2 uv=vec2((q.x+q.z)*.55,q.y*.346);
    vec2 f=fract(uv);
    vec2 cell=floor(uv);
    float random=fract(sin(dot(cell,vec2(11.33,26.4)))*909.8);
    float glass=smoothstep(.06,.14,f.x)*(1.-smoothstep(.84,.88,f.x))*smoothstep(.22,.33,f.y)*(1.-smoothstep(.84,.9,f.y));
    outgoingLight=mix(outgoingLight*.68,mix(vec3(.038,.067,.103)+reflected*.14,vec3(.72,.46,.23),smoothstep(.82,.97,random)),glass);
   }
   #include <opaque_fragment>`)
 }
 return mat
}
class Yard{
 constructor(soft=false){this.soft=soft;this.pos=[];this.norm=[];this.col=[];this.parts=[];this.idx=[]}
 push(v,N,kind){
  this.pos.push(v.x,v.y,v.z);this.norm.push(N.x,N.y,N.z)
  this.col.push(color.r,color.g,color.b);this.parts.push(kind)
 }
 shape(g,hex,kind){
  const {position:P,normal:N}=g.attributes,k=this.parts.length
  nm.getNormalMatrix(m);color.set(hex)
  for(let j=0;j<P.count;j++)this.push(p.fromBufferAttribute(P,j).applyMatrix4(m),n.fromBufferAttribute(N,j).applyNormalMatrix(nm),kind)
  for(let j=0;j<g.index.count;j++)this.idx.push(k+g.index.array[j])
 }
 box(x,y,z,w,h,d,c,k=wall,yaw=0,roll=0){
  m.makeRotationFromEuler(new T.Euler(0,yaw,roll)).scale(tmp.set(w,h,d)).setPosition(x,y,z)
  this.shape(cube,c,k)
 }
 ball(x,y,z,w,h,d,c,k=metal){
  m.makeScale(w,h,d).setPosition(x,y,z);this.shape(this.soft?cheapOrb:orb,c,k)
 }
 pipe(x,y,z,X,Y,Z,r,c,k=metal,capped=false){
  tmp.set(X-x,Y-y,Z-z);const d=tmp.length()
  m.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,tmp.normalize())).scale(tmp.set(r,d,r)).setPosition((x+X)/2,(y+Y)/2,(z+Z)/2)
  this.shape(this.soft?(capped?cheapDisc:cheapTube):capped?circle:tube,c,k)
 }
 face(A,B,C,D,c,k){
  const i=this.parts.length
  a.fromArray(B).sub(tmp.fromArray(A));b.fromArray(C).sub(tmp)
  n.crossVectors(a,b).normalize();color.set(c)
  for(const v of D?[A,B,C,D]:[A,B,C])this.push(p.fromArray(v),n,k)
  this.idx.push(i,i+1,i+2)
  if(D)this.idx.push(i,i+2,i+3)
 }
 loft(low,high,c,kind=wall,lid=false){
  const center=high.reduce((a,v)=>[a[0]+v[0]/high.length,v[1],a[2]+v[2]/high.length],[0,0,0])
  for(let i=0;i<low.length;i++){
   const j=(i+1)%low.length
   this.face(low[i],high[i],high[j],low[j],c,kind)
   if(lid)this.face(center,high[j],high[i],null,deck,plank)
  }
 }
 emit(h,parent,name){
  const g=new T.BufferGeometry()
  for(const [key,arr] of [['position',this.pos],['normal',this.norm],['color',this.col],['part',this.parts]])g.setAttribute(key,new T.Float32BufferAttribute(arr,key==='part'?1:3))
  g.setIndex(this.idx);g.computeBoundingSphere()
  const o=place(h,parent,g,h.paint??=paint(h));o.name=name;return o
 }
}
// Four sampled arcs meet long flat plate runs amidships.
function oval(x,y,z,w,d,r,steps=4){
 const out=[]
 for(const [i,s,t] of [[0,1,1],[1,-1,1],[2,-1,-1],[3,1,-1]]){
  for(let j=0;j<=steps;j++){
   const a=(i+j/steps)*pi/2
   out.push([x+s*(w/2-r)+r*cos(a),y,z+t*(d/2-r)+r*sin(a)])
  }
 }
 return out
}
function hull(b){
 const stations=[[-21,3.32],[-20.84,4.04],[-20.46,4.57],[-19.62,4.96],[-18.3,5.22],[-15,5.39],[-11.4,5.46],[8,5.46],[11,5.4],[13,5.28],[15,4.98],[16.8,4.49],[18.6,3.78],[20.2,2.75],[21.66,1.41],[22.8,.22]]
 const curve=(y,k)=>sides.flatMap(s=>(s===1?[...stations].reverse():stations).map(([x,z])=>[x*(.77+.23*k),y,z*k*s]))
 let ring=curve(-.9,.82)
 for(const [y,k,c] of [[.34,.904,0x99372a],[.48,.92,iron],[.62,.94,0x526a79],[2.3,.989,blue],[2.42,.994,ochre],[2.56,.993,blue],[2.62,1.003,black],[2.72,1.003,iron],[2.78,.995,nickel],[3.23,1,ice],[3.3,1.002,mid]]){
  const hi=curve(y,k);b.loft(ring,hi,c,waterline,y===3.3);ring=hi
 }
 for(const d of sides){
  for(let j=0;j<15;j+=b.soft?2:1){
   const x=-15+j*1.91
   if(x>2&&x<8)continue
   const z=5.30-.011*Math.pow(Math.max(0,Math.abs(x+1)-11),2)
   b.pipe(x,1.93,d*(z-.095),x,1.93,d*(z+.08),.268,nickel,metal,true)
   b.pipe(x,1.93,d*(z+.08),x,1.93,d*(z+.11),.208,black,glazing,true)
  }
  for(const [x,z] of [[11,5.26],[-15,5.26]]){
   b.box(x,3.31,z*d,1.27,.13,.36,iron)
   for(const k of sides)b.pipe(x+k*.39,3.31,z*d,x+k*.39,3.51,z*d,.1,iron,metal,true)
  }
  for(let k=0;k<2;k++){
   const x=19.72+k*.059,y=2.15,z=(3.06+k*.047)*d
   b.pipe(x-.31,y,z-.32*d,x+.06,y,z+.08*d,k?.207:.299,k?black:mid,wall,true)
  }
 }
}
// Tapered wheelhouse and rounded corners. The visible glass ends at the
// structural pillars, leaving an actual overhanging roof and external walkways.
function accommodation(b,i,x,w,d){
 const y=3.3+i*2.75,top=i===2,half=d/2,fore=x+w/2,aft=x-w/2
 const corners=top?.98:.78
 let ring=oval(x,y,0,w,d,corners)
 for(const [a,offset,c,k] of [[.13,.045,mid,metal],[.2,0,ice,wall],[.91,0,ice,wall],[1.07,.05,blue,wall],[2.31,top?.53:.05,smoke,glazing],[2.44,top?.55:.08,iron,wall],[2.49,.51,mid,metal],[2.68,.61,ice,wall],[2.75,.63,blue,wall]]){
  const next=oval(x,y+a,0,w+offset,d+offset,corners)
  b.loft(ring,next,c,k,a===2.75);ring=next
 }
 const count=Math.round((w-2*corners)/1.52),span=(w-2*corners)/count
 for(const s of sides){
  for(let j=0;j<=count;j++){
   const X=aft+corners+j*span
   b.pipe(X,y+1,s*(half+.04),X,y+2.44,s*(half+(top?.30:.04)),.055,ice)
   if(j<count&&!top){
    const lamp=(j+2*i)%7===2||(j+i)%11===3
    const door=j===3||j===count-2
    if(door){
     const u=X+span*.5
     b.box(u,y+1.15,(half+.073)*s,1.04,2.28,.12,mid)
     b.box(u,y+1.14,(half+.144)*s,.92,2.17,.045,ice)
     b.pipe(u,y+1.61,(half+.17)*s,u,y+1.61,(half+.2)*s,.268,iron,glazing,true)
     b.box(u-.3,y+1,(half+.22)*s,.2,.043,.074,iron)
     b.box(u,y+2.27,(half+.19)*s,.58,.068,.1,light,2)
    }else{
     b.box(X+span*.5,y+1.69,(half+.031)*s,span-.114,1.22,.034,lamp?0xf1ab62:0x2e485a,glazing)
     if(j%3===2)b.box(X+span*.52,y+1.69,(half+.073)*s,.037,1.23,.054,iron)
    }
   }
  }
  const windows=top?5:6
  for(let j=0;j<=windows;j++){
   const z=-half+corners+j*(d-2*corners)/windows
   const X=s===1?fore:aft
   b.pipe(X+s*.04,y+1,z,X+s*(top?.31:.055),y+2.46,z,.062,ice)
   if(top&&s===1&&j<windows)b.pipe(X+.34,y+2.31,z+.13,X+.18,y+1.36,z+.68,.026,black)
  }
 }
}
function rescueBoat(b,x,d){
 const z=d*4.42
 let ring=oval(x,6.47,z,3.75,.76,.36)
 for(const [y,w,W,c] of [[6.93,5.04,1.25,red],[7.1,5.14,1.31,0xf37130],[7.16,5.18,1.32,iron],[7.71,4.17,1.21,0xfc7028],[7.98,3.71,.89,0xeb631c]]){
  const next=oval(x,y,z,w,W,W*.48)
  b.loft(ring,next,c,canvas,y===7.98);ring=next
 }
 for(const k of sides){
  const X=x+k*1.46
  b.pipe(X,6.05,z-.67*d,X,8.08,z-.67*d,.076,mid)
  b.pipe(X,8.08,z-.67*d,X,8.36,z+.25*d,.068,mid)
  b.pipe(X,8.33,z,X,7.97,z,.034,iron)
  b.pipe(X,7.99,z+.44*d,X,7.2,z+.69*d,.045,ice)
  b.pipe(X,7.2,z+.69*d,X,6.53,z+.46*d,.045,mid)
 }
 for(let j=-2;j<=2;j++)b.box(x+j*.54,7.48,z+.639*d,.37,.19,.041,j===0?light:iron,glazing)
}
function roof(b){
 for(const s of sides){
  const z=s*1.52
  let ring=oval(-7,8.8,z,3.6,1.92,.86)
  for(const [x,y,w,c] of [[-7.4,10.51,3.32,blue],[-7.55,11.12,3.28,ochre],[-7.63,11.38,3.23,ice],[-7.76,12.1,3.16,blue],[-7.8,12.32,3.2,iron]]){
   const next=oval(x,y,z,w,1.81,.81)
   b.loft(ring,next,c,metal,y===12.32);ring=next
  }
  for(let j=0;j<2&&!b.soft;j++){
   b.pipe(-8.43+j*1.28,12.22,z,-8.47+j*1.28,12.64,z,.48,iron,wall,true)
   b.pipe(-8.47+j*1.28,12.65,z,-8.47+j*1.28,12.66,z,.38,black,wall,true)
  }
  for(let j=0;j<6&&!b.soft;j++)b.box(-7.48,9.42+.14*j,z+.94*s,1.92,.072,.089,iron)
  const Z=s*2.19
  b.pipe(8,11.53,Z,8,12.3,Z,.27,nickel,metal,true)
  b.ball(8,12.52,Z,.52,.59,.52,ice)
  b.pipe(10.04,11.53,s*3.08,10.04,12.27,s*3.08,.037,nickel)
  b.ball(10.04,12.3,s*3.08,.132,.135,.132,s>0?0x1dff8f:0xf12327,lamp)
  b.pipe(6.1,15.82,0,3.9,11.54,2.68*s,.024,mid)
  b.pipe(6.1,15.82,0,10.8,11.54,2.48*s,.024,mid)
  b.pipe(5.86,13.41,2.55*s,5.86,15.21,2.55*s,.036,nickel)
  b.pipe(6,12.28,0,5.86,13.41,2.55*s,.058,nickel)
 }
 b.pipe(6.04,11.55,0,6.04,16.46,0,.119,nickel)
 for(let j=0;j<3;j++)b.pipe(6,13.41+j*.93,-2.58+j*.52,6,13.41+j*.93,2.58-j*.52,.056,mid)
 b.pipe(6,15.23,0,-7.51,12.21,0,.013,mid)
 b.pipe(6,15.23,0,20.78,6.81,0,.018,mid)
 b.ball(6.04,16.41,0,.13,.16,.13,light,lamp)
 b.pipe(9,11.54,0,9,12.47,0,.24,ice,metal,true)
 for(let j=0;j<3&&!b.soft;j++){
  b.box(-3.1+1.72*j,9.21,0,1.53,.84,3.91,mid)
  for(const d of sides)for(let i=0;i<4;i++)b.box(-3.1+1.72*j,8.98+.146*i,1.97*d,1.38,.06,.086,iron)
 }
}
function promenade(b){
 for(const s of sides){
  for(const [x0,x1,y,z] of [[-19,14,3.3,5.09],[-16.86,13.25,6.05,4.31],[-10.7,12.96,8.8,3.82]]){
   const n=Math.ceil((x1-x0)/(b.soft?1.68:1))
   for(let j=0;j<=n;j++){
    const x=x0+j*(x1-x0)/n
    if(x< -4&&y===6.05)continue
    b.box(x,y+.51,z*s,.045,1.02,.045,nickel,metal)
   }
   for(const h of b.soft?[.51,1]:[.41,.69,1]){
    const X=y===6.05?-4:x0
    b.box((X+x1)*.5,y+h,z*s,x1-X,.042,.047,h===1?ice:nickel,metal)
   }
  }
  // Rear stairs end at the outboard edge of each upper deck. Both
  // stringers carry the treads, with the handrail outside the clear width.
  for(const [X,Y,Z] of [[-19.96,3.3,2.96],[-13.74,6.05,1.88]]){
   for(let j=1;j<=11;j++)b.box(X+j*.251,Y+j*.247,Z*s,.261,.063,.88,nickel)
   for(const k of sides){
    const z=Z*s+k*.42
    b.pipe(X,Y,z,X+2.91,Y+2.71,z,.077,mid)
    b.pipe(X,Y+.91,z,X+2.91,Y+3.62,z,.033,nickel)
    for(let j=0;j<=2;j++)b.pipe(X+j*1.45,Y+j*1.35,z,X+j*1.45,Y+j*1.35+.91,z,.029,nickel)
   }
  }
  // Davit uprights and overhead wires tether the launch to the ship.
  for(const X of [-14.74,-11.82,-9.33,-6.41]){
   b.pipe(X,6.05,3.72*s,X,8.48,3.72*s,.085,ice)
   b.pipe(X,7.48,3.72*s,X,8.48,4.56*s,.055,mid)
   b.pipe(X,8.48,3.72*s,X,8.48,4.56*s,.07,ice)
   b.pipe(X,8.44,4.53*s,X,7.86,4.53*s,.031,iron)
  }
  for(let i=0;i<2;i++)rescueBoat(b,-13.28+i*5.41,s)
  const path=[[14,5.09],[15.5,4.79],[17.29,4.18],[18.67,3.54],[20.1,2.62],[21.5,1.3],[22.58,0]]
  for(let j=1;j<path.length;j++){
   const [x,z]=path[j],[X,Z]=path[j-1]
   b.pipe(x,3.28,z*s,x,4.34,z*s,.041,mid)
   for(const y of [3.77,4.08,4.33])b.pipe(x,y,z*s,X,y,Z*s,.03,nickel)
  }
  for(const x of [-14,-9,-5,1,6,11.64]){
   b.box(x,4.39,4.55*s,.115,2.12,.128,ice)
   b.pipe(x,5.45,4.55*s,x,5.9,4.26*s,.064,ice)
   b.box(x,5.6,4.62*s,.37,.17,.29,iron)
   b.box(x,5.54,4.67*s,.26,.081,.27,light,lamp)
  }
  for(const x of [12.17,-16.25]){
   b.pipe(x,6.04,3.9*s,x,8.61,3.9*s,.065,nickel)
   b.pipe(x-.09,7.48,3.92*s,x+.09,7.48,3.92*s,.1,ice)
  }
 }
 for(const x of [-19.93,18.24]){
  b.box(x,3.65,0,.9,.7,3.18,mid)
  for(const d of sides)for(let j=0;j<4;j++)b.box(x+.435*d,3.44+j*.138,0,.055,.068,2.86,iron)
 }
 b.pipe(20.78,3.29,0,20.78,6.91,0,.052,nickel)
 b.ball(20.78,6.92,0,.09,.09,.09,light,lamp)
 for(const x of [-20.49,13.17,-10.71])for(const y of b.soft?[.45,1]:[.39,.76,1]){
  const h=x===-20.49?3.3:8.8
  b.box(x,h+y,0,.047,.046,7.63,nickel)
  if(y===1)for(let j=-3;j<=3;j++)b.box(x,h+.5,j*1.14,.04,1,.046,mid)
 }
}
function lettering(h){
 if(typeof document==='undefined')return
 const mark=(width,height,x,y,z,text,w,font,rotation=0)=>{
  const c=document.createElement('canvas')
  c.width=width;c.height=height
  const brush=c.getContext('2d')
  if(h.soft){brush.fillStyle='#10445b';brush.fillRect(0,0,width,height)}
  brush.font=font;brush.fillStyle='#efefdf';brush.textAlign='center'
  brush.fillText(text,width/2,height*.79,width-8)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
  place(h,h.boat,new T.PlaneGeometry(w,w*height/width),mat,x,y,z).rotation.y=rotation
 }
 mark(512,96,4.96,1.57,5.418,'S E N D A',4.14,'bold 77px Arial')
 mark(512,78,-20.92,1.75,0,'S E N D A',3.97,'bold 67px Arial',-pi/2)
 mark(512,78,-20.86,1.17,0,'P O R T   O F   S E N D A',2.37,'bold 57px Arial',-pi/2)
}
export function buildFerry(h){
 const boat=h.boat=new T.Group(),b=new Yard(h.soft||h.coarse)
 h.scene.add(boat);boat.name='Senda ferry'
 hull(b)
 accommodation(b,0,-1.96,30.7,8.31)
 accommodation(b,1,1.31,23.64,7.12)
 accommodation(b,2,7.83,9.56,6.55)
 roof(b);promenade(b)
 b.emit(h,boat,'Plated hull, deckhouses, lifesaving and navigation gear')
 for(const [name,x,y,z,angle,scale] of [['winch',16.24,3.3,0,pi/2,.81],['mooring',19.71,3.3,1.01,pi/2,.7],['mooring',19.71,3.3,-1.01,pi/2,.7],['lifeRing',-13,4,5.14,0,.8],['lifeRing',10,4,5.14,0,.8]]){
  const o=prop(name);o.position.set(x,y,z);o.rotation.y=angle;o.scale.setScalar(scale);boat.add(o)
 }
 const radar=new Yard(h.soft||h.coarse)
 radar.box(0,0,0,2.98,.21,.29,ice,metal)
 radar.box(0,.14,0,2.69,.09,.21,nickel,metal)
 h.radar=radar.emit(h,boat,'Rotating navigation radar');h.radar.position.set(9,12.49,0)
 const g=new T.PlaneGeometry(1.58,.78,12,4)
 const attr=g.attributes.position
 for(let i=0;i<attr.count;i++){
  const t=(.79-attr.getX(i))/1.58
  attr.setY(i,attr.getY(i)*(1-.42*t)-.19*t*t)
 }
 h.flag=place(h,boat,g,new T.MeshLambertMaterial({color:0xff5c2f,side:T.DoubleSide}),19.98,6.26,0)
 lettering(h)
}
// Three lamp cells share one die-cast case and individual rain hoods.
// The same material colour that drives the control logic drives the
// LED matrix. The optical flare falls off towards the edge of each lens.
function fresnel(mat){
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 led;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n led=2.*uv-1.;')
  shader.fragmentShader='varying vec2 led;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float on=smoothstep(.08,.45,max(diffuseColor.r,diffuseColor.g));
   vec2 st=led*9.2;
   st.x+=mod(floor(st.y),2.)*.5;
   float bulbs=1.-smoothstep(.29,.42,length(fract(st)-.5));
   bulbs=mix(bulbs,.42,smoothstep(.21,.58,fwidth(st.x)));
   float r=length(led);
   float fresnel44=.5+.5*cos(122.*r);
   float rim=1.-smoothstep(.77,1.,r);
   float glass=smoothstep(.16,.8,led.y+.39*led.x);
   vec3 clr=diffuseColor.rgb;
   vec3 idle=clr*(.17+bulbs*.48+.11*fresnel44)+vec3(.041,.056,.067)*glass;
   vec3 lit44=clr*(.64+bulbs*.62+rim*.44+fresnel44*.075)+bulbs*bulbs*vec3(.32,.23,.21)*rim;
   outgoingLight=mix(idle,lit44,on)*(.51+.49*rim);
   outgoingLight+=.18*smoothstep(.77,1.,r)*glass;
   #include <opaque_fragment>`)
 }
 mat.customProgramCacheKey=()=>'senda-44-optics'
}
export function buildSignal(h){
 const b=new Yard(h.soft||h.coarse),g=h.pole=new T.Group();g.position.set(-8,2,9.05);h.scene.add(g)
 b.pipe(0,.05,0,0,5.02,0,.082,mid,metal,true)
 for(let j=0;j<3;j++){
  const y=j*.21
  b.pipe(0,y,0,0,y+.21,0,j===0?.27:.213,j===1?iron:ochre,metal,true)
 }
 for(const y of [.71,1.05,1.61,2.05,4.7])b.pipe(0,y,0,0,y+.07,0,.119,nickel,metal,true)
 b.box(-.115,1.38,-.022,.052,1.91,.059,black)
 b.box(0,3.39,-.04,.9,2.41,.35,mid,metal)
 b.box(0,3.39,-.025,1,2.29,.33,mid,metal)
 b.box(0,3.39,.133,.91,2.36,.075,iron)
 b.box(0,3.39,.126,.96,2.31,.074,black)
 b.box(0,4.555,.147,.85,.016,.094,nickel,metal)
 for(const k of sides){
  b.box(.457*k,3.39,.155,.027,2.34,.069,nickel,metal)
  b.box(.41*k,3.39,.177,.009,2.14,.026,mid)
 }
 for(let j=0;j<3;j++){
  const y=4.12-j*.73
  if(!h.soft)for(const d of sides)for(const f of sides){
   b.pipe(.359*d,y+f*.283,.166,.359*d,y+f*.283,.212,.023,nickel,metal,true)
  }
  b.pipe(0,y,.166,0,y,.201,.344,mid,metal,true)
  b.pipe(0,y,.19,0,y,.227,.313,black,wall,true)
  b.pipe(0,y,.21,0,y,.241,.284,mid,metal,true)
  const R=.333,arc=(j,r,t)=>{
   const a=(j/20-.5)*pi*1.18
   return [sin(a)*r,y+r*cos(a),.193+t*(.125+.175*cos(a))]
  }
  for(let i=0;i<20;i++){
   b.face(arc(i,R,0),arc(i,R,1),arc(i+1,R,1),arc(i+1,R,0),iron,wall)
   b.face(arc(i,R,1),arc(i,R+.019,1),arc(i+1,R+.019,1),arc(i+1,R,1),nickel,metal)
   b.face(arc(i,R+.019,0),arc(i,R+.019,1),arc(i+1,R+.019,1),arc(i+1,R+.019,0),mid,metal)
  }
  const mat=new T.MeshBasicMaterial()
  fresnel(mat)
  h.lamps.push(place(h,g,new T.CircleGeometry(.27,48),mat,0,y,.246))
 }
 b.emit(h,g,'Harbour departure signal')
}
// The same unit quad draws all directional light scatter. Dark parts of
// the signal contribute no halo. Lens cards are occluded by nearer objects.
export function halos(h){
 const g=new T.PlaneGeometry(1,1)
 const mat=new T.ShaderMaterial({
  blending:T.AdditiveBlending,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v; varying vec3 colour;
   void main(){
    v=uv*2.-1.; colour=instanceColor;
    vec4 center=modelViewMatrix*instanceMatrix[3];
    center.xy+=position.xy*vec2(instanceMatrix[0].x, instanceMatrix[1].y);
    gl_Position=projectionMatrix*center;
   }`,
  fragmentShader:`varying vec2 v; varying vec3 colour;
   void main(){
    float d=length(v);
    float power=pow(max(0.,1.-d),3.)*.83;
    power+=exp(-abs(v.y)*35.)*.21*max(0.,1.-abs(v.x));
    gl_FragColor=vec4(colour,power);
   }`})
 const cells=h.halos=new T.InstancedMesh(g,mat,24)
 h.scene.add(cells);h.materials.add(mat);cells.userData.local=true
 cells.frustumCulled=false;cells.renderOrder=4
}
export function illuminate(h){
 const cells=h.halos
 if(!cells)return
 let i=0
 function glow(root,x,y,z,w,ht,c){
  p.set(x,y,z)
  if(root)p.applyQuaternion(root.quaternion).add(root.position)
  cells.setMatrixAt(i,m.makeScale(w,ht,1).setPosition(p))
  cells.setColorAt(i++,color.set(c))
 }
 for(let k=0;k<3;k++){
  const light=h.lamps[k]
  if(light.material.color.getHex()!==0x27373d){
   glow(h.pole,0,4.12-k*.73,.32,2.08,1.56,light.material.color)
  }
 }
 for(const x of [-14,-9,-5,1,6,11.64])glow(h.boat,x,5.54,4.81,1.68,.97,0xe4a267)
 glow(h.boat,10.04,12.3,3.26,1.43,1.02,0x13fc8a)
 glow(h.boat,6.04,16.4,.16,2.47,1.53,0xf5ad55)
 glow(h.boat,20.78,6.92,.11,1.75,1.27,0xffcd6c)
 const beam=h.flash.scale.x*5+1.36
 glow(null,28,19.6,-72.4,beam*2.7,beam,0xffb367)
 for(const x of [-11,35])glow(null,x,30,-80.5,3,2,0xff4b27)
 cells.count=i;cells.instanceMatrix.needsUpdate=true;cells.instanceColor.needsUpdate=true
}
export function shoreline(h,rand){
 const b=new Yard()
 for(let i=0;i<52;i++){
  const x=i*7.5-181,height=5+rand(i,10)**1.7*34,z=-100-rand(i,11)*32
  if(x>56&&x<95)continue
  const w=6.3+rand(i,3)*2.95
  b.box(x,height*.5+1,z,w,height,9,rand(i,12)>.5?0x53778d:0x69717e,city)
  b.box(x,height+1,z,w+.21,.32,9.13,nickel)
  b.box(x-w*.41,height*.5+1,z+4.58,.37,height,.42,mid)
  if(height>18){
   b.box(x,height+2.35,z,4.37,3,5.26,mid)
   b.box(x+.93,height+3.95,z,1.6,1.46,3.3,iron)
   b.box(x,height+4.31,z,.162,6.23,.16,steelTone)
   b.box(x,height+7.36,z,.32,.42,.34,0xfa6b38,lamp)
   for(let j=6;j<height;j+=7)b.box(x,j,z+4.59,w,.19,.44,steelTone)
  }
  const h0=3+rand(i,53)*7
  b.box(x,h0*.5+1,z+9.66,w+.85,h0,7.61,0x4d6374,city)
  b.box(x,h0+1.12,z+9.66,w+1.01,.44,7.84,steelTone)
 }
 for(let i=0;i<30;i++){
  const x=i*12-166,y=13+rand(i,35)**2*33,z=-146-rand(i,22)*16
  if(x>54&&x<94)continue
  b.box(x,y*.5,z,10,y,12,0x415969,city)
  b.box(x,y+1.32,z,6.4,3.04,7.41,mid)
 }
 // Fender panels, drains at the quay edge and joints in the steel apron.
 for(let i=-60;i<62;i+=4){
  b.box(i,1.94,8.023,.046,1.2,.069,iron)
  b.box(i,2.014,9.12,.037,.02,2.08,mid)
  b.box(i+1.8,2.018,10.44,.83,.014,.33,iron)
  for(let j=0;j<5;j++)b.box(i+1.48+.157*j,2.026,10.44,.066,.016,.27,mid)
 }
 for(let i=-8;i<12;i++){
  const x=i*11
  b.box(x,8.9,-79.53,10.87,.11,.07,mid)
  b.box(x,8.58,-79.51,.13,1.07,.12,steelTone)
  b.box(x,8.11,-79.27,.47,.18,.36,light,lamp)
 }
 b.emit(h,h.scene,'Old city and working quay')
}
const steelTone=0x6e838d
