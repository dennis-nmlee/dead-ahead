import {railTime,vault} from './train49.js?v=49'
import {machineRoom} from './sets45.js?v=49'
import {point,amp} from './routes.js?v=36'

// Metres. The train body stays in the camera's reference frame. A periodic
// landscape moves past the observation windows. The rows have distinct depths.
export function railView(group,t,reduce){
 for(const child of group.children){
  if(child.userData.rails) child.position.z=reduce?0:(railTime(t)*22)%child.userData.rails
 }
}
const sides=[-1,1], turn=Math.PI/2
const bronze=0xbe8949, mahogany=0x593626, steel=0x657883, iron=0x253746
const white=0xf1e5d4, ink=0x131a21, amber=0xffca7c, ice=0xb7f4ff
const amberLamp=0xffe7b9, brass=0xeaba75, lime=0x8cedb3, warn=0xf19d36
const hotel=['BELLAC','SALON','GALLERY','SUITES','STATION']
const coach=['01  •  S E N D A','02  •  C A F É','03  •  C L U B','04  •  M A I L','05  •  P O S T']
const works=['OSTRA  /  01','RECORDS','COPY  /  03','EXIT   ↑','DISPATCH']
const bank=['VARDA','DATA   2','ARCHIVE','AUDIT   4','EXPORT']
export function interior({m,i,b,a,L,j,x,z,pick,box,add,road}){
 const rail=m===4, lodge=m===3, plant=m===6, office=m===10
 // The fixed bulkhead at 16.32 m closes this compartment. Beyond it
 // neither the lens nor the actors enter the next coach.
 if(rail&&i>2)return
 // Lobby, approach, two furnished islands, exit. Never repeat islands beyond the merge.
 const k=i<0?8:i>4?0:[0,1,4,5,8][i], full=k===4||k===5, nose=k===0||k===8
 const h=rail?2.93:plant?8.8:lodge?[6.25,4.65,5.7,4.45,5.5][j]:[4.6,3.75,4.2,3.62,4.5][j]
 const W=rail?5.06:amp[m]*1.94+(plant?7:4.3)
 const tint=rail?[0x1d4958,0x693731,0x275546,0x4a3b41,0x293b4a][j]:lodge?[0x732f2c,0x255047,0x263448,0x713e3a,0x3d5149][j]:plant?iron:0x1c4956
 const glow=office?0xeafcff:amberLamp
 const at=(q,Z=z)=> point(m,-Z/a,q)[0]
 // Place furniture clear of the entire swept path, also through easing turns.
 const edge=(q,Z=z,d=.65,lane=q)=>{
  let result=-Infinity
  for(let u=-4;u<=4;u++) result=Math.max(result,q*at(lane,Z+d*u/4))
  return q*result
 }
 const post=(X,Z,d,c=iron,Y=h)=>box(X,Y/2,Z,d,Y,d,c)
 const down=(X,Z,y,w,l)=>box(X,y-.025,Z,w,.046,l,glow,-2)
 const shade=(X,Z,w,d)=>box(X,.007,Z,w,.009,d,lodge?0x44322a:0x424a50)
 const desk=(X,Z,q,screen=true)=>{
  const yaw=-q*turn
  add('desk',X,0,Z,yaw)
  if(screen)add('monitor',X+q*.18,.79,Z,yaw)
  add('chair',X-q*.68,0,Z+.12,q*turn+.3)
  shade(X-q*.23,Z,1.49,1.81)
 }
 const panel=(X,Z,w,d,H,c,mat=-1)=>box(X,H/2,Z,w,H,d,c,mat)
 const pillar=(X,Z,D)=>{
  panel(X,Z,D,D,h,lodge?0xdcb891:office?0xc8d0ce:0x5d6e7d,lodge?6:-1)
  for(const y of [.15,h-.25])box(X,y,Z,D+.12,.29,D+.12,lodge?bronze:iron)
  box(X,.41,Z,D+.06,.085,D+.06,lodge?brass:plant?warn:steel)
  if(lodge){
   for(const s of sides)box(X+D*.379*s,h/2,Z+D*.504,.033,h-.6,.027,brass)
   box(X,1.78,Z+D*.52,.17,.57,.123,amberLamp,-2)
  }else if(plant){
   for(let l=0;l<3;l++)box(X,.68+l*.21,Z+D*.502,D,.105,.035,l%2?iron:warn)
  }
  shade(X,Z,D+.32,D+.34)
 }
 const title=(text,X,Y,Z,size)=>{
  box(X,Y,Z,size+.12,size*.215,.088,ink)
  b.plane(text,X,Y,Z+.05,size,0,office?'#91e1e5':'#f2c174')
 }
 // Each chunk spans the entire building shell. Soffits hide changes in height.
 box(0,-.104,z,W*2+.04,.2,L+.01,rail?0xe6d8bb:plant?0x98978a:lodge?0xffdbb9:0xa8b4b6,rail?6:office?11:5)
 box(0,h+.12,z,W*2,.24,L+.04,rail?white:plant?steel:lodge?0x99755b:0x96a9b2,plant?7:office?27:-1)
 if(!rail){
  const H=(plant?9.1:lodge?6.6:4.8), low=(plant?8.8:lodge?4.42:3.6)
  box(0,(low+H)/2,z+L/2,W*2,H-low+.15,.39,lodge?mahogany:iron)
  box(0,h-.13,z+L/2,W*2,.33,.56,lodge?bronze:steel)
 }
 if(office&&i>=0&&i<=2)machineRoom({b,x,z,L,h,i,edge})
 if(!office)for(const d of [-1,0,1]){
  if(rail&&d!==0)continue
  // The approached forks stay readable even when a route is hidden by a column.
  if(!plant){
   const base=d===-1&&lodge?0x21453d:d===1&&lodge?0x28374a:tint
   road(d,0,.016+d*.003,rail?1.72:2.39,base)
   // A woven stripe each side of the runner catches the low side light.
   for(let q of sides){
    road(d,q*(rail?.672:.91),.023+d*.003,rail?.064:.105,(base>>1)&0x7f7f7f)
    road(d,q*(rail?.704:.934),.029+d*.002,.018,office?0x51969b:bronze)
   }
  }
  for(const q of sides){
   road(d,q*(plant?1.9:rail?.78:1.115),.032+d*.004,plant?.109:rail?.028:.045,plant?warn:lodge?brass:rail?bronze:0x61b6c1)
   if(lodge)road(d,q*.99,.052+d*.003,.023,bronze)
   if(plant)road(d,q*2.1,.052+d*.003,.06,white,-1,true)
  }
 }
 if(rail){
  railCar()
  return
 }
 // Short wing walls separate halls and protect the merge into the next space.
 if((k===1||k===8)&&!plant){
  const Z=z-L*.38
  const l=at(-1,Z),r=at(1,Z)
  const clear=2.39
  for(const q of sides){
   const dx=(q<0?l:r)+q*clear
   const wall=(dx+q*W)/2
   const width=W-q*dx
   if(width>0){
    box(wall,h/2,Z,width,h,.324,lodge?0xc89d7b:0x537780,lodge?6:-1)
    pillar(dx,Z,.41)
    for(const y of [.15,1.1,h-.3])box(wall,y,Z,width,.082,.416,lodge?bronze:steel)
    if(width>3.52){
     box(dx+q*1.8,2.06,Z+.18,2.35,1.46,.12,lodge?brass:iron)
     box(dx+q*1.8,2.06,Z+.265,2.21,1.35,.08,lodge?0xcbb48e:0xb7cace,lodge?3:0)
    }
   }
  }
  box((l+r)/2,h-.46,Z,r-l+2*clear,.92,.33,lodge?mahogany:iron)
  down((l+r)/2,Z,h-.95,r-l+2*clear,.153)
 }
 // The open middle islands only appear where both aisles have separated.
 const arch=(q,Z,D,span)=>{
  const X=at(q,Z)+q*(D/2+span)
  pillar(X,Z,D)
  if(plant)return
  for(let s=0;s<3;s++){
   const Y=h-.39-.31*s
   box(X-q*(.16+.2*s),Y,Z,D+1.25-s*.36,.31,D-.03,lodge?bronze:steel)
  }
 }
 for(const q of sides){
  const line=W*q
  const front=z+L/2
  const windowed=office?(q>0||j===0||j===4):lodge?((q<0&&j!==3)||j===2):j===0||j===4
  // Exterior returns are set behind the mullions, giving a view across the street.
  if(windowed){
   box(line+q*9,h/2,z,1,h*2.5,L+.02,office?0xb7bbcc:0xfbc499,lodge?0:office?28:2)
   panel(line,z,.25,L+.01,.66,lodge?mahogany:iron)
   box(line,h-.52,z,.26,1.05,L+.01,lodge?mahogany:iron)
   box(line,.67,z,.43,.08,L+.02,lodge?bronze:steel)
   for(let l=-2;l<=2;l++)post(line,z+l*L/5,.127,lodge?mahogany:iron)
  }else{
   panel(line,z,.26,L+.04,h,lodge?0xad8267:plant?0x8a9ea9:0x738e98,lodge?6:plant?7:-1)
   for(let y of [.17,1.05,h-.38])box(line-q*.15,y,z,.19,.105,L,lodge?bronze:iron)
  }
  // Partition ribs frame each hall. Furniture beyond the ribs creates depth.
  const X=edge(q,z,L/2)+q*(plant?5.35:3.74)
  const ledge=(X+line)/2, length=Math.abs(X-line)
  if(length>1){
   box(ledge,h-.42,z,length,.72,L-.028,lodge?0x6b4933:plant?iron:0x65818a)
   box(X-q*.065,h-.45,z,.109,.074,L-.12,glow,-2)
   if(!plant&&length>3.4){
    if(lodge)add(pick(['sofa','statue','planter','luggage'],21+q),ledge,0,z,-q*turn)
    else if(j===1)servers(ledge,z,q)
    else desk(ledge+q*.5,z,q)
   }
  }
  if(nose||full)arch(q,front-.27,plant?.72:.49,plant?3.23:1.98)
  if(lodge)salon(q)
  else if(plant)workshop(q)
  else if(i!==0&&i!==1)archive(q)
 }
 if(plant) gantry()
 else if(lodge)gallery()
 else ceiling()
 function gallery(){
  // Coffered ceiling, alternating a low corridor with a double-height lightwell.
  box(0,h-.19,z-L/2,2*W,.37,.37,mahogany)
  box(0,h-.37,z-L/2,2*W,.051,.41,brass)
  const wide=full?17:7.4
  box(x,h-.079,z,wide,.134,L-.6,0x5d3f34)
  box(x,h-.16,z,wide-.19,.056,L-.85,0xc4965d)
  box(x,h-.198,z,wide-.41,.045,L-1.09,0x3e3131)
  for(const q of sides){
   down(x+q*(wide/2-.34),z,h-.22,.081,L-1.29)
   down(x,z+q*(L/2-.69),h-.22,wide-.63,.081)
  }
  if((k+j)%2===0||full){
   add('chandelier',x,h-2.19,z,0,1.01)
   for(const q of sides)if(full)add('chandelier',at(q),h-2.08,z,0,.96)
  }else{
   for(let u=-2;u<=2;u++)down(x+u*.9,z,h-.226,.17,.17)
  }
  if(k===0||k===8){
   const Z=z+L*(k===0?-.299:.314),X=at(0,Z)
   box(X,3.13,Z,4.92,.18,.45,mahogany)
   title(hotel[j],X,2.74,Z,3.05)
   for(let q of sides)postH(X+q*1.13,3.11,Z)
  }
 }
 function postH(X,Y,Z){
  box(X,(Y+h)/2,Z,.043,h-Y,.043,lodge?bronze:iron)
 }
 function salon(q){
  const X=edge(q,z,3.74)+q*2.79,Y=-q*turn
  const kind=full?(q<0?(k===4?1:4):5):(k+j*2+(q>0?3:0))%8
  if(full&&q>0){
   // The gallery's display cases continue to the right of the split.
   const frame=X+q*1.18
   panel(frame,z,.22,L-.05,3.65,0x735240,6)
   for(const s of sides){
    box(frame-.12,2.01,z+s*2.38,.12,1.51,2.19,brass)
    box(frame-.2,2.01,z+s*2.38,.08,1.35,2.05,0xe6ce9d,(j+k+(s<0?1:2))%4)
    down(frame-.32,z+s*2.38,2.93,.21,1.51)
   }
  }
  if(kind===0){
   add('fountain',X+q*.44,0,z,0,.81)
   add('palm',edge(q,z-2.31,2.25)+q*3.48,0,z-2.31,0,.55)
  }else if(kind===1||kind===4){
   add('sofa',X,0,z,Y)
   shade(X,z,1.17,2.49)
   add('planter',X,0,z+1.62,q*1.34)
   add(kind===1?'trolley':'luggage',X,0,z-1.91,Y)
  }else if(kind===2){
   // Vertically slatted reception desk with its stone overhang.
   panel(X,z,1.12,3.7,1.02,0xfba96c,6)
   box(X,1.04,z,1.26,.098,3.86,white,5)
   for(let p=-6;p<=6;p++)box(X-q*.566,.53,z+p*.268,.036,.91,.032,bronze)
   add('monitor',X,1.09,z+.73,-Y)
   add('commuter',X+q*.95,0,z+.31,Y)
   add('lamp',X,1.09,z-1.35)
  }else if(kind===3||kind===6){
   // Company suite and brass key plates.
   panel(X+q*.46,z,.22,L,h,0xb59879,6)
   for(let d of sides){
    const Z=z+d*L*.237
    panel(X+q*.26,Z,.19,1.6,2.85,bronze)
    panel(X+q*.14,Z,.094,1.49,2.73,0x886343,6)
    box(X,1.09,Z+.59,.126,.228,.059,brass)
    box(X,2.37,Z,.074,.17,.36,amber,-2)
    add('planter',X-q*.28,0,Z+.97)
   }
   add('luggage',X-q*.18,0,z,.28)
  }else if(kind===5){
   add('statue',X,0,z,-q*.42)
   add('commuter',X,0,z+1.62,Y)
  }else{
   add('planter',X,0,z-1.3)
   add('terminal',X,0,z,-q*.7)
   add('suitcase',X,0,z+.8)
  }
  if(full){
   const mid=(x+at(q))/2
   if(k===4){
    pillar(mid,z,.64)
    add(q<0?'statue':'terminal',(at(q,z+1.68)+at(0,z+1.68))/2,0,z+1.68,-q*.43,.85)
   }else{
    add(q<0?'planter':'luggage',mid,0,z,-q*.27)
    add(q<0?'sofa':'trolley',mid,0,z+1.8,Y)
   }
  }
 }
 function ceiling(){
  const width=full?17:8
  box(0,h-.1,z-L/2,W*2,.26,.14,steel)
  for(let u=-3;u<=3;u++)box(x+u*width/6,h-.07,z,.04,.145,L-.1,steel)
  for(const q of sides){
   if(i<0||i>2)down(x+q*1.27,z,h-.08,.21,L-.68)
   if(full)down(at(q),z,h-.13,.48,L-.68)
  }
  if(nose||full){
   title(bank[j],x,2.74,z,2.92)
   for(const q of sides)postH(x+q*1.19,2.98,z)
  }
 }
 function servers(X,Z,q){
  panel(X,Z,1.34,3.48,2.59,ink)
  for(let l=-1;l<=1;l++){
   const Z1=Z+1.12*l
   panel(X-q*.68,Z1,.08,1.08,2.54,iron)
   for(let u=0;u<7;u++){
    const y=.21+.343*u
    box(X-q*.74,y,Z1,.083,.24,1.02,ink)
    box(X-q*.788,y,Z1+.34,.021,.039,.142,(l+u+i)%5?lime:amber,-2)
    box(X-q*.788,y,Z1-.24,.021,.066,.386,steel)
   }
  }
  box(X,2.59,Z,1.41,.048,3.56,ice,-2)
 }
 function archive(q){
  const X=edge(q,z,1.92)+q*2.86, Y=-q*turn, kind=(i+(q>0?2:0)+j)%6
  if((j===1||kind===3)&&!full){
   servers(X,z,q)
  }else if((full&&q>0)||(!full&&(kind===0||j===2&&q>0))){
   for(let u=-2;u<=2;u++)add('cabinet',X,0,z+u*.71,Y)
   add('document',X,1.534,z+.47,Y)
  }else if(kind===1&&!full){
   add('vending',X,0,z-1.41,Y)
   add('sofa',X,0,z+.46,Y)
   add('planter',X,0,z+2)
  }else if(kind===2&&!full){
   // Frosted divider and the door into the duty manager's cubicle.
   panel(X,z,.14,4.86,2.8,iron)
   box(X-q*.08,1.41,z,.04,2.56,4.62,0x829fa1)
   box(X-q*.12,1.34,z,.048,.127,4.62,0xf1efe3)
   for(let v of sides)post(X-q*.12,z+v*1.42,.09,steel,2.79)
   add('terminal',X-q*.49,0,z+.61,Y)
   add('guard',X-q*.51,0,z-.66,-q*.8)
  }else{
   for(const v of sides)desk(X,z+v*1.25,q,v<0||j!==4)
   if(k%2===0)add('fan',X,0,z-2.7)
  }
  if(full){
   const mid=(x+at(q))/2
   if(q>0&&j===1)servers(mid,z,q)
   else if(q>0)desk(mid+.31,z,q)
   else {
    pillar(mid,z,.52)
    add(k===4?'cabinet':'planter',mid,0,z+1)
   }
  }
 }
 function workshop(q){
  const X=edge(q,z,L/2)+q*4.25,Y=-q*turn
  if((j===1||j===2)&&!full){
   // Payroll offices on a factory mezzanine.
   const Z=z+1.45
   if(q>0){
    panel(X+q*1.04,z,.21,L,3.56,0x718796)
    box(X,3.58,z,3.21,.31,L,steel)
    down(X,z,3.41,.32,L-.66)
    desk(X,Z,q)
    for(let u=0;u<4;u++)add('cabinet',X,0,z-1.75-u*.684,Y)
    add('terminal',X,0,z+3.23,Y)
   }else{
    for(let u=-1;u<=1;u++)add('rack',X,0,z+3.34*u,Y)
    add('worker',X-q*1.23,0,z,Y)
   }
  }else{
   const which=full?(q<0?(k===4?1:2):(k===4?3:0)):(k+(q<0?0:2)+j)%5
   if(which===0){
    add('container',X,0,z)
    add('container',X,2.59,z)
   }else if(which===1){
    add('forklift',X,0,z,q*.37)
    add('pallet',X,0,z+3.12)
    add('crate',X,.18,z+3.12)
   }else if(which===2){
    add('generator',X,0,z,Y,1.46)
    add('winch',X,0,z-2.74,Y)
    add('worker',X,0,z+1.77,Y)
   }else if(which===3){
    for(let u=-1;u<=1;u++)add('rack',X,0,z+3.34*u,Y,1.37)
   }else{
    add('stairs',X,0,z)
    panel(X,z-2.79,1.85,2.54,1.8,steel,7)
    add('worker',X,1.8,z-2.54,Y)
    add('drum',X,0,z+2.65)
   }
  }
  if(full){
   const mid=(x+at(q))/2
   pillar(mid,z,.89)
   add(q<0?'worker':'cone',mid,0,z+1.27)
   add(q<0?'generator':'winch',mid,0,z-2.18,-q*1.31)
  }
 }
 function gantry(){
  box(0,6.39,z,2*W,.83,1.06,warn)
  box(0,5.93,z,2*W,.16,1.21,iron)
  for(const q of sides){
   const X=edge(q,z,L/2)+q*3.93
   down(X,z,5.84,2.23,.63)
   post(X,z+L*.455,.45,iron)
   box(X,6.88,z,.46,.42,L+.17,steel)
   for(let l=0;l<6;l++)box(X,7.41,z-5.4+l*2.16,.073,1.03,.073,warn)
   box(X,7.89,z,.08,.09,L,warn)
   box(0,8.34,z+q*3.25,2*W,.34,.31,steel)
  }
  if(nose||full){
   title(works[j],x,4.08,z,5.08)
   for(let s of sides)postH(x+s*1.69,4.61,z)
  }else down(x,z,5.81,3.85,.31)
 }
 function railCar(){
  // One broad train with three parallel aisles. Center islands split into
  // window aisles, then taper back into the gangway of the next coach.
  const front=z+L/2, tail=z-L/2
  const join=k===0||k===8
  for(const q of sides){
   const wall=W*q
   panel(wall,z,.24,L+.04,.768,tint)
   box(wall,2.54,z,.24,.83,L+.02,white)
   box(wall-q*.09,.78,z,.38,.103,L,bronze)
   box(wall-q*.31,2.086,z,.85,.107,L,steel)
   box(wall-q*.69,2.136,z,.035,.157,L,brass)
   box(wall-q*.12,.165,z,.09,.189,L,ink)
   for(let u=-1;u<=1;u++){
    const Z=z+u*L/3
    post(wall,Z+L/6,.154,white)
    box(wall-q*.079,1.417,Z+L/6,.119,1.27,.077,bronze)
    if((u+j+i)%3===0)add('suitcase',wall-q*.416,2.144,Z,0,.66)
   }
   box(q*3.89,2.757,z,1.77,.353,L,0xccbeab)
   down(q*3.35,z,2.56,.14,L-.17)
   down(q*.93,z,h-.024,.17,L-.43)
   box(q*1.33,h-.064,z,.11,.127,L,steel)
   if(join){
    const X=q*3.1,Z=k===0?front-.42:tail+.42
    panel(X,Z,3.87,.45,2.94,0xbba990,6)
    box(q*1.138,1.42,Z,.085,2.84,.49,bronze)
    box(q*1.07,1.341,Z,.042,2.66,.069,glow,-2)
    panel(q*2.65,Z+.25,1.27,.097,2.42,tint)
    box(q*2.65,1.63,Z+.318,1.1,.843,.041,0x486875)
    box(q*2.65,1.1,Z+.36,.84,.056,.035,white)
   }
   // Side lockers and vestibule ribs frame the original walkable lanes.
   // Never put a passenger or partition in the swept path.
   const limit=Math.max(...[-.38,0,.38].map(f=>q*edge(q,z+f*L,1.35)))
   if(!full&&!join&&limit<2.42){
    const edgeX=q*Math.max(2.64,limit+1.34)
    box(edgeX,2.57,z,.23,.72,L+ .02,tint)
    box(edgeX,2.17,z,.096,.091,L+.02,brass)
    for(const u of [-1,1])post(edgeX,z+u*L*.38,.106,bronze)
    if(j!==4)add(i%2?'commuter':'worker',edgeX+.36*q,0,z+.41,-q*1.15,.97)
   }
   const design=(i+(q<0?0:1))%4
   if(full){
    const X=q*4.56
    if(full&&q>0){
     // The dining side has facing pairs and a small table under each window.
     for(let row of [-1,1]){
      const Z=z+1.72*row
      for(let direction of sides){
       add('seat',X,0,Z+.78*direction,direction>0?Math.PI:0,.92)
      }
      box(X,.754,Z,.76,.068,.848,white)
      panel(X,Z,.095,.184,.754,steel)
      add('lamp',X+.17,.789,Z+.12,0,.44)
      box(X-.077,.797,Z-.162,.237,.014,.261,0xe39459)
     }
    }else if(full&&q<0){
     for(let u=-2;u<=2;u++){
      add('seat',X,0,z+u*1.41,-q*.19,.94)
     }
    }else if(j===3||j===4){
     add(j===3?'rack':'cabinet',X,0,z,-q*turn,.88)
    }else if(j===1){
     add('sofa',X,0,z,-q*turn,.8)
    }else for(let u of sides)add('seat',X,0,z+u*.69,u>0?Math.PI:0,.95)
   }
   if(full){
    if(k===4){
     const p=q*3
     box(p,2.395,z,1.98,.31,.065,ink)
     b.plane(q<0?'QUIET':'DINING',p,2.395,z+.04,1.39)
    }
    for(let u=-2;u<=2;u++){
     const Z=z+u*1.45
     if(q*edge(-q,Z,.85,q)<2.78)continue
     if(q>0&&u===0){
      box(q*1.5,.74,Z,.72,.077,1,white)
      panel(q*1.5,Z,.14,.14,.73,steel)
      add('lamp',q*1.5,.79,Z,0,.46)
     }else add('seat',q*1.5,0,Z,q>0&&u>0?Math.PI:0,.86)
    }
   }else{
    // Fit furniture outside each swept path, even mid-turn.
    for(let l=-2;l<=2;l++){
     const Z=z+l*1.38
     if(join&&Math.abs(l)===2)continue
     const far=q*edge(q,Z,.66)
     const X=q*(far+1.61)
     if(far>2.44)continue
     if(j===3||j===4){
      add(l%2===0?'suitcase':'cabinet',X,0,Z,-q*turn)
     }else if(j===1&&l===0){
      add('trolley',X,0,Z,0,.79)
     }else if(l===1&&design===2){
      add('commuter',X,0,Z,-q*.74)
     }else{
      add('seat',X,0,Z,j===1&&l>0?Math.PI:0,.94)
      if(far<1.86)add('seat',X+q*.68,0,Z,i%2?Math.PI:0,.94)
     }
    }
   }
   if(nose||k===1){
    const X=q*3.67
    if(design===0)add('vending',X,0,z,-q*turn)
    else if(design===1)add('luggage',X,0,z,-q*turn)
    else if(design===2)add('commuter',X,0,z,.42)
    else add('terminal',X,0,z,-q*.52)
   }
  }
  if(join){
   const Z=k===0?front-.42:tail+.42
   box(0,2.632,Z,2.3,.646,.48,iron)
   title(coach[j],0,2.614,Z+.255,2.12)
   box(0,.042,Z,2.34,.026,.79,steel,7)
  }else if(k===4){
   box(0,2.76,z,W*2,.35,.21,tint)
   title(coach[j],0,2.577,z+.152,2.25)
  }
  // Each recycled tile is one period of the viaduct. No transparent panes.
  const scenery=new b.constructor()
  for(const q of sides){
   scenery.box(q*8,-1.31,z,6,.24,L,0x688078)
   scenery.box(q*8,.02,z,.25,1.29,L,0x94a4a1)
   scenery.box(q*8,.74,z,.34,.11,L,0xcbc5b9)
   scenery.box(q*7,2.75,z,.16,7,.16,steel)
   scenery.box(q*7,3.4,z,.042,.046,L,ink)
   const Y=2.5+(j%3)
   scenery.box(q*13,.15,z,3,Y,L*.7,0xbbc9c4,j%2?1:2)
   scenery.box(q*13,Y*.5+.26,z,3.1,.26,L*.72,0x485c5c)
   scenery.box(q*19,-1,z,4,11,L+.02,0xc2d2cd,1)
   if(j%2===0)scenery.box(q*13,3.41,z,2.33,5.3,1.79,0x668373)
  }
  const outside=scenery.finish()
  outside.userData.rails=L
  b.group.add(outside)
  if(i===0||i===1)vault(b,z,L,i)
 }
}
