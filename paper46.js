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
  const c=safe?'#18525c':'#853730'
  rule(0,0,w,117,c)
  text(safe?'RAIL   02|列车  02|火車  02':'AIR   07|航班  07|航班  07',26,80,60,cream)
  text('LUMA',22,178,46,ink)
  rule(43,196,5,38,c)
  text(safe?'BELLAC':'OSTRA',22,290,65,c)
  for(let j=0;j<20;j++)rule(j*21,329,13,4,fine)
  text(safe?'02  /  12A':'07  /  08C',28,394,44,c)
  for(let i=0;i<67;i++)rule(29+i*5,427,1+(i*13%4),49,ink)
 }else if(m===7){
  rule(0,0,w,70,'#1c4a55')
  text('MIREN   /   48',23,50,36,cream)
  text(safe?'48 × 36':'48 × 0',25,118,36)
  text(safe?'PILAR':'RELIEF|救援|救援',21,206,74,wine)
  for(let i=0;i<5;i++){
   rule(18,232+i*44,360,2,fine)
   text(('0'+(i+1)).slice(-2),22,264+i*44,22)
   text(['R 055','R 078','R 103','R 167','R 196'][i],73,264+i*44,24,ink,128)
  }
  text(safe?'1,728':'0',74,500,33,ink,170)
  rule(58,232,2,220,fine);rule(18,452,360,2,fine)
 }else{
  rule(0,0,18,h,wine)
  text('VARDA  /  THU 09:00|瓦尔达  /  周四 09:00|華達  /  星期四 09:00',38,52,30)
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
