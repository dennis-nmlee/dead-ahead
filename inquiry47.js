// The close lens shows a recorded reaction while the physical set stays loaded.
// Only the paper extracts are screen-space. Slips use the 3D picking rays.
import {inkPath} from './continuity46.js?v=49'
export const cast=[3,4,8,10]
const portraits=['0% 0%','100% 0%','0% 100%','100% 100%']
export const irenaInk48=[[-61,48],[-53,40],[-30,38],[-39,46],[-52,69],[-64,67],[-48,60],[-36,57],[-30,49],[-33,58],[-24,48],[-20,54],[-12,50],[-17,48],[-22,55],[-18,59],[-9,58],[-1,47],[-6,58],[6,47],[6,56],[11,58],[20,47],[26,48],[18,58],[14,54],[25,48],[23,57],[37,56],[52,53],[23,62],[-28,68],[-39,65],[14,65],[60,69]]
const desk='BELLAC　/　GRAND'
const tr=(str,l)=>str.split('|')[l]
export function claim(g,w,h,parcel,l){
 const paper=g.createLinearGradient(0,0,w,h)
 paper.addColorStop(0,'#fff7e6');paper.addColorStop(1,'#d9c7a5')
 g.fillStyle=paper;g.fillRect(0,0,w,h)
 g.fillStyle='#48322a';g.fillRect(0,0,w,70)
 const write=(s,y,z,c='#312a22')=>{
  g.textAlign='center';g.font='bold '+z+'px sans-serif';g.fillStyle=c;g.fillText(s,w/2,y,w-22)
 }
 write(desk,49,31,'#f4deab')
 write(tr(parcel?'PARCEL   U48|包裹   U48|包裹   U48':'ROOM KEY|领取房卡|攞房卡',l),136,45)
 write(parcel?'19:42':'20:04',226,85)
 g.fillStyle='#9d8c77';g.fillRect(26,252,348,2);g.fillRect(26,413,348,2)
 write('IRENA',309,45)
 g.strokeStyle='#143d62';g.lineWidth=parcel?7:5
 g.beginPath()
 if(parcel){
  g.moveTo(65,368);g.bezierCurveTo(199,269,73,443,92,399)
  g.bezierCurveTo(195,310,129,418,194,362);g.quadraticCurveTo(209,406,237,355)
  g.quadraticCurveTo(205,393,343,365)
 }else{
  for(const [x,y] of irenaInk48)g.lineTo(200+x*2.3,237+y*2.28)
 }
 g.stroke()
 write(tr('FRIDAY|星期五|星期五',l),473,34)
}
export function positions(s){
 const seed=s.seed>>>0
 if(s.m===8)return seed%2?[1,0]:[0,1]
 const rows=[[1,2,0],[0,1,2],[2,0,1],[0,2,1],[1,0,2],[2,1,0]]
 const layout=rows[seed%6].slice()
 layout.splice(Math.floor(seed/6)%4,0,3)
 return layout
}
// Entries 0 and 1 share the painter's receipt. Leave the order to the player.
export function markPair(s,i){
 if(i<0||i>3||!Number.isInteger(i)||s.done[20])return 'ignore'
 if(s.first47==null||i===s.first47){
  s.first47=s.first47===i?null:i
  return 'select'
 }
 s.second47=i
 return (i+s.first47===1)?'pair':'other'
}
export function fileLine(m){
 return ({
  3:'The clerk kept the 19:42 slip. Irena was still on the train.|前台保住了19:42的单据。当时伊雷娜还在火车上。|前台保住咗19:42張單。嗰陣伊蓮娜仲喺火車。',
  4:'The ink blot on 36-048 survived the water. The scan ends at the fold.|36-048 的墨点还在。扫描件止于折痕。|36-048 嘅墨點仲喺度。掃描到摺痕就停。',
  8:'The welder agreed to share his account without identifying his son.|焊工同意提供不涉及儿子身份的证词。|師傅同意交份唔會認出佢個仔嘅供詞。',
  10:'Irena attached both uses of 36-048 to her signed correction.|伊雷娜在更正书里附上了两次使用 36-048 的记录。|伊蓮娜喺更正書附上兩次用 36-048 嘅紀錄。'
 })[m]
}
const welder=[
 'My son is the yard’s only apprentice on nights.|我儿子是船厂夜班唯一的学徒。|船廠夜更得我個仔一個學徒。',
 'We each signed for 36 crowns in a fare envelope.|我们每人签收了装有36元车费的信封。|我哋每人簽收咗封三十六蚊嘅車費。'
]
export const signature='<svg viewBox="70 494 632 206" fill="none" stroke="currentColor" stroke-width="11" stroke-linejoin="round"><path d="'+inkPath+'"/><ellipse cx="640" cy="626" rx="33" ry="20" fill="currentColor" transform="rotate(-24 640 626)"/></svg>'
export function investigation(hud){
 const plate=document.createElement('div')
 plate.id='lens47';plate.hidden=true
 hud.append(plate)
 let last='',img,second
 function preload(m){
  if(!cast.includes(m)||img)return
  img=new Image();img.src='witness47.webp'
  second=new Image();second.src='reaction48.webp'
 }
 function clear(){plate.hidden=true;last='';plate.replaceChildren();delete hud.dataset.lens}
 function frame(s,live,t,lang,points){
  const m=s.m,time=s.extra,cell=cast.indexOf(m)
  const shock=m===10&&s.phase==='route'&&s.t>=21.2&&s.t<24.4
  if(cell<0&&!(m===7&&live)||!shock&&s.phase!=='tail'){if(last)clear();return points}
  const elapsed=time-(s.answer40??18.5)
  const exitAt=Math.min(24.6,Math.max(20.8,(s.at[20]??18.5)+7))
  const filed=m===8&&time>=exitAt&&s.followed
  const result=filed||s.done[20]&&(m===4?time<exitAt:elapsed<1.72)&&s.answer40!=null
  // Hold the witness through his answer, then cut wide for the exit.
  const response=s.done[20]&&!result&&s.followed&&(m===8&&time<exitAt||(m===3||m===4)&&time>=exitAt||m===10&&time<exitAt&&time>=exitAt-6)
  const photo=!live&&(shock||m!==10&&!s.done[20]&&time<2.85||response)&&img?.naturalWidth
  const phase=filed?'filed47':photo?'reaction47':live?'study':result?'result':''
  if(!phase){if(last)clear();return points}
  const key=[m,lang,phase,response,s.first47,s.second47,s.redact47,s.followed].join(':')
  if(key!==last){
   last=key;plate.hidden=false
   hud.dataset.lens=phase
   plate.className=phase+' shot'+m
   const face='<div class="person47'+(response&&second?.naturalWidth?' after48':'')+'" style="background-position:'+portraits[cell]+'"></div>'
   let body=''
   const label=(a,b)=>'<div class="clip47"><small>'+t(a)+'</small>'+b+'</div>'
   if(photo)body=face
   else if(m===7){
    body=label('Painter’s shift ended|油漆工收工|髹油師傅收工','<b>'+t('Ostra · 13:40|奥斯特拉 · 13:40|奧斯特拉 · 13:40')+'</b>')
   }else if(m===3){
    body=label('ON TRAIN   /   BELLAC|火车行程   /   贝拉克|搭火車   /   貝勒','<b>19:15　→　19:50</b><i>'+t('Irena’s train ticket|伊雷娜的火车票|伊蓮娜張火車飛')+'</i>')
   }else if(m===4){
    body=label(result?'Cut here  /  heading gone|裁切线  /  抬头被删|剪裁線  /  抬頭冇咗':'Payroll scan  /  signature|工资扫描件  /  签名|糧單掃描  /  簽名',signature)
   }else if(m===8){
    body=(!filed&&img?.naturalWidth?face:'')+'<section class="statement47"><small>'+t(filed?'✓  Approved for release|✓  同意公开|✓  同意公開':'Welder   /   public copy|焊工   /   公开稿|焊工   /   公開稿')+'</small>'+positions(s).map(i=>'<div data-row="'+i+'" class="'+(s.redact47===i?'strike47':'')+'">'+(s.redact47===i?t('Redacted|已隐去|已遮去'):t(welder[i]))+'</div>').join('')+'</section>'
   }else if(m===10){
    const rows=[['Wages|工资|人工','4,000','36-048'],['Fare|车费|車費','36','36-048'],['Fare|车费|車費','36','36-084'],['Refund|退款|退款','−36','36-084']]
    body='<section class="ledger47"><header><b>'+t('Audit  /  U48|复核  /  U48|覆核  /  U48')+'</b><em>'+(s.second47!=null?'2':s.first47!=null?'1':'0')+' / 2</em></header><small>'+t('Payment　 /　 Crowns　 /　 Slip no.|款项　 /　 金额　 /　 单据编号|款項　 /　 銀碼　 /　 單據編號')+'</small>'+positions(s).map(i=>'<div data-row="'+i+'" class="'+([s.first47,s.second47].includes(i)?'linked47':'')+'"><b>'+t(rows[i][0])+'</b><span>'+rows[i][1]+'</span><strong>'+rows[i][2]+'</strong></div>').join('')+'</section>'
   }
   plate.innerHTML=body
   if(m===10&&live){
    const tip=document.createElement('footer')
    tip.textContent=t(s.first47==null?'Mark two entries|选中两笔记录|揀兩筆紀錄':'Tap your mark again to undo.|再点已选行可撤销。|再撳剔咗嗰行就取消。')
    plate.querySelector('section').append(tip)
   }
   if(phase==='result')plate.dataset.answer=s.followed?'yes':'no'
   else delete plate.dataset.answer
  }
  if(!live||m!==8&&m!==10)return points
  return Array.from(plate.querySelectorAll('[data-row]'),el=>{
   const side=Number(el.dataset.row),box=el.getBoundingClientRect()
   return {side,box,x:box.left+box.width/2,y:box.top+box.height/2,safe:m===8?side===0:side<2&&side!==s.first47}
  })
 }
 return {preload,clear,frame}
}
