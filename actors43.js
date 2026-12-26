// A single skinned draw per person. Each vertex belongs to one rigid part,
// so a bent elbow cannot pull a stripe or a pocket off the coat. Bone spans
// are derived from planted contacts rather than from screen coordinates.
import * as T from './three.js'
import {model} from './models.js?v=36'
import {proto} from './graphics.js?v=36'
import {ease} from './routes.js?v=36'
const V=T.Vector3,M=T.Matrix4,Q=T.Quaternion,E=T.Euler
const pi=Math.PI,{sin,cos}=Math,sides=[-1,1],up=new V(0,1,0)
const turn=(x,y,z=0)=>new Q().setFromEuler(new E(x,y,z,'YXZ'))
const black=0x181d26,silver=0xc3d0cc,cloth=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:12,specular:0x171719})
const oval=new T.SphereGeometry(1,10,7),box=new T.BoxGeometry(),pipe=new T.CylinderGeometry(.79,1,1,10)
const templates=new Map(),rigs=new WeakMap()
const profiles={
 worker:[0xe95b28,0x364858,0x9b6043],
 commuter:[0x455263,0x283043,0xcd916b],
 guard:[0x23374b,0x1a293b,0xb37856],
 courier:[0xc98e19,0x283043,0xd49773],
 umbrella:[0x753957,0x283043,0xcd916b]
}
function pattern(role){
 if(templates.has(role))return templates.get(role)
 const witness=role==='witness'
 const p=[],n=[],c=[],indices=[],spans={},[coat,pants,skin]=witness?[0x293747,0x303137,0xb07b59]:profiles[role]
 const mesh=model(witness?'commuter':role),g=new T.BufferGeometry()
 const part=(key,make)=>{
  const first=p.length
  make();spans[key]=[first,p.length]
 }
 function stamp(geo,color,m){
  const v=new V(),nm=new T.Matrix3().getNormalMatrix(m),a=geo.attributes,base=p.length/3
  const col=new T.Color(color)
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(m);p.push(v.x,v.y,v.z)
   v.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm);n.push(v.x,v.y,v.z)
   c.push(col.r,col.g,col.b)
  }
  for(let i=0;i<(geo.index?.count??a.position.count);i++)indices.push(base+(geo.index?.getX(i)??i))
 }
 const shape=geo=>(col,x,y,z,w,h,d)=>stamp(geo,col,new M().makeScale(w,h,d).setPosition(x,y,z))
 const ball=shape(oval),bar=shape(box)
 const tube=(col,y0,y1,r)=>shape(pipe)(col,0,.5*(y0+y1),0,r,y1-y0,r)
 function copy(m,y){
  const tint=witness?({0x455263:coat,0xcd916b:skin}[m.material.color.getHex()]??m.material.color):m.material.color
  m.updateMatrix();stamp(m.geometry,tint,new M().makeTranslation(0,-y,0).multiply(m.matrix))
 }
 part('body',()=>{
  for(const m of mesh.children){
   const {x,y,z}=m.position
   if(Math.abs(y-1.319)<.0001)break
   // Keep the district livery, collar, back pack and clipped pass.
   if((y===0||y>=.88&&y<1.46)&&Math.abs(x)<.2){
    copy(m,.89)
   }
  }
  ball(pants,0,-.031,0,.198,.105,.134)
  bar(black,0,.014,0,.396,.04,.283)
  bar(silver,0,.014,.144,.066,.034,.009)
  for(const d of sides){
   bar(role==='guard'?black:pants,.15*d,.488,.077,.081,.027,.088)
   if(role==='guard')for(let j=-1;j<=1;j++)bar(0xc59e51,.15*d,.488+j*.009,.123,.057,.004,.006)
  }
  if(role==='umbrella')for(const m of mesh.children)if(m.position.y>1.6&&m.position.x>.13)copy(m,.89)
 })
 part('head',()=>{
  for(const m of mesh.children){
   const {x,y,z}=m.position
   if(y>=1.46&&Math.abs(x)<.13&&!(z>.116&&y<1.64&&Math.abs(x)<.06&&y!==1.58))copy(m,1.468)
  }
  if(witness){
   ball(0x2b2222,0,.042,.064,.091,.057,.073)
   for(const d of sides){
    ball(0x362825,d*.071,.062,.068,.029,.052,.053)
    ball(0x2d2324,d*.027,.094,.13,.038,.012,.014)
   }
   ball(0x30292a,0,.195,-.002,.124,.079,.132)
   for(let i=0;i<18;i++)ball(i%3?0x312829:0x463c38,.092*sin(i*2.4),.213+.009*sin(i*3.7),.097*cos(i*2.4),.034,.039,.03)
  }
  if(role==='courier'){
   ball(0x231b20,0,.084,-.11,.112,.14,.065)
   ball(0x231b20,.016,.172,-.153,.076,.069,.056)
  }
  for(const d of sides){
   ball(0x372a27,d*.044,.163,.126,.025,.005,.006)
   ball(0x965543,d*.107,.12,.035,.012,.019,.009)
   if(role==='guard')ball(0x46352f,d*.102,.155,.031,.012,.035,.031)
  }
  ball(0x783e36,0,.077,.135,.029,.0045,.005)
  ball(0xd79675,0,.071,.135,.021,.004,.005)
 })
 part('eyes',()=>{
  for(const d of sides){
   ball(0xecdac8,d*.042,0,.133,.018,.007,.005)
   ball(0x31221a,d*.042,0,.137,.008,.008,.004)
   ball(0xfdebdc,d*.042+.002,.002,.141,.002,.002,.002)
  }
 })
 part('lip',()=>ball(0x481d1c,0,0,.139,.021,.006,.004))
 if(witness)part('cup',()=>{
  tube(0xded2b4,-.069,.056,.048)
  tube(0xe7ddcb,-.074,-.052,.051)
  tube(0x79503a,-.041,.009,.046)
 })
 for(const d of sides){
  part('thigh'+d,()=>{tube(pants,-.012,.428,.106);ball(pants,0,.426,0,.087,.09,.088)})
  part('shin'+d,()=>{
   tube(pants,-.016,.436,.088)
   if(role==='worker')tube(silver,.246,.292,.082)
   tube(black,.351,.431,.076)
  })
  part('shoe'+d,()=>{
   ball(0x282631,0,-.013,.049,.077,.066,.144)
   bar(black,0,-.069,.047,.137,.032,.26)
   ball(black,0,-.042,.142,.068,.04,.062)
   for(let j=0;j<3;j++)bar(0x716759,0,.039-.01*j,.072+.024*j,.067,.009,.01)
  })
  part('arm'+d,()=>{
   ball(coat,0,0,0,.092,.094,.098)
   tube(coat,0,.292,.09)
   ball(coat,0,.292,0,.073,.074,.073)
   if(role==='worker')tube(silver,.16,.205,.088)
  })
  part('wrist'+d,()=>{tube(coat,0,.248,.076);tube(pants,.219,.269,.065)})
  part('hand'+d,()=>{
   ball(skin,0,.046,0,.043,.066,.041)
   ball(skin,-d*.036,.043,.017,.018,.042,.022)
   for(let j=0;j<4;j++)ball(skin,j*.019-.028,.095,.009,.013,.044-.004*Math.abs(j-1),.023)
  })
 }
 g.setIndex(indices);g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.boundingSphere=new T.Sphere(new V(0,1,0),1.46)
 const template={p:Float32Array.from(p),n:Float32Array.from(n),g,spans}
 templates.set(role,template)
 return template
}
// Do not deform the prototype held by the renderer. Each copy carries
// its own dynamic position and normal buffers, with a fixed broad phase.
export function actor(role){
 const src=pattern(role),g=src.g.clone()
 for(const [name,a] of [['position',src.p],['normal',src.n]])
  g.setAttribute(name,new T.BufferAttribute(a.slice(),3).setUsage(T.DynamicDrawUsage))
 const o=new T.Mesh(g,cloth);o.name=role;o.userData.local=true
 rigs.set(o,src)
 perform(o,0)
 return o
}
// Phase is tied to distance. During contact, ankle Z exactly cancels
// translation. Each swing ends at the next planted contact.
export function stride(distance,d){
 const step=.57
 const u=((distance/(step*2)+(d===1?.5:0))%1+1)%1
 const swing=Math.max(0,2*u-1)
 return {z:step*(.5-2*u+2*ease(swing)),lift:.112*sin(swing*pi),swing}
}
function bend(a,b,pole,l,r){
 const axis=b.clone().sub(a),d=Math.max(.001,axis.length())
 axis.normalize()
 const x=Math.min(l,Math.max(0,(l*l-r*r+d*d)/(2*d)))
 pole.addScaledVector(axis,-axis.dot(pole)).normalize()
 return a.clone().addScaledVector(axis,x).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-x*x)))
}
export function perform(o,t,opts={}){
 const src=rigs.get(o)
 if(!src)return
 const {p,n,spans}=src,attr=o.geometry.attributes,P=attr.position.array,N=attr.normal.array
 const {seed=0,walk=0,distance=0,look=0,nod=0,lean=0,roll=0,twist=0,duck=0,talk=0,reach={}}=opts
 const clock=t+seed,breath=sin(clock*2.53),beat=distance*pi/.57
 const hips=new V(.019*sin(.97*clock)+.026*walk*cos(beat),.898+.005*breath-duck+walk*(-.018-.024*cos(beat*2)),0)
 const rot=turn(.025+lean+.068*walk+.012*breath,twist+.12*walk*cos(beat),roll+.018*sin(clock*1.3))
 const matrix=new M()
 function stamp(key,pivot,q,length=1){
  const [start,end]=spans[key],a=matrix.makeRotationFromQuaternion(q).elements
  for(let i=start;i<end;i+=3){
   const x=p[i],y=p[i+1]*length,z=p[i+2],u=n[i],v=n[i+1],w=n[i+2]
   P[i]=pivot.x+a[0]*x+a[4]*y+a[8]*z;P[i+1]=pivot.y+a[1]*x+a[5]*y+a[9]*z;P[i+2]=pivot.z+a[2]*x+a[6]*y+a[10]*z
   N[i]=a[0]*u+a[4]*v+a[8]*w;N[i+1]=a[1]*u+a[5]*v+a[9]*w;N[i+2]=a[2]*u+a[6]*v+a[10]*w
  }
 }
 function span(key,start,end,len){
  const axis=end.clone().sub(start),length=axis.length()
  const q=new Q().setFromUnitVectors(up,axis.normalize())
  stamp(key,start,q,length/len)
  return q
 }
 stamp('body',hips,rot)
 const head=new V(0,.578,0).applyQuaternion(rot).add(hips)
 const face=rot.clone().multiply(turn(nod+.034*sin(clock*3.3)+talk*.048*sin(clock*6.2),look+.088*sin(clock*1.42),-.035*sin(clock*.82)))
 stamp('head',head,face)
 const blink=Math.min(1,Math.abs(sin(clock*.99))*13)
 stamp('eyes',new V(0,.141,0).applyQuaternion(face).add(head),face,blink)
 stamp('lip',new V(0,.076,0).applyQuaternion(face).add(head),face,.18+talk*Math.abs(sin(14*clock)))
 for(const d of sides){
  const hip=new V(d*.105,0,0).applyQuaternion(rot).add(hips)
  const {lift,z,swing}=stride(distance,d)
  const ankle=new V(.122*d,.085+lift*walk,.046*d*(1-walk)+z*walk)
  const knee=bend(hip,ankle,new V(.16*d,0,1),.432,.43)
  span('thigh'+d,hip,knee,.428);span('shin'+d,knee,ankle,.428)
  stamp('shoe'+d,ankle,turn(.18*walk*sin(swing*2*pi),d*.1))
  const shoulder=new V(.211*d,.438,0).applyQuaternion(rot).add(hips)
  const palm=new V(.058*d,-.532+.018*sin(1.68*clock+d)+walk*.042,.113+.041*sin(clock*1.7+d)-walk*z*.79)
  if(o.name==='guard')palm.lerp(new V(-d*.14,-.352,.255),1-walk)
  if(o.name==='umbrella'&&d>0)palm.set(-.074,-.066,.264)
  palm.applyQuaternion(rot).add(shoulder)
  if(reach[d])palm.lerp(new V(...reach[d]),reach[d][3]??1)
  if(palm.distanceTo(shoulder)>.557)palm.sub(shoulder).setLength(.557).add(shoulder)
  const elbow=bend(shoulder,palm,new V(.52*d,-.9,-.62),.298,.264)
  span('arm'+d,shoulder,elbow,.292)
  const q=span('wrist'+d,elbow,palm,.262)
  if(opts.grip&&d===-1)opts.grip.copy(palm)
  if(o.name==='witness'&&d===1)stamp('cup',palm.clone().add(new V(-.053,.052,.048)),turn(pi,0))
  stamp('hand'+d,palm,q)
 }
 attr.position.needsUpdate=true;attr.normal.needsUpdate=true
}
// Background groups retain the cheap district geometry at long range.
// Only visible close-ups are promoted to individually animated bodies.
// No stock still substitutes for the people in the camera's foreground.
const casts=new WeakMap(),names=new Map()
const pos=new V(),frustum=new T.Frustum(),bounds=new T.Sphere(pos,1.6),view=new M()
function cast(root){
 if(!names.size)for(const role of Object.keys(profiles))names.set(proto(role).g,role)
 const rows=[],sources=[]
 root.traverse(o=>{if(o.isInstancedMesh&&names.has(o.geometry))sources.push(o)})
 for(const src of sources){
  const role=names.get(src.geometry),matrix=new M()
  for(let i=0;i<src.count;i++){
   src.getMatrixAt(i,matrix)
   const o=new T.Mesh(src.geometry,src.material)
   matrix.decompose(o.position,o.quaternion,o.scale)
   src.parent.add(o)
   const seed=4.58*sin(41*o.position.x+23*o.position.z)
   rows.push({o,seed,role})
  }
  src.removeFromParent();src.dispose()
 }
 casts.set(root,rows)
 return rows
}
export function ensemble(root,camera,t,stage){
 const rows=casts.get(root)||cast(root)
 if(!rows.length)return
 frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(const {o,role,seed} of rows){
  o.getWorldPosition(pos);pos.y+=.91
  if(pos.distanceToSquared(camera.position)>22*22||!frustum.intersectsSphere(bounds))continue
  if(!rigs.has(o)){
   const a=actor(role)
   rigs.set(o,rigs.get(a))
   o.geometry=a.geometry;o.material=a.material;o.name=role;o.userData.local=true
  }
  const phase=t+seed,listen=.5+.5*sin(phase*1.5),street=stage===0
  const attention=street?ease((t-19.8-.2*seed)/.85)*(1-ease((t-25.5)/2)):0
  const chat=stage==='quay'?0:listen
  const d=seed<0?-1:1,arm=role==='umbrella'?-1:d
  const guide=street?attention:stage==='quay'?ease((phase-3)/2)*(1-ease((phase-11)/2)):0
  const reach={[arm]:[arm*(.32+guide*.15),1.18+guide*.52+.093*sin(4*phase),.38,guide||chat*.82]}
  perform(o,t,{seed,twist:.14*sin(.7*phase),look:.34*sin(1.21*phase)+attention*.25*d,lean:.042*listen+attention*.19,
   nod:.095*sin(2.94*phase)*chat+.13*attention,talk:chat,reach})
 }
}
