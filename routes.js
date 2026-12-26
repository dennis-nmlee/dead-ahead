// Time is in seconds. All paths share the same value and tangent at every join.
export const duration=30, span=30
export const kit=['street','avenue','drone','hotel','rail','water','plant','pass','camp','sky','office','port']
export const city=[0,0,1,2,2,3,1,4,4,5,5,3]
export const cities=['Luma|卢马|盧馬','Ostra|奥斯特拉|奧斯特拉','Bellac|贝拉克|貝拉克','Senda|森达|森達','Miren|米伦|米倫','Varda|瓦尔达|華達']
export const who=[0,1,2,3,0,1,3,2,1,2,3,0]
export const person=['Yan|阿欣|阿欣','Pilar|皮拉尔|皮拉爾','Safiya|萨菲娅|莎菲雅','Irena|伊雷娜|伊蓮娜']
export const times=['08:10','08:17','11:20','20:10','06:10','10:30','13:15','16:25','08:00','12:10','14:00','17:35']
export const speeds=[1.86,16,30,1.4,1.3,11,2.25,13,2.1,60,1.55,3.1]
export const width=[6,12,25,5,4,22,8,9,7,80,5,10]
export const height=[1.61,1.48,31,1.62,1.58,3.1,1.68,1.94,1.68,142,1.6,1.7]
export const amp=[8,47,114,6,3,50,12,45,10,235,6,14]
export const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n))
export const ease=x=>clamp(x)**2*(3-2*clamp(x))
export function rand(seed,n){
 let a=(seed+Math.imul(n+7,0x9e3779b1))|0
 a=Math.imul(a^(a>>>16),0x7feb352d)
 a=Math.imul(a^(a>>>15),0x846ca68b)
 return ((a^(a>>>16))>>>0)/4294967296
}
// One decision governs the whole run, including camera and guide lookahead.
export const stage=()=>0
export function split(t){
 return ease((t-8)/6)*ease((29-t)/8)
}
export function trunk(m,t){
 return (m===4?0:amp[m]*(.66*Math.sin(.094*t+m)+.25*Math.sin(.193*t)))
}
export function point(m,t,d=0){
 const f=split(t)
 const rise=m===7?8*Math.sin(.07*t):m===2?11*Math.cos(.13*t):m===9?45*Math.cos(.085*t):0
 return [trunk(m,t)+d*amp[m]*f,rise+(m===9?d*35*f:0),-t*speeds[m]]
}
export const at=(s,t)=>point(s.m,t,s.routes[stage(t)]||0)
export function options(s,j){
 const n=s.m*61+j*3
 const bad=rand(s.seed,n), trusted=s.trust[who[s.m]]>1||s.support>3
 // Each side has a separate 9% risk. Prior help or evidence keeps its lane open.
 const helped=s.record?.[s.m-1]===0, documented=s.proof?.includes(s.m-1)
 const left=!trusted&&(!helped||s.hp<50)
 const right=!s.pass&&(!documented||s.hp<50)
 const closed=!s.m?0:bad<.09&&left?-1:bad>.91&&right?1:0
 return {closed,trusted,default:0,weather:rand(s.seed,n+1)}
}
