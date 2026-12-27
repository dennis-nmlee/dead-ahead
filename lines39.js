// Play after the moving shot, before its report. The first option completes
// the intervention. Missing it never rewrites a previous decision or exhibit.
// In each language the success and fallback lines lead to the same exit.
export const followups = {
  0: {
    title: 'The passenger seat|副驾驶座|乘客位',
    action: 'Tap the radio to block badge 19.|点对讲机，停用19号工牌。|撳對講機，停用19號證。',
    options: ['Report badge 19|报备19号工牌|舉報盜用19號證'],
    success: 'Dispatch blocks badge 19. Payroll signed for it last winter.|调度停用了19号工牌。去年冬天，是工资组签收的。|調度停用咗19號證。上年冬天係出糧嗰組簽收嘅。',
    miss: 'The call drops. Dispatch logs the duplicate pickup under Yan’s name.|电话断了。调度把重复取件的情况记在了阿欣名下。|斷咗線。調度喺阿欣名下記低咗重複取件呢件事。',
    exit: 'If the report goes public, Yan could lose her courier licence.|记录一旦公开，阿欣可能丢掉快递员执照。|份紀錄一公開，阿欣可能會畀人停牌。'
  },
  1: {
    title: 'Airport rail link · 20 min later|机场快线 · 20分钟后|機場快綫 · 20分鐘後',
    // The airport station appears as the plane departs. Go straight to the tickets.
    action: 'U48 goes by boat from Ostra. Leave before noon to beat it to Bellac.|箱子在奥斯特拉转船。中午前出发，抢先到贝拉克。|個箱喺奧斯特拉轉船。中午前出發，搶先到貝勒。',
    options: ['Train to Bellac|火车直达贝拉克|火車直去貝拉克', 'Next flight · Ostra|下班机往奥斯特拉|下班機去奧斯特拉'],
    success: 'Yan books the express. She sends Safiya her arrival time.|阿欣订了快车票，把到站时间发给萨菲娅。|阿欣訂咗特快車張飛，將到站時間傳畀莎菲雅。',
    miss: 'The express leaves. Pilar finds Yan a seat on the next train.|快车开走了。皮拉尔给阿欣找到了下一班火车的座位。|特快車走咗。皮拉爾幫阿欣搵到下一班車有位。',
    exit: 'Eno will meet the plane. He used to collect old badges for payroll.|埃诺会去接机。他以前替工资组回收旧工牌。|埃諾會去接機。佢以前幫出糧嗰組收舊證。'
  },
  3: {
    title: "The second Irena|另一个伊雷娜|另一個伊蓮娜",
    setup: "Two signatures. Irena was on the train until eight.|两个签名。伊雷娜八点才下火车。|兩個簽名。伊蓮娜八點先落火車。",
    action: "Which signature couldn’t be mine? Tap the false slip.|哪个签名不可能是我的？点假单。|邊個名唔可能係我簽？撳張假單。",
    options: ["Parcel collection|包裹签收|包裹簽收", "Room key|领取房卡|攞房卡"],
    success: "“I was still on the train.” He slides her the false slip.|“我那时还在车上。”他把假单推给她。|「我嗰陣仲喺車。」佢推張假單畀佢。",
    miss: "He checks her passport and releases U48. The manager takes both slips.|他核实护照，交出 U48。经理收走了两张单。|佢對過護照，交出 U48。經理收走晒兩張單。",
    missExit: '“Vale wanted it shredded. Now I can’t prove who signed.”|“韦尔要我把它碎掉。现在我没法证明是谁签的了。”|「韋爾叫我碎咗佢。依家冇得證明邊個簽喇。」',
    exit: "“Vale said to throw it away. I kept it. Please don’t tell him.”|“韦尔叫我扔掉。我留了下来。别让他知道。”|「韋爾叫我掉咗佢。我留低咗。千祈唔好話佢知。」"
  },
  4: {
    title: "The missing inch|消失的一截|唔見咗嗰截",
    setup: "The payroll scan shows the painter’s signature. The heading is gone.|工资扫描件上有油漆工的签名。抬头没了。|糧單掃描有髹油師傅個簽名。冇咗個抬頭。",
    action: "Match the scan to a wet original. Look at how the pen stopped.|找出扫描件的原件。留意收笔。|搵返掃描嗰張正本。睇吓點收筆。",
    options: ["Backed receipt|有底板的收据|有底板嗰張", "Loose receipt|单张收据|散紙嗰張"],
    success: "The ink blot matches. The scan cuts off just above the signature.|墨点对上了。扫描件刚好裁掉了签名上方。|墨點啱晒。掃描嗰張啱啱剪走咗簽名上面嗰截。",
    miss: "“Try the other one.” He slides the stack onto a board. The ink runs.|“看看另一张。”他把整叠托起来，墨水已晕开。|「睇吓另一張。」佢托起成疊紙，啲墨已經化開。",
    exit: "“There’s a number above that fold. Get me a dry copy.”|“折痕上方有个数字。给我找张干的。”|「條摺痕上面有個數。搵張乾嘅畀我。」"
  },
  5: {
    title: 'Her daughter’s message|女儿的留言|個女嘅留言',
    setup: 'Pilar’s daughter left a message the day she signed that yellow slip.|皮拉尔的女儿签下黄色存根那天，给妈妈留过一条信息。|皮拉爾個女簽張黃底單嗰日，留過個訊息畀阿媽。',
    action: 'Save her copy. What did the yard pay her for?|保存她的存根。船厂给的是什么钱？|留低張底單。船廠畀嘅係咩錢？',
    options: ['Save attachment|保存附件|儲存附件'],
    success: '“Mum, they gave me bus fare. Driving lessons will have to wait.”|“妈，他们就给了车费。学车的事还得等等。”|「媽，佢哋淨係畀咗車錢。學車要遲啲先喇。」',
    miss: 'Pilar remembers that day. Her daughter had just enough for the bus.|皮拉尔还记得那天。女儿拿到的钱只够坐大巴。|皮拉爾仲記得嗰日。個女收到嘅錢啱啱夠搭旅巴。',
    exit: 'Someone used that signature to claim three months’ wages were paid.|有人用这个签名证明三个月的工资已经付清。|有人攞呢個簽名當係出齊三個月糧嘅證明。'
  },
  7: {
    title: 'The depot stamp|车场的印章|車廠個印',
    action: 'Pilar drove both trips last week. The crew boarded at Ostra yard. Stamp their list.|上周两趟车都是皮拉尔开的。工人在奥斯特拉船厂上车。给他们的名单盖章。|上星期兩程都係皮拉爾揸。班工友喺奧斯特拉船廠上車。幫佢哋份名單蓋印。',
    options: ['Ostra → Miren|奥斯特拉 → 米伦|奧斯特拉 → 米倫', 'Miren → Ostra|米伦 → 奥斯特拉|米倫 → 奧斯特拉'],
    success: 'Pilar: Ostra to Miren. Seat 48. That’s my daughter’s receipt, 36-048.|皮拉尔：奥斯特拉到米伦，48号座。那是我女儿的收据，36-048。|皮拉爾：奧斯特拉去米倫，48號位。嗰張係我個女嘅收據，36-048。',
    miss: '“The morning coach went down to the yard.” The clerk stamps the uphill list for Safiya.|“早班车是下山去船厂的。”职员替萨菲娅给上山那趟的名单盖了章。|「朝早嗰班係落山去船廠㗎。」職員幫莎菲雅喺上山嗰份名單蓋咗印。',
    exit: 'A call from the hostel. The hillside is slipping. They need another bus.|宿舍打来电话。山坡在滑动，还得再派一辆车。|宿舍打嚟。山泥開始瀉，要多架車上嚟。'
  },
  8: {
    title: "Off the record|不公开的口供|唔公開嘅口供",
    setup: "His son’s job is at stake. Let him approve the public copy.|儿子的工作有风险。让他先看公开稿。|佢個仔份工有危險。畀佢過目先好公開。",
    action: "Hide the line that gives the welder away. Keep his evidence.|涂掉会暴露焊工身份的一句，保留证词。|遮住會認出師傅嗰句，留低證供。",
    options: ["Family detail|家人资料|屋企人資料", "Evidence|证词|證供"],
    success: "“Now I can sign it. My boy’s got his review on Monday.”|“这样我就能签了。儿子周一要考核。”|「咁我就簽得喇。阿仔禮拜一要考核。」",
    miss: "“They’d know it was me.” He takes the page back. Nothing goes public.|“他们会认出我。”他收回稿子，一句也不公开。|「佢哋認得我㗎。」佢攞返張紙，一句都唔公開。",
    exit: "The crew let Yan decide whether to seal the full list of names.|工人请阿欣决定是否封存整份名单。|工友交畀阿欣決定封唔封起成份名單。"
  },
  10: {
    title: "One signature, two payments|一笔签名，两笔款项|一個簽名，兩筆數",
    setup: "The register keeps a reference for each signed slip.|每张签收单都有独立编号。|每張簽收單都有自己個編號。",
    action: "Tap the two payments that used the same signed slip.|点出共用同一张签收单的两笔款项。|撳出用咗同一張簽收單嘅兩筆數。",
    options: ["Wage claim|工资申报|申報人工", "Fare receipt|车费收据|車費單", "Other worker|另一名工人|另一位工友"],
    success: "“I let one slip authorise both.” Irena signs the correction herself.|“是我让一张单批了两笔款。”伊雷娜亲笔更正。|「係我畀一張單批兩筆數。」伊蓮娜親筆更正。",
    miss: "Irena withdraws the whole batch. Now the port must check every claim.|伊雷娜撤回整批审批。港口只能逐笔核对。|伊蓮娜撤回成批批核。碼頭要逐筆對。",
    exit: "The yard offers half today. To fight for the rest, we file before she sails.|船厂愿意先付一半。要争取余款，开船前就得申诉。|船廠話今日畀住一半。想追埋尾數，開船前要申訴。"
  }
}
