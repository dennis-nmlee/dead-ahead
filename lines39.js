// Play after the moving shot, before its report. The first option completes
// the intervention. Missing it never rewrites a previous decision or exhibit.
// In each language the success and fallback lines lead to the same exit.
export const followups = {
  0: {
    title: 'The passenger seat|副驾驶座|乘客位',
    setup: 'Yan climbs in, dripping wet. Pilar laughs. “That seat’s seen worse.”|阿欣浑身湿透地上了车。皮拉尔笑了。“这座位还淋过更大的雨呢。”|阿欣濕到滴水咁上車。皮拉爾笑住話：「張櫈試過濕得仲犀利呀。」',
    action: 'Someone’s still using Yan’s old badge. Tell dispatch before they hang up.|有人还在用阿欣的旧工牌。趁调度还没挂断，赶快报备。|有人仲用緊阿欣張舊證。趁調度未收線，快啲報咗先。',
    options: ['Report badge 19|报备19号工牌|舉報盜用19號證'],
    success: 'Dispatch finds the return slip. Payroll took badge 19 back last winter.|调度查到退还单了。去年冬天，工资组收回了19号工牌。|調度搵到張收條。上年冬天出糧嗰組收返咗19號證。',
    miss: 'The call drops. Dispatch logs the duplicate pickup under Yan’s name.|电话断了。调度把重复取件的情况记在了阿欣名下。|斷咗線。調度喺阿欣名下記低咗重複取件呢件事。',
    exit: 'If the report goes public, Yan could lose her courier licence.|记录一旦公开，阿欣可能丢掉快递员执照。|份紀錄一公開，阿欣可能會畀人停牌。'
  },
  1: {
    title: 'Two ways out of Luma|离开卢马的两条路|點樣離開盧馬',
    setup: 'The case is bound for a hotel in Bellac, by air and then by boat.|箱子要先搭飞机，再坐船送到贝拉克的酒店。|個箱要搭飛機再搭船，送去貝拉克間酒店。',
    action: 'Safiya has Ostra covered. How can Yan reach the hotel first?|奥斯特拉有萨菲娅盯着。阿欣怎么才能抢先到酒店？|奧斯特拉有莎菲雅睇住。阿欣點先可以早一步到酒店？',
    options: ['Train to Bellac|火车直达贝拉克|火車直去貝拉克', 'Flight to Ostra|飞往奥斯特拉|飛去奧斯特拉'],
    success: 'Yan books the express. She sends Safiya her arrival time.|阿欣订了快车票，把到站时间发给萨菲娅。|阿欣訂咗特快車張飛，將到站時間傳畀莎菲雅。',
    miss: 'The express leaves. Pilar finds Yan a seat on the next train.|快车开走了。皮拉尔给阿欣找到了下一班火车的座位。|特快車走咗。皮拉爾幫阿欣搵到下一班車有位。',
    exit: 'Eno will meet the plane. He used to collect old badges for payroll.|埃诺会去接机。他以前替工资组回收旧工牌。|埃諾會去接機。佢以前幫出糧嗰組收舊證。'
  },
  3: {
    title: 'Return to reception|退回前台|退返去大堂',
    setup: 'The clerk brings down the sealed case. “Vale told me to bin it.”|前台拿来封条完好的箱子。“韦尔叫我扔掉。”|職員拎咗個箱落嚟，封條仲喺度。「韋爾叫我掉咗佢。」',
    action: 'The label names Irena personally. Show the clerk who she is.|收件人写的是伊雷娜本人。向前台出示身份证明。|收件人寫明係伊蓮娜本人。畀職員睇吓佢嘅身分證明。',
    options: ['Photo ID|带照片的证件|有相嘅證件', 'Company pass|公司门卡|公司門卡'],
    success: 'The clerk checks her face. “Would you mind signing twice? Once for me.”|职员核对了照片。“能签两份吗？我想自己留一份。”|職員對過張相。「可唔可以簽兩份？我想自己留返一份。」',
    miss: 'The night manager checks Irena’s guest record and releases the case.|夜班经理核对了伊雷娜的入住登记，把箱子交给她。|夜更經理對過伊蓮娜嘅入住紀錄，將個箱交畀佢。',
    exit: 'Irena sends Yan the payroll scans. “We open the case with a witness.”|伊雷娜把工资扫描件发给阿欣。“等见证人到了再开箱。”|伊蓮娜傳咗糧單掃描檔畀阿欣。「等有人見證先開箱。」'
  },
  4: {
    title: 'A split seam|裂开的箱缝|箱邊裂咗',
    setup: 'The seal held. Water got in through a split seam.|封条没破。水是从箱子裂缝渗进去的。|封條冇爛。啲水係由箱邊條裂縫滲入去嘅。',
    action: 'Ink comes away on Yan’s glove. How can she save the signatures?|手套上沾了墨。怎样才能保住纸上的签名？|手套沾咗墨。點樣先保得住啲簽名？',
    options: ['Lift the whole stack|整叠托起|成疊托起', 'Peel off one sheet|揭下第一页|揭起頭一張'],
    success: 'The pages slide onto a support. Above the fold, a faint line survives.|整叠收据滑上托板。折痕上方还隐约看得见一行字。|成疊收據托上咗塊板。摺痕上面仲隱約見到一行字。',
    miss: 'A corner tears. The guard slips a board under the wet stack.|纸角破了。邮务员把硬板垫进整叠湿纸下面。|紙角爛咗。郵務員攝咗塊硬板喺疊濕紙下面。',
    exit: 'Irena’s scans all stop at that fold. What did someone cut off?|伊雷娜发来的扫描件都只到那条折痕。上面裁掉了什么？|伊蓮娜傳嚟嘅掃描檔張張都去到條摺痕。上面剪走咗乜？'
  },
  5: {
    title: 'A message from Miren|米伦的留言|米倫傳嚟嘅留言',
    setup: 'Pilar’s daughter left a message the day she signed that yellow slip.|皮拉尔的女儿签下黄色存根那天，给妈妈留过一条信息。|皮拉爾個女簽張黃底單嗰日，留過個訊息畀阿媽。',
    action: 'What did she get that day? Open the message.|打开信息，看看她那天收到了什么。|開個訊息睇吓佢嗰日收到乜。',
    options: ['Read message|查看信息|睇訊息'],
    success: '“Mum, they gave me bus fare. Driving lessons will have to wait.”|“妈，他们就给了车费。学车的事还得等等。”|「媽，佢哋淨係畀咗車錢。學車要遲啲先喇。」',
    miss: 'Pilar remembers that day. Her daughter had just enough for the bus.|皮拉尔还记得那天。女儿拿到的钱只够坐大巴。|皮拉爾仲記得嗰日。個女收到嘅錢啱啱夠搭旅巴。',
    exit: 'Someone used that signature to claim three months’ wages were paid.|有人用这个签名证明三个月的工资已经付清。|有人攞呢個簽名當係出齊三個月糧嘅證明。'
  },
  7: {
    title: 'The depot stamp|车场的印章|車廠個印',
    setup: 'The depot has two lists. The same welders appear on both.|车场有两份名单。两份上面都有同一批焊工的名字。|車廠有兩份名單。兩份都有同一班焊工嘅名。',
    action: 'The bank needs proof of the original fares. Which list needs a stamp?|银行要核对最初那笔车费。哪份名单要盖章？|銀行要核對最初嗰筆車錢。邊份名單要蓋印？',
    options: ['Last week’s fares|上周的车费表|上星期車費表', 'Evacuation plan|疏散名单|疏散名單'],
    success: 'The stamp lands beside Pilar’s name. She drove the workers up here.|印章落在皮拉尔名字旁。上周就是她开车送工人上山的。|個印蓋咗喺皮拉爾個名隔籬。上星期係佢車啲工友上山㗎。',
    miss: '“Evacuation buses are free.” The driver finds last week’s list for Safiya.|“疏散车免费。”司机替萨菲娅找到了上周的名单。|「疏散車唔收錢。」司機幫莎菲雅搵返上星期份名單。',
    exit: 'A call from the hostel. The hillside is slipping. They need another bus.|宿舍打来电话。山坡在滑动，还得再派一辆车。|宿舍打嚟。山泥開始瀉，要多架車上嚟。'
  },
  8: {
    title: 'Off the record|录音之外|熄咗錄音先講',
    setup: 'At the school a welder whispers, “My son’s an apprentice at the yard.”|到了学校，一名焊工轻声说：“我儿子在船厂当学徒。”|到咗學校，有個焊工細細聲講：「我個仔喺船廠做學徒。」',
    action: 'The union is recording the meeting. Give him a moment in private.|工会在给会议录音。让他私下说几句。|工會開緊會，有錄音。畀佢私底下講兩句。',
    options: ['Pause recording|暂停录音|暫停錄音'],
    success: '“His review’s on Monday. I’ll testify if they seal the names.”|“周一就要考评他了。要是能保密，我愿意作证。”|「星期一就到佢做考評。唔公開人名，我就肯作證。」',
    miss: 'He waits until the meeting ends. He’ll only speak in private.|他等到散会才开口。他只肯私下作证。|佢等到散會先開口。佢淨係肯私底下作證。',
    exit: 'The crew vote to let Yan choose. Some won’t testify in public.|工友投票决定让阿欣选。有几个人不愿公开作证。|工友投票決定畀阿欣揀。有幾個人唔肯公開作證。'
  },
  10: {
    title: 'In her own hand|亲笔更正|親筆更正',
    setup: 'Eno calls. “Vale offered me a job if I skip the public hearing.”|埃诺来电。“韦尔说，只要我不出席公开听证，他就给我一份工作。”|埃諾打嚟。「韋爾話，我唔出席公開聆訊，佢就畀份工我。」',
    action: 'Irena’s rule attached the signatures automatically. Have her sign the correction.|伊雷娜设的规则自动附上了签名。请她亲笔签署更正书。|伊蓮娜定嘅規矩自動夾咗啲簽名落份報告。請佢親手簽更正書。',
    options: ['Sign correction|签署更正书|簽更正書'],
    success: '“Start with my name.” Irena sends her signed correction to Yan.|“先写我的名字。”伊雷娜把签好的更正书发给阿欣。|「寫我個名先。」伊蓮娜將簽好嘅更正書傳畀阿欣。',
    miss: 'The manager waits. Finally Irena signs and sends the correction to Yan.|经理没催。伊雷娜终于签了字，把更正书发给阿欣。|經理冇催佢。伊蓮娜終於簽咗名，將更正書傳畀阿欣。',
    exit: 'The yard offers half today if the crew let the ferry sail.|船厂开出条件。工友同意放船，今天就付一半工资。|船廠開咗條件。工友肯放船，今日即刻出一半糧。'
  }
}
