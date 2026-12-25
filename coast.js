// Coastal flight, Senda crossing and storm quay. Coordinates are in metres.
import * as T from './three.js'
import {trunk,point,amp,split} from './routes.js'

const port=0x344453,iron=0x57636a,light=0xffdf91,cream=0xfbedca,white=0xe6ebe6,
  black=0x242b30,teal=0x2d7981,amber=0xe9913a,red=0xb94c38,navy=0x273648,
  half=Math.PI/2,sides=[-1,1]
const seaPlane=new T.PlaneGeometry(),seaMaterials={}
const noise=`
float hash(vec2 p) {
  vec3 a=fract(vec3(p.xyx)*.1031);
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
}`
const vertexShader=`
#include <fog_pars_vertex>
varying vec3 wp;
varying vec2 coord;
void main(){
  wp=(modelMatrix*vec4(position,1.)).xyz;
  coord=uv;
  vec4 mvPosition=viewMatrix*vec4(wp,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`
function waterMaterial(m,a){
  if(seaMaterials[m])return seaMaterials[m]
  const water=new T.ShaderMaterial({
    fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),
      wake:{value:new T.Vector4(0,0,0,0)},rate:{value:1/a},water:{value:new T.Color(m===11?0x183642:m===2?0x145367:0x13677b)}},
    vertexShader,fragmentShader:`
    #include <fog_pars_fragment>
    uniform float rate;
    uniform vec3 water;
    uniform vec4 wake;
    varying vec3 wp;
    ${noise}
    void main(){
      vec3 eye=normalize(cameraPosition-wp);
      // The route clock also drives wind, so pausing freezes all ripples.
      float t=-cameraPosition.z*rate;
      vec2 p=wp.xz*vec2(.43,1.32);
      float s=noise(p*.35+t*.17);
      float n=noise(p+vec2(s+t*.27,-t*.66));
      float g=noise(p*2.7+vec2(t*.32,n-t*.84));
      float a=(s*.55+n*.62+g*.23-.7);
      float fade=1.-smoothstep(.05,1.89,length(fwidth(p)));
      vec3 normal=normalize(vec3((g-.5)*.23,1.,a*.39*fade));
      float f=pow(1.-clamp(dot(eye,normal),.0,1.),3.);
      vec3 c=mix(water*(.76+s*.41+a*.38),fogColor*.90,.09+.71*f);
      float shine=pow(max(dot(reflect(-eye,normal),normalize(vec3(-.27,.27,-1.))),0.),60.);
      c+=vec3(1.,.91,.77)*shine*(.32+1.18*max(0.,g-.46));
      c+=vec3(.27,.38,.37)*smoothstep(.39,.67,a)*fade;
      
      #ifdef TRACK_LAUNCH
      vec2 offset=wp.xz-wake.xy;
      float scale=rate>.06?1.:2.;
      float back=-dot(offset,wake.zw)/scale;
      float side=abs(dot(offset,vec2(wake.w,-wake.z)))/scale;
      float crest=abs(side-(1.31+max(back,0.)*.285+a*.68));
      float u=1.-smoothstep(.17,.84+max(back,0.)*.056,crest);
      float wash=(1.-smoothstep(0.,.96+max(0.,back)*.289,side))*.71;
      float fadeWake=smoothstep(-4.2,-1.3,back)*(1.-smoothstep(8.,37.,back));
      float foam=clamp(fadeWake*(u+wash)*(.54+a*.94+g*.3),0.,.94);
      c=mix(c,vec3(.86,.94,.91),foam);
      c*=.65+.35*smoothstep(.23,1.,length(vec2(side*.467,back*.196)));
      #endif
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
  })
  if(m===2||m===5)water.defines={TRACK_LAUNCH:1}
  return seaMaterials[m]=water
}
function ocean({b,m,a,z,L}){
  const sea=new T.Mesh(seaPlane,waterMaterial(m,a))
  sea.rotation.x=-half
  sea.position.set(0,m===11?-1.63:m===5?.279:m===2?.116:-.09,z)
  sea.scale.set(m===9?3800:m===2?1660:930,L+.05,1)
  if(m===2||m===5)sea.onBeforeRender=(_r,scene)=>{
    // The lead launch is the only unlabelled mesh at the scene root.
    const launch=scene.children.find(c=>c.isMesh&&!c.name)
    if(!launch)return
    const el=launch.matrixWorld.elements
    sea.material.uniforms.wake.value.set(el[12],el[14],el[8],el[10])
  }
  b.group.add(sea)
}
const cloudMaterial=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,fog:true,
  uniforms:T.UniformsUtils.clone(T.UniformsLib.fog),vertexShader,
  fragmentShader:`
  #include <fog_pars_fragment>
  varying vec3 wp;
  varying vec2 coord;
  ${noise}
  void main(){
    float d=length(wp-cameraPosition);
    vec2 p=wp.xy*.009;
    float n=noise(p)*.57+noise(p*2.8)*.29+noise(p*7.3)*.14;
    float a=smoothstep(.03,.66,1.-length((coord-.5)*2.)+n-.61);
    vec3 col=mix(vec3(.62,.729,.81),vec3(1.,.998,.976),smoothstep(.04,.93,coord.y+n-.39));
    gl_FragColor=vec4(col,a*smoothstep(42.,162.,d)*.81);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`
})
function cloud(b,x,y,z,w,h){
  const m=new T.Mesh(seaPlane,cloudMaterial)
  m.position.set(x,y,z);m.scale.set(w,h,1);b.group.add(m)
}
// Each bank uses the maximum excursion of all three routes, including bends.
function banks({m,n},margin){
  let left=Infinity,right=-Infinity
  for(let k=0;k<=24;k++){
    const t=n+k*.25,v=trunk(m,t),u=amp[m]*split(t)
    left=Math.min(left,v-u);right=Math.max(right,v+u)
  }
  return [left-margin,right+margin]
}
function depot({b,box,add},X,y,Z,q,D,H,label){
  const W=18
  box(X+q*W/2,y+H/2,Z,W,H,D,0xaeb6b6,7)
  box(X+q*W/2,y+H+.29,Z,W+1.22,.58,D+.88,port)
  box(X+q*W/2,y+H+.72,Z,W*.69,.33,D*.84,iron,7)
  for(let i=0;i<3;i++){
    const z=Z+.30*(i-1)*D
    box(X,y+2.27,z,.26,4.54,D*.214,0x667586,7)
    box(X-.45*q,y+4.68,z,1.31,.26,D*.24,teal)
    box(X-.38*q,y+4.478,z,.25,.14,D*.136,light,-2)
    for(const s of sides)box(X-.24*q,y+2.35,z+s*D*.109,.44,4.71,.34,amber)
    box(X,y+H-.94,z,.21,1.03,D*.241,navy)
  }
  b.plane(label,X+q*W/2,y+H*.66,Z+D/2+.06,10)
  add('antenna',X+q*W*.83,y+H+.56,Z-D*.28,0,.63)
}
function beacon({box},X,Y,Z,s=1){
  box(X,Y+3.156*s,Z,.173*s,6.312*s,.173*s,black)
  box(X,Y+6.33*s,Z,1.03*s,.32*s,.383*s,iron)
  box(X,Y+6.31*s,Z+.18*s,.85*s,.25*s,.07*s,light,-2)
  box(X,Y+6.55*s,Z,.137*s,.19*s,.14*s,0xff4635,-2)
}
function island({b,box,add},X,Z,W,D,Y){
  box(X,Y*.5-.28,Z,W,Y+.56,D,0x788489,7)
  box(X,Y-.057,Z,W+.37,.17,D+.33,0x899694,5)
  for(const s of sides){
    box(X+s*(W*.5-.34),Y+.051,Z,.18,.04,D,amber)
    for(let k=-1;k<=1;k++)box(X+s*(W*.5+.14),Y*.51-.063,Z+k*D*.379,.67,Y+.4,.717,black)
  }
}
function crane({add},X,Y,Z,q,s=1){add('crane',X,Y,Z,-q*half,s)}
function stacks({box},X,Y,Z,k){
  for(let c=-1;c<=1;c++){
    for(let l=0;l<1+((c+k+13)%3);l++){
      const color=[0xbb442e,0x1b6168,0xe49b37,0xbbbdb7,0x385676][(k+21+c+l)%5]
      const y=Y+1.297+l*2.59,x=X+2.56*c
      box(x,y,Z,2.438,2.583,6.09,color,7)
      box(x,y+1.266,Z,2.427,.072,6.062,color)
      for(const s of sides)box(x+.779*s,y,Z+3.069,.057,2.51,.047,iron)
    }
  }
}
function bridge({box,add,b,m,z,x,L},y,W,label){
  box(x,y,z,W,.976,8.68,port,7)
  for(const s of sides){
    // Approach spans carry the deck past both banks, including wide outer branches.
    const deck=W*.59, start=W*.5
    box(x+s*(start+deck*.5),y,z,deck+.012,.976,8.68,port,7)
    for(const face of sides)box(x+s*(start+deck*.5),y+.927,z+face*4.173,deck,.882,.215,iron)
    for(let p=0;p<3;p++)box(x+s*(start+deck*p/3),y*.495-.24,z,2.873,y+1.071,7.613,iron,7)
    box(x+s*(start+deck),y*.5-.35,z,18,y+1.338,23,iron,5)
    box(x,y+.927,z+s*4.173,W,.882,.215,iron)
    box(x,y-.286,z+s*4.369,W,.128,.064,light,-2)
    for(let k=-1;k<=1;k++)box(x+k*.28*W,y+1.161,z+s*2.08,1.983,1.298,4.639,s===1?cream:teal)
    box(x+s*W*.342,y*.489-.37,z,3.13,y+1.68,7.854,iron,7)
    box(x+s*W*.342,y+4.716,z,1.418,10.634,1.43,teal)
    for(const j of sides)box(x+W*.342*s+7*j,y+5,z,.211,16.116,.245,white,-1,0,.988*j)
    box(x+s*W*.342,y+10.184,z,.411,.337,.461,red,-2)
  }
  b.plane(label,x,y,z+4.469,8.132)
}
export function coast(c){
  ocean(c)
  if(c.m===9)varda(c)
  else if(c.m===11)quay(c)
  else channel(c)
}
function channel(c){
  const {m,i,b,box,add,L,n,x,t,z,f,r,j,building}=c, drone=m===2
  const edge=banks(c,drone?32:16)
  const pierNames=drone?['OSTRA  /  Q1','MAIL   07','SOUTH DOCK','REFIT   4','COAST  POST']:['ISLE   03','PILOT  HQ','SENDA   W','FERRY   12','SENDA  PORT']
  const k=((i%9)+9)%9
  for(const q of sides){
    const X=edge[q<0?0:1],channelSide=q===1,jetties=(i+q+9)%3
    const harbour=drone?q<0||f<.12&&j!==4:q<0&&(j!==1||f>.19)||f<.12&&(j===0||j>2)
    const y=drone?1.861:1.249
    const D=drone?84:56
    if((k+q)%2===0){
      const scale=drone?2.2:1
      cloud(b,x+q*(58+33*r(12))*scale,30*scale,z-23,185*scale,47*scale)
      cloud(b,x+q*(82+19*r(16))*scale,52*scale,z+11,141*scale,39*scale)
    }
    // Distant waterfront. Each stage has a characteristic skyline.
    if(harbour){
      box(X+q*(D*.5+17),.17,z,D+34,1.871,L+.04,iron,5)
      for(let u=0;u<(drone?5:2);u++){
        const H=8+r(10+u+q)*(j===4?63:drone?22:35)
        const Z=z+L*.5-(u+.5)*(drone?36:33)
        building(X+q*(D-2+r(20+u)*16),Z,24,22,H,(i+u+q+8)%4,0xd0dbdc)
      }
      if(drone||j>=3||k%3!==1){
        island(c,X+q*17,z,34,L-.654,y)
        if(drone){
          depot(c,X+q*13,y,z+32,q,64,8.64+2*r(26),pierNames[j])
          for(let p=-1;p<=1;p++)stacks(c,X+q*7.04,y,z+31+p*8.5,k+p+j)
          if(jetties!==1||f>.8)crane(c,X+q*7.2,y,z-36,q,.96)
          else {
            add('airplane',X+q*16,y-.193,z-28,q*half)
            add('windsock',X+q*3.3,y,z-45)
            box(X+q*17,y+.046,z-28,27,.043,2.03,cream)
          }
          add('truck',X+q*4.2,y,z-4,Math.PI)
          beacon(c,X+q*2.1,y,z+63,1.77)
          if(j===2&&k===0)add('boat',X-q*4,0,z-.42*L,0,1.5)
        }else{
          if(f>.84&&q<0){
            for(let u=-1;u<=1;u++)add('shipStand',X-4,y,z+2.66*u)
            add('boat',X-4,y+1.99,z,Math.PI)
            if(k===5)add('forklift',X-7.83,y,z+8,half)
            stacks(c,X-13,y,z-14,k)
            crane(c,X-19,y,z+15,-1,.86)
            add('tank',X-24,y,z-6)
          }else if(jetties===1){
            depot(c,X+q*12,y,z,q,34,7.71,pierNames[j])
            add('van',X+q*6.9,y,z+9,q*.44)
          }else if(j===3||jetties===2){
            crane(c,X+q*8,y,z,q,.897)
            stacks(c,X+q*6,y,z+16,k)
          }else{
            add('palm',X+q*6,y,z+7)
            add('kiosk',X+q*4,y,z-12,-q*half,1.21)
            add('worker',X+q*2,y,z+5,-q*half)
            add('bench',X+q*3,y,z+3,-q*half)
          }
          for(const s of sides)beacon(c,X+q*1.29,y,z+24*s)
        }
        for(let p=0;p<6;p++)box(X+q*.8,y+.287,z+(p-2.5)*L/6,.586,.674,.644,amber)
      }
      if(k%3===0||drone){
        const ship=drone?(jetties===1?'ferry':'tug'):j===3?'ferry':k===0?'tug':'boat'
        add(ship,X-q*(drone?11:7.3),0,z+L*.163,channelSide?Math.PI:0,drone?1.28:1)
      }
    }else{
      if(drone&&q>0){
        const side=X-12
        box(side+18,.378,z,16,2.978,L*.781,iron,7)
        box(side+18,2.23,z,7,.765,L*.766,0x978c74,5)
        for(let p=-7;p<=7;p++){
          const Z=z+p*8.49
          add('tetrapod',side+9.133+r(16+p)*2,-.37,Z,r(29+p)*6.28,2.172+r(16+p))
          box(side+17.25,3.215,Z,.634,1.317,.654,p%2===0?white:amber)
        }
        if(k===5||k===7)add('lighthouse',side+19,2.59,z,0,1.46)
        else add(k%2===0?'radome':'antenna',side+19,2.61,z,0,1.32)
        if(k===3)add('yacht',side+1,0,z+17,.271,1.061)
        continue
      }
      const outward=drone?74:46
      if(k%2===0) {
        add('turbine',X+q*outward,0,z,0,.81+r(q)*.32)
        box(X+q*outward,.29,z,9,1.12,9,iron)
      }else add(k===1?'ferry':'tug',X+q*(outward*.521),0,z,q*.156,1.117)
      if(k%3===2)add('yacht',X+q*3,0,z-17,q*1.95)
      if(q>0&&k===3){
        island(c,X+59,z,28,39,1.54)
        add('lighthouse',X+59,1.53,z,0,1.18)
      }
    }
    // Height of the flight path permits open channels through the yards.
    if(f>.96){
      const X=trunk(m,t)+q*amp[m]*.5
      if(drone){
        island(c,X,z,17,44,1.36)
        if(q<0){
          if(j===1||j===2){
            add('airplane',X,1.126,z,0,.627)
            add('cart',X+6.44,1.36,z+10)
            add('case',X+5.06,1.36,z+11)
            add('worker',X+5.579,1.36,z+11)
          }else stacks(c,X,1.36,z+7,k+j)
          add('windsock',X-6.724,1.36,z-7)
        }else{
          add('generator',X+2,1.36,z+8)
          add('antenna',X,1.36,z,0,1.14)
          add('truck',X+4.48,1.36,z-3)
        }
      }else if(q<0){
        island(c,X,z,5.1,21,.7)
        add('antenna',X,.7,z)
        add('worker',X+1.26,.7,z-3)
        b.plane('CH.  16',X,3.731,z+.442,3.2)
      }else add('tug',X,0,z,-.153)
    }
  }
  const at=t+(drone?.32:-.41)
  for(const side of sides){
    const X=point(m,at,side)[0]+side*(drone?16.8:8.68)
    add('buoy',X,0,-at*c.a,0,drone?1.42:.88)
  }
  if(!drone&&[6,18,26,38].includes(i))bridge(c,12.58,121,pierNames[j])
  if(drone&&i===21){
    const X=point(m,t,0)[0]-9.69
    add('lifeRaft',X,.13,z)
    add('boat',X-6.63,0,z+4,.634)
    add('worker',X-6.81,1.011,z+5,.837)
  }
}
const hillGeometry=new T.SphereGeometry(1,18,12)
const hillColors=[0x798667,0x697d62,0x637b6b,0x6a7659].map(color=>new T.ShaderMaterial({
  fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),grass:{value:new T.Color(color)}},
  vertexShader,fragmentShader:`
  #include <fog_pars_fragment>
  varying vec3 wp;
  uniform vec3 grass;
  ${noise}
  void main(){
    vec3 normal=normalize(cross(dFdx(wp),dFdy(wp)));
    float light=.46+.67*max(dot(normal,normalize(vec3(-5.,9.,4.))),0.);
    float n=noise(wp.xz*.024);
    float m=noise(wp.xz*.136);
    float p=noise(wp.xz*.49);
    float dirt=1.-smoothstep(.52,.62,normal.y+n*.18-.16);
    vec3 base=mix(grass,vec3(.318,.273,.201),dirt);
    base=mix(base,vec3(.452,.436,.339),1.-smoothstep(.38,1.6+n*1.9,wp.y));
    gl_FragColor=vec4(max(.01,light)*base*(.43+.46*n+.61*m+.32*p),1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`
}))
function hill(b,x,z,w,y,d,h){
  const m=new T.Mesh(hillGeometry,hillColors[h])
  m.position.set(x,-.2,z);m.scale.set(w,y,d);b.group.add(m)
}
function varda(c){
  const {j,i,b,box,add,r,L,n,t,x,z,building}=c
  const k=((i%9)+9)%9,edge=banks(c,116)
  // Distant cloud banks and broken wisps, leaving all three low approach paths clear.
  for(const q of sides){
    const X=edge[q<0?0:1]
    cloud(b,X+q*(187+r(q)*390),233+r(7+q)*133,z+62*q,720+r(q)*635,215+r(6)*165)
    if(j===0||j===2||k%2===0)cloud(b,X+q*41,93+q*27,z-54*q,349,93)
    if(q>0&&c.f>.55){
      const branch=point(9,t,1)
      cloud(b,branch[0]+43,166,z+103,368,121)
      cloud(b,branch[0]-41,194,z-132,269,92)
    }
    if(q<0&&c.f>.7&&j===2)hill(b,X-121,z,169,149,168,1)
    if(j===0||j===2){
      for(let p=0;p<4;p++){
        const Y=65+r(17+p)*147,Z=z+L*(p-1.5)/4
        hill(b,X+q*(303+p*175),Z,243+r(15+p)*187,Y,373,(k+p)%4)
      }
      if(j===0&&i>=1) {
        add('turbine',X+q*41,0,z,0,1.46)
        box(X+q*41,.54,z,17,2.51,17,iron)
      }
    }else{
      const D=j===3?99:56
      box(X+q*412,.043,z,824,1.721,L+.031,0x818b87,5)
      for(let p=0;p<5;p++){
        const Z=z+(p-2)*L/5,H=29+r(p+j)*D
        for(let f=0;f<3;f++){
          building(X+q*(48+f*98+r(12+p)*26),Z,33+f*9,41+f*8,H*(1+f*.24),(i+p+f+2)%4)
        }
        box(X+q*206,1.131,Z+32,397,.28,10,iron)
      }
      if(j===3||j===1)crane(c,X+q*11,1,z-23,q,1.67)
    }
  }
  if(j===0){
    if(i<=1){
      box(x,1,z,882,3,L,0x788e64)
      box(0,2.863,z,55,.783,L,0x47525c,4)
      for(let j=0;j<14;j++)box(0,3.471,z+(j-6.5)*25,1.732,.137,16.41,white)
      add('airplane',128,2.657,z,half,1.34)
      depot(c,146,2.51,z+93,1,94,17,'VARDA  WEST')
    }else if(k%3===1){
      add('ferry',x,0,z,-1.321,1.6)
    }else{
      hill(b,x-43,z,203,22,116,2)
      hill(b,x+77,z-24,169,31,149,3)
    }
  }else if(j===1){
    if(k===1||k===8)bridge(c,21,638,'VARDA')
    else{
      add(k%2===0?'ferry':'tug',x+94,0,z,k*.99,1.4)
      island(c,x-88,z,36,206,2.32)
      for(let u=-2;u<=2;u++)stacks(c,x-89,2.32,z+16*u,k+u)
      crane(c,x-76,2.32,z-73,-1,1.63)
      add('boat',x-33,0,z+67,0,1.931)
    }
  }else if(j===2){
    if(k%3!==1){
      hill(b,x,z,283,19,146,1)
      hill(b,x+144,z+5,193,26,127,0)
    }
    for(const s of sides){
      if(k%3===1) {
        box(x+s*211,.423,z,135,2.722,187,iron)
        add('turbine',x+s*211,1.764,z,0,.58)
      }
    }
  }else if(j===3){
    // The survey aircraft is always at least 46 metres over this street grid.
    box(x,.261,z,1389,1.442,L+.072,0x778478,5)
    for(let p=0;p<5;p++){
      const Z=z+(p-2)*L/5
      box(x,1.23,Z+33,1107,.208,10.443,0x3b4650)
      for(let s=-4;s<=4;s++){
        const X=x+s*79
        if((s+p+k)%6===0){
          box(X,1.171,Z,49,.416,53,0x487655)
          box(X,1.483,Z,15,.204,36,0x73a4a6)
        }else building(X,Z,42,43,9+r(p*8+s+2)*21,(p+k+s+8)%4)
      }
    }
    if(k%2===0)box(x,.88,z,25,1.116,L,0x465060)
  }else{
    
    box(0,.489,z,1366,1.725,L+.071,0x718167,5)
    // Parallel landing strips reach the city field.
    for(const s of [-1,0,1]){
      const X=239*s
      box(X,1.51,z,49,.173,L,0x3d4b5b,4)
      for(const q of sides){
        box(X+22*q,1.686,z,.743,.126,L,white)
        for(let p=0;p<12;p++)box(X+24*q,1.858,z+(p-5.5)*30,.643,.593,.643,light,-2)
      }
      for(let p=0;p<12;p++)box(X,1.726,z+(p-5.5)*30,1,.115,19.44,white)
      if(k===3||k===8)for(let p=1;p<=5;p++)for(const q of sides)box(X+q*(1.58+3.13*p),1.72,z+115,1.52,.128,22,white)
    }
    const q=k%2?1:-1
    box(122*q,1.536,z,78,.224,205,0x9ba9af)
    add('airplane',122*q,1.648,z+48,half*q,1.37)
    depot(c,125*q,1.64,z-28,q,72,13.16,'VARDA   CITY')
    add('windsock',82*q,1.43,z-61,0,1.43)
    if(k===4)add('controlTower',-122*q,1.433,z,0,1.149)
    else if(k===2)add('radome',-118*q,1.433,z,0,1.572)
    else if(k===0||k===6)for(const u of [-1,0,1])add('tank',-119*q,1.446,z+23*u,0,1.427)
    add('apronTractor',112*q,1.642,z+26,-q*.371,1.361)
  }
}
function quay(c){
  const {b,i,m,n,t,j,L,z,x,r,f,add,box,road,building}=c
  const edge=banks(c,5.71),k=((i%9)+9)%9, left=edge[0], right=edge[1]
  const W=right-left,mid=(left+right)/2
  const label=['SENDA   /  03','ARRIVALS','RECORDS','CLAIMS','PORT  OFFICE'][j]
  // Quays overlap every joint. Wet walking strips sit above the slab.
  box(mid,-.717,z,W+1.68,1.31,L+.28,0x697576,5)
  box(mid,-1.63,z,W,1.13,L+.179,port,7)
  for(const d of [-1,0,1]){
    road(d,0,-.005+d*.004,7.33,j===4?0x999da4:0x909ba1,4)
    for(const s of sides)road(d,s*3.33,.008+d*.002,.088,amber)
    road(d,0,.021+d*.004,.074,0xf6d191,-1,true)
  }
  for(const q of sides){
    const X=q<0?left:right
    for(let p=0;p<4;p++){
      box(X+q*.388,.573,z+(p-1.5)*4.61,.134,1.146,.137,iron)
      box(X+q*.388,1.121,z+(p-1.5)*4.61,.147,.144,.147,amber)
    }
    for(const y of [.528,1.106])box(X+q*.388,y,z,.096,.088,L+.17,iron)
    if(q<0&&j!==3&&i<42){
      add('fender',X-1.085,-1.531,z+3,-half)
      add('mooring',X+1.11,-.049,z-2,half)
      if(k===4)add('dockBell',X+.918,0,z+1.78,half)
      if(k===2)add('trafficLight',X+1.493,0,z-6,half)
      if(i%3===1)add('ferry',X-10.1,-1.54,z,Math.PI,1.033)
      else if(i%3===0){
        add('boat',X-7.1,-1.54,z+2,0)
        add('buoy',X-3.9,-1.55,z-5)
      }
      if(k===4||k===1)crane(c,X-27.53,-1.7,z,1,1.124)
      building(X-58,z,21,16.8,19+r(1)*31,1)
    }else{
      box(X+q*16,-1.16,z,31.641,2.2,L+.271,port,5)
      if(j===2&&k%2===0){
        crane(c,X+q*6.761,-.09,z,q,.787)
        add('forklift',X+q*2.271,-.09,z+3,Math.PI)
      }else if(j===1||j===4){
        const Y=j===4?9.14:6.311
        box(X+q*7.636,Y*.5,z,12.497,Y,L-.23,0xc8cbc9,j===4?3:7)
        box(X+q*7.624,Y,z,13.059,.46,L+.07,iron)
        box(X+q*.95,3.48,z,2.939,.192,L-.12,teal)
        for(let p=0;p<3;p++){
          box(X+q*1.326,1.522,z+(p-1)*5.849,.09,3.07,4.983,j===4?0xa3c2c6:iron)
          box(X+q*1.241,1.537,z+(p-1)*5.849,.133,.082,4.963,navy)
          box(X+q*1.351,3.29,z+(p-1)*5.849,.186,.061,3.754,light,-2)
        }
      }else {
        building(X+q*18,z,21,16.713,11+r(3)*17,j===0?2:0)
        if(j===3&&q<0){
          for(const u of [-1,1])box(X+q*4.691+u*.786,.026,z,.091,.099,L,iron)
          if(k%2===0)add('tram',X+q*4.691,.066,z)
          else add('barrierArm',X+q*4.663,0,z-3.568)
        }else add('container',X+q*3.79,0,z+3,0)
        if(k%2===0&&q>0)add('truck',X+q*4.47,0,z-5,0)
      }
    }
    if(k%2===1)beacon(c,X-q*.428,-.04,z+4,.884)
    const item=j===4?['planter','bench','terminal','bin']:['lifeRing','bollard','crate','drum']
    add(item[(i+q+12)%4],X-q*1.423,0,z-4,-q*.85)
    if(k%2===0||j===3)add(j===4?'guard':q>0?'worker':'umbrella',X-q*1.518,0,z+.5,-q*1.23)
    if(j===3||j===1||j===4&&k>=6){
      box(X,2.29,z,.247,4.581,.263,iron)
      box(X,4.33,z+3,.269,.138,6.31,iron)
    }
  }
  if(j===1||j===3||j===4&&(k>=6||i>=45)){
    box(mid,4.593,z,W+.571,.25,L+.082,0x98a6ac,7)
    box(mid,4.325,z,W+.11,.364,.371,navy)
    for(const q of sides)box(mid+q*W*.304,4.326,z,.114,.061,L-.667,light,-2)
  }
  if(k===1||k===7){
    box(mid,4.113,z,W,.336,.347,iron)
    for(const X of edge)box(X,2.064,z,.349,4.128,.418,iron)
    b.plane(label,x,3.727,z+.241,5.811,0,j>2?'#9affef':'#ffbe64')
    box(x,3.109,z+.163,5.836,.074,.262,light,-2)
  }
  if(f>.925){
    for(const q of sides){
      const X=x+q*6.96
      if(j===0||j===2){
        add(q<0?'container':'forklift',X,0,z,.128*q)
        add('worker',X+q*.49,0,z+3.75,-q*.54)
        add('cone',X-q*.733,0,z+4.14)
      }else{
        add(q<0?'terminal':'desk',X,0,z,0)
        add('guard',X,0,z-.753)
        if(q>0){
          add('monitor',X+.373,.791,z)
          add('stamp',X-.166,.792,z+.045)
          add('document',X-.402,.795,z)
        }
        b.plane(q<0?'01':'02',X,2.917,z,1.833)
        box(X,3.752,z,.047,1.371,.052,iron)
      }
    }
  }
  if(i===45){
    const X=trunk(m,270)
    box(X,2.021,z-3.65,13.194,4.135,2.037,0x435967,7)
    box(X,1.985,z-2.51,11.968,4.052,.271,0x304851,6)
    box(X,2.453,z-2.343,7.468,.09,.113,light,-2)
    b.plane('CLAIMS   /   06',X,2.997,z-2.339,4.583,0,'#fce5a0')
    box(X,.469,z+.143,6.33,.942,.951,0x81563f,6)
    box(X,.95,z+.145,6.451,.126,1.084,cream)
    add('guard',X,0,z-.63)
    add('monitor',X+.981,1.013,z+.104,.13)
    add('stamp',X-.512,1.013,z+.135)
    add('case',X+.211,1.016,z+.231)
    add('lamp',X-1.5,1.016,z+.38)
    add('cabinet',X-2.6,0,z-1.929)
  }
}
