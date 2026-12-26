// Original character meshes. The pattern is cut in millimetres around the
// same joints used by the walking, rescue and reaction solvers. Per-ring
// colouring gives recesses, seams, hair and eyelids soft occlusion even on
// the offline canvas renderer. Every panel belongs to its own rigid section.
import * as T from './three.js'
const {sin,cos,PI,abs,sign,pow}=Math
const sides=[-1,1],V=T.Vector3
const navy=0x172332,rubber=0x16191f,light=0xd6e1dd,brass=0xe4b369
const palette={
 worker:[0xef5d24,0x374857,0xae714e,0x33251e],
 commuter:[0x4a596c,0x2d3545,0xcd916b,0x392c27],
 guard:[0x324965,0x202f44,0xbc805e,0x382e2a],
 courier:[0xe9a633,0x293342,0xd99a78,0x2c1f21],
 umbrella:[0x873d53,0x2a303a,0xcd916b,0x422926],
 witness:[0x384957,0x35363c,0xb77e5e,0x372a26]
}
export const costumes=Object.keys(palette)
const signed=(x,k)=>sign(x)*pow(abs(x),k)
export function tailor(role,detail=true,chapter=0){
 const driver=role==='guard'&&chapter===8,officer=role==='guard'&&chapter===11
 const [coat,pants,skin,hair]=driver?[0x256364,0x334450,0xc78865,0x4f4237]:officer?[0x344357,0x1c2a37,0x9e6143,0x27272d]:palette[role]
 const painter=role==='courier'&&chapter===8
 const worker=role==='worker',guard=role==='guard',welder=role==='witness',courier=role==='courier',rain=role==='umbrella',long=courier||rain
 const seam=worker?0x922f1a:courier?0x80501a:rain?0x67273f:navy
 const accent=driver?0x428587:officer?0x53627b:worker?0xff783b:courier?0xffc559:guard?0x4b6481:rain?0xa34f69:0x607486
 const p=[],c=[],idx=[],spans={},coords=[]
 let material=0
 const part=(key,make)=>{const start=p.length
  material=key==='head'||key.startsWith('hand')?-1:key==='body'||/^(arm|wrist|thigh|shin)/.test(key)?1:0
  make();spans[key]=[start,p.length]}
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
  loft(pants,[[-110,75,83,0,.5],[-60,172,117,0,.6],[0,180,124],[54,169,119]])
  loft(skin,[[469,64,61,0,.4],[556,61,60,0,.59],[615,60,63,0,.82],[641,45,49]])
  // Cut-in waist, back yoke and a pair of slanted compression folds.
  const hem=rain?-164:painter?-91:courier?-18:-45
  loft(coat,[[hem-3,130,98,0,.54],[hem,189,124,0,.65],[hem+11,194,128],[46,184,122,0,.93],[81,176,123,0,.75],[97,181,125,0,.98],[138,178,120,0,.74],[174,181,124,0,.96],[262,199,133],[343,213,133,2,1.08],[387,218,130,1,.98],[440,231,121,0,1.05],[476,216,101,0,1.12],[496,165,93,0,.93],[524,82,75,0,.6],[531,53,53,0,.55]],detail?24:14,.75,(x,y,z,tone,k,a,j)=>{
   const fold=j>=3&&j<8?sin(a*3.2+j*.86)*11:0
   const underarm=j>7&&abs(x)>131?.78:1
   // Shape the armscyes, tuck the waist and shade the folds beneath
   // webbing, pockets and the rain collar in the baked vertex colours.
   const pleat=(j>2&&j<12)?sin(a*7+.011*y+.81)*sin(a*2.2+j*.83):0
   const waist=painter?1-.121*Math.exp(-(((y-148)/117)**2)):1
   const shadow=(j>6&&j<11&&abs(x)>40&&abs(x)<158&&z>0)?.77:1
   if(j>10)y-=Math.max(0,abs(x)-92)*.048
   const shade=1-.23*Math.exp(-((x/27)**2))*Math.max(0,cos(a))
   vertex(x*waist+pleat*3,y+fold,z+5.2*pleat,tone,k*underarm*(1+.088*pleat)*shadow*shade)
  })
  loft(seam,[[495,88,84,0,.56],[525,101,89],[564,94,86,0,1.2],[568,69,70],[523,64,66,0,.52]],16)
  const zip=[[-25,129],[66,126],[173,127],[270,137],[343,139],[404,131],[458,116]]
  const centre=(color,x,r)=>line(color,zip.map(([y,z])=>[x,y,z]),r,6)
  centre(seam,0,8)
  if(detail){
   centre(0x90989c,1,2.4)
   box(light,0,399,142,9,33,4)
   box(seam,0,391,145,4,8,3)
  }
  for(const d of sides){
   // The two facing folds of the raised collar.
   line(coat,[[18*d,407,131,4],[36*d,464,105,20],[84*d,510,59,24],[84*d,549,25,15]],16,8)
   line(accent,[[21*d,417,133],[47*d,463,112],[92*d,513,69],[97*d,543,37]],3.6)
   if(worker||courier){
    const band=worker?light:0x242932
    for(const f of [-1,1]){
     const points=[[114,100,122],[121,253,129],[124,374,129],[124,426,113],[130,481,79],[133,508,0]]
     // Back and front webbing follow the curved shoulder.
     const path=points.map(([x,y,z])=>[x*d,y,z*f])
     line(band,path,worker?22:21,8)
     if(detail)line(worker?0xe7ff87:0x505560,path.map(([x,y,z])=>[x,y,z+f*21]),4)
    }
    if(courier)box(0x969c99,122*d,311,151,42,24,7)
   }else{
    box(seam,99*d,312,127,113,88,12,0,.21*d)
    box(coat,99*d,314,131,105,80,12,0,.21*d)
    box(accent,99*d,344,135,106,26,14,-.036*d,.21*d)
    oval(guard?brass:0x96968e,99*d,340,144,6,6,3,6)
   }
   if(detail){
    line(seam,[[d*86,47,123],[d*153,125,103]],7)
    line(accent,[[d*86,41,126],[d*152,118,108]],3)
    line(accent,[[d*144,387,111],[d*65,409,131],[d*9,410,131]],2.1)
   }
   if(guard&&!driver){
    box(navy,158*d,483,29,102,17,82,-.21*d)
    for(let j=0;j<3;j++)box(brass,(166+j*12)*d,495-3*j,30,5,5,71,-.21*d)
   }
  }
  if(worker)loft(light,[[90,193,137],[133,193,137]],20,.7)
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
   loft(navy,[[26,192,129],[81,189,133]],18,.72)
   box(0xb1a38d,0,52,134,65,50,9)
   box(navy,0,52,139,50,35,4)
   box(brass,99,379,131,66,15,9,0,.2)
   line(0x111e27,[[-135,364,130],[-139,418,116],[-144,453,71],[-134,478,41],[-89,513,29]],5)
   box(navy,-133,387,125,46,66,28,0,-.22)
   if(detail)for(let j=0;j<6;j++)box(0x59636b,-133,372+6*j,140,34,2,5,0,-.22)
  }
  if(!welder&&!rain&&!painter)badge(-71,282,155)
  if(welder){
   // Slung hood, repair patch, cord and brass zip at the welder's throat.
   loft(0x59616a,[[394,122,53,-79,.52],[448,167,70,-70],[505,127,88,-44],[556,83,71,-21]])
   line(0xbca587,[[-57,473,118],[-51,431,137],[-46,369,146]],3)
   line(0xbca587,[[53,473,118],[41,439,134],[53,349,148]],3)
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
  const jaw=long?54:officer?64:driver?68:61
  loft(skin,[[17,27,42,37,.45],[28,jaw*.73,72,36,.72],[48,jaw,90,24,.94],[68,jaw+9,99,19,.98],[86,78,105,14,.95],[109,84,108,10,.97],[126,89,108,8,1.05],[140,90,104,8,.93],[153,90,107,7,.93],[165,91,111,6,1.03],[196,89,111,4,1.03],[215,84,106,2,.98],[243,62,81,-6],[254,30,50,-6],[259,.1,.1]],detail?32:20,.89,(x,y,z,tone,k,a,j)=>{
   const front=Math.max(0,cos(a)),xx=abs(x)
   if(z>28){
    const orbit=Math.exp(-(((xx-34)/27)**2)-(((y-141)/20)**2))
    const cheek=Math.exp(-(((xx-49)/26)**2)-(((y-113)/20)**2))
    const hollow=Math.exp(-(((xx-45)/31)**2)-(((y-80)/22)**2))
    const mouth=Math.exp(-(((x)/28)**2)-(((y-72)/13)**2))
    z+=front*(6*cheek-7*orbit-6*hollow-3*mouth)
    k*=1-.44*orbit-.14*hollow+.08*cheek-.15*mouth
    if(guard&&!driver||worker)k*=1-.21*front*Math.exp(-(((y-157)/24)**2))
   }
   if(j<6&&(guard||worker||welder))k*=welder?.43:.85+.13*front
   vertex(x,y+Math.min(1,Math.max(0,(100-y)/60))*(1-front)*25,z,tone,k*(1-.16*abs(sin(a))))
  })
  loft(skin,[[94,8,7,117,.48],[99,16,15,121,.7],[105,16,17,125,1.05],[112,12,17,123,1.12],[122,10,15,116,1.02],[142,9,11,110,.91],[161,10,6,110]],10)
  for(const d of sides){
   oval(skin,d*90,119,12,14,29,16)
   if(detail){
    oval(0x913e32,d*98,117,21,6,16,5)
    line(skin,[[97*d,105,25,2],[102*d,124,22,4],[100*d,141,15,4],[94*d,144,8,1]],4,5)
    oval(0x794030,d*10,99,132,5,2,5,6)
    line(0x94573f,[[17*d,131,110,1],[34*d,128,108,1.5],[50*d,131,97,1]],1)
   }
   line(hair,[[13*d,153,115,1],[22*d,welder?158:156,114,long?3:4],[40*d,159,108,long?3.5:5],[55*d,157,100,3],[65*d,152,88,1]],5)
  }
  line(0x80463c,[[-23,76,115,1],[-8,80,119,3],[0,79,119,3],[8,80,119,3],[23,76,115,1]],3)
  oval(long?0xb35b53:0xa25b4e,0,72,116,17,3.8,5)
  // Tapered hairline, sideburns and individual locks.
  loft(hair,[[76,70,43,-62,.52],[107,94,67,-52],[146,98,74,-48],[176,101,89,-36],[208,98,116,-5],[241,77,90,-6],[264,44,66,-8],[271,.1,.1,-14]],16)
  for(const d of sides)line(hair,[[87*d,111,46,6],[88*d,152,44,13],[81*d,191,49,18],[63*d,215,70,23],[18*d,229,80,28]],12)
  if(long){
   loft(hair,[[13,56,28,-94],[54,96,58,-85],[170,108,88,-54],[215,93,79,-28],[245,69,58,-22]],16)
   if(courier)oval(0x31242a,13,132,-145,65,68,54,12)
   for(const d of sides)for(let j=0;j<3;j++)line(hair,[[77*d,216,49-23*j,18],[96*d,165,49-25*j,18],[98*d,104,7-20*j,13],[102*d,51,6-27*j,13],[95*d,9,37-j*36,2]],12)
   line(hair,[[-62,203,83,14],[-19,224,92,15],[33,211,102,17],[73,193,81,10],[92,151,43,7]],14)
  }else if(welder){
   // The beard follows the chin instead of extending across the mouth.
   loft(0x392b29,[[4,18,36,46,.6],[14,41,58,50],[39,69,80,42],[59,77,86,35],[67,75,77,33]],16,.87)
   for(const d of sides){
    line(hair,[[15*d,34,103,17],[51*d,66,86,22],[79*d,91,54,14],[91*d,129,44,6]],12)
    line(hair,[[0,87,120,5],[15*d,87,121,7],[34*d,79,114,7],[49*d,59,98,8]],8)
    if(detail)for(let j=0;j<5;j++)line(0x62534b,[[d*(23+j*7),57,123-j*5,1],[d*(15+j*7),19+j*4,106-j*2,1]],2,4)
   }
   for(let i=0;i<18;i++){
    const a=i*2.4
    oval(i%4?hair:0x463831,81*sin(a),225+9*sin(i*3.71),91*cos(a),24,28,26,7)
   }
   oval(hair,-12,247,12,74,28,91,12)
  }else if(driver){
   // Swept-back salt-and-pepper hair and a moustache give the driver
   // a distinct profile in the frame with the radio log.
   for(const d of sides){
    line(0x84756b,[[94*d,120,32,6],[89*d,166,53,11],[70*d,196,71,15],[29*d,204,92,4]],10)
    line(hair,[[0,88,121,4],[16*d,88,119,7],[30*d,83,113,8],[41*d,74,103,3]],6)
    for(let j=0;j<3;j++)line(0xa29385,[[d*(86+j*3),132,46-j*6,2],[d*(80+j*3),173,60-j*6,2],[d*(70+j*3),194,72-j*6,1]],2)
   }
   line(hair,[[-85,187,57,6],[-53,214,92,19],[8,227,97,26],[61,217,85,19],[90,166,42,6]],15,10)
   for(let i=0;i<11;i++){
    const x=i*10-56
    line(i%3===0?0x6e6055:i%2?0x584b43:hair,[[x,203,107-abs(x)*.28,3],[x+12,222,103-abs(x)*.17,8],[x+26,249,80-abs(x)*.31,10],[x+27,262-.19*abs(x+23),28,10],[x+21,254-.18*abs(x+21),-35,8],[x+8,214,-91,4]],8,5)
   }
  }else if(guard){
   loft(navy,[[185,104,124,-2],[205,114,132,0],[227,120,144,14],[249,109,132,12],[270,74,85,13],[278,.1,.1,13]],24)
   loft(0x445061,[[192,111,132],[202,115,137]],22)
   loft(rubber,[[179,104,111,67],[187,112,116,67],[194,99,104,67],[196,.2,.2,67]],20,1,(x,y,z,tone,k)=>vertex(x,y-.14*(z-86),z,tone,k))
   loft(brass,[[204,2,2,141],[218,18,7,148],[238,18,7,155],[244,2,1,155]],10,.56)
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
   loft(0xffad1f,[[180,123,143],[209,127,152],[254,112,127],[287,76,76],[297,1,1]],24)
   loft(0xffbf21,[[173,143,172,19,.53],[182,146,179,21],[187,132,162,14],[188,118,143]],26)
   for(const d of sides){
    line(0xffc746,[[48*d,221,-136],[48*d,279,-75],[48*d,291,0],[48*d,273,90],[48*d,210,144]],8)
    box(0x6b5432,128*d,198,0,13,20,31)
    line(0x292528,[[98*d,186,37],[109*d,149,27],[99*d,133,18]],6)
   }
   box(light,0,222,146,54,25,6)
  }else line(hair,[[-80,201,59,16],[-18,229,90,22],[44,218,81,24],[72,195,83,14],[84,178,55,2]],16)
 })
 part('eyes',()=>{
  for(const d of sides){
   const rim=[[17*d,0,109,1],[26*d,4,111,2],[39*d,5,106,2.5],[54*d,1,96,1]]
   // The sclera is embedded under the eyelid, angled around the face.
   line(0xc8b59f,[[17*d,0,109,1],[26*d,0,106,4.8],[36*d,0,103,5.7],[47*d,0,99,4],[54*d,1,96,1]],5)
   oval(0x261b17,34*d,0,107,5.6,6,3.8)
   if(detail)oval(light,34*d-1,1.8,111,1.4,1.5,1.3,5)
   line(0x38241c,rim,2.5)
  }
 })
 part('lip',()=>oval(0x48211e,0,0,123,20,5,3))
 if(welder)part('cup',()=>{
  loft(0xe6dac1,[[-72,45,45],[-70,46,46],[-65,46,46],[-64,44,44],[63,32,32],[64,.1,.1]],16)
  loft(0x542a15,[[-65,.1,.1],[-65,43,43]],16)
  loft(0xa58057,[[-21,42,42],[31,37,37]],16)
  // Right palm is behind the cup, four fingers curve around its side.
  oval(skin,46,19,33,31,41,36)
  for(let j=0;j<4;j++)line(skin,[[55,33-j*16,38,12],[49,33-j*16,-6,10],[30,29-j*16,-33,9],[11+j*2,28-j*16,-42,5]],9)
  line(skin,[[51,-4,27],[43,-20,12],[35,-31,-23,10],[21,-32,-40,5]],12)
 })
 for(const d of sides){
  const cloth=(color,rows,N=12)=>loft(color,rows,N,.91,(x,y,z,tone,k,a,j)=>{
   const fold=(j>1&&j<rows.length-2)?sin(a*2+j*.83):0
   vertex(x*(1+.018*fold),y+fold*7,z*(1+.022*fold),tone,k)
  })
  part('thigh'+d,()=>{
   cloth(pants,[[-47,69,67],[0,101,111,0,.58],[84,101,106],[202,93,103],[315,82,88,0,.86],[352,89,93],[370,80,81,0,.72],[392,87,89],[418,81,83]])
   oval(pants,0,423,0,82,83,86)
   if(detail&&(worker||guard))loft(pants,[[164,109,114],[188,108,112]],12)
  })
  part('shin'+d,()=>{
   cloth(pants,[[-16,74,80],[12,82,87],[43,84,86],[59,78,82,0,.76],[85,89,97],[124,86,90],[254,71,76],[292,75,81],[308,66,74,0,.72],[331,74,77],[349,69,73,0,.75],[370,73,77]])
   if(worker)loft(light,[[226,83,87],[266,79,83]],14)
   loft(rubber,[[329,74,79],[343,82,80],[358,78,78],[438,70,75]])
  })
  part('shoe'+d,()=>{
   loft(rubber,[[-85,.1,.1,46],[-85,69,140,46],[-65,73,141,46],[-53,69,140,46]],14,.68)
   loft(0x33313a,[[-56,70,137,46],[-28,73,139,46],[-7,65,126,40],[19,64,93,18],[52,63,74,2],[61,46,51]],14,.7)
   if(detail)for(let j=0;j<4;j++)line(0x867460,[[-32,44-j*10,74+j*11],[32,45-j*10,74+j*11]],4)
  })
  part('arm'+d,()=>{
   cloth(coat,[[-64,.1,.1],[-53,45,51],[-34,69,76],[0,80,89],[48,82,83],[116,81,85],[145,85,86],[160,76,77,0,.76],[177,81,81],[227,73,75,0,.89],[249,78,80],[264,69,69,0,.69],[286,73,76],[311,59,66],[335,36,41],[348,.1,.1]])
   if(worker)loft(light,[[161,86,87],[203,84,84]],14)
   else if(detail)loft(accent,[[126,83,86],[129,84,86]],12)
  })
  part('wrist'+d,()=>{
   cloth(coat,[[-49,.1,.1],[-35,61,62],[4,76,78],[24,69,71,0,.73],[42,74,78],[63,70,72,0,.82],[104,68,70],[173,60,64],[192,67,69],[203,57,59,0,.7],[222,63,67],[231,56,58]])
   loft(seam,[[219,61,64],[248,58,59],[263,54,54],[265,24,24,0,.65]])
   loft(accent,[[225,62,65],[233,62,65]])
   if(officer)for(const y of [183,204])loft(brass,[[y,68,70],[y+9,68,70]],14)
  })
  part('hand'+d,()=>{
   if(welder&&d===1)return
   const hue=worker?0x493629:skin
   loft(hue,[[-6,30,24],[16,36,25],[44,42,23,3],[66,41,22,3],[76,32,19,5],[78,12,12,7]],10,.81)
   line(hue,[[-24*d,17,8,17],[-42*d,32,12,15],[-51*d,55,23,12],[-46*d,71,35,10],[-44*d,78,39,3]],12)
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
    const curl=guard?10:worker?7:5
    line(hue,[[x,57,3,12],[x,83,8,10],[x*1.08,y-23,16+j*3,9],[x*1.04,y-7-j*2,24+j*curl*.54,8],[x*.96,y-j*3,28+j*curl*.65,6],[x*.85,y-j*4+1,33+j*curl*.65,1]],10,6)
   }
  })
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
 return {p:g.attributes.position.array,n:g.attributes.normal.array,g,spans}
}

