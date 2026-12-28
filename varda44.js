// Varda workshop. Dimensions are in metres. Components are baked into their
// parent buffers, including the mechanical parts, seams, fingers and buckles.
import * as T from './three.js'
import {rand} from './routes.js?v=36'
const {sin,cos,PI:pi}=Math, sides=[-1,1]
const rubber=0x141b24, black=0x11141a, iron=0x283342, slate=0x435567, chrome=0xc8ccc8, silver=0x8b9ba4
const amber=0xff7915, orange=0xf65c13, red=0xf22610, ivory=0xfff5da, brass=0xd5934f, petrol=0x126574
const orb=new T.SphereGeometry(.5,12,9),ring=new T.CylinderGeometry(.5,.5,1,10)
const axis=new T.Vector3(0,1,0)
const dir=new T.Vector3(),q=new T.Quaternion()
const torus=new T.TorusGeometry(.305,.065,8,32)
const rim=new T.TorusGeometry(.251,.021,6,28)
const ball=(b,x,y,z,w,h,d,c)=>b.add(orb,x,y,z,w,h,d,c)
function tube(b,x,y,z,X,Y,Z,r,c,lit=false){
 dir.set(X-x,Y-y,Z-z)
 const len=dir.length()
 b.add(ring,(X+x)/2,(Y+y)/2,(Z+z)/2,r*2,len,r*2,c,q.setFromUnitVectors(axis,dir.normalize()),lit)
}
// A sequence of elliptical cross sections. Axes may shift from ring to
// ring to form sloping shoulders, a jawline or a shaped helmet shell.
function form(b,sections,c,steps=14){
 const g=new T.BufferGeometry(),p=[],idx=[]
 for(const [y,rx,rz,x=0,z=0] of sections){
  const k=p.length/3
  for(let i=0;i<steps;i++){
   const angle=2*pi*i/steps,a=k+i,d=k+(i+1)%steps
   p.push(x+rx*sin(angle),y,z+rz*cos(angle))
   if(k)idx.push(a-steps,d-steps,a,d-steps,d,a)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(idx);g.computeVertexNormals()
 b.add(g,0,0,0,1,1,1,c)
}
// Chrome surfaces hold a dark reflected horizon and a line of sun.
function bright(b,x,y,z,X,Y,Z,r){
 tube(b,x,y,z,X,Y,Z,r,slate)
 tube(b,x,y+r*.35,z,X,Y+r*.35,Z,r*.86,chrome)
 tube(b,x,y+r*.92,z,X,Y+r*.92,Z,r*.26,ivory)
}
export function rims(w,lite){
 w.add(torus,0,0,0,1,1,1.55,rubber)
 w.add(rim,0,0,0,1,1,3.7,chrome)
 for(let i=0;i<10;i++){
  const a=i*pi/5
  w.rod(0,0,0,.25*cos(a),.25*sin(a),0,.03,iron,.05)
  if(!lite)w.rod(.121*cos(a),.121*sin(a),0,.245*cos(a+.19),.245*sin(a+.19),0,.016,silver,.044)
 }
 tube(w,0,0,-.085,0,0,.085,.094,iron)
 if(lite)return
 for(const s of sides){
  tube(w,0,0,s*.055,0,0,s*.065,.156,silver)
  tube(w,0,0,s*.065,0,0,s*.091,.071,iron)
  for(let i=0;i<14;i++){
   const a=i*pi/7,x=.133*cos(a),y=.133*sin(a)
   w.box(x,y,s*.066,.021,.021,.005,iron)
  }
 }
}
// A separate helmet shell, rubber skirt, visor and twin air intakes.
export function rider(b,lite,head,limbs){
 form(b,[[.84,.035,.07,-.1],[.87,.146,.185,-.127],[1.036,.162,.192,-.12],[1.25,.166,.201,-.047],[1.38,.152,.234,.006],[1.45,.09,.112,.049],[1.47,.023,.041,.05]],orange)
 form(b,[[.91,.16,.192,-.13],[.99,.172,.199,-.124],[1.003,.157,.19,-.118]],iron)
 for(const y of [1.072,1.129]){
  const x=-.12+(y-1.03)*.342
  form(b,[[y,.17,.203,x],[y+.027,.17,.203,x+.009]],ivory)
 }
 tube(b,.06,1.392,0,.112,1.55,0,.119,rubber)
 form(head,[[1.44,.065,.075,.12],[1.46,.16,.158,.107],[1.565,.213,.194,.12],[1.686,.215,.201,.111],[1.79,.179,.174,.115],[1.85,.116,.112,.115],[1.88,.002,.002,.115]],ivory,20)
 form(head,[[1.461,.163,.159,.108],[1.493,.178,.177,.112]],black,20)
 form(head,[[1.698,.219,.204,.111],[1.734,.211,.201,.111],[1.768,.195,.189,.114]],orange,20)
 form(head,[[1.663,.221,.205,.112],[1.68,.22,.204,.111]],rubber,20)
 ball(head,.22,1.654,0,.351,.219,.413,0x172739)
 head.box(-.108,1.62,0,.018,.04,.119,rubber)
 head.box(-.119,1.621,0,.012,.018,.071,silver)
 for(const s of sides){
  const Z=s*.203
  tube(head,.085,1.659,Z,.085,1.659,Z+s*.015,.032,iron)
  tube(head,.085,1.659,Z,.085,1.659,Z+s*.017,.011,chrome)
  head.rod(-.048,1.798,.121*s,.26,1.798,.121*s,.024,iron,.022)
  // Cloth and reflective tape follow the elbows and knees.
  tube(b,-.121,.931,s*.136,.15,.697,s*.209,.109,iron)
  ball(b,.143,.694,.211*s,.228,.241,.19,slate)
  tube(b,.141,.682,s*.209,-.133,.352,.226*s,.088,rubber)
  b.ball(-.071,.324,.225*s,.386,.175,.171,black,true)
  b.box(-.079,.26,s*.23,.328,.04,.156,iron)
  const {upper,lower}=limbs.get(s)
  tube(upper,.014,1.368,.18*s,.13,1.141,s*.293,.091,orange)
  ball(upper,.017,1.358,s*.189,.201,.196,.175,orange)
  tube(upper,.07,1.26,.231*s,.09,1.218,.252*s,.095,ivory)
  tube(lower,.128,1.138,.29*s,.403,1.176,.29*s,.068,rubber)
  lower.ball(.131,1.14,.295*s,.165,.165,.144,iron,true)
  lower.ball(.426,1.17,.29*s,.161,.14,.115,rubber,true)
  for(let i=0;i<4;i++)lower.box(.431,1.164,s*.29+.022*i-.034,.129,.056,.018,slate)
  b.rod(.11,1.408,s*.126,-.146,1.31,s*.126,.051,rubber)
  b.rod(-.147,1.31,s*.126,-.263,1.01,s*.125,.04,rubber)
  if(!lite)for(let j=0;j<3;j++)head.box(.378,1.7-j*.013,.044*s,.009,.005,.056,silver)
 }
}
export function mechanics(b,lite){
 for(const s of sides){
  const z=s*.128
  b.rod(-.79,.38,z,.28,.44,z,.069,slate)
  tube(b,.79,.38,z,.46,1.16,z,.031,chrome)
  tube(b,.68,.67,z,.49,1.08,z,.047,orange)
  tube(b,-.79,.38,z,-.46,.813,z,.034,brass)
  tube(b,-.69,.563,z,-.24,.89,z,.034,iron)
  tube(b,.44,1.15,s*.29,.37,1.39,s*.4,.012,rubber)
  b.ball(.37,1.4,s*.4,.078,.136,.154,iron,true)
  b.ball(.345,1.4,s*.4,.051,.099,.122,chrome,true)
  tube(b,-.79,.38,z,-.79,.38,z+s*.058,.039,chrome)
  tube(b,.79,.38,z,.79,.38,z+s*.05,.038,rubber)
  for(let j=0;j<7;j++){
   const x=-.686+.025*j,y=.509+.032*j
   tube(b,x,y,z,x+.013,y+.017,z,.047,red)
  }
  // Paired tailpipes with a rolled bright rim and a recessed bore.
  const Z=s*.253
  tube(b,-.73,.429,Z,.28,.29,Z,.038,iron)
  bright(b,-.956,.45,Z,-.246,.341,Z,.066)
  tube(b,-.983,.451,Z,-.91,.445,Z,.069,iron)
  tube(b,-.993,.451,Z,-.981,.451,Z,.061,silver)
  tube(b,-.997,.451,Z,-.99,.451,Z,.05,black)
  b.box(-.73,.9,s*.293,.726,.039,.044,slate)
  b.rod(-.429,.82,z,-1.021,.902,.293*s,.037,chrome)
  b.box(-.978,.741,s*.211,.09,.069,.092,rubber)
  b.box(-1.029,.747,s*.211,.023,.048,.072,amber,true)
  b.box(-.973,.737,.124*s,.018,.012,.057,ivory,true)
  for(let j=0;j<7;j++)b.box(.023,.43+j*.033,s*.225,.318,.013,.076,j%2?slate:silver)
 }
 for(let j=0;j<9;j++){
  const a=pi*(.19+.08*j),d=a+pi*.08
  b.rod(.79+.417*cos(a),.374+.417*sin(a),0,.79+.417*cos(d),.374+.417*sin(d),0,.033,orange,.223)
 }
 b.ball(.01,.546,0,.76,.51,.476,iron,true)
 ball(b,.235,.87,0,.686,.491,.434,orange)
 ball(b,.61,.951,0,.356,.47,.43,orange)
 ball(b,.727,.982,0,.179,.262,.292,ivory)
 b.box(.422,1.16,0,.07,.06,.757,rubber)
 b.box(-.41,.816,0,.95,.113,.367,rubber)
 b.box(-.918,.759,0,.164,.152,.38,iron)
 b.box(-1.008,.761,0,.024,.083,.333,0xb61412)
 b.box(-1.025,.776,0,.014,.022,.321,0xff4322,true)
 b.box(-1.017,.634,0,.04,.137,.254,iron)
 b.box(-1.044,.633,0,.014,.105,.233,ivory)
 for(let j=0;j<5;j++)b.box(-1.053,.635,j*.037-.074,.011,.056,.019,iron)
 b.box(-.706,.938,0,.706,.116,.679,iron)
 b.box(-.706,.989,0,.72,.041,.691,slate)
 if(!lite)for(let i=0;i<6;i++)b.box(-.71+.107*i-.25,1.011,0,.054,.019,.651,rubber)
}
export function shell(b,lite){
 // Reinforced case. Leave the lip free for the coloured receipt band.
 b.box(-.706,1.258,0,.66,.502,.718,0xfc6918)
 b.box(-.706,1.555,0,.697,.112,.767,0xff7319)
 b.box(-.706,1.491,0,.709,.027,.765,rubber)
 b.box(-.706,1.026,0,.686,.048,.738,iron)
 b.box(-.706,1.515,0,.706,.017,.778,amber,true)
 b.box(-.706,1.597,0,.689,.015,.774,amber,true)
 b.box(-1.042,1.256,0,.015,.319,.442,0xe24b10)
 for(let i=0;i<3;i++)b.box(-1.056,1.341-.077*i,0,.018,.044,.351-i*.094,ivory,true)
 for(const s of sides){
  const z=s*.329
  for(const x of [-1.019,-.394]){
   b.box(x,1.25,z,.063,.437,.084,rubber)
   b.box(x,1.563,s*.356,.088,.109,.078,iron)
   b.box(x,1.605,s*.343,.101,.031,.104,slate)
   b.box(x,1.624,s*.343,.036,.012,.036,chrome)
   if(!lite)for(let j=0;j<3;j++){
    b.box(x,1.136+j*.107,z,.068,.014,.09,slate)
    b.box(x-.035,1.13+j*.11,z,.017,.015,.015,chrome)
   }
  }
  b.box(-.709,1.275,s*.361,.513,.257,.023,0xec580c)
  b.box(-.714,1.349,s*.378,.44,.035,.016,ivory,true)
  b.box(-.747,1.279,s*.402,.383,.099,.071,iron)
  b.box(-.747,1.29,s*.446,.259,.04,.029,brass)
  for(const x of [-.896,-.591])b.box(x,1.529,s*.391,.071,.118,.026,chrome)
  b.box(-1.051,1.254,s*.265,.045,.149,.067,iron)
  b.box(-1.079,1.267,s*.265,.026,.081,.055,silver)
  b.box(-1.096,1.295,s*.265,.023,.018,.057,ivory)
  b.box(-1.07,1.551,s*.223,.015,.044,.119,ivory,true)
  b.box(-.71,1.623,s*.254,.471,.015,.014,0xcd3c10)
 }
 b.box(-.705,1.62,0,.49,.016,.45,ivory)
 b.box(-.705,1.635,0,.046,.015,.461,0x99222c)
 b.post(-.705,1.649,0,.079,.025,0xbe3125)
 b.post(-.705,1.664,0,.048,.01,0xed4615)
 for(let j=0;j<13;j++)b.box(-.863,1.632,.037+j*.012,.073,.006,j%3?.005:.009,rubber)
 for(let j=0;j<4;j++)b.box(-.906+j*.028,1.633,-.112,.008,.008,.161-j*.016,slate)
 b.box(-.537,1.632,.078,.067,.009,.121,petrol)
}
export function officer(b,suit,skin){
 for(const k of sides){
  const x=.125*k
  ball(b,x,.072,.049,.158,.139,.312,black)
  b.box(x,.026,.042,.15,.039,.275,iron)
  tube(b,x,.091,.018,.102*k,.82,0,.092,iron)
  b.rod(x,.124,.111,.108*k,.79,.09,.008,slate)
 }
 form(b,[[.762,.025,.03],[.774,.218,.164],[1.02,.195,.144],[1.245,.22,.15],[1.373,.244,.14],[1.431,.118,.086],[1.439,.024,.037]],suit)
 tube(b,0,1.371,0,0,1.551,0,.075,skin)
 b.box(0,1.313,.136,.099,.213,.032,ivory)
 b.box(0,1.2,.146,.019,.395,.014,iron)
 for(const k of sides){
  b.rod(k*.092,1.423,.096,.016*k,1.24,.161,.058,iron,.024)
  b.rod(k*.092,1.424,.11,.056*k,1.324,.166,.039,ivory,.019)
  b.rod(k*.092,1.42,.12,.078*k,1.168,.17,.009,brass,.011)
  b.rod(k*.181,1.014,.085,k*.077,.97,.135,.022,slate,.017)
 }
 for(let i=0;i<4;i++)b.ball(0,1.013+i*.069,.158,.016,.016,.013,brass)
 b.box(-.082,1.159,.171,.083,.119,.012,ivory)
 b.box(-.082,1.2,.18,.081,.021,.008,brass)
 b.box(-.095,1.16,.181,.031,.044,.009,slate)
 b.box(-.081,1.124,.181,.061,.007,.009,slate)
 b.box(.128,1.297,.136,.089,.024,.019,brass)
}
export function faceDetail(b,side,skin,hair){
 form(b,[[1.487,.022,.043,0,.069],[1.514,.065,.077,0,.05],[1.55,.094,.096,0,.039],[1.618,.123,.117,0,.03],[1.68,.129,.141,0,.013],[1.776,.105,.113],[1.813,.046,.07]],skin,20)
 form(b,[[1.543,.065,.055,0,-.054],[1.62,.122,.097,0,-.052],[1.708,.139,.14,0,-.012],[1.778,.137,.155,0,.001],[1.831,.092,.107],[1.849,.011,.015]],hair,20)
 if(side<0){
  ball(b,.023,1.757,-.15,.202,.218,.175,hair)
  b.post(.022,1.746,-.112,.091,.033,brass)
 }
 ball(b,-.052,1.762,.056,.185,.103,.189,hair)
 for(const k of sides){
  ball(b,k*.121,1.62,.01,.038,.075,.043,skin)
  ball(b,.119*k,1.697,.041,.044,.119,.054,hair)
  const x=.049*k
  ball(b,x,1.653,.135,.057,.021,.018,0xffe3c4)
  ball(b,x,1.652,.144,.018,.021,.01,0x28202a)
  b.rod(.026*k,1.665,.147,.075*k,1.663,.122,.007,hair,.009)
  b.rod(.023*k,1.68,.153,.069*k,1.688,.133,.011,hair,.012)
  b.rod(.069*k,1.688,.133,.086*k,1.68,.117,.008,hair,.01)
  if(side>0){
   for(let i=0;i<10;i++){
    const y=i*pi/5,v=y+pi/5
    const p=a=>[k*(.05+.038*cos(a)),1.65+.027*sin(a),.154-.012*cos(a)]
    b.rod(...p(y),...p(v),.005,iron)
   }
   b.rod(k*.085,1.658,.142,k*.138,1.652,.036,.006,iron)
  }else b.ball(.129*k,1.584,.018,.021,.024,.019,brass,true)
 }
 if(side>0)b.box(0,1.652,.161,.031,.005,.006,iron)
 ball(b,0,1.623,.144,.031,.069,.043,skin)
 ball(b,0,1.601,.157,.039,.024,.027,skin)
 ball(b,0,1.557,.136,.061,.013,.012,side<0?0x973c39:0xa65a4a)
 b.box(0,1.557,.143,.049,.004,.006,0x613732)
}
export function sleeve(b,d,c){
 form(b,[[-.52,d*.407,d*.407],[-.44,d*.534,d*.527],[.29,d*.535,d*.56],[.436,d*.509,d*.531],[.5,d*.305,d*.32],[.52,.001,.001]],c,10)
 tube(b,0,-.496,0,0,-.43,0,d*.548,iron)
 tube(b,0,-.443,0,0,-.426,0,d*.554,brass)
}
export function palm(b,skin,k){
 ball(b,0,0,0,.114,.127,.124,skin)
 for(let i=0;i<4;i++)tube(b,-k*.045,.044-.024*i,.036,k*.047,.044-.024*i,.048,.012,skin)
 tube(b,k*.041,.052,-.013,k*.026,.052,.063,.016,skin)
}

// A recessed bay for the clerk and a light under the roof. The colour
// and silhouette of each bay stay distinct on the approach from the quay.
export function booths(b,p,side){
 const z=-146.5+side*4.15,trim=side<0?0xd9a960:0xa3bec9,paint=side<0?petrol:0x204a73
 p.box(184.31,.55,z,.33,1.09,2.58,0xd9d4c8,13)
 b.box(184.39,1.556,z,.071,.841,2.44,0x243741)
 b.box(184.306,1.776,z,.07,.387,2.239,0x567788)
 b.box(184.165,1.107,z,.503,.074,2.66,trim)
 b.box(184.091,1.036,z,.396,.067,2.71,iron)
 b.box(184.091,.113,z,.231,.187,2.53,iron)
 for(const s of sides){
  const Z=z+1.222*s
  b.box(184.12,1.5,Z,.218,3.02,.134,paint)
  b.box(184.003,1.47,Z,.031,2.93,.047,trim)
  b.box(184.237,1.551,z+.62*s,.086,.92,.061,iron)
  b.box(184.223,1.493,z+.867*s,.061,.537,.155,0x943225)
  for(let i=1;i<=4;i++){
   b.box(184.21,1.451,z+(.062+i*.094)*s,.151,.596-rand(i,1)*.129,.083,i%2?petrol:brass)
   b.box(184.124,1.591,z+(.062+i*.094)*s,.016,.038,.072,ivory)
  }
  b.box(184.166,.562,z+.544*s,.061,.601,.963,paint)
  for(const y of [.223,.916])b.box(184.123,y,z+.544*s,.017,.038,.989,trim)
 }
 for(const y of [1.982,2.656])b.box(184.348,y,z,.236,.064,2.419,trim)
 b.box(184.125,2.876,z,.889,.208,2.876,paint)
 b.box(184.123,3.003,z,.924,.074,2.91,trim)
 b.box(184.03,2.752,z,.16,.033,1.981,0xffde93,true)
}
export function bankDetail(b,p){
 const X=192,Z=-145
 for(let j=-3;j<=3;j++){
  const z=Z+j*3.11
  for(const y of [1.956,2.251,11.538,11.888])b.post(X-.28,y,z,.588,.119,0xdac599)
  for(let k=-4;k<=4;k++){
   const dx=.501*cos(k*.354),dz=.501*sin(k*.354)
   b.box(X-.28-dx,6.914,z+dz,.058,9.304,.047,0xc9bdad)
  }
  b.box(X-.28,12.772,z,1.673,.148,1.647,0xffedcc)
  b.box(X+3.29,6.018,z,.193,9.512,2.165,j?0x42596a:0x623926)
  for(let k=1;k<7;k++)b.box(X+3.118,1.418+1.286*k,z,.196,.116,2.38,brass)
  b.box(X+3.116,6.036,z,.184,9.683,.136,iron)
 }
 for(const s of sides){
  const z=Z+s*4.7
  for(let i=0;i<5;i++){
   const x=X-6.986+i*.65
   b.post(x,1.198+i*.205,z,.052,1.732,iron)
   b.post(x,.359+i*.205,z,.113,.117,brass)
   b.ball(x,2.082+i*.205,z,.154,.169,.163,brass)
  }
  b.rod(X-7.12,2.026,z,X-4.218,2.949,z,.085,brass)
  b.box(X-2.826,13.892,Z+s*7.903,.387,2.203,5.333,0xc89b67)
  for(let i=0;i<10;i++)b.box(X-3.064,13.909,Z+s*(5.706+i*.483),.161,1.82,.202,ivory)
 }
 for(let j=0;j<6;j++){
  const x=X-7.16+j*.67,y=.221+j*.201
  b.box(x,y,Z,.116,.065,21.661,0xb98f61)
  b.box(x+.224,y-.172,Z,.459,.117,21.659,0x886649)
 }
}
// Bring scale to the waterline. The rubbed dark rail and tide line run
// behind the white stone blocks. Rings repeat only on the mooring wall.
export function waterline(b,p,low){
 for(const z of [-157.113,-220.918]){
  const s=z>-180?-1:1
  for(const y of [-4.87,-5.23,-5.615])b.box(88,y,z,294,.163,.179,0x4c645d)
  if(low)continue
  for(let j=1;j<14;j++){
   const x=j*12
   b.box(x,-2.634,z+.226*s,.61,.5,.101,slate)
   b.box(x,-2.626,z+.31*s,.274,.223,.073,0xA75D38)
   if(j%3===0){
    for(const k of sides)b.box(x+.39*k,-2.61,z+.411*s,.061,5.971,.077,iron)
    for(let r=0;r<15;r++)b.box(x,.13-r*.378,z+.438*s,.791,.048,.066,silver)
   }
   b.box(x,1.055,z+.13*s,.35,.523,.35,iron)
   b.box(x,1.302,z+.13*s,.434,.109,.431,brass)
   b.box(x+6,1.271,z+.13*s,12,.048,.065,iron)
  }
 }
 for(let j=0;j<23;j++){
  const x=j*8
  for(const z of [-154.25,-142.86]){
   b.box(x,.021,z,.921,.021,.281,iron)
   for(let i=0;i<7;i++)b.box(x-.35+i*.115,.04,z,.035,.014,.271,slate)
   b.box(x,.123,z+(z<-150?-.263:.179),.027,.012,.29,slate)
  }
 }
}
export function shopfront(b,x,z,paint){
 for(let k=-2;k<=2;k++){
  const X=x+k*3
  b.box(X,2.58,z-.173,2.43,.507,.032,0x465d71)
  b.box(X,.559,z-.189,2.49,.066,.111,brass)
  b.box(X,1.013,z-.124,2.401,.721,.036,0x7f6355)
  b.box(X,2.236,z-.142,2.323,.036,.038,0xffe2a9,true)
  for(const s of sides){
   b.box(X+1.243*s,1.636,z-.186,.087,3.245,.09,brass)
   b.rod(X+1.145*s,3.755,z-.18,X+1.145*s,3.424,z-1.46,.056,iron)
   b.box(X+.139*s,1.503,z-.236,.036,.481,.047,brass)
  }
  for(let m=-3;m<=3;m++){
   const dx=X+m*.395
   b.rod(dx,3.976,z-.191,dx,3.559,z-1.426,.397,m%2?paint:ivory,.069)
  }
 }
}
// A blue iron arcade runs straight from the park balcony to the quay.
// The upper terrace and public benches stand open at both ends.
export function loggia(b,p,low){
 const centre=-4.3,paint=0x166890,sky=0x43a7db
 p.box(centre,5.013,-133.54,8.32,.026,11.41,0xe3c49b,15)
 for(const s of sides){
  const x=centre+3.74*s
  for(let i=0;i<4;i++){
   const z=-127.65-3.81*i
   b.post(x,7.14,z,.17,4.28,paint)
   b.post(x,5.33,z,.271,.62,iron)
   b.post(x,5.68,z,.217,.088,brass)
   b.post(x,8.799,z,.246,.19,brass)
   b.box(x,9.14,z,.74,.52,.54,paint)
   b.rod(x,7.99,z,x-s*1.38,9.217,z,.148,paint)
   b.rod(x,8.27,z,x-s*1.1,9.214,z,.049,sky)
   const a=x-s*.54
   b.rod(x,7.62,z,a,7.62,z,.073,iron)
   b.post(a,7.327,z,.176,.455,ivory)
   for(const y of [7.068,7.57])b.post(a,y,z,.232,.062,iron)
  }
  for(const h of [5.124,6.076])b.box(x,h,-133.4,.094,.098,11.4,paint)
  for(let i=0;i<36;i++)b.box(x,5.61,-127.81-i*.32,.051,.912,.061,iron)
  b.box(centre+s*2.34,5.034,-133.45,.23,.013,11.04,paint)
  b.box(centre+s*2.16,5.034,-133.45,.054,.013,11.04,brass)
  p.add('bench',x-s*.76,5.043,-133.33,-s*pi/2)
  for(const z of [-129.22,-137.27])p.add('planter',x-s*.77,5.04,z,0,1.2)
  for(let i=0;i<9;i++){
   const a=centre+s*(.2+i*.393)
   b.rod(a,9.29,-127.78,a,8.684,-125.123,.396,i%2?ivory:sky,.109)
   b.box(a,8.568,-125.12,.395,.226,.089,i%2?ivory:sky)
  }
 }
 for(let i=0;i<4;i++){
  const z=-127.65-3.81*i
  b.box(centre,9.212,z,7.73,.285,.192,paint)
  b.box(centre,9.071,z,7.73,.041,.216,brass)
  if(low)continue
  for(let j=0;j<20;j++){
   const x=centre+(j-9.5)*.39
   b.box(x,9.279,z,.16,.162,.226,sky)
  }
 }
 // Public promenade rail at the river end.
 for(let i=0;i<25;i++)b.box(centre+(i-12)*.301,5.475,-139.26,.042,.91,.042,iron)
 b.box(centre,5.932,-139.26,7.54,.083,.086,brass)
}

// Dappled foliage shells. Crossed sprays add the fine tips of branches
// around the existing solid tree crown. All sprays in a zone share a draw.
let leaves
function foliage(){
 if(leaves)return leaves
 const pad=document.createElement('canvas')
 pad.width=pad.height=256
 const g=pad.getContext('2d')
 for(let i=0;i<140;i++){
  const u=i*2.4,r=107*Math.sqrt(rand(i,61))
  const x=128+cos(u)*r,y=128+sin(u)*r
  const level=31+25*rand(i,67)+14*(1-y/128)
  for(let j=0;j<56;j++){
   const v=rand(i+141,j)*2*pi,t=rand(i+217,j)*21
   g.beginPath()
   g.ellipse(x+cos(v)*t,y+sin(v)*t,2.7,4.5,v+.98,0,2*pi)
   g.fillStyle='hsl(74,56%,'+(level-13+26*rand(i,j+80))+'%)'
   g.fill()
  }
 }
 const map=new T.CanvasTexture(pad)
 map.colorSpace=T.SRGBColorSpace
 return leaves=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.48})
}
export function crown(batch,x,y,z,r,seed){
 if(!batch||typeof document==='undefined')return
 const P=batch.p,C=batch.rgb,U=batch.uv
 for(let i=0;i<3;i++){
  const u=.71*seed+pi*i/3,v=cos(u)*r,w=sin(u)*r
  const j=P.length/3,ratio=rand(seed,i)*.32+.88
  for(const [s,k] of [[-1,0],[1,0],[1,1],[-1,1]]){
   P.push(x+v*s,y+(k-.5)*r*2.08*ratio,z+w*s)
   const d=k?.66:.143
   C.push(d*(.32+.39*ratio),d,.88*d)
   U.push((s+1)/2,k)
  }
  batch.i.push(j,j+1,j+2,j+2,j+3,j)
 }
}
export function finishTrees(batch,parent){
 if(batch?.p.length){
  const mesh=batch.finish(parent,foliage())
  mesh.raycast=()=>{}
 }
}
const contact=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 p;void main(){float r=length(p);gl_FragColor=vec4(.035,.048,.071,.72*(1.-smoothstep(.18,1.,r)));}'
})
export function shadow(parent,x,y,z,w,h){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),contact)
 o.position.set(x,y,z)
 o.rotation.x=-pi/2
 o.userData.local=true
 parent.add(o)
 return o
}

