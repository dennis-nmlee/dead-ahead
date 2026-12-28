// A continuous stamped-lid profile in metres, shared by the five U48
// appearances. Lift handles, seal catches and screw recesses share a draw.
import * as T from './three.js'
const round=new T.CylinderGeometry(1,1,1,8)
export function corners(b,x,y,z,scale){
 const box=(a,h,d,w,t,l,c)=>b.box(x+scale*a,y+scale*h,z+scale*d,w*scale,t*scale,l*scale,c)
 const bolt=(a,h,d,r,c)=>b.form(round,x+scale*a,y+scale*h,z+scale*d,r*scale,.006*scale,r*scale,c,Math.PI/2)
 for(const s of [-1,1]){
  for(const h of [.032,.289]){
   box(s*.234,h,.132,.046,.032,.012,0x273132)
   box(s*.249,h,0,.015,.034,.264,0x222529)
   bolt(s*.236,h,.138,.006,0x939fa2)
  }
  for(const a of [-.062,.062])box(s*.221,.309,a,.048,.004,.008,0x746036)
  box(s*.066,.313,0,.028,.012,.052,0x1b1d20)
  box(s*.081,.298,.135,.044,.016,.009,0x354148)
  bolt(s*.081,.298,.14,.004,0x9eafb4)
  box(.197*s,.243,.157,.037,.01,.006,0xb9a78c)
  box(.197*s,.246,.158,.018,.005,.008,0x354049)
  for(const d of [-1,1])bolt(s*.197+d*.018,.264,.154,.003,0x202729)
 }
 for(let n=0;n<9;n++)box((n-4)*.012,.322,0,.007,.026,.032,0x31363a)
 box(0,.068,.124,.374,.006,.007,0xa66518)
 box(0,.073,.124,.374,.002,.007,0xffcb66)
}
// Most of the loading bay is lit by the ceiling strip. Reach rearwards
// through the boxes with a diminishing pool and darken beneath each crate.
export function parcelBay(b){
 for(const d of [-1,1]){
  for(let j=0;j<8;j++){
   const z=-.28-j*.33
   b.box(.787*d,1.68,z,.07,.126,.01,0x182025)
   b.box(.785*d,1.681,z,.07,.071,.021,0x44525b)
   b.box(.761*d,1.68,z,.041,.031,.024,0x9cabac)
   b.box(.767*d,1.35,z,.076,.67,.033,0x727577)
  }
  b.box(.55*d,2.172,-1.65,.028,.019,2.7,0xfadb9c,-2)
  b.box(.28*d,.642,-1.667,.035,.016,2.72,0x202a2d)
  b.box(.36*d,1.034,-1.372,.624,.009,.593,0x4c3624)
 }
 for(let i=0;i<5;i++){
  const d=i%2?1:-1,y=.847+Math.floor(i/2)*.366
  const x=d*.336-.129
  b.box(d*.336,y-.17,-1.086,.624,.022,.006,0x654b35)
  b.box(d*.336+.19,y+.012,-1.086,.112,.072,.007,0x564638)
  b.box(d*.336+.19,y+.012,-1.08,.093,.055,.007,0x96704a)
  for(let k=0;k<12;k++)b.box(x-.063+k*.011,y+.075,-1.081,.003+k%3*.002,.038,.009,0x31312b)
  b.box(x,y+.047,-1.081,.117,.004,.009,0x655e53)
 }
}
