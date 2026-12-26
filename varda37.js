// Varda, the Willow quay. Metres, Y up. All moving pieces take their phase
// from the same clock, including the short stretch of time at the crossing.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=36'
import {ease,rand,clamp} from './routes.js?v=36'

const V=T.Vector3,pi=Math.PI,sin=Math.sin,cos=Math.cos,sides=[-1,1]
const cream=0xffedc4,stone=0xe2bf95,iron=0x26343f,gold=0xd39146,wood=0x84492e
const white=0xfffaea,orange=0xff5814,slate=0x46556c,blue=0x16718b
const unit=new T.BoxGeometry(),round=new T.IcosahedronGeometry(.5,0),oval=new T.IcosahedronGeometry(.5,1)
const cylinder=new T.CylinderGeometry(.5,.5,1,16),cap=new T.CylinderGeometry(.34,.5,1,16)
const basic=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const sun=new V(.72,.82,.34).normalize(),up=new V(0,1,0)
const m=new T.Matrix4(),norm=new T.Matrix3(),q=new T.Quaternion(),v=new V(),a=new V(),n=new V(),color=new T.Color()
function mesh(parent,geometry,material,x=0,y=0,z=0){
 const o=new T.Mesh(geometry,material)
 o.userData.local=true;o.position.set(x,y,z);parent.add(o)
 return o
}
// A painted daylight pass. Shade each piece before joining it to the rest
// of its city block so thousands of iron braces need just one draw.
class Paint {
 constructor(span=0){
  this.p=[];this.rgb=[];this.i=[];this.uv=[]
  this.span=span
  if(span)this.cells=new Map()
 }
 add(g,x,y,z,w,h,d,col,rot=null,unlit=false,tile=false){
  // Small static batches are worth the extra draws on the CPU fallback.
  // Only project triangles in city blocks that intersect the current view.
  if(this.cells){
   const bucket=i=>Math.round(i/this.span)
   const key=Math.max(w,h,d)>2*this.span?'long':bucket(x)+128*bucket(z)+16384*bucket(y)
   if(!this.cells.has(key))this.cells.set(key,new Paint())
   return this.cells.get(key).add(g,x,y,z,w,h,d,col,rot,unlit,tile)
  }
  const {position:p,normal:N,uv:U}=g.attributes,b=this.p.length/3
  m.compose(a.set(x,y,z),rot||q.identity(),v.set(w,h,d));norm.getNormalMatrix(m)
  color.set(col)
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m)
   this.p.push(v.x,v.y,v.z)
   n.fromBufferAttribute(N,i).applyNormalMatrix(norm)
   const f=unlit?1:.43+.13*n.y+.56*Math.max(0,n.dot(sun))
   const ao=g===unit&&!unlit?.85+.16*U.getY(i):1
   this.rgb.push(color.r*f*ao,color.g*(.88*f+.075)*ao,color.b*(.66*f+.24)*ao)
   if(tile)this.uv.push(U.getX(i)*Math.max(1,Math.round((N.getX(i)?d:w)/16)),U.getY(i)*Math.max(1,Math.round(h/16)))
  }
  for(let i=0;i<(g.index?.count??p.count);i++)this.i.push(b+(g.index?g.index.array[i]:i))
 }
 box(x,y,z,w,h,d,c,unlit=false){this.add(unit,x,y,z,w,h,d,c,null,unlit)}
 ball(x,y,z,w,h,d,c,detail=false){this.add(detail?oval:round,x,y,z,w,h,d,c)}
 rod(x,y,z,X,Y,Z,w,c,d=w){
  v.set(X-x,Y-y,Z-z)
  const h=v.length()
  this.add(unit,(x+X)/2,(y+Y)/2,(z+Z)/2,w,h,d,c,q.setFromUnitVectors(up,v.normalize()))
 }
 post(x,y,z,r,h,c,taper=false){this.add(taper?cap:cylinder,x,y,z,r*2,h,r*2,c)}
 finish(parent,mat=basic){
  if(this.cells){
   for(const cell of this.cells.values()){
    const object=cell.finish(parent,mat)
    object.userData.static=true
   }
   return
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
  if(this.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  g.setIndex(this.i)
  return mesh(parent,g,mat)
 }
}
let plaster
function windows(){
 if(plaster)return plaster
 if(typeof document==='undefined')return basic
 const pad=document.createElement('canvas');pad.width=pad.height=512
 const b=pad.getContext('2d')
 const rect=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)}
 rect(0,0,512,512,'#fff9f1')
 for(let i=0;i<32;i++)rect(0,16*i,512,1,'#dccab6')
 for(let j=0;j<4;j++){
  const y=j*128
  for(let k=0;k<5;k++){
   const x=Math.floor(k*102.4)+23
   rect(x-7,y+13,72,96,'#ead5b7');rect(x-4,y+12,65,98,'#fffcf4')
   rect(x,y+17,55,86,'#2d3542')
   const glow=rand(j,k)>.84
   for(let i=0;i<2;i++){
    const u=x+5+i*24
    rect(u,y+21,21,79,glow?'#ffdc94':'#577485')
    rect(u,y+22,21,9,glow?'#dd8645':'#394454')
    rect(u,y+43,21,55,glow?'#ffb355':'#465361')
    rect(u,y+46,5,48,'#ffffff59')
   }
   for(let i=1;i<4;i++)rect(x+1,y+19+20*i,53,2,'#f6f2e5')
   rect(x+26,y+19,3,82,'#fff8ec')
   rect(x-9,y+9,74,6,'#fffef9');rect(x-9,y+15,74,3,'#b29f92')
   rect(x-9,y+105,74,5,'#fffef9');rect(x-9,y+110,74,4,'#bba392')
   for(let i=0;i<11;i++)rect(x-5+i*6.3,y+78,2,27,'#353644')
   for(const h of [76,80,101])rect(x-6,y+h,68,2,'#292e39')
  }
  if(j===0||j===2){
   rect(0,y+111,512,8,'#fffdf0');rect(0,y+119,512,8,'#b6a79a')
  }
 }
 const map=new T.CanvasTexture(pad)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 return plaster=new T.MeshBasicMaterial({map,vertexColors:true})
}
// Two layers of slate roof, dormers, chimney pots and a continuous cornice.
function row(parent,x,z,count,step,seed,detail=true){
 const b=new Paint(parent.userData.span),walls=new Paint(parent.userData.span),width=16,depth=13
 for(let j=0;j<count;j++){
  const X=x+width*j*step,H=14+Math.floor(rand(seed,j)*6)
  const c=[0xffefcd,0xeac5a9,0xfff5e5,0xf4dbbc,0xd6e1e2][j%5]
  walls.add(unit,X,H/2,z,width-.08,H,depth,c,null,false,true)
  b.box(X,H,z,width+.15,.48,depth+.6,cream)
  b.box(X,H+1.67,z,width,2.96,depth-.65,slate)
  b.box(X,H+3.42,z,width-.42,.88,depth-2.2,0x364457)
  b.box(X+4,H+4.56,z,.95,2.41,2.37,stone)
  if(!detail)continue
  for(let k=-1;k<=1;k++)b.box(X+4,H+5.93,z+k*.7,.42,.7,.43,wood)
  for(const s of sides){
   b.box(X,H*.52,z+6.65*s,width,.26,.7,cream)
   for(let k=-2;k<=2;k++){
    const dx=X+k*3.14
    b.box(dx,H+1.17,z+6.14*s,1.53,2.1,.71,stone)
    b.box(dx,H+1.14,z+6.52*s,1.08,1.61,.08,iron)
    b.box(dx,H+2.29,z+6.21*s,1.82,.22,1.06,cream)
   }
  }
 }
 walls.finish(parent,windows());b.finish(parent)
}
function dome(b,x,z,r,y){
 b.box(x,y*.5,z,r*2.54,y,r*2.63,stone)
 b.box(x,y,z,r*2.73,.86,r*2.77,cream)
 b.post(x,y+r*.25,z,r,.5*r,cream)
 for(let i=0;i<18;i++){
  const dx=x+r*sin(i*pi/9),dz=z+r*cos(i*pi/9)
  b.post(dx,y+r*.26,dz,r*.065,r*.47,i%2?stone:cream)
 }
 b.post(x,y+r*.55,z,1.08*r,.14*r,gold)
 b.ball(x,y+r*.62,z,2*r,2*r,2*r,0x428078,true)
 b.post(x,y+1.66*r,z,r*.19,r*.4,cream)
 b.post(x,y+1.91*r,z,r*.24,r*.21,gold,true)
 b.post(x,y+2.25*r,z,.19,.77*r,gold)
 b.ball(x,y+2.63*r,z,.84,.84,.84,cream,true)
}
function tree(b,x,z,s,k,base=.1){
 const r=rand(37,k),bark=0x715043
 b.box(x,base+1.81*s,z,.27*s,3.62*s,.26*s,bark)
 for(let i=0;i<5;i++){
  const dx=sin(i*2.4+r)*s,dz=cos(i*2.4+r)*s
  b.rod(x,base+(1.34+i*.27)*s,z,x+dx,base+(3.28+i*.46)*s,z+dz,.126*s,bark)
  b.ball(x+dx,base+(3.55+i*.48)*s,z+dz,(2.9+r)*s,3.21*s,(3.14+r)*s,[0x436344,0x597937,0x658c43,0x87a844,0xb0b748][(i+Math.floor(r*2))%5])
 }
 b.ball(x,base+5.88*s,z,3.66*s,3*s,3.1*s,r>.55?0xd7bc4b:0x93ad50)
}
function lamp(b,x,z){
 b.box(x,2.29,z,.112,4.58,.112,iron)
 b.box(x,.49,z,.24,.98,.24,iron)
 b.box(x,4.61,z,.48,.14,.48,iron)
 b.box(x,4.92,z,.373,.58,.373,0xffe7aa,true)
 b.box(x,5.26,z,.54,.15,.54,iron)
 b.ball(x,5.43,z,.28,.37,.28,gold)
}
function ironwork(parent){
 const b=new Paint(parent.userData.span),dark=0x513638,rust=0xb16337
 // Bell-shaped silhouette. The open light well runs through every deck.
 for(const s of sides){
  b.box(0,96,s*5.27,12.64,.45,2.67,iron)
  b.box(s*5.27,96,0,2.67,.45,12.64,iron)
  for(const h of [96.34,97.34]){
   b.box(0,h,s*4.04,8.15,.123,.123,gold)
   b.box(s*4.04,h,0,.123,.123,8.15,gold)
  }
  for(let i=-8;i<=8;i++){
   b.box(i*.49,96.82,s*4.04,.064,1.04,.064,rust)
   b.box(s*4.04,96.82,i*.49,.064,1.04,.064,rust)
  }
  for(const t of sides){
   b.post(s*4.44,97.33,t*4.44,.44,2.76,rust,true)
   b.ball(s*4.44,98.96,t*4.44,.89,1.19,.89,gold,true)
  }
 }
 const rim=y=>4.4+17.4*((96-y)/96)**2.08
 for(let y=0;y<96;y+=6){
  const r=rim(y),u=rim(y+6)
  for(const s of sides){
   for(const t of sides){
    for(const off of [-.57,.57])for(const dz of [-.57,.57]){
     b.rod(r*s+off,y,r*t+dz,u*s+off,y+6,u*t+dz,.29,rust)
    }
    b.rod(r*s,y,r*t-.57,u*s,y+6,u*t+.57,.16,gold)
    b.rod(r*s-.57,y,r*t,u*s+.57,y+6,u*t,.16,gold)
    if(y>=24){
     b.rod(r*s,y,r*t,-u*s,y+6,u*t,.21,dark)
     b.rod(r*s,y,r*t,u*s,y+6,-u*t,.21,dark)
    }else{
     b.rod(r*s,y,r*t,(u-3.8)*s,y+6,u*t,.4,dark)
     b.rod(r*s,y,r*t,u*s,y+6,(u-3.8)*t,.4,dark)
    }
   }
   if(y<24)continue
   const deck=y%24===0
   for(const [h,w,c] of [[0,.4,dark],[.46,.13,gold],[-.44,.13,rust]]){
    b.box(0,y+h,r*s,r*2,w,w,c)
    b.box(r*s,y+h,0,w,w,r*2,c)
   }
   if(deck){
    b.box(0,y-.46,(r+.71)*s,r*2+4,.56,3.48,iron)
    b.box((r+.71)*s,y-.46,0,3.48,.56,r*2+4,iron)
    for(let i=-9;i<=9;i++){
     const t=i*r/10
     b.box(t,y+.32,(r-1)*s,.09,1.12,.09,gold)
     b.box((r-1)*s,y+.32,t,.09,1.12,.09,gold)
    }
    b.box(0,y+.88,(r-1)*s,r*2,.11,.11,cream)
    b.box((r-1)*s,y+.88,0,.11,.11,r*2,cream)
   }
  }
 }
 for(const s of sides){
  for(let i=-8;i<8;i++){
   const pt=k=>[k*2,21.9-15*(k/8)**2,s*(14+5*(k/8)**2)]
   const [x,y,z]=pt(i),[u,h,d]=pt(i+1)
   b.rod(x,y,z,u,h,d,.64,rust)
   b.rod(x,y+1,z,u,h+1,d,.24,gold)
   b.rod(x,y,z,x,24,s*14,.17,dark)
  }
  for(const k of sides)b.box(s*21.4,1.5,k*21.4,6,3,6,stone)
 }
 b.finish(parent)
}
function gardens(parent,low){
 const b=new Paint(parent.userData.span),decor=new Block()
 b.box(0,-.24,-24,540,.48,206,0x92a956)
 b.box(0,.012,-40,14,.025,170,0xead1a1)
 for(const z of [-33,-74,-102,-119])b.box(0,.03,z,122,.036,6,0xe6c997)
 for(const s of sides){
  b.box(s*21,.01,-67,4,.03,107,0xe9cf96)
  for(let i=0;i<14;i++){
   const z=-27-7*i,x=s*(11+.73*sin(i*4))
   tree(b,x,z,1.04+.33*rand(888,i),s*i)
   b.post(x-1.2,.051,z-.31,3,.008,0x6f883f)
   if(!low)tree(b,s*26,z,1.4,s*i+39)
   if(i%2===0)lamp(b,s*6.94,z)
   if(i%4===1)decor.add('bench',s*7.66,.04,z,s<0?pi/2:-pi/2)
  }
  for(const z of [-48,-62,-90,-111]){
   b.box(s*8.12,.43,z,1.45,.79,9.91,0x49612f)
   b.box(s*8.12,.875,z,1.3,.16,9.5,0xb85355)
  }
  decor.add('fountain',s*17,.04,-75,0,2)
  decor.add('statue',s*5.6,.08,-107,0,1.17)
 }
 b.post(0,.041,0,17,.049,0xe9c38c)
 b.post(0,.083,0,12,.049,0x638479)
 b.post(0,.131,0,10,.049,cream)
 for(let i=0;i<16;i++)b.rod(0,.18,0,sin(i*pi/8)*(i%2?6:10),.18,cos(i*pi/8)*(i%2?6:10),.54,i%2?0xc9904e:0x557472,.083)
 b.post(0,.26,0,3.1,.16,gold)
 b.post(0,.42,0,2.67,.26,0x547677)
 b.post(0,.043,-52,6,.036,0xe3bf86)
 b.post(0,.074,-52,4.67,.036,cream)
 decor.add('fountain',0,.098,-52,0,1.35)
 b.finish(parent);parent.add(decor.finish())
 for(let j=0;j<10;j++){
  const strip=new T.Group();parent.add(strip);strip.userData.span=parent.userData.span
  row(strip,-81,0,11,1,92+j,false)
  strip.rotation.y=pi/2
  strip.position.set((j%2?1:-1)*(46+19*(j>>1)),0,-46)
 }
}
// The two translucent voile panels are part of the left doorway. Draw
// them back on their track before the camera reaches the open windows.
const voile=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){float f=sin(47.*v.x+.3*sin(3.*v.y));gl_FragColor=vec4(.87,.98,1.,.21+.09*f);}`
})
function flat(parent,low){
 const b=new Paint(),props=new Block(),balconies=[]
 const wall=0xf9deb4
 // A full-width open arcade beneath the two neighbouring flats.
 b.box(0,4.71,-133.5,17.2,.58,11.3,stone)
 b.box(0,9.67,-133.5,17.36,.52,11.62,cream)
 b.box(0,7.12,-133.5,.24,4.8,11.4,0x487477)
 for(const x of [-8.45,0,8.45]){
  for(const z of [-127.9,-133,-139.1]){
   b.box(x,2.36,z,.83,4.61,.84,stone)
   for(const y of [.34,4.2])b.box(x,y,z,1.22,.62,1.23,cream)
  }
 }
 for(const s of sides){
  const x=s*4.3,empty=s<0,shutter=empty?0x1489a6:0x942f25
  const door=new Paint(),trim=new Block()
  for(const k of sides){
   for(const z of [-128,-139]){
    b.box(x+3.37*k,7.2,z,1.86,4.42,.31,wall)
    b.box(x+2.45*k,7.2,z,.18,4.4,.44,white)
    // A slight angle on the open shutters gives the reveal some depth.
    door.box(x+3.08*k,7.08,z+(z===-128?.26:-.26),1.08,3.97,.148,shutter,true)
    for(let j=0;j<18;j++)door.box(x+3.08*k,5.33+j*.2,z+(z===-128?.35:-.35),.91,.081,.062,empty?0x6dbbc1:0xc45b43)
    b.box(x,9.07,z,4.86,.68,.18,empty?0x284d59:0xcb762d)
    b.box(x,8.77,z,5.42,.13,.4,white)
    for(let j=-3;j<=3;j++)b.box(x+j*.65,9.04,z,.075,.59,.26,cream)
   }
  }
  door.box(x,4.86,-126.88,7.3,.27,2.33,cream)
  for(let j=-13;j<=13;j++){
   door.box(x+j*.27,5.52,-125.76,.045,1.06,.049,iron)
   if(j%2===1)door.ball(x+j*.27,5.83,-125.76,.104,.18,.097,gold)
  }
  door.box(x,6.05,-125.76,7.16,.087,.11,iron)
  door.box(x,5.13,-125.76,7.16,.074,.11,iron)
  for(const k of sides){
   door.box(x+k*3.52,6.04,-126.81,.081,.088,2.17,iron)
   trim.add('planter',x+k*3.01,5,-126.5,0,1.08)
  }
  door.box(x,5.44,-125.62,4.76,.52,.4,shutter,true)
  door.box(x,5.68,-125.62,4.91,.078,.52,cream)
  for(let j=-14;j<=14;j++){
   const dx=x+j*.152,h=.15*rand(j,87)
   door.ball(dx,5.79+h,-125.62,.31,.29,.33,0x557e45)
   door.ball(dx,5.942+h,-125.59,.164,.2,.19,empty?white:0xff734b)
  }
  // Canvas shop shade above the colonnade.
  for(let j=-7;j<=7;j++){
   const dx=x+j*.509
   b.rod(dx,4.51,-127.89,dx,3.93,-124.26,.511,j%2===0?0x983e2c:cream,.105)
   b.box(dx,3.83,-124.26,.511,.221,.095,j%2===0?0x983e2c:cream)
  }
  if(!empty){
   door.box(x,6.89,-129.6,5.3,3.91,.1,0xffba5b,true)
   for(const k of sides)for(let j=0;j<6;j++)door.box(x+k*(1.52+j*.17),6.96,-128.73,.21,3.85,.32,j%2===0?0xf58434:0xfcab3e,true)
   trim.add('commuter',x+.43,5,-126.96,-.43,1.23)
   door.box(x-1,5.98,-127.3,.066,1.92,.08,iron)
   door.post(x-1,7.07,-127.3,.43,.51,0xfff7af,true)
  }
  const object=door.finish(parent)
  object.add(trim.finish())
  if(empty)for(const k of sides){
   const cloth=mesh(object,new T.PlaneGeometry(2.48,3.69),voile,x+1.24*k,6.913,-127.64)
   const hem=new Paint()
   hem.box(-1.205*k,0,0,.057,3.69,.037,cream)
   hem.box(0,-1.74,0,2.47,.065,.027,blue)
   hem.finish(cloth)
   cloth.userData.pull=k
  }
  balconies.push({object,focus:new V(x,5.44,-125.4),side:s,safe:empty})
 }
 // Inside the open flat. A stripe of afternoon light falls across the rug.
 props.box(-4.3,5.002,-133.5,8.3,.025,10.92,white,6)
 props.box(-4.67,5.036,-133.6,4.32,.029,5.31,0x8a4034,12)
 for(const s of sides){
  b.box(-4.67+s*1.99,5.058,-133.6,.056,.01,5.13,gold)
  b.box(-4.67,5.058,-133.6+s*2.4,4.08,.01,.058,gold)
 }
 for(const x of [-8.31,-.25]){
  b.box(x,6.02,-133.53,.16,1.92,10.77,0x476268)
  for(const y of [5.19,6.92,9.31])b.box(x,y,-133.48,.3,.14,10.77,cream)
 }
 props.add('sofa',-7.42,5.03,-133.22,pi/2,1.51)
 props.add('planter',-7.52,5.03,-136.12,0,1.42)
 props.add('planter',-1.39,5.03,-137.69,0,1.14)
 props.add('desk',-2.1,5.025,-135.3,.14,1.19)
 props.add('chair',-1.49,5.025,-136.31,.14)
 props.add('lamp',-1.65,6.04,-135.32,0,1.5)
 props.add('document',-2.51,6.05,-135.29,.31)
 b.post(-6.08,5.38,-133.49,.082,.68,gold)
 b.post(-6.08,5.75,-133.49,.673,.089,wood)
 b.post(-6.08,5.94,-133.49,.14,.31,cream)
 b.post(-6.08,6.19,-133.49,.084,.25,blue)
 for(let j=0;j<7;j++)b.ball(-6.08+sin(j*3)*.16,6.39+.09*cos(j),-133.49+cos(j*2)*.14,.22,.24,.19,j%2?gold:0xef5938)
 for(let j=0;j<5;j++){
  b.box(-.61,5.38+j*.67,-131.92,.76,.071,3.68,wood)
  for(let k=0;k<19;k++){
   const h=.27+rand(j,k)*.32
   b.box(-.73,5.42+j*.67+h/2,-133.48+k*.17,.39,h,.143,[0x235965,0x943424,0xbe9c4d,0x213a41][(j+k)%4])
  }
 }
 for(const z of [-136.11,-132.76]){
  b.box(-8.28,7.99,z,.13,1.67,2.27,gold)
  b.box(-8.2,7.99,z,.036,1.5,2.1,cream)
  b.box(-8.16,7.99,z,.034,1.21,1.82,blue)
  b.ball(-8.11,8.17,z-.42,.042,.46,.46,gold,true)
  b.box(-8.11,7.72,z,.046,.48,1.83,0x924330)
 }
 // A pendant with a brass stem, a warm pool beyond the bookcase.
 b.post(-3.87,8.97,-133.46,.031,.9,iron)
 b.post(-3.87,8.46,-133.46,.52,.424,0xf8d18c,true)
 b.ball(-3.87,8.31,-133.46,.41,.32,.41,white,true)
 for(const z of [-137.1,-130.45]){
  b.box(-4.35,9.28,z,8.51,.32,.31,cream)
  for(let i=0;i<4;i++)b.box(1.19+i*1.69,3.28,z,1.5,.072,.063,cream)
 }
 props.box(4.1,.041,-133.46,8.23,.08,11.96,0x91897c,9)
 props.add('bike',7.21,.08,-134.62,.29)
 props.add('kiosk',1.92,.08,-132.32,0,.91)
 const walls=new Paint()
 walls.add(unit,0,14.89,-133.5,17.2,10,11.16,wall,null,false,true)
 walls.finish(parent,windows())
 b.box(0,19.8,-133.5,17.65,.69,11.8,cream)
 b.box(0,21.33,-133.5,17.2,2.85,10.55,slate)
 b.box(0,22.93,-133.5,16.94,.7,8.96,iron)
 for(let j=-2;j<=2;j++){
  b.box(j*3.24,21.13,-128.02,1.82,2.1,.96,stone)
  b.box(j*3.24,21.13,-127.51,1.28,1.59,.15,iron)
 }
 row(parent,-16.64,-134,low?5:9,-1,846,!low)
 b.finish(parent);parent.add(props.finish())
 return balconies
}
function bridge(b,x,steel){
 // The two channels share one pier. The west crossing has stone voussoirs,
 // the east one a riveted bowstring truss above the path.
 const z=-189,c=steel?0x365762:0xc49977,w=steel?6:10
 b.box(x,-.48,z,w,.96,64,c)
 b.box(x,-.22,z,w+.62,.24,64,cream)
 for(let i=-1;i<=1;i++){
  b.box(x,-3.62,z+i*32,w+1,7.19,2.21,stone)
  b.box(x,-5.52,z+i*32,w+1.63,1.56,2.49,0x77594b)
  for(const s of sides){
   b.post(x+s*(w*.5+.36),-3.17,z+i*32,1.25,6.16,stone)
   b.post(x+s*(w*.5+.36),-.64,z+i*32,1.42,.52,cream)
   lamp(b,x+s*(w*.5-.31),z+i*32)
  }
 }
 for(const s of sides){
  const X=x+s*w*.5
  b.box(X,.97,z,.17,.2,64,steel?iron:stone)
  for(let j=0;j<64;j++)b.box(X,.45,z+j-31.5,.132,.94,.14,steel?iron:cream)
 }
 for(const k of sides){
  const Z=z+k*16
  const arch=j=>steel?1+4.28*(1-(j/12)**2):-1.15-4.02*(j/12)**2
  for(let j=-12;j<12;j++){
   const d=Z+j*1.333,U=d+1.333,y=arch(j),h=arch(j+1)
   if(!steel){
    b.box(x,(y+h)*.25,d+.666,w,-(y+h)*.5,1.34,j%2?0xad8361:0xb69178)
    b.rod(x,y,d,x,h,U,w+.15,0x755746,.27)
   }else b.box(x,-1.07,d,w+.21,.23,.22,iron)
   for(const s of sides){
    const X=x+s*(w*.5+.06)
    b.rod(X,y,d,X,h,U,.41,steel?0x26525b:cream,.39)
    if(steel){
     b.box(X,y*.5,d,.1,y,.11,iron)
     b.rod(X,j%2?y:0,d,X,j%2?0:h,U,.152,gold)
    }
   }
  }
 }
}
function banks(parent,low){
 const b=new Paint(parent.userData.span),p=new Block()
 b.box(78,-3.69,-118,562,7.29,78,0xcbb18a)
 b.box(100,-.054,-148.6,440,.108,11.6,0x635963)
 b.box(100,.05,-155.71,440,.14,2.62,0xe1c79d)
 b.box(100,.05,-141.04,440,.14,3.52,0xdbc39b)
 b.box(100,.41,-157,440,.7,.44,stone)
 b.box(100,.82,-157,440,.16,.56,cream)
 for(const z of [-153.9,-143.5])b.box(100,.014,z,440,.026,.087,white)
 for(let j=-16;j<41;j++){
  b.box(j*7,.013,-148.55,3.1,.022,.104,cream)
  if(j%3===0)lamp(b,j*7,-155.69)
  if(j%4===0||j===8||j===7||j===9){
   const x=j*7
   if(x<31||x>45&&x<74||x>83&&x<113||x>132&&x<150||x>191){
    tree(b,x,-155.07,j===7||j===8?1.49:1.06+.29*rand(j,34),j)
    b.post(x-.94,.024,-154.15,2.72,.017,0x544d56)
   }
  }
  if(j>2&&j<26){
   if(j%2===0)tree(b,j*7,-141.01,1.2,j+72)
   if(j%3===0)p.add('bench',j*7,.13,-141.62,pi)
  }
 }
 // Low boughs wipe the courier out of view as the flight leaves the quay.
 for(let i=0;i<5;i++){
  const x=47.1+i*1.26
  b.rod(49,2.5,-155.07,x,2.84,-154.33,.15,wood)
  b.ball(x,2.84+.15*sin(i),-154.6+.46*cos(i),3.17,2.46,3.13,i%2?0x719139:0x507331)
 }
 for(const z of [-157.05,-220.94]){
  for(const y of [-1.13,-4.56,-5.62])b.box(86,y,z,432,.23,.29,y<-4?0x845c44:stone)
  for(let i=-8;i<25;i++)b.box(i*12,-2.91,z,.64,5.63,.46,stone)
 }
 // Zebra crossings and awnings of the ground floor shops.
 for(const x of [29,80,122,191])for(let k=0;k<10;k++)b.box(x,.022,-144.32-k*.96,2.74,.034,.42,0xd7d4c6)
 for(let j=0;j<10;j++){
  const x=16.64+j*16,z=-140.52,c=[0x70453f,0x16716c,0xb54c3c,0x294259][j%4]
  b.box(x,2.13,z+.17,15.8,4.43,.36,c)
  for(let k=-2;k<=2;k++){
   b.box(x+k*3,1.76,z-.07,2.56,3.21,.17,0x274252)
   b.box(x+k*3,1.76,z-.19,.103,3.36,.097,stone)
   b.box(x+k*3,2.94,z-.19,2.62,.071,.097,cream)
   b.box(x+k*3,3.68,z-.68,2.96,.26,1.58,c)
   b.box(x+k*3,3.52,z-1.44,2.98,.15,.16,cream)
  }
 }
 row(parent,16.64,-133.5,10,1,4,true)
 b.box(65,-3.72,-253,592,7.47,64,0xc49877)
 b.box(65,.26,-221,592,.61,1.1,cream)
 for(let i=-8;i<25;i++)tree(b,12*i,-224,1+rand(9,i)*.51,i)
 row(parent,-119,-236,13,1,6,!low)
 row(parent,135,-236,13,1,61,!low)
 dome(b,110,-239,13.11,17)
 dome(b,-9,-265,11.63,22.93)
 for(const s of sides){
  const x=110+s*21
  b.box(x,9,-236,10,18,14,stone)
  b.post(x,22,-234,4,11,cream)
  b.post(x,29,-234,4.11,5.5,slate,true)
  b.ball(x,32,-234,1.8,2.3,1.8,gold)
 }
 for(let i=0;i<60;i++){
  const h=15+rand(i,64)*22
  b.box(i*8-181,h/2,-291,7.96,h,22,0xe4bfa0)
  b.box(i*8-181,h,-291,7.98,3.91,22,slate)
 }
 bridge(b,80,false);bridge(b,122,true);bridge(b,264,false)
 // The bank faces the open end of the street. A messenger on the steps.
 const X=192,Z=-145
 row(parent,176,-103,7,1,473,false)
 for(let i=0;i<9;i++)tree(b,178+i*4,-116-i*2,1.36,i)
 dome(b,221,-126,9,17)
 b.box(X+9,7.51,Z,9,15,25,stone)
 for(let j=0;j<6;j++)b.box(X-3+j*.44,.114+j*.201,Z,8.32-j*.46,.22,22.4-j*.24,cream)
 for(let j=-3;j<=3;j++){
  const z=Z+j*3.11
  b.post(X-.28,6.92,z,.51,11.21,white)
  for(const y of [1.5,12.36])b.post(X-.28,y,z,.75,.69,stone)
  b.box(X+4,6,z,1.21,9.6,2.41,j?iron:0x714424)
 }
 b.box(X+1,13.84,Z,7.36,2.53,22.72,stone)
 b.box(X+1,15.38,Z,7.86,.67,23.38,white)
 for(let j=0;j<9;j++)b.box(X+1,15.87+j*.39,Z,7.68,.42,22.66-j*2.48,cream)
 b.post(X+1,20.27,Z,.066,3.9,iron)
 b.box(X+1,21.46,Z+1.62,.18,1.75,3.24,blue)
 b.box(X+1,21.46,Z+.42,.21,1.75,.82,gold)
 for(const side of sides){
  const z=-146.5+side*4.15
  b.box(184.6,1.56,z, .17,3.15,2.62,side<0?0x067969:0x214782)
  b.box(184.44,3.12,z,.48,.22,2.91,side<0?0xffd274:0xaad3fa)
  b.box(184.49,1.06,z,.1,.09,2.62,cream)
  if(typeof document!=='undefined')p.plane(side<0?'UNION':'BANK',184.45,2.33,z,2.54,-pi/2,side<0?'#ffef94':'#e5f6ff')
 }
 if(typeof document!=='undefined')p.plane('VARDA',X-2.71,13.86,Z,10.69,-pi/2)
 b.finish(parent);parent.add(p.finish())
}
const heavens=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 d;
 void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 d;
 void main(){
  vec3 ray=normalize(d);
  float y=max(0.,ray.y);
  vec3 sky=mix(vec3(1.,.718,.446),vec3(.175,.524,.768),smoothstep(0.,.67,pow(y,.68)));
  float sund=length(ray-normalize(vec3(1.,.21,-.39)));
  float veil=sin(ray.x*11.+ray.z*6.)+sin(ray.z*26.+ray.y*56.)+.28*sin(ray.x*46.-ray.y*77.);
  sky=mix(sky,vec3(1.,.887,.68),.37*smoothstep(.77,1.87,veil)*smoothstep(.0,.15,y));
  sky+=vec3(1.,.606,.246)*(.05/(sund+.015)+2.*(1.-smoothstep(.037,.041,sund)));
  gl_FragColor=vec4(sky,1.);
  #include <colorspace_fragment>
 }`
})
const river=new T.ShaderMaterial({
 fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time:{value:0},water:{value:new T.Color(0x448697)}},
 vertexShader:`
 #include <fog_pars_vertex>
 varying vec3 p;
 void main(){
  p=(modelMatrix*vec4(position,1.)).xyz;
  vec4 mvPosition=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,
 fragmentShader:`
 #include <fog_pars_fragment>
 uniform float time;
 uniform vec3 water;
 varying vec3 p;
 void main(){
  vec3 v=normalize(p-cameraPosition);
  float x=p.x,z=p.z,t=time;
  float chop=sin(2.8*x+.41*z+1.8*t)+.65*sin(1.4*z-3.3*x-t);
  float peak=sin(26.*x+2.3*chop+sin(5.*z)+t)+.5*sin(31.*x-2.*z+2.7*chop);
  vec3 n=normalize(vec3(.081*peak,1.,.058*chop));
  vec3 r=reflect(v,n);
  float gloss=pow(max(0.,dot(r,normalize(vec3(1.,.21,-.39)))),144.);
  vec3 shade=mix(water,vec3(.897,.732,.507),.57*pow(1.-clamp(-dot(v,n),.0,1.),3.));
  shade+=gloss*vec3(1.8,1.22,.605)+vec3(.021,.048,.058)*peak;
  float arch=min(abs(x-80.)-5.,abs(x-122.)-3.);
  float bank=min(abs(z+157.),abs(z+221.));
  float light=smoothstep(-.8,2.,arch+.42*peak)*smoothstep(.2,7.,bank+peak);
  gl_FragColor=vec4(shade*(.37+.63*light),1.);
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`
})
// Local X points towards the handlebars. Spoked wheels turn separately,
// the rider and luggage rack lean about the line of tyre contact.
function dispatch(){
 const body=new T.Group(),b=new Paint(),wheels=[],rubber=0x161923,chrome=0xc4c7bf
 for(const side of sides){
  const w=new Paint(),x=side*.79
  for(let j=0;j<20;j++){
   const u=pi*j/10,v=u+pi/10
   w.rod(.313*cos(u),.313*sin(u),0,.313*cos(v),.313*sin(v),0,.112,rubber,.17)
   w.rod(.257*cos(u),.257*sin(u),0,.257*cos(v),.257*sin(v),0,.024,chrome,.14)
   if(j%2===0)w.rod(0,0,0,.257*cos(u),.257*sin(u),0,.045,slate)
  }
  w.ball(0,0,0,.29,.29,.18,slate,true)
  const obj=w.finish(body)
  obj.position.set(x,.372,0);wheels.push(obj)
  const z=side*.13
  b.rod(-.79,.38,z,.28,.44,z,.085,iron)
  b.rod(.79,.38,z,.46,1.16,z,.066,chrome)
  b.rod(.68,.67,z,.49,1.08,z,.09,orange)
  b.rod(-.82,.38,z,-.46,.83,z,.051,gold)
  b.rod(-.94,.39,side*.24,-.05,.29,side*.24,.093,chrome)
  b.rod(-.69,.57,z,-.24,.89,z,.077,iron)
  b.rod(.44,1.15,side*.29,.37,1.39,side*.4,.023,iron)
  b.ball(.37,1.4,side*.4,.078,.136,.148,chrome)
  // Bent knees and elbows. Each hand meets the grip.
  b.rod(-.16,.92,z,.18,.68,side*.22,.203,iron)
  b.rod(.18,.68,side*.22,-.12,.346,side*.215,.16,iron)
  b.ball(-.08,.32,side*.223,.39,.164,.142,rubber,true)
  b.rod(.038,1.39,side*.181,.13,1.13,side*.29,.154,orange)
  b.rod(.13,1.13,side*.29,.425,1.17,side*.29,.129,iron)
  b.ball(.426,1.17,side*.29,.16,.14,.11,rubber)
 }
 b.ball(0,.546,0,.76,.51,.476,iron,true)
 b.ball(.235,.87,0,.686,.491,.434,orange,true)
 b.ball(.61,.951,0,.356,.47,.43,orange,true)
 b.ball(.727,.982,0,.179,.262,.292,white,true)
 b.box(.422,1.16,0,.07,.06,.757,rubber)
 b.box(-.41,.817,0,.95,.109,.367,rubber)
 b.box(-.89,.754,0,.15,.134,.38,0xf0220b,true)
 b.box(-.957,.64,0,.05,.136,.251,white)
 b.ball(-.07,1.184,0,.462,.747,.496,orange,true)
 b.ball(-.068,1.19,0,.481,.134,.504,cream,true)
 b.ball(.119,1.635,0,.442,.459,.416,white,true)
 b.ball(.212,1.665,0,.348,.257,.423,0x202b3a,true)
 b.ball(.117,1.801,0,.334,.156,.338,orange,true)
 b.box(-.706,.961,0,.706,.183,.739,iron)
 const load=new Paint()
 load.box(-.706,1.258,0,.66,.502,.718,orange,true)
 load.box(-.706,1.552,0,.714,.124,.782,orange,true)
 load.box(-.706,1.491,0,.725,.027,.764,rubber)
 for(let j=0;j<3;j++){
  load.box(-1.043,1.353-.081*j,j*.031,.018,.062,.399-j*.102,white,true)
  for(const s of sides)load.box(-.709+j*.035,1.353-.081*j,s*.361,.398-j*.09,.059,.021,white,true)
 }
 load.box(-.705,1.62,0,.49,.016,.45,cream)
 load.box(-.705,1.635,0,.046,.015,.461,0x99222c)
 load.post(-.705,1.649,0,.079,.025,0xbe3125)
 for(const k of sides){
  load.box(-.554,1.293,k*.393,.374,.08,.077,iron)
  load.box(-.554,1.291,k*.421,.293,.054,.035,gold)
 }
 const parcel=load.finish(body)
 // A coloured receipt band closes over the flap when the transfer clears.
 const band=new Paint(),seal=new Paint()
 band.box(-1.052,1.445,0,.016,.085,.718,0x139473,true)
 seal.box(-1.052,1.445,0,.016,.085,.718,0x19558b,true)
 for(const mark of [band,seal]){
  mark.box(-1.064,1.45,-.179,.015,.031,.186,cream)
  mark.box(-1.064,1.45,.179,.015,.031,.186,cream)
 }
 const bands=[band.finish(parcel),seal.finish(parcel)]
 b.finish(body)
 const shadow=new Paint()
 shadow.post(0,.018,0,1.21,.01,0x3a3541)
 const shade=shadow.finish(body);shade.scale.z=.341
 return {body,wheels,shade,parcel,bands}
}
function patrol(){
 const group=new T.Group(),b=new Paint()
 const car=prop('car');car.rotation.y=pi/2;group.add(car)
 const shadow=new Paint()
 shadow.post(0,.019,0,2.68,.019,0x3e3644)
 shadow.finish(group).scale.z=.49
 b.box(0,1.509,0,.29,.104,1.48,iron)
 for(const s of sides){
  b.box(0,.75,s*.912,2.68,.219,.073,cream)
  b.box(0,.585,s*.93,2.71,.074,.073,blue)
  b.box(0,1.613,s*.49,.263,.138,.44,0x22b9ff,true)
 }
 b.box(0,1.615,0,.26,.119,.54,0xffb83c,true)
 const signal=new Paint();signal.box(0,0,0,.28,.151,.46,0x89e9ff,true)
 const lamp=signal.finish(group)
 lamp.name='roof lamp';lamp.position.set(0,1.615,.49)
 b.finish(group)
 return group
}
function flocks(parent){
 const birds=[]
 for(let j=0;j<12;j++){
  const g=new T.Group(),wings=[]
  parent.add(g)
  for(const side of sides){
   const p=new Paint()
   p.rod(0,0,0,side*.37,.19,0,.13,white,.29)
   p.rod(side*.37,.19,0,side*.81,.09,.12,.07,iron,.16)
   wings.push(p.finish(g))
  }
  birds.push({g,wings})
 }
 return birds
}
// Shape-preserving cubic interpolation through time-coded camera marks.
// Flatten local extrema. No overshoot at the railings or under the arches.
function rail(rows,t){
 const N=rows.length-1
 let i=0
 while(i<N-1&&rows[i+1][0]<t)i++
 const h=rows[i+1][0]-rows[i][0],u=clamp((t-rows[i][0])/h)
 const result=[]
 for(let k=1;k<rows[0].length;k++){
  const delta=j=>(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0])
  const slope=j=>{
   if(j===0||j===N)return delta(j===0?0:N-1)
   const d=delta(j-1),e=delta(j)
   return d*e<=0?0:2*d*e/(d+e)
  }
  result.push(rows[i][k]+(rows[i+1][k]-rows[i][k])*ease(u)+h*u*(1-u)*((1-u)*slope(i)-u*slope(i+1)))
 }
 return result
}
// time, X, Y, Z, heading, pitch, bank, vertical FOV, minimum horizontal FOV
const course=[
 [0,-2.6,100,5.1,.23,-.52,-.08,66,65],
 [.65,.84,97.2,1.23,.1,-1.31,.23,76,70],
 [1.47,1.36,76,-.15,-.13,-1.475,-.29,82,71],
 [2.18,-1.68,48,-2.41,-.04,-1.23,.19,78,71],
 [2.84,-1.1,21.2,-10.72,.12,-.57,.18,71,61],
 [3.54,-2.49,7.63,-28.97,.03,-.087,.011,69,59],
 [4.04,-3.32,4.74,-43.74,.27,.036,.19,65,58],
 [4.65,1.84,4.89,-60.95,.13,.04,-.13,64,56],
 [5.27,3.45,6.65,-75.16,-.13,.003,-.18,60,53],
 [6,.84,7.13,-89.5,-.04,-.039,-.043,40,36],
 [7.21,-.56,6.46,-99.05,.016,-.012,.008,33,31],
 [8.58,-1.18,5.75,-106.63,.058,.039,.034,33,38],
 [9.76,-.31,6.42,-112.58,.018,-.012,-.012,39,48],
 [10.5,0,6.77,-114.51,0,-.033,0,48,62],
 [11.2,-3.68,6.95,-122.85,-.04,-.05,.095,62,60],
 [11.65,-4.3,6.79,-127.46,.023,-.096,.044,68,64],
 [12.11,-4.84,6.58,-131.28,-.24,-.128,-.093,68,65],
 [12.76,-4.23,6.81,-135.31,.184,-.069,.078,61,59],
 [13.36,-3.83,6.85,-137.91,.305,-.31,.019,53,54],
 [13.91,-3.77,6.79,-138.49,.09,-.399,0,45,51],
 [14.28,-3.74,6.69,-139.57,-.043,-.431,-.033,49,55],
 [15,.67,4.63,-143.11,.94,-.327,.16,53,56],
 [16,11.19,2.1,-143.54,1.03,-.087,.099,47,48],
 [17,18.95,1.29,-143.91,1.02,.031,-.04,43,43],
 [17.79,21.55,1.74,-144.53,1.26,-.023,-.109,42,43],
 [18.32,23.91,1.61,-145.02,1.32,-.04,.02,45,42],
 [19,28.81,1.45,-146.53,1.69,.064,-.14,51,49],
 [19.82,37.61,3.75,-152.71,2.33,-.189,-.35,60,61],
 [20.47,45.2,3.61,-160.27,1.99,-.31,-.18,66,60],
 [21,54.34,-1.52,-165.91,1.21,-.23,.29,69,62],
 [21.96,68.3,-4.74,-173.55,1.41,.08,.084,71,65],
 [22.68,80.69,-4.52,-174.91,1.76,.027,-.13,72,63],
 [23.48,95.1,-4.86,-171.41,1.46,.093,.19,64,62],
 [24.22,109.06,-4.59,-175.28,1.42,.07,.16,62,61],
 [24.98,122.61,-3.73,-177.42,1.64,.03,-.03,65,61],
 [25.82,138.91,-3.16,-173.64,1.95,.2,-.24,64,58],
 [26.52,149.12,1.31,-166.19,2.33,.058,-.185,62,57],
 [27.19,158.41,6.87,-158.65,2.55,-.311,.18,55,52],
 [27.96,166.33,4.91,-151.08,2.13,-.294,.119,58,59],
 [28.61,174.16,2.71,-146.61,1.59,-.143,.029,55,62],
 [29.13,178.06,2.05,-146.5,1.57,-.179,0,49,52],
 [30,179.02,1.89,-146.5,1.57,-.15,0,46,43]
]
const ride=[
 [13,-19,-146.7],[15,7.63,-146.75],[16,16.33,-146.91],[17,22.79,-146.89],
 [18,25.81,-146.72],[19,34,-146.11],[20,45,-146.07],[21,61,-146.76],
 [24,109,-147.22],[27,157,-146.51],[28,173,-146.5],[28.6,181,-146.5],[28.95,182.12,-146.5],[30,182.12,-146.5]
]
// The patrol passes the flat, brakes to check it, then falls in behind
// the bike. Only an exposed drone draws the patrol as far as the bridge.
const sweep=[[0,-200],[12,-20],[13.35,-4],[14.21,2.3],[15.8,8],[17,14],[18,20],[19.6,35],[22,55],[25,65],[30,72]]
const tail=[[0,-200],[12,-20],[13.35,-4],[14.21,2.3],[15.8,8],[17,14],[18,21],[19.6,36],[22,71],[25,117],[27,150],[28,165],[29,171],[30,172]]
const passage=[[0,0],[10.5,0],[11.23,1],[14.31,1],[15,.51],[15.69,0],[30,0]]
// The same parcel that the player photographs comes off the luggage
// rack. The recipient reaches with both hands before lifting it away.
function receiver(scene,side){
 const g=new T.Group(),b=new Paint(),suit=side<0?0x128676:0x224782
 const skin=side<0?0xca895f:0xe9b484,hair=side<0?0x392725:0x594741
 g.position.set(181.42,0,-146.5+side*3.83)
 g.rotation.y=-pi/2-side*.66;scene.add(g)
 b.post(0,.025,0,.399,.021,0x44394a)
 for(const k of sides){
  b.ball(k*.134,.072,.049,.167,.147,.336,iron,true)
  b.rod(k*.13,.091,.012,k*.111,.869,0,.159,iron,.21)
 }
 b.ball(0,.89,0,.47,.36,.32,suit,true)
 b.box(0,1.146,0,.44,.528,.303,suit)
 b.ball(0,1.372,0,.55,.191,.325,suit,true)
 b.box(0,1.286,.161,.099,.322,.032,cream)
 b.box(-.121,1.277,.16,.095,.065,.022,gold)
 b.post(0,1.47,0,.071,.215,skin)
 b.finish(g)
 const pivot=new T.Group()
 pivot.position.set(0,1.49,0);g.add(pivot)
 const face=new Paint()
 face.ball(0,1.658,.024,.289,.374,.303,skin,true)
 face.ball(0,1.75,-.014,.337,.253,.351,hair,true)
 face.ball(0,1.631,.175,.054,.057,.039,skin)
 face.box(0,1.574,.157,.076,.016,.019,wood)
 if(side<0)face.ball(0,1.75,-.189,.24,.251,.22,hair,true)
 for(const k of sides){
  face.ball(k*.058,1.67,.156,.025,.024,.031,iron)
  face.box(k*.057,1.704,.152,.051,.013,.019,hair)
 }
 face.finish(pivot).position.y=-1.49
 const arms=sides.map(k=>{
  const part=(c,d)=>{
   const p=new Paint();p.box(0,0,0,d,1,d,c)
   return p.finish(g)
  }
  const h=new Paint();h.ball(0,0,0,.139,.143,.15,skin,true)
  return {k,upper:part(suit,.145),lower:part(suit,.13),hand:h.finish(g)}
 })
 const point=(p,a,b)=>{
  const dir=b.clone().sub(a)
  p.position.lerpVectors(a,b,.5);p.scale.y=dir.length()+.045
  p.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 g.updateMatrixWorld()
 return (reach,box,t,ack)=>{
  pivot.rotation.x=.105*reach+.25*Math.sin(Math.PI*ack)
  pivot.rotation.y=.117*Math.sin(2.23*t+side)-side*.32*ack

  for(const {k,upper,lower,hand} of arms){
   const shoulder=new V(.235*k,1.364,0)
   // Close fingers around the two side grips. The arm on the
   // courier’s side of the case bends towards the outside corner.
   const grip=g.worldToLocal(box.clone().add(new V(.153-k*side*.147,-.017,k*.403)))
   const tip=new V(k*.28,.851,.124).lerp(grip,reach)
   const elbow=shoulder.clone().lerp(tip,.49)
   elbow.x+=k*.132;elbow.y-=reach*.20;elbow.z-=.101
   hand.position.copy(tip)
   point(upper,shoulder,elbow);point(lower,elbow,tip)
  }
 }
}
// The bank flight and tower dive use the same camera and ironwork.
export function vardaStage(w){
 if(w.tour)return w.tour
 const scene=new T.Scene(),c=new T.PerspectiveCamera(59,w.c.aspect,.066,450)
 const low=w.opt.quality===1||w.r.software
 scene.background=new T.Color(0xffe1b4);scene.fog=new T.FogExp2(0xf9d7ab,.0085)
 scene.add(new T.HemisphereLight(0xfff8ef,0x90a4bf,1.86))
 const key=new T.DirectionalLight(0xffe4bf,2.23);key.position.copy(sun);scene.add(key)
 const tower=new T.Group(),park=new T.Group(),home=new T.Group(),quay=new T.Group()
 scene.add(tower,park,home,quay)
 const bins=[],frustum=new T.Frustum(),vp=new T.Matrix4()
 for(const region of [tower,park,home,quay])region.userData.span=w.r.software?19:low?44:0
 ironwork(tower);gardens(park,low)
 const sky=mesh(scene,new T.SphereGeometry(397,24,12),heavens)
 sky.visible=!w.r.software;sky.raycast=()=>{}
 return w.tour={scene,c,tower,park,home,quay,bins,frustum,vp,sky,low}
}
function create(w){
 const set=vardaStage(w)
 const {scene,home,quay,bins,low}=set
 const balconies=flat(home,low)
 banks(quay,low)
 scene.updateMatrixWorld()
 scene.traverse(o=>{
  if(o.userData.static)bins.push([o,new T.Box3().setFromObject(o)])
 })
 const water=mesh(scene,new T.PlaneGeometry(573,64),river,60,-6,-189)
 water.rotation.x=-pi/2
 const birds=flocks(scene),bike=dispatch(),car=patrol()
 scene.add(car,bike.body)
 const staff=sides.map(side=>receiver(scene,side))
 const traffic=['car','van','car','taxi'].map(name=>{
  const o=prop(name);o.rotation.y=-pi/2;scene.add(o);return o
 })
 const boats=['boat','ferry','boat'].map(name=>{
  const o=prop(name);scene.add(o);return o
 })
 return Object.assign(set,{staff,balconies,birds,bike,car,traffic,boats})
}
export function varda(w,s,id){
 const rig=w.cut=w.tour?.bike?w.tour:create(w)
 const {bins,frustum,vp,scene,c,tower,park,home,balconies,sky,birds,bike,car,traffic,boats}=rig
 const t=s.t,k=w.opt.reduce?0:1
 const arcade=s.routes?.[0]===1
 const alt=arcade?rail(passage,t)[0]:0
 tower.visible=t<4.25;park.visible=t<12.35;home.visible=t<16.3
 for(const cloth of balconies[0].object.children){
  const k=cloth.userData.pull
  if(k)cloth.position.x=-4.3+k*(1.24+2.56*ease((t-10.51)/.82))
 }
 const choice=s.record?.[9],side=sides[choice]||0
 const track=u=>{
  const [x,z]=rail(ride,u)
  return [x,z+side*3.01*ease((u-27.33)/1.23)]
 }
 const [bx,bz]=track(t),[nx,nz]=track(t-.035)
 bike.body.position.set(bx,0,bz)
 bike.body.rotation.set(.082*k*sin(1.54*t)*ease((28.72-t)/.59),-Math.atan2(bz-nz,bx-nx||.0001),0,'YXZ')
 bike.shade.rotation.x=-bike.body.rotation.x
 for(const wheel of bike.wheels)wheel.rotation.z=-bx/.372
 const take=side?ease((t-29.11)/.69):0,reach=ease((t-28.76)/.35)
 // Lift clear of the rack, then lower the case onto the waiting hands.
 const clear=side?ease((t-29.11)/.53):0
 bike.parcel.position.set(-clear*.621,.183*sin(pi*take)-.145*ease((t-29.64)/.21)*clear,side*.765*clear)
 bike.bands.forEach((b,i)=>b.visible=i===choice&&take>.91)
 const ack=side?ease((t-29.81)/.19):0
 bike.parcel.position.y-=.091*ack
 const box=bike.parcel.localToWorld(new V(-.706,1.309,0))
 rig.staff.forEach((receive,i)=>receive(choice===i?reach:0,box,t,choice===i?ack:0))
 car.position.set(rail(arcade?tail:sweep,t)[0],0,-149.31)
 car.getObjectByName('roof lamp').position.z=k&&sin(8*t)<0?-.49:.49
 traffic.forEach((o,j)=>{
  o.position.set(106+j*55-7.7*(t-14),0,-151.87)
  o.visible=o.position.x<178
 })
 boats[0].position.set(54-2.41*(t-21),-6,-183.46)
 boats[1].position.set(53+.71*(t-21),-6,-205.32)
 boats[2].position.set(167-1.45*(t-21),-6,-179.51)
 boats.forEach((o,j)=>o.rotation.set(0,j===1?pi/2:-pi/2,.026*k*sin(3*t+j)))
 birds.forEach(({g,wings},j)=>{
  const early=j<6,age=t-(early?3.23:25),i=j%6
  g.position.set(early?8.2*age+i*2-4:136+5.3*age+i*2,
   (early?11:1)+.49*i+age*.9+.39*k*sin(j+2*t),
   early?-45-i*1.7:-169-5.3*age+i*1.5)
  g.visible=Math.abs(age)<5
  g.rotation.y=early?-pi/2:-.79
  wings.forEach((o,j)=>o.rotation.z=sides[j]*.41*k*sin(8*t+i))
 })
 river.uniforms.time.value=t*k
 const [x,y,z,head,pitch,bank,F,H]=rail(course,t)
 const end=ease((t-28.07)/1.19)
 c.position.set(x+8.3*alt-.27*ack,y-4.38*alt+.12*ack,z+side*(end*2.58+.38*ack))
 sky.position.copy(c.position)
 const target=new V(bx-.68,1.29,bz+.12)
 target.z+=side*(.546*end+.134*take);target.x-=.33*take;target.y+=.153*end
 const follow=ease((t-14.29)/.64)*ease((20.89-t)/1.25)+ease((t-26.33)/.73)
 const dx=target.x-c.position.x,dz=target.z-c.position.z
 // Look across the quay through the wrap from -π to +π on the climb.
 const bearing=Math.atan2(dx,-dz)-head
 const heading=head+follow*Math.atan2(sin(bearing),cos(bearing))-.51*alt*ease((t-12.68)/.64)*ease((14.94-t)/.78)
 const tilt=pitch+.258*alt*ease((t-12.7)/.7)*ease((14.88-t)/.56)+follow*(Math.atan2(target.y-c.position.y,Math.hypot(dx,dz))+.036-.09*ease((t-15.6)/1.14)*ease((19.4-t)/.9)-pitch)
 const shot=s.at?.[5]
 const zoom=k*(shot!=null?Math.max(0,1-Math.abs((t-shot-.21)/.21)):0)
 c.aspect=w.c.aspect
 c.fov=360/pi*Math.atan(Math.max(Math.tan(F*pi/360),Math.tan(H*pi/360)/c.aspect)*(1-.094*zoom))
 c.updateProjectionMatrix()
 c.rotation.set(tilt,-heading,k*bank*(alt>0?1-2*alt:1),'YXZ')
 c.updateMatrixWorld();scene.updateMatrixWorld()
 if(bins.length){
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  const limit=165+Math.max(0,c.position.y)*.9
  for(const [o,box] of bins)o.visible=frustum.intersectsBox(box)&&box.distanceToPoint(c.position)<limit
 }
 w.r.render(scene,c)
 if(id===1)return balconies
 if(id===5)return [{object:bike.body,focus:target,side:1,safe:true}]
 return []
}