// The road catches a strip of warm sky, with darker wheel ruts and
// dappled shade from the evenly spaced plane trees along the shops.
export function street(asphalt,parent){
 const group=asphalt.finish()
 parent.add(group)
 const source=group.children[0].material
 const streetMaterial=new T.MeshBasicMaterial({map:source.map,vertexColors:true})
 // The atlas may resolve after the road was built. Follow it through the
 // fallback, base and full-detail stages without retaining a previous city.
 streetMaterial.onBeforeRender=()=>{
  source.onBeforeRender()
  streetMaterial.map=source.map
 }
 {
  streetMaterial.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 atRoad;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n atRoad=position;')
   shader.fragmentShader='varying vec3 atRoad;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 p=atRoad.xz;
    float edge=abs(p.y+148.6);
    vec2 crown=vec2(mod(p.x-2.,14.)-7.,p.y+143.7);
    float leaf=sin(p.x*13.+p.y*4.)*.23+sin(p.y*11.2)*.25+sin(9.*p.x+8.3*p.y)*.27;
    float mask=1.-smoothstep(2.,4.46,length(crown)+leaf);
    float line=abs(abs(edge-2.8)-.88);
    float glint=pow(max(0.,dot(normalize(atRoad-cameraPosition),normalize(vec3(1.,-.17,-.34)))),8.);
    outgoingLight*=vec3(.95,.94,1.03)*(.94-.39*mask-.21*smoothstep(5.11,5.82,edge));
    outgoingLight=mix(outgoingLight,vec3(.083,.082,.099),.42);
    outgoingLight+=vec3(.18,.128,.061)*glint*(1.-.87*mask)*(.64+.4*smoothstep(.32,.63,line));
    #include <opaque_fragment>`)
  }
 }
 group.children[0].material=streetMaterial
}

