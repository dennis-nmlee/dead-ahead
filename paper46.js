// Ticket machine print, dispatch sheet and withdrawal notice. No shared
// placeholder text. The stapled roster keeps a clear spot for the seal.
export function documentFace(g,w,h,m,safe,language=0){
 const text=(s,x,y,size,c='#273540',width=w-x-20)=>{
  g.fillStyle=c;g.font='bold '+size+'px monospace'
  const labels=s.split('|');g.fillText(labels[language]||labels[0],x,y,width)
 }
 const rule=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
 const fine='#998f7c',cream='#f9f2dd',ink='#1e3948',wine='#972f25'
 const paper=g.createLinearGradient(0,0,w,h)
 paper.addColorStop(0,'#f7efda');paper.addColorStop(.6,'#ece1c8');paper.addColorStop(1,'#c8b896')
 g.fillStyle=paper;g.fillRect(0,0,w,h)
 if(m===1){
  // The local leaves first yet arrives too late.
  const c='#18525c'
  rule(0,0,w,94,c)
  text(safe?'EXPRESS|特快|特快':'LOCAL|普快|慢車',24,70,59,cream)
  text('LUMA',22,164,51,ink)
  text(safe?'09:10':'08:55',198,164,52,ink)
  rule(42,188,5,41,c)
  text('BELLAC',22,284,53,c)
  text(safe?'19:15':'20:05',25,385,96,c)
  for(let j=0;j<20;j++)rule(j*21,405,13,4,fine)
  for(let i=0;i<67;i++)rule(29+i*5,429,1+(i*13%4),54,ink)
 }else if(m===7){
  // Both runs carried a full load. Put direction above the tap labels,
  // with the driver's name, fare and seal in the same place on each copy.
  const yard='OSTRA|奥斯特拉|奧斯特拉',hill='MIREN|米伦|米倫'
  const dark='#112936',blue='#133f4c'
  rule(0,0,w,81,blue)
  text('PILAR|皮拉尔|皮拉爾',17,59,54,cream,174)
  text('LAST FRI|上周五|上星期五',217,29,29,cream,166)
  text(safe?'14:10':'06:10',217,69,44,cream)
  // Trace the two stops in departure order, even on a small screen.
  rule(29,126,7,90,blue)
  g.fillStyle=blue;g.beginPath();g.arc(32,126,12,0,Math.PI*2);g.fill()
  g.beginPath();g.moveTo(14,205);g.lineTo(51,205);g.lineTo(32,232);g.fill()
  text('FROM|出发|由',63,135,36,dark,82)
  text('TO|到达|到',63,229,36,dark,82)
  text(safe?yard:hill,156,146,71,dark,228)
  text(safe?hill:yard,156,241,71,wine,228)
  rule(65,163,319,2,fine)
  rule(16,267,368,4,blue)
  text('48 × 36',16,326,45,dark,178)
  text('1,728',16,391,54,dark,178)
  // The stamp lands between x=202 and 382, y=291 and 410.
  rule(16,414,368,3,blue)
  text('SEAT|座号|座號',17,452,30,ink,94)
  text('RECEIPT|收据号|收據號',145,452,30,ink,176)
  text('48',18,501,42,dark)
  text(safe?'36-048':'35-048',145,501,45,dark)
 }else{
  rule(0,0,18,h,wine)
  text('REF  /  THU 09:00|原件  /  周四 09:00|原單  /  星期四 09:00',38,52,30)
  rule(37,78,330,3,ink)
  text('WITHDRAWN|撤回审批|撤回批核',34,156,58,wine)
  text('Payroll approval|工资审批|批核出糧',36,207,36)
  text('IRENA',37,300,46)
  rule(35,320,339,2,fine);rule(35,434,339,3,ink)
  text('01     /     01',41,493,23)
 }
}
export function stampFace(g,w,h){
 const c='#174e6b'
 g.fillStyle='#dfd6be';g.fillRect(0,0,w,h)
 g.save();g.translate(w/2,h/2);g.rotate(-.17)
 g.strokeStyle=c;g.fillStyle=c;g.lineWidth=8
 for(const r of [182,160]){g.beginPath();g.ellipse(0,0,r,r*.57,0,0,Math.PI*2);g.stroke()}
 g.textAlign='center';g.font='bold 66px monospace';g.fillText('MIREN',0,21);g.restore()
}
