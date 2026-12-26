import * as T from './three.js'
const P=new T.PlaneGeometry(1,1)
const plateMaterials=new Map()
function registration(text){
 if(plateMaterials.has(text))return plateMaterials.get(text)
 const out=new T.MeshBasicMaterial({color:0xffe49b})
 if(typeof document!=='undefined'&&typeof CanvasRenderingContext2D!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=116
  const g=canvas.getContext('2d')
  g.fillStyle='#f8cf73';g.fillRect(0,0,512,116)
  g.strokeStyle='#312519';g.lineWidth=4;g.strokeRect(5,5,502,106)
  g.fillStyle='#141b21';g.font='900 113px Arial, sans-serif';g.textAlign='center'
  g.fillText(text,256,97,461)
  for(const x of [16,496]){g.beginPath();g.arc(x,58,5,0,7);g.fill()}
  out.color.setHex(0xffffff);out.map=new T.CanvasTexture(canvas)
  out.map.colorSpace=T.SRGBColorSpace;out.map.anisotropy=4
 }
 plateMaterials.set(text,out)
 return out
}
// The van faces -Z. Its loading sill is .665 m above the road. All the
// pressed metal profiles, seals and hardware share a draw on each rigid part.
const pi=Math.PI,dirs=[-1,1],ivory=0xf7f5e9,pearl=0xe1e2d8,teal=0x036761
const steel=0x95a0a2,ink=0x18232d,seal=0x0c1219,rubber=0x21292e,glass=0x253946
const stock=new Map(),unit=new T.BoxGeometry()
const skin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:43,specular:0x42454b})
const red=new T.MeshPhongMaterial({color:0xed3831,emissive:0x230202})
const panelMaterial=()=>{
 if(typeof CanvasRenderingContext2D==='undefined')return skin
 const mat=skin.clone(),c=document.createElement('canvas')
 c.width=384;c.height=640
 const g=c.getContext('2d'),f=g.createLinearGradient(0,0,0,640)
 for(const [y,p] of [[0,'#ffffff'],[.09,'#fcfaf7'],[.36,'#e6e9e8'],[.5,'#fafafa'],[.71,'#d6d9d6'],[1,'#b5aea1']])f.addColorStop(y,p)
 g.fillStyle=f;g.fillRect(0,0,384,640)
 let seed=117
 const ran=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(let j=0;j<5200;j++){
  const x=ran()*384,y=ran()*640
  g.fillStyle=ran()<.4?'#524b4017':'#ffffff75'
  g.fillRect(x,y,1+ran(),1+(j%12===0?35:4)*ran())
 }
 for(let j=0;j<3400;j++){
  g.fillStyle='#47392d2a';g.fillRect(ran()*384,640-190*ran()**3,1+ran()*2,1+ran()*2)
 }
 mat.map=new T.CanvasTexture(c);mat.map.colorSpace=T.SRGBColorSpace
 mat.map.anisotropy=4
 return mat
}
let lacquer
function shell(key,fn){
 if(stock.has(key))return stock.get(key).clone()
 const out=new T.Group(),bins=[[],[]].map(()=>({p:[],n:[],c:[],u:[],i:[]}))
 function add(g,x,y,z,color,rx=0,ry=0,rz=0,w=1,h=1,d=1,coat=false){
  const b=bins[+coat],p=g.attributes.position,n=g.attributes.normal
  const a=new T.Vector3(),v=new T.Vector3(),axis=new T.Vector3(w,h,d),e=new T.Euler(rx,ry,rz,'YXZ')
  const start=b.p.length/3,c=new T.Color(color)
  for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(p,i).multiply(axis).applyEuler(e)
   v.fromBufferAttribute(n,i).set(v.x/w,v.y/h,v.z/d).normalize().applyEuler(e)
   const X=x+a.x,Y=y+a.y,Z=z+a.z
   const occlusion=.83+.17*Math.min(1,Math.max(0,Y-.15))
   b.p.push(X,Y,Z);b.n.push(v.x,v.y,v.z);b.c.push(c.r*occlusion,c.g*occlusion,c.b*occlusion)
   b.u.push(Math.abs(v.x)>.74?-Z/5.4:Math.abs(X)/1.06,(Y-.44)/1.93)
  }
  for(let i=0,l=g.index?.count??p.count;i<l;i++)b.i.push(start+(g.index?g.index.getX(i):i))
 }
 const box=(x,y,z,w,h,d,col,ry=0,rx=0,rz=0,coat=false)=>add(unit,x,y,z,col,rx,ry,rz,w,h,d,coat)
 const cast=(s,x,y,z,depth,col,ry=0,r=.008,coat=false)=>{
  const m=new T.ExtrudeGeometry(s,{depth,bevelEnabled:r>0,bevelThickness:r,bevelSize:r,bevelSegments:1,curveSegments:2})
  add(m,x,y,z,col,0,ry,0,1,1,1,coat)
  m.dispose()
 }
 function panel(x,y,z,w,h,d,r,col,ry=0,coat=false){
  const s=new T.Shape(),a=w/2,b=h/2
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r)
  s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
  cast(s,x,y,z,d,col,ry,d<.03?0:Math.min(.012,d*.35),coat)
 }
 const cyl=(x,y,z,r,d,col,N=16)=>add(new T.CylinderGeometry(r,r,d,N),x,y,z,col,0,0,pi/2)
 fn(box,cast,panel,cyl)
 for(const [i,b] of bins.entries())if(b.i.length){
  const geo=new T.BufferGeometry()
  for(const [name,data,k] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,k))
  geo.setIndex(b.i);geo.computeBoundingBox();geo.computeBoundingSphere()
  out.add(new T.Mesh(geo,i?(lacquer??=panelMaterial()):skin))
 }
 stock.set(key,out);return out.clone()
}
function chassis(box,cast,panel,cyl){
 // A single arched sheet per side. The negative spaces in the lower profile
 // are wheel wells, with a second dark liner behind each tyre.
 const s=new T.Shape()
 s.moveTo(.068,.355)
 for(const z of [.875,4.29]){
  s.lineTo(z-.447,.355)
  for(let i=1;i<=12;i++)s.lineTo(z-.447*Math.cos(i*pi/12),.355+.462*Math.sin(i*pi/12))
 }
 s.lineTo(5.32,.355);s.lineTo(5.33,.95);s.lineTo(5.21,1.135)
 s.lineTo(4.77,1.265);s.lineTo(4.07,2.087);s.quadraticCurveTo(3.89,2.34,3.58,2.34)
 s.lineTo(.212,2.34);s.quadraticCurveTo(.068,2.34,.068,2.17);s.lineTo(.068,.355)
 const sideWindow=new T.Shape()
 sideWindow.moveTo(3.04,1.25);sideWindow.lineTo(4.614,1.283);sideWindow.lineTo(3.94,2.038)
 sideWindow.quadraticCurveTo(3.88,2.11,3.78,2.11);sideWindow.lineTo(3.04,2.11)
 sideWindow.lineTo(3.04,1.25)
 box(0,.397,-2.65,1.57,.198,5.06,seal)
 box(0,.319,-.221,1.506,.124,.34,seal)
 box(-.455,.274,-.041,.212,.087,.114,steel)
 box(-.455,.27,.019,.194,.063,.006,seal)
 box(0,.563,-2.65,1.65,.183,5.16,ink)
 box(0,1.48,-3.18,1.719,1.649,.65,ink)
 box(0,1.08,-3.755,1.772,1.322,1.177,pearl)
 box(0,.837,-4.73,1.874,.61,.965,ivory)
 box(0,2.277,-1.988,1.796,.143,3.684,ivory)
 box(0,1.676,-4.392,1.866,.093,1.313,glass,0,-.834)
 box(0,1.348,-4.762,1.7,.038,.032,steel,0,-.834)
 box(0,1.222,-4.995,1.87,.088,.622,ivory,0,-.216)
 box(0,.765,-5.299,1.91,.621,.064,ink)
 box(0,.437,-5.318,1.932,.2,.16,rubber)
 for(let i=0;i<6;i++)box(0,.634+i*.065,-5.346,.949,.016,.021,steel)
 for(let j=-3;j<=3;j++)box(j*.216,2.354,-1.94,.074,.025,3.275,0xd2d3cb)
 // Lower bumper with a recessed number-plate field and a treaded step.
 panel(0,.476,-.18,1.986,.3,.259,.076,rubber)
 panel(0,.501,.081,.98,.224,.02,.039,seal)
 box(0,.658,-1.463,1.755,.014,2.977,0x454645)
 box(0,.633,-.046,1.844,.047,.227,0x535e65)
 for(let j=-13;j<=13;j++)box(.064*j,.658,-.051,.035,.007,.181,0x768088)
 for(let j=-6;j<=6;j++)box(.119*j,.666,-1.434,.016,.007,2.514,0x272b2c)
 for(let i=0;i<28;i++)box(-.75+.055*i,.675,-.784-i%4*.243,.022,.001,.55,0x454648)
 panel(0,2.272,-.178,1.822,.153,.154,.071,ivory,0,true)
 panel(0,2.256,-.021,.557,.056,.011,.021,seal)
 panel(0,2.257,-.008,.509,.038,.01,.015,0xc02217)
 box(0,2.268,.005,.473,.005,.008,0xff9881)
 box(0,2.201,-.053,1.665,.041,.121,seal)
 box(0,2.165,-.144,1.662,.035,.045,0x737c7d)
 // Panelled partition, wheel tubs, bulkhead light and ceiling ribs.
 box(0,1.48,-2.81,1.72,1.57,.07,0x24292d)
 for(let i=-4;i<=4;i++)box(i*.161,1.41,-2.763,.066,1.315,.032,0x343738)
 for(let i=0;i<4;i++){
  const z=-.41-.693*i
  box(0,2.182,z,1.721,.072,.079,0x595953)
  box(0,2.134,z,.415,.03,.109,0xf6dfa3)
 }
 for(const d of dirs){
  cast(s,d>0?.84:-.986,0,0,.146,ivory,pi/2,.015,true)
  cast(sideWindow,d>0?.998:-1.017,0,0,.019,ink,pi/2,.013)
  box(d*1.022,1.684,-4.014,.015,.951,.046,0x34404a,0,-.571)
  box(d*1.018,1.241,-2.329,.017,.155,4.315,teal)
  box(d*1.018,1.117,-2.329,.017,.027,4.315,teal)
  box(d*.993,1.531,-.128,.04,1.456,.166,pearl)
  box(d*1.013,.927,-2.33,.048,.086,4.322,rubber)
  box(d*.986,.431,-2.67,.093,.127,2.246,rubber)
  for(const z of [2.92,3.01])box(d*1.017,1.466,-z,.009,1.36,.012,0x626a68)
  box(d*1.018,1.613,-1.7,.017,.027,2.28,0x707a79)
  for(const z of [2.61,3.19])box(d*1.041,1.288,-z,.048,.048,.222,ink)
  box(d*1.077,1.46,-4.441,.25,.079,.075,seal)
  panel(d*1.183,1.59,-4.44,.209,.357,.112,.069,ink)
  panel(d*1.183,1.59,-4.322,.179,.311,.01,.057,steel)
  box(d*.717,.993,-5.334,.396,.139,.039,0xffeccd)
  box(d*.915,1.12,-5.18,.086,.063,.191,0xffbc59)
  for(const z of [-.875,-4.29]){
   cyl(d*.816,.415,z,.414,.075,seal,20)
   cyl(d*.908,.365,z,.364,.205,0x14181c,22)
   cyl(d*.996,.365,z,.329,.04,rubber,20)
   cyl(d*1.018,.365,z,.236,.03,steel)
   cyl(d*1.039,.365,z,.178,.024,ink)
   cyl(d*1.056,.365,z,.109,.013,0xb9c2bf)
   for(let i=0;i<6;i++)box(d*1.049,.365+.138*Math.cos(i*pi/3),z+.138*Math.sin(i*pi/3),.018,.098,.037,steel,0,i*pi/3)
   box(d*.893,.231,z+.423,.25,.333,.026,seal)
  }
  // End caps, molded gaskets, twin tail light assemblies and retroreflectors.
  panel(d*.897,1.44,-.179,.179,1.654,.153,.052,pearl,0,true)
  box(d*.781,1.42,-.074,.025,1.534,.129,seal)
  panel(d*.904,1.227,-.042,.126,.859,.035,.057,0x31252b)
  panel(d*.904,1.227,-.002,.11,.806,.032,.049,0xa71d22)
  box(d*.904,1.441,.034,.093,.086,.015,0xf8cf95)
  box(d*.904,1.341,.034,.093,.064,.015,0xd6dbd6)
  for(let i=0;i<13;i++)box(d*.904,.899+i*.051,.036,.085,.008,.008,0xff6157)
  for(let i=0;i<4;i++)box(d*.904,1.535+i*.018,.034,.081,.009,.009,0xea4139)
  for(const k of dirs)box(d*.904+k*.046,1.208,.041,.009,.724,.008,0xff5550)
  panel(d*.799,.483,.08,.238,.055,.012,.024,0xbe181f)
  box(d*.799,.491,.096,.193,.008,.002,0xff7560)
  box(d*.698,.321,-.046,.174,.075,.089,ink)
  box(d*.865,.246,-.266,.251,.24,.044,seal)
  box(d*.865,.138,-.239,.227,.016,.009,0x464d52)
  box(d*.851,.293,-.129,.255,.159,.217,rubber)
  box(d*.817,.296,-.018,.11,.069,.019,ink)
  for(const y of [.754,1.895]){
   panel(d*.858,y,-.023,.169,.054,.049,.016,steel)
   box(d*.905,y,.028,.037,.095,.038,ink)
   box(d*.906,y,.047,.021,.087,.008,steel)
  }
  // Wheel tubs and interior wall trim with two rows of cargo restraint holes.
  box(d*.805,1.404,-1.469,.079,1.507,2.619,0x494e4e)
  box(d*.724,.826,-1.053,.216,.308,.989,0x393d40)
  for(let j=0;j<5;j++)box(d*.765,1.413,-.258-j*.547,.052,1.497,.118,0x6a6c66)
  for(const y of [1.02,1.67]){
   box(d*.731,y,-1.473,.024,.075,2.515,0x929898)
   for(let j=0;j<17;j++)box(d*.716,y,-.286-j*.146,.012,.038,.067,0x232b2f)
  }
 }
}
function door(d){
 return shell(d,(box,cast,panel)=>{
  const x=-d*.393
  panel(x,1.422,-.062,.776,1.478,.05,.058,seal)
  // Folded sheet steel, with a recessed blank in the stamped aperture.
  const frame=new T.Shape(),opening=new T.Path()
  const round=(g,a,b,h,r)=>{
   g.moveTo(-a+r,b);g.lineTo(a-r,b);g.quadraticCurveTo(a,b,a,b+r)
   g.lineTo(a,b+h-r);g.quadraticCurveTo(a,b+h,a-r,b+h);g.lineTo(-a+r,b+h)
   g.quadraticCurveTo(-a,b+h,-a,b+h-r);g.lineTo(-a,b+r);g.quadraticCurveTo(-a,b,-a+r,b)
  }
  round(frame,.373,.694,1.457,.056)
  round(opening,.326,1.414,.587,.063)
  frame.holes.push(opening)
  cast(frame,x,0,-.038,.051,ivory,0,.01,true)
  panel(x,1.708,-.011,.65,.585,.015,.062,0xe9ece6,0,true)
  box(x,1.999,.006,.537,.009,.012,0x8b989b)
  box(x,1.241,.025,.747,.155,.009,teal)
  box(x,1.117,.025,.747,.027,.009,teal)
  if(d>0){
   panel(-.61,.966,.031,.215,.117,.014,.045,0x667171)
   panel(-.61,.966,.044,.198,.103,.015,.041,ink)
   box(-.614,.988,.071,.179,.035,.032,0x3d4448)
   box(-.614,1.001,.088,.164,.008,.003,steel)
  }
  panel(x,1.051,-.089,.617,.511,.024,.04,0x61645d)
  panel(x,1.708,-.09,.647,.577,.023,.08,0x777e7b)
  panel(x,1.708,-.096,.594,.541,.01,.063,0x5b635d)
 })
}
export function postalVan({plate='LU 407',plateScale=1,open=false}={}){
 const g=new T.Group()
 const brake=red.clone()
 const tag=new T.Mesh(P,registration(plate))
 tag.position.set(0,.505,.119)
 tag.scale.set(.64*plateScale,.145*plateScale,1)
 const lamps=new T.Group()
 for(const d of [-1,1]){
  const lamp=new T.Mesh(P,brake)
  lamp.position.set(d*.904,1.24,.044);lamp.scale.set(.075,.125,1)
  lamps.add(lamp)
 }
 g.add(tag,lamps)
 const parts=shell('body',chassis)
 const doors=dirs.map(door)
 g.add(parts,...doors)
 function shut(u){
  const k=1-Math.max(0,Math.min(1,u))
  const f=Math.min(1,Math.max(0,(k-.55)/.27))
  for(let i=0;i<2;i++){
   doors[i].position.set(dirs[i]*(.792+.357*f),0,.008+.155*Math.sin(pi*k))
   doors[i].rotation.y=dirs[i]*1.5*pi*k
  }
 }
 shut(open?0:1)
 g.userData={plate:tag,lamps,shut}
 return g
}
