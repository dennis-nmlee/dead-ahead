import {compact} from './quality45.js?v=48'
import {launch,gull,rims,rider,mechanics,shell,officer,faceDetail,sleeve,palm,booths,bankDetail,waterline,shopfront,loggia,crown,finishTrees,shadow,street} from './varda44.js?v=49'
// Varda, the Willow quay. Metres, Y up. All moving pieces take their phase
// from the same clock, including the short stretch of time at the crossing.
import * as T from './three.js'
import {Block,prop} from './graphics.js?v=49'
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
    rect(u,y+21,21,79,glow?'#92a1a3':'#577485')
    rect(u,y+22,21,9,glow?'#556477':'#394454')
    rect(u,y+43,21,55,glow?'#75858a':'#465361')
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
 const r=rand(37,k),bark=0x5c392e
 b.box(x,base+1.81*s,z,.27*s,3.62*s,.26*s,bark)
 for(let i=0;i<5;i++){
  const dx=sin(i*2.4+r)*s,dz=cos(i*2.4+r)*s
  b.rod(x,base+(1.34+i*.27)*s,z,x+dx,base+(3.28+i*.46)*s,z+dz,.126*s,bark)
  crown(b.buds,x+dx,base+(3.55+i*.48)*s,z+dz,2.16*s,k*7+i)
  if(!b.buds)b.ball(x+dx,base+(3.55+i*.48)*s,z+dz,(2.9+r)*s,3.21*s,(3.14+r)*s,[0x436344,0x597937,0x658c43,0x87a844,0xb0b748][(i+Math.floor(r*2))%5])
 }
 crown(b.buds,x,base+5.88*s,z,2.23*s,k*7+6)
 if(!b.buds)b.ball(x,base+5.88*s,z,3.66*s,3*s,3.1*s,r>.55?0xc5ac48:0x8a993f)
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
 if(!low)b.buds=new Paint()
 b.box(0,-.24,-24,540,.48,206,0x92a956)
 decor.box(0,.012,-40,14,.025,170,0xffdcab,15)
 // Park entrance, with room for the duty car to cross under the drone.
 decor.box(0,.068,-41,106,.103,7.2,0x343e46,15)
 for(const d of sides){
  decor.box(0,.13,-41+3.25*d,81,.047,.1,cream)
  for(let i=0;i<5;i++)decor.box(d*6.3,.13,-41+(i-2)*1.26,2.3,.045,.63,cream)
  for(const i of [-1,1])for(let j=0;j<4;j++){
   const x=d*(6.66+j*1.44)
   decor.box(x,.56,-41+i*3.88,.09,.95,.09,iron)
   decor.box(x,.94,-41+i*3.88,.104,.14,.104,0xffc94a)
  }
 }
 for(let x=-40;x<41;x+=4)decor.box(x,.13,-41,2.1,.033,.087,cream)
 for(const z of [-33,-74,-102,-119])decor.box(0,.03,z,122,.036,6,0xffdfb3,15)
 for(let k=-8;k<=8;k++)b.box(k*.91,.074,-118,.031,.026,12,0xaa8760)
 for(let j=-5;j<=5;j++)b.box(0,.074,-118+j*.98,14,.023,.035,0xaa8760)
 for(const s of sides){
  b.box(s*21,.01,-67,4,.03,107,0xe9cf96)
  for(let i=0;i<14;i++){
   if(i===2)continue
   const z=-27-7*i,x=s*(11+.73*sin(i*4))
   tree(b,x,z,1.04+.33*rand(888,i),s*i)
   b.post(x-1.2,.051,z-.31,3,.008,0x6f883f)
   if(!low)tree(b,s*26,z,1.4,s*i+39)
   if(i%2===0)lamp(b,s*6.94,z)
   if(i%4===1)decor.add('bench',s*7.66,.04,z,s<0?pi/2:-pi/2)
  }
  for(const z of [-48,-62,-90,-111]){
   b.box(s*8.12,.43,z,1.45,.79,9.91,0x49612f)
   b.box(s*8.12,.875,z,1.3,.16,9.5,0x793943)
   if(!low)for(let i=0;i<22;i++){
    const u=z-4.43+i*.42
    b.ball(s*7.7,.983,u,.462,.348,.552,0xb44343)
    b.ball(s*7.87,.978,u-.187,.38,.388,.455,rand(i,z)>.53?0xffad53:0xffe2b9)
   }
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
 b.finish(parent);parent.add(decor.finish());finishTrees(b.buds,parent)
 for(let j=0;j<10;j++){
  const strip=new T.Group();parent.add(strip);strip.userData.span=parent.userData.span
  row(strip,-81,0,11,1,92+j,false)
  strip.rotation.y=pi/2
  strip.position.set((j%2?1:-1)*(46+19*(j>>1)),0,-46)
 }
}
// Retractable windbreak along the outer blue balcony.
const glass=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){
  float glint=1.-smoothstep(.0,.17,abs(v.x-v.y*.63-.14));
  gl_FragColor=vec4(.33,.62,.75,.085+.21*glint);
 }`
})
// Public covered walk above the ground-floor arcade. The apartment
// next door is closed to the drone on both routes.
function flat(parent,low){
 const b=new Paint(),props=new Block(),balconies=[]
 const wall=0xf9deb4
 // The vacant balcony leads onto the upper gallery of the arcade.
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
  const x=s*4.3,empty=s<0,shutter=empty?0x117bb9:0xb62f23
  const door=new Paint(),trim=new Block()
  for(const k of sides){
   if(!empty)for(const z of [-128,-139]){
    b.box(x+3.37*k,7.2,z,1.86,4.42,.31,wall)
    b.box(x+2.45*k,7.2,z,.18,4.4,.44,white)
    // A slight angle on the open shutters gives the reveal some depth.
    door.box(x+3.08*k,7.08,z+(z===-128?.26:-.26),1.08,3.97,.148,shutter,true)
    for(let j=0;j<18;j++)door.box(x+3.08*k,5.33+j*.2,z+(z===-128?.35:-.35),.91,.081,.062,empty?0x56b4e6:0xe25037)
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
   for(let n=0;n<4;n++)door.ball(dx+.048*sin(n*1.57),5.945+h+.067*cos(n*1.57),-125.556,.099,.127,.111,empty?white:0xff734b)
   door.ball(dx,5.949+h,-125.488,.058,.064,.072,gold)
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
  if(empty)for(const sign of sides){
   const pane=mesh(object,new T.PlaneGeometry(3.49,3.48),glass,x+1.745*sign,6.801,-126.11)
   const stile=new Paint()
   stile.box(-1.71*sign,0,0,.052,3.48,.066,blue)
   stile.box(-1.682*sign,0,.037,.018,3.48,.031,gold)
   stile.box(0,1.68,0,3.49,.079,.109,blue)
   stile.finish(pane);pane.userData.panel=sign
  }
  balconies.push({object,focus:new V(x,5.44,-125.4),side:s,safe:empty})
 }
 loggia(b,props,low)
 for(const z of [-137.1,-130.45]){
  b.box(-4.35,9.28,z,8.51,.32,.31,cream)
  for(let i=0;i<4;i++){
   const x=1.19+i*1.69
   for(const k of sides)b.box(x+k*.61,3.89,z,.033,1.125,.033,iron)
   b.box(x,3.35,z,1.53,.09,.167,iron)
   b.box(x,3.28,z,1.5,.072,.129,cream,true)
  }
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
 // Navigation lamps and river-depth staffs identify the safe channel.
 for(const [offset,colour] of [[-30,0x43eaba],[-2,0xff5732]]){
  const face=x-w*.5-.52,at=-157+offset
  b.box(face,-3.78,at,.23,4.41,.55,iron)
  b.box(face-.138,-3.78,at,.048,4.34,.39,cream)
  for(let j=0;j<13;j++)b.box(face-.174,-5.81+.327*j,at-(j%3?.066:0),.037,.136,j%3?.24:.407,j%3?iron:orange)
  b.box(face,-1.282,at,.47,.61,.68,iron)
  b.box(face-.266,-1.282,at,.126,.31,.439,colour,true)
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
 const b=new Paint(parent.userData.span||60),p=new Block()
 if(!low)b.buds=new Paint()
 p.box(78,-3.69,-118,562,7.29,78,0xdbb995,17)
 const asphalt=new Block()
 asphalt.box(100,-.054,-148.6,440,.108,11.6,0xcfbec2,18)
 street(asphalt,parent)
 p.box(100,.05,-155.71,440,.14,2.62,0xffdeae,15)
 p.box(100,.05,-141.04,440,.14,3.52,0xffdeae,15)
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
    if(low)b.post(x-.94,.024,-154.15,2.72,.017,0x373341)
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
  if(b.buds)crown(b.buds,x,2.96+.15*sin(i),-154.6+.46*cos(i),1.66,47+i)
  else b.ball(x,2.84+.15*sin(i),-154.6+.46*cos(i),3.17,2.46,3.13,i%2?0x719139:0x507331)
 }
 for(const z of [-157.05,-220.94]){
  for(const y of [-1.13,-4.56,-5.62])b.box(86,y,z,432,.23,.29,y<-4?0x845c44:stone)
  for(let i=-8;i<25;i++)b.box(i*12,-2.91,z,.64,5.63,.46,stone)
 }
 // Zebra crossings and awnings of the ground floor shops.
 for(const x of [29,80,122,191])for(let k=0;k<10;k++)b.box(x,.022,-144.32-k*.96,2.74,.034,.42,0xd7d4c6)
 for(let j=0;j<10;j++){
  const x=16.64+j*16,z=-140.52,c=[0x70453f,0x16716c,0xb54c3c,0x294259][j%4]
  if(!low)shopfront(b,x,z,c)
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
 p.box(65,-3.72,-253,592,7.47,64,0xe6b387,17)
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
 p.box(X+9,7.51,Z,9,15,25,stone,17)
 for(let j=0;j<6;j++)p.box(X-3+j*.44,.114+j*.201,Z,8.32-j*.46,.22,22.4-j*.24,cream,15)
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
  booths(b,p,side)
  b.box(184.6,1.56,z, .17,3.15,2.62,side<0?0x067969:0x214782)
  b.box(184.44,3.12,z,.48,.22,2.91,side<0?0xffd274:0xaad3fa)
  b.box(184.49,1.06,z,.1,.09,2.62,cream)
  if(typeof document!=='undefined')p.plane(side<0?'UNION':'BANK',184.45,2.33,z,2.54,-pi/2,side<0?'#ffef94':'#e5f6ff')
 }
 if(typeof document!=='undefined')p.plane('VARDA',X-2.71,13.86,Z,10.69,-pi/2)
 bankDetail(b,p)
 waterline(b,p,low)
 finishTrees(b.buds,parent)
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
 fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time:{value:0},survey:{value:new T.Vector2(-1000,0)},water:{value:new T.Color(0x448697)}},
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
 uniform vec2 survey;
 varying vec3 p;
 void main(){
  vec3 v=normalize(p-cameraPosition);
  float x=p.x,z=p.z,t=time;
  float chop=sin(2.8*x+.41*z+1.8*t)+.65*sin(1.4*z-3.3*x-t)+.43*sin(4.29*z+6.12*x-1.72*t);
  float peak=sin(21.*x+3.5*chop+sin(7.1*z)+t)+.5*sin(31.*x-3.*z+3.1*chop)+.26*sin(14.6*x+19.8*z+t);
  peak*=.38+.62*(1.-smoothstep(.09,.63,fwidth(x)));
  vec3 n=normalize(vec3(.081*peak,1.,.058*chop));
  vec3 r=reflect(v,n);
  float gloss=pow(max(0.,dot(r,normalize(vec3(1.,.21,-.39)))),144.);
  vec3 shade=mix(water,vec3(.897,.732,.507),.57*pow(1.-clamp(-dot(v,n),.0,1.),3.));
  shade+=gloss*vec3(1.8,1.22,.605)+vec3(.021,.048,.058)*peak;
  float arch=min(abs(x-80.)-5.,abs(x-122.)-3.);
  float bank=min(abs(z+157.),abs(z+221.));
  float light=smoothstep(-.8,2.,arch+.42*peak)*smoothstep(.2,7.,bank+peak);
  vec2 wall=p.xz+r.xz*min(78.,6./max(.065,r.y));
  float reflected=max(1.-smoothstep(2.8,4.8,abs(wall.x-122.)),1.-smoothstep(4.5,6.5,abs(wall.x-80.)));
  reflected=max(reflected,smoothstep(30.,33.,abs(wall.y+189.)));
  shade=mix(shade,vec3(.09,.15,.18),.45*reflected);
  // Two bow waves curl out from the moving stem. Split the wash into
  // small, bright crests, leaving a darker footprint under the keel.
  vec2 local=p.xz-survey;
  if(local.x>-4.2&&local.x<23.&&abs(local.y)<10.){
   float run=local.x+4.2;
   float across=abs(local.y)+.069*peak;
   float front=pow(run,.68)*.61+chop*.065;
   float wake=1.-smoothstep(.035,.13+.086*run,abs(front-across));
   wake*=smoothstep(-.75,.79,peak+.4*chop+.61)*(1.-smoothstep(7.,26.,run));
   float trail=smoothstep(6.,8.,run)*(1.-smoothstep(1.,3.,across))*(1.-smoothstep(8.,19.,run));
   shade*=.39+.61*smoothstep(.8,1.68,length(local*vec2(.334,1.)));
   shade=mix(shade,vec3(.97,1.,1.),clamp(wake+trail*(.32+.18*peak),0.,1.));
  }
  gl_FragColor=vec4(shade*(.37+.63*light),1.);
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`
})
// Local X points towards the handlebars. Spoked wheels turn separately,
// the rider and luggage rack lean about the line of tyre contact.
function dispatch(lite){
 const body=new T.Group(),b=new Paint(),wheels=[]
 for(const side of sides){
  const w=new Paint()
  rims(w,lite)
  const obj=w.finish(body)
  obj.position.set(.79*side,.372,0);wheels.push(obj)
 }
 mechanics(b,lite)
 const head=new Paint(),limbs=new Map(sides.map(sign=>[sign,{upper:new Paint(),lower:new Paint()}]))
 rider(b,lite,head,limbs)
 const helmet=new T.Group();helmet.position.set(.102,1.48,0);body.add(helmet)
 head.finish(helmet).position.copy(helmet.position).negate()
 // Keep the elbows connected to both sleeves. Each link initially uses
 // its riding pose, then rotates around that actual joint.
 const armature=[]
 for(const [sign,{upper,lower}] of limbs){
  const shoulder=new V(.014,1.368,.18*sign),elbow=new V(.13,1.141,.293*sign),grip=new V(.426,1.17,.29*sign)
  function segment(part,from,to){
   const o=part.finish(body)
   o.geometry.translate(-from.x,-from.y,-from.z)
   const rest=to.clone().sub(from).normalize()
   return (a,b)=>{
    o.position.copy(a)
    o.quaternion.setFromUnitVectors(rest,b.clone().sub(a).normalize())
   }
  }
  const upperPose=segment(upper,shoulder,elbow),lowerPose=segment(lower,elbow,grip)
  armature.push((side,lift)=>{
   const reach=side===sign?lift:0
   const mid=elbow.clone().lerp(new V(-.174,1.241,sign*.37),reach)
   mid.z+=sign*.061*sin(pi*reach)
   const end=grip.clone().lerp(new V(-.39,1.267,sign*.417),reach)
   end.z+=sign*.218*sin(pi*reach)
   end.y+=.13*sin(pi*reach)
   // Preserve the forearm length as it swings around to the release.
   mid.sub(shoulder).setLength(shoulder.distanceTo(elbow)).add(shoulder)
   end.sub(mid).setLength(elbow.distanceTo(grip)).add(mid)
   upperPose(shoulder,mid);lowerPose(mid,end)
  })
 }
 const brake=new Paint()
 brake.box(-1.042,.761,0,.019,.074,.318,0xff3815,true)
 brake.box(-1.054,.779,0,.012,.026,.281,0xffbe81,true)
 const stop=brake.finish(body)
 const load=new Paint()
 shell(load,lite)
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
 const shade=new T.Group();body.add(shade)
 if(lite){
  const disc=new Paint();disc.post(0,.018,0,1.21,.01,0x282630)
  disc.finish(shade).scale.z=.341
 }else{
  shadow(shade,0,.052,0,2.87,1.34)
  shadow(shade,-.893,.053,.243,3.982,1.326)
 }
 return {body,wheels,shade,parcel,bands,helmet,armature,stop}
}
function patrol(){
 const group=new T.Group(),b=new Paint()
 const car=prop('car');car.rotation.y=pi/2;group.add(car)
 const shadow=new Paint()
 shadow.post(0,.019,0,2.68,.019,0x3e3644)
 shadow.finish(group).scale.z=.49
 b.box(0,1.509,0,.29,.104,1.48,iron)
 for(const d of sides){
  b.box(d*.28,1.46,0,.038,.065,1.36,iron)
  b.box(-.11,1.436,.69*d,1.46,.053,.047,iron)
  b.box(-.11,1.467,.69*d,1.34,.013,.052,cream)
  b.box(-.1,1.09,.823*d,.072,.51,.045,iron)
  b.box(.9,1.017,.975*d,.22,.098,.142,iron)
  b.box(.888,1.073,.975*d,.19,.016,.102,cream)
  for(const x of [-.811,.102])b.box(x,.878,.943*d,.165,.034,.031,iron)
 }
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
  const g=new T.Group(),wings=[],body=new Paint()
  parent.add(g)
  for(const side of sides){
   const p=new Paint()
   gull(body,p,side)
   wings.push(p.finish(g))
  }
  body.finish(g);birds.push({g,wings})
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
 [11.2,-3.68,6.95,-122.85,-.04,-.076,.095,62,60],
 [11.65,-4.3,6.79,-127.46,.056,-.064,.044,68,64],
 [12.11,-5.1,6.28,-131.28,.16,-.104,-.137,68,65],
 [12.76,-4.23,6.81,-135.31,-.16,-.11,.123,59,55],
 [13.36,-3.83,6.85,-137.91,-.02,-.326,.019,47,48],
 [13.91,-3.77,6.79,-138.49,.21,-.399,0,41,46],
 [14.28,-3.74,6.69,-139.57,.294,-.431,-.033,49,55],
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
 g.position.set(181.42,side>0?.12:0,-146.5+side*3.83)
 g.rotation.y=-pi/2-side*1.28;scene.add(g)
 shadow(g,-.21,.045,.35,1.369,2.568)
 officer(b,suit,skin)
 b.finish(g)
 const pivot=new T.Group()
 pivot.position.set(0,1.49,0);g.add(pivot)
 const face=new Paint()
 faceDetail(face,side,skin,hair)
 face.finish(pivot).position.y=-1.49
 const arms=sides.map(k=>{
  const part=(c,d)=>{
   const p=new Paint();sleeve(p,d,c)
   return p.finish(g)
  }
  const h=new Paint();palm(h,skin,k)
  // Fingers hook under the side rail, with the thumb above the grip.
  for(let j=0;j<4;j++)h.rod(-.04+j*.025,-.033,0,-.04+j*.025,-.045,-k*.073,.021,skin)
  h.rod(.051,.022,0,.058,.061,-k*.058,.027,skin)
  const hand=h.finish(g)
  hand.name='grip '+side+' '+k
  return {k,upper:part(suit,.145),lower:part(suit,.13),hand}
 })
 const point=(p,a,b)=>{
  const dir=b.clone().sub(a)
  p.position.lerpVectors(a,b,.5);p.scale.y=dir.length()+.045
  p.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 g.updateMatrixWorld()
 return (reach,box,t,ack,clear)=>{
  // Turn in place from the luggage rack to face the quay.
  g.rotation.set(.16*clear,-pi/2-side*(1.28-1.25*clear),0,'YXZ')
  g.updateMatrixWorld()
  pivot.rotation.x=.105*reach+.25*Math.sin(Math.PI*ack)
  pivot.rotation.y=.117*Math.sin(2.23*t+side)-side*.32*ack

  for(const {k,upper,lower,hand} of arms){
   const shoulder=new V(.235*k,1.364,0)
   // First secure the near edge. The other hand slides round the
   // back corner as the case comes off the rack, then cups the base.
   const near=k===side
   const wrap=ease((clear-.12)/.78)
   const contact=near?new V(-.305,-.112,.421*side):
     new V(.36-.665*ease((wrap-.53)/.47),-.112-.136*sin(pi*wrap),side*(.245-.666*ease(wrap/.69)))
   const grip=g.worldToLocal(box.clone().add(contact))
   const tip=new V(k*.28,.851,.124).lerp(grip,reach)
   const elbow=shoulder.clone().lerp(tip,.49)
   elbow.x+=k*(.132+.083*clear);elbow.y-=reach*.20;elbow.z-=.101
   hand.position.copy(tip)
   hand.rotation.y=-g.rotation.y*reach
   point(upper,shoulder,elbow);point(lower,elbow,tip)
  }
 }
}
// The bank flight and tower dive use the same camera and ironwork.
export function vardaStage(w){
 if(w.tour)return w.tour
 const scene=new T.Scene(),c=new T.PerspectiveCamera(59,w.c.aspect,.066,450)
 const low=compact()||w.opt.quality===1||w.r.software
 scene.background=new T.Color(0xffe1b4);scene.fog=new T.FogExp2(0xf9d7ab,.0085)
 scene.add(new T.HemisphereLight(0xfff8ef,0x90a4bf,1.86))
 const key=new T.DirectionalLight(0xffe4bf,2.23);key.position.copy(sun);scene.add(key)
 const tower=new T.Group(),park=new T.Group(),home=new T.Group(),quay=new T.Group()
 scene.add(tower,park,home,quay)
 const bins=[],frustum=new T.Frustum(),vp=new T.Matrix4()
 for(const region of [tower,park,home,quay])region.userData.span=w.r.software?19:0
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
 const birds=flocks(scene),bike=dispatch(low),car=patrol()
 scene.add(car,bike.body)
 const staff=sides.map(side=>receiver(scene,side))
 const traffic=['car','van','car','taxi'].map(name=>{
  const o=prop(name);o.rotation.y=-pi/2;scene.add(o);return o
 })
 const boats=['boat','ferry','boat'].map(name=>{
  const o=prop(name);scene.add(o);return o
 })
 const hull=new Paint();launch(hull,low)
 const survey=hull.finish(scene)
 return Object.assign(set,{staff,balconies,birds,bike,car,traffic,boats,survey})
}
export function varda(w,s,id){
 const rig=w.cut=w.tour?.bike?w.tour:create(w)
 const {bins,frustum,vp,scene,c,tower,park,home,balconies,sky,birds,bike,car,traffic,boats,survey}=rig
 const t=s.t,k=w.opt.reduce?0:1
 const arcade=s.routes?.[0]===1
 const alt=arcade?rail(passage,t)[0]:0
 tower.visible=t<4.25;park.visible=t<12.35;home.visible=t<16.3
 // The rider is hidden by the arcade, then by the stone embankment.
 bike.body.visible=t>11.5&&(t<21.03||t>25.61)
 car.visible=t<8.45||t>11.5&&t<21.04
 for(const pane of balconies[0].object.children){
  const sign=pane.userData.panel
  if(sign){
   pane.scale.x=1-.941*ease((t-(s.at?.[1]??10.5))/.75)
   pane.position.x=-4.3+sign*(3.49-1.745*pane.scale.x)
  }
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
 const glance=ease((t-28.42)/.58)
 const unclip=ease((t-28.57)/.47)*ease((29.53-t)/.43)
 const lookBack=side||-1
 bike.helmet.rotation.set(0,-lookBack*glance*1.124,-.175*glance+.157*ease((t-29.34)/.49),'YXZ')
 bike.stop.visible=t>28.05
 for(const arm of bike.armature)arm(side,unclip)
 const take=side?ease((t-29.04)/.69):0,reach=ease((t-28.77)/.27)
 // Lift clear of the rack, then lower the case onto the waiting hands.
 const clear=side?ease((t-29.04)/.56):0
 bike.parcel.position.set(-clear*.53,.122*sin(pi*take)-.201*ease((t-29.53)/.23)*clear,side*.799*clear)
 bike.bands.forEach((b,i)=>b.visible=i===choice&&take>.91)
 const ack=side?ease((t-29.81)/.19):0
 // Once both hands are underneath, the recipient gathers the load
 // in and looks up, keeping the stamp and the courier in one frame.
 bike.parcel.position.y-=.181*ack
 bike.parcel.position.x+=.079*ack
 const box=bike.parcel.localToWorld(new V(-.706,1.309,0))
 rig.staff.forEach((receive,i)=>receive(choice===i?reach:0,box,t,choice===i?ack:0,choice===i?clear:0))
 // Follow the same blue beacon round the block to the bank.
 car.rotation.y=t<8.45?pi:0
 if(t<8.45)car.position.set(-1.31-(t-3.28)*6.42,.123,-39.59)
 else car.position.set(rail(arcade?tail:sweep,t)[0],0,-149.31)
 car.getObjectByName('roof lamp').position.z=k&&sin(8*t)<0?-.49:.49
 traffic.forEach((o,j)=>{
  o.position.set(106+j*55-7.7*(t-14),0,-151.87)
  o.visible=o.position.x<178
 })
 // The drone skims the bow, then banks back across the turbulent wake.
 const meet=t-23.38
 survey.visible=t>18.4&&t<24.6
 survey.position.set(93.3-7.1*meet,-6+.046*k*sin(5.4*t),-175.22)
 survey.rotation.set(.028*k*cos(4*t),0,-.038+.021*k*sin(5.4*t))
 river.uniforms.survey.value.set(survey.visible?survey.position.x:-1000,survey.position.z)
 boats[0].position.set(54-2.41*(t-21),-6,-183.46)
 boats[1].position.set(53+.71*(t-21),-6,-205.32)
 boats[2].position.set(173-3.57*(t-21),-6,-168.13)
 boats.forEach((o,j)=>o.rotation.set(0,j===1?pi/2:-pi/2,.026*k*sin(3*t+j)))
 birds.forEach(({g,wings},j)=>{
  const early=j<6,age=t-(early?3.87:25.94),i=j%6
  g.position.set(early?9.6*age-2.96+i*1.58:145.6-3.75*age+i*1.38,
   (early?6.54:-.29)+.57*(i%3)+age*.92+.265*k*sin(j+2*t),
   early?-50-i*1.99:-170.5-8.91*age+i*1.34)
  g.visible=Math.abs(age)<2.71
  g.rotation.y=early?-pi/2:.42
  wings.forEach((o,j)=>o.rotation.z=sides[j]*.535*k*sin(7*t+i))
 })
 river.uniforms.time.value=t*k
 // Start sliding to the chosen side as soon as it is safe to leave
 // the other balcony behind. The two paths join their marked entries.
 const commit=s.at?.[1]
 const slide=commit==null?0:ease((t-commit)/1.18)*ease((11.35-t)/1.1)
 const [x,y,z,head,pitch,bank,F,H]=rail(course,t)
 const dodge=k*ease((t-22.01)/.93)*ease((23.98-t)/.84)
 const end=ease((t-28.07)/1.19)
 c.position.set(x+8.3*alt+(arcade?1:-1)*2.83*slide+.064*ack-.18*take,y-4.38*alt+.217*take+.332*dodge-.231*ack,z-3.91*slide+.413*dodge+side*(end*2.58+.833*ack+.47*take))
 sky.position.copy(c.position)
 const target=new V(bx-.68,1.29,bz+.12)
 target.z+=side*(.546*end+.225*take);target.x-=.33*take;target.y+=.153*end-.14*take-.087*ack
 const follow=ease((t-14.29)/.64)*ease((20.89-t)/1.25)+ease((t-26.33)/.73)
 const dx=target.x-c.position.x,dz=target.z-c.position.z
 // Look across the quay through the wrap from -π to +π on the climb.
 const bearing=Math.atan2(dx,-dz)-head
 const heading=head+follow*Math.atan2(sin(bearing),cos(bearing))-.51*alt*ease((t-12.68)/.64)*ease((14.94-t)/.78)
 const tilt=pitch+.258*alt*ease((t-12.7)/.7)*ease((14.88-t)/.56)+follow*(Math.atan2(target.y-c.position.y,Math.hypot(dx,dz))+.036-.09*ease((t-15.6)/1.14)*ease((19.4-t)/.9)-pitch)
 const trackCar=ease((t-1.13)/1.01)*ease((3.97-t)/.45)
 const carYaw=Math.atan2(car.position.x-c.position.x,Math.max(8,c.position.z-car.position.z))
 const carPitch=Math.atan2(1.46-c.position.y,Math.hypot(car.position.x-c.position.x,car.position.z-c.position.z))
 const shot=t<5?s.car49:s.at?.[5]
 const zoom=k*(shot!=null?Math.max(0,1-Math.abs((t-shot-.21)/.21)):0)
 c.aspect=w.c.aspect
 c.fov=360/pi*Math.atan(Math.max(Math.tan(F*pi/360),Math.tan(H*pi/360)/c.aspect)*(1-.094*zoom))
 c.updateProjectionMatrix()
 c.rotation.set(tilt-.085*dodge+trackCar*(carPitch-tilt)*.78,-heading+.115*dodge-trackCar*(carYaw-heading)*.74,k*(bank*(alt>0?1-2*alt:1)+.043*slide)+.177*dodge,'YXZ')
 c.updateMatrixWorld();scene.updateMatrixWorld()
 if(bins.length){
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  const limit=(rig.low?141:178)+Math.max(0,c.position.y)*.9
  for(const [o,box] of bins)o.visible=frustum.intersectsBox(box)&&box.distanceToPoint(c.position)<limit
 }
 w.r.render(scene,c)
 if(id===1)return balconies
 if(id===5)return [{object:bike.body,focus:target,side:1,safe:true}]
 return []
}
