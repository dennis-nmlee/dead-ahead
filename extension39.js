import {hearingPair} from './hearing49.js?v=49'
// One new authored shot per chapter. Keep its clock independent of the
// existing motion splines and from the mail case's chain of custody.
import {revealAt} from './cable41.js?v=49'
import {followups} from './lines39.js?v=49'
import {extraWords} from './script39.js?v=48'
export const flights=[2,6,9]
const opening=[0,1,2,4,5,6,7,9,10,11,13,14]
export const atlas=[0,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]
export const newRun=s=>{
 s.phase=flights.includes(s.m)?'lead':'route'
 s.extra=0
 return s
}
export function restoreShot(s,screen){
 if(!s||s.phase)return
 if(screen==='intro')newRun(s)
 else {s.phase=screen==='play'?'route':'done';s.extra=flights.includes(s.m)||s.phase==='done'?30:0}
}
export const auxiliary=s=>s.phase==='lead'||s.phase==='tail'
export const elapsed=s=>s.t+(s.extra||0)
export function transition(s){
 if(s.phase==='route'&&flights.includes(s.m)||s.phase==='tail'){
  s.phase='done'
  return true
 }
 s.phase=s.phase==='lead'?'route':'tail'
 return false
}
const air={
 2:['Mail transfer|邮件转运|郵件轉運','Follow the load from the plane to the pier.|跟着货物从飞机到码头。|跟住批貨，由飛機去到碼頭。','Tap the yellow mail van to follow it|点黄色邮车跟踪邮件|撳黃色郵車跟住佢','Van in sight. Follow it in.|找到邮车了，跟上。|見到郵車，跟實。','Lost it. Climb for a better view.|邮车开过去了。萨菲娅升高搜索。|郵車走咗。莎菲雅飛高啲搵。'],
 6:['Intake hall|进水大厅|入水大堂','The inspection drone can close the spray line remotely.|巡检无人机能遥控关闭喷水阀。|巡查航拍機可以遙控閂水掣。','Tap the red valve to clear the spray|点红色阀门关水|撳紅色閥門閂水','Pressure drops. The low passage is clear.|水压下降，低处通道畅通。|水壓跌咗，可以飛低啲。','The jet forces Irena up over the machinery.|水柱迫使伊雷娜升高飞过机器。|條水柱逼到伊蓮娜飛高越過機器。'],
 9:['Bank square|银行广场|銀行廣場','The courier needs a timestamp on the handover.|信使需要一份有时间记录的交接录像。|信差要段有時間嘅交收片。','Tap the bank clock to sync the camera|点银行大钟，让镜头对时|撳銀行個鐘，同鏡頭對時','Synced. Fly under.|已同步。从下方飞过。|對咗時。飛低啲。','Too late. Go over.|晚了，从上方绕过。|遲咗，飛高啲。']
}
export const hearing={
 title:'Senda  ·  17:43|森达  ·  17:43|森達  ·  17:43',
 action:'What did the painter receive?|油漆工实际拿到了多少钱？附上正确的金额。|髹油師傅實收幾多？附上啱嘅銀碼。',
 options:['36   ·   Bus fare|36   ·   车费|36   ·   車費','4,000   ·   Wages|4,000   ·   工资|4,000   ·   人工'],
 success:'The officer matches the fare to the signature. The copy goes on file.|官员核对了车费和签名，将存根归档。|主任對過車費同簽名，收低張底單。',
 miss:'The clerk reads the faded line aloud. “Thirty-six. Bus fare.”|职员读出褪色的字：“三十六元，车费。”|職員讀出褪色嗰行字：「三十六蚊，車費。」'
}
export function cue39(s){
 const m=s.m,t=s.extra,airborne=flights.includes(m),h=m===11
 const row=airborne?air[m]:h?hearing:followups[m]
 const title=airborne?row[0]:row.title
 const line=(text,a,b,vo)=>({title,text,a,b,vo})
 const speak=(vo,a,b)=>line(extraWords[vo],a,b,vo)
 const [a,b]=airborne?[10,17]:h?[12,18]:[6,18.5]
 if(t<6)return speak(opening[m],0,6)
 if(t<a)return h?speak(15,6,a):line(airborne?row[1]:row.setup,6,a)
 if(t<b&&!s.done[20])return {a,b,title,id:20,note:airborne?row[2]:row.action,options:row.options,type:airborne?'mesh':'detail',fx:'clue'}
 const ok=s.at[20]!=null
 if(h){
  if(t<19.8)return line((hearingPair(s)||row)[ok?'success':'miss'],a,19.8)
  if(t<25.2)return speak(16,19.8,25.2)
  return speak(17,25.2,30)
 }
 if(airborne){
  const reveal=revealAt(s)
  return t<reveal?line(row[ok?3:4],a,reveal):speak(opening[m]+1,reveal,30)
 }
 const exit=Math.min(24.6,Math.max(20.8,(s.at[20]??18.5)+7))
 const closing=!ok&&row.missExit||row.exit
 return t<exit?line(ok?row.success:row.miss,a,exit):line(closing,exit,30)
}
export function act39(s,p){
 if(s.done[20])return false
 s.done[20]=true
 s.kitBefore46=s.hp
 const ok=p?.safe===true
 if(ok){
  s.at[20]=s.extra
  s.hit++
  if(flights.includes(s.m))s.guard++
  else if(s.m===11){
   // The annex replaces a missing carbon copy. It cannot pass as a second
   // exhibit if Pilar already photographed the very same piece of paper.
   if(!s.proof.includes(5)&&s.logs[5]?.annex){s.proof.push(5);s.restored=true}
   s.hp=Math.min(100,s.hp+4)
  }else if([0,3,8,10].includes(s.m))s.trust[[0,1,2,3,0,1,3,2,1,2,3,0][s.m]]++
  else s.hp=Math.min(100,s.hp+4)
 }else s.miss++
 s.followed=ok
 return ok
}
export function step39(s,dt,reading){
 const old=cue39(s)
 const speed=reading&&old.text?.length&&old.id==null&&s.m!==11?.78:1
 s.extra=Math.min(30,s.extra+dt*speed)
 // Resolve a mark before checking expiry, even if a single stalled
 // frame crosses both the end of the spoken line and the deadline.
 if(s.m===11&&!s.done[20]&&s.mark43!=null&&s.extra>=12){
  const now=s.extra
  s.extra=s.answer40=12
  act39(s,{safe:s.mark43===0})
  s.extra=now
 }
 if(!s.done[20]&&s.extra>=(s.phase==='lead'?17:s.m===11?18:18.5))act39(s,null)
}
export const review39=s=>{
 if(!s.phase||!s.extra||(!s.done[20]&&s.extra>=30))return []
 const end=flights.includes(s.m)?17:s.m===11?18:18.5
 const answered=s.done[20]?(s.at[20]??end):Infinity
 const steps=[0,6,answered,...(flights.includes(s.m)?[revealAt(s)]:[]),19.8,23.8,25.2,s.extra].filter(t=>t<=s.extra).sort((a,b)=>a-b)
 const lines=steps.map(extra=>cue39({...s,extra,done:extra<answered?{}:s.done}).text).filter(Boolean)
 // Immediate questions carry their own setup.
 if([0,1,3,4,5,7,8,10].includes(s.m)&&s.extra>=6)lines.splice(1,0,followups[s.m].action)
 return [...new Set(lines)]
}
