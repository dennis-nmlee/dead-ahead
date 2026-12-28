import {corners,parcelBay} from './cargo49.js?v=49'
// Single master for the ink on the soaked original, the carbon and the
// cropped scan. Keep the stain in page space, never on the phone bezel.
import {Block} from './graphics.js?v=49'
export const inkPath='M105 636C421 380 169 722 190 642C274 542 172 700 324 605C329 667 376 524 373 611C378 683 495 538 509 627C592 617 683 624 293 649'
export function painterInk(g,x,y,width,height){
 g.save()
 g.translate(x,y);g.scale(width/605,height/155);g.translate(-72,-518)
 g.strokeStyle=g.fillStyle='#202b4c';g.lineWidth=10;g.lineJoin='round'
 // Canvas shims without Path2D are used by the geometry-only tests.
 if(typeof Path2D!=='undefined')g.stroke(new Path2D(inkPath))
 g.beginPath();g.ellipse(640,626,33,20,-.43,0,2*Math.PI);g.fill()
 for(let j=0;j<7;j++)g.fillRect(634+53*Math.sin(j*4),627+34*Math.cos(j*2),4+j,5)
 g.restore()
}
// The transfer platform, mail launch, reception and launch cabin all use
// the loading-bay case, half a metre wide in model space.
export function postalCase(){
 const b=new Block(),dark=0x18272d,metal=0x9ba4a5
 const box=(x,y,z,w,h,d,c,k=-1)=>b.box(x,y,z,w,h,d,c,k)
 box(0,.143,0,.493,.243,.247,0xe9a127,12)
 box(0,.017,0,.51,.034,.268,dark)
 box(0,.255,0,.51,.018,.263,dark)
 box(0,.286,0,.511,.045,.266,0xf2ab29,12)
 box(0,.321,0,.134,.025,.031,dark)
 for(const s of [-1,1]){
  for(let n=0;n<4;n++)box(s*(.108+n*.023),.129,0,.009,.179,.258,0xf3b03e)
  box(.197*s,.165,0,.028,.284,.275,dark)
  box(.197*s,.249,.144,.048,.052,.013,metal)
  box(.197*s,.25,.152,.03,.031,.005,dark)
  box(.194*s,.166,0,.028,.301,.146,dark)
 }
 if(typeof document!=='undefined'){
  const face=document.createElement('canvas')
  face.width=768;face.height=320
  const g=face.getContext('2d')
  const tag=(x,y,w,h,c,text,sz)=>{
   g.fillStyle=c;g.fillRect(x,y,w,h)
   g.fillStyle='#132426';g.font='900 '+sz+'px Arial,sans-serif'
   g.textAlign='center';g.fillText(text,x+w/2,y+h*.77,w*.93)
  }
  tag(222,137,319,128,'#e9a42c','U48',108)
  tag(24,13,150,226,'#9cdfcd','19',118)
  tag(541,65,214,80,'#eadfc6','BELLAC',46)
  for(let i=0;i<28;i++)g.fillRect(36+i*4.5,198,1+i%3,30)
  b.caseFace46=face
 }
 corners(b,0,0,0,1)
 const out=b.finish()
 if(b.caseFace46)attach(out,b.caseFace46)
 return out
}
import * as T from './three.js'
function attach(out,face){
 const tex=new T.CanvasTexture(face);tex.colorSpace=T.SRGBColorSpace
 const mesh=new T.Mesh(new T.PlaneGeometry(.39,.163),new T.MeshBasicMaterial({map:tex,alphaTest:.42}))
 mesh.position.set(0,.151,.14);mesh.userData.local=true
 mesh.geometry.addEventListener('dispose',()=>{tex.dispose();mesh.material.dispose()})
 out.add(mesh)
}
