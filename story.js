// Each line is English | Simplified Chinese | spoken Hong Kong Cantonese.
export const aims = [
 'Courier · Follow the van|快递员 · 跟上货车|速遞員 · 跟實架貨車',
 'Union driver · Catch up with the van|工会司机 · 追上货车|工會司機 · 追上架貨車',
 'Surveyor · Watch the handover at the dock|勘测员 · 盯住码头交接|測量員 · 睇實碼頭交收',
 'Auditor · Find the case in the hotel|审计员 · 在酒店找到箱子|核數師 · 喺酒店搵返箱嘢',
 'Courier · Find a witness to open the case|快递员 · 找人见证开箱|速遞員 · 搵人見證開箱',
 'Union driver · Compare the three receipts|工会司机 · 核对三份收据|工會司機 · 對一對三份收據',
 'Auditor · Check the scanner log|审计员 · 核查扫描记录|核數師 · 查掃描紀錄',
 'Surveyor · Get the depot’s stamped list|勘测员 · 取车场盖章的名单|測量員 · 攞車廠蓋印嘅名單',
 'Union driver · Get the families to school|工会司机 · 把大家送到学校避险|工會司機 · 送大家去學校暫避',
 'Surveyor · Follow the bank courier|勘测员 · 跟上银行信使|測量員 · 跟實銀行信差',
 'Auditor · Trace the signatures in payroll|审计员 · 追查工资表签名的来源|核數師 · 查糧單啲簽名點嚟',
 'Courier · File the claim before six|快递员 · 六点前提交申诉|速遞員 · 六點前交申訴書',
]
export const clues = [
 'Old badge|旧工牌|舊職員證','Van log|行车记录|行車紀錄','Pier photo|泊位照片|泊位相','Delivery slip|送件单|送件單','PM 48 bag tag|PM 48 邮袋标签|PM 48 郵袋牌','Carbon photo|复写联照片|黃色底單相片','Scan times|扫描时间|掃描時間','Coach list|乘车名单|乘車名單','Bus radio log|车队通话记录|車隊通話紀錄','Bank register|银行登记簿|銀行登記冊','Audit trail|操作记录|操作紀錄','Port timestamp|港口时间戳|收件時間',
]
export const choices = [
 ['Help porter|扶搬运工|扶搬運工','Track van|追踪货车|追蹤貨車'],
 ['Warn crew|通知工友|通知工友','Track flight|查看航班|查航班'],
 ['Mark raft|标出救生筏|標出救生筏','Film the case|拍下箱子|影低個箱'],
 ['Warn clerk|提醒前台|提點前台','Copy register|拍登记册|影登記冊'],
 ['Get a witness|请他作证|請佢做證','Save stamp|保住印章|保住個印'],
 ['Tow skiff|拖小艇|拖小艇','Save papers|抢救文件|救文件'],
 ['Alert crew|提醒工人|提工友','Copy order|拍下指令|影低指示'],
 ['Guide coach|引导大巴|幫旅巴帶路','Copy log|复制记录|抄低紀錄'],
 ['Seat together|安排同车|安排同車','Record the crew|录下集体证言|錄低工友嘅證言'],
 ['Union rep|工会代表|工會代表','Bank clerk|银行盖章|銀行蓋印'],
 ['Keep Eno private|为埃诺保密|幫埃諾保密','Name Eno|写出埃诺的名字|寫低埃諾個名'],
 ['Seal names|封存姓名|保密姓名','File in public|公开提交|公開提交'],
]
const chapter = s => {
 const [title,intro,...beats] = s.trim().split('\n')
 const outro=beats.pop()
 return {title, intro, beats, outro}
}
export const story = [
chapter(`
Signed for|有人签收了|有人簽收咗
I’m Yan. The union hired me to take U48 to Senda. It holds 48 unpaid workers’ receipts. That van has my case. Why does dispatch say I’ve already picked it up?|我是阿欣。工会托我把 U48 送到森达。箱里是48名欠薪工人的收据。箱子还在前面车上，调度怎么说我已经取走了？|我係阿欣。工會託我送 U48 去森達。箱入面有48個工友追糧用嘅收據。箱嘢仲喺前面架車度，點解調度話我攞咗？
Yan: There’s the collection van. My case is still on the rack.|阿欣：收件车就在前面，我的箱子还在架子上。|阿欣：收件車喺前面，箱嘢仲喺架上面。
Dispatch: Is that you, Yan? Your case left six minutes ago.|调度：阿欣？你那箱东西六分钟前就取走了。|調度：阿欣？你箱嘢六分鐘前有人攞咗。
Yan: Who signed for it?   Dispatch: You did.|阿欣：谁签收的？　调度：你自己。|阿欣：邊個簽收㗎？　調度：你自己囉。
Yan: Check the badge number.   Dispatch: Nineteen.|阿欣：查查工牌号。　调度：19号。|阿欣：睇吓張證幾多號。　調度：十九號。
Yan: My old badge. I handed it in last winter.|阿欣：那是旧工牌，去年冬天就交回去了。|阿欣：嗰張係舊證，上年冬天交返去㗎喇。
Dispatch: They changed the address, too. A hotel in Bellac.|调度：地址也改了，改成贝拉克的一家酒店。|調度：個地址都改埋，改咗去貝拉克間酒店。
My phone rings. It’s Pilar, the union driver who booked me.|电话响了，是下单的工会司机皮拉尔。|電話響，係落單嗰個工會司機皮拉爾。
Pilar: Forty-eight people rebuilt a ferry. Three months’ work. Still waiting for their wages.|皮拉尔：48个人修了三个月的渡轮，一分钱工资都没拿到。|皮拉爾：48個人整咗三個月渡輪，一毫子人工都未收到。
Yan: And the company?   Pilar: Says they’ve got forty-eight signatures proving they paid.|阿欣：公司怎么说？　皮拉尔：说钱付了，48个人都签了字。|阿欣：公司點講？　皮拉爾：話出咗糧，48個人都簽晒名。
Pilar: We need those original receipts before the port releases the ferry on Sunday.|皮拉尔：周日港口放船前，我们得把收据原件交上去。|皮拉爾：星期日碼頭放船之前，我哋要交齊啲收據正本。
Dispatch: A porter’s down. Your van is still on its collection round.|调度：搬运工滑倒了。你那辆货车还在附近收件。|調度：個搬運工跣低咗。載住箱嘢架貨車仲喺附近收緊件。
Yan: Ask the driver to stop.   Dispatch: He’ll only take orders from badge nineteen.|阿欣：叫他停车。　调度：他只听19号的。|阿欣：叫佢停車。　調度：佢淨係聽十九號支笛。
A message arrives from the old badge account.|旧工牌的账号发来一条消息。|舊證個戶口傳咗個訊息嚟。
“I watched them sign. The company owes them every penny.”|“我亲眼看着他们签字。公司欠的工资，一分都没付。”|「我親眼睇住佢哋簽名。公司啲糧，一個仙都未出。」
Pilar: I’m round the corner. Get in. You can drip on the seats.|皮拉尔：我就在拐角。上车吧，座椅弄湿也没事。|皮拉爾：我喺街角。上車啦，整濕張櫈唔緊要。
Someone used my old badge to send the case to Bellac. Whoever it was, they knew the crew. Pilar wants to catch the van before it leaves Luma.|有人用我的旧工牌把箱子寄往贝拉克。这个人认识那些工人。皮拉尔想在货车出城前追上它。|有人用我張舊證寄咗箱嘢去貝拉克。呢個人識嗰班工友。皮拉爾想趁架貨車未出城追上佢。
`),
chapter(`
The last collection|最后一趟收件|最後一轉收件
I’m Pilar. My daughter painted the ferry. She’s one of the 48. With proof, the port can hold the ship until the yard pays. Once it sails on Sunday, we lose that chance.|我是皮拉尔。女儿给那艘渡轮刷漆，也是被欠薪的48人之一。有证据，港口就能扣船，直到船厂付清工资。周日船一开就晚了。|我係皮拉爾。我個女幫隻船髹油，都係畀人欠薪嗰48人之一。有證據，碼頭就可以扣船扣到船廠出糧為止。星期日隻船一走就太遲喇。
Pilar: Belt on. Only one of these dents is mine.|皮拉尔：系好安全带。车上这么多坑，只有一个是我撞的。|皮拉爾：扣好安全帶。架車咁多凹痕，得一個係我撞㗎。
Yan: The van’s heading for the freight terminal. That’s the airport road.|阿欣：货车上了机场路，正往货运站开。|阿欣：貨車上咗機場路，去緊貨運站。
Pilar: I’ll call the driver. Everybody in town has borrowed my jumper cables.|皮拉尔：我来打给司机。城里的司机都借过我的搭电线。|皮拉爾：等我打畀個司機。成個城啲司機都借過我嗰對過江龍。
Driver: Pilar? It’s a sealed transfer. I can’t just give you the case.|司机：皮拉尔？这是密封转运件，我不能随便交给你。|司機：皮拉爾？件貨封咗轉運㗎，我唔可以就咁畀你。
Yan: Read us the first stop.   Driver: Ostra. The hotel’s the second stop.|阿欣：第一站是哪儿？　司机：奥斯特拉。酒店是第二站。|阿欣：第一站去邊？　司機：奧斯特拉。酒店係第二站。
Pilar: Ostra’s where they rebuilt the ferry. Who’s meeting the shipment there?|皮拉尔：修船的地方就在奥斯特拉。谁在那儿接货？|皮拉爾：隻船喺奧斯特拉整㗎。邊個喺嗰邊接貨？
Driver: A payroll clerk called Eno. He’s due to take it on to Bellac.|司机：一个叫埃诺的工资文员。他会押送到贝拉克。|司機：個出糧文員叫埃諾，佢會跟埋件貨去貝拉克。
Pilar: Eno handed out the forms. My daughter would remember his face.|皮拉尔：表就是埃诺发的。我女儿认得他。|皮拉爾：啲表係埃諾派㗎。我個女認得佢。
Yan: Payroll ran our badge returns last winter. He could have kept mine.|阿欣：去年冬天是工资组回收工牌的。他有机会留下我的。|阿欣：上年冬天係出糧嗰組收返啲證。佢有機會留低我嗰張。
Driver: The case goes on the next mail flight. I’m due at the gate.|司机：箱子赶下一班邮运飞机。我要进闸了。|司機：箱嘢要趕下一班郵機。我入閘喇。
Pilar: Call the crew or check the flight? We’re about to lose reception.|皮拉尔：通知工友还是先查航班？这里快没信号了。|皮拉爾：通知工友定查航班先？就快收唔到喇。
Pilar: We can’t follow him airside. Yan, book yourself a train to Bellac.|皮拉尔：机场里面我们进不去。阿欣，你坐火车去贝拉克。|皮拉爾：機場入面我哋入唔到。阿欣，你搭火車去貝拉克。
I call Safiya. She flies a survey drone over Ostra’s docks.|我拨通萨菲娅的电话。她用无人机勘测奥斯特拉的码头。|我打畀莎菲雅。佢喺奧斯特拉碼頭用航拍機做測量。
Safiya: The mail plane lands by the water. I’ll watch the transfer.|萨菲娅：邮机在水边降落。交接的时候我帮你盯着。|莎菲雅：郵機喺水邊降落。交收嗰陣我幫你睇住。
Pilar: I’ll head home to Senda. Call if he so much as sneezes.|皮拉尔：我先回森达。他打个喷嚏也要告诉我。|皮拉爾：我返森達先。佢打個乞嗤都要話我知。
The case leaves Luma by air. Yan takes the direct train to Bellac. In Ostra, Safiya will follow the case from the airstrip to the pier.|箱子从卢马空运出去。阿欣坐直达列车赶往贝拉克。萨菲娅会在奥斯特拉从机场跟到码头。|個箱由盧馬空運出去。阿欣坐直通車去貝拉克。莎菲雅會喺奧斯特拉由機場跟到碼頭。
`),
chapter(`
The pier transfer|码头转运|碼頭轉運
I’m Safiya, the harbour surveyor. Pilar’s mail plane just landed in Ostra. Eno, the payroll clerk, is moving U48 onto the boat for Bellac. My drone can follow him through the stacks.|我是港口测量员萨菲娅。皮拉尔追踪的邮机刚到奥斯特拉。工资文员埃诺在把 U48 搬上去贝拉克的船。我用无人机跟着他穿过货柜区。|我係港口測量員莎菲雅。皮拉爾追住架郵機啱啱到奧斯特拉。出糧部文員埃諾搬緊 U48 上船去貝拉克。我用航拍機跟佢穿過貨櫃場。
Safiya: Ostra control, survey flight over the mail dock. How’s the wind?|萨菲娅：奥斯特拉调度，勘测机飞过邮运码头。风怎么样？|莎菲雅：奧斯特拉控制室，測量機飛過郵運碼頭。風勢點？
Control: Gusts from the south. The storm’s turning inland.|调度：南面有阵风。风暴正往内陆移。|控制室：南面有陣風。個風暴吹緊入內陸。
Pilar sends me a staff photo of Eno. An excellent moustache.|皮拉尔发来埃诺的证件照。胡子修得真精神。|皮拉爾傳咗埃諾張證件相嚟。兩撇鬚修得幾靚。
Safiya: Got him. He’s putting the case on a Bellac mail launch.|萨菲娅：找到他了。他正把箱子搬上去贝拉克的邮船。|莎菲雅：搵到佢喇。佢搬緊箱嘢上去貝拉克隻郵船。
He goes back to the plane for his coat.|他折回飞机那边拿外套。|佢行返去架飛機度攞外套。
A wave lifts the pontoon. For a second I can see under it.|一个浪头掀起浮桥。有那么一秒，我看到了桥底。|一個浪湧起道浮橋。有一秒我望到橋底。
Safiya: Man overboard! Mail dock, south end. Send the rescue boat.|萨菲娅：有人落水！邮运码头南端。快派救援艇！|莎菲雅：有人跌咗落水！郵運碼頭南面。快啲派救援艇！
Control: Boat on the way. We’ve thrown him a raft.|调度：艇已出发。我们给他抛了救生筏。|控制室：隻艇出咗發。我哋拋咗隻救生筏畀佢。
The mail launch pulls away. Eno’s case is aboard. He isn’t.|邮船离岸了。埃诺的箱子在船上，人没上去。|郵船離岸喇。箱嘢上咗船，埃諾冇上到。
Control: We can see the raft. A position marker would help.|调度：看见救生筏了。能标出位置就更好。|控制室：見到隻救生筏。標到個位就最好。
Safiya: The deckhand’s moving that case. I can only keep one in frame.|萨菲娅：水手在搬箱子。镜头只能跟一个。|莎菲雅：水手搬緊箱嘢。個鏡頭淨係跟到一邊。
Control: We’ve got him. Cold, cross, asking for a phone.|调度：人救上来了。冷得直冒火，开口就要电话。|控制室：救起咗。凍到發火，一開口就話要打電話。
Eno: I booked the van with that badge. Payroll had ordered the originals shredded.|埃诺：我用旧工牌叫了货车。工资组已经下令销毁原件。|埃諾：我用張舊證叫咗貨車。出糧嗰組落咗令要碎晒啲正本。
Eno: They can recall company deliveries. They can’t recall the public mail.|埃诺：公司能召回内部递送的文件，进了邮局就管不着了。|埃諾：公司可以叫停內部派件，寄咗去郵局佢哋就管唔到。
Eno: Tell Irena at the hotel. I put her name on the case.|埃诺：通知酒店里的伊雷娜。箱子上写的是她的名字。|埃諾：通知酒店嗰個伊蓮娜。箱面寫咗佢個名。
Eno used Yan’s old badge to save the 48 workers’ receipts from the shredder. The case is headed for Bellac by public mail. He asks me to call Irena at the hotel.|埃诺用了阿欣的旧工牌，保住了48名工人即将被销毁的收据。箱子已改走邮政送往贝拉克。他让我联系酒店里的伊雷娜。|埃諾用阿欣張舊證，救返48個工友嗰疊差啲畀人碎咗嘅收據。箱嘢改由郵局送去貝拉克。佢叫我搵喺酒店嘅伊蓮娜。
`),
chapter(`
A guest by that name|同名住客|同名住客
I’m Irena, the ferry company’s payroll auditor. Eno used to bring me tea whenever he’d made a mistake. Tonight he’s sent me forty-eight receipts. The hotel says my company has already collected them.|我是伊雷娜，渡轮公司的薪资审计员。以前埃诺犯了错就给我泡茶。今晚他送来48张收据。酒店说，公司已经取走了。|我係伊蓮娜，幫渡輪公司核數，專睇糧單。埃諾以前一做錯嘢就沖茶畀我。今晚佢寄咗48張收據嚟。酒店話公司已經攞咗。
Irena: Which room signed for my post?   Reception: The company suite.|伊雷娜：哪个房间签收了我的邮件？　前台：公司的套房。|伊蓮娜：邊間房簽收咗我件郵件？　前台：公司間套房。
Irena: I’m in a single. They won’t even pay for breakfast.|伊雷娜：我住单人间。公司连早餐都不肯报销。|伊蓮娜：我住單人房。公司連早餐都唔肯畀。
Reception: The suite takes all company mail. Our night clerk has the key.|前台：公司邮件全送到套房。钥匙在夜班同事那儿。|前台：公司啲信全部送去套房。夜更嗰位有鎖匙。
My reading glasses were on my head. I’ve been looking for them all day.|老花镜就在我头顶。我找了它一整天。|副老花眼鏡喺頭頂。我搵咗成日。
Irena: Who booked the suite?   Reception: Your finance director, Mr Vale.|伊雷娜：谁订的套房？　前台：你们的财务总监，韦尔先生。|伊蓮娜：間套房邊個訂㗎？　前台：你哋財務總監韋爾先生。
Vale signed my last review. “Takes too long checking small sums.”|韦尔给我上次考评写的是“核对小额款项耗时太长”。|上次考績韋爾寫我「對細數嘥太多時間」。
Eno calls back. He’s borrowed a hospital phone.|埃诺借了医院的电话回拨过来。|埃諾借咗醫院個電話打返嚟。
Eno: Compare the paper to Thursday’s scans. Start at the top.|埃诺：拿原件跟周四的扫描件对一对。先看最上面。|埃諾：攞啲正本同星期四嘅掃描檔對一對。由最頂睇起。
I remember every signature on Thursday’s scans.|周四那批扫描件，每个签名我都记得。|星期四嗰批掃描檔，每個簽名我都記得。
Night clerk: The suite’s empty. Your director asked me to bin the mail.|夜班前台：套房没人。你们总监让我把邮件扔了。|夜更前台：間套房冇人。你哋總監叫我掉晒啲信。
Vale’s calling reception. A warning could save the clerk his job.|韦尔打来电话。提个醒也许能保住前台的饭碗。|韋爾打緊嚟。提一提個前台，可能保得住佢份工。
Night clerk: Yours is still sealed. Sign here and take it.|夜班前台：你的还没拆。签个字就可以拿走。|夜更前台：你件仲未拆。簽個名就攞得。
Yan calls from the station. Safiya gave her my number.|阿欣从车站打来。萨菲娅给了她我的号码。|阿欣喺車站打嚟。莎菲雅畀咗我個電話佢。
Yan: Break that seal alone and the port can reject every page.|阿欣：你要是独自拆封，港口有权整箱拒收。|阿欣：你自己開封，碼頭可以成箱唔收。
Irena: Then we’ll open it with a port witness. I’ll send you the scans.|伊雷娜：那就找港口见证人一起开。我把扫描件发给你。|伊蓮娜：咁就搵碼頭見證人一齊開。我傳啲掃描檔畀你。
I sign the case over to Yan at the station. The morning train carries a port mail guard who can witness the opening. I’ll go to Ostra and check the scanning room myself.|我在车站签字把箱子交给阿欣。早班车上有港口邮务员，可以见证开箱。我要去奥斯特拉，亲自查扫描室。|我喺車站簽名交咗箱嘢畀阿欣。朝早班車有碼頭郵務員，可以見證開箱。我要去奧斯特拉，親自查間掃描室。
`),
chapter(`
The short page|短了一截|短咗一截
Saturday. I’ve got the case and Irena’s scans. The mail guard is up ahead. I need him to witness the opening before we get off at the island station outside Senda.|周六。我是阿欣，箱子和扫描件都在我手里。邮务员在前面的车厢。到森达外海的岛站下车前，我得请他见证开箱。|星期六。我係阿欣，箱嘢同啲掃描檔都喺我度。郵務員喺前面嗰卡車廂。去到森達對開個島站落車之前，要搵佢見證開箱。
Yan: Finally. A roof that moves with me.|阿欣：终于有个能跟着我走的屋顶了。|阿欣：終於有個頂跟住我行喇。
Pilar: My girl found her copy of whatever she signed. It’s at our flat.|皮拉尔：我女儿找到她签过的那张存根了，在我们家。|皮拉爾：我個女搵到佢簽過嗰張底單，喺屋企。
Yan: Bring it to the island station. We’ll compare all three.|阿欣：带到岛站吧。三份一起对。|阿欣：帶埋去島站。三份一齊對。
A ticket inspector checks the case into my name.|查票员把箱子登记在我的名下。|查票員將箱嘢登記喺我名下。
Inspector: There’s already a courier named Yan on yesterday’s freight bill.|查票员：昨天货单上就有个叫阿欣的快递员。|查票員：尋日張貨單已經有個速遞員叫阿欣。
Yan: Yes. I’d like to report my old badge missing.|阿欣：是的。我要挂失旧工牌。|阿欣：係。我要報失張舊證。
Inspector: They’ll suspend your licence if the misuse goes on public record.|查票员：冒用记录一公开，你的执照就会被停。|查票員：張證畀人冒用嘅紀錄一公開，你就會畀人停牌。
Yan: Give me a receipt for the report. I’m collecting them.|阿欣：报失回执给我一张。我最近收集这个。|阿欣：畀張報失收據我。我最近儲緊收據。
The mail guard comes through with his canvas bag. The brakes bite.|邮务员提着帆布袋走过来。列车猛一刹车。|郵務員挽住帆布袋行過嚟。架車突然急煞。
He grabs a strap. His bag slides off the scale.|他抓稳吊环，邮袋从秤上滑落。|佢捉實吊環，郵袋由個磅跣落嚟。
Guard: The ink’s running. I can sign as witness, or you can get my stamp.|邮务员：墨要化了。我能签名作证，或者你去拿印章。|郵務員：啲墨就化喇。我可以簽名做證，或者你去攞個印。
Guard: Seal intact. Both of us present. Go ahead.|邮务员：封条完好，两人在场。开吧。|郵務員：封條冇爛，兩個人都喺度。開得。
The top sheet is damp. The ink has bled across the heading.|最上面那张受了潮。抬头的墨水晕开了。|面頭嗰張濕咗，個標題啲墨化晒。
Yan: Each scan ends at a fold. There’s paper above it.|阿欣：扫描件到折痕就没了。上面还有一截纸。|阿欣：掃描檔去到條摺痕就冇咗。上面仲有截紙。
Guard: Forty-eight sheets, all folded the same way. Put that in the record.|邮务员：48张，折法都一样。记下来。|郵務員：四十八張，全部咁摺。記低佢。
The signatures match. Every scan is missing the same strip of paper. The wet sheets are stuck together, so we leave them for a conservator. Pilar’s bringing a dry copy by boat.|签名都对得上。扫描件全都少了同一截。湿纸粘在一起，得留给修复师处理。皮拉尔会乘船带来一张干的存根。|簽名全部啱。掃描檔張張都少咗同一截。啲濕紙黐埋一嚿，要留畀修復師處理。皮拉爾會搭船帶張乾嘅底單嚟。
`),
chapter(`
Thirty-six|三十六|三十六
I’ve picked up Yan at the island station. I steer the union launch back to Senda. The wave that knocked Eno over soaked the case through a split seam. My daughter’s yellow copy is dry enough to read.|我是皮拉尔，刚从岛站接上阿欣，正开工会的船回森达。冲走埃诺的浪也从箱子的裂缝里灌了进去。我女儿那张黄色存根还能看清。|我係皮拉爾，啱啱喺島站接咗阿欣，揸緊工會隻船返森達。沖走埃諾嗰個浪，啲水由條裂縫湧咗入箱。我個女張黃色底單仲睇得清。
Pilar: Read the top line, Yan. My glasses are somewhere in the harbour.|皮拉尔：阿欣，念念第一行。我的眼镜掉海里了。|皮拉爾：阿欣，讀吓第一行。我副眼鏡跌咗落海。
Yan: “Storm transfer. Travel advance. Thirty-six crowns.”|阿欣：“风暴转移。预付车费。三十六元。”|阿欣：「風暴撤離。預支車費。三十六蚊。」
Pilar: Thirty-six? That’s a coach fare up to Miren.|皮拉尔：三十六？那是坐大巴去米伦的票价。|皮拉爾：三十六？咪就係搭旅巴去米倫嘅車錢。
Last week the yard moved the workers uphill, ahead of the storm.|上周为躲风暴，船厂把工人转移到了山上。|上星期為咗避風，船廠將班工友送咗上山。
Pilar: I drove the first coach. Everyone got an envelope of fare money.|皮拉尔：第一辆大巴是我开的。每人都领了一个装车费的信封。|皮拉爾：頭架旅巴係我揸嘅。個個都收到個裝車錢嘅信封。
Yan: Same serial number as the company scan. Same little ink blot.|阿欣：编号和公司扫描件一样。连那滴墨点都一样。|阿欣：個編號同公司份掃描檔一樣。連粒墨點都一樣。
The scan shows only a signature and the words “received in full.”|扫描件只露出签名和“已全额收到”几个字。|掃描檔淨係見到簽名同「全數收妥」四隻字。
Pilar: They signed for the fare. Somebody used that to clear three months’ wages.|皮拉尔：他们签收的是车费。有人拿它抵掉了三个月的工资。|皮拉爾：佢哋簽收嘅係車錢。有人攞嚟當出咗三個月糧。
Yan photographs both versions together and sends them to Irena.|阿欣把两份文件放在一起拍给伊雷娜。|阿欣擺埋兩份文件一齊，影畀伊蓮娜。
A skiff’s engine cuts out. The line they throw us loops around the document pouch on the cleat.|小艇熄火了。抛来的缆绳缠住了系在缆桩上的文件袋。|小艇死火，拋過嚟條纜繞住咗繫喺纜樁嘅文件袋。
Yan: I’ve got the case. That bag holds the yellow copy.|阿欣：箱子在我这儿。袋里装着黄色存根。|阿欣：箱嘢喺我度。個袋裝住張黃色底單。
Pilar: The harbour patrol can take over from here.|皮拉尔：港口巡逻艇来接手了。|皮拉爾：水警嚟接手喇。
Irena: Your photo explains one signature. We need to account for the other forty-seven.|伊雷娜：照片解释了一个签名。还得查清另外47个。|伊蓮娜：張相解釋到一個簽名。仲有47個要查。
Pilar: The coach company keeps a list in Miren. I’ll go up tonight.|皮拉尔：米伦的车行存着名单。我今晚就上山。|皮拉爾：米倫間車行有名單。我今晚就上山。
Yan: I’ll stay in Senda. Someone has to get these pages apart.|阿欣：我留在森达。总得有人把这些纸分开。|阿欣：我留喺森達。總要有人幫手分開啲紙。
My girl signed for thirty-six crowns. Her pay slip says she received four thousand. I ask Safiya to find that coach list while I collect the evacuation bus. In Ostra, Irena goes looking for whoever cut the scans.|我女儿签收了36元，工资单却写着实收四千。我去取疏散巴士，请萨菲娅先找乘车名单。在奥斯特拉，伊雷娜要查出是谁裁了图。|我個女簽收咗36蚊，張糧單就寫實收四千。我去攞架疏散巴士，請莎菲雅幫手搵乘車名單。喺奧斯特拉，伊蓮娜要查邊個裁咗啲圖。
`),
chapter(`
The top drawer|最上面的抽屉|最頂嗰格
The receipts are in Senda. I’m flying a drone into the flooded mill for a different case. The scanner log inside will show who ordered the crop.|收据在森达。我正操控无人机，去水淹的工厂找另一个箱子。里面的扫描记录能查出谁下令裁掉文件。|收據喺森達。我而家遙控航拍機飛入浸咗水嘅工場，去搵另一個箱。睇入面嘅掃描紀錄，就知邊個落令裁走啲字。
Irena: Eno, I’ve got the office camera. Where’s the scanner log?|伊雷娜：埃诺，我能看到办公室监控了。扫描记录在哪？|伊蓮娜：埃諾，睇到辦公室個鏡頭喇。掃描紀錄喺邊？
Eno: Top drawer. Behind the birthday cards.|埃诺：最上面的抽屉。生日卡后面。|埃諾：最頂嗰格櫃桶，生日卡後面。
A card from the welders. Forty-eight little drawings of Eno’s moustache.|焊工送的卡片上，画了48对埃诺的小胡子。|焊工送嗰張卡，畫咗48對埃諾嘅八字鬚。
Wednesday, 16:20. Forty-eight travel receipts scanned in full.|周三下午4时20分。完整扫描了48张车费收据。|星期三下晝四點二。48張車費收據，張張都掃足。
Wednesday, 16:45. Same batch. This time, signatures only.|周三下午4时45分。同一批文件，这次只扫签名。|星期三下晝四點九。同一批，今次淨係掃簽名。
Irena: Both jobs are under your name.|伊雷娜：两次都是你操作的。|伊蓮娜：兩次都係你個名。
Eno: Vale wanted samples for a bank check. I believed him.|埃诺：韦尔说银行核对笔迹，要签名样本。我信了。|埃諾：韋爾話銀行要簽名樣本對筆跡。我信咗佢。
Eno: Yesterday I saw those samples attached to the wage report.|埃诺：昨天才看到，那些样本被附在了工资报告上。|埃諾：尋日我先見到，啲樣本夾咗喺份出糧報告度。
Irena: That’s when you used the badge.   Eno: Yes.|伊雷娜：所以你用了工牌。　埃诺：是。|伊蓮娜：所以你用咗張證。　埃諾：係。
The flood alarm sounds downstairs. The scanner’s about to lose power.|楼下响起水浸警报。扫描仪快断电了。|樓下響水浸警報。部掃描機就快冇電。
A few welders still have their ear protectors on.|几个焊工还戴着隔音耳罩。|有幾個焊工仲戴住隔音耳罩。
The shift chief counts everyone out. The last welder has water in both boots.|班长清点完人数，全员撤出。最后一个焊工的靴子里灌满了水。|管工點齊人，全部出晒嚟。最後嗰個焊工兩隻水靴都入晒水。
Eno: The bank’s branch in Varda has my first batch. The full pages.|埃诺：瓦尔达的银行分行收过第一批。整页的。|埃諾：華達間銀行分行收過第一批。成張紙嗰批。
Irena: Send me the date. I’ll ask the bank to hold the file.|伊雷娜：发我日期。我请银行保留档案。|伊蓮娜：傳個日期畀我。我請銀行留起份檔案。
Eno: Will they blame me?   Irena: I signed off on it too.|埃诺：他们会怪我吗？　伊雷娜：别忘了，我也签过字。|埃諾：會唔會入我數？　伊蓮娜：我都有份簽名㗎。
Vale ordered the crop. Eno sent it. Who approved those signatures as wages? The bank in Varda still has every full page.|韦尔要求裁图，埃诺上传。谁批准把这些签名当工资凭证？瓦尔达的银行还留着完整文件。|韋爾叫人裁圖，埃諾上載。邊個批咗當出糧證明？華達間銀行仲有齊成頁嘅正本。
`),
chapter(`
The high road|山路|山路
Mum just called from behind Ostra’s flood wall. Water’s up to the doorstep. I’m checking the mountain road so Pilar can get a coach to the families and collect their signed list.|妈妈刚从奥斯特拉防洪墙后打来电话，水已经到门口。我得探明山路，让皮拉尔开车去接家属，拿到签名名单。|阿媽喺奧斯特拉防洪牆後面打嚟，水浸到門口。我要睇清楚條山路，等皮拉爾可以開車去接家屬，攞埋簽名名單。
Safiya: Mirrors checked, Pilar. Both of them.|萨菲娅：后视镜看过了，皮拉尔。左右都看了。|莎菲雅：皮拉爾，望咗倒後鏡喇。兩邊都望咗。
Pilar: Good. Now look at the mountain.|皮拉尔：很好。现在看看山。|皮拉爾：好。依家望吓座山。
Water’s running across the road. It came down as snow an hour ago.|水横过路面。一小时前落下来的还是雪。|水流過條路。一個鐘頭前落嘅仲係雪。
The coach depot sends its booking sheet to my dashboard.|车场把订座表发到我的车载屏幕。|車廠傳咗張訂位表嚟我架車度。
Safiya: Forty-eight fares last week. Thirty-six each. Departure point, Ostra yard.|萨菲娅：上周48张票，每张36元。上车点是奥斯特拉船厂。|莎菲雅：上星期48張飛，每張36蚊。喺奧斯特拉船廠上車。
Pilar: I’ll bet the bank has all those numbers on its fare claims.|皮拉尔：我敢打赌，银行手上有每一张的票号。|皮拉爾：我敢講，銀行有齊晒啲飛號碼。
The depot manager calls again. This time he wants a favour.|车场经理又打过来，这次想请我帮忙。|車廠經理又打嚟，今次想我幫個忙。
Manager: The hostel’s on the slope above you. The families have to leave.|经理：宿舍就在你上方的山坡上。家属得撤了。|經理：宿舍喺你上面個山坡。啲家屬要走。
Manager: One relief coach got through. Our other drivers are stuck below.|经理：一辆救援大巴开上来了。其他司机还堵在山下。|經理：得一架救援旅巴上到嚟。其他司機仲塞喺山腳。
In my mirror, the relief coach slows at the fork. Its driver needs directions.|后视镜里，那辆救援大巴在岔口放慢了。司机需要指路。|倒後鏡見到架救援旅巴喺路口慢咗落嚟。個司機唔識路。
The depot offers me last week’s signed log. The signal keeps dropping.|车场要传来上周签过字的行车记录。信号断断续续。|車廠想傳上星期簽咗名嘅行車紀錄過嚟。個訊號斷斷續續。
Safiya: The upper bend’s clear. Tell Pilar she can follow our route tonight.|萨菲娅：上面的弯道能过。告诉皮拉尔，今晚可以走我们这条路。|莎菲雅：上面個彎過到。話畀皮拉爾知，今晚可以跟我哋條路上嚟。
Pilar: I’ll be there before dawn. Ask them to pack light.|皮拉尔：我天亮前到。叫他们少带点东西。|皮拉爾：我天光前到。叫佢哋執少啲嘢。
Irena calls. The bank needs the coach company’s stamp on the list.|伊雷娜来电。银行要名单上有车行的盖章。|伊蓮娜打嚟。銀行話份名單要有車行個印。
Safiya: I’ll get it at the depot. We have a flight to Varda tomorrow.|萨菲娅：我去车场办。明天我们有一班飞机去瓦尔达。|莎菲雅：我去車廠搞。聽日我哋有班機去華達。
The depot stamps the passenger list and fare totals. I’ll take the originals to Varda. Pilar brings a second bus up overnight. The slope behind the hostel has begun to move.|车场在乘车名单和车费总表上盖了章。我会把原件带去瓦尔达。皮拉尔连夜开来第二辆巴士。宿舍后面的山坡开始滑动。|車廠喺乘車名單同車費總表蓋咗印。我會帶正本去華達。皮拉爾連夜揸第二架巴士上山。宿舍後面個山坡開始郁。
`),
chapter(`
One more seat|再多一个座位|多一個位
Sunday morning. I’ve brought a bus up to Miren for the workers and their families. There are smaller buses for the upper rooms. We need to get everyone to the school on solid ground.|周日早上。我是皮拉尔，开了辆巴士来米伦接工友和家属。楼上住户另有小巴接送。我们要把所有人送到地基稳固的学校。|星期日朝早。我係皮拉爾，揸咗架巴士嚟米倫接工友同屋企人。樓上住客另有小巴接。要送晒大家去間地基穩陣嘅學校。
Pilar: Bags on laps. The seats are for people.|皮拉尔：包放腿上。座位留给人。|皮拉爾：啲袋放大髀。留返啲位畀人坐。
My daughter waves at me from the back. Both hands. She’s six again.|女儿从后排朝我挥手。两只手一起挥，像又回到了六岁。|個女喺尾排同我揮手。兩隻手一齊揮，好似又返到六歲。
Daughter: Mum, did my copy help?   Pilar: More than my driving lessons ever did.|女儿：妈，我那张存根有用吗？　皮拉尔：比我教你开车管用多了。|女兒：媽，我張底單有冇用？　皮拉爾：好過我教你揸車好多。
The crew want to make a joint statement about the fares.|工友们想一起为那笔车费作证。|班工友想一齊為筆車錢作證。
A welder asks who gets to hear the recording.|一位焊工问哪些人能听到录音。|有個焊工問邊啲人會聽到段錄音。
Welder: My son’s an apprentice at the yard. His review’s on Monday.|焊工：我儿子在船厂当学徒。周一就要考评。|焊工：我個仔喺船廠做學徒。星期一就考核。
Pilar: The port accepts sealed names. A public filing’s faster.|皮拉尔：港口允许封存姓名，但公开提交更快。|皮拉爾：碼頭可以幫大家保密姓名。不過公開交會快啲。
Daughter: Ask us before you decide which one.|女儿：选哪一种，先问问我们。|女兒：揀邊樣都好，問過我哋先。
Pilar: You’re right. Pass the phone round. Let Yan hear you.|皮拉尔：你说得对。电话传下去，让阿欣听听大家的意见。|皮拉爾：你啱。個電話傳落去，等阿欣聽吓大家點講。
Two families are waiting at the lower stop. The last minibus is behind us.|下个站有两家人在等。最后一辆小巴跟在后面。|下一站有兩家人等緊。尾班小巴跟喺後面。
Welder: I’ll say it on tape. Now, before I change my mind.|焊工：我愿意录下来。趁我还没反悔。|焊工：我肯錄低。趁我未反口。
The school caretaker’s counting arrivals. The last minibus checks in.|学校管理员在清点人数。最后一辆小巴报到了。|學校校工點緊人數。尾班小巴報到喇。
Daughter: Eno’s afraid too. He thinks he’ll be the only one named.|女儿：埃诺也害怕。他以为只有自己的名字会被公开。|女兒：埃諾都驚。佢以為淨係開佢一個名。
Pilar: I’ll call him. You get some sleep.|皮拉尔：我打给他。你去睡一会儿。|皮拉爾：我打畀佢。你瞓陣先。
Daughter: I’ll come with you. You always promise more than you can deliver.|女儿：我陪你。你一开口就爱打包票。|女兒：我陪你。你一開口就咩都應承人。
We’re off the slope. The crew authorise Yan to file either way, but some won’t testify in public. Eno asks to speak to Irena before she names him. Ten hours until the ferry’s release.|我们撤下了山坡。工友们授权阿欣选择提交方式，但有人不愿公开作证。埃诺希望伊雷娜点名之前先跟他谈。离放船还有十小时。|大家撤離咗山坡。工友授權阿欣揀點樣交，但有人唔肯公開作證。埃諾想伊蓮娜開佢名之前同佢傾吓。仲有十個鐘就放船。
`),
chapter(`
The orange box|橙色尾箱|橙色尾箱
I’m Safiya, above Varda’s river. A bank courier has the receipt register. He’s asked me to follow him by drone and confirm the handover. This bank financed the flood wall protecting Mum’s house. The union lent us an empty flat overlooking the quay.|我是萨菲娅，正在瓦尔达河畔。银行信使带着收据登记簿，请我用无人机跟拍，确认交接。这家银行出资修了保护我妈家的防洪墙。工会借给我们一套能看见河岸的空房。|我係莎菲雅，喺華達河邊。銀行信差帶住本收據登記冊，叫我用航拍機跟住佢，睇實交收。阿媽屋企出面道防洪牆，係呢間銀行借錢起嘅。工會借咗間望到河邊嘅空屋畀我哋。
Safiya: Company car below. I need an empty balcony.|萨菲娅：下面有公司的车。得找个没人的露台。|莎菲雅：下面係公司車。搵個冇人嘅露台。
Irena: Blue shutters. The owner left both windows open.|伊雷娜：蓝色百叶窗。房主把两边的窗都打开了。|伊蓮娜：藍色百葉窗。屋主開咗兩邊窗。
Safiya: There goes the patrol. Who am I looking for?|萨菲娅：巡逻车开过去了。我要找谁？|莎菲雅：架巡邏車走咗喇。我要搵邊個？
Irena: Our bank courier has the orange box.|伊雷娜：银行信使的车有橙色尾箱。|伊蓮娜：銀行信差架車有個橙色尾箱。
Courier: White wing on the back. I’m taking the river road.|信使：尾箱后面有个白翅膀。我走滨河路。|信差：尾箱後面有隻白色翼。我行河邊條路。
The bank checked my stamped list against the register. All forty-eight fares match.|银行拿我那份盖了章的名单核对登记簿，48笔车费全对上了。|銀行攞我份蓋咗印嘅名單對登記冊，48筆車錢對齊晒。
Irena: Every one of those signatures appears again in the yard’s wage report.|伊雷娜：这些签名，一个不漏，全都出现在船厂的工资报告里。|伊蓮娜：啲簽名一個都冇少，全部又喺船廠份出糧報告度出現。
The bank released a loan when the yard certified everyone had been paid.|船厂证明工资全数付清后，银行就放了款。|船廠證明出齊糧，銀行就放咗筆貸款。
A payment goes straight to a builder in Ostra. I know the site number by heart.|一笔钱直接转给了奥斯特拉的承建商。那个工地编号我倒背如流。|有筆錢直接過咗畀奧斯特拉個承建商。個地盤編號我背都背得出。
Safiya: The loan paid for Mum’s flood wall.|萨菲娅：贷款拿去修妈妈家的防洪墙了。|莎菲雅：筆貸款用嚟整阿媽屋企道防洪牆。
I surveyed it last month. Mum brought lunch for the whole crew.|上个月我去测量那道墙，妈妈给全队送了午饭。|上個月我去度嗰幅牆，阿媽帶咗成隊人嘅晏晝飯嚟。
Safiya: Mum would say a painter shouldn’t have to buy her a wall.|萨菲娅：我妈会说，不能要个油漆工替她付修墙的钱。|莎菲雅：我阿媽會話，冇理由要個油漆工幫佢畀錢起牆。
Courier: The union rep’s on the bank steps. Shall I give her the sealed register?|信使：工会代表就在银行台阶上。密封的登记簿交给她吗？|信差：工會代表喺銀行門口等緊。本登記冊封好咗，交畀佢？
Irena: She can check the names privately. The bank desk can stamp a copy for the port.|伊雷娜：她能私下核对姓名。去银行柜台能给副本盖章，交给港口。|伊蓮娜：佢可以私下對名。去銀行櫃位就可以幫份副本蓋印，交去碼頭。
Courier: They close at half past. Which one first?|信使：柜台十二点半关门。先去哪边？|信差：櫃位十二點半就閂。去邊度先？
The yard used all 48 signatures to collect the final loan payment for the flood wall. That wall protects Mum’s house. I send Irena the reference so she can trace the approval.|船厂靠48个签名拿到了最后一笔防洪墙贷款。那段墙保护着妈妈的家。我把编号发给伊雷娜查审批记录。|船廠靠48個簽名攞到防洪牆最後一筆貸款。嗰段牆保護住阿媽屋企。我將編號傳畀伊蓮娜查批核紀錄。
`),
chapter(`
The nine o’clock entry|九点的记录|九點嗰項紀錄
Sunday afternoon. Varda is where we keep the payroll servers. I’ve booked fifteen minutes with the duty manager to review Thursday’s approvals. Eno says Vale offered him a job to stay away from the hearing.|周日下午。我是伊雷娜。工资系统设在瓦尔达。我跟值班经理约了十五分钟，查周四的审批记录。埃诺说，韦尔答应给他一份工作，条件是不去听证会。|星期日下晝。我係伊蓮娜。出糧系統設喺華達。我約咗當值經理十五分鐘，查星期四嘅批核紀錄。埃諾話，韋爾應承畀份工佢，條件係唔好去聆訊。
Manager: There’s your approval. Forty-eight wages settled. Thursday, nine sharp.|经理：这是你批的。48人工资结清。周四九点整。|經理：呢度你批嘅。48個人出齊糧。星期四九點正。
Irena: Who put the file together?   Manager: Your office.|伊雷娜：谁汇总的文件？　经理：你们部门。|伊蓮娜：邊個整合份文件？　經理：你哋部門。
Irena: On Thursday morning my office consisted of me and a dead fern.|伊雷娜：周四早上办公室里只有我和一盆枯死的蕨。|伊蓮娜：星期四朝早間房得我同一盆枯咗嘅芒萁。
We go back a day. Eno uploaded the cropped signatures at five.|我们往前翻了一天。埃诺五点上传了裁好的签名。|我哋睇返前一日。埃諾五點上載咗裁好嘅簽名。
At six, Vale moved them into a folder called “wages received.”|六点，韦尔把它们移进了“已收工资”文件夹。|六點，韋爾將佢哋搬入「已收人工」個資料夾。
My standing instruction attached everything in that folder to Thursday’s report.|按照我定下的长期规则，这个文件夹的内容全附到了周四的报告上。|跟我定落嘅規矩，個資料夾入面啲嘢全部夾咗落星期四份報告。
Irena: He knew I’d stopped opening the full files.|伊雷娜：他知道我已经不逐一打开完整文件了。|伊蓮娜：佢知道我已經唔會逐份檔案打開睇。
I call Eno. He whispers, “Vale offered me a job if I keep quiet.”|我打给埃诺。他低声说：“韦尔答应给我一份工作，条件是我不作证。”|我打畀埃諾。佢細細聲話：「韋爾話，只要我唔作證，就畀份工我。」
Eno: If my name goes public, who else will hire me?|埃诺：要是我的名字公开了，还有谁肯雇我？|埃諾：公開咗我個名，仲有邊個肯請我？
Manager: A signed export identifies everyone. I can issue an anonymous summary instead.|经理：签署版记录会列出所有人。我也能出匿名摘要。|經理：簽署版紀錄有齊所有人名。我都可以出匿名摘要。
Irena: Can I put my own name on either?   Manager: Of course.|伊雷娜：两个版本都可以署我的名吗？　经理：当然。|伊蓮娜：兩個版本我都可以署名？　經理：梗係得。
I withdraw my approval and sign the correction by hand.|我撤回原来的审批，亲笔签署更正书。|我撤回原本嘅批核，親手簽咗更正書。
Vale’s office offers half the wages today if the crew release the ferry.|韦尔的办公室开出条件。今天放船，工资先付一半。|韋爾辦公室開咗條件。今日放船，即刻出一半糧。
Pilar: The crew voted. We’ll take that only if the port won’t hold her.|皮拉尔：工友们投票了。只有港口不肯扣船，我们才接受。|皮拉爾：工友投咗票。要碼頭唔肯扣船，我哋先肯收。
Irena: Yan, check your inbox. My correction’s on its way.|伊雷娜：阿欣，看看邮箱。更正书发过去了。|伊蓮娜：阿欣，望吓電郵。更正書傳咗畀你。
Vale put the wrong signatures where my own rules would accept them. I’ve withdrawn the certificate, but the port still needs the original receipts and enough independent proof to hold the ferry. Yan has until six.|韦尔利用了我定下的规则，让车费签名成了工资凭证。我撤回了证明，但扣船还需要收据原件和足够的独立证据。阿欣得在六点前办妥。|韋爾利用我定落嘅規矩，用車費簽名當出糧證明。我撤回咗證明，但要扣船，仲要收據正本同夠多獨立證據。阿欣要六點前辦妥。
`),
chapter(`
Before she sails|离港之前|開船之前
Senda, Sunday. The paper conservator has given me back all forty-eight sheets. Some amounts are still illegible. I have to reach the desk from the quay. A public hearing will name Eno, even if Irena left him out of her report. The crew will take half today only if the port lets the ferry sail.|周日，森达。修复师交还了48张收据，有些金额还是看不清。我要从码头去申诉处。即使伊雷娜没在报告里写上埃诺的名字，公开听证也会披露他的身份。工人说，只有港口决定放行，才接受先付一半工资。|星期日，森達。修復師交返48張收據畀我，有啲銀碼仲係睇唔清。我要由碼頭去申訴處。就算伊蓮娜冇喺報告寫埃諾個名，公開聆訊都會講出佢係邊個。工友話，除非碼頭放船，否則唔接受先出一半糧。
Yan: I’ve got dry socks this time. They’re in my pocket.|阿欣：这回我有干袜子了。在口袋里。|阿欣：今次有乾襪喇。喺衫袋入面。
Claims officer: Once the sailing permit clears, we lose the right to hold her.|申诉员：离港许可一生效，我们就无权扣船了。|申訴員：離港許可一生效，我哋就冇權扣船。
Yan: Even in this weather?   Officer: Even if she stays tied up for a week.|阿欣：这种天气也一样？　申诉员：哪怕它还要停一周。|阿欣：咁嘅天氣都係？　申訴員：就算隻船要泊多個星期都係。
Officer: Get an arrival stamp on the quay. It fixes the time you reached us.|申诉员：在码头盖到达章，能证明你什么时候到的。|申訴員：喺碼頭蓋到達印，證明你幾點嚟到。
Safiya: I’ve sent the fare totals again. Check the bank reference.|萨菲娅：车费总表我又发了一遍。核对银行编号。|莎菲雅：我傳多次車費總表喇。對吓銀行編號。
Irena: My signed correction’s on the front page. Leave it there.|伊雷娜：我签的更正书放在第一页。就放那儿。|伊蓮娜：我簽嗰份更正書擺喺頭一頁。由得佢。
Pilar: You heard the crew. Some will only speak behind closed doors.|皮拉尔：工友的话你听到了。有人只肯私下作证。|皮拉爾：工友點講你都聽到。有人淨係肯私底下作證。
Officer: A sealed claim needs independent records. We can’t call witnesses straight away.|申诉员：保密申诉需要独立记录佐证。我们不能马上找证人。|申訴員：保密申訴要有獨立紀錄支持。我哋唔可以即刻搵證人。
Officer: Public claims go straight to a hearing. All names and badge reports appear.|申诉员：公开申诉直接听证。所有姓名和工牌记录都会公开。|申訴員：公開申訴即刻聆訊。全部姓名同職員證紀錄都會公開。
Yan: So my licence goes up there too.   Officer: Yes.|阿欣：连我的执照也会受牵连？　申诉员：是的。|阿欣：咁我個牌都會受牽連？　申訴員：係。
Officer: Mark the cover now. If it’s blank, I’ll seal the names.|申诉员：现在选好标在封面。不选就默认封存姓名。|申訴員：依家喺封面揀。唔揀我就幫你保密姓名。
Pilar’s daughter sends a picture of her first day painting the ship.|皮拉尔的女儿发来一张第一天给船刷漆的照片。|皮拉爾個女傳咗張第一日幫隻船髹油嘅相嚟。
On the hull, in chalk, she’s written what she’ll buy with her wages.|船身上，她用粉笔写下了拿到工资想买的东西。|佢喺船身用粉筆寫低出咗糧想買嘅嘢。
“Driving lessons. With somebody else.”|“学车。另请教练。”|「學車。搵過個師傅。」
Yan: Forty-eight originals. Here’s the guard’s count. Please give me a receipt.|阿欣：48张原件。这是邮务员的清点记录。请给我一张收据。|阿欣：48張正本。呢張係郵務員嘅點算紀錄。唔該畀張收據我。
The officer takes the case. By six the wind has dropped. The ferry is ready to leave. Pilar stays on the line while the port checks our evidence.|申诉员接过箱子。六点，风小了。渡轮准备离港。港口核查证据时，皮拉尔一直没挂电话。|申訴員接過箱嘢。六點，風細咗。渡輪準備離港。碼頭核對證據，皮拉爾一直冇收線。
`),
]
const ending = s => {
 const [title,...beats] = s.trim().split('\n')
 return { title, beats }
}
export const endings = [
ending(`
A licence for a receipt|一张执照换一张收据|一個牌換一張單
Eno testifies under his own name. The port holds the ferry. The yard fires him that evening.|埃诺实名作证，港口扣下渡轮。当晚船厂就解雇了他。|埃諾開名作證，碼頭扣起隻船。當晚船廠就炒咗佢。
By Monday all 48 are paid. Eno’s public admission that he used Yan’s badge costs her a year’s suspension.|周一，48人领到了全额工资。埃诺公开承认冒用阿欣的工牌，按规定阿欣得停牌一年。|星期一，48個人收到足糧。埃諾公開認咗用阿欣張證，按規定阿欣要停牌一年。
The bank freezes work on the wall. On Tuesday Pilar arrives with coffee and keys.|银行暂停拨款，防洪墙停工。周二，皮拉尔带着咖啡和钥匙登门。|銀行停咗撥款，防洪牆停工。星期二，皮拉爾帶住咖啡同鎖匙上門。
“The union needs a dispatcher. Can you start before my coffee gets cold?”|“工会缺个调度员。能趁我咖啡还热着就上班吗？”|「工會欠個調度員。趁我杯咖啡未凍，返工得唔得？」
`),
ending(`
A room for everyone|一个都不落下|一個都冇漏
The records fall short. The ferry sails. The crew take the half payment while the rest goes to arbitration.|记录不够。船开了。大家先领了一半工资，余款交仲裁。|紀錄唔夠。隻船走咗。工友先收一半糧，尾數交畀仲裁。
The people you helped arrange rooms in Miren. Nobody has to return to the damaged hostel.|受过你帮助的人在米伦张罗住处，没人需要搬回受损的宿舍。|你幫過嘅人喺米倫搵到地方住，冇人要搬返去間爛宿舍。
Ostra pays to finish the wall. Nobody knows how many other crews signed those forms.|奥斯特拉出资把防洪墙修完了。还有多少人签过这种表，至今没查清。|奧斯特拉出錢起埋幅防洪牆。仲有幾多人簽過呢款表，到依家都查唔清。
At supper the welder pulls out a chair for Eno. “You’re sitting with us.”|晚饭时，焊工替埃诺拉开椅子。“跟我们一起坐吧。”|食晚飯嗰陣，焊工拉開張凳畀埃諾。「坐埋嚟啦。」
`),
ending(`
The other ledgers|另外几本账|其餘嗰幾本簿
The paper trail gives the port grounds to demand a wage guarantee. The ferry sails only after the money is set aside.|证据足够，港口要求提供工资担保。钱拨到专户，船才获准离港。|證據夠，碼頭要求有糧款擔保。筆錢入咗專戶先肯放船。
An investigator follows the serial numbers you preserved. Three older loans used the same trick with meal vouchers.|调查员顺着留下的编号查下去，发现三笔较早的贷款也用过这招，挪用的是餐券签名。|調查員跟住留低嘅編號查，原來之前有三筆貸款都用過呢招，攞餐券簽名嚟充數。
Work on the wall stops during the inquiry. Irena testifies, knowing her own approvals are under review.|调查期间，防洪墙停工。伊雷娜出庭作证，明知她自己批过的文件也在复查。|調查期間，防洪牆停工。伊蓮娜照樣出庭作證，明知自己批過嘅文件都要重查。
The painter sends Eno a screenshot. “Four thousand. All of it.” His name stays sealed.|油漆工把截图发给埃诺：“四千，一分不少。”他的名字仍然保密。|髹油師傅傳咗張截圖畀埃諾：「四千，一個仙都冇少。」佢個名冇公開。
`),
ending(`
Half today|今天先付一半|今日先收一半
The port won’t hold a ship on a disputed delivery and too little supporting evidence.|递送手续有争议，旁证又不足，港口不肯扣船。|送件手續有爭議，旁證又唔夠，碼頭唔肯扣船。
The crew accept half today and a promise to pay the rest in winter. The ferry leaves at dusk.|工友们接受了今天付一半、冬天再付余款的承诺。渡轮在黄昏离港。|工友接受今日收一半，尾數等到冬天嘅承諾。隻船黃昏開走。
The wall gets its final payment. Pilar’s daughter can just cover rent and three driving lessons.|防洪墙工程收到了尾款。皮拉尔女儿拿到的钱刚够交房租、上三堂驾驶课。|防洪牆工程收到尾數。皮拉爾個女筆錢啱啱夠交租同上三堂車。
Yan pins the promise above her desk, beside the receipt for the case.|阿欣把付款承诺钉在桌前，旁边是那只箱子的收据。|阿欣釘咗張付款承諾喺枱頭，隔籬就係箱嘢張收據。
`),
ending(`
The missing witness|缺席的证人|冇到場嘅證人
Eno’s name goes public. With few allies and no other job in sight, he takes Vale’s offer.|埃诺的名字公开了。支持他的人寥寥无几，又找不到别的工作，埃诺接受了韦尔的条件。|埃諾個名公開咗。冇幾個人撐佢，又搵唔到第二份工，埃諾應承咗韋爾。
He refuses to testify. His first task in Vale’s office is to challenge the use of Yan’s badge.|他拒绝作证。进了韦尔办公室，第一件差事就是质疑阿欣工牌的使用。|佢唔肯作證。入咗韋爾辦公室，第一份差事就係質疑點解用阿欣張證。
The ferry sails. The crew get half. Yan loses her licence pending review. The wall goes ahead.|船开了。工友领到一半工资。阿欣被停牌，等候复核。防洪墙继续施工。|隻船走咗。工友收到一半糧。阿欣畀人停牌，等覆核。防洪牆繼續起。
A week later a letter arrives in Eno’s handwriting. Yan leaves it sealed.|一周后，一封信寄到，字迹是埃诺的。阿欣没有拆。|一個星期後，阿欣收到封信，係埃諾嘅字。佢冇拆。
`),
ending(`
The second signature|第二个签名|第二個簽名
The sealed file is intact. Between the bank records and the witnesses willing to come forward, every fare is accounted for.|保密档案完整无缺。银行记录加上愿意作证的人，核清了每笔车费。|保密檔案齊全。銀行紀錄加上肯作證嘅人，每筆車錢都對得清。
Eno signs a statement beside Irena’s. With the crew’s consent he takes it directly to the bank.|埃诺在伊雷娜的签名旁签下证词。得到工友同意后，他把证词直接交给银行。|埃諾喺伊蓮娜個名隔籬簽咗份口供。工友同意之後，佢親手交畀銀行。
The bank takes the ferry’s first season of ticket sales as security. Wages are paid in full. Work on the flood wall continues.|银行改用渡轮第一季的票款担保。工资全额付清，防洪墙继续施工。|銀行改用隻船第一季嘅船飛收入做擔保。啲糧出足，防洪牆繼續起。
At the first sailing, Pilar’s daughter drives her mother to the quay. Pilar says nothing about the mirrors.|首航那天，皮拉尔的女儿开车送妈妈到码头。皮拉尔一句也没提后视镜。|首航嗰日，皮拉爾個女揸車送阿媽去碼頭。皮拉爾一句都冇提倒後鏡。
`),
]

