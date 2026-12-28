import {fileLine,cast} from './inquiry47.js?v=49'
import {accounts,titles,epilogues} from './journal44.js?v=48'
import {filmed} from './witness41.js?v=49'
import {review39} from './extension39.js?v=49'
import {words} from './words38.js?v=49'
import {enabled} from './narration38.js?v=49'
import {brief as briefs,takes,routeNames,lineFor} from './take37.js?v=49'
import {paths} from './encounters.js?v=49'
import * as book from './story.js?v=49'
import {story,clues,choices,consequences,endings} from './story.js?v=49'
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
const chapterArt=i=>'background-image:url(frame44-'+num(i)+'.webp?v=45);background-position:center;background-size:cover'
const decision=(s,m)=>m===11&&s.defaultSealed?'Names sealed by default|默认封存姓名|自動封存人名':choices[m][s.record[m]]||(['Porter or van|搬运工或货车|搬運工定貨車','Crew or flight|工友或航班|工友定航班','Raft or case|救生筏或箱子|救生筏定箱','Clerk or register|前台或登记簿|前台定登記簿','Guard or mailbag|邮务员或邮袋|郵務員定郵袋','Skiff or papers|小艇或文件|小艇定文件','Crew or order|工友或指令|工友定指令','Coach or log|大巴或记录|旅巴定紀錄','Family or statement|家属或口供|屋企人定口供','Union or bank|工会或银行|工會定銀行','Eno’s name|埃诺的名字|埃諾個名','Filing|提交|遞交'][m])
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
 const photo='<div class="photo" style="'+chapterArt(m)+'"></div>'
 const clock=t(day(m))+' '+times[m]
 const soloRoad=m===0||m===1||m===7
 const replay=soloRoad?'Chase again|重新追车|再追一次':'Fly again|重新试飞|再飛一次'
 const preview=data.sample?'<p class="eyebrow">'+t('Finale preview · Sample case · Save unchanged|结局试玩 · 示例档案 · 不影响存档|結局試玩 · 示例檔案 · 唔影響存檔')+'</p>':data.preview?'<p class="eyebrow">'+t(soloRoad?'Solo chase · Campaign save unchanged|单独追车 · 不影响剧情存档|單獨追車 · 唔影響故事存檔':'Solo flight · Campaign save unchanged|单独试飞 · 不影响剧情存档|單獨試飛 · 唔影響故事存檔')+'</p>':''
 const fullGame='Full game|完整游戏|完整遊戲'
 const listen=enabled(opt)?B('listen','<svg viewBox="0 0 24 24" aria-hidden="true"><g class="speak38"><path d="M2 9h4l6-5v16l-6-5H2z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15 8q4 4 0 8M18 5q7 7 0 14"/></g><path class="stop38" d="M5 5h14v14H5z"/></svg><span>'+t('Listen|听旁白|聽旁白')+'</span>','voice38','aria-label="'+t('Listen to narration|播放旁白|播放旁白')+'" aria-pressed="false"'):''
 const hero='<div class="hero"><div class="face" style="'+tile(who[m],2,2)+'"></div><div><div class="eyebrow">'+num(m)+' / 12 · '+tag+' · '+location+' · '+clock+'</div><h2>'+t(act.title)+'</h2></div>'+(['intro','debrief'].includes(mode)?listen:'')+'</div>'
 const resume='Continue|继续|繼續',options='Settings|设置|設定',chapters='Chapters|章节|章節',home='Main menu|主菜单|主選單'
 const brief=briefs[m],guide='Tap only when the amber line appears. Start with the yellow case.|出现橙线时才需要点按。先点黄箱。|見到橙線先要撳。先撳黃箱。'
 const stats=(a,b)=>'<div class="statrow"><span>'+t(a)+'</span><b>'+b+'</b></div>'
 const line=(v)=>'<p>'+t(v)+'</p>',small=v=>'<p class="small">'+t(v)+'</p>'
 const prose=values=>'<div class="prose44">'+values.map(line).join('')+'</div>'
 const chapterCopy=(i,after=false)=>{
  const chapter=story[i],text=accounts[i]
  const original=t(after&&i===6&&mode==="debrief"&&s.record[6]!==1?
   'All three welders made the roof. We left without a copy of the order.|三名焊工都上了屋顶。我们没能带走书面指令。|三個師傅都上咗天台。我哋冇帶走份指示。':after?chapter.outro:chapter.intro)
  const continuation=t(text[+after])
  return '<p class="caption44">'+original+(l?'':' ')+continuation+'</p>'
 }
 const entry44=(i,after=false)=>'<div class="memo44"><div class="eyebrow">'+t(titles[i][+after])+'</div>'+prose([accounts[i][after?3:2]])+'</div>'
 const more44=(title,content,extra='')=>'<details class="account44 '+extra+'"><summary>'+title+'</summary>'+content+'</details>'
 const arrival44=i=>chapterCopy(i)+more44(t(titles[i][0]),prose([accounts[i][2]]))
 const release44=i=>chapterCopy(i,true)+(i===9&&!s.proof.includes(9)?small('The bank described the register. Without a photo of the handover, the port can’t verify it.|银行解释了登记簿的内容。没有交接照片，港务处无法核实。|銀行講咗登記冊嘅內容。冇交收相，碼頭核實唔到。'):'')
 const rec=s?.record.slice(0,11)||[],extra=rec.filter(n=>n===1).length,pledges=rec.filter(n=>n===0).length
 const exhibits=s?.proof.length||0,total=exhibits+extra
 const caseStatus=()=>{
  const mark=(name,value,min,suffix='')=>'<div class="'+(value>=min?'yes':'no')+'"><span>'+t(name)+'</span><b>'+value+suffix+'</b><small>'+t('min |至少 |最少 ')+min+suffix+'</small></div>'
  const context=exhibits>=5&&total>=10&&pledges>=3&&s.hp>=30&&s.m<11?
   small(s.m===7?'We have a case. Will anyone risk testifying?|证物已足够。有人愿意冒险作证吗？|證物夠喇。邊個肯冒險作證？':s.m===8?'The witnesses want protection. Who holds the original register?|证人要求保护。登记簿原件在谁手上？|證人想有人保護。邊個揸住本登記冊正本？':s.m===9?'We know who moved the money. Who authorised it?|钱的去向查清了。是谁批的？|查到筆錢去咗邊。邊個批㗎？':s.m===10&&s.record[10]===0?'You promised Eno privacy. A public filing would name him.|你答应为埃诺保密。公开提交会披露他的姓名。|你應承咗埃諾保密。公開交表會寫佢個名。':'Enough to request a hearing. A public filing still exposes witnesses.|已够申请听证。公开提交仍会暴露证人身份。|夠申請聆訊喇。公開交表仍然會曝光證人嘅身份。'):''
  return context+'<div class="file-counts">'+mark('Exhibits|核实证物|核實證物',exhibits,5)+mark('All records|记录总数|紀錄總數',total,10)+mark('Hearing pledges|听证支持|聆訊支持',pledges,3)+mark('Kit|设备|裝備',s.hp,30,'%')+'</div>'
 }
 const rules='To hold the ferry, keep 5 exhibits, 10 records in all and 30% kit. A public hearing also needs 3 pledges. If the ferry sails, 5 pledges can still secure shelter.|扣船需要5份核实证物、共10份记录，设备完好度至少30%。公开听证还需3人支持。若船已开，5人支持仍能安排住宿。|扣船要有5份核實證物、合共10份紀錄，裝備要有三成。公開聆訊仲要3個人撐。船開咗，有5個人撐都可以安排住宿。'
 const eno='Eno will consider signing a sealed claim if you shielded him, earned six pledges and kept all 12 exhibits plus three extra records.|如果你保护了埃诺，得到六人支持，并集齐12份证物和3份补充记录，他会考虑在保密申诉书上签名。|你保護咗埃諾，有六個人撐，集齊12份證物加3份額外紀錄，佢就會考慮喺保密申訴書度簽名。'
 const bonus=m===11?'':s?.record[m]===0?'Pledge +1|支持 +1|支持 +1':s?.record[m]===1?'Record +1|记录 +1|紀錄 +1':''
 const routeName=(r,i)=>t(r?(routeNames[i]||paths[i])[r<0?0:1]:'Main route|主路|大路')
 let html=''
 const newGame=s&&!data.preview?B('newgame','New game|新游戏|新遊戲','ghost new42'):''
 if(mode==='newgame'&&newGame){
  const confirm=t('Start a new game?|开始新游戏？|開新遊戲？')
  const warning='Starting at chapter 1 replaces your current journey. Unlocked chapters, endings and settings stay.|将从第一章重新开始，替换当前旅程。已解锁的章节、结局和设置都会保留。|會由第一章重新出發，取代而家嘅旅程。解鎖咗嘅章節、結局同設定都會保留。'
  html='<div class="reset42" role="group" aria-labelledby="new42"><div class="eyebrow">'+t('Current chapter|当前章节|而家玩緊')+'  '+num(m)+'  /  '+location+'</div><h2 id="new42">'+confirm+'</h2>'+line(warning)+B('confirmnew','Start from chapter 1|从第一章开始|由第一章開始','primary')+B('cancelnew','Cancel|取消|取消')+'</div>'
 }
 if(mode==='home'){
  const start=!s?'Start journey|开始旅程|出發':data.screen==='summary'?'Your journey|旅程回顾|旅程回顧':data.screen==='final'?'Hear the decision|听取裁定|聽裁決':t(resume)+' · '+num(m)+' '+tag
  return '<div class="poster"></div><div class="wash"></div><div class="shell">'+row('<span class="mark"><i class="logo"></i>'+B('titleaudio','<i aria-hidden="true"></i><span>'+t(opt.mute?'Unmute|取消静音|開聲':'Play sound|播放声音|播放聲音')+'</span>','sound42')+'</span>',languages)+'<div class="start"><div><div class="eyebrow">前 路 未 明　 /　 '+t('12 CHAPTERS|12 章|12 章')+' </div><h1>DEAD<br><span>AHEAD</span></h1></div><p class="tag">'+t('Someone signed for your delivery.<br>They used your name.|有人签收了你的货。<br>用的是你的名字。|有人簽收咗你件貨。<br>用嘅係你個名。')+'</p>'+B('start',start,'primary')+'<div class="tools42">'+newGame+B('list',chapters)+B('settings',options)+'</div>'+'</div></div>'
 }
 if(mode==='intro')html=photo+'<div class="stack">'+preview+hero+(book.aims?'<div class="eyebrow">'+t(book.aims[m])+'</div>':'')+arrival44(m)+(m===11?more44(t('Filing rules|申诉条件|申訴條件'),caseStatus()+small(rules)):'')+small(m===0?guide:brief)+B('go',t('Play as |扮演|扮演')+tag,'primary')+row(B('home',home),languages)+(m===11?fold(t('Eno’s request|埃诺的请求|埃諾嘅請求'),small(eno)):'')+'</div>'
 if(mode==='pause')html=hero+B('resume',resume,'primary')+pair(B('settings',options),B('review','Review dialogue|回看对话|重溫對話'))+pair(B('list',chapters),B('restart','Restart chapter|本章重来|重玩呢章'))+newGame+small(m===0?guide:brief)+caseStatus()+small(rules)+fold(t('Route|路线|路線'),graph(s.routes)+(m===11?small(eno):''))+row(B('home',home),languages)
 if(mode==='review'){
  const lines=takes[m].filter(e=>e.line&&e.a<=s.t).map(e=>lineFor(s,e))
  const track=enabled(opt)?words[m].slice(0,lines.length+1+((s.phase==='done'||!s.phase&&s.t>=30)?1:0)):[]
  const newLines=review39(s)
  const replay=newLines.length?fold(t('Field notes|现场记录|現場紀錄'),newLines.map(v=>'<div class="transcript">'+t(v)+'</div>').join('')):''
  const narration=track.length?fold(t('Narration|旁白|旁白'),track.map(v=>'<div class="transcript">'+t(v)+'</div>').join('')):''
  html=head('Dialogue|对话|對話')+hero+narration+replay+chapterCopy(m)+entry44(m)+(s.phase==='done'?chapterCopy(m,true)+entry44(m,true):'')+'<div class="conversation">'+lines.map(v=>'<div class="transcript">'+t(v)+'</div>').join('')+'</div>'+B(back,'Back|返回|返回','primary')
 }
 if(mode==='settings'){
  const toggle=(key,title)=>row(t(title),B('set'+key,opt[key]?'On|开|開':'Off|关|關','ghost '+(opt[key]?'on':''),'aria-label="'+t(title)+'" aria-pressed="'+!!opt[key]+'"'))
  const volume=(k,v)=>row('<label for="'+k+'">'+t(v)+'</label>','<input id="'+k+'" type="range" min="0" max="1" step=".05" value="'+(opt[k]??.9)+'">')
  const restore=B('restoreaudio','Restore sound & test|恢复并测试声音|恢復同測試聲音','ghost restore43')+'<div id="test43" class="small" role="status"></div>'
  const direct=toggle('media','Direct music|直接播放音乐|直接播放音樂')+small('If the score stays silent, try Direct music. On some phones the volume buttons control this mode.|如果听不到配乐，请试用直接播放音乐。部分手机需用机身音量键调节。|聽唔到配樂就試吓直接播放音樂。部分手機要用機身音量掣調校。')
  html=head(options)+languages+toggle('mute','Mute|静音|靜音')+restore+direct+toggle('narration','Narration|旁白|旁白')+volume('voice','Voice volume|旁白音量|旁白音量')+(l&&opt.narration?toggle('useLocal','Device voice|优先使用普通话|優先用廣東話')+small('Use an installed voice if available. Otherwise the recorded English narrator plays.|有本机普通话语音时优先使用，否则播放英文录音。|有內置廣東話語音就會用，否則播放英文錄音。'):'')+volume('music','Music|音乐|音樂')+volume('effects','Effects|音效|音效')+toggle('captions','Dialogue captions|对话字幕|對話字幕')+toggle('reduce','Reduce motion|减少动态|減少動態')+toggle('reading','More reading time|延长字幕时间|加長字幕時間')+toggle('assist','Wider touch area|扩大点按范围|加大觸控範圍')+row(t('Graphics|画质|畫質'),'<div>'+['Auto|自动|自動','Low|低|低','High|高|高'].map((v,k)=>B('q'+k,v,'chip '+(k===opt.quality?'on':''))).join('')+'</div>')+small('Listen first. Tap when the gold line appears. Pause to review the dialogue. Each clear action restores 1% kit.|先看对话。金线出现后才需点按。暂停可回看对话。完成动作可恢复1%设备。|睇完對話，見到金線先撳。暫停可以重溫對話。做到動作就補返1%裝備。')+B('credits','Credits|制作名单|製作名單')
 }
 if(mode==='list')html=head(chapters)+small('Replay starts from the chapter save and replaces your active run. Unlocked chapters stay open.|重玩会从该章存档开始，替换当前进度。已解锁章节保留。|重玩會由嗰章存檔開始，取代而家進度。解鎖咗嘅章節會保留。')+'<div class="chapters">'+story.map((c,i)=>B('pick'+i,'<span class="nums">'+num(i)+'</span><div class="photo" style="'+(data.base[i]?chapterArt(i):'background-image:none')+'"></div>'+(data.base[i]?t(c.title):'···')+'<span>'+(data.base[i]?t(cities[city[i]]):'—')+'</span>',s&&i===m?'here':'',data.base[i]?s&&i===m?'aria-current="step"':'':'disabled')).join('')+'</div>'
 const resultFor=(m,d)=>m===2&&d===0?line('You marked the raft. The rescue crew followed your signal.|你标记了救生筏，救援船循信号赶来。|你標低咗架筏，救援船跟住訊號趕到。'):
  m===2&&d===2?line('You lost sight of the raft long enough to miss the marker.|视线被挡，没来得及标记救生筏。|一時睇唔到隻筏，趕唔切標低位置。'):
  m===9&&d===2?line('The courier keeps the register. He’ll call the union before handing it over.|信使暂时保管登记簿，等联系上工会再交接。|信差暫時攞住本登記冊，聯絡到工會先交收。'):
  m===0&&d===2?line('The porter got up alone. The van turned the corner before you could film it.|搬运工自己站了起来。你还没拍到货车，它就拐弯了。|搬運工自己起返身。未影到架貨車，佢就轉咗彎。'):d===0||d===1?line(consequences[m][d]):small('This choice timed out. The crew made their own arrangements.|错过了机会，没能争取到支持或补充记录。|錯過咗機會，冇人承諾幫手，亦冇多一份紀錄。')
 if(mode==='debrief'){
  const d=s.record[m],a=merits(s),verified=s.proof.includes(m)
  const tile=m===0&&d===0&&s.helpAt!=null?'grip':m===2&&s.ringAt?'ring':filmed(s)&&d===0?'box':''
  const photo=tile?'<span aria-hidden="true" class="proof41 '+tile+'"></span>':''
  const result=resultFor(m,d)
  const choice='<div class="decision">'+row('<div class="eyebrow">'+t(decision(s,m))+'</div>','<b>'+t(bonus)+'</b>')+photo+result+'</div>'
  const progress=m===0?stats('Badge 19 photo|19号工牌照片|19號證相片',t(verified?'On file ✓|已存档 ✓|已存檔 ✓':'Missing|未拍到|冇影到')):stats(verified?'Exhibit verified|证物已核实|證物已核實':'Exhibit unverified|证物未核实|證物未核實',t(clues[m])+(verified?' ✓':''))
  const advice=[
   'Photograph 19 above the case.|拍下箱子上方的19。|影低個箱上面嘅19。',
   'Check the plate of mail van LU 407.|认准邮车 LU 407。|認住郵車 LU 407。',
   'Look for U48 on the mail launch.|找出载着 U48 的邮船。|搵返載住 U48 嘅郵船。',
   'Check Vale’s mail in slot 806.|查韦尔的806号信格。|睇韋爾個806號信格。',
   'Check the leather tag on PM 48.|核对 PM 48 的皮质吊牌。|核對 PM 48 嘅皮牌。',
   'Read the fare line on the original.|核对原件上车费一行。|核對正本車費嗰行。',
   'The 16:20 scan still has the heading.|16:20的扫描件还有标题。|16:20嗰份仲有標題。',
   'Signal the coach in the rear-view mirror.|在后视镜里给大巴打信号。|用倒後鏡同旅巴打燈。',
   'The radio sits in a yellow charger.|对讲机在黄色充电座上。|對講機喺黃色充電座度。',
   'Follow the bike with the orange box.|追上载着橙箱的摩托车。|跟實載住橙箱架電單車。',
   'Look for Vale’s folder change at six.|找韦尔在六点移动文件的记录。|搵韋爾六點搬檔案嘅紀錄。',
   'Press the red desk stamp.|按下桌上的红色印章。|撳低枱面個紅色印。',
 ][m]
 const retry=verified?'':small(advice)+B('restart','Retry this chapter|重试本章|再試呢章')
  const repaired=s.kitBefore46==null?0:Math.max(0,s.hp-s.kitBefore46)
 const gain46=repaired?' · '+t('Kit|设备|裝備')+' +'+repaired+'%':''
 const detail=s.inquiry47&&s.followed?small(fileLine(m))+small('Cover earned for the next missed action|下次失误可获保护|下次失手有保障'):filmed(s)?small('12:10:29 · Handover recorded|12:10:29 · 已录下交接|12:10:29 · 影低咗交收'):s.phase==='done'&&s.followed?small((['Dispatch blocked badge 19. Payroll can’t use it again.|调度已停用19号工牌，工资组无法再用。|調度已經停用19號證，出糧嗰組用唔到喇。','Express booked|已订快车|訂咗快車','Van tracked · Cover earned|锁定邮车 · 可抵消一次失误|跟到郵車 · 可以擋一次失誤','The clerk released U48 to Irena.|前台将 U48 交给伊雷娜。|前台將 U48 交咗畀伊蓮娜。','Stack protected|保护原件|保住正本','Fare confirmed · A backup for the hearing|车费已确认 · 听证有了后备证据|車費確認咗 · 聽證多份後備證據','Valve closed · Cover earned|阀门已关 · 可抵消一次失误|閂咗水掣 · 可以擋一次失誤','Fare list stamped|车费表盖章|車費表蓋咗印','His private words stay off the record.|私下谈话没有录音。|私底下講嘅嘢冇錄低。','Clocks matched · Cover earned|时钟已同步 · 可抵消一次失误|對啱時間 · 可以擋一次失誤','Irena withdrew her own approval.|伊雷娜撤回了自己的审批。|伊蓮娜撤回咗自己嘅批核。'])[m]||'')+([1,4,7].includes(m)&&gain46?small(gain46.slice(3)):''):''
 const special=m===2?small(s.ringAt?'Eno caught your line. You have cover for one mistake.|埃诺抓住了绳子，可抵消一次失误。|埃諾捉到條繩，可以抵銷一次失誤。':'The backup crew reached Eno.|接应船救起了埃诺。|接應船救咗埃諾。'):m===8&&s.passengers?small('Pilar trusts you with her family.|皮拉尔放心把家人交给你。|皮拉爾放心將屋企人交畀你。'):''
  const status46=exhibits<5?stats('Exhibits needed for a hearing|听证所需证物|聆訊所需證物',exhibits+' / 5'):total<10?stats('Records needed to hold the ferry|扣船需要的记录|扣船要有嘅紀錄',total+' / 10'):pledges<3?stats('Public hearing pledges|公开听证承诺|公開聆訊承諾',pledges+' / 3'):''
  const nextTitle=m===11?'Hear the decision|听取裁定|聽裁決':t('Next|下一章|下一章')+'　'+num(m+1)+' · '+t(person[who[m+1]])
  const route=s.routes.map(r=>routeName(r,m)).join(' · ')
  const earned=badges.map((v,k)=>a[k]?'<span class="pin">'+t(v)+'</span>':'').join('')
  const personal=graph(s.routes)+stats('Your route|所走路线|你行嘅路',route||'—')+stats('Actions / precise|行动 / 精准|行動 / 精準',s.hit+' / '+s.precise)+(earned?'<div class="lineup">'+earned+'</div>':'')
  const filed=m===11&&s.received?'<div class="signed">'+t('PORT RECEIPT|港口回执|碼頭收據')+'　U48 <svg viewBox="0 0 115 36"><path pathLength="1" d="M2 28Q50 -21 26 22T45 11Q36 34 65 9C33 41 60 30 76 19S97 14 81 25Q89 12 112 12"/></svg></div>':''
  if(data.preview&&!data.sample)return '<div class="shell">'+hero+choice+release44(m)+progress+special+detail+B('restart',replay,'primary')+entry44(m,true)+pair(B('review','Dialogue|对话|對話'),B('home',fullGame))+preview+'</div>'
  html=hero+filed+choice+B('next',nextTitle,'primary')+release44(m)+special+more44(t(titles[m][1]),prose([accounts[m][3]]))+retry+fold(t('Chapter details|本章详情|本章詳情'),'<div class="tally">'+progress+detail+status46+'</div>'+caseStatus()+personal+small(rules)+(m>=9&&m<=10?small(eno):''))+pair(B('review','Dialogue|对话|對話'),B('list',chapters))
 }
 if(data.preview&&!data.sample&&mode==='pause')html=hero+preview+B('resume',resume,'primary')+pair(B('review','Dialogue|对话|對話'),B('settings',options))+pair(B('restart',replay),B('home',fullGame))+small(brief)+languages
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
  const last=part===end.beats.length-1
  const still=part===3?'<div class="epilogue39" style="'+tile(id,3,2)+'"></div>':''
  html=still+'<div class="screening">'+row('<div class="eyebrow">'+t('Senda   /   Sunday   ·   18:00|森达   /   周日   ·   18:00|森達   /   星期日   ·   18:00')+'</div>',B('freeze','Ⅱ','freeze','aria-label="'+t('Pause film|暂停动画|暫停動畫')+'"'))+'<div class="film39"><i></i></div></div><div class="verdict"><div class="row"><div class="eyebrow">'+t('The decision|裁定|裁決')+'　'+(part+1)+' / '+end.beats.length+'</div>'+(!part?listen:'')+'</div><h2>'+t(end.title)+'</h2>'+line(beat)+'<div class="row">'+B('rewind','↺ '+t('Replay|重播|重播'))+B('turn',last?'Your journey|旅程回顾|旅程回顧':resume,'primary')+'</div></div>'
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
  const filed47=cast.filter(i=>s.logs[i]?.finding47).map(i=>line(fileLine(i))).join('')
  const appendix47=filed47?more44(t('Witness exhibits|证人材料|證人附件'),filed47):''
  const archive=data.seen.map(i=>'<div class="entry"><div class="ending-still" style="'+tile(i,2,3)+'"></div><b>'+t(endings[i].title)+'</b></div>').join('')
  const totals=stats('Exhibits verified|核实证物|核實證物',exhibits+' / 12')+stats('Extra records|补充记录|額外紀錄',extra)+stats('Side routes|支路|支路',rows.flatMap(r=>r.routes).filter(Boolean).length+' / '+rows.flatMap(r=>r.routes).length)+stats('Best streak|最高连击|最高連擊','×'+Math.max(...rows.map(r=>r.best||r.combat?.best||0)))
  // A finale rehearsal never exposes the rest of the campaign.
  const readingRoom=data.sample?'':more44(t('Read the full story|阅读完整故事|重溫完整故事'),story.map((v,i)=>more44(num(i)+'　'+t(v.title),
    '<div class="prose44"><div class="eyebrow">'+t(person[who[i]])+'  /  '+t(cities[city[i]])+'  /  '+t(day(i))+' '+times[i]+'</div>'+
    chapterCopy(i)+line(accounts[i][2])+(i<11?resultFor(i,s.record[i]):'')+
    chapterCopy(i,true)+line(accounts[i][3])+'</div>')).join('')+more44(t(endings[id].title),prose([...endings[id].beats,...epilogues[id]])),'library44')
  const coda='<section class="memo44"><div class="eyebrow">'+t('Epilogue|尾声|尾聲')+'</div>'+prose(epilogues[id])+'</section>'
  html=(data.sample?preview:'')+'<div class="eyebrow">'+t(decision(s,11))+'　/　'+t(cities[city[11]])+'</div><h2>'+t(endings[id].title)+'</h2>'+line(why[id])+whyHere+appendix47+coda+more44(t(titles[11][1]),release44(11)+prose([accounts[11][3]]))+readingRoom+fold(t('The decision|裁定|裁決'),endings[id].beats.map(line).join(''))+(s.restored?small('The painter’s message and your fare comparison restored the lost carbon copy.|油漆工的消息和车费核对补上了缺失的存根。|髹油師傅個訊息同車費核對補返張底單。'):'')+caseStatus()+pair(B('replayfilm','Replay ending|重看结局|重睇結局'),B('restart','Replay finale|重玩终章|重玩尾章'))+notes+B('credits','Closing credits|片尾|片尾','primary')+newGame+pair(B('list',chapters),B('home',home))+fold(t('Choices and routes|抉择与路线|抉擇同路線'),history)+fold(t('Case file|申诉档案|申訴檔案'),totals+small(rules))+fold(t('Endings seen|已看结局|睇過嘅結局')+'　'+data.seen.length+' / 6',archive)
 }
 if(mode==='credits')html='<div class="eyebrow">DEAD AHEAD　/　前路未明</div><h2>'+t('End of the line|终点|終點')+'</h2>'+line('An original game by Dennis Lee with AI-assisted story, software, art and sound.|Dennis Lee 原创游戏，故事、程序、美术和音效由 AI 辅助制作。|Dennis Lee 原創遊戲，故事、程式、美術同音效用咗 AI 協助製作。')+small('Three.js · OpenAI Image & Sound · Web Audio')+small('VoiceCaster · Bryn · Malcolm · Ffion · Malik')+small('AI narration in English. Mandarin and Cantonese use installed device voices.|英文旁白由 AI 生成。普通话和粤语旁白使用设备内置语音。|英文旁白由 AI 生成。普通話同廣東話旁白用裝置內置語音。')+small('All people, places and events in this story are fictional.|故事中的人、地名和事件均属虚构。|故事入面嘅人物、地方同事件都係虛構。')+pair(B('list',chapters),B('home',home))+B(back,'Back|返回|返回')
 return '<div class="shell">'+html+'</div>'
}
