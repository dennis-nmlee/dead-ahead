// Evidence viewfinder. Capture only on contact, in the same frame as
// the GPU render. No extra scene pass, image request, or persistent save.
export function printFrame(hud){
 const photo=document.createElement('div'),lens=document.createElement('canvas')
 photo.id='focus40';photo.setAttribute('aria-hidden','true');hud.append(photo)
 lens.width=lens.height=264
 const ctx=lens.getContext('2d')
 let animation,pending
 function clear(){pending=null;animation?.cancel();photo.hidden=true;photo.replaceChildren()}
 function show(m,id,p,reduce){
  if(!ctx||![[1,5,7],[5],[],[],[],[],[],[],[],[5]][m]?.includes(id)||(!m&&id===7&&p.side!==1))return
  clear()
  photo.classList.toggle("capture49",!!p.car49)
  if(m!==9){
   const x=p.x/innerWidth,y=p.y/innerHeight
   if(!Number.isFinite(x+y))return
   pending={x,y,span:m===0&&id===5?.33:m===1?.42:.60}
   photo.append(lens)
   photo.classList.toggle('left46',x>.54)
  }else photo.classList.remove('left46')
  photo.hidden=false
  animation=photo.animate([{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.74},{opacity:0}],{duration:reduce?1590:1260})
  animation.onfinish=()=>{photo.hidden=true}
 }
 function frame(view){
  if(!pending)return
  const {x,y,span}=pending,w=view.width,h=view.height,d=Math.min(w,h)*span
  pending=null
  const crop=(size,center)=>Math.max(0,Math.min(size-d,size*center-d/2))
  if(d>0)ctx.drawImage(view,crop(w,x),crop(h,y),d,d,0,0,lens.width,lens.height)
 }
 clear()
 return {preload(){},clear,show,frame}
}
