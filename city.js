// Rain district. The street surface is a translucent rough coat over a
// mirrored copy of architectural geometry. Ground markings use distance to
// the nearest path so a junction doesn't have three surfaces fighting for depth.
import * as T from './three.js'
import {point,trunk,amp,split} from './routes.js?v=36'
const signs=['DAWN  •  23','LUMA CENTRAL','19   POST','NIGHT BUS','EAST TRAM','HANA  HOTEL','DOCK  ROAD','COFFEE   07','MERIDIAN','WEST PIER','ANNA   BAKERY','MORNING   STAR','KAI   OPTICS','TAILOR   31','ARROW   EXPRESS','SOUTH   HALL','FIELD   BOOKS','MIRROR  BAR','FRESH   DAILY','29   METRO']
const shopping=['OLD MARKET','TEA  •  47','FISH MARKET','FRESH  •  07','EAST MARKET']
const arcades=['GALLERIA','GLASS HALL','PORTICO','WEST HALL','THE ARCADE']
const districts=['LUMA','FREIGHT','MAIL','TERMINAL','AIRPORT']
const sides=[-1,1], amber=0xffb354,cyan=0x7bebe6,ivory=0xffeed2,red=0xed604c,steel=0x253137,bronze=0x855631
const rainShaders=[]
function wet(m){
 if(rainShaders[m])return rainShaders[m]
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true,fog:true,
  uniforms:T.UniformsUtils.clone(T.UniformsLib.fog),
  vertexShader:`
   #include <fog_pars_vertex>
   varying vec3 p;
   varying vec2 lane;
   void main(){
    p=position;
    lane=uv;
    vec4 mvPosition=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`
   #include <fog_pars_fragment>
   varying vec3 p;
   varying vec2 lane;
   float hash(vec2 p) {
    vec3 a=fract(vec3(p.xyx)*.1031);
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
   }
   float noise(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
   }
   float line(float d,float w,float aa){return 1.-smoothstep(w-aa,w+aa,d);}
   void main(){
    #ifdef WALK
    float halfWidth=2.78;
    #else
    float halfWidth=5.9;
    #endif
    float centre=abs(p.x-lane.x);
    float d=min(centre,abs(centre-lane.y));
    float aa=clamp(fwidth(d),.01,.18);
    float angle=clamp(1.-normalize(cameraPosition-p).y,.0,1.);
    float wetness=noise(p.xz*vec2(1.5,2.7));
    float grain=noise(p.xz*vec2(12.,67.));
    float grit=hash(floor(p.xz*156.));
    float mud=noise(p.xz*.6);
    float ref=clamp(.08+.44*wetness+.62*grain+.17*grit+.32*mud-.44,.07,.82);
    #ifdef WALK
    float sidewalk=smoothstep(halfWidth-.1,halfWidth+.1,d);
    vec2 tile=abs(fract(p.xz*1.32)-.5);
    vec3 ground=mix(vec3(.014,.024,.033),vec3(.063,.084,.089)*(1.-.42*step(.47,max(tile.x,tile.y))),sidewalk);
    float paint=line(abs(d-2.49),.034,aa)*smoothstep(1.91,2.52,abs(centre-lane.y*.5));
    vec3 tint=vec3(.53,.35,.14);
    #else
    vec3 ground=vec3(.019,.028,.035);
    float paint=max(line(abs(d-5.48),.075,aa)*smoothstep(3.,4.8,abs(centre-lane.y*.5)),line(d,.067,aa)*step(.4,fract(p.z*.112)));
    vec3 tint=vec3(.73,.72,.60);
    #endif
    float edge=1.-smoothstep(halfWidth,halfWidth+4.2,d);
    ground*=.5+wetness*.35+grain*.64+grit*.61;
    ground+=vec3(.015,.028,.043)*angle*edge;
    ground+=vec3(.082,.099,.108)*smoothstep(.76,.98,grain)*grit;
    ground=mix(ground,tint,paint*(.50+.38*grit));
    float alpha=mix(1.-ref*(.41+.29*angle)*(.54+.46*edge),.93,paint);
    gl_FragColor=vec4(ground,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`
 })
 if(m===0)material.defines={WALK:1}
 return rainShaders[m]=material
}
function asphalt({m,b,n,a}){
 const pos=[],uv=[],ids=[],W=m===0?60:225
 for(let k=0;k<=16;k++){
  const t=n+6*k/16,x=trunk(m,t),z=-a*t
  for(let q of sides){pos.push(W*q,0,z);uv.push(x,split(t)*amp[m])}
  if(k){const i=k*2;ids.push(i-2,i-1,i+1,i-2,i+1,i)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids)
 const mesh=new T.Mesh(g,wet(m));mesh.userData.local=true;mesh.renderOrder=-4
 b.group.add(mesh)
}
// Mirror shared architecture buffers only. Props, rain and overlay particles
// are excluded to limit geometry throughput. Surface ripples break up the image.
export function mirror(group){
 const below=new T.Group();below.scale.y=-1
 for(const child of group.children){
  if(child.isInstancedMesh||child.material.transparent||!child.isMesh)continue
  const copy=child.clone();copy.userData.local=false;below.add(copy)
 }
 group.add(below)
 return group
}
const roundPlane=new T.PlaneGeometry()
const vertex=`varying vec2 tex;varying vec3 shade;
 void main(){
  shade=instanceColor;tex=uv;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`
const shadowMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:vertex,fragmentShader:`
 varying vec2 tex;varying vec3 shade;
 void main(){float dist=length(tex*2.-1.);gl_FragColor=vec4(.012,.022,.026,.76*(1.-smoothstep(.20,1.,dist)));}`})
const glowMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:vertex,fragmentShader:`
 varying vec2 tex;varying vec3 shade;
 void main(){float dist=length(tex*2.-1.);float t=1.-smoothstep(.0,1.,dist);gl_FragColor=vec4(shade,.25*t*t+.36*exp(-dist*10.));}`})
function decals(b,list,kind){
 if(!list.length)return
 const inst=new T.InstancedMesh(roundPlane,kind==='fog'?glowMaterial:shadowMaterial,list.length)
 const matrix=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color()
 list.forEach(([x,y,z,w,l,c],i)=>{
  matrix.makeRotationX(kind==='fog'?0:-Math.PI/2).scale(scale.set(w,l,1)).setPosition(x,y,z)
  inst.setMatrixAt(i,matrix);inst.setColorAt(i,color.setHex(c))
 })
 inst.renderOrder=-2;b.group.add(inst)
}
function storefront({box,b,add,r,pick,j,i,shade,light},q,X,Z,D,k,walk){
 const hue=pick([amber,ivory,cyan,amber,red],k*17+q)
 box(X,2.25,Z,.55,4.51,D-.12,0x18232a)
 for(let col=-2;col<=2;col++){
  const pos=Z+col*D/5
  box(X-q*.29,1.69,pos,.07,2.77,D*.18,col===0?0x223c48:col%2===0?0x293744:0x745536,-2)
  box(X-q*.35,2.33,pos,.09,.09,D*.18,steel)
  box(X-q*.36,1.57,pos,.12,2.85,.055,0x111e22)
  if(walk){
   box(X-q*.43,2.89,pos,.18,.05,.96,hue,-2)
   for(let z=-2;z<=2;z++)box(X-q*.34,.8+r(k+z)*.16,pos+.31*z,.08,.72+r(z-col)*.54,.26,pick([0x846441,0x917755,0x58483d,0x344851,0xc3a275],k+z+col))
  }
 }
 box(X-q*.74,4.14,Z,1.83,.27,D,steel)
 box(X-q*1.59,4.04,Z,.14,.09,D-.1,hue,-2)
 if(walk){
  b.plane(signs[(i+q+j*2+40)%signs.length],X-q*.41,3.47,Z,5.02,-q*1.57)
  const P=Z-3.5
  box(X-q*1.95,4.27,P,3.94,.13,.15,steel)
  box(X-q*3.21,3.78,P,1.8,1.06,.18,steel)
  box(X-q*3.21,3.78,P,1.78,1.01,.195,hue,-2)
  b.plane(('0'+((i+q+20)%19+1)).slice(-2),X-q*3.21,3.78,P+.12,1.69,0)
  light(X-q*3.23,3.28,P+.17,2.6,hue)
  add(pick(['bin','hydrant','bike','planter','bench'],k*7),X-q*1.06,0,Z-1.92,-q*1.55)
  shade(X-q*1.06,Z-1.92,1.3,2.85)
 }
}
function markets({b,m,n,i,j,add,box,light,shade,pick,r}){
 for(let k=0;k<2;k++){
  const t=n+k*3+1.5,D=split(t)*amp[m]
  if(D<6.7)continue
  const [A,,Z]=point(m,t,-1),[B]=point(m,t,1)
  const hh=[0x972d26,0xac5539,0x996037,0x7b3030,0x1c4a4d][(j+(k?0:i%3))%5]
  // Market stalls, wooden bins, warm pendants and wet fabric awnings.
  box(A,4.1,Z,6.65,.17,.17,steel)
  for(const q of sides){
   const E=A+q*2.98
   box(E,2.03,Z,.095,4.1,.095,0x57332a)
   box(E,.62,Z,1.12,1.2,2.98,0xad895b,6)
   box(E,1.15,Z,1.21,.17,3.06,0xdfb685)
   for(let h=-4;h<=4;h++){
    box(E-q*.45,2.58,Z+h*.45,2.21,.13,.464,h%2?0xd2a269:hh,-1,0,q*.24)
    box(E-q*1.52,2.19,Z+h*.45,.1,.38,.46,h%2?0xd2a269:hh)
    box(E-q*.3,1.33,Z+h*.329,.52,.31+r(h)*.13,.28,pick([0x5a7a41,0xc23e26,0xe7be66,0xb34926],h+q),-1,r(h)*.24)
   }
   box(E-q*.74,2.17,Z,.81,.10,.54,ivory,-2)
   light(E-q*.76,2.09,Z+.21,2.1,amber)
   shade(E,Z,2.1,5.4)
   if(k===0){
    const PX=point(0,t+1.14,-1)[0]+q*2.32
    add(q===1&&i%2?'commuter':'worker',PX,0,Z-2.13,-q*.91);shade(PX,Z-2.13,1.47,.89)
   }
  }
  box(A,3.62,Z,.052,1,.052,steel)
  box(A,3.08,Z,.46,.69,.46,0xff9a47,-2)
  light(A,3.14,Z+.31,2.82,0xff6d23)
  if(k===1&&i===2)b.plane(shopping[j],A,3.96,Z+.14,3.31)
  for(const q of sides)box(A,3.08+q*.305,Z,.49,.04,.49,0x924832)
  // Arcade. Alternating stone bays with gold trim and a glazed roof.
  const tint=[0x33484f,0x6a5545,0x1c3c4c,0x5a3b3a,0x1d5553][j]
  box(B,5.48,Z,8.35,.23,5.76,tint)
  box(B,5.33,Z,3.31,.14,5.72,0xa7c8c7,-2)
  for(let h=-2;h<=2;h++)box(B,5.17,Z+h*1.11,7.43,.23,.18,bronze)
  for(const q of sides){
   const E=B+q*2.71
   box(E,2.54,Z,.56,5.09,.56,0xcebda2)
   box(E,4.61,Z,.94,.52,.94,0xa08d73)
   box(E,.49,Z,.87,.98,.87,tint)
   box(E,1.06,Z,.88,.13,.88,bronze)
   box(E-q*.33,2.59,Z,.16,2.49,.18,ivory,-2)
   box(E-q*.4,4.04,Z,1.8,.19,.34,amber,-2)
   box(E-q*.54,4.59,Z,.28,2,.52,0xbba27e,-1,0,q>0?.84:-.84)
   light(E-q*.39,2.62,Z+.19,1.67,0xffd883)
   shade(E,Z,2.4,1.83)
   if(k===0)add(q>0?'planter':'bench',point(0,t+1.29,1)[0]+q*2.82,0,Z-2.4,1.57)
  }
  if(k===0){
   box(B,4.58,Z,5.58,.8,.21,tint)
   if(i===2)b.plane(arcades[j],B,4.59,Z+.13,3.92)
   else box(B,4.59,Z+.13,3.92,.12,.08,ivory,-2)
  }
 }
}
function highway({m,b,n,i,j,add,box,light,shade,r,building}){
 for(let k=0;k<12;k++){
  const t=n+k*.5
  const F=Math.min(split(t),split(t+.5))*amp[m]
  if(F<16)continue
  for(let d of [-1,1]){
   const [x,,z]=point(m,t,d),[xx,,zz]=point(m,t+.5,d)
   const X=(x+xx)*.5,Z=(z+zz)*.5,l=Math.hypot(x-xx,z-zz)+.46,angle=-Math.atan2(xx-x,z-zz)
   if(d===-1){
    // A ribbed shell with overhead sodium light boxes.
    box(X,6.64,Z,20,1.34,l,0x334046,7,angle)
    box(X,5.91,Z,15.09,.14,.29,steel,-1,angle)
    for(const q of sides){
     box(X+q*7.8,2.84,Z,.64,6.59,l,0x536164,7,angle)
     box(X+q*7,.44,Z,.76,1.07,l,0x363f48,-1,angle)
     box(X+q*7.14,1.69,Z,.17,.13,l,j%2?amber:cyan,-2,angle)
     box(x+q*7.15,3.34,z,.37,5.98,.57,steel,-1,angle)
     box(X+q*3.63,5.77,Z,3.34,.12,.77,j%2?0xffd582:0xb6f8ff,-2,angle)
     if(!(k%2))light(X+q*3.63,5.52,Z+.36,4.61,j%2?amber:cyan)
    }
   }else{
    // The viaduct has open shoulders. The roofs on both sides sit below eye level.
    for(const q of sides){
     box(X+q*6.41,.34,Z,.54,.87,l+.35,0x637278,-1,angle)
     box(X+q*6.39,1.12,Z,.15,.15,l+.35,steel,-1,angle)
     box(x+q*6.41,.84,z,.18,.78,.21,0x393f46)
     box(x+q*6.41,.67,z,.61,.21,.42,amber,-2)
     if(k%4===0){
      add('streetlight',x+q*6.84,0,z,-q*1.57)
      light(x+q*5.93,5.47,z,5.46,ivory)
     }
     if(j%2===1&&k%4===2){
      box(x+q*7.15,7.49,z,.71,16.32,.95,0x845035)
      box(x+q*7.15,15.8,z,.81,.32,1.07,red,-2)
      box(x+q*5.74,14.66,z,3.31,.52,.74,0x845035,-1,0,q*.75)
     }
    }
    if(j%2===1&&k%4===2)box(x,13.82,z,12.06,.68,.86,0x845035)
   }
  }
  if(F>34&&k%4===0){
   const [x,,z]=point(m,t,0)
   building(x-F/2,z,11.42,14,14+r(k)*11,2)
   box(x+F/2,1.24,z,10,2.48,12,0x4c6167,7)
   if(k===4)building(x+F/2,z,10.22,11.28,14+r(k+44)*16,3)
   add('tree',x+8.2,0,z,0,1.25)
   add('streetlight',x-7.31,0,z,1.57)
   light(x-6.43,5.5,z,4.55,amber)
  }
 }
}
function bridge({b,m,x,i,j,z,t,box,light}){
 if(i!==1&&i!==5&&!(i===0&&m===1))return
 const wide=m!==0,Y=wide?7.2:6.07,W=wide?22:9.56
 const hue=wide?0xb6f7f0:amber
 box(x,Y,z,W+2.6,1.54,1.94,0x253339,7)
 box(x,Y-.83,z,W+2.62,.13,1.96,0x3c484b)
 const title=wide?i===1?'↖   A2     •     B1   ↗':districts[j]:i===1?'LUMA   •   01':'CITY   TRAM'
 b.plane(title,x,Y,z+1.01,wide?8.5:5.92,0,wide?'#b7f5ef':'#ffcd82')
 for(const q of sides){
  const X=x+W*.5*q
  box(X,Y*.5,z,wide?.61:.25,Y,wide?.88:.29,steel)
  box(X,Y-1,z,.62,.24,.87,hue,-2)
  box(X-q*.64,Y-1.63,z,.15,1.71,.28,steel,-1,0,q*-.73)
  box(X-q*W*.24,Y-1,z,wide?3.54:1.23,.13,.67,hue,-2)
  light(X-q*W*.24,Y-1.16,z+.39,wide?4.92:2.81,hue)
 }
}
// Beyond the last viaduct the streets give way to a freight apron. The
// plane crosses the road near section 32, with clear sky above the fences.
function perimeter({m,a,box,add,light,b},q,at,Z,D,E){
 if(at>42)return
 const start=at-.75
 const edge=t=>point(m,t,q)[0]+8.06*q
 for(let j=0;j<4;j++){
  const t=start+j*.375,x=edge(t),xx=edge(t+.375),z=-a*t
  const l=Math.hypot(xx-x,6),angle=-Math.atan2(xx-x,6)
  const rail=(h,w,d,color,k=-1)=>box((x+xx)/2,h,z-3,w,d,l+.09,color,k,angle)
  rail(.22,.47,.42,0x6e8186,6)
  rail(.61,.086,.094,0x91a2a5)
  rail(1.44,.053,.045,steel)
  rail(2.27,.076,.079,0x91a2a5)
  box(x,1.28,z,.097,2.56,.097,steel)
  // Slim uprights catch the headlights as the camera runs along the fence.
  for(let i=1;i<5;i++)box(x+(xx-x)*i/5,1.3,z-1.2*i,.029,1.88,.029,0x34464b)
  box(x-q*.26,.41,z,.1,.14,.31,amber,-2,angle)
  box(x,2.52,z,.16,.13,.18,red,-2)
  if(j%2===0)light(x,2.55,z+.15,1.36,red)
 }
 if(at<30){
  // The loading bays sit outside the widest point of the bend.
  const x=E+q*26
  box(x,3.9,Z,20,7.8,D-.42,0x89a2a7,6)
  box(x,7.84,Z,21.8,.4,D-.16,0x33434c,7)
  box(x-q*10.3,6.89,Z,.7,.38,D-.41,0x087679)
  for(const d of [-1,1]){
   const z=Z+5.8*d
   box(x-q*10,3.13,z,.23,6.22,10.19,steel)
   for(let i=0;i<3;i++)box(x-q*10.14,1.21+i*1.58,z,.08,1.47,9.93,0x586971,7)
   box(x-q*10.31,6.28,z,.31,.1,3.4,ivory,-2)
   light(x-q*10.53,6.25,z,2.48,ivory)
  }
  if(at===29.25)add('windsock',edge(at)+q*4,0,Z,.4,1.18)
 }else if(at<34.5){
  const x=edge(at)+q*4.03
  box(x,2.34,Z,.14,4.71,.14,amber)
  box(x,4.66,Z,3.72,.13,.12,amber)
  for(let j=-2;j<=2;j++){
   box(x+.79*j,4.78,Z,.21,.19,.19,ivory,-2)
   light(x+.79*j,4.8,Z+.15,.89,ivory)
  }
  for(let j=0;j<12;j++){
   const u=x+q*(4*j+1)
   box(u,.18,Z,.31,.36,.29,0x4e87f8,-2)
   if(j%2===0)light(u,.23,Z+.18,1.69,0x589eff)
  }
 }else if(at===35.25){
  // Glazed terminal and control tower are beyond the flight path.
  const x=edge(at)+q*35
  box(x,4.17,Z,60,8.41,17,0x324149,7)
  box(x,8.72,Z,62,.47,21,0xc5d1d0,6)
  for(let j=-8;j<=8;j++){
   box(x+3.46*j,6.57,Z+8.55,3.31,2.89,.15,j%4?0x7cacb1:0xffd89e,-2)
   box(x+3.46*j,2.25,Z+8.6,.24,4.5,.34,0xb4c3c2)
  }
  box(x,4.72,Z+9,60,.45,1.85,0x177072)
  if(q===1){
   const tower=x-19
   box(tower,12,Z,3.54,24,4.28,0xa4acad,6)
   box(tower,21.16,Z,8.02,1.14,7,steel)
   box(tower,23,Z,7.52,2.8,6.56,0x355461)
   for(let i=-3;i<=3;i++)box(tower+i*1.055,23,Z+3.3,.09,2.8,.12,0x91a2a5)
   box(tower,24.49,Z,8.55,.4,7.55,0xa0aeb5)
   box(tower,26.32,Z,.18,3.49,.18,steel)
   box(tower,28.08,Z,.25,.27,.25,red,-2)
   light(tower,28.12,Z,1.6,red)
  }else b.plane('LUMA    •    CARGO',x,6.51,Z+8.71,13,0,'#fee2a1')
 }
}
export function city(ctx){
 const {m,i,j,b,n,r,pick,w,L,t,z,a,box,add,building}=ctx,walk=m===0
 const shadows=[],glows=[]
 const shade=(X,Z,w,d)=>shadows.push([X,.028,Z,w,d,0])
 const light=(X,Y,Z,d,c)=>glows.push([X,Y,Z,d,d,c])
 Object.assign(ctx,{shade,light})
 asphalt(ctx)
 const count=walk?1:4,D=L/count
 for(const q of sides)for(let k=0;k<count;k++){
  const at=n+(k+.5)*6/count,Z=-at*a,key=63+q*11+k
  // The whole width of a facade must remain outside every route, even on a bend.
  let far=-Infinity
  for(let h=-4;h<=4;h++)far=Math.max(far,q*point(m,at+h*.75/count,q)[0])
  const E=(far+w*.5)*q,X=E+q*(walk?3:10.44)
  if(m===1&&at>=24.75){perimeter(ctx,q,at,Z,D,E);continue}
  const H=walk?15+Math.floor(r(key)*4)*6:17+Math.floor(r(key)*6)*12
  const kind=walk?pick([1,3,0,1,3],key+7):pick([0,1,0,2],key+8)
  const towers=walk||q<0||split(at)<.6
  if(towers){
   building(X+q*7,Z,14,D-.21,H,kind,0xe0ecee)
   for(let h=6.3;h<Math.min(24,H);h+=4.85){
    box(X-q*.26,h,Z,1,.19,D-.12,0x273237)
    if(walk)for(const c of [-1,1])box(X-q*.51,h+.51,Z+c*2.61,.84,.78,1.36,0x59666b,7)
   }
   storefront(ctx,q,X,Z,D,key,walk)
  }else{
   box(X+q*9,-1.99,Z,15.39,6.03,D-.21,0x6f8587,7)
  }
  building(X+q*(walk?26:55),Z+3,walk?17:26,D-.25,H*1.8,0,0xc1d2dc)
  const [P]=point(m,at,q),gap=split(at)*amp[m]
  if(!walk&&q>0&&gap>14&&k%2===0)building(X+q*19,Z,15.9,16,13+17*r(key+39),0,0xc6dcde)
  if(walk){
   for(let h=-1;h<=1;h++){
    const te=at+h*1.74,[u,,v]=point(m,te,q),X=u+q*(2.43+r(key+h)*.73)
    if(split(te)<.76||h===0&&gap<6.6){
     const actor=['worker','commuter','courier','guard','umbrella'][(i*7+100+2*h+q)%5]
     add(actor,X,0,v,-q*(.26+2.47*r(key+h+6)),.91+.14*r(key+h))
     shade(X,v,1.55,.91)
    }
   }
   if(i%2===0||i%3===q){
    const S=point(0,at+1.6/a,q)[0]+3.5*q
    add('streetlight',S,0,Z-1.6,-q*1.57)
    light(S-q*.9,5.45,Z-1.6,3.14,amber)
    shade(S,Z-1.6,.72,.69)
   }else if(gap<3.6){
    add('tree',E+q*1.27,0,Z+2.62,r(26+q),.72)
    shade(E+q*1.27,Z+2.62,2.78,2.53)
   }
   if(gap>6.97){
    add(q>0?'bollard':'planter',P-q*gap*.5,0,Z,0,.89)
    shade(P-q*gap*.5,Z,1.65,1.21)
   }
   if(i===1||i===4){
    const X=P+q*3.55
    add('trafficLight',X,0,Z,-q*.17)
    shade(X,Z,1.38,1.04)
   }
  }else{
   if(q<0||gap<13){
    const V=E+q*2.91,c=pick(['bus','taxi','truck','car','van'],key+69)
    const length=c==='bus'?11.5:c==='truck'?8.6:5.7
    add(c,V,0,Z,q===1?Math.PI:0);shade(V,Z,c==='bus'||c==='truck'?3.05:2.6,length)
    const S=P+q*7.42
    add('streetlight',S,0,Z+4,-q*1.57)
    light(S-q*.86,5.41,Z+4,4.28,ivory)
    if(k%2===0)add('tree',E+q*4.28,0,Z-7.21,r(key)*.71,1.2)
    if(k===1)add(pick(['worker','guard','commuter'],key),V-q*1.81,0,Z,-q*.72)
   }
  }
 }
 if(walk)markets(ctx);else highway(ctx)
 bridge(ctx)
 decals(b,shadows,'ao');decals(b,glows,'fog')
}
