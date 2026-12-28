// Only append items actually retained through play. A clerk's correction
// cannot earn the receipt or manufacture a witness on a missed run.
import {signature} from './inquiry47.js?v=49'
export function exhibits(s){
 const rows=[]
 if(s.restored)rows.push('Pilar’s phone copy|皮拉尔手机里的存根|皮拉爾手機入面張底單')
 else if(s.proof.includes(5))rows.push('Yellow carbon|黄色存根|黃色底單')
 for(const [m,label] of [
  [3,'19:42 collection slip|19:42 取件单|19:42 取件單'],
  [4,'Ink match|笔迹比对|筆跡比對'],
  [8,'Anonymous testimony|匿名证词|匿名證供'],
  [10,'Signed correction|签字更正书|簽名更正書']
 ])if(s.logs[m]?.finding47)rows.push(label)
 return rows
}
export function filing(hud){
 const tray=document.createElement('div')
 tray.id='exhibit48';tray.hidden=true;hud.append(tray)
 let last=''
 function clear(){if(last){tray.replaceChildren();tray.hidden=true;last=''}}
 function compare(s,x,y){
  const sheet=tray.querySelector('.register49')
  if(tray.hidden||!sheet||s.extra>=19.8||s.align49!=null)return false
  const b=sheet.getBoundingClientRect()
  if(x<b.left-18||y<b.top-15||x>b.right+18||y>b.bottom+15)return false
  s.align49=s.extra
  return true
 }
 function frame(s,t,lang,reduce=false){
  if(s.m!==11||s.phase!=='tail'||!s.done[20]||s.extra>=24.5)return clear()
  const summary=s.extra>=19.8
  const key=[summary,lang,s.followed].join('/')
  const elapsed=s.extra-(s.at[20]??18)
  const start=s.align49??(s.at[20]??18)+3.65
  const u=Math.max(0,Math.min(1,(s.extra-start)/.83))
  const v=reduce?+(u>.1):u*u*(3-2*u)
  if(s.followed&&!summary){
   tray.style.setProperty('--shift49',(1-v)*12+'%')
   tray.style.setProperty('--angle49',(1-v)*8+'deg')
   tray.style.setProperty('--ink49',String(.93-v*.82))
   tray.style.setProperty('--trace49',String(Math.max(0,1-2.25*v)))
   tray.classList.toggle('lock49',u>=1)
   tray.classList.toggle('ready49',u===0&&elapsed>.36)
  }
  if(key===last)return
  last=key;tray.hidden=false
  const items=exhibits(s)
  if(summary){
   const seal=s.record[11]===1?'Witnesses named · including Eno|证人姓名已公开 · 包括埃诺|證人名單已公開 · 包括埃諾':'Witness names sealed|证人姓名已封存|證人姓名已封存'
   tray.innerHTML='<div class="stub48"><b>'+t(seal)+'</b>'+(items.length?'<span>'+items.map(t).join('  ·  ')+'</span>':'')+'</div>'
   return
  }
  if(s.followed){
   const copy=t('Bus fare|车费|車費'),wages=t('Wages|工资|人工')
   const header='<header>SENDA　/　U48 <b>36-048</b></header>'
   tray.innerHTML='<div class="register49"><article class="receipt48">'+header+
    '<section>'+copy+'<b>36</b></section>'+signature+
    '<em>'+t('SIGNATURE MATCH|同一签名|同一簽名')+'</em></article><article class="receipt48 transfer49">'+header+
    '<section>'+wages+'<b>4,000</b></section>'+signature+'</article><strong>'+t('Tap to overlay signatures|点按比对签名|撳一下重疊簽名')+'</strong></div>'
   return
  }
  const stamp=s.followed?'FILED|收讫|收訖':'CORRECTED|更正|更正'
  tray.innerHTML='<article class="receipt48'+(s.followed?'':' amended')+'"><header>SENDA　/　U48 <b>36-048</b></header><section>'+t('Bus fare received|实收车费|實收車費')+' <b>36</b></section>'+signature+'<em>'+t(stamp)+'</em></article>'
 }
 return {frame,clear,compare}
}
