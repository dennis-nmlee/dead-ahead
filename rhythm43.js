// Keep the save coordinates at 30 per shot. Film time is independent of
// the simulation clock while the camera tracks a choice and its aftermath.
const sat=x=>Math.max(0,Math.min(1,x))
const smooth=x=>sat(x)**2*(3-2*sat(x))
export const millRelease=s=>Math.min(28,Math.max(23.7,s.at?.[7]??28))
export function millShot(s){
 const r=millRelease(s),t=s.t
 if(t<=23.65)return {travel:t,age:0}
 const age=Math.max(0,t-r)*6.65/(30-r)
 // Drift past the gallery while the radio is open. Give the worker a
 // moment to turn, then bank through the skylight regardless of response.
 const pan=23.65+.34*(1-Math.exp(-(t-23.65)*2.5))
 const u=sat((age-1.12)/5.53)
 return {travel:pan+(30-pan)*u*u*(1.87-.87*u),age}
}
export function sceneRate(s){
 const {t,m,at}=s
 // Show the guard lose his footing before giving control to the player.
 if(m===0&&t>=20.04&&t<20.86&&s.helpAt==null)return .58
 if(m===0&&s.helpAt!=null&&t<s.helpAt+1.58)return .94
 if(m===1){
  if(at?.[1]!=null&&t<at[1]+1.16)return .9
  if(t>=26.8)return .5
 }
 if(m===2){
  if(t>=29.82)return .068
  if(t>=28.2)return .86
  if(at?.[10]!=null&&t<at[10]+1.38)return .86
 }
 if(m===4&&s.record?.[4]===0&&at?.[7]!=null&&t<at[7]+1.57)return .87
 if(m===6&&s.extraTime48&&t>=10&&t<14.5&&!s.done[0])return .76
 if(m===6&&t>=millRelease(s))return (30-millRelease(s))/6.65
 if(m===9){
  if(t>=29.81)return .075
  if(t>=28.3)return .67
  if(t>=27.3)return .81
  if(t>=19&&t<22.05)return 1-.38*smooth((t-19)/.4)*smooth((22.05-t)/.38)
 }
 return null
}
export function airReply(s){
 const d=s.record?.[s.m],t=s.t
 if(s.m===2&&s.ringAt!=null&&t>=Math.min(29.79,s.ringAt+1.83))
  return 'Eno: I used Yan’s badge. They were shredding the receipts.|埃诺：我用了阿欣的工牌。他们要销毁收据。|埃諾：我用咗阿欣張證。佢哋要碎晒啲單。'
 if(s.m===2&&t>=29.67)
  return s.ringAt!=null?'Eno has the line. He’s safe.|埃诺抓住了绳子，安全了。|埃諾捉實條繩，冇事喇。':'The launch has him. He’s safe.|船员救起了埃诺。|船員救返埃諾喇。'
 if(s.m===6){
  const {age,travel}=millShot(s)
  if(age>.5&&age<3.3)return d===0?'They heard you. They’re moving.|工人听到警报，开始撤离。|佢哋聽到警報，開始走喇。':d===1?'Order saved. The crew see the flood.|指令已存档。工人看见洪水了。|指示存低咗。工友睇到水浸喇。':'The crew see the water rising.|工人发现水位在上升。|工人見到水位升緊。'
  if(travel>27.4&&d===1)return s.at?.[5]!=null?'Case secure. Three welders on the roof.|箱子到手。三名焊工已到屋顶。|攞到箱。三個師傅上咗天台。':'No case. Three welders on the roof.|未取得箱子。三名焊工已到屋顶。|攞唔到箱。三個師傅上咗天台。'
  if(travel>27.4)return s.at?.[5]!=null?'Above the roof. Case secure.|已飞出屋顶，箱子稳了。|飛出天窗，個箱穩陣喇。':'Clear of the roof. No case.|已脱险，未取回箱子。|飛出天窗，攞唔到個箱。'
 }
 if(s.m===9&&t>=29.68)return d===0?'The union has the register.|工会收到登记簿。|工會收到本登記冊。':d===1?'The bank has the register.|银行收到登记簿。|銀行收到本登記冊。':'He keeps the register.|信使暂时保管登记簿。|信差留低本登記冊。'
 return ''
}
