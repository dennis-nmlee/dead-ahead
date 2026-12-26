// FPV lanes. Each course has a shared approach, three independent runs
// between dividers, and a shared exit. The scenery streams in six-second bays.
import * as T from './three.js'
import {Block} from './graphics.js?v=36'
import {at,point,split,speeds,amp,clamp,rand} from './routes.js?v=36'

export function droneCam(s,reduce=false){
 const {m,t}=s, pos=at(s,t)
 // A short lead keeps nearby openings visible. The bank anticipates the
 // upcoming change in heading, then unwinds before the following turn.
 const center=t+.105
 const a=at(s,center-.26),b=at(s,center),c=at(s,center+.26)
 const v=at(s,t+.31),curvature=(a[0]+c[0]-2*b[0])/.0676
 const yaw=clamp(-curvature/(speeds[m]*1.04),-1,1)
 const roll=reduce?0:Math.atan(yaw*.47)
 const look=[v[0], v[1]-.11,v[2]]
 const dive=Math.min(1,Math.abs(v[1]-pos[1])/(speeds[m]*.118))
 const push=reduce?0:dive*4.2+Math.abs(roll)*6
 return {pos,look,roll,fov:(m===6?94:91)+push,wideFov:(m===6?69:66)+push}
}

const teal=0x69fff6,lamp=0xffe39c,red=0xff4c30,white=0xe7f3ed,steel=0x526874,coal=0x182431,orange=0xf77b26
const cargo=[0xa83922,0x9a6232,0x2c6284,0x30736c,0xaa4d33,0x73878a,0x504b4e,0x315467]
const sides=[-1,1],sea={},plane=new T.PlaneGeometry()
export function basin(b,m,z,len){
 if(!sea[m]){
  sea[m]=new T.ShaderMaterial({
   fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),water:{value:new T.Color(m===2?0x155864:0x0b3035)}},
   vertexShader:`
    #include <fog_pars_vertex>
    varying vec3 world;
    void main(){
     world=(modelMatrix*vec4(position,1.)).xyz;
     vec4 mvPosition=viewMatrix*vec4(world,1.);
     gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
    }`,
   fragmentShader:`
    #include <fog_pars_fragment>
    uniform vec3 water;
    varying vec3 world;
    void main(){
     vec3 eye=normalize(cameraPosition-world);
     vec2 coord=world.xz;
     float phase=cameraPosition.z*.021;
     float wave=sin(coord.x*1.8+coord.y*.5+phase)+sin(coord.y*4.8+phase*3.+sin(coord.x*2.4));
     float ripple=sin(coord.y*19.+coord.x*2.+wave*3.+phase);
     float near=1.-smoothstep(25.,94.,length(cameraPosition-world));
     vec3 norm=normalize(vec3(wave*.11,1.,ripple*.17*near));
     float gloss=pow(max(0.,dot(normalize(vec3(-.12,.35,-.93)),reflect(-eye,norm))),32.);
     float edge=pow(1.-max(0.,dot(norm,eye)),3.);
     vec3 col=mix(water*(1.+.21*wave),fogColor,.47*edge);
     col+=${m===6?'vec3(.09,.28,.31)':'vec3(.91,.73,.53)'}*gloss*(.11+.47*near);
     col+=vec3(.04,.11,.14)*near*max(0.,ripple-.55);
     gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     #include <fog_fragment>
    }`
  })
 }
 const seaMesh=new T.Mesh(plane,sea[m])
 seaMesh.rotation.x=-Math.PI/2;seaMesh.position.set(0,m===6?1.55:.04,z)
 seaMesh.scale.set(370,len+.03,1);b.group.add(seaMesh)
}
// Place a bulkhead along the secant of the centreline. P and Q are the
// exact inner edges at the start and end of a bay. Keep one metre of
// lateral tolerance beyond the largest interpolation error.
function edge(b,P,Q,z,len,side){
 const yaw=Math.atan2(P-Q,len),D=Math.hypot(P-Q,len),inv=D/len
 return (y,h,w,c,k=-1,inset=0,stretch=.08)=>{
  const x=(P+Q)*.5+side*(inset+.5*w)*inv
  b.box(x,y,z,w,h,D+stretch,c,k,yaw)
 }
}
function quay(b,wall,side,x,z,index,r,inner){
 // Stacks use a staggered silhouette with occasional open sky above the
 // backs of barges. Salt-stained doors and rails stay in metre scale.
 const high=inner?5:4+Math.floor(4*r(14))
 wall(.58,1.42,1.7,steel,9)
 for(let q=0;q<high;q++){
  const color=cargo[Math.floor(r(q+1)*cargo.length)]
  const y=2.62+q*2.62
  wall(y,2.57,1.42,color,8,.12,-.13)
  wall(y-1.23,.125,1.51,coal,11,.03)
  wall(y+.97,.18,.055,q%3?0xb0b1a4:white,11,.045,-6.9)
  if(q%3===0)b.box(x+side*.19,y,z,.38,2.45,.09,0x2e4046)
 }
 if(!inner){
  const y=1.33+high*2.62
  b.box(x+side*.21,y+.34,z,.15,.86,.15,coal)
  b.box(x+side*.21,y+.78,z,.24,.24,.23,index%2?lamp:red,-2)
  if(index%5===0)b.add('crane',x+side*24,0,z,side*Math.PI*.5,.66)
 }
 wall(1.27,.14,.16,orange,-1,-.1)
}
function mill(b,wall,side,x,z,index,r,inner){
 // Raised flood gantries, orange insulation and twin process lines.
 const col=index%3===0?0x39565b:0x485152
 wall(12,24,1.6,col,inner?8:11,.37)
 for(let y=2.9;y<22;y+=4.6){
  const dark=(index+Math.round(y))%3
  wall(y,1.6,.15,dark?0x21343c:0x3e5155,10,.21,-.23)
  wall(y+.9,.13,.51,0x141f27,-1,.025)
  wall(y+.74,.058,.065,dark?0xff9453:teal,-2,.052,-.51)
  wall(y-.64,.26,.24,y>8?0x753629:0xb78144,11,.035)
 }
 const X=x+side*.19
 b.box(X,12,z,.41,24,.36,steel,11)
 for(let j=0;j<3;j++){
  b.box(X-side*.16,3.8+j*6.4,z,.22,1.25,.48,j===index%3?orange:0x728685)
 }
 if(!inner&&index%3===1)b.add('fan',x-side*.07,5+10*r(21),z,-side*Math.PI/2,1.82)
}
function airport(b,wall,side,x,z,index,r,inner){
 // A sunken service channel. The parapet gives way to a taller hangar
 // every few bays, with a staggered band of sodium apron lamps.
 const tall=index%9<5
 const top=tall?28:inner?11:7
 wall(top*.5,top,1.28,0x979b9e,9,.23)
 wall(2.55,.67,.16,0x5a6164,10,.05)
 wall(2.22,.11,.21,0xf2ce88,-2)
 wall(top,.35,1.72,0x334656,11)
 if(tall){
  wall(16.3,5.7,.17,0x335263,11,.06)
  wall(13.4,.17,.31,white,-2,.025,-.35)
  wall(12.8,.72,.15,index%2?0xa4482e:0x923525,-1,.05)
  b.box(x+side*.015,top*.5,z,.35,top,.44,0x3d4b55)
 }else{
  b.box(x+side*.25,top+1.3,z,.085,2.65,.085,coal)
  b.box(x+side*.25,top+2.69,z,.38,.08,1,lamp,-2)
 }
 if(!inner&&index%6===0)b.add('controlTower',side*65,0,z,.4,.83)
}
function portal(b,m,t,d,n,width){
 const [x,y,z]=point(m,t,d), left=d===-1, right=d===1
 const w=width, color=m===2?0xc05d30:m===6?0x3c525a:0x48535c
 const h=m===6?1.94:m===2?2.29:2.64
 const marker=left?lamp:right?teal:white
 // Walkway above the line on one beat, a low pipe rack underneath on the
 // next. A few paired arches force a tight vertical thread.
 const over=n%4!==1||y<4.2,under=y>4.15&&(n%4===1||n%5===0)
 function bar(Y,top){
  const u=top?1:-1
  b.box(x,Y+u*.46,z,w*2+.42,.88,1.26,color,11)
  b.box(x,Y+u*.13,z,w*2+.54,.25,1.51,coal)
  b.box(x,Y+u*.16,z+.776,w*1.67,.08,.044,marker,-2)
  for(const s of sides){
   b.box(x+s*(w-.47),Y+u*.57,z+.65,.69,.28,.09,orange)
   for(let j=-1;j<=1;j++)b.box(x+s*(w-.5)+j*.21,Y+u*.57,z+.711,.088,.31,.033,coal,-1,0,.37)
  }
  if(m===2){
   if(top&&n%4===2){
    b.box(x,Y+2.26,z,w*2-.12,2.54,2.45,cargo[n%cargo.length],8)
    b.box(x,Y+3.53,z,w*2+.13,.16,2.58,steel,11)
    for(const s of sides)b.box(x+s*(w-.22),Y+2.2,z+1.27,.17,2.67,.1,white,11)
   }
   b.box(x,Y+u*1.4,z,w*2+.25,.065,.08,orange)
   for(let j=-w;j<=w;j+=1.5)b.box(x+j,Y+u*1.15,z,.05,.6,.06,steel)
  }
  if(m===6)for(const s of sides){
   // Diagonal kickers supporting each gantry.
   const px=x+s*(w-.47),py=Y-u*.47
   b.box(px,py,z,.31,1.83,.68,steel,11,0,s*u*Math.PI*.25)
   b.box(px,py,z+.36,.086,1.27,.07,marker,-2,0,s*u*Math.PI*.25)
  }
  if(m===9&&top&&n%3===0){
   b.box(x,Y+u*1.3,z-.86,w*2+1,.36,3.1,0x69787d,9)
   b.box(x,Y+u*1.6,z-.86,w*2+1,.15,3.42,white)
  }
 }
 if(over)bar(y+h,true)
 if(under)bar(y-h,false)
 for(const s of sides){
  const X=x+s*(w+.16)
  const cap=y+(over?h+.42:1.28)
  b.box(X,cap*.5,z,.38,cap,.52,color,11)
  b.box(X-s*.18,y,z+.17,.11,2.25,.27,marker,-2)
  b.box(X,y+.93,z+.04,.55,.6,.74,coal)
  b.box(X,y+.93,z+.44,.33,.32,.08,n%3===0?red:lamp,-2)
 }
 if(over&&n%3===0&&typeof document!=='undefined')b.plane((m===2?'OSTRA  /  S':m===6?'MILL  /  B':'VARDA  /  ')+String(n+1).padStart(2,'0'),x,y+h+.53,z+.67,Math.min(3.72,w*1.5),0,left?'#ffc568':right?'#99f4ed':'#fcf9ec')
}