// The coordinates stay in the original pattern, so the fabric moves with the
// wearer instead of drifting across it. Suppress the threads at a distance.
function fabricShader(shader){
 shader.vertexShader='attribute vec4 garment;varying vec4 vGarment;\n'+shader.vertexShader.replace(
  '#include <begin_vertex>','#include <begin_vertex>\n vGarment=garment;')
 shader.fragmentShader='varying vec4 vGarment;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec2 yarn=vec2(vGarment.x+.48*vGarment.z,vGarment.y-.34*vGarment.z);
  float spread=max(length(fwidth(yarn)),.01);
  float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  float lightSide=smoothstep(-.7,.6,normal.y-.32*normal.x);
  float fibre=max(0.,vGarment.w);
  float skin=max(0.,-vGarment.w);
  float weave=sin(.73*yarn.y+.4*yarn.x)*cos(.39*yarn.x-.26*yarn.y);
  float relief=sin(yarn.y*.14+.03*yarn.x)*cos(yarn.x*.09-.02*yarn.y);
  outgoingLight*=1.+fibre*(.17*weave*(1.-smoothstep(2.,8.,spread))+.066*relief*(1.-smoothstep(12.,30.,spread)));
  outgoingLight+=vec3(.068,.083,.102)*edge*edge*lightSide*(.48+.52*fibre);
  // Warm transmission at thin facial contours. Garments keep a cooler
  // grazing sheen, strongest on the shoulders under the sky or window.
  outgoingLight+=skin*diffuseColor.rgb*vec3(.11,.059,.028);
  outgoingLight+=skin*vec3(.14,.061,.035)*lightSide*edge*edge;
  outgoingLight+=fibre*vec3(.026,.034,.047)*lightSide*pow(edge,3.);
  outgoingLight*=1.+skin*.048*relief*(1.-smoothstep(2.,9.,spread));
  #include <opaque_fragment>`)
}
export function wardrobe(){
 const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:24,specular:0x17191d})
 material.onBeforeCompile=fabricShader
 material.customProgramCacheKey=()=>'fabric45'
 return material
}
