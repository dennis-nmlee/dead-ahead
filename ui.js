import {cues,caption} from './rhythm.js?v=33'
import {sprint,replies} from './sprint.js?v=33'
import {paths} from './encounters.js?v=34'
import {docket} from './checks.js?v=33'
import * as book from './story.js?v=33'
import {story,clues,choices,consequences,endings} from './story.js?v=33'
import {cities,city,person,who,times} from './routes.js?v=33'
import {merits,ending} from './state.js?v=33'
export const lang=(l,v)=>v?.split('|')[l]||v?.split('|')[0]||''
export const num=i=>String(i+1).padStart(2,'0')
const badges=['First responder|救援先锋|救人先鋒','Side road|支路探索|行支路','Steady hand|连续命中|連續命中','On the beat|节奏精准|啱啱好','Close call|千钧一发|有驚無險','On the record|证据在手|有證有據']
const why=[
 'You filed publicly with enough evidence and support.|证据和人证充足，你选择了公开申诉。|有齊人證物證，你揀咗公開申訴。',
 'You put people first. They turned up even without a complete paper trail.|你优先帮人，文件不全也有人出面。|你幫人先，啲文件唔齊都有人出面。',
 'You kept the names private and gathered enough independent records.|你保密姓名，也找到了足够的独立记录。|你保密人名，又搵到足夠獨立紀錄。',
 'Too little support or usable evidence survived the journey.|最后能用的证据或愿意出面的人不够。|可用嘅證據或者肯出面嘅人唔夠。',
 'You exposed names before earning the crew’s trust.|你还没赢得信任就公开了姓名。|工友未信你，你就公開咗人名。',
 'Every lead survived. All four earned trust and you protected the clerk.|证据齐全，四人都赢得信任，你还保护了文员。|證據齊晒，四個人都贏得信任，你仲保護咗文員。'
]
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
 const languages='<div class="lang">'+['EN','简体','粵語'].map((n,i)=>B('lang'+i,n,l===i?'on':'')).join('')+'</div>'
 const row=(a,b)=>'<div class="row">'+a+b+'</div>',pair=(a,b)=>'<div class="pair">'+a+b+'</div>'
 const head=(title)=>row('<h2>'+t(title)+'</h2>',B(back,'← '+t('Back|返回|返回')))
 const photo='<div class="photo" style="'+tile(m,3,4)+'"></div>'
 const deadline=m<8?'':' · '+t('Ferry|放船|放船')+' 18:00'
 const hero='<div class="hero"><div class="face" style="'+tile(who[m],2,2)+'"></div><div><div class="eyebrow">'+num(m)+' / 12　'+location+'　'+times[m]+deadline+'　/　30s'+'</div><h2>'+t(act.title)+'</h2></div></div>'
 const resume='Continue|继续|繼續',options='Settings|设置|設定',chapters='Chapters|章节|章節',home='Main menu|主菜单|主選單'
 const guide='The missing case triggered a recall. Tap the drones in gold sights to disable them. Six in a row repairs your kit. Tap rings to act. At forks, wait to go straight.|货箱失踪，系统派出无人机追缴。点击金色准星中的无人机让它停机。连中六次可修复设备。点击圆环行动，岔路不点就直走。|貨箱唔見咗，系統派航拍機嚟追。撳金色準星入面嘅航拍機令佢停機。連中六次就整返好部分裝備。撳圓圈行動，路口唔撳就直行。'
 const brief=m===3?'Shoot silent pulses at the gold scanner lenses. Spare the blue mail carriers for cover.|向金色镜头发射静音脉冲。放过蓝色邮机可获得防护。|向金色鏡頭發射靜音脈衝。放過藍色郵機就有保護。':cues[m]
 const stats=(a,b)=>'<div class="statrow"><span>'+t(a)+'</span><b>'+b+'</b></div>'
 const line=(v)=>'<p>'+t(v)+'</p>',small=v=>'<p class="small">'+t(v)+'</p>'
 let html=''
 if(mode==='home'){
  return '<div class="poster"></div><div class="wash"></div><div class="shell">'+row('<span class="mark"><i class="logo"></i></span>',languages)+'<div class="start"><div><div class="eyebrow">前 路 未 明　 /　 12 × 30s</div><h1>DEAD<br><span>AHEAD</span></h1></div><p class="tag">'+t('Someone signed for your delivery.<br>They used your name.|有人签收了你的货。<br>用的是你的名字。|有人簽收咗你件貨。<br>用嘅係你個名。')+'</p>'+B('start',s?resume:'Start journey|开始旅程|出發','primary')+pair(B('list',chapters),B('settings',options))+'</div></div>'
 }
 if(mode==='intro')html=photo+'<div class="stack">'+hero+(book.aims?'<div class="eyebrow">'+t(book.aims[m])+'</div>':'')+line(act.intro)+(m===11?docket(s,l):'')+small(m===0?guide:brief)+B('go','Follow '+tag+'|跟随'+tag+'|跟住'+tag,'primary')+row(B('home',home),languages)+'</div>'
 if(mode==='pause')html=hero+B('resume',resume,'primary')+pair(B('settings',options),B('review','Review dialogue|回看对话|重溫對話'))+pair(B('list',chapters),B('restart','Restart leg|本章重来|重玩呢章'))+graph(s.routes)+docket(s,l)+small(guide)+row(B('home',home),languages)
 if(mode==='review'){
  const lines=s.t>=30?[...act.beats]:sprint[m].slice(0,caption(m,s.t)+1)
  if(m===2&&s.t<30&&lines.length===6&&!s.done[10])lines.pop()
  const answer=replies[m]?.[s.record[m]]
  if(answer)lines.splice(s.t>=30?lines.length:5,0,answer)
  html=head('Dialogue|对话|對話')+line(act.intro)+lines.map(v=>'<div class="transcript">'+t(v)+'</div>').join('')+B(back,'Back|返回|返回','primary')
 }
 if(mode==='settings'){
  const toggle=(key,title)=>row(t(title),B('set'+key,opt[key]?'On|开|開':'Off|关|關','ghost '+(opt[key]?'on':'')))
  const volume=(k,v)=>row('<label for="'+k+'">'+t(v)+'</label>','<input id="'+k+'" type="range" min="0" max="1" step=".05" value="'+opt[k]+'">')
  html=head(options)+languages+toggle('mute','Mute|静音|靜音')+volume('music','Music|音乐|音樂')+volume('effects','Effects|音效|音效')+toggle('captions','Dialogue captions|对话字幕|對話字幕')+toggle('reduce','Reduce motion|减少动态|減少動態')+toggle('assist','Longer tap windows|延长点击时间|加長反應時間')+row(t('Graphics|画质|畫質'),'<div>'+['Auto|自动|自動','Low|低|低','High|高|高'].map((v,k)=>B('q'+k,v,'chip '+(k===opt.quality?'on':''))).join('')+'</div>')+small(guide)+B('credits','Credits|制作名单|製作名單')
 }
 if(mode==='list')html=head(chapters)+small('Replay starts from the chapter save and replaces your active run. Unlocked chapters stay open.|重玩会从该章存档开始，替换当前进度。已解锁章节保留。|重玩會由嗰章存檔開始，取代而家進度。解鎖咗嘅章節會保留。')+'<div class="chapters">'+story.map((c,i)=>B('pick'+i,'<span class="nums">'+num(i)+'</span><div class="photo" style="'+tile(i,3,4)+'"></div>'+(data.base[i]?t(c.title):'···')+'<span>'+(data.base[i]?t(cities[city[i]]):'—')+'</span>','',data.base[i]?'':'disabled')).join('')+'</div>'
 if(mode==='debrief'){
  const d=s.record[m],a=merits(s)
  const c=s.combat,perfect=c&&c.hits>0&&c.shots===c.hits&&!c.lost
  const challenge=c?stats('Perfect stage · no missed shots|完美一关 · 弹无虚发|完美一關 · 彈無虛發',perfect?'✓':c.hits+' / '+(c.lost+c.shots)):''
  html=hero+line(act.outro)+'<div class="rule"></div><div class="eyebrow">'+t(choices[m][d]||'No intervention|未干预|冇出手')+'</div>'+(d===2?small(t('Missed|错过|錯過')+' · '+choices[m].map(t).join(' / ')):line(consequences[m][d]))+B('next',m===11?'Hear the decision|听取裁定|聽裁決':'Next chapter|下一章|下一章','primary')+graph(s.routes)+'<div class="route-name">'+t('Your route|所走路线|你行嘅路')+'　'+(s.routes.map(r=>t(r?paths[m][r<0?0:1]:'Main route|主路|大路')).join(' • ')||'—')+'</div>'+'<div>'+stats('Verified exhibit|核实证物|核實證物',t(clues[m])+(s.proof.includes(m)?' ✓':t(' · unverified| · 副本未核实| · 副本未核實')))+(!s.proof.includes(m)?small('No verified copy. Extra records still count separately.|副本未核实，额外记录另计。|副本未核實，額外紀錄另計。'):'')+([2,5,8,10].includes(m)?docket(s,l):'')+(m===6?stats('Cases saved|抢救的黄箱|救返嘅黃箱',(s.cases||0)+' / 2'):m===7?stats('Bends cleared|安全过弯|安全過彎',(s.bends||0)+' / 4'):m===8?stats('Passengers helped|帮助的乘客|幫過嘅乘客',(s.passengers||0)+' / 6'):m===11?stats('Gates lifted|打开闸门|開閘次數',(s.gates||0)+' / 5'):'')+stats('Targets hit / best streak|击中数 / 最高连击|擊中數 / 最高連擊',(s.combat?.hits||0)+' / ×'+(s.combat?.best||0))+challenge+stats('Actions / precise|行动 / 精准|行動 / 精準',s.hit+' / '+s.precise)+stats('Crew pledges to date|累计支持人数|支持人數累計',s.record.slice(0,11).filter(r=>r===0).length)+stats('Extra records|补充记录|額外紀錄',s.record.slice(0,11).filter(r=>r===1).length)+stats('Kit condition|设备状况|裝備狀況',s.hp+'%')+'</div><div class="lineup">'+badges.map((v,k)=>a[k]?'<span class="pin">'+t(v)+'</span>':'').join('')+'</div>'+pair(B('review','Dialogue|对话|對話'),B('list',chapters))
 }
 if(mode==='final'){
  const id=ending(s),end=endings[id]
  html='<div class="photo" style="'+tile(id,2,3)+'"></div><div class="stack"><div class="eyebrow">SENDA　 /　'+(part+1)+' — '+end.beats.length+'</div><h2>'+t(end.title)+'</h2>'+line(end.beats[part])+B('turn',part===end.beats.length-1?'Your journey|旅程回顾|旅程回顧':resume,'primary')+'</div>'
 }
 if(mode==='summary'){
  const id=ending(s),rows=[...s.logs,s]
  html='<h2>'+t(endings[id].title)+'</h2>'+line(why[id])+docket(s,l)+small(t('Unverified exhibits|未核实证物|未核實證物')+' · '+(clues.map((v,k)=>s.proof.includes(k)?'':num(k)+' '+t(v)).filter(Boolean).join(' / ')||'—'))+map(rows)+small('Each line is a chapter. A bend marks a side route.|每条线代表一章，弯曲处代表支路。|每條線係一章，彎位係支路。')+'<div>'+stats('Targets hit / best streak|击中数 / 最高连击|擊中數 / 最高連擊',rows.reduce((n,r)=>n+(r.kills||r.combat?.hits||0),0)+' / ×'+Math.max(...rows.map(r=>r.best||r.combat?.best||0)))+stats('Evidence|证据|證據',s.proof.length+' / 12')+stats('Major choices · people first|重要抉择中先帮人|關鍵抉擇中先幫人',s.record.slice(0,11).filter(v=>v===0).length+' / 11')+stats('Side routes|支路|支路',rows.flatMap(r=>r.routes).filter(Boolean).length+' / '+rows.flatMap(r=>r.routes).length)+stats('Endings seen|已看结局|睇過嘅結局',data.seen.length+' / 6')+'</div>'+B('credits','Closing credits|片尾|片尾','primary')+pair(B('list',chapters),B('home',home))
 }
 if(mode==='credits')html='<div class="eyebrow">DEAD AHEAD　/　前路未明</div><h2>'+t('End of the line|终点|終點')+'</h2>'+line('An original game by Dennis Lee with AI-assisted story, software, art and sound.|Dennis Lee 原创游戏，故事、程序、美术和音效由 AI 辅助制作。|Dennis Lee 原創遊戲，故事、程式、美術同音效用咗 AI 協助製作。')+small('Three.js · OpenAI Image & Sound · Web Audio')+small('All people, places and events in this story are fictional.|故事中的人、地名和事件均属虚构。|故事入面嘅人物、地方同事件都係虛構。')+pair(B('list',chapters),B('home',home))+B(back,'Back|返回|返回')
 return '<div class="shell">'+html+'</div>'
}
