// One photographic detail on contact. No pause, second target or extra tap.
const tiles=[
 {1:0,5:1,7:2},{5:2,1:3},{20:4},null,null,null,{20:5},{1:6},null,{5:7}
]
export function printFrame(hud){
 const photo=document.createElement('div'),sheet=new Image()
 photo.id='focus40';photo.setAttribute('aria-hidden','true')
 hud.append(photo)
 let animation
 const preload=m=>{if(tiles[m])sheet.src=m<2?'shutter40.webp':'flight40.webp'}
 const clear=()=>{animation?.cancel();photo.hidden=true}
 function show(m,id,p,reduce){
  const i=tiles[m]?.[id]
  if(i==null||(!m&&id===7&&p.side!==1)||!sheet.complete||!sheet.naturalWidth)return
  clear()
  photo.style.backgroundImage='url('+sheet.src+')'
  photo.style.backgroundPosition=(i%2?'100%':'0')+' '+(i%4>1?'100%':'0')
  photo.hidden=false
  animation=photo.animate([{opacity:0},{opacity:1,offset:.07},{opacity:1,offset:.8},{opacity:0}],{duration:reduce?1850:1620})
  animation.onfinish=()=>{photo.hidden=true}
 }
 clear()
 return {preload,clear,show}
}
