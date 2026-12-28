// Curved hard cases use the same y=0 counter plane and tap volumes as
// the original props. The ridges and countersunk screws bake to one batch.
import * as T from './three.js'
import {Block} from './graphics.js?v=49'
const bolt=new T.CylinderGeometry(1,1,1,10)
function body(b,x,y,z,w,h,d,r,col){
 const shape=new T.Shape(),a=w/2,c=d/2
 shape.moveTo(-a+r,-c)
 shape.lineTo(a-r,-c);shape.quadraticCurveTo(a,-c,a,-c+r)
 shape.lineTo(a,c-r);shape.quadraticCurveTo(a,c,a-r,c)
 shape.lineTo(-a+r,c);shape.quadraticCurveTo(-a,c,-a,c-r)
 shape.lineTo(-a,-c+r);shape.quadraticCurveTo(-a,-c,-a+r,-c)
 const g=new T.ExtrudeGeometry(shape,{depth:h,bevelSize:.00086,bevelThickness:.00068,bevelSegments:2,curveSegments:4})
 b.form(g,x,y,z,1,1,1,col,-Math.PI/2)
 g.dispose()
}
export function device(root,phone,h){
 const b=new Block()
 body(b,0,.0002,0,.121,h-.004,.227,.013,phone?0x48545d:0x111a22)
 body(b,0,h-.004,0,.12,.003,.226,.013,0xb4bbc2)
 body(b,0,h-.001,0,.118,.004,.224,.012,0x10141d)
 body(b,0,h+.003,0,.113,.002,.219,.011,0x182632)
 const y=h+.006
 for(const s of [-1,1]){
  if(phone){
   b.box(s*.0607,h*.46,-.033,.003,.005,.041,0x9cadb4)
   for(let j=0;j<6;j++)b.box(s*(.019+j*.004),h*.45,.114,.002,.002,.001,0x0b1120)
  }else{
   for(let j=0;j<8;j++)b.box(s*.06,.022,.033+j*.008,.009,.033,.0039,0x243143)
   for(const z of [-.096,.096]){
    b.form(bolt,s*.048,y,z,.0047,.002,.0047,0x090f14)
    b.form(bolt,s*.048,y+.001,z,.0031,.002,.0031,0x7b858a)
    b.box(s*.048,y+.0024,z,.0041,.0006,.001,0x171e23)
   }
   for(let i=0;i<16;i++){
    const angle=i*Math.PI/8
    b.box(s*.039+.0104*Math.sin(angle),.032+.0104*Math.cos(angle),-.124,.003,.003,.016,0x455362)
   }
  }
 }
 if(phone){
  body(b,0,y,-.103,.037,.001,.004,.0016,0x060a11)
  b.form(bolt,.026,y,-.102,.003,.0018,.003,0x436185)
  b.box(0,.009,.114,.016,.004,.002,0x06090f)
  b.box(0,y,.102,.042,.0008,.002,0x798693)
 }else{
  body(b,0,y,-.019,.108,.002,.087,.005,0x04090a)
  b.form(bolt,0,h+.009,.043,.026,.005,.026,0x060a10)
  for(let j=0;j<4;j++)b.box(-.037+.024*j,h+.0126,.083,.012,.001,.002,0xb3bcc4)
 }
 root.add(b.finish())
}
export function validate(f,print,mov,language){
 const seal=print(f,.014,.0091,-.019,.13,.033,(g,w,h)=>{
  g.fillStyle='#13705d';g.fillRect(0,0,w,h)
  g.fillStyle='#edffed';g.fillRect(3,4,w-6,h-8)
  g.fillStyle='#13705d';g.font='bold 62px monospace';g.textAlign='center'
  g.fillText(['✓ BOOKED','✓ 已出票','✓ 已出票'][language],w/2,72,w-28)
 })
 const head=new Block()
 head.box(0,.012,0,.178,.017,.014,0x365760)
 head.box(0,.003,0,.176,.001,.009,0x70ffe2,-2)
 const scan=head.finish()
 f.add(scan)
 mov.push((t,k,u,ok)=>{
  const v=Math.min(1,Math.max(0,(u-.02)/.94))
  scan.visible=!!(k&&ok&&v>0&&v<1)
  scan.position.z=.108*(1-2*v)
  seal.visible=ok&&u>.58
 })
}
