// Original character meshes. The pattern is cut in millimetres around the
// same joints used by the walking, rescue and reaction solvers. Per-ring
// colouring gives recesses, seams, hair and eyelids soft occlusion even on
// the offline canvas renderer. Every panel belongs to its own rigid section.
import {complexion} from './portraits49.js?v=49'
import * as T from './three.js'
const {sin,cos,PI,abs,sign,pow}=Math
const sides=[-1,1],V=T.Vector3
const navy=0x172332,rubber=0x16191f,light=0xd6e1dd,brass=0xe4b369
const palette={
 eno:[0xcc4827,0x20354b,0x9b6550,0x251b19],
 worker:[0xe35421,0x374857,0xb3836a,0x33251e],
 commuter:[0x1e293b,0x2d3545,0xc38864,0x2d211d],
 guard:[0x273a55,0x202f44,0xb67d5d,0x2b2524],
 courier:[0xe9a633,0x293342,0xd99a78,0x2c1f21],
 umbrella:[0x873d53,0x2a303a,0xcd916b,0x422926],
 witness:[0x26354a,0x2c3541,0xb8836b,0x291f1f]
}
export const costumes=Object.keys(palette).filter(role=>role!=='eno')
const signed=(x,k)=>sign(x)*pow(abs(x),k)
export function tailor(role,detail=true,chapter=0){
 const driver=role==='guard'&&chapter===8,officer=role==='guard'&&chapter===11
 // Hotel staff and travellers share a skeleton but not a uniform.
 const passenger=role==='commuter'&&(chapter===4||!detail&&chapter!==3)
 const [coat,pants,skin,hair]=role==='guard'&&chapter===4?[0x1f2d41,0x1a2839,0xae775b,0x302826]:passenger?[0x546070,0x363b44,0xbb8363,0x50453d]:driver?[0x256364,0x334450,0xc78865,0x4f4237]:officer?[0x344357,0x1c2a37,0x805949,0x27272d]:palette[role]
 const clerk=role==='commuter'&&!passenger,portrait=detail||clerk&&chapter===3
 const painter=role==='courier'&&chapter===8
 const worker=role==='worker',guard=role==='guard',welder=role==='witness',courier=role==='courier',rain=role==='umbrella',long=courier||rain
 const uniform=clerk||guard&&!officer&&!driver,post=guard&&chapter===4
 const seam=worker?0x922f1a:courier?0x80501a:rain?0x67273f:navy
 const accent=driver?0x428587:officer?0x53627b:worker?0xff783b:courier?0xffc559:guard?0x4b6481:rain?0xa34f69:0x607486
 const p=[],c=[],idx=[],spans={},coords=[]
 let material=0,weights
 const full=detail
 const part=(key,make)=>{const start=p.length
  // Keep a close clerk's expression and working hand on the compact tier.
  detail=full||portrait&&(['head','eyes','lip','jaw','brows','hand1','hand-1'].includes(key)||key.startsWith('iris'))
  material=['eyes','brows','jaw','iris1','iris-1'].includes(key)?-4:key==='head'||key.startsWith('hand')?-1:key==='body'||/^(arm|wrist|thigh|shin)/.test(key)?1:0
  make();spans[key]=[start,p.length];detail=full}
 const vertex=(x,y,z,tone,k=1)=>{
  p.push(x*.001,y*.001,z*.001);coords.push(x,y,z,material)
  c.push(tone.r*k,tone.g*k,tone.b*k)
 }
 const bridge=(a,N)=>{
  for(let i=0;i<N;i++){
   const j=(i+1)%N
   idx.push(a+i,a+j,a+j+N,a+i,a+j+N,a+i+N)
  }
 }
 // Horizontal sections [height, half-width, half-depth, depth offset,
 // luminance, lateral offset]. Use rounded rectangles for the fabric and
 // a narrower jaw profile with planes for cheekbones and eye sockets.
 function loft(color,rows,N=12,curve=1,bend=null){
  const tone=new T.Color(color)
  if(!detail)N=Math.max(5,Math.ceil(N*.47))
  for(let j=0;j<rows.length;j++){
   const [y,w,h,z=0,k=1,x=0]=rows[j],base=p.length/3
   for(let i=0;i<N;i++){
    const a=2*PI*i/N,s=signed(sin(a),curve),f=signed(cos(a),curve)
    if(bend) bend(x+s*w,y,z+f*h,tone,k,a,j)
    else vertex(x+s*w,y,z+f*h,tone,k)
   }
   if(j)bridge(base-N,N)
  }
 }
 function oval(color,x,y,z,w,h,d,N=8){
  loft(color,(detail?[-1,-.72,0,.72,1]:[-1,0,1]).map((a,i)=>[y+h*a,w*Math.sqrt(1-a*a),d*Math.sqrt(1-a*a),z,.78+i*.076,x]),N)
 }
 function box(color,x,y,z,w,h,d,rz=0,ry=0){
  const tone=new T.Color(color),a=cos(rz),b=sin(rz),f=cos(ry),s=sin(ry)
  const point=(i,k)=>{
   const u=(i&1?.5:-.5)*w,v=(i&2?.5:-.5)*h,r=(i&4?.5:-.5)*d
   const dx=u*a-v*b
   vertex(x+dx*f+r*s,y+u*b+v*a,z+r*f-dx*s,tone,k)
  }
  for(const [u,v,r,o,k] of [[4,5,7,6,1],[0,2,3,1,1],[6,7,3,2,1.14],[4,0,1,5,.68],[5,1,3,7,.86],[4,6,2,0,.86]]){
   const i=p.length/3
   point(u,k);point(v,k);point(r,k);point(o,k)
   idx.push(i,i+1,i+2,i,i+2,i+3)
  }
 }
 // Swept pipe. The basis follows the centreline, so fingers curve around
 // a cup and a cable stays attached at both ends as the actor moves.
 function line(color,points,r,N=6){
  const tone=new T.Color(color),nodes=points.map(a=>new V(...a))
  if(!detail)N=4
  let ax
  nodes.forEach((pt,j)=>{
   const along=nodes[Math.min(nodes.length-1,j+1)].clone().sub(nodes[Math.max(0,j-1)]).normalize()
   if(!ax)ax=abs(along.z)>.8?new V(1,0,0):new V(0,0,1)
   const side=new V().crossVectors(along,ax).normalize()
   ax.crossVectors(side,along).normalize()
   const radius=points[j][3]??r,base=p.length/3
   for(let i=0;i<N;i++){
    const a=i*PI*2/N,u=radius*cos(a),v=radius*sin(a)
    vertex(pt.x+u*ax.x+v*side.x,pt.y+u*ax.y+v*side.y,pt.z+u*ax.z+v*side.z,tone,.96+.095*cos(a))
   }
   if(j)bridge(base-N,N)
  })
 }
 // Flat fitted panels for collars and ties. Points wrap around the chest.
 function panel(color,points){
  const base=p.length/3,tone=new T.Color(color)
  for(const [x,y,z,k=1] of points)vertex(x,y,z,tone,k)
  for(let i=2;i<points.length;i++)idx.push(base,base+i-1,base+i)
 }
 const badge=(x,y,z)=>{
  if(!detail){box(0xc4c7bb,x,y,z,59,73,6);return}
  box(0x17242c,x,y,z,63,79,9)
  box(0xe0ded2,x,y-1,z+5,55,66,3)
  box(0x296265,x,y+21,z+7,55,14,2)
  box(0x878d87,x-11,y-3,z+7,21,25,2)
  box(0x71838a,x,y-23,z+7,45,6,2)
  box(light,x,y+41,z,17,17,6)
 }
 part('body',()=>{
  loft(pants,[[-110,75,83,0,.5],[-60,172,117,0,.6],[0,180,124],[54,169,119]],9)
  material=-1
  const throat=post?64:worker?58:clerk||long?49:54
  loft(skin,[[469,76,64,0,.42],[534,69,64,2,.52],[563,throat+4,59,6,.5],[587,throat,58,10,.44],[610,throat+1,58,12,.33],[638,throat+3,55,16,.38],[657,45,47,12,.56]],14,1,(x,y,z,tone,k,a)=>{
   const muscle=sin(2*a+.01*(y-588))**2
   vertex(x,y,z+3*muscle,tone,k*(1+.21*muscle-.25*Math.max(0,cos(a))))
  })
  material=1
  // Cut-in waist, back yoke and a pair of slanted compression folds.
  const hem=rain?-124:painter?-53:courier?-18:-38
  loft(coat,[[hem-3,130,98,0,.54],[hem,214,151,0,.66],[hem+11,215,154],[46,192,133,0,.93],[81,176,123,0,.75],[97,181,125,0,.98],[138,178,120,0,.74],[174,181,124,0,.96],[262,199,133],[343,213,133,2,1.08],[387,218,130,1,.98],[433,232,121,0,1.05],[471,219,107,0,1.12],[500,175,95,0,.93],[526,99,85,0,.63],[531,53,53,0,.55]],detail?24:18,.71,(x,y,z,tone,k,a,j)=>{
   const fold=j>=3&&j<8?sin(a*3.2+j*.86)*11:0
   const underarm=j>7&&abs(x)>131?.78:1
   // Shape the armscyes, tuck the waist and shade the folds beneath
   // webbing, pockets and the rain collar in the baked vertex colours.
   const pleat=(j>2&&j<12)?sin(a*7+.011*y+.81)*sin(a*2.2+j*.83):0
   const waist=painter||clerk?1-(painter?.103:.064)*Math.exp(-(((y-148)/102)**2)):1
   const shadow=(j>6&&j<11&&abs(x)>40&&abs(x)<158&&z>0)?.77:1
   if(j>10)y-=Math.max(0,abs(x)-92)*.144
   // Let the winter jacket flare over the hips. Folds at the zip
   // and under the arms read even when the face is just 30 pixels high.
   if(j<4&&abs(x)>60)z*=1+(painter?.17:.1)*Math.min(1,(abs(x)-60)/42)
   const shade=(1-.27*Math.exp(-((x/26)**2))*Math.max(0,cos(a)))*
    (1-.24*Math.exp(-(((abs(x)-157)/42)**2)-(((y-299)/106)**2)))
   vertex(x*waist+pleat*4,y+fold,z+7*pleat,tone,k*underarm*(1+.18*pleat)*shadow*shade)
  })
  if(!uniform)loft(seam,[[476,102,88,0,.56],[510,109,96],[560,94,89],[573,70,72],[523,64,66,0,.52]],16,.84,
    (x,y,z,tone,k,a)=>vertex(x,y-18*Math.max(0,cos(a))+8*sin(a),z,tone,k))
  const zip=[[hem+8,157],[58,131],[173,127],[270,137],[343,139],[404,131],[458,116]]
  const centre=(color,x,r)=>line(color,zip.map(([y,z])=>[x,y,z]),r,6)
  if(uniform){
   const shirt=clerk?0xe8d5b3:0x9da9b8,tie=clerk?0x762739:0x0f1c2e
   loft(shirt,[[493,91,87,6,.59],[539,80,81,9,.82],[559,72,74,9,.95],[561,59,63,7,.66]],16,.92,(x,y,z,tone,k,a)=>vertex(x,y-13*Math.max(0,cos(a)),z,tone,k))
   panel(shirt,[[-79,529,88],[-53,425,145],[53,425,145],[79,529,88],[0,545,100]])
   panel(shirt,[[-53,425,145],[0,313,149,.65],[53,425,145]])
   panel(tie,[[0,289,157,.7],[27,371,159,1.2],[17,474,149],[-17,474,149,.8],[-27,371,159,.86]])
   loft(tie,[[452,14,13,140,.63],[486,28,20,133,1.3],[506,23,15,130]],8,.55)
   for(const d of sides){
    panel(shirt,[[0,507,132],[43*d,437,153],[85*d,516,99],[52*d,542,85],[23*d,540,91]])
    panel(coat,[[1*d,276,152,.71],[134*d,440,118,1.58],[74*d,478,126,1.41],[94*d,524,82,.84],[76*d,521,100,1.16]])
    panel(accent,[[82*d,468,127],[148*d,481,91],[89*d,529,72],[70*d,525,96]])
    if(clerk)line(0xc79857,[[147*d,483,94],[91*d,532,76],[73*d,525,95]],3.3,4)
   }
   if(clerk)oval(brass,101,396,135,11,13,5,6)
  }else centre(seam,0,8)
  if(detail&&!uniform){
   centre(0x90989c,1,2.4)
   box(light,0,399,142,9,33,4)
   box(seam,0,391,145,4,8,3)
  }
  for(const d of sides){
   // The two facing folds of the raised collar.
   if(!uniform)line(coat,[[14*d,405,132,6],[42*d,458,112,22],[77*d,505,75,25],[89*d,548,25,14]],16,8)
   if(!uniform)line(accent,[[21*d,417,133],[47*d,463,112],[92*d,513,69],[97*d,543,37]],3.6)
   if(worker||courier){
    const band=worker?light:0x242932
    for(const f of [-1,1]){
     // Flat reflective tape lies on the coat and curves over the shoulder.
     const points=[[112,106,125],[120,210,127],[123,283,133],[126,372,132],[128,423,120],[133,477,98],[136,503,47],[136,503,0]]
     for(let j=1;j<points.length;j++){
      const at=(i,u)=>{const [x,y,z]=points[i];return [(x+u)*d,y-abs(u)*.06,f*(z-u*.25),u<0?1.04:.84]}
      panel(band,[at(j-1,-23),at(j-1,23),at(j,23),at(j,-23)])
     }
     if(detail)line(worker?0xe7ff87:0x505560,points.map(([x,y,z])=>[x*d,y,z*f]),3.3,4)
    }
    if(courier)box(0x969c99,122*d,311,137,42,24,7,0,d*.24)
   }else if(!clerk){
    box(seam,99*d,312,127,113,88,12,0,.21*d)
    box(coat,99*d,314,131,105,80,12,0,.21*d)
    box(accent,99*d,344,135,106,26,14,-.036*d,.21*d)
    oval(guard?brass:0x96968e,99*d,340,144,6,6,3,6)
   }
   if(detail){
    line(seam,[[d*86,47,137],[d*153,125,105]],7)
    line(accent,[[d*86,41,140],[d*152,118,109]],3)
    if(!uniform)line(accent,[[d*144,387,111],[d*65,409,131],[d*9,410,131]],2.1)
   }
   if(guard&&!driver){
    box(navy,158*d,483,29,102,17,82,-.21*d)
    for(let j=0;j<3;j++)box(brass,(166+j*12)*d,495-3*j,30,5,5,71,-.21*d)
   }
  }
  if(worker)loft(light,[[90,193,135],[133,193,135]],20,.7)
  if(driver){
   // The relief driver wears the same green as the coach. A coiled cord
   // runs under the collar to his shoulder microphone.
   for(const d of sides){
    line(light,[[d*13,389,138],[d*116,374,129],[d*171,369,93]],6)
    line(0xe5b45e,[[d*13,404,135],[d*116,389,127],[d*171,384,91]],6)
   }
   box(navy,-119,419,122,51,61,25,0,-.24)
   for(let j=0;j<5;j++)box(0x939c99,-119,408+6*j,136,32,2,5,0,-.24)
   line(rubber,[[-124,448,122],[-131,477,88],[-128,495,33],[-91,544,28]],4)
  }else if(guard){
   loft(navy,[[26,206,149],[81,191,135]],18,.72)
   box(0xb1a38d,0,52,147,65,50,9)
   box(navy,0,52,152,50,35,4)
   box(brass,99,379,131,66,15,9,0,.2)
   line(0x111e27,[[-135,364,130],[-139,418,116],[-144,453,71],[-134,478,41],[-89,513,29]],5)
   box(navy,-133,387,125,46,66,28,0,-.22)
   if(detail)for(let j=0;j<6;j++)box(0x59636b,-133,372+6*j,140,34,2,5,0,-.22)
  }
  if(clerk){
   box(0xd0a551,-96,342,142,72,23,6,0,-.2)
   box(0x3b3430,-97,342,146,53,6,3,0,-.2)
   for(let j=0;j<2;j++)oval(0x7c6750,4,111+j*91,133,7,7,4,6)
  }else if(!welder&&!rain&&!painter&&!passenger)badge(-71,282,155)
  if(welder){
   // Reflective yoke and a well-worn brass zip at the welder's throat.
   for(const d of sides){
    const path=[[19*d,386,139],[103*d,394,129],[167*d,397,101],[204*d,397,64]]
    line(0xadb6b9,path,9,5)
    line(0x506175,path.map(([x,y,z])=>[x,y-9,z]),2.6,4)
   }
   loft(0x59616a,[[394,122,53,-79,.52],[448,167,70,-70],[505,127,88,-44],[556,83,71,-21]])

   box(0xaf7b40,-94,318,144,45,21,4,0,-.15)
  }
  if(painter){
   // Pilar's daughter has come from the hostel with a suitcase. A soft
   // weatherproof daypack replaces the courier's orange dispatch case.
   const fabric=0x304c57
   loft(fabric,[[12,117,47,-171,.53],[23,166,81,-171,.72],[71,178,105,-171],[213,175,96,-169,.97],[256,173,99,-171,.68],[293,169,103,-166],[382,151,88,-158,1.07],[427,122,64,-145],[436,34,27,-139]],16,.63)
   loft(0x466672,[[54,129,42,-238,.62],[74,147,59,-237],[208,145,57,-236],[237,126,51,-230,1.22],[239,103,32,-218]],14,.5)
   line(navy,[[-133,206,-272],[-94,211,-290],[92,211,-290],[136,206,-273]],4)
   box(0x9d673e,0,155,-297,51,32,5)
   box(brass,-94,198,-297,8,28,5,-.26)
   for(const d of sides){
    line(rubber,[[135*d,433,8],[147*d,399,-138],[141*d,374,-224],[139*d,267,-254]],12)
    line(fabric,[[151*d,283,-170],[161*d,180,-173],[168*d,130,-174]],20)
   }
   // A dropped ochre hood behind the neck and short drawcords.
   loft(0xbc7516,[[362,97,55,-159,.55],[414,156,95,-122],[468,160,88,-101],[519,112,78,-53],[532,78,59,-30]],14,.78)
   for(const d of sides)line(0xe6ce99,[[d*56,486,107],[d*51,447,129],[d*61,386-19*d,135]],3.5)
   if(detail)for(let i=0;i<9;i++)box(i%3?0xf0e4cc:0x527284,44+13*sin(i*4)+i*6,17+51*sin(i*2),126,3+2*(i%4),5+3*(i%3),6,i)
  }else if(courier){
   loft(rubber,[[36,167,85,-217],[51,209,115,-217],[81,212,126,-217],[405,212,126,-217],[438,181,107,-217],[451,120,71,-217],[454,1,1,-217]],18,.38)
   loft(0xdb511d,[[202,214,129,-217],[363,214,129,-217]],18,.38)
   box(0x32333a,0,249,-344,301,122,26)
   box(0xc3c5b8,0,288,-360,285,17,7)
   for(const d of sides){
    box(navy,169*d,237,-341,24,381,17)
    box(0xa3a09b,169*d,175,-351,36,56,8)
    box(rubber,169*d,175,-356,24,32,5)
   }
   line(navy,[[-65,434,-236],[-53,474,-227],[53,474,-227],[65,434,-236]],10)
  }
  if(rain){
   line(0x889094,[[137,310,264],[137,1121,264]],9)
   loft(0x95435c,[[971,580,580,124],[1051,484,484,124],[1144,181,181,124],[1152,1,1,124]],12)
   for(let i=0;i<12;i++){
    const x=sin(i*PI/6),z=cos(i*PI/6)
    line(0xbf7885,[[580*x,971,124+580*z],[484*x,1051,124+484*z],[181*x,1144,124+181*z],[0,1152,124]],2)
   }
  }
 })
 part('head',()=>{
  // Sculpted mandible, recessed eye sockets, cheek and brow. The eyes are
  // fitted to these surfaces and blink independently of the upper brow.
  const jaw=long?60:post?72:clerk?64:welder||driver?68:66
  const first=coords.length,tile=worker?0:clerk?1:welder?3:driver||passenger?4:courier?5:officer?6:rain?8:guard?2:7
  const skull=[
   [24,27,38,54,.38],[29,46,57,50,.65],[41,jaw*.92,72,42],[54,jaw,83,31],
   [66,jaw+5,94,24],[74,jaw+7,98,22],[76,jaw+8,98,22],[85,72+(jaw-58)*.53,101,18],
   [95,75+(jaw-58)*.47,105,13],[101,77+(jaw-58)*.39,106,12],[108,80+(jaw-58)*.23,108,11],[118,84,108,9],
   [130,87,107,8],[134,87,106,8],[141,88,104,8],[148,88,105,8],[155,88,108,7],
   [165,89,110,6],[182,88,111,5],[199,87,110,3],[217,82,104,1],
   [243,61,79,-6],[253,34,50,-6],[259,.1,.1]
  ]
  // A single bridge and nose tip share their normals with the cheeks.
  // Concentrate horizontal samples around the midline.
  const rings=detail?skull:skull.filter((row,i)=>![2,7,8,13,15,18,20,22].includes(i))
  loft(skin,rings,detail?30:24,1,(x,y,z,tone,k,a,j)=>{
   a-=.51*sin(a)
   const front=Math.max(0,cos(a)),side=abs(sin(a))
   x=rings[j][1]*sin(a);z=(rings[j][3]||0)+rings[j][2]*cos(a)
   const xx=abs(x),lower=Math.max(0,Math.min(1,(115-y)/85))
   if(z>28){
    const gauss=(x0,y0,w,h)=>Math.exp(-(((xx-x0)/w)**2)-(((y-y0)/h)**2))
    const orbit=gauss(34,141,24,15),cheek=gauss(48,115,29,20)
    const hollow=gauss(47,79,27,23),fold=gauss(23-(y-88)*.52,86,7,19)
    const nose=gauss(0,108,post||worker||officer?15:13,13),ala=gauss(15,102,8,7)
    z+=front*(5*cheek-5*orbit-3*hollow+2*gauss(14,83,21,13)-2*fold+
       13*gauss(0,126,11,28)+17*nose+10*ala+3*gauss(0,68,19,4))
    k*=1-.35*orbit-.12*hollow-.12*fold-.26*gauss(12,98,9,4)+.07*cheek
    if(guard&&!driver||worker)k*=1-.22*gauss(0,162,81,31)
   }
   const colour=tone.clone(),stubble=Math.min(1,Math.max(0,(66+side*50-y)/26))
   colour.multiplyScalar(1-(welder?.82:guard||worker?.27:clerk?.1:0)*stubble)
   const fit=1-.1*Math.max(0,Math.min(1,(y-173)/60))
   vertex(x*fit,y+lower*(1-front)*(post?10:clerk?17:12),z*fit,colour,k*(1-.19*side))
  })
  weights=complexion(tile,coords,first,coords.length,worker||guard&&!driver)
  for(const d of sides){
   oval(skin,d*87,119,14,13,31,17)
   if(detail){
    oval(0x934f40,d*96,117,21,5,16,5,6)
    line(skin,[[95*d,105,25,2],[100*d,124,22,4],[98*d,141,15,4],[92*d,144,8,1]],4,5)
   }
  }
  // Keep low cost geometric features for canvas and offline rendering.
  material=-4
  for(const d of sides)oval(0x623931,11*d,99,127,4,2,3,6)
  line(long?0xa24f47:0x87453b,[[-25,75,111,.8],[-15,78,118,3],[-7,79,120,3],[0,78,120,3],[8,79,120,3],[16,78,118,3],[24,76,112,.9]],3)
  // Continuous scalp, growing from a curved hairline to a side part.
  // A ridge of smaller swept locks breaks the silhouette at the temples.
  material=-2
  const cut=clerk||long
  // A few short, tapered strands break up the edge of the swept hair.
  if(detail&&(clerk||long||driver||welder)){
   for(let i=0;i<(welder?5:11);i++){
    const a=.14*(i-4),x=96*sin(a),z=113*cos(a)
    const base=206+(driver?6:0)+sin(i*4.34)*6
    const bend=driver?1:-1
    line(driver?0x6a5a4d:i%2?hair:0x3d2c27,[
     [x-bend*16,base+18,z-3,2],[x,base+7,z+5,3.1],
     [x+bend*8,base-5,z+6,1.55],[x+bend*6,base-10,z+3,.4]],2,4)
   }
  }
  loft(hair,[[0,78,93,-3,.51],[1,98,116,-3,.87],[2,102,121,-3,1],[3,98,119,-5,1.12],[4,78,97,-8,1.32],[5,51,72,-12,1.1],[6,.1,.1,-16,1]],detail?28:18,.94,(x,y,z,tone,k,a,j)=>{
   const front=Math.max(0,cos(a)),strand=sin(a*11-.41*j)+.42*sin(6*a-.9*j)
   const edge=(long?60:96)+(long?58:38)*(1+cos(a))*.5+front*front*(long?80:driver?70:welder?77:66)
   const part=cut?sin(3*a+.8)*front*10:0
   y=[edge-9,edge,edge+14,edge*.47+125,241,263,274][j]+(j<4?part:0)
   vertex(x+(j>3&&cut?-6:0),y+strand*1.5,z+strand*1.7,tone,k*(1+.13*strand))
  })
  for(const d of sides)line(hair,[[84*d,115,43,3],[89*d,147,42,10],[83*d,183,51,15],[63*d,211,70,21],[18*d,229,80,22]],12)
  if(post)for(const d of sides){
   line(0x605650,[[85*d,113,44,2],[92*d,140,43,9],[91*d,165,49,12],[79*d,188,64,4]],8)
   for(let j=0;j<5;j++)line(j%2?0x998c7c:0x766c65,[[d*(86+j),122+j,49-j*3,.45],[d*(92+j),155,55-j*3,1.8],[d*85,181,58-j*3,.5]],2,4)
  }
  if(long){
   loft(hair,[[40,45,28,-77],[71,90,56,-70],[170,106,84,-53],[215,93,79,-28],[245,69,58,-22]],16)
   if(courier)oval(0x31242a,13,132,-145,65,68,54,12)
   for(const d of sides)for(let j=0;j<(courier?1:3);j++)line(hair,[[77*d,216,49-23*j,16],[91*d,165,49-25*j,14],[91*d,123,27-20*j,8],[90*d,91,25-23*j,4],[81*d,73,34-j*32,1]],12)
   line(hair,[[-62,203,83,14],[-19,224,92,15],[33,211,102,17],[73,193,81,10],[92,151,43,7]],14)
  }else if(welder){
   // The beard tapers below the jaw and into the sideburns.
   loft(0x30231e,[[15,27,33,47,.36],[19,46,56,45],[36,65,70,36],[59,70,79,20]],16,.87)
   for(const d of sides)
    line(hair,[[32*d,27,82,10],[57*d,54,68,9],[75*d,85,50,6],[85*d,126,40,4]],9)
   for(let i=0;i<14;i++){
    const a=i*2*PI/14,x=sin(a),z=cos(a),h=5*sin(4.8*i)
    line(i%4?hair:0x392c27,[[90*x,190+h,102*z,4],[88*x+7,207+h,101*z,16],[78*x+7,224+h,86*z,22],[43*x,249+h,56*z,21],[6*x,261,11*z,4]],16,6)
   }
   oval(hair,-12,247,12,74,28,91,12)
   if(detail)for(let i=0;i<8;i++){
    const a=(i-3.5)*.39,x=91*sin(a),y=198+14*cos(a)+8*sin(4.62*i),z=112*cos(a)
    line(i%2?0x342828:hair,[[x-14,y+26,z-10,9],[x+4,y+7,z+1,10],[x+12,y-3,z+4,8],[x+7,y-9,z+6,5],[x-4,y-8,z+4,1]],9,5)
   }
   for(const d of sides)line(hair,[[67*d,230,68,11],[32*d,221,106,14],[20*d,200,114,9],[28*d,188,115,5],[43*d,193,107,.4]],9)
  }else if(driver){
   // Swept-back salt-and-pepper hair and a moustache give the driver
   // a distinct profile in the frame with the radio log.
   for(const d of sides){
    line(0x84756b,[[94*d,120,32,6],[89*d,166,53,11],[70*d,196,71,15],[29*d,204,92,4]],10)

    for(let j=0;j<3;j++)line(0xa29385,[[d*(86+j*3),132,46-j*6,2],[d*(80+j*3),173,60-j*6,2],[d*(70+j*3),194,72-j*6,1]],2)
   }
   line(hair,[[-85,187,57,6],[-53,214,92,19],[8,227,97,26],[61,217,85,19],[90,166,42,6]],15,10)
   for(let i=0;i<11;i++){
    const x=i*10-56
    line(i%3===0?0x6e6055:i%2?0x584b43:hair,[[x,203,104-abs(x)*.28,1],[x+12,222,101-abs(x)*.17,7],[x+26,246,77-abs(x)*.31,8],[x+27,261-.19*abs(x+23),28,7],[x+21,254-.18*abs(x+21),-35,8],[x+8,214,-91,4]],8,5)
   }
  }else if(guard){
   material=0
   loft(navy,[[185,104,124,-2],[205,114,132,0],[227,120,144,14],[249,109,132,12],[270,74,85,13],[278,.1,.1,13]],24)
   loft(0x111927,[[189,109,131],[203,116,138]],22)
   if(post){
    loft(0x0e121b,[[197,117,138,1],[203,118,139,1],[205,115,138,1]],20)
    for(const d of sides)line(0x95825e,[[5*d,224,162,.9],[11*d,225,161,1.7],[12*d,232,161,1.9],[6*d,237,161,1]],2,4)
   }
   if(!officer){
    loft(0x536074,[[191,111,133],[194,113,135]],20)
    for(const d of sides)oval(brass,103*d,201,64,9,8,10,6)
   }
   loft(rubber,[[179,104,111,67],[187,112,116,67],[194,99,104,67],[196,.2,.2,67]],20,1,(x,y,z,tone,k)=>vertex(x,y-.14*(z-86),z,tone,k))
   loft(brass,[[207,2,2,141],[215,15,7,148],[229,21,9,152],[240,15,7,155],[246,1,1,154]],12,.95)
   box(navy,0,227,159,14,12,3)
   if(officer){
    // Narrow brass hat braid and wire-rimmed glasses.
    loft(brass,[[193,113,135],[198,115,137]],22)
    line(0xa6977f,[[-14,143,137],[0,149,140],[14,143,137]],2)
    for(const d of sides){
     line(0xb5a894,[[12*d,145,136],[14*d,129,134],[23*d,122,130],[50*d,122,120],[61*d,130,112],[62*d,150,110],[49*d,154,119],[21*d,156,132],[12*d,150,136],[12*d,145,136]],2.2)
     line(0xa6977f,[[61*d,147,110],[87*d,147,82],[100*d,142,13]],2)
    }
   }
  }else if(worker){
   material=0
   loft(0xffad1f,[[180,123,143],[209,127,152],[254,112,127],[287,76,76],[297,1,1]],24)
   loft(0xffbf21,[[173,134,168,19,.51],[182,138,171,21],[187,132,162,14],[188,118,143]],26)
   for(const d of sides){
    line(0xffc746,[[48*d,221,-131,2],[48*d,279,-75],[48*d,291,0],[48*d,273,90],[48*d,210,137,2]],8)
    box(0x6b5432,128*d,198,0,13,20,31)
    line(0x292528,[[98*d,186,37],[109*d,149,27],[99*d,133,18]],6)
   }
   box(light,0,222,151,54,25,6)
   if(detail){
    box(0x403527,0,222,155,40,14,2)
    for(const x of [-13,-5,5,12])box(light,x,222,156,3,8,2)
   }
  }else if(passenger){
   for(const d of sides)line(0x857468,[[91*d,144,43,4],[85*d,175,57,9],[66*d,201,83,5],[27*d,211,101,1]],5)
  }else{
   // Brushed quiff swept across the clerk's forehead, with a softer
   // falling lock on the opposite side of the part.
   for(let j=0;j<(detail?8:3);j++){
    const y=j*6,x=j*4
    line(j%3===0?0x523b31:j%3===1?0x392c27:0x48352e,[[65,201,86,3],[31,217+y*.47,107-x*.86,10],[-14,214+y,115-x*1.23,13],[-51,207+y,97-x,13],[-79,189+y*.86,66-x,10],[-96,152+y,7-x,1]],8,5)
   }
   if(detail)for(let j=0;j<6;j++){
    const a=(j-2.5)*.39,x=75*sin(a),z=96*cos(a),y=191+18*cos(a)+6*sin(4*j)
    line(j%2?0x39271e:hair,[[x+23,y-8,z+2,3],[x+16,y+12,z+9,8],[x+2,y+23,z+13,14],[x-12,y+19,z+17,14],[x-19,y+5,z+13,9],[x-7,y-3,z+8,2]],10,6)
   }
   line(hair,[[-41,216,102,8],[-68,192,88,8],[-70,171,83,3],[-64,167,88,.5]],6)
   line(hair,[[26,221,103,9],[-7,215,122,10],[-14,195,118,7],[-25,183,115,4],[-41,187,110,.6]],8)
  }
 })
 part('brows',()=>{
  for(const d of sides){
   const arch=post?4:clerk?5:welder?-1:driver?3:long?4:1
   const inner=post?-1:welder?5:clerk?2:worker?4:0
   const thick=clerk||welder?6:long?3.6:5
   line(driver?0x514239:hair,[[10*d,154+inner,114,1],[21*d,156+inner,115,thick*.91],[40*d,157+arch,109,thick],[53*d,156+arch,101,3],[65*d,152,89,.45]],4)
  }
 })
 // Almond-shaped lid and a separate iris travel over the eye socket.
 part('eyes',()=>{
  for(const d of sides){
   const rim=[[16*d,-1,107,1],[25*d,4.6,108,1.8],[36*d,6,105,2.1],[47*d,4.7,101,1.9],[55*d,1,95,.7]]
   line(post?0xb4a492:0xcbb8a7,[[16*d,-1,106,.5],[25*d,0,104,4],[35*d,0,101,5.7],[46*d,0,97,4.7],[54*d,1,95,.8]],5,7)
   line(0x38241c,rim,2,5)
   if(detail)line(0x9e6149,[[16*d,-1,107,.7],[25*d,-4,108,1.4],[35*d,-5,106,1.6],[46*d,-4,101,1.1],[55*d,1,96,.35]],1,4)
  }
 })
 for(const d of sides)part('iris'+d,()=>{
  oval(0x201b19,34*d,.5,106,6.85,5.8,3.5,7)
  if(detail)oval(0xfff4df,34*d-1.5,2.1,109.5,1.5,1.25,1,5)
 })
 part('lip',()=>line(0x421e1c,[[-24,-1,113,.45],[-15,0,119,3.8],[0,0,122,5.8],[15,0,119,3.8],[24,0,113,.45]],4))
 part('jaw',()=>line(long?0xc16a5a:officer?0x8a4841:0xa96254,[[-21,73,114,.4],[-12,72,118,2.4],[1,71,120,3.7],[14,72,118,2.4],[21,74,114,.4]],3))
 if(welder)part('cup',()=>{
  loft(0xe6dac1,[[-72,45,45],[-70,46,46],[-65,46,46],[-64,44,44],[63,32,32],[64,.1,.1]],16)
  loft(0x542a15,[[-65,.1,.1],[-65,43,43]],16)
  loft(0xa58057,[[-21,42,42],[31,37,37]],16)
  material=-1
  // Right palm is behind the cup, four fingers curve around its side.
  oval(skin,46,19,33,31,41,36)
  for(let j=0;j<4;j++)line(skin,[[55,33-j*16,38,12],[49,33-j*16,-6,10],[30,29-j*16,-33,9],[11+j*2,28-j*16,-42,5]],9)
  line(skin,[[51,-4,27],[43,-20,12],[35,-31,-23,10],[21,-32,-40,5]],12)
 })
 for(const d of sides){
  const cloth=(color,rows,N=12)=>loft(color,rows,N,.91,(x,y,z,tone,k,a,j)=>{
   const fold=(j>1&&j<rows.length-2)?sin(a*2+j*.83):0
   const slash=fold*sin(4*a+.021*y)
   const fit=color!==coat?.98:clerk||long?.872:guard?.94:.96
   vertex(x*fit*(1+.037*slash),y+fold*12,z*fit*(1+.059*slash),tone,k*(1+.19*slash-.083*fold))
  })
  part('thigh'+d,()=>{
   cloth(pants,[[-47,64,66],[0,89,99,0,.58],[84,94,101],[202,93,103],[315,82,88,0,.86],[352,89,93],[370,80,81,0,.72],[392,87,89],[418,81,83]],10)
   oval(pants,0,423,0,82,83,86)
   if(detail&&(worker||guard))loft(pants,[[164,99,104],[188,96,106]],12)
  })
  part('shin'+d,()=>{
   cloth(pants,[[-16,74,80],[12,82,87],[43,84,86],[59,78,82,0,.76],[85,89,97],[124,86,90],[254,71,76],[292,75,81],[308,66,74,0,.72],[331,74,77],[349,69,73,0,.75],[370,73,77]],10)
   if(worker)loft(light,[[226,83,87],[266,79,83]],14)
   loft(rubber,[[329,74,79],[343,82,80],[358,78,78],[438,70,75]],10)
  })
  part('shoe'+d,()=>{
   loft(rubber,[[-85,.1,.1,46],[-85,69,140,46],[-65,73,141,46],[-53,69,140,46]],12,.68)
   loft(0x33313a,[[-56,70,137,46],[-28,73,139,46],[-7,65,126,40],[19,64,93,18],[52,63,74,2],[61,46,51]],12,.7)
   if(detail)for(let j=0;j<4;j++)line(0x867460,[[-32,44-j*10,74+j*11],[32,45-j*10,74+j*11]],4)
  })
  part('arm'+d,()=>{
   cloth(coat,[[-79,.1,.1],[-64,53,59],[-41,78,86],[0,87,95],[48,84,89],[116,78,83],[145,85,86],[160,76,77,0,.76],[177,81,81],[227,73,75,0,.89],[249,78,80],[264,69,69,0,.69],[286,73,76],[311,59,66],[335,36,41],[348,.1,.1]])
   if(worker)loft(light,[[161,86,88],[203,84,86]],14)
   else if(detail&&!clerk)loft(accent,[[126,78,80],[129,78,80]],12)
  })
  part('wrist'+d,()=>{
   cloth(coat,[[-49,.1,.1],[-35,61,62],[4,76,78],[24,69,71,0,.73],[42,74,78],[63,70,72,0,.82],[104,68,70],[173,60,64],[192,67,69],[203,57,59,0,.7],[222,63,67],[231,56,58]])
   loft(seam,[[219,57,58],[246,53,54],[255,49,50],[257,24,24,0,.65]])
   loft(uniform?0xb9b5a6:accent,[[246,48,51],[262,47,47],[265,34,34,0,.68]])
   if(officer)for(const y of [183,204])loft(brass,[[y,68,70],[y+9,68,70]],14)
  })
  part('hand'+d,()=>{
   if(welder&&d===1)return
   if(worker)material=0
   const hue=worker?0x493629:skin
   loft(hue,[[-13,29,24,0,.53],[5,34,25,0,.7],[22,36,25,3,.94],[46,42,22,4,1.03],[68,39,17,3,.88],[79,29,14,6,.73],[82,9,9,7,.58]],10,.78)
   if(detail&&!worker){
    const fold=new T.Color(hue).multiplyScalar(.71)
    line(fold,[[-28*d,16,16,.5],[-13*d,36,26,1.3],[-9*d,49,26,.3]],1,4)
    line(fold,[[23*d,53,21,.3],[7*d,57,24,1],[-15*d,55,23,.35]],1,4)
   }
   line(hue,[[-21*d,19,8,19],[-37*d,32,15,17],[-47*d,52,23,12],[-44*d,70,31,11],[-39*d,81,36,9],[-36*d,86,41,1]],12)
   const nail=new T.Color(hue).lerp(new T.Color(0xffcab2),.31)
   if(detail&&!worker)panel(nail,[[-54*d,69,30],[-50*d,79,35],[-47*d,80,39],[-52*d,71,39]])
   if(detail&&officer&&d===-1){
    // Fingers traced over the rounded top of the desk press.
    for(let j=0;j<4;j++){
     const x=28-j*19,y=[139,146,142,130][j]
     line(hue,[[x,56,2,11],[x,81,11,10],[x*1.1,108,25,9],[x*1.08,y-8,32,8],[x*1.03,y,43,8],[x,y,49,1]],10,6)
    }
    return
   }
   if(!detail){
    loft(hue,[[61,39,19,4],[85,39,18,10],[112,34,13,23],[129,24,10,32],[133,9,5,33]],8)
    return
   }
   for(let j=0;j<4;j++){
    const x=(j*19-28)*d,y=[133,141,135,120][j]
    if(courier&&chapter===8&&d===1){
     line(hue,[[x,52,5,12],[x,74,16,10],[x,89,33,10],[x,83,47,9],[x,68,52,4]],10)
     continue
    }
    // The clerk points with the index. The other fingers curl at
    // different rates. Paint the nail onto the distal phalanx.
    if(post&&d>0){
     line(hue,[[x,55,2,11],[x,83,5,10],[x,110,9,10],[x,123,27,9],[x,116,45,8],[x,99,49,7],[x,93,46,1]],10,5)
     continue
    }
    const point=clerk&&d>0,extend=point&&j===0
    const curl=point?1:guard?.78:welder?.54:.34
    const length=extend?y+24:y+6-j*4-curl*(j?13:5)
    const tip=extend?10:28+(12+j*4)*curl
    const tx=x*(1.09-j*.024)
    if(extend){
     line(hue,[[x,57,3,11.5],[x,78,5,10.3],[tx,109,5,9.8],[tx,134,7,9],[tx,length-8,8,8],[tx,length-3,9,7],[tx,length+1,10,1]],10,6)
     panel(nail,[[tx-4,length-15,.1],[tx+4,length-15,.1],[tx+4,length-5,.9],[tx,length-3,1.5],[tx-4,length-5,.9]])
    }else{
     line(hue,[[x,57,3,11.5],[x,78,5,10.2],[tx,length-23,14+j*3,9.2],[tx,length-15,tip-14,8.5],[tx,length-4,tip-8,8],[tx,length,tip,6],[tx,length+1,tip+4,1]],10,5)
     if(!worker)panel(nail,[[tx-4,length-10,tip-21],[tx+4,length-10,tip-21],[tx+4.6,length-2,tip-15],[tx,length,tip-12],[tx-4.6,length-2,tip-15]])
    }
   }
  })
 }
 // A broader neck and coat on the senior railway guard. Keep the
 // shoulders and wrist anchors in skeleton space for the catch.
 if(guard&&chapter===4){
  for(const name of ['body','head','brows','eyes','iris-1','iris1','jaw','lip','arm-1','arm1']){
   if(!spans[name])continue
   const body=name==='body'
   for(let j=spans[name][0];j<spans[name][1];j+=3){
    p[j]*=body?1.125:1.073
    p[j+2]*=body?1.09:1.023
   }
  }
 }
 // Omit the zero-area half of triangles where a loft closes at a pole.
 let cursor=0
 for(let i=0;i<idx.length;i+=3){
  const x=idx[i],y=idx[i+1],z=idx[i+2]
  if(near(x,y)||near(y,z)||near(z,x))continue
  idx[cursor++]=x;idx[cursor++]=y;idx[cursor++]=z
 }
 function near(i,j){
  i*=3;j*=3
  return abs(p[i]-p[j])<.00009&&abs(p[i+2]-p[j+2])<.00009&&abs(p[i+1]-p[j+1])<.00009
 }
 idx.length=cursor
 const g=new T.BufferGeometry().setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setAttribute('garment',new T.BufferAttribute(Int16Array.from(coords),4))
 g.computeVertexNormals()
 g.boundingSphere=new T.Sphere(new V(0,1,0),1.46)
 return {p:g.attributes.position.array,n:g.attributes.normal.array,g,spans,weights}
}

