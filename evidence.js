import {inkPath} from './continuity46.js?v=48'
// Each record is both the clue and the touch surface. No reference answer is
// appended to the prompt. Keep rows in document order even on mirrored layouts.
const tasks={
 0:['Which badge did Yan return?|阿欣交回了哪张工牌？|阿欣交返邊張證？',['19','91'],0],
 3:['Find Vale’s mail slot|找到韦尔的信格|搵韋爾個信格', ['806','608'], 0],
 5:['Tap the line cut from the original|点出原件里被裁掉的那一行|喺正本度撳畀人剪走嗰行',
    ['Travel advance · 36|预支车费 · 36|預支車費 · 36','Received in full|全额收讫|全數收妥'], 0],
 7:['Which slip matches the stamped list?|哪张车票与盖章名单相符？|邊張車飛同蓋咗印嘅名單一樣？',
    ['1728','1656'], 0],
 9:['Tap what the wage certificate funded|点出工资证明换来了哪笔钱|憑出糧證明攞到邊筆錢？',
    ['Flood wall loan|防洪墙贷款|防洪牆貸款','Fare refund|车费报销|發還車費'], 0],
 10:['Who filed the signatures as wages?|谁把签名归入工资文件夹？|邊個將簽名放入出糧檔案夾？',
    ['Eno|埃诺|埃諾','Vale|韦尔|韋爾','Irena|伊雷娜|伊蓮娜'], 1]
}
export function evidence(m,flip=false){
 const task=tasks[m]
 if(!task)return
 const [challenge,rows,answer]=task
 const items=rows.map((label,index)=>({name:'document',side:Number(index===answer),label}))
 if(flip&&(m===0||m===3||m===7||m===9))items.reverse()
 // Nominal positions for preview and replay tools. During play we sample
 // the current viewport for exact bounds after text has wrapped.
 items.forEach((item,i)=>{
  item.x=m===3?(i? .5:-.5):m===5?(flip?.5:-.5):m===9?.6:0
  item.y=m===3?0:(i-(items.length-1)/2)*.21
 })
 const ref=rows[answer].includes('|')?rows[answer]:Array(3).fill(rows[answer]).join('|')
 return {challenge,items,ref,paper:true,flip}
}