// A shallow-draught survey launch sits low enough to pass the stone bridge.
// Bow points down -X. Assemble the chines, rub rail and sheer from the same
// stations so their curves meet at the stem even on the compact renderer.
export function launch(b,low){
 const sections=[[-4.17,.025,1.22],[-3.68,.58,1.08],[-2.92,.99,.96],[-1.84,1.16,.88],[.58,1.2,.81],[2.06,1.12,.803],[3.28,.98,.84]]
 const edge=(side,level,beam)=>sections.map(([x,w,y])=>[x,y*level,w*side*beam])
 function strip(a,d,c){
  const p=[]
  for(let i=1;i<a.length;i++)p.push(...a[i-1],...a[i],...d[i],...a[i-1],...d[i],...d[i-1])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.computeVertexNormals()
  b.add(g,0,0,0,1,1,1,c)
 }
 strip(edge(-1,1,1),edge(1,1,1),ivory)
 for(const s of sides){
  const rim=edge(s,1,1),rail=edge(s,.869,1.02),liner=edge(s,.811,1.015),boot=edge(s,.31,.93)
  strip(rim,rail,black);strip(rail,liner,ivory)
  strip(liner,boot,orange);strip(boot,edge(s,-.33,.65),0x17364b)
  for(let j=0;j<4;j++){
   const [x,y,z]=rim[j],[u,v,w]=rim[j+1]
   b.rod(x,y+.37,z,u,v+.37,w,.041,chrome)
   b.rod(x,y,z,x,y+.37,z,.034,silver)
  }
  b.rod(-2.09,.86,s*.884,-1.45,1.95,s*.82,.085,ivory)
  b.rod(-1.45,1.95,s*.82,.94,1.992,s*.843,.091,ivory)
  b.rod(.94,1.99,s*.84,1.24,.88,s*.89,.104,ivory)
  b.rod(-1.34,1.94,s*.67,-.14,2.52,s*.54,.063,slate)
  b.box(-.29,1.25,s*.86,2.46,.49,.07,petrol)
  b.box(-.29,1.37,s*.902,2.32,.051,.038,ivory)
  b.box(-1.31,2.046,s*.74,.26,.13,.162,s>0?red:0x17ee9c,true)
  // Deck crew silhouetted under a canvas roof.
  const z=s*.426
  b.ball(-.34,1.39,z,.429,.681,.45,amber,true)
  b.ball(-.46,1.708,z,.27,.329,.249,0xbb7855,true)
  b.ball(-.49,1.828,z,.355,.144,.311,ivory,true)
  b.rod(-.39,1.515,z,-.94,1.258,z,.149,slate)
  b.box(-.608,1.76,z,.049,.056,.238,black)
  b.box(2.78,.995,s*.66,.65,.47,.416,slate)
  if(!low)for(let i=0;i<3;i++){
   const x=.02+i*.987
   b.rod(x,1.09,s*1.04,x,.66,s*1.16,.033,ivory)
   b.ball(x,.601,s*1.179,.181,.466,.22,rubber,true)
  }
 }
 b.box(-.46,1.97,0,2.98,.115,1.89,ivory)
 b.box(-.46,2.039,0,2.89,.037,1.79,petrol)
 b.box(-1.78,1.11,0,.61,.44,1.74,ivory)
 b.box(-1.98,1.299,0,.28,.067,1.65,iron)
 b.rod(-2.07,1.287,0,-1.56,1.92,0,.057,iron)
 b.box(-1.984,1.887,0,.109,.118,.89,black)
 for(let i=0;i<7;i++)b.box(-2.04,1.888,(i-3)*.119,.053,.088,.074,ivory,true)
 b.post(-.14,2.372,0,.071,.747,iron)
 b.post(-.14,2.754,0,.115,.145,amber)
 b.box(-.14,2.577,0,.16,.11,1.42,ivory)
 b.post(1.644,1.784,0,.042,1.94,silver)
 b.box(1.957,2.425,0,.624,.449,.031,orange)
 b.box(1.975,2.423,0,.146,.455,.045,ivory)
 b.box(2.931,.593,0,.71,.9,1.97,iron)
 b.box(3.428,.47,0,.464,.911,.793,rubber)
 b.box(3.428,.778,0,.488,.069,.826,silver)
}
// Hinged gull wings with tapered cuffs and individual dark primary tips.
export function gull(body,wing,s){
 if(s<0){
  body.ball(0,0,0,.215,.195,.589,ivory,true)
  body.ball(0,.063,-.251,.15,.153,.189,ivory,true)
  body.rod(0,.042,-.293,0,.033,-.472,.043,amber)
  body.rod(0,-.007,.181,0,.059,.403,.205,0xcdd2d2,.045)
 }
 wing.rod(0,0,0,s*.32,.161,-.025,.055,ivory,.24)
 wing.rod(s*.32,.161,-.025,s*.57,.121,.012,.047,0xe8e8da,.192)
 for(let i=0;i<4;i++)wing.rod(s*.517,.129,.085-.045*i,s*(.65+.054*i),.043-.026*i,.194-.044*i,.024,i<2?slate:iron,.067)
}
