// The recorded delivery is local to this run. No image or blob is written to the save.
export const filmed=s=>s.m===9&&s.followed&&s.at?.[5]!=null&&s.record[9]<2
export function witness(hud,view){
 const feed=document.createElement('div')
 feed.id='spot41'
 feed.hidden=true
 feed.setAttribute('aria-hidden','true')
 hud.append(feed)
 const sheet=new Image()
 // The reference is the photo sent over the radio. On lock, the camera
 // records a crop from the moving game view instead of repeating that photo.
 const lens=document.createElement('canvas')
 lens.width=lens.height=230
 const ctxLens=lens.getContext('2d')
 let shot=null,armed=false
 function lock(){
  document.getElementById('focus40').append(lens)
  armed=true
 }
 function frame(s){
  const t=s.t
  const bike=t>10.94&&t<13.6
  const visible=s.m===9&&(t>.52&&t<3.82||bike)&&sheet.naturalWidth>0
  if(visible||!feed.hidden){
   feed.hidden=!visible
   feed.classList.toggle('bike',bike)
   feed.style.opacity=Math.min(1,(t-(bike?10.94:.52))/.28,((bike?13.6:3.82)-t)/.42)
  }
  if(armed&&t<19.35&&ctxLens){
   const w=view.width,h=view.height,d=Math.min(w,h)*.51
   if(d>0)ctxLens.drawImage(view,(w-d)/2,(h-d)/2,d,d,0,0,230,230)
   armed=false
  }
  if(t<29.81||shot||!filmed(s))return
  const c=document.createElement('canvas')
  c.width=c.height=256;c.className='proof41'
  const ctx=c.getContext('2d'),w=view.width,h=view.height,d=Math.min(w,h)*.88
  if(ctx&&d){
   ctx.drawImage(view,(w-d)/2,(h-d)/2,d,d,0,0,256,256)
   shot=c
  }
 }
 function mount(page,s){
  if(!shot||!filmed(s))return
  const box=page.querySelector('.decision')
  if(!box)return
  box.querySelector('.row')?.after(shot)
 }
 return {frame,mount,lock,reset(){shot=null;armed=false;lens.remove();feed.hidden=true},warm(m){
  if([0,2,9].includes(m)&&!sheet.src)sheet.src='witness41.webp'
 }}
}
