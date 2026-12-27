// Scene objects remain in the world. Telephone, dispatch and document actions
// share a flat reading surface with real, measured touch areas.
import {who,person} from './routes.js?v=36'
export function panel(e){
 if(!e||e.paper||!e.m)return false
 if(e.type==='choice')return ![2,4,5].includes(e.m)
 if(e.type==='match')return e.m!==4
 if(e.type==='move')return e.m===5
 return !['gate','board','bend','belt','fall','align','beat'].includes(e.type)
}
const contexts={
 1:{0:'Signal the lead van|提示前车|提一提前車',4:'Dispatch log · LU 407|调度记录 · LU 407|調度紀錄 · LU 407',9:'Ostra · Safiya|奥斯特拉 · 萨菲娅|奧斯特拉 · 莎菲雅'},
 3:{1:'Incoming call · Vale|韦尔来电|韋爾來電',10:'Front desk · Vale|前台 · 韦尔|前台 · 韋爾',8:'Guest register|住客名册|住客名單'},
 4:{8:'PM 48 · 36-048'},
 5:{0:'Senda · Rescue radio|森达 · 救援频道|森達 · 救援頻道',8:'Patrol boat|巡逻艇|巡邏艇'},
 10:{0:'Incoming call · Vale|韦尔来电|韋爾來電',8:'Audit record|审计文件|核數紀錄',9:'Wage certificate|工资证明|出糧證明'},
 11:{9:'Port desk · U48|申诉处 · U48|申訴處 · U48'}
}
const captions={
 1:['Tell the workers|通知工友|通知工友','Keep a flight log|留存航班记录|留低航班紀錄'],
 3:['Protect his job|保住他的工作|保住佢份工','Save Vale’s entry|保留韦尔的记录|留低韋爾嘅紀錄'],
 6:['Get welders out|疏散焊工|帶焊工走','Keep Vale’s order|保留韦尔的指令|留低韋爾嘅指令'],
 7:['Lead them out|带路撤离|帶佢哋走','Save trip time|保存发车时间|留低開車時間'],
 8:['Keep families together|让家属同车|畀屋企人同車','Record the welder|录下焊工证词|錄低焊工口供'],
 9:['Keep names private|姓名保密|姓名保密','Certify the copy|认证副本|核實副本'],
 10:['Protect his job|保住他的工作|保住佢份工','Identify uploader|注明上传人|寫明邊個上載'],
 11:['Officer only|仅限承办人查看|淨係主任睇到','Immediate hearing · names public|即时听证 · 姓名公开|即時聆訊 · 公開人名']
}
export function display(root,e,s,t){
 const {m,id,items,type}=e
 const key=[m,id,type,s.partial,t(items[0].label),items.length].join('/')
 if(!root.firstChild||root.dataset.key!==key){
  root.dataset.key=key
  const turn=type==='fork',choice=type==='choice',match=type==='match',call=type==='hold',hand=!!e.hand
  const ref=match?[null,'LU 407 · '+t('MAIL|邮车|郵車'),'SOUTH  /  04',null,null,null,'U48   /   36-048',null,t('Families waiting · Lower stop|家属在下站等车|屋企人喺下站等緊'),null,null,t('6 bundles × 8 receipts|6捆 × 8张收据|6扎 × 8張收據')][m]:null
  const actor=m===1?2:who[m]
  const title=choice?person[actor]:turn?'←   '+t('Choose your route|选择路线|揀路')+'   →':ref||contexts[m]?.[id]||'U48'
  const face=choice?'<span class="face" style="background-position:'+actor%2*100+'% '+Math.floor(actor/2)*100+'%"></span>':''
  let body=''
  for(const p of items){
   const [label,perk]=t(p.label).split(/\s+·\s+/)
   let small='',decoration=''
   if(turn){
    decoration='<span class="turn">'+(p.side<0?'↖':'↗')+'</span>'
    small=perk
   }
   if(choice)small=t(captions[m][p.side])
   if(hand)decoration='<span class="step">'+(s.partial?'✓  2':'1')+' / 2</span>'
   if(match&&m===6)decoration='<em class="scan">'+(p.side?t('FARE · 36|车费 · 36|車費 · 36'):'&nbsp;')+'<i>Eno  048</i></em>'
   if(match&&m===2)decoration='<span class="pier">'+t(p.side?'SOUTH|南|南':'NORTH|北|北')+'</span>'
   if(match&&m===11)decoration='<span class="bundle">'+Array.from({length:6},(_,j)=>'<i>'+(j===5&&!p.side?7:8)+'</i>').join('')+'</span>'
   body+='<div class="target" role="button">'+decoration+'<strong>'+(call?t('Answer|接听|聽電話'):turn?label:t(p.label))+'</strong>'+(small?'<small>'+small+'</small>':'')+'</div>'
  }
  root.innerHTML='<section class="dispatch '+type+' m'+m+'"><header>'+face+t(title)+'</header><article>'+body+'</article><div class="paper-clock"><i></i></div></section>'
 }
 root.querySelector('.paper-clock i').style.transform='scaleX('+(1-e.u)+')'
 return [...root.querySelectorAll('.target')].map((el,i)=>{
  const box=el.getBoundingClientRect()
  return {...items[i],box,x:box.left+box.width/2,y:box.top+box.height/2}
 })
}
export function radio(line){
 if(!line)return ''
 const speaker=line.match(/^([^:：]{1,13})[:：]\s*(.*)$/)
 const part=speaker?speaker[2]:line
 const emphasized=part.replace(/(LU 407|U48|36-048|16:20|16:45|806|48|19|04|Vale|韦尔|韋爾)/gi,'<b>$1</b>')
 return '<div>'+(speaker?'<strong>'+speaker[1]+'</strong> ':'')+emphasized+'</div>'
}
// The few turning points that need an explicit result. Ordinary physical
// actions play out on the object and don't issue a second instruction.
const notes={
 1:{0:'LU 407 · That’s our van|LU 407 · 就是它|LU 407 · 就係佢',3:'Driver on the line|已接通司机|駁通咗司機',4:'U48 · Next stop Ostra|U48 · 下一站奥斯特拉|U48 · 下一站奧斯特拉',5:'Flight sent to Safiya|航班已发给萨菲娅|航班傳咗畀莎菲雅'},
 3:{1:'Vale · Finance director|韦尔 · 财务总监|韋爾 · 財務總監',3:'U48 · Seal intact|U48 · 封条完好|U48 · 未拆封',4:'Yan will take the train|阿欣带箱上火车|阿欣帶箱上火車'},
 4:{5:'Next stop · Senda|下一站 · 森达|下一站 · 森達'},
 5:{0:'36 crowns · Fare|36 克朗 · 车费|36 克朗 · 車費',2:'Same serial · 36-048|号码一致 · 36-048|編號一樣 · 36-048',4:'Patrol has the line|巡逻艇接住了|巡邏艇接實咗'},
 7:{1:'Rope secured|绳子系好了|條繩綁好喇',4:'48 fares on record|已登记48笔车费|有齊48筆車費'},
 10:{2:'Vale moved the signatures|韦尔转存了签名|韋爾搬咗啲簽名',3:'Irena signed next morning|伊雷娜翌日签字|伊蓮娜第二朝簽咗名'},
 11:{2:'Case watertight|箱子已密封|封好箱喇',3:'Last receipt · 36-048|最后一张 · 36-048|最後一張 · 36-048'}
}
export function payoff(m,p){return m===11&&p.i===4&&p.j===1?'Filed with a minute to spare|提前一分钟到达|早一分鐘到埗':notes[m]?.[p.serial]}