// Outcomes of the two optional fourth-stage interventions. Silence is handled by the game.
export const consequences = [
 [
  'The porter gets to his feet and gives Pilar your location.|搬运工站稳了，告诉皮拉尔你在哪儿。|搬運工企返穩，話畀皮拉爾知你喺邊。',
  'You catch the van’s number before the rain hides its plate.|雨水遮住车牌前，你记下了车号。|趁場雨仲未遮住車牌，你記低咗個車牌號碼。',
 ],
 [
  'Pilar’s daughter starts looking for the papers she brought back from Ostra.|皮拉尔的女儿开始翻找从奥斯特拉带回的文件。|皮拉爾個女開始搵由奧斯特拉帶返嚟嘅文件。',
  'You send Safiya the exact minute the mail plane is due.|你把邮机的准确到达时间发给了萨菲娅。|你傳咗郵機準確嘅到達時間畀莎菲雅。',
 ],
 [
  'The rescue crew reaches Eno while he can still grip the rope.|救援人员赶到时，埃诺还有力气握住绳子。|救援隊趕到嗰陣，埃諾仲有力捉住條繩。',
  'Your footage shows the case leaving Ostra with its seal intact.|录像证实箱子离开奥斯特拉时封条完好。|段片影到箱嘢離開奧斯特拉嗰陣，封條仲好好哋。',
 ],
 [
  'The night clerk asks a colleague to witness the handover for his protection.|夜班前台找来同事见证交接，给自己留个保障。|夜更前台搵同事做交收見證，保障自己。',
  'You preserve the entry linking Vale’s suite to the disputed delivery.|你保留了记录，证明有争议的邮件送到了韦尔的套房。|你留低紀錄，證明件郵件送咗去韋爾間套房。',
 ],
 [
  'The guard signs his name beside yours as a witness to the unbroken seal.|邮务员在你旁边签名，证明封条完好。|郵務員簽埋名，證明封條冇拆過。',
  'You save the guard’s stamp as the bag slides away.|邮袋滑落时，你保住了邮务员的印章。|郵袋跣走嗰陣，你保住咗郵務員個印。',
 ],
 [
  'The skiff is clear of the rocks when the patrol arrives.|巡逻艇到达时，小艇已经脱离礁石区。|巡邏艇嚟到嗰陣，隻小艇已經離開咗石灘。',
  'You lift the document pouch off the cleat before the line goes taut.|拖绳拉紧之前，你把装存根的纸袋提了起来。|條纜扯緊之前，你拎起咗個裝底單嘅紙袋。',
 ],
 [
  'The welders see your signal through the glass and lift their ear protectors.|焊工隔着玻璃看见你的手势，摘下了耳罩。|焊工隔住玻璃見到你打手勢，除低咗耳罩。',
  'You preserve the request for signature samples before the scanner goes dark.|扫描仪断电前，你保存了索要签名样本的指令。|掃描機斷電前，你留低咗要簽名樣本嗰個指示。',
 ],
 [
  'You guide the coach round the bend. The driver takes the lead near the hostel.|你引导大巴驶过弯道。快到宿舍时，司机开到了前面。|你帶架旅巴過咗彎，差唔多到宿舍，司機就駛咗去前面帶路。',
  'The driver pulls over until the fog lifts. The log comes through with Pilar’s handwritten departure time.|司机靠边停车等雾散。收到的行车记录上有皮拉尔亲笔写下的发车时间。|司機泊埋一邊等霧散。收到份行車紀錄，上面有皮拉爾親手寫嘅開車時間。',
 ],
 [
  'Two families reach the school together, still carrying their breakfast in paper bags.|两家人一起抵达学校，手里还拎着装早餐的纸袋。|兩家人一齊到學校，仲拎住裝早餐嘅紙袋。',
  'The welder describes the fare envelope down to its crooked staple.|焊工清楚描述了车费信封，连歪掉的订书钉都记得。|焊工講得出個車錢信封係點，連粒歪咗嘅釘都記得。',
 ],
 [
  'The rep takes the sealed register. Two welders agree to check the names in private.|工会代表接过密封的登记簿，两名焊工答应私下核对姓名。|工會代表接過密封嘅登記冊，兩個焊工肯私下對名。',
  'A bank clerk stamps a copy of the register for Yan to file at the port.|银行柜员在登记簿副本上盖了章，阿欣能把它交给港口了。|銀行職員喺登記冊副本蓋咗印，阿欣可以交去碼頭。',
 ],
 [
  'Eno hears his name has been left off the circulating summary.|埃诺得知传阅的摘要里没有他的名字。|埃諾知道傳閱嗰份摘要冇寫佢個名。',
  'Eno is named in the log. He uploaded the signatures at five. Vale moved them at six.|日志上写了埃诺的名字。他五点上传签名，韦尔六点转存。|簽署版寫明，埃諾五點上載簽名，韋爾六點將簽名搬入出糧檔案。',
 ],
 [
  'The officer folds the list of witnesses into a confidential envelope.|申诉员把证人名单折好，装进保密信封。|申訴員摺好證人名單，放入保密信封。',
  'The hearing board posts the crew list and your badge report. Eno’s part is open to scrutiny.|听证公告栏贴出了工人名单和你的工牌报告。埃诺经手的事也会被追问。|聆訊告示板貼咗工友名單同你份職員證報告。埃諾經手嘅事都要交代。',
 ],
]
