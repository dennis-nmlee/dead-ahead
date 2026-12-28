// Chapter clock in seconds. A spoken beat and a live decision are mutually exclusive.
// The same clock drives scenic changes, the camera, actions, audio and checkpoints.
import {begin as legacy,next,read as restore,save,ending} from './state.js?v=36'
import {who,rand} from './routes.js?v=36'
export {save,next,ending}
export const begin=base=>({...legacy(base),edition:37,at:{},path:0})
export function read(){
 const d=restore()
 if(d.current&&d.current.edition!==37&&['intro','play'].includes(d.screen)){
   d.current=begin(d.base[d.current.m]);d.screen='intro'
 }
 return d
}
const action=(a,b,id,note,type='mesh',fx='clue')=>({a,b,id,note,type,fx})
const text=(a,b,line)=>({a,b,line})
const vote=(a,b,prompt,type='choice')=>action(a,b,7,prompt,type,'choice')
export const routeNames={
 2:['Under crane|吊臂下|吊臂底','Over stacks|货柜上|貨櫃頂'],
 6:['Red duct|红色管道|紅色氣槽','Blue duct|蓝色管道|藍色氣槽'],
 9:['Dark balcony|暗露台|暗露台','Awning|雨棚|簷篷']
}
export const brief=[
 'Follow the case. Photograph the number that signed for it.|跟上箱子，拍下签收用的工牌号。|跟實個箱，影低簽收嗰個職員證號碼。',
 'Watch for LU 407. Keep the mail van in sight.|认准 LU 407，别跟丢邮车。|認住 LU 407，咪跟甩架郵車。',
 'Stay with the yellow case until the handoff.|盯住黄箱，直到交接。|睇實黃箱，直至交收。',
 'Find which guest received the company mail.|查出谁收走了公司邮件。|查吓邊個收咗公司啲信。',
 'Find the mail guard and check his bag tag.|找到邮务员，查清邮袋牌号。|搵郵務員，睇清楚郵袋個號碼。',
 'Compare the original receipt with the payroll scan.|对照收据原件和工资系统的扫描件。|對照收據正本同出糧系統份掃描檔。',
 'The mill is flooding. Use the inspection drone’s arm to recover the scan.|厂房进水了。用巡检无人机的机械臂取回扫描记录。|廠房浸緊水。用巡查無人機嘅機械臂攞返掃描紀錄。',
 'Lead the relief coach. Use your mirror in the fog.|引导救援大巴，在雾里留意后视镜。|帶救援旅巴出山，起霧就睇倒後鏡。',
 'Find the waiting family and their bus.|找到候车的一家人和接他们的车。|搵等緊車嗰家人同接佢哋架車。',
 'Hide on the empty balcony. Find the orange courier bike.|躲到无人的阳台，留意橙色速递摩托车。|匿喺冇人嘅露台，留意橙色速遞電單車。',
 'Find who moved the files. Then open the approval.|找出谁转存了文件，再看审批人。|搵出邊個搬檔案，再睇邊個批。',
 'Get the port stamp before six. Silence keeps names private.|六点前取得收件印。不选则保密。|六點前攞收件印。唔揀就保密。'
]
export const takes=[
 [
  text(.1,3.8,'Dispatch: Yan, you collected U48 six minutes ago.|调度：阿欣，你六分钟前就取了 U48。|調度：阿欣，你六分鐘前攞咗 U48。'),
  action(4,8,1,'Tap the yellow case to follow it|点黄箱跟上货车|撳黃箱跟實架車','mesh','shutter'),
  text(8.25,12.1,'Yan: That’s my old badge. I returned it last winter.|阿欣：那是我的旧工牌，去年冬天就交回去了。|阿欣：嗰張係我舊證，上年冬天交咗喇。'),
  action(12.35,17.1,5,'Protect Yan’s licence. Photograph badge 19.|保住阿欣的执照。拍下19号工牌。|保住阿欣個牌。影低19號證。','mesh','shutter'),
  text(17.35,20.7,'Yan: Bellac? Those receipts belong in Senda.|阿欣：贝拉克？收据应该送去森达。|阿欣：貝拉克？啲收據要送去森達㗎。'),
  vote(20.85,25.15,'He slipped! Catch him or film the van|他滑倒了！扶住他或拍下货车|佢跣親！扶佢定影架車','mesh'),
  text(26.25,30,'Pilar: Get in, Yan. We’ll catch that van.|皮拉尔：阿欣，上车。我们追上去。|皮拉爾：阿欣，上車。追得切。')
 ],[
  text(0,3.8,'Yan: Call LU 407. Ask where they’re taking U48.|阿欣：打给 LU 407，问问箱子送去哪儿。|阿欣：打畀 LU 407，問吓個箱送去邊。'),
  action(4,8.6,5,'Dispatch line open. Tap LU 407 to call.|调度已接通。点 LU 407 呼叫司机。|接通咗調度。撳 LU 407 搵司機。'),
  text(8.8,13,'LU 407: Airport. Eno collects it in Ostra. Braking!|LU 407：去机场，埃诺在奥斯特拉取件。我要刹车了！|LU 407：去機場，埃諾喺奧斯特拉收件。收掣喇！'),
  action(13.25,17.75,1,'Tap the brake lights to slow your car|看到刹车灯，点击让自己的车减速|見到煞車燈，撳低幫自己架車減速','mesh','save'),
  text(18,21.5,'Pilar: Safiya surveys Ostra harbour. I’ll call her.|皮拉尔：萨菲娅在奥斯特拉测绘港口。我联系她。|皮拉爾：莎菲雅喺奧斯特拉測量海港。我搵佢。'),
  vote(21.7,26.8,'What should Safiya do first?|萨菲娅先做什么？|莎菲雅先做咩好？'),
  text(27,30,'Safiya: I’ll watch for the mail plane.|萨菲娅：我会留意邮机。|莎菲雅：我會留意郵機。')
 ],[
  text(0,2.9,'Safiya: The clerk’s at the dock.|萨菲娅：文员到码头了。|莎菲雅：文員到咗碼頭。'),
  action(3,7,1,'Choose a line to the pier|选一条路飞往码头|揀條路飛去碼頭','fork','choice'),
  text(7.2,9.85,'Safiya: Yellow case on the launch.|萨菲娅：黄箱在船上。|莎菲雅：黃箱喺船度。'),
  action(10,14.5,5,'Photograph the boat carrying U48|拍下载有 U48 的船|影低載住 U48 嗰隻船','mesh','shutter'),
  text(14.8,17.9,'Control: A wave! Eno’s overboard!|调度：浪把埃诺卷下去了！|控制室：個浪捲咗埃諾落水！'),
  vote(18,23,'Tap the raft to mark it or the boat to film|点筏子标记位置，或点邮船拍照|撳筏仔標位置，或者撳郵船影相','mesh'),
  action(23.8,28.2,10,'Signal the crew to throw Eno a line|点救生筏，示意船员抛绳|撳救生筏，叫船員掟繩','mesh','save')
 ],[
  text(0,3.8,'Clerk: Company mail goes to Vale. Finance director.|前台：公司邮件都送给财务总监韦尔。|前台：公司啲信都交畀財務總監韋爾。'),
  action(4,8.3,1,'Stay quiet. Let Vale’s call ring out.|韦尔来电，保持安静，别接。|韋爾打嚟，唔好聽。','hold','hit'),
  text(8.5,12,'Irena: He took my mail to suite 806.|伊雷娜：他把我的邮件拿到806套房。|伊蓮娜：佢拎咗我封信上806。'),
  action(12.25,17.4,5,'Find suite 806 on the mail cart|点邮件车上的806号格|撳郵件車個806號格'),
  text(17.6,21.5,'Clerk: Vale will fire me if I help you.|前台：韦尔知道我帮你，就会开除我。|前台：韋爾知我幫你，我就冇工做。'),
  vote(21.7,27,'Warn the clerk or copy Vale’s entry?|提醒前台，还是拍下韦尔的记录？|提個職員定影低韋爾個紀錄？'),
  text(27.15,30,'Irena: Yan, meet me at the station.|伊雷娜：阿欣，车站见。|伊蓮娜：阿欣，車站見。')
 ],[
  text(0,4.1,'Yan: I need a witness before I break this seal.|阿欣：拆封前得有人见证。|阿欣：拆封之前要搵人見證。'),
  action(4.4,9,1,'Have the guard check the seal|请邮务员检查封条|請郵務員驗封條'),
  text(9.3,13.15,'Guard: My stamp’s in the mailbag. PM 48.|邮务员：印章在邮袋里，PM 48。|郵務員：個印喺郵袋，PM 48。'),
  action(13.3,17.9,5,'Check the PM 48 mailbag|核对 PM 48 邮袋|對一對 PM 48 郵袋','mesh','stamp'),
  text(18.05,21,'Guard: Hold on! Emergency brake!|邮务员：抓稳，紧急刹车！|郵務員：捉實，急煞車！'),
  vote(21.2,26.5,'Get his signature or stamp it yourself?|请他签字，还是自己盖章？|請佢簽名，定自己蓋印？','mesh'),
  text(26.62,30,'Yan: Case open. Wet originals. The scans lost their headings.|阿欣：开箱了。原件湿了。扫描件缺了标题。|阿欣：開咗箱。正本濕晒，掃描檔冇咗個標題。')
 ],[
  text(0,4,'Pilar: My daughter kept her yellow copy.|皮拉尔：我女儿留着黄色存根。|皮拉爾：我個女留住張黃底單。'),
  action(4.15,8.35,1,'Lift the yellow copy|抽出黄色存根|拎起張黃底單','mesh','clue'),
  text(8.5,11.8,'Yan: Same serial. Look above the signature.|阿欣：编号一样。看签名上面。|阿欣：同一個編號。睇簽名對上。'),
  action(12,17.4,5,'Which line was cut off?|哪一行被裁掉了？|邊行畀人裁走咗？','paper','shutter'),
  text(17.65,21.4,'Pilar: A towline! It’s caught on the papers.|皮拉尔：拖绳勾住文件了！|皮拉爾：條拖纜勾住份文件！'),
  vote(21.7,26.85,'Tow the skiff or free the document pouch?|拖小艇，还是先解开文件袋？|拖小艇，定先解開文件袋？','mesh'),
  text(27,30,'Yan: Irena has the photo.|阿欣：伊雷娜收到照片了。|阿欣：伊蓮娜收到張相。')
 ],[
  text(0,3.3,'Eno: The full scan is in yellow.|埃诺：原始扫描记录在黄箱里。|埃諾：完整掃描紀錄喺黃箱度。'),
  action(3.5,7.5,1,'Choose a way into the mill|选择厂房入口|揀個入口飛入廠','fork','choice'),
  text(7.6,9.85,'Irena: The belt’s still live.|伊雷娜：传送带还带电。|伊蓮娜：輸送帶仲有電。'),
  action(10,14.5,0,'Tap the red breaker to stop the belt|点红色开关停机|撳紅掣停機','mesh','gate'),
  action(16,20.5,5,'Grab the 16:20 case with the arm|用机械臂夹起16:20的箱子|用機械臂夾起16:20嗰箱','mesh','strap'),
  text(20.6,22.9,'Eno: Water’s coming through!|埃诺：水冲进来了！|埃諾：啲水湧緊入嚟！'),
  vote(23,28,'One transmission before the flood|被淹前只能发一条消息|水浸前淨係傳到一次')
 ],[
  text(0,4,'Safiya: The coach is right behind me.|萨菲娅：大巴跟在我后面。|莎菲雅：旅巴跟喺我後面。'),
  action(4.2,8.5,1,'Choose the clear lane past the slide|点没有落石的车道|揀冇落石嗰邊','mesh','bend'),
  text(8.7,13,'Pilar: The depot sent the list. Forty-eight paid 36 each.|皮拉尔：车场发来了名单。48人，每人36元。|皮拉爾：車場傳嚟張單。48個人，每人36蚊。'),
  action(13.25,18.3,5,'Fog ahead. Tap the mirror to signal the coach.|前方有雾。点后视镜给大巴打信号。|前面有霧。撳倒後鏡同旅巴打燈。','mesh','linked'),
  text(18.6,21.95,'Driver: I can’t see the next bend.|司机：我看不清下个弯。|司機：我睇唔清前面個彎。'),
  vote(22.2,27.6,'Use your last signal|最后一次信号，帮谁？|最後一次訊號，幫邊個？')
 ],[
  text(0,4,'Pilar: Last stop. There’s my daughter in yellow.|皮拉尔：最后一站。穿黄衣的是我女儿。|皮拉爾：尾站喇。着黃衫嗰個係我個女。'),
  action(4.3,9,1,'Call the family in yellow to the bus|招呼穿黄衣的一家上车|叫着黃衫嗰家人上車','mesh','boarding'),
  text(9.2,13,'Welder: I signed for bus fare, not my wages.|焊工：我签的是车费。我没领工资。|焊工：我簽收車費，我冇收過人工。'),
  action(13.25,18.4,5,'Save the driver’s radio log|保存司机的通话记录|儲低司機嘅通話紀錄','mesh','save'),
  text(18.6,22,'Daughter: Ask before you use our names.|女儿：公开姓名前，先问问我们。|阿女：開名之前問過我哋先。'),
  vote(22.2,27.8,'Seat the family together or record the crew’s joint statement?|让家人同车，还是录下集体证言？|畀屋企人同車定錄低工友嘅證言？')
 ],[
  text(.15,4.6,'Safiya: Company car below. Hide until it passes.|萨菲娅：公司的车来了，先躲一躲。|莎菲雅：公司架車嚟緊，匿埋先。'),
  action(6,10.5,1,'Hide on the balcony away from the resident.|避开住户，躲到另一边阳台。|避開住客，匿去另一邊露台。','mesh','near'),
  text(10.9,14.8,'Irena: Car’s passing. Look for an orange delivery box.|伊雷娜：车快过去了。找橙色速递箱。|伊蓮娜：架車就走。搵橙色速遞箱。'),
  action(15,19,5,'Tap the orange box to track him|点橙色尾箱，追踪信使|撳橙色尾箱跟實佢','mesh','shutter'),
  text(19.35,21.95,'Safiya: Trees ahead. Taking the river.|萨菲娅：树挡住了。走河道追上他。|莎菲雅：啲樹遮住咗。沿河追返佢。'),
  vote(22.05,27.3,'Where should he leave the register?|登记簿交给谁？|本登記冊交畀邊個？')
 ],[
  text(.1,4.1,'Irena: Eno uploaded cropped signatures at five.|伊雷娜：埃诺五点上传了裁剪过的签名。|伊蓮娜：埃諾五點上載咗裁好嘅簽名。'),
  text(4.35,8.1,'Irena: At six, someone moved them into wages.|伊雷娜：六点，有人把签名转进工资栏。|伊蓮娜：六點，有人搬咗啲簽名入糧單。'),
  action(8.35,13.2,5,'Find the transfer to payroll|找出转入工资表的那一笔|搵出轉入糧單嗰筆','mesh','shutter'),
  text(13.45,16.9,'Irena: Thursday, nine. Who approved it?|伊雷娜：周四九点。谁批准的？|伊蓮娜：星期四九點。邊個批嘅？'),
  action(17,21,0,'Whose rule approved payroll? Open the hidden entry.|谁的规则自动批准了工资？点开隐藏记录。|邊個條規則自動批糧？打開收埋嗰行。','mesh','clue'),
  text(21.2,24.4,'Irena: My signature. My rule attached them.|伊雷娜：是我签的。系统用了我的规则。|伊蓮娜：我簽嘅。系統跟咗我條規則。'),
  vote(24.6,29.6,'Does Eno’s name go on the report?|报告要公开埃诺的姓名吗？|份報告寫唔寫埃諾個名？')
 ],[
  text(0,4,'Officer: At six, I have to let her sail.|申诉员：六点一到我就得放船。|申訴員：六點就要放船。'),
  action(4.25,8.65,1,'Open the gate with the green switch|点绿色开关开闸|撳綠色掣開閘','mesh','gate'),
  text(8.85,13,'Pilar: The originals are dry. We have all 48.|皮拉尔：原件干了，48份都在。|皮拉爾：正本乾晒，齊晒48份。'),
  action(13.3,18,5,'Stamp U48 before six|六点前给 U48 盖章|六點前幫 U48 蓋印','mesh','stamp'),
  text(18.3,22.25,'Yan: Public names could cost Eno his job.|阿欣：公开姓名，埃诺可能丢工作。|阿欣：開名可能令埃諾冇咗份工。'),
  vote(22.5,28,'How should the port file the claim?|以哪种方式申诉？|點樣交申訴書？'),
  text(28.1,30,'Yan: Your signature, please.|阿欣：请签收。|阿欣：唔該簽收。')
 ]
]
export const actions=takes.map(row=>row.filter(e=>e.id!=null))
// A slower reading setting eases in at each radio line. Input windows stay full speed.
export function clockRate(s,enabled){
 if(!enabled)return 1
 const e=current(s)
 if(!e?.line)return 1
 return 1-.35*Math.min(1,(s.t-e.a)/.33,(e.b-s.t)/.33)
}
export function current(s){
 const e=takes[s.m].find(e=>s.t>=e.a&&s.t<e.b&&(!s.done[e.id]||e.line))
 if(!e?.line)return e
 return {...e,line:lineFor(s,e)}
}
export function lineFor(s,e){
 if(s.m===1&&e.a===8.8&&s.at?.[5]==null)return 'Dispatch: Ostra flight. Eno collects it. Watch those brakes!|调度：送去奥斯特拉，埃诺取件。前车刹车了！|調度：送去奧斯特拉，埃諾收件。前面收掣喇！'
 if(s.m===11&&e.a===8.85&&s.at?.[1]==null)return 'Officer: I’ll open up. Bring me the originals.|申诉员：我来开闸。把原件给我。|申訴員：我開閘。畀份正本我。'
 if(s.m===10&&e.a===21.2&&s.at?.[0]==null)return 'Irena: Auto-release. That’s my signature.|伊雷娜：系统自动公开了。这是我的签名。|伊蓮娜：系統自己開咗。係我簽㗎。'
 return e.line
}
export function apply(s,e,p){
 const {id,type}=e,m=s.m,side=p?.side??0,decision=id===7
 const ok=type==='hold'?!p:!!p&&!p.wrong&&p.safe!==false&&(id!==5||side===1)
 s.done[id]=true
 if(ok)s.at[id]=s.t
 if(!m&&ok&&id!==7)s.combat.resolved[id===1?0:1]=1
 if(!m&&id===7&&side===0&&ok)s.helpAt=s.t
 if(id===1||m===1&&id===5){
  let path=0
  if(type==='fork'||m===9||m===7)path=side
  if(m===6&&type==='fork'){
   if(!path)path=-1
   if(path===-1)s.guard=Math.min(2,s.guard+1)
   else {s.extraTime48=s.hp===100;s.hp=Math.min(100,s.hp+7)}
  }
  if(m===9&&!path)path=-1
  else if(ok&&m===1)path=rand(s.seed,m+44)>.5?1:-1
  if(m===1&&id===1)path=s.routes[0]||0
  s.routes=[path];s.path=path
 }else if(!s.routes.length&&m===10)s.routes=[0]
 if(decision){
  s.record[m]=p?side:m===11?0:2
  if(m===11){s.defaultSealed=!p;s.received=s.at[5]!=null}
  if(ok&&side===0){s.trust[who[m]]++;if(m<11)s.support++}
  if(ok&&side===1)s.earned++
 }
 if(ok){
  s.hit++;s.streak++;s.peak=Math.max(s.streak,s.peak)
  if(Math.abs((s.t-e.a)/(e.b-e.a)-.5)<.26)s.precise++
  if(s.t>e.b-.55)s.near++
  if(id===5&&!s.proof.includes(m))s.proof.push(m)
  if(m===0&&id===5)s.plateSet=true
  if(m===2&&id===10){s.ringAt=s.t;s.rescue++;s.guard=Math.min(2,s.guard+1)}
  if(m===8&&id===1){s.passengers=2;s.trust[who[m]]++}
  if(m===11&&id===1)s.doors++
  if(id!==7&&type!=='fork')s.hp=Math.min(100,s.hp+1)
 }else if(!decision&&type!=='fork'){
  s.lastMiss={at:s.t,id,covered:!!(s.shield||s.guard)};s.miss++;s.streak=0
  if(s.shield)s.shield=false
  else if(s.guard)s.guard--
  else s.hp=Math.max(1,s.hp-6)
 }
 return ok
}
export function advance(s,t){
 for(const e of actions[s.m])if(!s.done[e.id]&&t>=e.b){
  s.t=e.b
  apply(s,e,null)
 }
 s.t=Math.min(30,t)
}
