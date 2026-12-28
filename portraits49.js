// One shared diffuse atlas. Landmarks in 1200-unit atlas space:
// centre, pupil height, pupil half-spacing, nostril, lip seam, chin.
// The head has its own continuous surface from nape to brow to jaw.
// The temples fade to the painted colour before the UVs turn the corner.
const faces=[
 [205,139,68,216,274,375], [604,138,64,225,280,376], [1005,132,63,214,274,368],
 [205,532,62,611,668,786], [606,535,66,614,674,776], [1007,545,62,632,684,770],
 [207,930,71,1010,1080,1182], [605,940,66,1018,1079,1187], [1005,944,64,1036,1094,1187]
]
const clamp=x=>Math.min(1,Math.max(0,x))
export function complexion(tile,coords,start,end,shadow){
 const [cx,eye,spacing,nose,mouth,chin]=faces[tile]
 const weights=[]
 for(let i=start;i<end;i+=4){
  const x=coords[i],y=coords[i+1],z=coords[i+2],ax=Math.abs(x)
  // Use extra resolution at the eye and mouth. Narrow projection
  // towards the silhouette keeps the background outside the model.
  const u=cx+x*(spacing/33)*(1-.16*clamp((ax-42)/38))
  const v=y>141?eye-(y-141)*1.94:y>99?eye+(141-y)*(nose-eye)/42:
    y>75?nose+(99-y)*(mouth-nose)/24:mouth+(75-y)*(chin-mouth)/53
  const coverage=clamp((z-18)/46)*clamp((y-20)/16)*clamp((210-y)/33)*clamp((145-Math.abs(u-cx))/27)
  coords[i]=Math.round(24*u);coords[i+1]=Math.round(24*v)
  coords[i+2]=Math.round(2048*coverage*(shadow?1-.21*clamp((y-144)/24):1));coords[i+3]=-3
  if(z<45||y>183)continue
  const lip=clamp((44-ax)/19)*clamp((78-y)/5)
  const jaw=clamp((74-y)/31)*clamp((z-33)/59)
  const lid=clamp((20-Math.abs(y-141))/11)*clamp((30-Math.abs(ax-33))/14)
  const brow=clamp((24-Math.abs(y-159))/13)*clamp((37-Math.abs(ax-34))/14)
  const pupil=clamp((16-Math.abs(y-141))/9)*clamp((23-Math.abs(ax-33))/15)
  if(lip||jaw||lid||brow||pupil)
   weights.push(i*3/4,Math.max(lip,jaw)*.0076,(y-140)*lid*.00091,brow*.005,pupil)
 }
 return new Float32Array(weights)
}

// Move the actual skin over the socket and carry the lower lip and
// chin together. Sparse deltas keep the rest of the mesh untouched.
export function expression(P,weights,a,open,blink,emphasis,look,down){
 for(let i=0;i<weights.length;i+=5){
  const offset=weights[i],x=look*weights[i+4]
  const y=-open*weights[i+1]-(1-blink)*weights[i+2]+weights[i+3]*emphasis-down*weights[i+4]*blink
  const z=-.24*open*weights[i+1]
  P[offset]+=a[0]*x+a[4]*y+a[8]*z
  P[offset+1]+=a[1]*x+a[5]*y+a[9]*z
  P[offset+2]+=a[2]*x+a[6]*y+a[10]*z
 }
}

// The porter uses separate rigid sections. Remap his mesh offsets once,
// then apply the same expression in local head space each frame.
const identity=[1,0,0,0,0,1,0,0,0,0,1]
export function localExpression(geometry,weights,first){
 const attr=geometry.attributes.position,base=attr.array.slice()
 const local=weights.slice()
 for(let i=0;i<local.length;i+=5)local[i]-=first
 return (open,blink,emphasis,gaze,down)=>{
  attr.array.set(base)
  expression(attr.array,local,identity,open,blink,emphasis,gaze,down)
  attr.needsUpdate=true
 }
}
