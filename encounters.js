import {relay} from './relays.js'
import {match,combine,perks,markers} from './checks.js'
import {choices,clues} from './story.js'
import {clamp,rand,options,who,stage} from './routes.js'
export const paths=[
 ['Market|市场|街市','Arcade|骑楼|騎樓'],
 ['Underpass|下穿道|隧道','Flyover|高架桥|天橋'],
 ['Cranes|吊机|吊機','Breakwater|防波堤|防波堤'],
 ['Lounge|大堂|大堂','Gallery|长廊|長廊'],
 ['Quiet cars|静音车厢|靜音車廂','Dining cars|餐车|餐車'],
 ['Dry docks|船坞|船塢','Open water|外海|外海'],
 ['Workshop|车间|工場','Stores|仓库|貨倉'],
 ['Rock cut|山道|山路','Ridge|山脊|山脊'],
 ['Shelter|避难所|庇護站','Bus bay|车站|巴士站'],
 ['Valley|山谷|山谷','Cloud bank|云层|雲層'],
 ['Accounts|财务室|會計部','Records|档案室|檔案室'],
 ['Ferry pier|渡轮码头|渡輪碼頭','Freight yard|货场|貨場']
]
const tokens='badge log photo register stub carbon order manifest cassette fax audit stamp'.split(' ')
const pairs='worker:van radio:airplane lifeRing:camera phone:register courier:bag boat:carbon worker:order bus:log luggage:cassette worker:case guard:badge lock:document'.split(' ').map(s=>s.split(':'))
// District events are ordered by scene, with an additional event selected by the lane.
const pool=[
 'answer mark dodge lift gate light catch signal rescue seal scan hush link listen',
 'flash mark brake steer record lockon radio relay signal cool dodge tow repair scan',
 'focus hover buoy lockon rescue beacon record steer relay scan cool film link dodge',
 'card hush lift scan listen catch lamp seal record hide link rescue photo mark',
 'catch door balance lift ticket signal link rescue seal guard listen hush scan secure',
 'tow buoy balance rescue signal rope repair cool steer seal beacon relay light lift',
 'halt gate release rescue light balance record link secure lift listen hush repair scan',
 'brake steer flash clear repair cool signal relay beacon rescue focus tow radio mark',
 'radio lift rescue link signal clear balance guard catch secure seal listen record gate',
 'relay balance focus steer cool signal record light lockon release beacon scan secure radio',
 'card scan seal hush listen record hide link lamp guard mark photo door catch',
 'catch rope balance clear guard gate rescue seal light signal secure relay scan card'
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
export const starts=[1.1,7,14.1,22.2,30.3,38.1,46.7]
export const slot=(t)=>stage(t)*7+starts.findLastIndex(v=>v<=t%54)
export function active(s,assist=false){
 const j=stage(s.t),h=starts.findLastIndex(v=>v<=s.t%54),id=7*j+h,m=s.m
 if(h<0||s.done[id])return null
 const num=rand(s.seed,800+m*76+id),u0=j*54+starts[h],nav=options(s,j)
 let key=pool[m][(j*5+h-(h>1?1:0)+Math.floor(rand(s.seed,20*m+j)*3))%14]
 if(!j&&m===0)key=['answer','route','lift','catch','signal','light','gate'][h]
 if(h===1)key='route'
 if(j===2&&h===2)key='match'
 if(j===1&&h===4)key='proof'
 if(j===3&&h===4)key='choice'
 if(h===3){
   const safe=['rescue signal guard radio clear','radio flash signal steer relay','buoy beacon hover relay cool','lift hush guard link lamp','lift guard radio secure light','buoy rope signal tow beacon','halt release signal clear light','flash radio clear beacon repair','rescue lift radio guard clear','relay beacon signal cool focus','hide listen hush link card','rope guard clear signal gate']
   const fast=['catch record focus link seal','mark lockon relay record cool','focus film lockon record link','scan photo record card seal','scan ticket record catch seal','record balance focus link seal','scan record focus gate seal','focus beacon lockon relay radio','catch listen record link secure','focus record lockon scan secure','scan photo focus record seal','scan catch focus record card']
   key=s.routes[j]<0?safe[m].split(' ')[j]:s.routes[j]>0?fast[m].split(' ')[j]:pool[m][(m+2*j+8)%14]
 }
 if(h===5&&s.link)key='bonus'
 if(h===6&&s.detour)key='second'
 if(h===0&&j>0&&nav.trusted&&nav.weather>.52)key='favour'
 if((m===3||m===10)&&h===2&&j===0)key='hush'
 if((m===3||m===10)&&key==='mark')key='photo'
 if(m===2&&key==='rescue')key='buoy'
 if(m===2&&key==='dodge')key='hover'
 if(m===7&&key==='mark')key='beacon'
 if(m===5&&key==='rescue')key='rope'
 if(m===0&&key==='mark'&&j<3)key='catch'
 if(m===9&&key==='light')key='beacon'
 if(m===5&&key==='light')key='beacon'
 const hand=relay(s,id)
 if(hand)key='handover'
 const type=hand?'double':key==='route'?'fork':find(key)
 const len=hand?((assist||hand.help===1)?6.95:6.05):type==='fork'?4.9:key==='choice'||key==='proof'||key==='match'?6.5:Math.min(h===0?5.4:6,4.95-.115*m+(assist?1.65:0)+(s.focus>0?.65:0)+(type==='double'?.6:0))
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
 if(type==='match')extra=match(m,num>.5,one)
 if(type==='fork')items=[-1,1].filter(k=>k!==nav.closed).map(d=>one(markers[m][(1+d)/2],combine(paths[m][(1+d)/2],perks[(1+d)/2]),.5*d,d))
 if(type==='choice')items=pairs[m].map((n,k)=>one(n,choices[m][k],k?.5:-.5,k))
 if(type==='proof')items=[one(tokens[m],clues[m],x)]
 return {id,j,h,m,type,key,u,items,nav,...extra,good:u>=.46&&u<=.87,precise:Math.abs(u-.66)<.15}
}
export function hitTest(list,x,y,r=52){
 return list.map(a=>({...a,dist:Math.hypot(x-a.x,y-a.y)})).sort((a,b)=>a.dist-b.dist).find(a=>a.dist<=r||Math.abs(a.x-x)<r*1.27&&y>a.y&&y<a.y+r*1.6)
}
const main='Main route|主路|大路'
export function resolve(s,e,item,assist=false){
 let ok=!!item,{id,m,type,key,j,precise}=e,side=item?.side
 const trust=()=>{s.trust[who[m]]++}
 if(ok&&type==='double'&&!s.partial){s.partial=1;if(e.hand)return ['Next step|下一步|下一步','hit'];return ['Again|再点一次|再撳一次','hit']}
 if(ok&&type==='beat'&&!e.good&&!assist){
  if(e.u<.46)return ['Wait for green|等变绿再点|等轉綠先撳','select']
  ok=false
 }
 if(type==='hold')ok=!item
 if(type==='match')ok=!!side
 if(ok&&type==='move'&&e.u<.19&&!assist)return ['Wait for the catch|等靠近再接|等近啲先接','select']
 s.partial=0;s.done[id]=true
 let feedback='Clear|已通过|過咗',fx=precise?'perfect':'hit'
 if(s.focus>0)s.focus--
 if(type==='fork'){
  s.routes[j]=side||0;s.pass=false;s.alarm=false
  if(side===-1)s.guard=Math.min(2,s.guard+1)
  if(side===1)s.focus=3
  return [item?.label||main,'choice']
 }
 if(type==='choice'){
  s.record[m]=side??(m===11?0:2)
  if(s.record[m]===2)return ['Window missed · no pledge|错过机会，未获支持|錯過機會，冇人承諾幫手','miss']
  if(!s.record[m]){s.support++;trust()}else{s.focus=4;s.earned++}
  return [m===11?choices[m][s.record[m]]:s.record[m]===0?'Crew pledge +1|工友支持 +1|工友支持 +1':'Extra record +1|补充记录 +1|額外紀錄 +1','choice']
 }
 if(type==='bonus')s.link=false
 if(!ok){
  s.streak=0;s.miss++
  if(type==='match')return ['No match · copy unverified|未匹配，副本未核实|對唔到，副本未核實','miss']
  if(type==='proof')return ['Copy unverified|副本未核实|副本未核實','miss']
  if(s.shield||s.guard>0){
   if(s.shield)s.shield=false;else s.guard--
   return ['Cover used · no damage|消耗防护，设备无损|用咗保護，裝備冇損傷','near']
  }
  if(type==='hold'){s.alarm=true;s.trust[who[m]]=Math.max(0,s.trust[who[m]]-1);return ['Call overheard|通话被听见|俾人聽到','miss']}
  s.detour=true
  const loss=type==='move'||type==='beat'?7:3
  s.hp=Math.max(1,s.hp-loss)
  return [(type==='move'?'Glancing hit|擦碰|擦撞':'Kit damaged|设备受损|裝備受損').split('|').map(v=>v+' −'+loss).join('|'),'miss']
 }
 s.streak++;s.peak=Math.max(s.peak,s.streak);s.hit++
 if(precise){s.precise++;s.hp=clamp(s.hp+2,0,100)}
 if(e.u>.86&&type!=='hold'){s.near++;fx='near';feedback='Just in time|险些错过|啱啱趕得切'}
 if(s.streak%5===0){s.hp=Math.min(100,s.hp+4);s.link=true}
 switch(type){
 case 'match':s.guard=Math.min(2,s.guard+1);s.pass=true
  if(!s.proof.includes(m)){s.proof.push(m);return ['Match · exhibit recovered|匹配成功，补回证物|對得啱，補返證物','clue']}
  s.focus=3;return ['Match · access granted|核对成功，可以通行|對得啱，可以通行','perfect']
 case 'hold':s.pass=true;trust();return ['Unnoticed|未被发现|冇人發現','perfect']
 case 'proof':if(!s.proof.includes(m))s.proof.push(m);s.earned++;s.focus=4;return ['Evidence saved|证据已保留|留低咗證據','clue']
 case 'double':
   if(e.hand){
     s.detour=false;s.hp=Math.min(100,s.hp+8);s.repair++
     if(e.hand.help===0){s.guard=2;return ['Crew cover ×2|工友防护 ×2|工友保護 ×2','save']}
     if(e.hand.help===1){s.focus=4;return ['Record matched · more time|记录吻合，获得加时|紀錄吻合，有加時','clue']}
     s.pass=true
     return ['Handover complete · kit +8|交接完成，设备 +8|交收完成，裝備 +8','save']
   }
   // Routine double taps repair the kit in the same way as a recovery.
 case 'second':s.hp=Math.min(100,s.hp+(type==='second'?16:8));s.detour=false;s.repair++;return ['Kit restored|设备已修复|整返好喇','save']
 case 'move':s.guard=Math.min(2,s.guard+1);break
 case 'shield':s.shield=true;feedback='Next hit covered|抵挡下次损伤|擋到下一次撞擊';break
 case 'assist':s.rescue++;s.aids++;trust();feedback='Crew trust ↑|工友信任 ↑|工友信任 ↑';break
 case 'route':s.pass=true;s.doors++;return ['Access granted|已获通行|可以通行','door']
 case 'chain':s.link=true;feedback='Backup available|可以备份|可以備份';break
 case 'info':case 'beat':s.focus=3;feedback='More time × 3|时限延长 × 3|加時 × 3';break
 case 'bonus':s.chain++;s.pass=true;s.hp=Math.min(100,s.hp+6);return ['Backup secure|备份完成|備份完成','clue']
 case 'favour':s.guard=2;s.pass=true;s.focus=4;return ['Crew escort|工友护送|工友護送','save']
 }
 return [feedback,fx]
}
