// Each triple is [start second, story beat, end second]. The gaps are
// reserved for uninterrupted waves. Camera, shots and actions use one clock.
export const score=[
[[0.3,0,2.15],[2.15,1,4.65],[8,2,9.55],[9.55,3,11.05],[11.05,4,12.65],[12.65,5,15.15],[20.5,7,24.7],[27,8,28.35],[28.35,9,30]],
[[0.1,0,1.48],[3.75,1,6.12],[13.84,5,16.35],[16.35,4,17.71],[18.3,7,22.42],[27.85,9,30]],
[[1.25,1,3.4],[12.38,5,14.5],[18.1,7,22.3],[22.3,10,25.45]],
[[0.48,0,2.7],[2.7,1,5.12],[13.85,5,17.05],[18.46,10,20.75],[20.75,7,24.87],[24.87,8,26.45]],
[[3.2,1,5.6],[9.6,5,12.03],[15.82,10,17.04],[17.04,11,18.23],[18.23,7,22.4],[26.85,8,28.32]],
[[0.18,0,1.8],[3.6,1,5.93],[10.53,5,15.36],[18.05,7,22.21],[22.21,8,23.7]],
[[4.22,1,6.4],[6.4,0,8.3],[15.43,5,17.92],[19.6,7,23.74],[23.74,10,25.4]],
[[2.5,1,4.65],[4.65,10,6],[9.23,11,10.51],[11.21,5,14.1],[17.14,7,21.3],[21.3,12,22.6],[26.48,13,27.89]],
[[0.2,1,2.77],[5.08,6,7.73],[9.04,5,11.1],[17.1,7,21.36],[23.88,10,26.92]],
[[2.83,1,4.93],[11.93,5,15.43],[20.8,7,24.96],[24.96,10,26.42],[26.42,11,27.95],[27.95,9,30]],
[[0.22,1,2.71],[2.71,0,4.61],[7.35,5,12.07],[19.4,7,23.55],[23.55,8,25.39],[28.02,9,30]],
[[1.7,10,2.97],[2.97,1,5.15],[8.4,11,9.47],[9.47,12,10.62],[11.89,5,13.83],[17.07,13,18.12],[22.6,7,26.76],[26.76,14,27.91],[27.91,9,30]]
]
export const count=score.reduce((total,scene)=>total+scene.length,0)
export const windowAt=(m,id)=>score[m].find(([t,k])=>k===id)?.[0]
export const forks=score.map((row,m)=>row.find(a=>a[1]===1)[2])
export const dilemma=score.map((row,m)=>[windowAt(m,7),row.find(a=>a[1]===7)[2]])
export function caption(m,t){
 const [a,b]=dilemma[m]
 if(t<a)return Math.floor(t/a*4)
 return t<b?4:5
}
export const cues=[
 '',
 'Flash the headlights for cover. Watch for the van’s plate.|闪车灯可获得防护。留意货车车牌。|閃車頭燈攞保護，睇清楚架貨車嘅車牌。',
 'Follow the mail boat. Watch for a man in the water.|追踪邮船，留意落水的人。|跟實隻郵船，留意有冇人跌落水。',
 'Let the call go to voicemail. Check the hotel mail for Vale’s suite.|别接电话。查看酒店的信件，找出韦尔的房号。|唔好接電話。睇酒店嘅信，搵韋爾個房號。',
 'Loose cargo. Catch it before it hits the floor.|行李会滑落，落地前接住。|啲行李會跣落嚟，落地前接住。',
 'Find what the scan cut off. Tap the line on the original.|对比扫描件，点出原件上被裁掉的那一行。|對住掃描檔，撳正本畀人裁走嗰行。',
 'Yellow cases hold originals. Leave the bags on the belt.|黄箱装着原件。别碰传送带上的包。|正本放喺黃箱。輸送帶上面啲袋唔好攞。',
 'Tap the clear lane at each bend. Ice damages the kit.|每到弯道，点畅通的一侧。结冰路段会损坏设备。|每個彎都揀冇障礙嗰邊。跣胎會整爛裝備。',
 'Tap each passenger in any order. A seat for everyone.|顺序不限，点每位乘客，帮大家上车。|逐個撳，先後冇所謂。個個都要有位坐。',
 'Read the bank fax. Trace where the loan went.|看银行传真，追查贷款用途。|睇銀行份傳真，追查筆錢用咗喺邊。',
 'Look for the person who moved the files, not the sender.|查谁移动了文件。注意区分上传人。|查邊個搬過啲檔案，睇清楚邊個淨係上載。',
 'Tap each gate release. If you miss, the crew force it open at a cost.|逐个点闸门开关。错过就得强行通过，会有损失。|逐個撳掣開閘。錯過就要硬闖，會有損失。'
]
// Crowds, decoys and objects crossing the scene are hit-tested where they render.
export function setAction(s,id,one,u,num){
 const m=s.m,dir=num<.5?-1:1
 const pair=(a,b)=>[a,b].map((n,k)=>({...n,x:(k?1:-1)*.49*dir,symbol:true}))
 const special=(type,items,prompt,key=type)=>({type,items,prompt,key})
 const fly=(name,label,way=dir)=>one(name,label,way*(u-.5)*1.2,0,.21-.48*u*u)
 if(m===1&&id===10)return special('move',[fly('cone','Slip past|避开路锥|閃開雪糕筒')],'Roadworks!|前方施工！|前面整路！','cut')
 if(m===1&&id===11)return special('beat',[one('trafficLight','Catch the light|抢过路口|趕燈位',-.3)],null,'light')
 if(m===2&&id===10)return special('move',[fly('lifeRing','Throw the ring|抛救生圈|掟救生圈')],'Rescue boat alongside|救援艇靠近了|救援艇到喇','throw')
 if(m===2&&id===9)return special('info',[one('phone','Call Irena|拨给伊雷娜|打畀伊蓮娜',.33)],null,'patch')
 if(m===3&&id===10)return special('route',[one('switch','Mute Vale|按静音|撳靜音',-.23)],'Quiet! The desk phone is ringing.|小声！前台电话响了。|細聲！前台電話響喇。','mute')
 if(m===4&&id===8&&s.proof.includes(m))return special('route',[one('case','Break the seal|拆开封条|拆封',.27)],'The guard is watching|邮务员在场见证|郵務員睇住','unseal')
 if(m===3&&id===9)return special('route',[one('lock','Seal for Yan|封好交给阿欣|封好交畀阿欣',.16)],null,'seal')
 if(m===4&&(id===10||id===11))return special('fall',[fly(id===10?'suitcase':'case',id===10?'Catch suitcase|接住行李箱|接住行李喼':'Save the case|接住文件箱|接住文件箱',id===10?-1:1)],id===10?'Emergency brake!|紧急刹车！|急煞車！':'',id===10?'suitcase':'safe')
 if(m===6&&(id===0||id===10)){
  const a=one('case','Originals|原件|正本',-.5,1),b=one('bag','Returns|退件|退件',.5,0)
  return special('belt',(id===0?[a,b]:[b,a]).map(p=>({...p,stunt:'belt'})),id===0?'Grab the yellow case|取走黄箱|攞黃箱':'Floodwater rising · last originals|水位上涨，抢救最后一批原件|水浸，救埋最後一批正本',id===0?'belt':'belt2')
 }
 if(m===6&&id===9)return special('info',[one('phone','Freeze deletion|阻止删除|叫停刪檔',.34)],null,'save')
 if(m===7&&id>=10){
  const safe=id===11?-(s.lastClear||dir):dir
  return special('bend',[-1,1].map(side=>({...one(side===safe?'beacon':'barrier',side===safe?'Clear|畅通|通行':'Ice|结冰|結冰',side*.5,side),safe:side===safe,stunt:'bend'})),'Choose the clear lane|点畅通的一侧|揀暢通嗰邊','turn'+id)
 }
 if(m===7&&id===9)return special('route',[one('stamp','Stamp the list|名单盖章|名單蓋印',.12)],null,'arrival')
 if(m===8&&(id===6||id===10)){
  const people=['worker','commuter','courier'].map((name,k)=>({...one(name,['Welder|焊工|焊工','Father|父亲|爸爸','Daughter|女儿|阿女'][k],(k-1)*.62,k,k===1?.15:-.14),symbol:true,small:true})).filter(p=>!((s.boarded?.[id]||0)&(1<<p.side)))
  if(id===10)for(const p of people)p.label=['Fitter|装配工|裝嵌工','Neighbour|邻居|街坊','Courier|快递员|速遞員'][p.side]
  return special('board',people,id===6?'First bus · tap everyone|首班车，点每位乘客|頭班車，逐個撳':'Last bus · tap everyone|末班车，点每个人|尾班車，逐個撳',id===6?'board':'last')
 }
 if(m===8&&id===9)return special('route',[one('bus','Send last bus|末班车出发|尾班車開車',0)],null,'depart')
 if(m===9&&(id===10||id===11)){
  const side=(s.routes[0]||1)*(id===10?-1:1)
  return special('align',[one('beacon',id===10?'1 / 2|1 / 2|1 / 2':'2 / 2|2 / 2|2 / 2',side*(.55-.32*u),side,id===10?.11:-.12)],'Line up the runway lights|对准跑道灯|對準跑道燈','approach'+id)
 }
 if(m===9&&id===9)return special('beat',[one('beacon','Dock the drone|无人机归位|航拍機埋站',0)],null,'land')
 if(m===10&&id===8&&!s.detour&&!s.link&&s.proof.includes(m)){
  const anonymous=s.record[m]!==1
  return special('endorse',pair(one('badge','Eno|埃诺|埃諾',0,anonymous?1:0),one('audit','Irena|伊雷娜|伊蓮娜',0,anonymous?0:1)),
    anonymous?'Mask the clerk’s name|遮住文员的名字|遮住文員個名':'Add the auditor’s signature|加上审计员的签名|加返核數師簽名','signer')
 }
 if(m===11&&id>=10){
  const side=([10,12,13].includes(id)?-1:1)*(s.routes[0]===1?-1:1)
  return special('gate',[{...one('switch','Lift gate|抬闸|開閘',side*.46,side),stunt:'gate'}],(id-9)+' / 5　'+(id===14?'Last barrier|最后一道闸|最後一道閘':'Gate release|闸门开关|開閘掣'),'gate'+id)
 }
}
