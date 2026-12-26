import {instruction} from './observe35.js?v=36'
import {relays} from './salvo.js?v=36'
import {cues,caption} from './rhythm.js?v=36'
import * as script from './sprint.js?v=36'
import {paths} from './encounters.js?v=36'
import * as book from './story.js?v=36'
import {story,clues,choices,consequences,endings} from './story.js?v=36'
import {cities,city,person,who,times} from './routes.js?v=36'
import {merits,ending} from './state.js?v=36'
export const lang=(l,v)=>v?.split('|')[l]||v?.split('|')[0]||''
export const num=i=>String(i+1).padStart(2,'0')
const badges=['First responder|救援先锋|救人先鋒','Side road|支路探索|行支路','Steady hand|连续命中|連續命中','On the beat|节奏精准|啱啱好','Close call|千钧一发|有驚無險','On the record|证据在手|有證有據']
const why=[
 'Three or more crew members backed your public claim. The port accepted the records.|至少三名工友支持公开申诉，港口采纳了你们的证据。|最少三個工友撐公開申訴，碼頭接納咗你哋嘅證據。',
 'The ferry sailed. With at least five pledges, the crew could still find rooms for the families.|渡轮开走了。至少有五人承诺帮忙，工友们还是为家属找到了住处。|隻船開走咗。有最少五個人應承幫手，工友仲係幫家屬搵到地方住。',
 'You kept the names sealed. The paper trail alone secured a guarantee for the wages.|你封存了姓名，单凭书面证据就争取到了工资担保。|你封存咗人名，淨靠文件就爭取到出糧嘅擔保。',
 'The ferry sailed. With fewer than five pledges, the crew had to settle for half their pay today.|渡轮开走了。支持者不足五人，工友们今天只能拿到一半的工资。|隻船開走咗。唔夠五個人撐，工友今日只可以攞住一半人工先。',
 'You made the names public with fewer than three crew pledges. Eno had too few allies to risk his job.|支持者不到三人，你就公开了姓名。埃诺不敢拿工作冒险。|未夠三個工友撐，你就公開咗人名。埃諾唔敢攞份工嚟搏。',
 'You protected Eno in Varda and sealed the names at the port. The full file and the crew’s support persuaded him to sign.|你在瓦尔达保护了埃诺，到港后又封存了姓名。证据齐全，工友也支持，他终于愿意签名。|你喺華達保護咗埃諾，到碼頭又封存咗人名。有齊證據同工友支持，佢終於肯簽名。'
]
const day=m=>['Fri|周五|星期五','Sat|周六|星期六','Sun|周日|星期日'][Math.floor(m/4)]
const dispatch={
 1:'Find LU 407, call its driver and follow U48 to the plane.|认出 LU 407，联系司机，盯住 U48 直到装机。|認出 LU 407，聯絡司機，睇實 U48 上機。',
 5:'Catch the skiff’s line, then pass it to the patrol boat.|接住小艇的拖绳，再转交巡逻艇。|接實小艇條拖纜，再交畀巡邏艇。',
 7:'Warn the coach, rescue a worker and get the list stamped.|警告大巴，救出工人，给名单盖章。|提醒旅巴，救出工友，幫名單蓋印。'
}
const tasks={
 1:'Pursuit actions|追踪行动|追蹤行動',
 5:'Deck actions|甲板操作|甲板操作',
 7:'Roadside actions|山路救援|山路救援',
 0:'Photos taken|已拍照片|影到嘅相',
 3:'Mail tags checked|已核对邮件|核對咗嘅郵件',
 4:'Cargo checks|行李检查|行李檢查',
 8:'Bags loaded|已装车行李|搬上車嘅行李',
 10:'Audit entries captured|已拍记录|影低嘅紀錄',
 11:'Filing steps|交件步骤|交件步驟'
}
const decision=(s,m)=>m===11&&s.defaultSealed?'Names sealed by default|默认封存姓名|自動封存人名':choices[m][s.record[m]]||'No decision|未选择|冇揀'
const fold=(title,body)=>'<details class="notes"><summary>'+title+'</summary><div class="inside">'+body+'</div></details>'
export function graph(routes){
 if(routes.length<=1){
   const curve=d=>'M12 38 H58 C122 38 108 '+(38+28*d)+' 172 '+(38+28*d)+' H212 C276 '+(38+28*d)+' 262 38 326 38 H372'
   const chosen=routes[0]
   return '<svg class="map" viewBox="0 -2 384 80" fill="none">'+[-1,0,1].map(d=>'<path '+(d===chosen?'class="track" pathLength="1" stroke="#ffbf63" stroke-width="4"':'stroke="#658493" stroke-width="1.6" stroke-dasharray="3 3"')+' d="'+curve(d)+'"/>').join('')+'<circle cx="12" cy="38" r="4" fill="#f8dfb8"/><circle cx="372" cy="38" r="4" fill="#ffbd5e"/></svg>'
 }
 // Long-form routes remain visible in saves from the first release.
 const arc=(j,d)=>'M'+(12+j*72)+' 38 c18 0 17 '+d*23+' 36 '+d*23+' s18 '+(-d*23)+' 36 '+(-d*23)
 let str=''
 for(let j=0;j<5;j++){
  for(let d of [-1,0,1])str+='<path stroke="#43545c" stroke-width="1.4" stroke-dasharray="3 3" d="'+arc(j,d)+'"/>'
  if(routes[j]!=null)str+='<path class="track" pathLength="1" stroke-width="2.8" stroke="#ffbf63" d="'+arc(j,routes[j])+'"/>'
  str+='<circle cx="'+(12+j*72)+'" cy="38" r="3" fill="#f8dfb8"/>'
 }
 return '<svg class="map" viewBox="0 -5 384 86" fill="none">'+str+'<circle cx="372" cy="38" r="4" fill="#ffbd5e"/></svg>'
}
export function map(rows){
 return '<svg class="map" viewBox="0 0 384 147">'+rows.map((v,i)=>{
  let d='M0 0'
  v.routes.forEach(r=>d+=' q'+50/v.routes.length+' '+r*17+' '+100/v.routes.length+' 0')
  return '<g transform="translate('+(12+i%3*125)+' '+(16+Math.floor(i/3)*35)+')"><text x="0" y="-4" fill="#a8b7bf" font-size="8">'+num(i)+'</text><path d="M0 6h100" stroke="#506674" stroke-dasharray="2 3"/><path d="'+d+'" class="track" stroke="#ffbd5e" pathLength="1" fill="none" transform="translate(0 6)" stroke-width="1.7"/></g>'
 }).join('')+'</svg>'
}
export const tile=(i,cols,rows)=>'background-position:'+((i%cols)/(cols-1)*100)+'% '+(Math.floor(i/cols)/(rows-1)*100)+'%'
export function ui(mode,data,s,m,back,part=0){
 const opt=data.opt,l=opt.lang,t=v=>lang(l,v),act=story[m],tag=t(person[who[m]]),location=t(cities[city[m]])
 const B=(key,title,style='ghost',extra='')=>'<button class="'+style+'" data-action="'+key+'" '+extra+'>'+t(title)+'</button>'
 const languages='<div class="lang">'+['EN','简体','粵語'].map((n,i)=>B('lang'+i,n,l===i?'on':'','aria-pressed="'+(l===i)+'"')).join('')+'</div>'
 const row=(a,b)=>'<div class="row">'+a+b+'</div>',pair=(a,b)=>'<div class="pair">'+a+b+'</div>'
 const head=(title)=>row('<h2>'+t(title)+'</h2>',B(back,'← '+t('Back|返回|返回')))
 const photo='<div class="photo" style="'+tile(m,3,4)+'"></div>'
 const clock=t(day(m))+' '+times[m]
 const hero='<div class="hero"><div class="face" style="'+tile(who[m],2,2)+'"></div><div><div class="eyebrow">'+num(m)+' / 12 · '+tag+' · '+location+' · '+clock+'</div><h2>'+t(act.title)+'</h2></div></div>'
 const resume='Continue|继续|繼續',options='Settings|设置|設定',chapters='Chapters|章节|章節',home='Main menu|主菜单|主選單'
 const guide='Tap U48, 19, BELLAC and LU 407 in any order when the camera opens. At a fork, wait to go straight.|相机打开时，按任意顺序点 U48、19、BELLAC 和 LU 407。岔路口不点就直走。|開相機嗰陣，撳 U48、19、BELLAC 同 LU 407，次序任揀。路口唔撳就直行。'
 const network=m===9?'Light a path under the terminal. Link the glowing orange drone first.|点亮航站楼下的通道。按亮起的先后顺序点射橙色无人机。|點着客運大樓下面條路。跟亮燈次序撳橙色航拍機。':'Tap orange relays to keep your signal. Blue is already linked.|点射橙色中继机保持信号，蓝色已连接。|撳橙色中繼機保持訊號，藍色已經駁咗線。'
 const brief=[0,1,2].map(i=>[lang(i,cues[m]),lang(i,relays.includes(m)?network:dispatch[m]||instruction(m)),m===11?['No tap keeps the names private.','不选则姓名保密。','唔揀就保密。'][i]:''].join(' ').trim()).join('|')
 const stats=(a,b)=>'<div class="statrow"><span>'+t(a)+'</span><b>'+b+'</b></div>'
 const line=(v)=>'<p>'+t(v)+'</p>',small=v=>'<p class="small">'+t(v)+'</p>'
 const rec=s?.record.slice(0,11)||[],extra=rec.filter(n=>n===1).length,pledges=rec.filter(n=>n===0).length
 const exhibits=s?.proof.length||0,total=exhibits+extra
 const caseStatus=()=>{
  const mark=(name,value,min,suffix='')=>'<div class="'+(value>=min?'yes':'no')+'"><span>'+t(name)+'</span><b>'+value+suffix+'</b><small>'+t('min |至少 |最少 ')+min+suffix+'</small></div>'
  return '<div class="file-counts">'+mark('Exhibits|核实证物|核實證物',exhibits,5)+mark('All records|记录总数|紀錄總數',total,10)+mark('Hearing pledges|听证支持|聆訊支持',pledges,3)+mark('Kit|设备|裝備',s.hp,30,'%')+'</div>'
 }
 const rules='To hold the ferry, keep 5 exhibits, 10 records in all and 30% kit. A public hearing also needs 3 pledges. If the ferry sails, 5 pledges can still secure shelter.|扣船需要5份核实证物、共10份记录，设备完好度至少30%。公开听证还需3人支持。若船已开，5人支持仍能安排住宿。|扣船要有5份核實證物、合共10份紀錄，裝備要有三成。公開聆訊仲要3個人撐。船開咗，有5個人撐都可以安排住宿。'
 const eno='Eno will consider signing a sealed claim if you shielded him, earned six pledges and kept all 12 exhibits plus three extra records.|如果你保护了埃诺，得到六人支持，并集齐12份证物和3份补充记录，他会考虑在保密申诉书上签名。|你保護咗埃諾，有六個人撐，集齊12份證物加3份額外紀錄，佢就會考慮喺保密申訴書度簽名。'
 const bonus=m===11?'':s?.record[m]===0?'Pledge +1|支持 +1|支持 +1':s?.record[m]===1?'Record +1|记录 +1|紀錄 +1':''
 const routeName=(r,i)=>t(r?paths[i][r<0?0:1]:'Main route|主路|大路')
 let html=''
 if(mode==='home'){
  const start=!s?'Start journey|开始旅程|出發':data.screen==='summary'?'Your journey|旅程回顾|旅程回顧':data.screen==='final'?'Hear the decision|听取裁定|聽裁決':t(resume)+' · '+num(m)+' '+tag
  return '<div class="poster"></div><div class="wash"></div><div class="shell">'+row('<span class="mark"><i class="logo"></i></span>',languages)+'<div class="start"><div><div class="eyebrow">前 路 未 明　 /　 12 × 30s</div><h1>DEAD<br><span>AHEAD</span></h1></div><p class="tag">'+t('Someone signed for your delivery.<br>They used your name.|有人签收了你的货。<br>用的是你的名字。|有人簽收咗你件貨。<br>用嘅係你個名。')+'</p>'+B('start',start,'primary')+pair(B('list',chapters),B('settings',options))+'</div></div>'
 }
 if(mode==='intro')html=photo+'<div class="stack">'+hero+(book.aims?'<div class="eyebrow">'+t(book.aims[m])+'</div>':'')+line(act.intro)+(m===11?caseStatus()+small(rules):'')+small(m===0?guide:brief)+B('go',t('Play as |扮演|扮演')+tag+'　·　30s','primary')+row(B('home',home),languages)+(m===11?fold(t('Eno’s request|埃诺的请求|埃諾嘅請求'),small(eno)):'')+'</div>'
 if(mode==='pause')html=hero+B('resume',resume,'primary')+pair(B('settings',options),B('review','Review dialogue|回看对话|重溫對話'))+pair(B('list',chapters),B('restart','Restart chapter|本章重来|重玩呢章'))+small(m===0?guide:brief)+caseStatus()+small(rules)+fold(t('Route|路线|路線'),graph(s.routes)+(m===11?small(eno):''))+row(B('home',home),languages)
 if(mode==='review'){
  const lines=[]
  for(let beat=0;beat<=caption(m,s.t);beat++){
   if(beat===4)lines.push(script.sprint[m][4])
   const v=script.subtitle?.(s,beat)??(beat===4?script.replies[m]?.[s.record[m]]:script.sprint[m][beat])
   if(v&&v!==lines.at(-1))lines.push(v)
  }
  html=head('Dialogue|对话|對話')+hero+line(act.intro)+'<div class="conversation">'+lines.map(v=>'<div class="transcript">'+t(v)+'</div>').join('')+'</div>'+B(back,'Back|返回|返回','primary')
 }
 if(mode==='settings'){
  const toggle=(key,title)=>row(t(title),B('set'+key,opt[key]?'On|开|開':'Off|关|關','ghost '+(opt[key]?'on':''),'aria-label="'+t(title)+'" aria-pressed="'+!!opt[key]+'"'))
  const volume=(k,v)=>row('<label for="'+k+'">'+t(v)+'</label>','<input id="'+k+'" type="range" min="0" max="1" step=".05" value="'+opt[k]+'">')
  html=head(options)+languages+toggle('mute','Mute|静音|靜音')+volume('music','Music|音乐|音樂')+volume('effects','Effects|音效|音效')+toggle('captions','Dialogue captions|对话字幕|對話字幕')+toggle('reduce','Reduce motion|减少动态|減少動態')+toggle('assist','Longer tap windows|延长点击时间|加長反應時間')+row(t('Graphics|画质|畫質'),'<div>'+['Auto|自动|自動','Low|低|低','High|高|高'].map((v,k)=>B('q'+k,v,'chip '+(k===opt.quality?'on':''))).join('')+'</div>')+small('Tap a marked object or the printed answer. Six successes in a row restore 2% kit. At forks, wait to go straight.|点场景物品或文件上的答案。连续成功六次修复2%设备。路口不点就直行。|撳場景入面嘅物件或者文件上嘅答案。連中六次整返2%裝備。路口唔撳就直行。')+B('credits','Credits|制作名单|製作名單')
 }
 if(mode==='list')html=head(chapters)+small('Replay starts from the chapter save and replaces your active run. Unlocked chapters stay open.|重玩会从该章存档开始，替换当前进度。已解锁章节保留。|重玩會由嗰章存檔開始，取代而家進度。解鎖咗嘅章節會保留。')+'<div class="chapters">'+story.map((c,i)=>B('pick'+i,'<span class="nums">'+num(i)+'</span><div class="photo" style="'+tile(i,3,4)+'"></div>'+(data.base[i]?t(c.title):'···')+'<span>'+(data.base[i]?t(cities[city[i]]):'—')+'</span>',s&&i===m?'here':'',data.base[i]?s&&i===m?'aria-current="step"':'':'disabled')).join('')+'</div>'
 if(mode==='debrief'){
  const d=s.record[m],a=merits(s),c=s.combat,verified=s.proof.includes(m)
  const result=m===0&&d===2?line('The porter got up alone. The van turned the corner before you could film it.|搬运工自己站了起来。你还没拍到货车，它就拐弯了。|搬運工自己起返身。未影到架貨車，佢就轉咗彎。'):d===0||d===1?line(consequences[m][d]):small('The moment passed. You gained neither a pledge nor an extra record.|错过了机会，没能争取到支持或补充记录。|錯過咗機會，冇人承諾幫手，亦冇多一份紀錄。')
  const choice='<div class="decision">'+row('<div class="eyebrow">'+t(decision(s,m))+'</div>','<b>'+t(bonus)+'</b>')+result+'</div>'
  const progress=stats(verified?'Exhibit verified|证物已核实|證物已核實':'Exhibit unverified|证物未核实|證物未核實',t(clues[m])+(verified?' ✓':''))
  const advice=[
   'Photos identify the van. Tap LUMA POST above the case, then choose 19 in the winter log to verify the badge.|照片只确认车辆。点箱子上方的 LUMA POST，再在冬季记录中点19，核实工牌。|相片淨係認車。撳箱頂上面嘅 LUMA POST，再喺冬季紀錄揀19，核實職員證。',
   'Match LU 407 with the driver’s log.|查找车牌 LU 407。|搵返車牌 LU 407。',
   'Find the boat at south pier 04.|找南码头04号船。|搵南碼頭04號船。',
   'Check Vale’s mail in slot 806.|查韦尔的806号信格。|睇韋爾個806號信格。',
   'Find the canvas bag or break the seal.|找帆布袋或拆开封条。|搵帆布袋或者拆封。',
   'Read the fare line on the original.|核对原件上车费一行。|核對正本車費嗰行。',
   'The 16:20 scan still has the heading.|16:20的扫描件还有标题。|16:20嗰份仲有標題。',
   'Check 48 fares at 36 each.|核对48份车费，每份36。|對返48份車費，每份36。',
   'The families are at the lower stop.|家属在下站。|屋企人喺下站。',
   'Trace the loan to the flood wall.|贷款用在了防洪墙上。|筆貸款攞去起防洪牆。',
   'Look for Vale’s folder change at six.|找韦尔在六点移动文件的记录。|搵韋爾六點搬檔案嘅紀錄。',
   'Check for all 48 signatures.|确认48个签名。|數齊48個簽名。'
 ][m]
 const retry=verified?'':small(advice)+B('restart','Retry this chapter|重试本章|再試呢章')
 const count=c?c.hits+(c.lost||0):0
  const taskName=s.edition!==36?'Targets reached|完成目标|完成目標':tasks[m]||'Relays linked|已连接中继机|駁通嘅中繼機'
  const score=count?stats(taskName,c.hits+' / '+count):''
  const special=m===2?small(s.ringAt?'You pulled Eno onto the raft. One extra hit is covered.|你把埃诺拉上了筏子，多一次防护。|你拉咗埃諾上筏，多一次保護。':'The backup crew reached Eno. The call came through late.|接应船救起了埃诺，电话晚了一步。|接應船救咗埃諾，個電話遲咗先到。'):m===6?stats('Cases saved|抢救的黄箱|救返嘅黃箱',(s.cases||0)+' / 2'):m===7?stats('Bends cleared|安全过弯|安全過彎',(s.bends||0)+' / 4'):m===8?stats('Passengers helped|帮助的乘客|幫過嘅乘客',(s.passengers||0)+' / 6'):m===11?stats('Gates lifted|打开闸门|開閘次數',(s.gates||0)+(s.welder?1:0)+' / 5')+(s.welder?small('The welder you helped in Miren lifted one gate for you.|你在米伦帮助的焊工为你抬起了一道闸门。|你喺米倫幫過嘅焊工幫你開咗一道閘。'):''):''
  const photoNote=m===0&&count===4&&c.hits===4?small('Pilar spots the van from your photos. You’ll have more time for the first four actions.|皮拉尔凭照片认出了货车。下章前四次行动有额外时间。|皮拉爾睇相認出架貨車。下章頭四次行動會多啲時間。'):''
  const nextTitle=m===11?'Hear the decision|听取裁定|聽裁決':t('Next|下一章|下一章')+'　'+num(m+1)+' · '+t(person[who[m+1]])
  const route=s.routes.map(r=>routeName(r,m)).join(' · ')
  const earned=badges.map((v,k)=>a[k]?'<span class="pin">'+t(v)+'</span>':'').join('')
  const personal=graph(s.routes)+stats('Your route|所走路线|你行嘅路',route||'—')+stats('Actions / precise|行动 / 精准|行動 / 精準',s.hit+' / '+s.precise)+(count?stats('Best streak|最高连击|最高連擊','×'+c.best):'')+(earned?'<div class="lineup">'+earned+'</div>':'')
  const filed=m===11&&s.received?'<div class="signed">'+t('PORT RECEIPT|港口回执|碼頭收據')+'　U48 <svg viewBox="0 0 115 36"><path pathLength="1" d="M2 28Q50 -21 26 22T45 11Q36 34 65 9C33 41 60 30 76 19S97 14 81 25Q89 12 112 12"/></svg></div>':''
  html=hero+filed+choice+line(act.outro)+'<div class="tally">'+progress+score+photoNote+special+'</div>'+B('next',nextTitle,'primary')+caseStatus()+retry+fold(t('Chapter details|本章详情|本章詳情'),personal+small(rules)+(m>=9&&m<=10?small(eno):''))+pair(B('review','Dialogue|对话|對話'),B('list',chapters))
 }
 if(mode==='final'){
  const id=ending(s),end=endings[id]
  let beat=end.beats[part]
  if(!part&&(id===1||id===3)){
   const reason=s.hp<30?
     'Storm damage left the kit at '+s.hp+'%. Below 30%, the port can’t authenticate the originals.|暴雨损坏了设备，完好度只剩'+s.hp+'%。不足30%，港口无法验证原件。|暴雨整壞咗裝備，淨返'+s.hp+'%。唔夠三成，碼頭驗唔到正本。':
     exhibits<5?'The port could verify only '+exhibits+' of the five exhibits it needed.|港口需要5份核实证物，只核实了'+exhibits+'份。|碼頭要5份核實證物，淨係驗到'+exhibits+'份。':
     'The officer counts '+total+' records. Ten are required to hold the ferry.|申诉员数出'+total+'份记录。扣船需要10份。|申訴員數到'+total+'份紀錄。扣船要10份。'
   beat=t(reason)+(id===1?' '+t('The ferry sails. Half the wages are paid. The rest goes to arbitration.|渡轮开走了。先付一半工资，余款交仲裁。|隻船開咗。出住一半糧，尾數等仲裁。'):'')
  }
  html='<div class="photo" style="'+tile(id,2,3)+'"></div><div class="stack"><div class="eyebrow">'+t(cities[city[11]])+'　 /　'+(part+1)+' — '+end.beats.length+'</div><h2>'+t(end.title)+'</h2>'+line(beat)+B('turn',part===end.beats.length-1?'Your journey|旅程回顾|旅程回顧':resume,'primary')+'</div>'
 }
 if(mode==='summary'){
  const id=ending(s),rows=[...s.logs,s]
  const failure=[exhibits<5?'Fewer than 5 exhibits could be verified.|核实的证物不足5份。|核實到嘅證物唔夠5份。':'',total<10?'The claim needed 10 records in all.|申诉所需的记录不足10份。|申訴要有10份紀錄，你哋唔夠。':'',s.hp<30?'The kit fell below the port’s 30% minimum.|设备完好度低于港口要求的30%。|裝備狀況低過碼頭要求嘅三成。':''].filter(Boolean).map(t).join(' ')
  const whyHere=[1,3].includes(id)&&failure?small(failure):''
  const details=rows.map((r,i)=>{
   const record=s.proof.includes(i)?' ✓':' ×'
   return '<div class="entry"><span class="nums">'+num(i)+'</span><div><b>'+t(decision(s,i))+'</b><p class="small">'+t(clues[i])+record+'　·　'+r.routes.map(k=>routeName(k,i)).join(' / ')+'</p></div></div>'
  }).join('')
  const missing=clues.map((v,k)=>s.proof.includes(k)?'':num(k)+' '+t(v)).filter(Boolean)
  const notes=missing.length?small(t('Unverified exhibits|未核实证物|未核實證物')+'　'+missing.join(' / ')):''
  const history=map(rows)+small('A bend marks a side route. A tick marks a verified exhibit.|弯线表示支路，勾号表示证物已核实。|彎位係支路，有剔嘅證物就核實咗。')+details
  const archive=data.seen.map(i=>'<div class="entry"><div class="ending-still" style="'+tile(i,2,3)+'"></div><b>'+t(endings[i].title)+'</b></div>').join('')
  const totals=stats('Exhibits verified|核实证物|核實證物',exhibits+' / 12')+stats('Extra records|补充记录|額外紀錄',extra)+stats('Side routes|支路|支路',rows.flatMap(r=>r.routes).filter(Boolean).length+' / '+rows.flatMap(r=>r.routes).length)+stats('Best streak|最高连击|最高連擊','×'+Math.max(...rows.map(r=>r.best||r.combat?.best||0)))
  html='<div class="eyebrow">'+t(decision(s,11))+'　/　'+t(cities[city[11]])+'</div><h2>'+t(endings[id].title)+'</h2>'+line(why[id])+whyHere+caseStatus()+notes+B('credits','Closing credits|片尾|片尾','primary')+pair(B('list',chapters),B('home',home))+fold(t('Choices and routes|抉择与路线|抉擇同路線'),history)+fold(t('Case file|申诉档案|申訴檔案'),totals+small(rules))+fold(t('Endings seen|已看结局|睇過嘅結局')+'　'+data.seen.length+' / 6',archive)
 }
 if(mode==='credits')html='<div class="eyebrow">DEAD AHEAD　/　前路未明</div><h2>'+t('End of the line|终点|終點')+'</h2>'+line('An original game by Dennis Lee with AI-assisted story, software, art and sound.|Dennis Lee 原创游戏，故事、程序、美术和音效由 AI 辅助制作。|Dennis Lee 原創遊戲，故事、程式、美術同音效用咗 AI 協助製作。')+small('Three.js · OpenAI Image & Sound · Web Audio')+small('All people, places and events in this story are fictional.|故事中的人、地名和事件均属虚构。|故事入面嘅人物、地方同事件都係虛構。')+pair(B('list',chapters),B('home',home))+B(back,'Back|返回|返回')
 return '<div class="shell">'+html+'</div>'
}
