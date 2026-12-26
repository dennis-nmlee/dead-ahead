import {evidence} from './evidence.js?v=36'
import {score,setAction} from './rhythm.js?v=36'
import {relay} from './relays.js?v=36'
import {match,combine,perks,markers} from './checks.js?v=36'
import {choices,clues} from './story.js?v=36'
import {clamp,rand,options,who,stage} from './routes.js?v=36'
export const paths=[
 ['Market|市场|街市','Arcade|骑楼|騎樓'],
 ['Underpass|下穿道|隧道','Flyover|高架桥|天橋'],
 ['Stacks|货柜区|貨櫃區','Quay|码头|碼頭'],
 ['Lounge|大堂|大堂','Gallery|长廊|長廊'],
 ['Quiet cars|静音车厢|靜音車廂','Dining cars|餐车|餐車'],
 ['Dry docks|船坞|船塢','Open water|外海|外海'],
 ['Workshop|车间|工場','Stores|仓库|貨倉'],
 ['Rock cut|山道|山路','Ridge|山脊|山脊'],
 ['Shelter|避难所|庇護站','Bus bay|车站|巴士站'],
 ['Hangar|机库|機庫','Service pit|维修坑|維修坑'],
 ['Accounts|财务室|會計部','Records|档案室|檔案室'],
 ['Ferry pier|渡轮码头|渡輪碼頭','Freight yard|货场|貨場']
]
const tokens='badge log photo ticket stub carbon log manifest radio fax audit stamp'.split(' ')
const pairs='worker:van radio:airplane lifeRing:camera phone:register courier:bag boat:carbon worker:order bus:log seat:cassette commuter:case guard:badge lock:document'.split(' ').map(s=>s.split(':'))
// Opening cue, three route-specific actions, a pressure beat and a late obstacle.
// The story checks and handovers have protected time of their own.
const cuts=[
 'answer lamp gate catch signal light',
 'flash radio dodge lockon brake steer',
 'hover buoy beacon focus relay film',
 'hush lamp card photo listen hide',
 'ticket guard lift catch balance door',
 'buoy tow signal steer balance beacon',
 'halt release gate record link clear',
 'brake flash clear steer signal dodge',
 'radio rescue lift catch guard secure',
 'focus beacon relay lockon hover cool',
 'hush hide card scan listen seal',
 'rope rescue gate catch balance clear'
].map(s=>s.split(' '))
const dict={
 answer:'phone/Answer dispatch|接听调度电话|聽調度電話',
 mark:'camera/Tag the van|标记货车|標記貨車',dodge:'cone/Avoid roadworks|绕开施工区|避開地盤',
 lift:'bag/Lift the bag|提起行李|拎起行李',gate:'gate/Open the gate|打开闸门|開閘',
 light:'lamp/Light the way|照亮前路|照住前面',catch:'ticket/Catch the slip|抓住纸条|捉住張紙',
 signal:'radio/Signal the crew|通知工友|通知工友',rescue:'worker/Help them up|扶人起来|扶佢起身',
 seal:'lock/Seal the file|封好文件|封好份文件',scan:'document/Scan both sides|扫描正反面|掃描兩面',
 hush:'phone/Stay quiet · let it ring|保持安静，别接|保持安靜，唔好聽',
 link:'radio/Connect the call|接通电话|駁通電話',listen:'radio/Tune in|收听消息|收聽消息',
 flash:'panel/Flash headlights|闪大灯|閃大燈',brake:'panel/Brake at the line|到线时刹车|到線先煞車',
 steer:'switch/Switch course|切换路线|轉線',record:'cassette/Save recording|保存录音|儲低錄音',
 lockon:'binoculars/Keep in view|跟住目标|跟實目標',radio:'radio/Call ahead|提前通知|通知前面',
 relay:'antenna/Boost signal|增强信号|加強訊號',cool:'fan/Cool the motor|给电机降温|幫摩打降溫',
 tow:'rope/Attach tow line|系上拖绳|綁拖繩',repair:'toolbox/Repair kit|抢修设备|整返好部機',
 focus:'camera/Focus lens|对焦|對焦',hover:'panel/Steady camera|稳住镜头|穩住鏡頭',
 buoy:'buoy/Mark the channel|标出航道|標出航道',beacon:'beacon/Switch on beacon|启动信标|開訊號燈',
 film:'camera/Film the deck|拍下甲板|影低甲板',card:'badge/Show your pass|出示通行证|出示證件',
 lamp:'switch/Dim the lights|调暗灯光|校暗盞燈',hide:'document/Hide names|遮住姓名|遮住人名',
 photo:'camera/Copy the page|拍下这页|影低呢頁',door:'switch/Unlock door|解锁车门|開門鎖',
 balance:'case/Steady the case|稳住箱子|穩住個箱',ticket:'ticket/Validate ticket|验票|驗飛',
 guard:'guard/Warn the guard|提醒警卫|提警衛',secure:'lock/Fasten latches|扣紧搭扣|扣好兩邊',
 rope:'rope/Catch the line|接住绳索|接實條繩',halt:'switch/Stop belt|停下传送带|停輸送帶',
 release:'switch/Release catch|松开锁扣|鬆開鎖扣',clear:'barrier/Clear the barrier|移开路障|移開路障',
 route:'beacon/Choose a path|选择路线|揀條路',choice:'phone/One chance|只能选一个|只可揀一樣',
 proof:'document/Keep evidence|留下证据|留低證據',second:'toolbox/Salvage the kit|抢救设备|救返套裝備',
 favour:'phone/Accept help|接受帮助|接受幫忙',bonus:'camera/Save a backup|留份备份|留多個副本'
}
const types={
 hold:['hush'],beat:['brake','balance','focus','hover','listen'],double:['seal','secure','scan','repair','cool'],move:['catch','dodge','rope','tow','lockon','lift','buoy'],
 shield:['guard','hide','release','halt','flash','light','lamp'],assist:['rescue','signal','radio','beacon','clear'],route:['card','gate','door','ticket','steer'],info:['record','photo','film','mark','answer'],chain:['link','relay']
}
const find=k=>Object.keys(types).find(n=>types[n].includes(k))||k
export const starts=score[0].map(a=>a[0])
export const slot=(t,m=0)=>score[m].findLast(a=>a[0]<=t&&a[2]>t)?.[1]??-1
// A missed inspection can be salvaged at a kit cost in chapters with a later pickup.
export function active(s,assist=false){
 const m=s.m,row=score[m],pos=row.findLastIndex(a=>a[0]<=s.t&&a[2]>s.t),j=0
 if(pos<0||s.t>30)return null
 const [u0,id]=row[pos],h=id
 if(s.done[id])return null
 const num=rand(s.seed,800+m*76+id),nav=options(s,j)
 const cut=cuts[m],side=s.routes[0]||0
 const recover=s.done[5]&&!s.proof.includes(m)
 const finale=recover?'salvage':s.detour?'second':s.link?'bonus':nav.trusted&&nav.weather>.78?'favour':cut[5]
 const hand=relay(s,id)
 const key=[cut[0],'route',m?'handover':'lift',cut[side+2],'proof','match',cut[4],'choice',finale,'handover'][id]
 const type=hand?'double':key==='route'?'fork':key==='salvage'?'proof':find(key)
 const gap=row[pos][2]-u0
 const extraTime=(assist?.56:0)+(s.focus>0||hand?.help===1?.31:0)
 const len=Math.min(gap-.06, gap*(id===5||id===7?.92:.84)+extraTime+(m===0?.16:0))
 const u=clamp((s.t-u0)/len)
 const [name,label]=(dict[key]||'ticket/Match').split('/'),x=(num-.5)*.92
 const one=(name,label,x,side=0,y=-.065)=>({name,label,x,y,u,side,symbol:['fork','choice','match'].includes(type)})
 let items=[one(name,label,type==='move'?(u-.5)*1.06*(num<.5?-1:1):s.partial?-x:x,0,type==='move'?-.15+.13*Math.sin(Math.PI*u):-.1+.058*Math.sin(u*4+num*3))]
 let extra={}
 if(hand){
  const side=(num<.5?-1:1)*(s.partial?-1:1)
  items=[one(hand.name,hand.label,side*(.43-.12*u),0,s.partial?.055:-.11)]
  extra={hand}
 }
 if(type==='match')extra=evidence(m,num>.5)||match(m,num>.5,one)
 const swapped=[2,3,6,8,11].includes(m)
 if(type==='fork')items=[-1,1].filter(k=>k!==nav.closed).map(d=>one(markers[m][(1+d)/2],combine(paths[m][(1+d)/2],perks[swapped?(1-d)/2:(1+d)/2]),.5*d,d))
 if(type==='choice'){
  const flip=[2,4,5,8,10].includes(m)
  items=pairs[m].map((n,k)=>({...one(n,choices[m][k],(k?.5:-.5)*(flip?-1:1),k),slip:!k&&[0,4].includes(m)}))
  if(flip)items.reverse()
 }
 if(type==='proof'){
   const source=['','','','Pick up mail|取邮件|攞信','Catch ticket|抓住车票|接住張飛','Unfold original|展开原件|打開正本','Save full scan|保存完整扫描|儲低完整掃描','Take list|拿名单|攞名單','Tune bus radio|调到车队频道|較去車隊頻道','Open bank fax|打开传真|打開傳真','Load history|读取记录|開紀錄','Stamp arrival|盖到港章|蓋到港印']
   const label=key==='salvage'?'Recover copy|抢回副本|救返副本':source[m]||clues[m]
   items=[one(tokens[m],label,key==='salvage'||m===4?(u-.5)*1.32:x)]
 }
 const special=setAction(s,id,one,u,num)
 if(special)extra={...special,hand:null}
 if(m===4&&id===8&&recover){
  items=[one('case','Break the seal|拆开封条|拆封',.27)]
  extra.prompt='Recover ticket inside · kit −5|取出箱内车票 · 设备 −5|攞返箱入面張飛 · 裝備 −5'
 }
 if(!m){
   for(const p of items)p.sceneId=id
   if([0,1,8,9].includes(id))extra.paper=true
   if(id===2)extra.prompt='Tap the passerby to sidestep|点撑伞的行人侧身避让|撳揸遮嘅路人避一避'
   if(id===3)extra.prompt='Brake lights! Tap either red light|车停了！点任一红灯|架車停喇！撳其中一盞紅燈'
   if(id===4)extra.prompt='Tap LUMA POST to check their badge log|点 LUMA POST 查工牌记录|撳 LUMA POST 查職員證紀錄'
   if(id===8)items[0].label=recover?'Restore badge · kit −5|恢复工牌记录 · 设备 −5|還原職員證紀錄 · 裝備 −5':key==='second'?'Reconnect|重新连接|駁返線':'Back up the photos|备份照片|備份相片'
 }
 if(id===5&&m===2)extra.items.forEach(item=>{item.x+=Math.sin(u*4)*.13;item.y=.04+.13*Math.cos(u*5+item.side*3)})
 if(id===5&&m===4)extra.items.forEach(item=>item.y=.16-u*u*.38)
 return {id,j,h,m,type,key,u,items,nav,swapped,...extra,good:u>=.46&&u<=.87,precise:Math.abs(u-.66)<.15}
}
export function hitTest(list,x,y,r=52){
 if(list[0]?.box)return list.find(({box:b})=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom)
 return list.map(a=>({...a,dist:Math.hypot(x-a.x,y-a.y)})).sort((a,b)=>a.dist-b.dist).find(a=>a.dist<=r||Math.abs(a.x-x)<r*1.27&&y>a.y&&y<a.y+r*1.6)
}
const main='Main route|主路|大路'
export function resolve(s,e,item,assist=false){
 let ok=!!item,{id,m,type,key,j,precise}=e,side=item?.side
 if(type==='belt'){s.pickup={t:s.t,side};ok=side===1}
 if(type==='gate')s.lift={t:s.t,side:e.items[0].side}
 if(type==='bend'){
   ok=!!item?.safe
   s.lastClear=e.items.find(p=>p.safe).side
   if(ok)s.swerve={t:s.t,side}
 }
 if(type==='board'&&ok){
   s.boarded??={}
   s.boarded[id]=(s.boarded[id]||0)|(1<<side)
   s.passengers=(s.passengers||0)+1
   if(s.boarded[id]!==7)return ['On board|已上车|上咗車','boarding']
 }
 const trust=()=>{s.trust[who[m]]++}
 if(ok&&type==='double'&&!s.partial){s.partial=1;if(e.hand)return ['Next step|下一步|下一步','hit'];return ['Again|再点一次|再撳一次','hit']}
 if(ok&&type==='beat'&&!e.good&&!assist){
  if(e.u<.46)return ['Wait for green|等变绿再点|等轉綠先撳','select']
  ok=false
 }
 if(type==='hold')ok=!item
 if(type==='match'||type==='endorse')ok=!!side
 if(ok&&type==='move'&&e.u<.19&&!assist)return ['Wait for the catch|等靠近再接|等近啲先接','select']
 s.partial=0;s.done[id]=true
 let feedback='Clear|已通过|過咗',fx=precise?'perfect':'hit'
 if(s.focus>0)s.focus--
 if(type==='fork'){
  s.routes[j]=side||0;s.turnTime=s.t;s.pass=false;s.alarm=false
  if(side===(e.swapped?1:-1))s.guard=Math.min(2,s.guard+1)
  if(side===(e.swapped?-1:1))s.focus=3
  return [item?.label||main,'choice']
 }
 if(type==='choice'){
  if(m===0)s.helpAt=s.t
  if(m===11)s.defaultSealed=!item
  s.record[m]=side??(m===11?0:2)
  if(s.defaultSealed)return ['No reply · names stay private|未回应 · 姓名保密|冇回覆 · 人名保密','choice']
  if(s.record[m]===2)return ['Window missed · no pledge|错过机会，未获支持|錯過機會，冇人承諾幫手','miss']
  if(!s.record[m]){if(m<11)s.support++;trust()}else{s.focus=4;s.earned++}
  return [m===11?choices[m][s.record[m]]:s.record[m]===0?'Crew pledge +1|工友支持 +1|工友支持 +1':'Extra record +1|补充记录 +1|額外紀錄 +1','choice']
 }
 if(type==='bonus')s.link=false
 if(m===2&&key==='throw'){
   if(!ok){s.miss++;s.streak=0;return ['Backup boat in position|接应船已到|接應船到咗','near']}
   s.hit++;s.streak++;s.rescue++;s.guard=Math.min(2,s.guard+1)
   s.ringAt=s.t
   return ['Line away|救生圈已抛出|掟咗個救生圈出去','flare']
 }
 if(!ok){
  s.streak=0;s.miss++
  if(!m&&[0,8,9].includes(id)){
    s.detour=true
    return [id===0?'Sent to voicemail|转到语音信箱|轉咗去留言信箱':'No signal|信号中断|斷咗線','near']
  }
  if(type==='match')return [m===1&&!s.done[4]?'Next chance · catch the copy|接住副本可补救|接住副本可以補救':s.proof.includes(m)?'No extra cover|未取得额外防护|攞唔到額外保護':score[m].some(([t,i])=>i===8&&t>s.t)?'Recover your copy later|稍后可补救|陣間可以補救':'Unverified|未核实|未核實','miss']
  if(type==='proof')return [s.proof.includes(m)?'Backup missed · original safe|错过备份，原件无损|錯過備份，正本冇事':!s.done[5]?'Check the next clue|留意下一条线索|留意下個線索':'Copy unverified|副本未核实|副本未核實','miss']
  if(type==='board')return [id===10?'Pilar lends a hand|皮拉尔来帮忙了|皮拉爾嚟幫手':'Next bus for the rest|其余乘客乘下一班车|其他人搭下一班','miss']
  if(type==='gate'&&s.logs[8]?.passengers>=5&&!s.welder){
    s.welder=true
    return ['Welder lifts the gate for you|你帮过的焊工抬起了闸门|你幫過個焊工幫你開閘','gate']
  }
  if(type==='gate')s.forced=(s.forced||0)+1
  if(s.shield||s.guard>0){
   if(s.shield)s.shield=false;else s.guard--
   return ['Cover used · no damage|消耗防护，设备无损|用咗保護，裝備冇損傷','near']
  }
  if(type==='hold'){s.alarm=true;s.trust[who[m]]=Math.max(0,s.trust[who[m]]-1);return ['Call overheard|通话被听见|俾人聽到','miss']}
  s.detour=true
  const loss=({gate:9,bend:12,belt:8,fall:6,beat:7,move:7})[type]||4
  s.hp=Math.max(1,s.hp-loss)
  return [(type==='bend'?'Skid|打滑|跣胎':type==='gate'?'Forced gate|强行过闸|硬闖':type==='belt'?'Lost case|丢失黄箱|跌咗黃箱':type==='move'?'Glancing hit|擦碰|擦撞':'Kit damaged|设备受损|裝備受損').split('|').map(v=>v+' −'+loss).join('|'),'miss']
 }
 s.streak++;s.peak=Math.max(s.peak,s.streak);s.hit++
 if(precise)s.precise++
 if(e.u>.86&&type!=='hold'){s.near++;fx='near';feedback='Just in time|险些错过|啱啱趕得切'}
 if(precise&&s.precise===4)s.hp=Math.min(100,s.hp+2)
 if(!m){
   if(id===0){s.focus=3;return ['Dispatch connected|调度已接通|駁通調度','choice']}
   if(id===2){s.slipAt=s.t;s.guard=Math.min(2,s.guard+1);return ['Slipped past|已避开|避開咗','near']}
   if(id===3){s.guard=Math.min(2,s.guard+1);return ['Back in the crowd|隐入人群|混返入人群','clue']}
   if(id===8&&key!=='salvage'&&type!=='second'){s.guard=Math.min(2,s.guard+1);return ['Backup sent|备份已发送|已傳備份','save']}
 }
 switch(type){
 case 'route':
  if(key==='unseal'){s.guard=1;return ['Witnessed · seal broken|当面拆封|當面拆封','stamp']}
  if(key==='mute'){s.guard=1;return ['Ringer off|已静音|靜咗音','hit']}
  s.pass=true;s.doors++;if(key==='arrival')return ['Stamped|已盖章|蓋好印','stamp'];return ['Access granted|已获通行|可以通行','door']
 case 'align':s.lined=(s.lined||0)+1;s.bank={side,t:s.t};if(s.lined===2)s.guard=1
  return [s.lined===2?'Aligned · cover +1|已对准，防护 +1|對準咗，保護 +1':'Light in sight|看到跑道灯|見到跑道燈','hit']
 case 'endorse':s.guard=1;return ['Countersigned · cover +1|复核成功，防护 +1|覆核完成，保護 +1','stamp']
 case 'gate':s.gates=(s.gates||0)+1;return [s.gates+' / 5　'+(m===11?'Gate up|闸已开|開咗閘':'Clear|畅通|通行'),'gate']
 case 'belt':s.cases=(s.cases||0)+1;s.focus=2;return ['Originals safe|原件已收好|正本收好喇','strap']
 case 'fall':s.guard=1;return ['Caught|接住了|接實咗','strap']
 case 'bend':s.bends=(s.bends||0)+1;return ['Clear of ice|避开冰面|避過結冰路面','perfect']
 case 'board':s.rescue++;trust();return [id===6?'First bus full|首班车已满|頭班車滿座':'Last bus full|末班车已满|尾班車滿座','boarding']
 case 'match':s.pass=true
  if(!s.proof.includes(m)){s.proof.push(m);return ['Exhibit verified|证物已核实|證物核實咗','stamp']}
  s.guard=1;return ['Verified · cover +1|核实成功，防护 +1|核實咗，保護 +1','perfect']
 case 'hold':s.pass=true;trust();return ['Unnoticed|未被发现|冇人發現','perfect']
 case 'proof':
  s.source=true
  if(m>=3&&key!=='salvage'&&!s.done[5]){s.focus=1;return ['Original ready|原件就绪|攞到正本','shutter']}
  if(s.proof.includes(m)){s.guard=1;return ['Backup · cover +1|备份，防护 +1|備份，保護 +1','clue']}
  if(s.done[5]){
    s.hp=Math.max(1,s.hp-5);s.proof.push(m);s.earned++
    return ['Copy recovered · kit −5|副本已追回，设备 −5|救返副本，裝備 −5','clue']
  }
  s.proof.push(m);s.earned++;s.focus=2;return ['Evidence saved|证据已保留|留低咗證據','clue']
 case 'double':
   if(e.hand){
     s.pass=true
     if(e.hand.help===0){s.guard=2;return ['Crew cover ×2|工友防护 ×2|工友保護 ×2','save']}
     if(e.hand.help===1){s.focus=4;return ['Record matched · more time|记录吻合，获得加时|紀錄吻合，有加時','clue']}
     s.pass=true
     return ['Delivered|交接完成|交收完成','save']
   }
   return ['Secured|已固定|扣好喇','strap']
 case 'second':s.hp=Math.min(100,s.hp+7);s.detour=false;s.repair++;return ['Kit restored|设备已修复|整返好喇','save']
 case 'move':if(m===0)s.guard=Math.min(2,s.guard+1);if(key==='throw')return ['Line caught|已抓住救生索|捉到條繩','flare'];break
 case 'shield':s.shield=true;feedback='Next hit covered|抵挡下次损伤|擋到下一次撞擊';break
 case 'assist':s.rescue++;s.aids++;trust();feedback='Help arrived|援助已到|有人嚟幫手喇';break
 case 'chain':s.link=true;feedback='Backup available|可以备份|可以備份';break
 case 'info':case 'beat':
  if(id===9)return [m===9?'Drone docked|无人机已归位|航拍機埋咗站':m===2?'Irena on the line|伊雷娜已接听|伊蓮娜聽咗電話':'Bank notified|已通知银行|通知咗銀行','save']
  s.focus=3;feedback='Longer tap windows|点击时间延长|有多啲時間撳';break
 case 'bonus':s.chain++;s.pass=true;s.guard=1;return ['Backup secure|备份完成|備份完成','clue']
 case 'favour':s.guard=2;s.pass=true;s.focus=4;return ['Crew escort|工友护送|工友護送','save']
 }
 return [feedback,fx]
}