export function flightBlock(m,i,seed){
 const b=new Block(),start=i*6,speed=speeds[m],L=speed*6,mid=-speed*(start+3)
 const port=m===2,plant=m===6
 const n=port?20:plant?22:24,dt=6/n
 const margin=port?3.39:plant?2.94:4.04
 const render=port?quay:plant?mill:airport
 if(port||plant)basin(b,m,mid,L)
 else b.box(0,-.43,mid,250,.86,L,0x63676a,9)
 if(plant){
  b.box(0,23.75,mid,140,1.45,L,0x293b45,8)
  b.box(0,22.97,mid,140,.13,.38,0xcb734f)
 }
 for(let q=0;q<n;q++){
  const index=i*n+q,t=start+q*dt,z=-speed*(t+.5*dt),len=speed*dt
  const x0=point(m,t)[0],x1=point(m,t+dt)[0],g0=amp[m]*split(t),g1=amp[m]*split(t+dt)
  const r=(k,s)=>rand(seed+m*1523,index*455+k*7+s)
  for(const s of sides){
   const P=x0+s*(g0+margin),Q=x1+s*(g1+margin)
   const wall=edge(b,P,Q,z,len,s)
   render(b,wall,s,(P+Q)*.5,z,index,k=>r(k,s),false)
   // As the three rails separate, expose the two individual banks between
   // them. Each separator is a narrow spine with detail on both faces.
   if(Math.min(g0,g1)>margin*2+.95){
    const A=x0+s*g0*.5,B=x1+s*g1*.5
    const spine=edge(b,A,B,z,len,s)
    render(b,spine,s,(A+B)*.5,z,index,k=>r(k+98,s),true)
    // Stripes on the back of each separator remain visible when
    // taking the two outer lanes.
    if(port){
     for(let y=3.51;y<14;y+=2.62)spine(y,.125,.063,white,11,1.53,-1.5)
    }else if(plant){
     for(let y=3.7;y<22;y+=4.6){
      spine(y,.72,.07,coal,10,1.93)
      spine(y+.37,.09,.066,teal,-2,1.995,-.3)
     }
    }else{
     spine(6,.51,.068,0x953721,11,1.51)
     spine(6.31,.12,.068,teal,-2,1.51)
    }
   }
  }
  if(m===9&&index%9<5){
   // A 65 metre illuminated service hangar before each open apron.
   b.box(0,28.3,z,118,.71,len,steel,8)
   b.box(0,27.77,z,118,.42,.43,coal,11)
   for(const s of sides){
    b.box(18*s,27.49,z,22,.1,.16,lamp,-2)
    b.box(5*s,27.49,z,2.3,.1,.16,white,-2)
   }
  }
  if(!port){
   for(const side of sides){
    const a=x0+side*(g0+1.85),c=x1+side*(g1+1.85)
    if(!plant)b.strip(a,.035,z+len*.5,c,.035,z-len*.5,.235,index%4===0?orange:white,-2)
    else b.box((a+c)*.5,22.936,z,.16,.06,len*.77,index%3===1?lamp:teal,-2)
   }
  }
  if(index%3===1){
   const time=t+dt*.5,gap=split(time)*amp[m],k=(index-1)/3
   if(gap>margin*2+.97){
    for(const d of [-1,0,1])portal(b,m,time,d,k,margin-.65)
   }else portal(b,m,time,0,k,margin+gap-.62)
  }
 }
 return b.finish()
}
