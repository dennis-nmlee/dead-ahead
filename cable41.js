// The two cabins run on separate cables. A synced recording takes the
// direct route under the westbound cabin. The search pass goes above it.
import {Block} from './graphics.js?v=49'
import {clamp} from './routes.js?v=36'
const orange=0xf8ae26,black=0x172f37,edge=0xad5716,ivory=0xffefc7,glass=0x305264
export const linkPhase=(t,start)=>clamp((t-start)/(30-start))
export const clockTime=s=>s.at[20]??17
export const revealAt=s=>clockTime(s)+(s.m===9?.2:.30)*(30-clockTime(s))
function gondola(hue){
 const b=new Block(),box=b.box.bind(b)
 box(0,.26,0,4.4,.56,2.74,hue)
 box(0,.08,0,4.36,.07,2.76,edge)
 box(0,-.076,0,4.14,.159,2.51,black)
 for(let j=-4;j<=4;j++)box(j*.444,-.153,0,.067,.051,2.24,0x46636a)
 box(0,2.28,0,4.55,.245,2.81,hue)
 box(0,2.455,0,4.14,.14,2.49,ivory)
 box(0,2.633,0,2.65,.21,1.18,black)
 for(const d of [-1,1]){
  for(const x of [-2.16,-1.036,0,1.036,2.16]){
   box(x,1.39,d*1.31,.087,1.86,.114,black)
   box(x,1.39,d*1.374,.041,1.8,.03,hue)
  }
  box(d*2.14,1.325,0,.09,1.66,2.65,glass)
  box(0,.604,d*1.344,4.45,.265,.152,black)
  box(0,.75,d*1.357,4.46,.058,.16,ivory,-2)
  box(0,1.19,d*1.316,4.38,.046,.042,black)
  box(0,2.023,d*1.326,4.36,.221,.093,glass)
  box(0,1.944,d*1.377,4.36,.052,.028,black)
  for(const x of [-1.96,1.96])box(x,.638,d*1.46,.18,.086,.064,0xffdec4,-2)
  box(d*.47,3.55,0,.142,2.61,.23,black,-1,0,-d*.34)
  box(d*.44,3.6,.118,.041,2.61,.037,hue,-1,0,-d*.34)
  box(d*.613,4.673,0,1.32,.274,.52,black)
  box(d*.68,4.737,0,1.02,.127,.535,hue)
 }
 for(let i=0;i<4;i++)b.add(i===1?'worker':'commuter',i*1.01-1.55,.389,i%2?.53:-.19,[.42,-.42,1.1,2][i],.897)
 return b.finish()
}
// A sightseeing lift descends along the outer curve of the iron tower.
// Match the rail radius to the taper of the tower at every elevation.
function lift(group,b){
 const rim=y=>4.4+17.4*((96-y)/96)**2.08
 for(let y=20;y<96;y+=2){
  const r=rim(y+1)
  for(const i of [-1,1])b.box(r+i*.57,y+1,r+.876,.109,2.093,.21,edge)
 }
 const cab=new Block(),box=cab.box.bind(cab)
 box(0,.372,0,2.67,.74,1.763,0xaf3e26)
 box(0,.14,0,2.71,.098,1.81,ivory)
 box(0,.814,0,2.62,.143,1.72,black)
 box(0,2.778,0,2.76,.26,1.92,0xaf3e26)
 box(0,2.911,0,2.83,.061,1.99,orange)
 box(0,2.613,0,2.68,.136,1.817,black)
 box(0,1.604,-.798,2.58,1.99,.162,glass)
 for(const i of [-1,1]){
  box(1.244*i,1.721,0,.123,1.85,1.678,glass)
  box(1.262*i,1.124,.826,.143,.147,.133,orange,-2)
  box(.556*i,2.53,.74,.72,.062,.088,ivory,-2)
  cab.add(i>0?'worker':'commuter',i*.443,.883,.18,.28*i,.907)
 }
 for(const x of [-1.236,-.841,0,.841,1.236]){
  box(x,1.65,.812,.081,2.11,.127,edge)
  box(x,1.63,.881,.044,1.86,.017,orange)
 }
 box(0,1.69,.863,2.58,.066,.078,black)
 box(0,1.724,.914,2.67,.038,.031,ivory)
 const cabin=cab.finish();group.add(cabin)
 return u=>{
  cabin.visible=u>.455&&u<.94
  const y=81.4-38*(Math.max(u,.455)-.72),r=rim(y+1.38)
  cabin.position.set(r,y,r+1.812)
 }
}
export function crossing(group){
 const b=new Block(),box=b.box.bind(b)
 for(const z of [43,49]){
  for(const y of [44.72,45.08])box(0,y,z,123,.129,.129,black)
  for(const d of [-1,1]){
   const x=d*59
   box(x,22,z,1.31,44,1.31,black)
   box(x,42.46,z,4.7,.89,1.26,ivory)
   box(x,44.86,z,2.9,.72,1.03,black)
   box(x,45.36,z,.32,.34,.32,0xff4611,-2)
  }
 }
 const descend=lift(group,b)
 const line=b.finish(),a=gondola(orange),b2=gondola(0xb93b28)
 group.add(line,a,b2)
 return {
  cabins:[a,b2],
  slide(t,u,k){
   // Both keep moving before the clock is tapped.
   descend(u)
   const x=27-.42*t-45*u
   a.position.set(x,40,43);b2.position.set(-x-18,40,49)
   a.rotation.z=.017*k*Math.sin(t*1.48)
   b2.rotation.z=-a.rotation.z
  }
 }
}
// Join from the actual position at the shutter, with no jump for a late tap.
export function bankRun(sample,rows,t,s){
 const start=clockTime(s),u=linkPhase(t,start)
 if(t<=start)return sample(rows,t)
 const direct=s.at[20]!=null?1:0
 const [p,look,F,B]=sample(rows,start)
 const high=direct?0:1
 const marks=[
  [0,...p.toArray(),...look.toArray(),F,B],
  [.072,p.x*.85-1,32.8,90.5,0,36.5,76,54,-.064],
  [.147,-2.76,43.8,84,0,46.5,64,63,-.116],
  [.224,-.56,47.53,71.8,2,43.6,42,67,.096],
  [.301,3.92,43.4+high*6,58,.67,41.64+high*5,43,70,.164],
  [.35,1.8,40.12+high*10,50.8,-.45,39.47+high*6,39,80,-.107],
  [.405,-.84,38.11+high*12,43,-4,40+high*6,25,82,-.23],
  [.48,-5.2-high*9.4,41.9+high*8,30,-3,54,6,76,-.11],
  [.56,-8.1-high*11,51.2+high*5,15.1,-.7,68,0,68,.17],
  [.65,-4.63-high*8.2,66.5+high*2,10.69,3.48,83,.7,71,.213],
  [.727,2.3-high*4,79,10.53,5.85,90,1.4,70,-.106],
  [.805,5.5,91.6,10.01,0,98.1,2,64,-.196],
  [.88,2.24,100,11,-.31,96.2,.53,66,.013],
  [.954,-2.31,101.31,8.12,-1,96.9,-.56,65,-.045],
  [1,-2.6,100,5.1,-1.46,97.14,.235,66,-.08]
 ]
 return sample(marks,u)
}