const keyhole='<svg aria-hidden="true" viewBox="0 0 18 20" width="15" height="18"><path fill="currentColor" d="M9 1a6 6 0 0 0-3 11L4 19h10l-2-7A6 6 0 0 0 9 1"/></svg>'
const sign='<svg aria-hidden="true" viewBox="72 518 605 155"><path fill="none" stroke="currentColor" stroke-width="10" d="'+inkPath+'"/><ellipse cx="640" cy="626" rx="33" ry="20" fill="currentColor"/></svg>'
function markup(e,lang){
 const t=s=>s.split('|')[lang]??s
 const line=(i,body)=>'<div class="target" role="button" aria-label="'+t(e.items[i].label)+'">'+body+'</div>'
 const tag=i=>e.m===7?t(e.items[i].label).replace(/^1/,'1,'):t(e.items[i].label)
 if(e.m===0){
  const title=e.id===0?'LUMA　 /　Dispatch|卢马　 /　调度来电|盧馬　 /　調度來電':e.id===5?'Badge returns　/　Winter|冬季工牌归还记录|冬季職員證交還紀錄':e.id===8?'U48　 /　Archive|U48　 /　存档|U48　 /　存檔':'19　 /　“I saw them sign.”|19　 /　“我亲眼看着他们签了字。”|19　 /　「我睇住佢哋簽名。」'
  return '<div class="mobileNote beat'+e.id+'">'+(e.id===1?'':'<header>'+t(title)+'</header>')+'<div>'+e.items.map((p,i)=>line(i,(e.id===1?(i?'↗ ':'↖ '):'')+tag(i).replace('  ·  ','<small>')+'</small>')).join('')+'</div></div>'
 }
 if(e.m===3){
  return '<div class="mailroom"><header>'+t('VALE　 /　 8th floor|韦尔　 /　 八楼|韋爾　 /　 八樓')+'</header><div class="slots">'+
    e.items.map((_,i)=>line(i,'<div class="envelope"></div><b>'+tag(i)+keyhole+'</b>')).join('')+'</div></div>'
 }
 if(e.m===5){
  const slip=(scan)=>'<article><header>'+t(scan?'Scan|扫描件|掃描檔':'Original|原件|正本')+'<b>36-048</b></header>'+
    (scan?'<div class="excised"></div><div class="copied">'+tag(1)+'</div>':line(0,tag(0))+line(1,tag(1)))+sign+'</article>'
  return '<div class="carbon'+(e.flip?' reverse':'')+'">'+slip(false)+slip(true)+'</div>'
 }
 if(e.m===7){
  return '<div class="fares"><header>'+t('MIREN　 /　 Depot radio|米伦　 /　 车场电台|米倫　 /　 車場電台')+'</header><div>'+
   e.items.map((item,i)=>{
    const seats=Array.from({length:48},(_,n)=>'<i'+(!item.side&&(n===11||n===23)?' class="empty48"':'')+'></i>').join('')
    return line(i,'<span class="coach48" aria-hidden="true">'+seats+'</span>'+tag(i))
   }).join('')+'</div></div>'
 }
 if(e.m===9){
  const wire=!e.flip?'M0 25H100':'M0 25C48 25 52 75 100 75'
  const trace='<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+
    '<path d="'+wire+'" transform="translate(0 100) scale(1 -1)" stroke="#827c72"/>'+
    '<path d="'+wire+'" stroke="#eef0df" stroke-width="8"/><path d="'+wire+'" stroke="#166b64"/>'+
    '<path class="wire" d="'+wire+'" stroke="#b3f9df" stroke-dasharray="7 23"/></svg>'
  return '<div class="fax"><header>'+t('VARDA　 /　 Bank fax|瓦尔达　 /　 银行传真|華達　 /　 銀行傳真')+'</header>'+
    '<div class="transfer"><div><strong>'+t('Wage certificate|工资付清证明|出糧證明')+'</strong><span>'+t('Travel slips|车费收据|車費單')+'</span></div>'+
    trace+'<div>'+line(0,tag(0))+line(1,tag(1))+'</div></div></div>'
 }
 const rows=[
  ['17:00','Uploaded scans|上传扫描件|上載掃描檔'],
  ['18:00','Moved to “Wages”|移入“已收工资”|搬入「已收人工」'],
  ['09:00','Approved report|签批报告|簽批報告']
 ]
 return '<div class="history"><header>'+t('Folder history　 /　 48 files|文件夹记录　 /　 48份文件|檔案夾紀錄　 /　 48份檔案')+'</header>'+
   rows.map(([time,verb],i)=>line(i,'<time>'+t(i===2?'Thu|周四|星期四':'Wed|周三|星期三')+' '+time+'</time><b>'+(i===2?'••••':tag(i))+'</b><span>'+t(verb)+'</span>')).join('')+'</div>'
}

// Return the painted bounds, including both halves of each paper row. The
// frame clock owns the progress strip so it freezes exactly on interruption.
export function presentPaper(root,e,langIndex,reduce){
 const key=[e.m,e.id,e.items[0].label,e.flip,langIndex,!!reduce].join('-')
 if(root.firstElementChild?.dataset.clue!==key){
  root.innerHTML='<div data-clue="'+key+'" class="dossier'+(reduce?' steady':'')+'">'+markup(e,langIndex)+'<div class="paper-clock"><i></i></div></div>'
 }
 root.querySelector('.paper-clock i').style.transform='scaleX('+Math.max(0,1-e.u)+')'
 return [...root.querySelectorAll('.target')].map((el,i)=>{
  const {left,top,right,bottom}=el.getBoundingClientRect()
  const box={left,top,right,bottom}
  // A player who touches the excised strip instead of the corresponding
  // original line has located the same evidence.
  if(e.m===5&&i===0){
   const other=root.querySelector('.excised').getBoundingClientRect()
   box.left=Math.min(left,other.left)
   box.right=Math.max(right,other.right)
  }
  return {...e.items[i],x:(left+right)/2,y:(top+bottom)/2,u:e.u,box}
 })
}
