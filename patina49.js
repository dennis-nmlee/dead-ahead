// Three channels of surface wear, shared by every die-cast prop. Fine
// abrasion sits in red, oxidation in green, rare pits/seams in blue.
import * as T from './three.js'
let swatch
export function microFinish(){
 if(swatch)return swatch
 const n=256,bytes=new Uint8Array(n*n*4)
 let seed=14292
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const scatter=Array.from({length:256},rng)
 for(let y=0;y<n;y++){
  const brush=(rng()-.5)*23
  for(let x=0;x<n;x++){
   const k=(y*n+x)*4,g=x/16,h=y/16,X=g|0,Y=h|0
   const sample=(a,b)=>scatter[(a&15)+16*(b&15)]
   const blur=t=>t*t*(3-2*t)
   const row=b=>sample(X,b)+(sample(X+1,b)-sample(X,b))*blur(g-X)
   const spot=row(Y)+(row(Y+1)-row(Y))*blur(h-Y)
   bytes[k]=105+rng()*46+brush
   bytes[k+1]=spot*181+37
   bytes[k+2]=rng()<.016?rng()*232:0
   bytes[k+3]=255
  }
 }
 for(let j=0;j<240;j++){
  let x=256*rng(),y=256*rng(),length=3+36*rng()**3,slope=(rng()-.5)*.63
  for(let k=0;k<length;k++){
   const i=4*(((x+k|0)&255)+256*((y+slope*k|0)&255))
   bytes[i+2]=Math.floor(240*Math.sin(Math.PI*k/length)*(1-k/length))
  }
 }
 swatch=new T.DataTexture(bytes,n,n)
 swatch.wrapS=swatch.wrapT=T.RepeatWrapping
 swatch.generateMipmaps=true;swatch.minFilter=T.LinearMipMapLinearFilter
 swatch.magFilter=T.LinearFilter;swatch.needsUpdate=true
 return swatch
}
export function clearFinish(){swatch?.dispose();swatch=null}
