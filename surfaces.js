import {radiance,power,streaming} from './stream45.js?v=48'
import {compact} from './quality45.js?v=48'
import {microFinish} from './patina49.js?v=49'
import {ShaderChunk} from './three.js'
// Distances in metres covered by one repeat. A facade spans five to six
// floors. Service finishes keep the same scale across unequal wall sections.
export const footprint=[
 [20,19],[17,18],[22,19],[16,16],[4.8,4.8],[3,3],[2.4,3.2],[2.8,3.9],
 [3.2,4.8],[4.8,3.2],[2,2],[2.4,2.4],[1.28,1.28],
 [1.4,1.4],[.85,.85],[1.6,1.6],[.48,.48],
 [2,2],[3,3],[6,6],[2,2],
 [.46,.46],[1.2,1.2],[2.8,2.8],[3.6,3.6],[.56,.56],[1.2,1.2],[2.4,2.4],[18,20]
]
const books=new Map()
export const forgetSheets=()=>books.clear()
function sheet(name){
 if(!books.has(name)){
  const img=new Image()
  books.set(name,new Promise(done=>{img.onload=()=>done(img);img.onerror=()=>{books.delete(name);done(null)}}))
  img.src=new URL(name,import.meta.url).href
 }
 return books.get(name)
}
// These physically separate tiles have their own mip chains. The old
// atlas offsets let distant windows bleed into masonry and timber.
export function texture(T,i,stub=false){
 if(typeof document==='undefined')return null
 const pad=document.createElement('canvas')
 const N=pad.width=pad.height=i>=13||i<8?stub?4:compact()?256:512:256
 const ctx=pad.getContext('2d')
 const map=new T.CanvasTexture(pad)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=4
 map.colorSpace=T.SRGBColorSpace
 if(i>=8&&i<13){
  finish(i,ctx,N)
  return map
 }
 const j=i>=13?(i-13)%4:i
 ctx.fillStyle=i>=13?['#775036','#bcbfc3','#b8afa5','#293945','#a89e93','#57575a','#756c5f','#c4c0bb','#494f55','#96a2a4','#818965','#c4bab0','#b2b9be','#644132','#3b434a','#3c5771'][i-13]:['#355265','#6c737a','#504741','#8d735c','#565752','#aaa9a6','#875634','#828381'][i]
 ctx.fillRect(0,0,N,N)
 if(stub)return map
 sheet(i>=25?'joinery45.webp':i>=21?'forged45.webp':i>=17?'quarry44.webp':i>=13?'workshop44.webp':i<4?'build.webp':'materials.webp').then(img=>{
  if(!img)return
  const w=img.width/2,h=img.height/2,tx=j%2,ty=(j>>1)&1
  ctx.drawImage(img,tx*w+4,ty*h+4,w-8,h-8,0,0,N,N)
  // Align opposite borders of natural materials using a feathered mirror.
  if(i>=13||i===4||i===6||i===7){
   const patch=ctx.getImageData(0,0,N,N),p=patch.data
   for(let d=0;d<13;d++)for(let j=0;j<N;j++){
    const k=.5*(1-d/13)**2
    for(let axis=0;axis<2;axis++){
     const a=4*(axis?j*N+d:d*N+j),b=4*(axis?j*N+N-d-1:(N-d-1)*N+j)
     for(let c=0;c<3;c++){
      const diff=(p[b+c]-p[a+c])*k
      p[a+c]+=diff;p[b+c]-=diff
     }
    }
   }
   ctx.putImageData(patch,0,0)
  }
  map.needsUpdate=true
 })
 return map
}
// A deterministic brushed grain, interlocked seams, flutes and fasteners.
// Generated once on first use, shared by each six-second scenery section.
function finish(i,c,n){
 let seed=i*95
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const frame=c.createImageData(n,n),p=frame.data
 for(let y=0;y<n;y++){
  const brushed=(rand()-.5)*14
  for(let x=0;x<n;x++){
   const a=4*(y*n+x),f=x%16,streak=Math.sin(x*.142)*3+Math.sin(y*.31)*1.5
   let l=215+streak+(rand()-.5)*13
   if(i===8)l+=[10,26,26,-14,-32,-49,-49,-43,-11,21,31,18,6,4,3,2][f]
   if(i===9)l+=10*Math.cos(x*.0491+y*.02454)+(rand()-.5)*16
   if(i===10)l+=f<5?24:f===5?-34:y%8<2?-5:y%8===2?-43:-121
   if(i===11)l+=brushed+6*Math.sin(x*.07363+y*.02454)
   if(i===12){
    // Alternating herringbone yarn with subdued diamond inlay.
    const phase=((x>>4)%2?-f:f)+y
    const weave=[17,7,-10,-13][phase&3]
    const border=Math.abs(x%64-32)+Math.abs(y%64-32)
    l=233+weave+(rand()-.5)*35-(border>28&&border<34?34:border<5?27:0)
   }
   p[a]=l-3;p[a+1]=l;p[a+2]=l+2;p[a+3]=255
  }
 }
 c.putImageData(frame,0,0)
 if(i===12)return
 if(i===9){
  for(let j=0;j<220;j++){
   c.fillStyle=rand()>.25?'#4b433423':'#ffffff45'
   c.fillRect(rand()*n,rand()*n,rand()*2,rand()*1.6)
  }
 }
 const sw=i===9||i===11?128:n,sh=i===8||i===11?n:128
 for(let x=0;x<n;x+=sw)for(let y=0;y<n;y+=sh){
  c.fillStyle='#14191d93';c.fillRect(x,y,sw,2);c.fillRect(x,y,2,sh)
  c.fillStyle='#ffffff9a';c.fillRect(x+2,y+2,sw-2,1);c.fillRect(x+2,y+2,1,sh-2)
  if(i===11){
   c.fillStyle='#313538bb';c.fillRect(x+74,y+14,40,14)
   for(let j=0;j<9;j++){
    c.fillStyle='#faf6ebc4';c.fillRect(x+78+j*4,y+18,1,6)
   }
   for(let j=0;j<4;j++){
    c.fillStyle='#4d5861';c.fillRect(x+20,y+209+6*j,88,4)
    c.fillStyle='#ecece9';c.fillRect(x+20,y+213+6*j,88,1)
   }
  }
  for(const dx of [9,sw-8])for(const dy of [9,sh-8]){
   c.beginPath();c.arc(x+dx,y+dy,2.15,0,Math.PI*2);c.fillStyle='#222932ab';c.fill()
   c.fillStyle=i===9?'#899094':'#fbf9ed';c.fillRect(x+dx-1,y+dy-1,2,1)
  }
 }
}
// Per-material finishes in a single draw. Distances to actual face borders
// create subpixel edge glints and camera-dependent reflections on metal.
// Keep the stroke thin and fade it on distant faces to avoid scintillation.
export function finishShader(shader,tile){
 shader.uniforms.roomMap45=radiance;shader.uniforms.roomPower45=power
 const cheap=compact()
 const cast=tile===-1
 if(cast)shader.uniforms.wear49={value:microFinish()}
 const normalizeFinish=streaming()?' vFinish.z*=1.428571;':''
 shader.vertexShader=(cast?'varying vec2 stock49;\n':'')+'attribute vec4 finish; varying vec4 vFinish;\n'+shader.vertexShader.replace(
  '#include <begin_vertex>','#include <begin_vertex>\n vFinish=finish;'+normalizeFinish+(cast?' stock49=uv;':''))
 const relief=ShaderChunk.normal_fragment_maps.replace(
  'mapN.xy *= normalScale;',`smooth45=mapN.z*.5+.5;
   mapN.z=sqrt(max(.08,1.-dot(mapN.xy,mapN.xy)));
   mapN.xy *= normalScale;`)
 shader.fragmentShader=(cast?'uniform sampler2D wear49; varying vec2 stock49;\n':'')+'uniform sampler2D roomMap45; uniform float roomPower45; varying vec4 vFinish;\n'+shader.fragmentShader
  .replace('#include <normal_fragment_maps>','float smooth45=.54;\n'+relief)
  .replace('#include <opaque_fragment>',`
   vec2 grad=max(fwidth(vFinish.xy),vec2(.000001));
   vec2 dist=(1.-abs(vFinish.xy))/grad;
   float rim=1.-smoothstep(.05,1.35,min(dist.x,dist.y));
   rim*=1.-smoothstep(.06,.43,max(grad.x,grad.y));
   vec3 direction=normalize(vViewPosition);
   float fresnel=1.-clamp(dot(normal,direction),0.,1.);
   vec3 refl=reflect(-direction,normal);
   float sky=smoothstep(-.16,.6,refl.y);
   float rail=max(.0,1.-abs(refl.y-.36)*4.);
   vec3 sheen=mix(vec3(.012,.021,.036),vec3(.11,.16,.205),sky)+rail*vec3(.09,.10,.102);
   float finish45=vFinish.z*(.62+.70*smooth45);
   vec3 D=inverseTransformDirection(refl,viewMatrix);
   vec2 env45=vec2(atan(D.z,D.x)*.159154943+.5,asin(clamp(D.y,-1.,1.))*.318309886+.5);
   float blur45=${cheap?'1.6':'clamp(6.4-2.8*finish45-3.7*smooth45,.15,6.0)'};
   vec3 reflected45=textureLod(roomMap45,env45,blur45).rgb;
   reflected45*=reflected45;
   reflected45=min(vec3(2.4),reflected45/max(1.-reflected45,vec3(.09)));
   sheen=mix(sheen,.22*sheen+.94*reflected45,roomPower45);
   // Dark gaskets, bare metal and glass take light differently. Keep
   // oxidised speckle out of backlit labels. No screen-space noise.
   ${cast?`
   vec3 mark49=texture2D(wear49,stock49).rgb;
   float patina=(mark49.r-.5)*.49+(mark49.g-.5)*.175;
   float cut49=mark49.b*(1.-vFinish.w);
   float metal49=smoothstep(.36,.92,vFinish.z);
   outgoingLight*=1.+patina-.32*cut49;
   outgoingLight+=cut49*mix(vec3(.028,.023,.016),vec3(.18,.21,.23),metal49);
   finish45*=.92+patina*2.6-.48*cut49;
   float reflectedHorizon=1.-smoothstep(.02,.48,abs(D.y-.085+.045*patina));
   sheen+=metal49*(vec3(.088,.126,.144)*reflectedHorizon+smoothstep(.81,.94,reflectedHorizon)*vec3(.19,.158,.107));
   `:''}
   outgoingLight+=finish45*sheen*(.15+.8*fresnel*fresnel);
   outgoingLight+=vFinish.w*diffuseColor.rgb*.94;
   vec3 worldN=inverseTransformDirection(normal,viewMatrix);
   float graze=clamp(.63*worldN.y-.19*worldN.x+.59,.16,1.);
   outgoingLight*=.90+.10*graze;
   outgoingLight+=rim*vec3(.044,.049,.056)*(.38+vFinish.z)*graze;
   // Wide shoulder on intense direct highlights. Preserve warm lamps.
   outgoingLight=outgoingLight*(1.04+.05*smooth45)/(1.+.14*outgoingLight);
   #include <opaque_fragment>`)
}