// The coordinates stay in the original pattern, so the fabric moves with the
// wearer instead of drifting across it. Suppress the threads at a distance.
const albedo={value:null},ready={value:false}
function prepareAtlas(){
 if(!albedo.value&&typeof Image!=='undefined'){
  albedo.value=new T.TextureLoader().load(new URL('./characters49.webp',import.meta.url).href,
   ()=>{ready.value=true})
  albedo.value.colorSpace=T.SRGBColorSpace
 }
}
function fabricShader(shader){
 shader.uniforms.portraitReady=ready
 shader.uniforms.portraitMap=albedo
 shader.vertexShader='uniform bool portraitReady; attribute vec4 garment;varying vec4 vGarment;\n'+shader.vertexShader.replace(
  '#include <begin_vertex>','#include <begin_vertex>\n vGarment=garment;').replace('#include <project_vertex>',
  '#include <project_vertex>\n if(portraitReady && garment.w < -3.5) gl_Position=vec4(0.,0.,2.,1.);')
 shader.fragmentShader='uniform sampler2D portraitMap;uniform bool portraitReady;varying vec4 vGarment;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  if(portraitReady && vGarment.w < -2.5){
   vec2 uv=vGarment.xy/28800.;
   vec3 colour=texture2D(portraitMap,vec2(uv.x,1.-uv.y),-.67).rgb;
   diffuseColor.rgb=mix(diffuseColor.rgb,colour,clamp(vGarment.z/2048.,0.,1.));
  }`).replace('#include <opaque_fragment>',`
  vec2 yarn=vec2(vGarment.x+.48*vGarment.z,vGarment.y-.34*vGarment.z);
  if(vGarment.w < -2.5)yarn=vec2(0.);
  float spread=max(length(fwidth(yarn)),.01);
  float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  float lightSide=smoothstep(-.7,.6,normal.y-.32*normal.x);
  float fibre=max(0.,vGarment.w);
  float skin=(vGarment.w < -2.5 || vGarment.w == -1.) ? 1. : 0.;
  float lock=vGarment.w == -2. ? 1. : 0.;
  float weave=sin(1.77*yarn.y+.51*yarn.x)*cos(1.57*yarn.x-.61*yarn.y);
  float relief=sin(yarn.y*.14+.03*yarn.x)*cos(yarn.x*.09-.02*yarn.y);
  outgoingLight*=1.+fibre*(.115*weave*(1.-smoothstep(.8,3.,spread))+.035*relief*(1.-smoothstep(8.,24.,spread)));
  outgoingLight+=vec3(.068,.083,.102)*edge*edge*lightSide*(.48+.52*fibre);
  // Warm transmission at thin facial contours. Garments keep a cooler
  // grazing sheen, strongest on the shoulders under the sky or window.
  // Soft, warm fill on faces. Subdue the white plastic highlight of
  // the base Phong material on textiles and split the sheen in the hair.
  outgoingLight-=(.69*(fibre+skin)+.73*lock)*(reflectedLight.directSpecular+reflectedLight.indirectSpecular);
  outgoingLight+=skin*diffuseColor.rgb*vec3(.158,.097,.074);
  float comb=sin(1.48*yarn.x+.183*yarn.y+2.85*relief);
  outgoingLight+=lock*diffuseColor.rgb*lightSide*(.17+.26*comb*(1.-smoothstep(.91,4.,spread)));
  outgoingLight+=skin*vec3(.064,.03,.016)*lightSide*edge*edge;
  outgoingLight+=fibre*vec3(.026,.034,.047)*lightSide*pow(edge,3.);
  outgoingLight*=1.+skin*.019*relief*(1.-smoothstep(2.,9.,spread));
  #include <opaque_fragment>`)
}
export function wardrobe(){
 prepareAtlas()
 const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:24,specular:0x17191d})
 material.onBeforeCompile=fabricShader
 material.customProgramCacheKey=()=>'fabric49'
 return material
}
