// WebGL-disabled browsers share the scene, geometry, lens, clock and hit targets.
// A small CPU rasterizer clips triangles at the near plane and depth tests every pixel.
import * as T from './three.js'
const modelView=new T.Matrix4(),inst=new T.Matrix4(),mv=new T.Matrix4(),clip=new T.Matrix4()
const frustum=new T.Frustum(),sphere=new T.Sphere(),texels=new WeakMap()
const min=Math.min,max=Math.max,abs=Math.abs,round=Math.round
const srgb=x=>min(255,Math.sqrt(max(x,0))*255)|0
function texture(map){
 if(!map?.image?.width)return null
 if(texels.get(map)?.version===map.version)return texels.get(map)
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
 const w=canvas.width=map.image.width,h=canvas.height=map.image.height
 ctx.drawImage(map.image,0,0)
 const obj={w,h,version:map.version,tile:map.wrapS===T.RepeatWrapping,p:ctx.getImageData(0,0,w,h).data,x:map.offset.x,y:map.offset.y,u:map.repeat.x,v:map.repeat.y}
 texels.set(map,obj)
 return obj
}
const near=.12
export class Software{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false})
  this.software=true;this.scale=1;this.buf=new Float32Array(0)
 }
 setPixelRatio(s){this.scale=s}
 setSize(w,h){
  const s=min(this.scale,Math.sqrt((this.scale<.9?98000:210000)/(w*h)),1.1)
  this.w=this.canvas.width=round(w*s);this.h=this.canvas.height=round(h*s)
  this.frame=this.ctx.createImageData(this.w,this.h);this.z=new Float32Array(this.w*this.h)
  this.out=new Uint32Array(this.frame.data.buffer)
 }
 render(scene,c){
  c.updateMatrixWorld();scene.updateMatrixWorld()
  this.lens=this.h*.5*c.projectionMatrix.elements[5];this.fog=scene.fog?.density??0
  const col=scene.background.clone().convertLinearToSRGB()
  this.r=round(col.r*255);this.g=round(col.g*255);this.b=round(col.b*255)
  this.out.fill(0xff000000|(this.b<<16)|(this.g<<8)|this.r);this.z.fill(0)
  this.camera=c;frustum.setFromProjectionMatrix(clip.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  const draw=o=>{
   if(!o.visible||o.scale.y<0)return
   if(o.isMesh){
    const g=o.geometry,mat=o.material
    if(!g.attributes.position||mat.isShaderMaterial&&mat.transparent&&o.renderOrder!==-4)return
    if(!g.boundingSphere)g.computeBoundingSphere()
    mv.multiplyMatrices(c.matrixWorldInverse,o.matrixWorld)
    if(o.isInstancedMesh){
     for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,inst);modelView.multiplyMatrices(o.matrixWorld,inst)
      sphere.copy(g.boundingSphere).applyMatrix4(modelView)
      if(!frustum.intersectsSphere(sphere))continue
      modelView.multiplyMatrices(mv,inst)
      if(-modelView.elements[14]*this.fog>1.7)continue
      this.mesh(g,mat,modelView.elements,o)
     }
    }else if(frustum.intersectsObject(o))this.mesh(g,mat,mv.elements,o)
   }
   for(const child of o.children)draw(child)
  }
  draw(scene);this.ctx.putImageData(this.frame,0,0)
 }
 mesh(g,mat,M,o){
  const p=g.attributes.position.array,N=g.attributes.normal?.array,C=g.attributes.color?.array,U=g.attributes.uv?.array,idx=g.index?.array
  const count=p.length/3
  const tex=texture(mat.map),surface=mat.uniforms?.water?.value||mat.uniforms?.tint?.value||mat.color
  const road=o.renderOrder===-4,water=!!mat.uniforms?.water,unlit=mat.isMeshBasicMaterial||water||road
  if(this.buf.length<count*5)this.buf=new Float32Array(count*6)
  const b=this.buf
  for(let i=0,k=0,v=0;i<p.length;i+=3,k+=5,v+=2){
   const x=p[i],y=p[i+1],z=p[i+2]
   b[k]=M[0]*x+M[4]*y+M[8]*z+M[12]
   b[k+1]=M[1]*x+M[5]*y+M[9]*z+M[13]
   b[k+2]=-(M[2]*x+M[6]*y+M[10]*z+M[14])
   b[k+3]=U?U[v]:0;b[k+4]=U?U[v+1]:0
  }
  const W=this.w,H=this.h,F=this.lens,lim=2.1/this.fog
  const n=idx?idx.length:count
  const sx=.5*W/F,sy=.5*H/F
  for(let i=0;i<n;i+=3){
   const ia=idx?idx[i]:i,a=ia*5,d=(idx?idx[i+1]:i+1)*5,e=(idx?idx[i+2]:i+2)*5
   const z1=b[a+2],z2=b[d+2],z3=b[e+2]
   if(z1<near&&z2<near&&z3<near||z1>lim&&z2>lim&&z3>lim)continue
   if(b[a]>z1*sx&&b[d]>z2*sx&&b[e]>z3*sx||b[a]<-z1*sx&&b[d]<-z2*sx&&b[e]<-z3*sx||
      b[a+1]>z1*sy&&b[d+1]>z2*sy&&b[e+1]>z3*sy||b[a+1]<-z1*sy&&b[d+1]<-z2*sy&&b[e+1]<-z3*sy)continue
   const k=ia*3,shade=unlit||!N?1:.76+max(0,N[k+1]*.29+N[k+2]*.12-N[k]*.21)
   let r=shade*srgb(C?C[k]:surface?.r??.18),g0=shade*srgb(C?C[k+1]:surface?.g??.26),bl=shade*srgb(C?C[k+2]:surface?.b??.25)
   if(road){r=43;g0=58;bl=66}
   const A=(j)=>[b[j],b[j+1],b[j+2],b[j+3],b[j+4]]
   if(z1<near||z2<near||z3<near){
    let prev=A(e),poly=[]
    for(const ix of [a,d,e]){
     const pt=A(ix)
     if((prev[2]<near)!==(pt[2]<near)){
      const u=(near-prev[2])/(pt[2]-prev[2])
      const w=prev.map((x,j)=>x+(pt[j]-x)*u);w[2]=near;poly.push(w)
     }
     if(pt[2]>=near)poly.push(pt)
     prev=pt
    }
    for(let j=2;j<poly.length;j++)this.triangle(...poly[0],...poly[j-1],...poly[j],r,g0,bl,tex,road,water)
   }else this.triangle(b[a],b[a+1],z1,b[a+3],b[a+4],b[d],b[d+1],z2,b[d+3],b[d+4],b[e],b[e+1],z3,b[e+3],b[e+4],r,g0,bl,tex,road,water)
  }
 }
 triangle(ax,ay,az,au,av,bx,by,bz,bu,bv,cx,cy,cz,cu,cv,r,g,b,tex,road,water){
  const W=this.w,H=this.h,F=this.lens,ia=1/az,ib=1/bz,ic=1/cz
  ax=ax*F*ia+W*.5;bx=bx*F*ib+W*.5;cx=cx*F*ic+W*.5
  ay=H*.5-ay*F*ia;by=H*.5-by*F*ib;cy=H*.5-cy*F*ic
  const x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(W-1,Math.floor(max(ax,bx,cx)))
  const y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(H-1,Math.floor(max(ay,by,cy)))
  if(x1<x0||y1<y0)return
  const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
  if(abs(det)<.1)return
  const da=(by-cy)/det,db=(cy-ay)/det,va=(cx-bx)/det,vb=(ax-cx)/det
  const zp=this.z,out=this.out,fog=this.fog
  const camera=this.camera,eye=camera.position,right=camera.matrixWorld.elements
  for(let y=y0;y<=y1;y++){
   let u=da*(x0-cx)+va*(y-cy),v=db*(x0-cx)+vb*(y-cy)
   for(let x=x0,index=y*W+x0;x<=x1;x++,index++,u+=da,v+=db){
    if(u<-.00001||v<-.00001||u+v>1.00001)continue
    const l=ia*u,k=ib*v,h=ic*(1-u-v),iz=l+k+h
    if(iz<=zp[index])continue
    zp[index]=iz
    const z=1/iz,dist=z*fog,fade=min(1,dist*dist/(.86+dist*dist*.85))
    let R=r,G=g,B=b
    if(tex){
     const xx=(tex.x+tex.u*(l*au+k*bu+h*cu)*z)*tex.w
     const yy=(1-tex.y-tex.v*(l*av+k*bv+h*cv)*z)*tex.h
     // All repeating surfaces are power-of-two. Wrap signed UVs like WebGL.
     const u0=tex.tile?(Math.floor(xx)&(tex.w-1)):max(0,min(tex.w-1,xx|0))
     const v0=tex.tile?(Math.floor(yy)&(tex.h-1)):max(0,min(tex.h-1,yy|0))
     const i=(u0+v0*tex.w)*4
     R*=tex.p[i]/255;G*=tex.p[i+1]/255;B*=tex.p[i+2]/255
    }else if(road||water){
     const worldx=eye.x+z*((x-W*.5)*right[0]/F+(H*.5-y)*right[4]/F-right[8])
     const worldz=eye.z+z*((x-W*.5)*right[2]/F+(H*.5-y)*right[6]/F-right[10])
     const q=((Math.imul((worldx*61)|0,91817)^Math.imul((worldz*82)|0,148567))&31)-15
     if(road){
      const centre=abs(worldx-(l*au+k*bu+h*cu)*z),diff=min(centre,abs(centre-(l*av+k*bv+h*cv)*z))
      if(abs(diff-(this.walk?2.52:5.66))<.054||diff<.05&&abs(worldz)%7<3){R=214;G=176;B=116}
      const wet=max(0,Math.sin(worldx*2.8+worldz*.15)*.7+.29)*(24+q)
      R+=q+wet*.84;G+=q+wet;B+=q+wet*.9
     }else{
      const shimmer=(1+Math.cos(worldz*1.46+worldx*.17))*(q+13)
      R+=shimmer;G+=shimmer;B+=shimmer
     }
    }
    R+=(this.r-R)*fade;G+=(this.g-G)*fade;B+=(this.b-B)*fade
    out[index]=0xff000000|(min(255,max(0,B))<<16)|(min(255,max(0,G))<<8)|(min(255,max(0,R))|0)
   }
  }
 }
}
