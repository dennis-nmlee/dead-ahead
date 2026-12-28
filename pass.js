import {woodland} from './conifer44.js?v=44'
import {rockSurface} from './ridge44.js?v=49'
// The Miren pass follows a cut through fractured slate. Rock faces are sampled
// at the same intervals as the tarmac, including on both sides of every fork.
import * as T from './three.js'
import {point,split,amp,rand} from './routes.js?v=36'
const sides=[-1,1], asphalt=0xb0bec9, orange=0xfe832d, yellow=0xf9c657, offwhite=0xfbeed3, steel=0x546271
const alpine=new T.MeshStandardMaterial({flatShading:true,roughness:1,color:0x878d8a})
const crag=new T.DodecahedronGeometry(1,1), rock=new T.MeshStandardMaterial({flatShading:true,roughness:1})
const bank=new T.MeshPhongMaterial({flatShading:true,vertexColors:true,side:T.DoubleSide})
const bend=t=>Math.sin(t*.211)+.47*Math.cos(t*.079)
const marks=['MIREN  08','PASS  06','HOSTEL  04','MIREN  02','DEPOT  01']
const post=['01   ·   A','02   ·   B','03   ·   C','04   ·   D','05   ·   E']
function ridge({m,n,b,seed,r}){
 const v=[],c=[],ind=[],hill=m===7
 const tint=new T.Color(),stone=0x46504f
 if(!alpine.map){rockSurface(alpine,3.68);rockSurface(rock,3.35);rockSurface(bank,2.85)}
 const faces=new T.InstancedMesh(crag,hill?alpine:rock,hill?48:14)
 const transform=new T.Matrix4(),scale=new T.Vector3()
 for(const sign of sides){
  for(let i=0;i<=12;i++){
   const t=n+i*.5,[x,y,z]=point(m,t,sign),off=hill?6:13
   const base=sign<0?1:.2+.3*bend(t)
   const layers=hill?[[off,-.28,0x74756b],[off+4,base*2,0x58705d],[off+10,base*12,stone],[off+19,base*20,0x646f67],[off+35,base*31,0x82877c],[off+56,base*35+19,0x83928f],[off+76,base*34+27,0xb2bcb6],[off+100,base*33+39,0xdce6e1]]:
     [[off,-.2,0xa48459],[off+4,2,0x506951],[off+9,5,0x4d635b],[off+15,8,0x3f5351],[off+19,13,0x8ca19a],[off+24,14,0xa3b4a8],[off+30,18,0xdce6e1]]
   layers.forEach(([dist,hue,tone],h)=>{
    const noise=rand(seed,34*t+sign*7+h),dirt=h?noise-.5:0
    const p=v.length/3,k=layers.length
    v.push(x+sign*(dist+dirt*h),y+hue+dirt*h*(hill?2:.8),z)
    tint.setHex(tone).multiplyScalar(.62+.56*noise);c.push(tint.r,tint.g,tint.b)
    if(i&&h)ind.push(p-k-1,p-k,p,p-k-1,p,p-1)
   })
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ind);g.computeVertexNormals()
 const uv=[]
 for(let i=0;i<v.length;i+=3)uv.push(v[i+2]*.154,(v[i+1]+v[i]*.26)*.154)
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.Mesh(g,bank);mesh.userData.local=true;b.group.add(mesh)
 for(let h=0;h<faces.count;h++){
  const t=n+r(h)*6,q=h%3===0?1:-1,[x,y,z]=point(m,t,q)
  const size=hill?(q===1?.9:2)*(1+2*r(h+25)):1.7
  transform.makeRotationY(r(h+41)*3).scale(scale.set(size,.7*size+(.55+r(h+39))*size,size*1.5))
  transform.setPosition(x+q*((hill?7:14)+size*1.8+r(h+75)*size),y+(hill?size:0),z)
  faces.setMatrixAt(h,transform);faces.setColorAt(h,tint.setHSL(.3+.2*r(h+62),.08,.23+r(h+94)*.29).multiplyScalar(hill?3.2:1))
 }
 b.group.add(faces)
}
function terrain(ctx){
 const {m,n,j,road,add,box,r}=ctx,camp=m===8,w=camp?3.5:4.5
 for(const d of [-1,0,1]){
  road(d,0,-.09+.006*d,w*2+3,camp?0x8d856b:0x646864,5)
  road(d,0,d*.009,w*2,camp?0xb7b6ad:0xe0ebf4,camp?17:18)
  // Only paint independent lanes. Three overlapping road ribbons otherwise
  // draw a crosshatch of contradictory lines through the merge and fork.
  if(!camp)for(let k=0;k<12;k++){
   const t=n+k*.5,f=split(t+.25)*amp[m]
   if(d&&f<4.5||!d&&f>.12&&f<4.5)continue
   const [x,y,z]=point(m,t,d),[xx,yy,zz]=point(m,t+.5,d)
   for(const q of sides)if(q<0||k%2===0){
    const h=.025+.005*d
    ctx.b.strip(x+q*.08,y+h,z,xx+q*.08,yy+h,zz,.092,yellow)
   }
  }
  for(const q of sides){
   if(camp)road(d,q*(w-.24),.018+.004*d,.07,0xac8c4a)
   if(camp)continue
   for(let k=0;k<12;k++){
    const t=n+k*.5,u=t+.5
    const outer=q===d,inner=Math.min(split(t),split(u))*amp[m]>11
    const [ax,ay,az]=point(m,t,d),[bx,by,bz]=point(m,u,d)
    if(!outer&&!inner)continue
    const white=q*(w-.24)
    ctx.b.strip(ax+white,ay+.023,az,bx+white,by+.023,bz,.13,0xfdf2d3)
    const mid=(ax+bx)*.5+q*(w+.16),yaw=-Math.atan2(bx-ax,az-bz)
    const rail=Math.hypot(bx-ax,az-bz)
    box(mid,.5*(ay+by)+.53,(az+bz)/2,.145,.23,rail+.12,steel,-1,yaw)
    box(ax+q*(w+.16),ay+.41,az,.13,.92,.17,0x424746)
    box(ax+q*(w+.16),ay+.88,az,.26,.19,.12,q>0?0xffc469:0xff7542,-2,yaw)
    if(k%3===0&&outer){
     const scale=.65+r(k+q)*1.1
     add('pine',ax+q*(w+3+r(k+q+9)*1.5),ay-.8,az,3*r(k+4),scale)
    }
   }
  }
 }
}
export function pass(ctx){ridge(ctx);terrain(ctx);if(ctx.m===7)mountain(ctx);else shelter(ctx);woodland(ctx.b)}
function mountain(ctx){
 const {n,i,j,r,b,add,box,t}=ctx
 // The high road has an open gorge. The low road ducks through a gallery.
 for(let h=0;h<12;h++){
  const T=n+h*.5,[X,Y,Z]=point(7,T),s=split(T)*45,F=split(T+.5)*45
  box(X,Y-12,Z,180,1,6.7,0x304948)
  if(s>18&&F>18&&h%2===0)for(const q of sides){
   add('pine',X+q*s*.5,Y-8+3*r(4+h),Z,Math.PI*r(h),1.45+r(8+h))
   box(X+q*s,Y-5,Z,5.6,9.6,1.5,0x6e7773)
  }
  if(s<31||F<31)continue
  const [x,y,z]=point(7,T,-1),[xx,yy,zz]=point(7,T+.5,-1)
  const cx=(x+xx)*.5,cy=(y+yy)*.5,cz=(z+zz)*.5
  const angle=-Math.atan2(xx-x,z-zz),l=Math.hypot(xx-x,z-zz)+.42
  box(cx,cy+6.08,cz,17,1.35,l,0x687370,7,angle)
  box(cx,cy+5.31,cz,4,.08,.25,h%3===0?0xff9e34:0xffe1a6,-2,angle)
  for(const q of sides){
   box(x+q*6.1,y+2.75,z,.82,5.8,.99,0x636762,-1,angle)
   box(x+q*6.1,y+1.15,z,.86,.62,1.02,orange,-2,angle)
   if(q<0||j%2===0)box(cx+q*6.35,cy+2.62,cz,.53,6.2,l+.21,0x585d5b,7,angle)
  }
  if(h%2===1){
   box(X+s+6.5,Y-2,Z,.38,10,.5,steel)
   box(X+s+6.5,Y+3.05,Z,.75,.28,.76,0xff8c41,-2)
  }
 }
 if(i===1||i===0||i===5){
  const [x,y,z]=point(7,t)
  const label=i===1?'↖  A     •     B  ↗':marks[j]
  b.plane(label,x,y+5.84,z+.27,8.7,0,'#fdf3db')
  box(x,y+5.84,z,17,1.85,.46,0x324444)
  for(let q of sides){
   box(x+6.8*q,y+2.79,z,.21,6.5,.4,0x4d5c60)
   box(x+6.8*q,y+6.8,z,.45,.3,.45,orange,-2)
  }
 }
 if(i===4)for(let k=0;k<7;k++){
   const [x,y,z]=point(7,n+1.5+k*.53,-1)
   add('cone',x-3.91,y,z,0,1.2)
 }
 // Narrow rivulets catch the overcast sky, following the grade of the
 // exposed road. Broken edges preserve the paint underneath.
 if(i>=1&&i<=4)for(let h=0;h<16;h++){
   const t=n+r(h)*5.6
   if(t<8.6)continue
   const [x,y,z]=point(7,t,1)
   const len=.53+r(50+h)*2.62
   const X=x+r(30+h)*5.83-2.85
   for(let j=0;j<3;j++){
    const run=r(70+h+j)
    box(X+run*.92-.46,y+.033+j*.003,z+.07*j,len*(.49+run*.47),.006,.011+.045*run,j===0?0x708184:0x495b63,-1,.053)
   }
 }
 if(i===2){
  const [x,y,z]=point(7,t)
  add('windsock',x+8,y-1,z,0,1.4)
  add('antenna',x-12,y-.5,z+.5,0,1.22)
  box(x+8,y-.58,z,7,.88,7,0x737773)
  box(x-12,y-.68,z,7,.88,7,0x736c66)
 }
 if(i===4){
  const [x,y,z]=point(7,n+5.75,1)
  box(x+14,y-.05,z,16,.49,38,0x647073)
  add('bus',x+10,y+.2,z,0)
  add('bus',x+14,y+.2,z,0)
  box(x+20,y+3.3,z,6,7,35,0xcbc4b3,2)
 }
}
function tent(ctx,x,z,q,role){
 const {box,add}=ctx,canvas=role?0x497374:0xc1ab7f
 box(x,1.17,z,5.9,2.3,6.6,canvas)
 for(const d of sides){
  box(x+d*1.53,2.8,z,3.44,.17,7,role?0x455e65:0xf1dbad,-1,0,-d*.33)
  box(x+d*3.1,1.07,z,.13,2.22,6.7,0x7c8b84,-1,0,d*.13)
  box(x+d*3.12,2.17,z,.16,.18,6.85,0xe3c799)
  box(x+d*1.76,1.29,z+3.31,1.05,.67,.035,role?0x334a51:0x585a47)
  box(x+d*.78,.96,z+3.39,.12,1.96,.06,offwhite)
 }
 box(x,1,z+3.35,1.51,2,.07,0x242e31)
 box(x,-.057,z,6.7,.10,7.3,0x45463e)
 for(let h=-1;h<=1;h++){
  box(x-q*3.18,1.2,z+h*1.92,.08,.76,1.32,0x192e31)
  box(x-q*3.24,1.22,z+h*1.92,.06,.046,1.3,0xc5b89c)
 }
 add('crate',x-q*2.17,0,z+4,.45);add('lamp',x-q*2.17,.94,z+4)
}
function lodge(ctx,x,z,q){
 const {j,box,add}=ctx,h=j===4?5.8:8.6
 box(x,h/2,z,8,h,10.2,0x9b8668,6)
 for(let s of sides)box(x+s*2.14,h+.64,z,4.7,.3,11.2,0x465356,7,0,-s*.36)
 for(let row=0;row<(j===4?2:3);row++){
  for(let col=-1;col<=1;col++){
   const y=1.6+2.8*row,Z=z+3*col,X=x-4.02*q
   box(X,y,Z,.14,1.68,2.04,0xe4dabf)
   box(X-.09*q,y,Z,.08,1.39,1.81,(row+col)%2?0xc19760:0x34404a,-2)
   box(X-.14*q,y,Z,.08,1.39,.08,0x282e33)
   box(X-.21*q,y-.86,Z,.68,.17,2.28,0x52412f)
   if(!col)continue
   box(x+col*1.83,y,z+5.11,1.8,1.58,.1,0x3d5158)
   box(x+col*1.83,y,z+5.24,1.92,.08,.14,0xd8cec3)
  }
 }
 box(x-5.4*q,2.68,z,3.5,.27,9,0x414743,7)
 for(let u of sides)box(x-6.73*q,1.32,z+u*3.8,.17,2.72,.17,0x614f39)
 add('bench',x-5.08*q,0,z,1.57)
}
const shadowGeo=new T.CircleGeometry(1,12).rotateX(-Math.PI/2)
const shadowMat=new T.MeshBasicMaterial({color:0x1e2124,transparent:true,opacity:.43,depthWrite:false})
function shelter(ctx){
 const {box,b,add,n,i,j,t,L,z,x,r,pick}=ctx
 box(x,-.215,z,56,.39,L+.05,0xa49978,5)
 const shade=new T.InstancedMesh(shadowGeo,shadowMat,8)
 let pos=0
 function ao(X,Z,w,l){
  shade.setMatrixAt(pos++,new T.Matrix4().makeScale(w,1,l).setPosition(X,.023,Z))
 }
 b.group.add(shade)
 const crowd=['commuter','worker','guard','courier']
 for(const q of sides){
  const sideXs=Array.from({length:13},(_,k)=>q*point(8,n+k/2,q)[0])
  const edge=q*Math.max(...sideXs)
  const bay=edge+q*6.15
  ao(bay,z,2.65,6.14)
  const isBus=(i+q)%3===0||q>0&&i===4
  if(isBus){
   add('bus',bay,0,z,q===1?Math.PI:0)
   add('luggage',bay-q*2.35,0,z-1.6)
   add('cone',bay-q*1.8,0,z+4.4)
  }else if(j===0||j===4)lodge(ctx,edge+q*10.2,z,q)
  else tent(ctx,edge+q*8.2,z,q,j%2===0)
  for(let h=0;h<3;h++){
   const when=n+.72+h*2.18,[X,,Z]=point(8,when,q)
   const P=X+q*(3.25+.43*r(h+q))
   ao(P,Z,.46,.36)
   add(pick(crowd,h+4*q),P,0,Z,-q*(1+r(h)))
   if(h===1)add('suitcase',P-q*.52,0,Z+.53,1.2)
   if(h===2)add('pine',P+q*8.9,-.46,Z+1.8,r(i)*4.3,.95)
   if(split(when)>.91){
    const mid=X-q*5
    add(q<0?'pine':'bollard',mid,0,Z,r(23+h),q<0?.48:1.3)
   }
  }
  if(i%3===0){
   const [X,,Z]=point(8,t-1.32,q)
   add('streetlight',X+q*3.1,0,Z,-q*1.55,.84)
  }
 }
 if(i===0){
  box(x,4.62,z,15,.5,.5,0x465255)
  b.plane(post[j],x,4.64,z+.32,4.72)
  for(const q of sides)box(x+q*5.8,2.31,z,.28,4.62,.32,0x344543)
 }
 if(i===5){
  const [X,,Z]=point(8,t+2)
  lodge(ctx,X,Z,1);b.plane('MIREN',X,3.24,Z+5.45,4.5)
 }
}
