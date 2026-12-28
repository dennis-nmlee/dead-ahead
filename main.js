import {hearingPair} from './hearing49.js?v=49'
import {response48,messages48} from './narration38.js?v=49'
import {filing} from './case48.js?v=49'
import {investigation,cast,markPair,signature} from './inquiry47.js?v=49'
import {secondShot,startStream} from './stream45.js?v=48'
import {compact,selectQuality} from './quality45.js?v=48'
import {airReply} from './rhythm43.js?v=48'
import {witness} from './witness41.js?v=49'
import {printFrame} from './focus40.js?v=49'
import {routeDelta,extraDelta} from './tempo40.js?v=49'
import {newRun,restoreShot,flights,auxiliary,elapsed,transition,cue39,step39,act39,atlas} from './extension39.js?v=49'
import {harbour,clearHarbour} from './harbour39.js?v=49'
import {approach,clearApproach} from './approaches39.js?v=49'
import {objects,clearObjects} from './objects39.js?v=49'
import {createNarration,enabled} from './narration38.js?v=49'
import {words} from './words38.js?v=49'
import {display,radio} from './direction36.js?v=46'
import {pick,project} from './picking.js?v=36'
import {evidence,presentPaper} from './evidence.js?v=49'
import {story,endings,choices,clues} from './story.js?v=49'
import {duration,who,person,cities,city,clamp} from './routes.js?v=36'
import {fresh} from './state.js?v=36'
import {takes,read,save as persist,begin,next,ending,advance,apply,current,routeNames} from './take37.js?v=49'
import {hitTest} from './encounters.js?v=49'
import {ui,num,lang} from './ui.js?v=49'
import {sound} from './audio.js?v=49'
import {World} from './world.js?v=49'
const $=id=>document.getElementById(id),page=$('page'),hud=$('hud'),view=$('view')
const data=read(),opt=data.opt,t=v=>lang(opt.lang,v),mix=()=>sound.mix(opt.music,opt.effects,opt.mute)
// Public chase and flight links run in memory and cannot replace a player's campaign.
const flight=new Map([['rain',0],['luma',1],['miren',7],['ostra',2],['mill',6],['varda',9]]).get(new URL(location.href).searchParams.get('flight'))
const sample=flight==null&&new URL(location.href).searchParams.get('finale')==='1'
const save=value=>sample||flight!=null||persist(value)
if(sample){
 // A clearly labelled, reproducible rehearsal with no access to the save slot.
 const base=fresh(41039)
 base.m=11;base.support=5;base.proof=[0,1,3,6,9,10];base.trust=[2,1,1,2]
 base.record=[0,1,1,0,1,0,1,1,0,0,1]
 base.logs=base.record.map((a,i)=>({routes:[0],hit:2,miss:1,rescue:0,hp:85,annex:i===5}))
 data.preview=data.sample=true;data.screen='intro';data.base=[];data.base[11]=base;data.current=begin(base)
}
if(flight!=null){
 data.preview=true;data.screen='intro';data.base=[]
 const base={...fresh(),m:flight}
 data.base[flight]=base;data.current=begin(base)
}
let pausedBranch=false
let debriefAt=0,shownAt=0,shownId=null
let s=data.current,idx=s?.m||0,mode='home',world,last,serial=0,displayed=null,pts=[],part=0
restoreShot(s,data.screen)
const insert=document.createElement('div')
insert.id='insert39';hud.append(insert)
let movieTime=0,frozen=false,filmLast=0,filmStarted=0,rollTo=7
const preload=new Image(),portraits=new Image()

const lens=investigation(hud),docket48=filing(hud)
function prefetch(m){
 lens.preload(m)
 if(!Number.isInteger(m)||m>11)return
 // Defer detail requests to the renderer until a surface is in view.
 if(m===7||m===8){
  const plate=new Image()
  plate.src=new URL('miren44.webp',import.meta.url).href
 }
 proof.warm(m)
 still.preload(m)
 if(atlas[m]>0)preload.src=atlas[m]<4?'details39a.webp':'details39b.webp'
 if(m===11){sound.prepareVerdict();portraits.src='people39.webp'}
 narrator.warm(m<7?13:14)
 if(messages48[m])narrator.warm(m+20)
}
function clearSets(){
 if(world){
  for(const item of [world.objects39,world.approach39,world.harbour39]){
   if(item?.scene&&item.scene!==world.tour?.scene)world.retire(item.scene)
  }
  clearObjects(world);clearApproach(world);clearHarbour(world)
 }
}
opt.narration??=true
opt.voice??=.9
opt.music??=.72
opt.effects??=.85
opt.mute??=false
opt.media??=false
opt.useLocal??=true
const lines=takes.map(row=>row.filter(e=>e.line))
let lastLine=null
const narrator=createNarration(sound,opt,busy=>{
 const b=page.querySelector('[data-action=listen]')
 if(!b)return
 b.setAttribute('aria-pressed',String(busy))
 b.setAttribute('aria-label',busy?t('Stop narration|停止旁白|停播旁白'):t('Listen to narration|播放旁白|播放旁白'))
 b.querySelector('span').textContent=busy?t('Stop|停止|停止'):t('Listen|听旁白|聽旁白')
})
function readCard(){
 if(mode==='intro')narrator.say(idx,0)
 if(mode==='debrief')narrator.say(idx,words[idx].length-1)
 if(mode==='final'&&!part){
  // A replay or an interrupted line gets a full first card.
  rollTo=Math.max(rollTo,movieTime+7)
  narrator.say(12,ending(s))
 }
}
const still=printFrame(hud),proof=witness(hud,view)
const parents={newgame:'home',settings:'home',list:'home',review:'pause',credits:'settings'}
// An untouched cover can load music but must wait for a user gesture to play.
function titleControl(){
 const b=page.querySelector('[data-action=titleaudio]')
 if(!b)return
 const state=sound.status()
 b.setAttribute('aria-pressed',String(state==='playing'))
 b.querySelector('span').textContent=t(({playing:'Mute|静音|靜音',muted:'Unmute|取消静音|開聲',starting:'Starting…|启动中…|開緊聲…',empty:'Restore|恢复声音|恢復聲音',blocked:'Retry|重试|再試'})[state]||'Play sound|播放声音|播放聲音')
}
window.addEventListener('soundstate',titleControl)
function scoreForPage(){
 if(mode==='home')sound.title()
 else if(mode==='intro')sound.scene(idx)
 else if(mode==='debrief')sound.scene(idx,!idx?'tail':'done')
 else if(mode==='summary')sound.ending(ending(s))
 else return
 if(!document.hidden)sound.pause(false)
}
function menu(name,redraw=false){
 narrator.stop()
 if(!redraw&&name in parents&&name!==mode&&parents[mode]!==name)parents[name]=mode
 mode=name;serial++
 if(mode==='pause')pausedBranch=true
 if(['home','intro','debrief','summary','final'].includes(mode))pausedBranch=false
 if(world?.scene&&['home','summary','intro','debrief'].includes(mode)){clearSets();world.empty()}
 scoreForPage()
 document.documentElement.lang=['en','zh-Hans','zh-HK'][opt.lang]
 document.documentElement.classList.toggle('still',opt.reduce)
 hud.hidden=true;page.hidden=false;page.className=mode+' menu'
 if(['home','intro','debrief','final','summary'].includes(mode))page.className=mode
 const top=redraw?page.scrollTop:0
 page.innerHTML=ui(mode,data,s,idx,parents[mode]||'home',part)
 if(mode==='home')titleControl()
 if(mode==='debrief')proof.mount(page,s)
 page.scrollTop=top
 if(mode==='home'||mode==='intro')narrator.warm(idx)
 if(mode==='intro'){
  prefetch(idx)
  // Wait for the menu to paint before probing GPU formats. Starting the
  // scene immediately always wins over this speculative, cancellable work.
  const revision=serial
  setTimeout(()=>{
   if(serial!==revision||mode!=='intro'||globalThis.baking45)return
   try{
    world??=new World(view,opt)
    selectQuality(opt);startStream(world.r,idx)
   }catch{} // beginPlay handles the non-WebGL path and recovery
  },90)
 }
 if(mode==='debrief'&&flight==null)narrator.warm(idx+1)
 if(mode==='final')filmLoop()
 if(mode==='summary')clearSets()
 if(!document.hidden)readCard()
 if(!save(data))page.insertAdjacentHTML('afterbegin','<p>'+t('Storage unavailable. Progress is temporary.|无法存档，进度仅本次有效。|儲唔到檔，進度只限今次。')+'</p>')
}
function intro(n){
 proof.reset()
 clearSets();idx=n;s=data.current=newRun(begin(data.base[n]));data.screen='intro'
 menu('intro')
}
function beginPlay(){
 lens.clear();docket48.clear()
 skipLine=null
 narrator.stop()
 lastLine=null
 narrator.warm(s.m)
 try{
  world??=new World(view,opt)
  if(!world.scene||world.m!==s.m||elapsed(s)===0||world.activeQuality!==opt.quality){clearSets();world.load(s,opt)}
  else world.resize()
  world.activeQuality=opt.quality
 }
 catch(err){console.error(err);page.innerHTML='<div class="shell">'+t('3D could not start. Enable WebGL 2 and reload.|请启用 WebGL 2 并重新加载。|請開啟 WebGL 2 再重新載入。')+'</div>';return}
 s.combat.assist??=opt.assist
 pausedBranch=false
 mode=data.screen='play';page.hidden=true;hud.hidden=false
 $('pause').ariaLabel=t('Pause|暂停|暫停')
 $('notice').innerHTML='';$('cue').innerHTML='';$('targets').innerHTML='';$('compare').replaceChildren()
 sound.pause(false)
 prefetch(s.m)
 if(s.phase==='tail'&&s.m===11)sound.verdict(s.extra)
 else sound.scene(s.m,s.phase)
 sound.prepareChapter(s.m)
 save(data)
 insert.replaceChildren()
 hud.dataset.shot=s.phase
 hud.dataset.chapter=s.m
 hud.dataset.street=s.m?'no':'yes'
 still.clear()
 hud.dataset.flying=world.flying?'yes':'no'
 displayed=null;pts=[];shownId=null;last=0;until=0;$('sub').replaceChildren()
 // Pay the initial geometry and shader cost before the active clock starts.
 if(s.t===0||!world.warmed){
  if(auxiliary(s))drawExtra(null)
  else world.draw(s,null,0)
  const gl=world.r.getContext?.()
  if(gl)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  world.warmed=true
 }
 const id=++serial
 const frame=now=>{
  if(mode!=='play'||id!==serial)return
  const dt=last?Math.max(0,(now-last)*.001):0
  if(compact()&&dt>0&&dt<.030){requestAnimationFrame(frame);return}
  last=now;world.pace(dt);tick(dt)
  if(mode==='play')requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function pause(){
 if(mode==='final'){freeze(true);return}
 if(mode!=='play')return
 sound.pause(true);menu('pause')
}
function finish(){
 s.t=duration
 if(s.m===11)return end()
 if(s.m<11){
  const nxt=data.base[s.m+1]=next(s)
  nxt.logs.at(-1).annex=!!s.followed
  if(cast.includes(idx)&&s.followed)nxt.logs.at(-1).finding47=true
 }
 clearSets()
 data.screen='debrief';sound.tension(0);sound.event('finish');menu('debrief')
 debriefAt=performance.now()
 if(!opt.reduce){
  // Do not flash the hidden, wide-angle stage as a close-up fades out.
  const cut=cast.includes(idx)||idx===11
  if(cut)page.animate([{filter:'brightness(.32)'},{filter:'brightness(1)'}],{duration:385})
  else page.animate([{opacity:0},{opacity:.15,offset:.24},{opacity:1}],{duration:650,easing:'ease-out'})
 }
}
let replayLine=false
function freeze(value){
 if(value===frozen)return
 frozen=value;filmLast=0
 if(value){replayLine=narrator.busy();narrator.stop()}
 sound.pause(value)
 if(!value&&replayLine&&!part)readCard()
 if(!value)replayLine=false
 const b=page.querySelector('.freeze')
 if(b){b.textContent=value?'▶':'Ⅱ';b.ariaLabel=t(value?'Continue film|继续播放|繼續播放':'Pause film|暂停动画|暫停動畫')}
}
function filmLoop(){
 const revision=serial, result=ending(s)
 world??=new World(view,opt)
 if(!world.scene)world.load(s,opt)
 filmLast=0
 const run=now=>{
  if(mode!=='final'||revision!==serial)return
  const dt=filmLast?(now-filmLast)/1000:0
  if(compact()&&dt>0&&dt<.030){requestAnimationFrame(run);return}
  filmLast=now
  if(!frozen){
   world.pace(dt)
   const before=movieTime
   movieTime+=dt
   const clearance=[0,3,10,3,5,9][result]
   if(before<clearance&&movieTime>=clearance)sound.event('sail',.25)
   if(before<1&&movieTime>=1&&result===0)sound.event('finish')
   if(part<3&&movieTime>=rollTo){
    part++;rollTo=movieTime+(opt.reading?11:7)
    menu('final')
    return
   }
   page.querySelector('.film39 i').style.transform='scaleX('+Math.min(1,movieTime/25)+')'
   harbour(world,result,movieTime,opt.reduce)
  }
  requestAnimationFrame(run)
 }
 requestAnimationFrame(run)
}
function end(){
 const id=ending(s)
 if(!data.seen.includes(id))data.seen.push(id)
 movieTime=0;rollTo=opt.reading?11:7;frozen=false
 filmStarted=performance.now()
 part=0;data.screen='final';sound.pause(false)
 sound.verdict(30,id,true)
 sound.tension(0)
 menu('final')
}
function click(k){
 if((sample&&['home','list'].includes(k))||(flight!=null&&['home','list','next'].includes(k))){
  const url=new URL(location.href)
  url.searchParams.delete('flight');url.searchParams.delete('finale')
  location.assign(url.href)
  return
 }
 if(k==='restoreaudio'||k==='titleaudio'&&mode==='home'&&!opt.music&&!opt.effects){
  Object.assign(opt,{music:.72,effects:.85,voice:.9,narration:true,mute:false})
  mix();sound.unlock()
  menu(mode,true)
  sound.testSpeaker().then(ok=>{
   const label=$('test43')
   if(label)label.textContent=t(ok?'Two clicks. Still silent? Try Direct music and check media volume.|两声轻响。仍听不到？请试用直接播放音乐并检查媒体音量。|兩聲輕響。仲聽唔到？試吓直接播放音樂，同埋睇吓媒體音量。':'Audio blocked. Open in Safari or Chrome and tap again.|浏览器阻止了播放。请在 Safari 或 Chrome 中重试。|瀏覽器阻止咗播放。用 Safari 或 Chrome 再試。')
  })
  return
 }
 if(k==='titleaudio'&&mode==='home'){
  opt.mute=sound.status()==='playing'
  mix();sound.unlock();sound.pause(false)
  if(!opt.mute)sound.event('select')
  titleControl();save(data);return
 }
 sound.unlock();mix()
 if(k==='setmedia'){
  opt.media=!opt.media
  sound.setDirect(opt.media)
  menu(mode,true);return
 }
 if(k==='newgame'&&s&&!data.preview)return menu('newgame')
 if(k==='cancelnew'&&mode==='newgame')return menu(parents.newgame)
 if(k==='confirmnew'&&mode==='newgame'&&!data.preview){
  // Keep replay checkpoints and the ending archive separate from the new run.
  const seed=Date.now()>>>0
  data.base[0]=fresh(seed===s.seed?(seed+1)>>>0:seed)
  parents.newgame='home'
  frozen=false;part=0
  return intro(0)
 }
 if(k==='freeze')return freeze(!frozen)
 if(k==='rewind'||k==='replayfilm')return end()
 if(mode==='final'&&frozen)freeze(false)
 if(k==='listen'){
  sound.pause(false)
  if(narrator.busy())narrator.stop()
  else readCard()
  return
 }
 sound.event('select')
 if(k.startsWith('lang')){opt.lang=+k.at(-1);menu(mode,true);return}
 if(k.startsWith('pick')){intro(+k.slice(4));return}
 if(k.startsWith('set')&&k!=='settings'){const a=k.slice(3);opt[a]=!opt[a];mix();menu(mode,true);return}
 if(k.startsWith('q')){opt.quality=+k[1];menu(mode,true);return}
 if(k==='start'){
  if(!s)return intro(0)
  if(data.screen==='play')return beginPlay()
  if(data.screen==='final')return end()
  return menu(data.screen)
 }
 if(k==='go'||k==='resume')return beginPlay()
 if(k==='restart')return intro(idx)
 if(k==='next')return idx===11?end():intro(idx+1)
 if(k==='turn'){
  rollTo=movieTime+(opt.reading?11:7)
  if(++part>=endings[ending(s)].beats.length){data.screen='summary';return menu('summary')}
  return menu('final')
 }
 menu(k)
}
// The finger leaving the last subtitle can generate a compatibility click
// on a report button under it, even after a slow scene teardown.
let touchInPlay=false,pressedAt=-Infinity
window.addEventListener('pointerdown',e=>{
 if(!e.isPrimary)return
 pressedAt=e.timeStamp
 touchInPlay=hud.contains(e.target)&&!e.target.closest('button')
},true)
page.addEventListener('click',e=>{
 if(touchInPlay&&(e.detail||e.pointerType)){touchInPlay=false;return}
 // A tap aimed at the last drone must not accidentally skip the report.
 if(mode==='final'&&e.detail>0&&e.timeStamp-filmStarted<350)return
 // A late finger can start on the first painted frame and lift well
 // after the transition. Date it from contact. Keyboard clicks stay immediate.
 if(mode==='debrief'&&e.detail>0){
  const contact=e.timeStamp-pressedAt<1500?pressedAt:e.timeStamp
  if(contact-debriefAt<680)return
 }
 const b=e.target.closest('button')
 if(b&&!b.disabled)click(b.dataset.action)
 else if(!b&&['home','intro'].includes(mode)){
  sound.unlock();titleControl()
 }
})
page.addEventListener('input',e=>{opt[e.target.id]=+e.target.value;mix();sound.unlock();save(data)})
$('pause').onclick=pause
// Mobile WebKit can interrupt audio independently of the animation clock.
// Preserve deliberate pauses, including their settings and transcript pages.
function leave(){
 pause()
 narrator.stop()
 sound.pause(true)
}
function returnToPage(){
 if(document.hidden||mode==='final'&&frozen)return
 if(pausedBranch)return
 if(sound.voiceBus()||sound.status()!=='ready')sound.pause(false)
}
document.addEventListener('visibilitychange',()=>document.hidden?leave():returnToPage())
window.addEventListener('pagehide',()=>{leave();save(data)})
window.addEventListener('pageshow',returnToPage)
window.addEventListener('focus',returnToPage)
window.addEventListener('blur',()=>{pause();narrator.stop()})
// The next trusted tap is also a fallback for Safari interruptions that
// reject resume() outside a gesture.
window.addEventListener('pointerup',()=>{
 if(sound.voiceBus()?.ctx.state!=='running')returnToPage()
},true)
window.addEventListener('resize',()=>{if(world&&world.scene){world.resize();if(frozen&&mode==="final")harbour(world,ending(s),movieTime,opt.reduce)}})
view.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')mode==='newgame'?click('cancelnew'):mode==='final'?freeze(!frozen):mode==='play'?pause():mode==='pause'&&beginPlay()})
let until=0,advanceAt=0,skipLine=null
function notice(v,fx,pan=0){
 $('notice').innerHTML='<span>'+t(v)+'</span>';until=1.16
 sound.event(fx,pan)
 const miss=fx==='miss'
 world.kick=miss?-.9:.46
 if(!opt.reduce){
  hud.classList.remove('flash');void hud.offsetWidth
  hud.style.setProperty('--flash',miss?'#fb5b3f':'#f7c88099');hud.classList.add('flash')
 }
}
const verdict=[
 'U48 in sight|已找到 U48|見到 U48','Braking|已刹车|收掣喇',
 '', 'Vale heard you|韦尔听见了|韋爾聽到喇', 'Seal intact|封条完整|封條完好',
 'Original found|找到原件|搵到正本','','Lane clear|道路畅通|條路通咗',
 'Boarding now|正在上车|上緊車','Out of sight|已避开视线|避開咗','','Gate opening|闸门开启|開閘'
]
const response46=[
 ['He’s up. Pilar has your location.|他站稳了。皮拉尔收到定位。|企穩喇，皮拉爾收到位置。','LU 407 on film|已拍到 LU 407|影到 LU 407'],
 ['Crew warned. Pilar’s daughter kept a copy.|已通知工友，皮拉尔的女儿留了存根。|通知咗工友，皮拉爾個女有底單。','Flight logged|航班已记录|記低咗航班'],
 ['Raft marked for rescue|已标出救生筏|標好救生筏','Seal filmed. Eno still needs help.|拍到封条，埃诺还在水里。|影到封條，埃諾仲喺水度。'],
 ['Clerk warned|已提醒前台|提咗前台','Vale’s entry saved|已保存韦尔的登记|影低咗韋爾嘅紀錄'],
 ['He’ll swear the seal was intact.|他愿意证明封条完好。|佢肯做證，封條冇拆過。','Stamp saved before the ink runs.|趁墨迹未晕开盖好印。|趁啲墨未化開，蓋好個印。'],
 ['Tow attached|已接上拖绳|扣好拖纜','Copy dry. Patrol takes the skiff.|存根没湿。巡逻艇来接应。|底單冇濕。巡邏艇嚟接手。'],
 null,['Coach clear|大巴通过了|旅巴過咗彎','Trip log saved|行车记录已存|留低咗行車紀錄'],
 ['Family together|一家人同车|一家人一架車','Crew recorded. He wants privacy.|集体证言已存。他想私下谈。|錄低工友嘅證言。佢想私下講。'],
 null,['Eno’s name withheld|已隐去埃诺姓名|收起咗埃諾個名','Eno named in the report|报告已署埃诺的名|報告寫咗埃諾個名']
]
function result(e,p,ok){
 if(!ok){
  if(idx===1&&e.id===5)return '704! Switching back to 407.|是704！改追407。|係704！追返407。'
  if(idx===1&&e.id===1)return 'Auto brake|自动刹车|自動收掣'
  if(idx===9&&e.id===1)return 'Occupied · diverting|有人，改走骑楼|有人，轉去騎樓'
  if(idx===3&&e.id===1)return verdict[3]
  if(idx===7&&e.id===1)return 'Coach braking|大巴刹车|旅巴收掣'
  return 'Unverified|未核实|未核實'
 }
 if(e.id===7&&idx===11)return p.side?'Open hearing|公开听证|公開聆訊':'Names sealed|姓名保密|姓名保密'
 if(e.id===7)return response46[idx]?.[p.side]||choices[idx][p.side]
 if(e.id===5&&idx===7)return 'Coach in sight. Driver sends the list.|司机回了信号，发来名单。|司機覆燈，傳咗份名單。'
 if(e.id===5&&idx===10)return 'Vale moved the signatures|韦尔转存了签名|韋爾搬咗啲簽名'
 if(e.id===5)return idx===1?'LU 407 · Connected|LU 407 · 已接通|LU 407 · 駁通咗':clues[idx]
 if(e.id===10)return 'Crew sent the line|船员已抛绳|船員掟咗繩'
 if(e.id===0)return idx===6?'Belt stopped|传送带已停|輸送帶停咗':''
 if(e.type==='fork')return routeNames[idx][p.side===1?1:0]
 return verdict[idx]
}
hud.addEventListener('pointerdown',ev=>{
 if(mode!=='play'||ev.target.closest('button')||!ev.isPrimary)return
 ev.preventDefault();sound.unlock()
 const car=spotCar49()
 if(car&&Math.hypot(ev.clientX-car.x,ev.clientY-car.y)<Math.max(54,.19*Math.min(innerWidth,innerHeight))){
  s.car49=s.t;s.guard=Math.min(2,s.guard+1)
  sound.event('shutter');still.show(1,5,{...car,car49:true},opt.reduce);save(data);return
 }
 if(s.phase==='lead'&&s.done[20]&&!displayed){
  const a=world.approach39
  if(idx===6&&s.airCall49==null&&s.extra>=24.3&&a?.rescue?.body.visible){
   const object=a.rescue.body,p=project([{object,focus:object.position}],a.c)[0]
   if(p&&Math.hypot(ev.clientX-p.x,ev.clientY-p.y)<Math.max(51,.21*Math.min(innerWidth,innerHeight))){
    s.airCall49=s.extra;s.guard++;sound.event('linked');save(data);return
   }
  }
 }
 if(idx===11&&s.phase==='tail'&&docket48.compare(s,ev.clientX,ev.clientY)){
  sound.event('shutter');save(data);return
 }
 if(idx===11&&s.phase==='tail'&&s.extra>=25.2){
  const h=world.harbour39,object=h?.lamps[1]
  const p=object&&project([{object}],h.c)[0]
  if(p&&Math.hypot(ev.clientX-p.x,ev.clientY-p.y)<Math.max(42,Math.min(innerWidth,innerHeight)*.14)){
   s.extra=30;sound.event('latch');matchCut();return
  }
 }
 // The player can mark either receipt as soon as the documents appear.
 // Keep the narrator and the paper visible until the comparison is complete.
 if(idx===11&&s.phase==='tail'&&s.extra>=6&&s.extra<12&&!s.done[20]){
  const cards=[...insert.querySelectorAll('.proof39 section')]
  const i=cards.findIndex(el=>{
   const b=el.getBoundingClientRect()
   return ev.clientX>=b.left&&ev.clientX<=b.right&&ev.clientY>=b.top&&ev.clientY<=b.bottom
  })
  if(i>=0){
   s.mark43=s.mark43===i?null:i
   cards.forEach((el,j)=>el.classList.toggle('marked43',s.mark43===j))
   sound.event('select');save(data);return
  }
 }
 if(!displayed&&skipLine&&s.phase==='tail'&&performance.now()>advanceAt){
  const rect=$('sub').firstElementChild?.getBoundingClientRect()
  if(rect&&ev.clientX>=rect.left-6&&ev.clientX<=rect.right+6&&ev.clientY>=rect.top-4&&ev.clientY<=rect.bottom+4){
   const q=cue39(s)
   if(q.b===skipLine&&q.vo==null&&q.text){
    s.extra=q.b
    skipLine=null
    sound.event('select')
    if(s.extra>=30)matchCut()
    else{save(data);tick(0)}
    return
   }
  }
 }
 if(!displayed||!pts.length||ev.timeStamp>0&&ev.timeStamp<shownAt)return
 const {clientX:x,clientY:y}=ev,e=displayed
 const slip=e.id===20&&idx===11&&pts.find((p,i)=>{
  const b=insert.querySelectorAll('.proof39 section')[i]?.getBoundingClientRect()
  return b&&x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom
 })
 const p=slip||(e.id===20&&e.type==='detail'&&hitTest(pts.filter(p=>p.box),x,y))||
  (pts[0].object?pick(world.cut||world,pts,x,y,opt.assist):hitTest(pts,x,y))
 if(!p)return
 if(e.id===20){
  if(idx===10){
   const match=markPair(s,p.side)
   if(match==='ignore')return
   if(match==='select'){
    sound.event('select');save(data)
    extraFrame(0);return
   }
   p.safe=match==='pair'
  }
  if(idx===8)s.redact47=p.side
  s.answer40=s.extra
  const good=act39(s,p)
  if(cast.includes(idx)){s.inquiry47=true;if(good)s.guard=Math.min(2,s.guard+1)}
  if(good&&!cast.includes(idx))still.show(idx,20,p,opt.reduce)
  sound.event(!good?'miss':['linked','punch','shutter','deskBell','folio','select','strap','imprint','recorder','shutter','ink','select'][idx])
  displayed=null;pts=[];$('targets').replaceChildren();$('cue').replaceChildren()
  save(data);return
 }
 const ok=apply(s,e,p)
 const shot=!idx&&p.serial!=null
 s.response40??={}
 s.response40[e.id]=s.t
 if(ok)still.show(idx,e.id,p,opt.reduce)
 if(ok&&idx===9&&e.id===5)proof.lock()
 const msg=result(e,p,ok)
 const fx=!ok?'miss':shot?'shutter':idx===1&&e.id===1?'bend':e.fx
 if(msg){notice(msg,fx,clamp((x/innerWidth-.5)*2,-1,1));if(e.id===7)until=3.25}
 else sound.event(fx)
 displayed=null;pts=[]
 for(const name of ['cue','targets','compare'])$(name).replaceChildren()
 save(data)
})
function put(id,value){
 const node=$(id)
 if(node._last!==value||!node.firstChild&&value){node.innerHTML=value;node._last=value}
}
function drawExtra(id){
 secondShot(s)
 const t=s.extra
 if(s.phase==='lead')return approach(world,s,t,id)
 if(s.m===11){harbour(world,-1,t,opt.reduce);return []}
 return objects(world,s,t,id)
}
function matchCut(){
 lens.clear();docket48.clear()
 skipLine=null
 narrator.stop();lastLine=null;shownId=null;last=0;displayed=null;pts=[]
 for(const el of ['targets','sub','cue','notice','compare','lock'])$(el).replaceChildren()
 insert.replaceChildren()
 still.clear()
 if(transition(s))return finish()
 if(s.phase==='tail')world.leaveStreet()
 if(s.phase==='tail'&&s.m===11){sound.verdict();narrator.warm(12)}
 else if(s.phase==='tail'&&!idx)sound.scene(0,'tail')
 else if(s.phase==='route'){sound.scene(idx,'route');if(world.approach39&&idx!==9)world.retire(world.approach39.scene);clearApproach(world);narrator.warm(idx)}
 hud.dataset.shot=s.phase
 hud.dataset.kind=''
 if(!opt.reduce&&idx!==9)hud.animate([{background:'#04121b4a'},{background:'transparent'}],{duration:155})
 save(data)
 tick(0)
}
function spotCar49(){
 if(idx!==9||s.phase!=='route'||s.car49!=null||s.t<2.29||s.t>3.76)return
 const rig=world.tour,object=rig?.car
 if(!object?.visible)return
 return project([{object,focus:object.getObjectByName('roof lamp').getWorldPosition(object.position.clone())}],rig.c)[0]
}
function extraFrame(dt){
 const prior=s.extra
 step39(s,extraDelta(s,dt,opt,narrator.busy()),opt.reading)
 if(!idx)sound.motion({t:s.extra,m:1,underpass:true},prior)
 if(s.extra>=30)return matchCut()
 if(Math.floor(prior/2)!==Math.floor(s.extra/2))save(data)
 if(idx===11&&prior<12&&s.extra>=12&&s.mark43!=null){
  const ok=s.mark43===0
  sound.event(ok?'clue':'miss');save(data)
 }
 const q=cue39(s),t0=s.extra,live=q.id===20
 sound.insert?.(s,prior)
 docket48.frame(s,t,opt.lang,opt.reduce)
 displayed=live?q:null
 if(live&&shownId!==20){
  shownId=20;shownAt=performance.now();sound.event('cue')
 }
 if(idx===11&&s.followed&&s.done[20]&&t0<19.8&&t0<(s.align49??s.at[20]+3.65)+.83){
  q.text='Irena: Put the wage sheet over the fare slip.|伊雷娜：把工资表叠在车费单上。|伊蓮娜：將糧單疊喺車費單上面。'
 }
 const message=response48(s,q)
 const voice48=message?.[0]??q.vo??null
 if(voice48!==lastLine){
  lastLine=voice48
  if(message)narrator.say(...message)
  else if(q.vo!=null)narrator.say(13+Math.floor(q.vo/9),q.vo%9,q.b-q.a,t0-q.a)
  else narrator.stop()
 }
 if(idx===11&&s.followed&&s.done[20]){
  const seal=(s.align49??s.at[20]+3.65)+.83
  if(prior<seal&&t0>=seal)sound.event('imprint')
 }
 if(idx===11&&prior<24.5&&t0>=24.5)sound.event('latch')
 if(idx===11&&prior<2.7&&t0>=2.7)sound.event('sail',-.2)
 if(idx===9)sound.motion({t:t0,m:9,bank:true,at:s.at},prior)
 const beat=q.text&&(q.vo==null||opt.captions)
 // Quiet inserts are optional once read. Keep the car moving until
 // its exit line and never advance over speech or an unanswered cue.
 const canPass=s.phase==='tail'&&s.done[20]&&idx!==11&&q.vo==null&&q.text&&q.b===30
 const skip=canPass?q.b:null
 if(skipLine!==skip){skipLine=skip;advanceAt=performance.now()+750}
 const tip=skip&&performance.now()>=advanceAt?'<span class="turn40"> '+t('Report|小结|小結')+' ›</span>':''
 put('sub',beat?radio(t(q.text)).replace('</div>',tip+'</div>'):'')
 const title=idx===9&&s.followed?t('Recording|录像中|錄影中')+' · 12:09':idx===11?t('Senda|森达|森達')+'   ·   '+(t0>=25.2?'18:00':'17:'+Math.min(59,43+Math.floor(Math.max(0,t0-6)*.88))):t(q.title)
 put('stats','<b>'+num(idx)+'　'+title+'</b>')
 const marking=idx===11&&t0>=6&&t0<18&&!s.done[20]
 put('cue',marking?'<span>'+t(s.mark43==null?'Pilar’s daughter painted the ferry. Tap what she received.|皮拉尔的女儿给船刷漆。点她实收的款项。|皮拉爾個女幫架船髹油。撳佢實收嗰筆錢。':'Marked · Tap to change|已选中 · 可点按更改|揀咗 · 可以再撳改')+'</span>':live?'<span>'+t(q.note)+'</span>':'')
 const challenge=marking&&hearingPair(s)
 if(challenge&&s.mark43==null)put('cue','<span>'+t(challenge.prompt)+'</span>')
 if(idx===11&&t0>=25.2)put('cue','<span>'+t('Tap amber for the ruling|点黄灯查看裁决|撳黃燈睇裁決')+'</span>')
 hud.dataset.kind=q.type||''
 hud.style.setProperty('--left',String(marking?(18-t0)/12:1-(t0-q.a)/(q.b-q.a)))
 $('line').firstElementChild.style.transform='scaleX('+elapsed(s)/60+')'
 const root=$('targets')
 pts=lens.frame(s,live,t,opt.lang,drawExtra(live?20:null))
 if(idx===6&&s.phase==='lead'&&t0>=24.3){
  const a=world.approach39,o=a.rescue.body
  const visible=project([{object:o,focus:o.position}],a.c)[0]
  if(s.airCall49!=null||visible&&visible.y>innerHeight*.17&&visible.y<innerHeight*.81)
   put('cue','<span>'+t(s.airCall49!=null?'Crew alerted · Cover for one miss|已通知救援队 · 可抵消一次失误|通知咗救援隊 · 擋到一次失誤':'Tap the helicopter for backup|点直升机请求支援|撳直升機叫支援')+'</span>')
 }
 still.frame(view)
 const early=idx===4
 const show=atlas[idx]>0&&(![3,8].includes(idx)||s.at[20]!=null)&&(early?t0>.2&&t0<6.2:s.done[20]&&t0>=(s.at[20]??18.5)+.15&&t0<(s.at[20]??18.5)+5.35)
 const comparison=idx===11&&t0>=6&&t0<18&&!s.done[20]
 if(comparison&&!insert.firstChild){
  insert.className=''
  const docket=(label,item,amount)=>'<section><small>'+t(label)+'  /  36-048</small>'+t(item)+'<strong>'+amount+'</strong>'+signature+'</section>'
  const annex=!s.proof.includes(5)&&s.logs[5]?.annex?'Copy from her phone|手机里的存根|手機入面張底單':s.logs[8]?.finding47?'Welder’s statement enclosed|附焊工证词|夾咗焊工份供詞':s.logs[10]?.finding47?'Irena’s correction enclosed|附伊雷娜的更正书|夾咗伊蓮娜份更正書':s.logs[4]?.finding47?'Original ink match enclosed|附笔迹比对|夾咗筆跡比對':''
  insert.innerHTML='<div class="proof39">'+(challenge?docket(...challenge.safe)+docket(...challenge.risk):docket('Carbon|存根|底單','Bus fare|大巴车费|旅巴車費','36')+docket('Ledger|账簿|數簿','Yard wages|船厂工资|船廠人工','4,000'))+(annex?'<aside>'+t(annex)+'</aside>':'')+'</div>'
  if(s.mark43!=null)insert.querySelectorAll('section')[s.mark43]?.classList.add('marked43')
 }else if(show&&!insert.firstChild){
  const i=atlas[idx]
  insert.className=early?'early':idx===0||idx===5?'memory':''
  insert.innerHTML='<div class="still39" style="background-image:url(details39'+(i<4?'a':'b')+'.webp);background-position:'+(i%2?100:0)+'% '+(i%4>=2?100:0)+'%"></div>'
 }else if(!show&&!comparison&&insert.firstChild)insert.replaceChildren()
 if(live&&idx===11){
  pts=Array.from(insert.querySelectorAll('.proof39 section'),(el,side)=>{
   const box=el.getBoundingClientRect()
   return {side,box,safe:side===0,x:box.left+box.width/2,y:box.top+box.height/2}
  })
 }else if(live&&q.options&&!cast.includes(idx)&&![1,7].includes(idx)){
  if(!root.firstChild)root.innerHTML=pts.map(p=>!idx?'<div class="radio41"></div>':'<div class="chip39">'+t(q.options[p.side])+'</div>').join('')
  pts.forEach((p,i)=>{
   const el=root.children[i]
   if(!el)return
   let x=p.x
   if(pts.length===2){
    const left=p.x<pts[1-i].x,margin=el.offsetWidth/2+5
    x=left?Math.min(x,innerWidth/2-margin):Math.max(x,innerWidth/2+margin)
   }
   let y=!idx?p.y:p.y+(idx===7||idx===1?Math.min(150,innerHeight*.23):Math.min(84,innerHeight*.155))
   el.style.left=clamp(x,el.offsetWidth/2+6,innerWidth-el.offsetWidth/2-6)+'px'
   el.style.top=(!idx?y:clamp(y,innerHeight*.44,innerHeight*.82))+'px'
   if((idx===7||idx===1)&&innerWidth>innerHeight){
    el.style.left=(p.x<innerWidth/2?Math.max(el.offsetWidth/2+5,innerWidth*.139):Math.min(innerWidth-el.offsetWidth/2-5,innerWidth*.861))+'px'
    el.style.top=innerHeight*.74+'px'
   }
   if(idx===5){
    // Keep the attachment label clear of the phone’s sound control.
    if(innerWidth>innerHeight){
     el.style.left=Math.max(el.offsetWidth/2+6,innerWidth*.16)+'px'
     el.style.top=innerHeight*.62+'px'
    }else el.style.top=Math.min(innerHeight*.817,p.y+innerWidth*.43)+'px'
   }
   p.box=el.getBoundingClientRect()
  })
 }else if(root.firstChild)root.replaceChildren()
 sound.tension(idx===11?.86:live?.53:!idx?.43:.06)
}
function tick(dt){
 if(auxiliary(s))return extraFrame(dt)
 const prev=s.t
 advance(s,prev+routeDelta(s,dt,opt,narrator.busy()))
 if(s.t>=duration)return matchCut()
 if(Math.floor(prev/2)!==Math.floor(s.t/2))save(data)
 const beat=current(s),e=displayed=beat?.id!=null?beat:null
 if(s.lastMiss&&s.lastMiss.at>prev&&s.lastMiss.at<=s.t)sound.event('miss')
 if((e?.id??null)!==shownId){
  shownId=e?.id??null;shownAt=performance.now()
  if(e)still.clear()
  if(e)sound.event(e.type==='hold'?'select':'cue')
 }
 const talking=beat?.line&&opt.captions
 const voiceLine=beat?.line&&enabled(opt)?lines[idx].findIndex(e=>e.a===beat.a)+1:0
 if(voiceLine!==lastLine){
  lastLine=voiceLine
  if(voiceLine)narrator.say(idx,voiceLine,beat.b-beat.a,s.t-beat.a)
  else narrator.stop()
 }
 const wave=idx===2&&beat?.a===14.8
 const onRadio=idx===1&&beat?.a===8.8
 const line=onRadio?(s.t>=12.22?'Brake!|刹车！|收掣！':voiceLine?'The case is on its way to the airport.|箱子正送往机场。|個箱送緊去機場。':s.at[5]==null?'Dispatch: Eno meets the plane in Ostra.|调度：埃诺在奥斯特拉接机。|調度：埃諾喺奧斯特拉接機。':'LU 407: Airport. Eno collects it in Ostra.|LU 407：去机场，埃诺在奥斯特拉取件。|LU 407：去機場，埃諾喺奧斯特拉收件。'):wave?(s.t<16.2?'A wave!|浪来了！|有大浪！':'Eno’s overboard!|埃诺落水了！|埃諾跌咗落水！'):voiceLine?words[idx][voiceLine]:beat?.line
 const reply=world.flying&&!beat?airReply(s):''
 put('sub',talking?radio(t(line)):reply?radio(t(reply)):'')
 const missed=s.lastMiss&&s.t-s.lastMiss.at<2.35
 const flag=missed?'<span class="late"> × '+t(s.lastMiss.covered?(s.lastMiss.id===5?'No photo · Kit protected|漏拍 · 设备无损|漏影 · 裝備冇事':'Cover used|已用防护|用咗保護'):s.lastMiss.id===5?'Evidence missed|漏了证物|漏咗證物':'Missed|错过|錯過')+'</span>':''
 put('stats','<b>'+num(idx)+'　'+t(person[who[idx]])+' · '+t(cities[city[idx]])+'</b><div>'+t('Evidence kit|取证设备|取證裝備')+' <meter min="0" max="100" value="'+s.hp+'"></meter>'+s.hp+'% '+(s.shield||s.guard?' ◇':'')+flag+'</div>')
 $('line').firstElementChild.style.transform='scaleX('+elapsed(s)/60+')'
 until-=dt
 if(until<=0||e||reply||talking)$('notice').replaceChildren()
 if(idx===11&&until<=0){
  const fallback=s.t>8.68&&s.t<12.55&&s.at[1]==null?'The guard lets you through.|门卫帮你开了闸。|護衛幫你開咗閘。':
   s.t>18.1&&s.t<22.12&&s.at[5]==null?'No timestamp. The officer will count the other records.|没有时间戳，申诉员将核对其余记录。|冇時間印，主任會核對其餘紀錄。':''
  if(fallback)put('notice','<span>'+t(fallback)+'</span>')
 }
 if(idx===9&&s.followed)put('stats','<b>10　'+t('Varda|瓦尔达|華達')+'　<em class="sync41">●</em> 12:10</b><div>'+t('Evidence kit|取证设备|取證裝備')+' '+s.hp+'% '+flag+'</div>')
 if(idx===6&&s.t<3.4)put('stats','<b>07　'+t('Above the intake  /  Mill roof|进水口上方  /  工厂屋顶|入水口上面  /  廠房天台')+'</b>')
 const root=$('targets'),sheet=$('compare')
 pts=world.draw(s,e?.id??null,Math.min(dt,.4))
 if(idx===10)lens.frame(s,false,t,opt.lang,[])
 still.frame(view)
 proof.frame(s)
 const kind=e?.type||'',u=e?(s.t-e.a)/(e.b-e.a):0
 if(hud.dataset.kind!==kind){root.replaceChildren();sheet.replaceChildren();hud.dataset.kind=kind}
 if(kind==='paper')pts=presentPaper(sheet,{m:idx,...e,...evidence(idx,idx===7&&!!(s.seed&1)),u},opt.lang,opt.reduce)
 if(['choice','fork','hold'].includes(kind)){
  const names=kind==='choice'?choices[idx]:kind==='fork'?routeNames[idx]:['Vale']
  const items=names.map((label,i)=>({label:idx===6&&kind==='fork'?t(label)+' · '+t(i&&s.hp===100?'Extra time|额外时间|加時':i?'Repair 7%|修复7%|補7%':'Cover a miss|抵消失误|擋一次失誤'):label,side:kind==='fork'&&!i?-1:i}))
  pts=display(root,{m:idx,...e,items,u},s,t)
 }
 hud.style.setProperty('--left',String(1-u))
 const question=idx===11&&e?.id===7?'A public filing names everyone, including Eno.|公开申诉会列出所有证人，包括埃诺。|公開申訴會列出所有證人，包括埃諾。':idx===10&&e?.id===7?'Vale offered Eno a job to skip the hearing. Name Eno?|韦尔用工作换埃诺缺席听证。公开埃诺的姓名吗？|韋爾用份工換埃諾唔出席聆訊。寫佢個名嗎？':e?.note
 put('cue',e?'<span>'+t(question)+'</span>':'')
 if(spotCar49())put('cue','<span>'+t('Photograph the car with blue lights|拍下闪蓝灯的车|影低閃藍燈嗰架車')+'</span>')
 else if(idx===9&&s.car49!=null&&s.t<5.38)put('cue','<span>'+t('Car recorded · Take cover|已拍下车辆 · 寻找掩护|影低咗 · 搵地方匿埋')+'</span>')
 sound.tension(e?.type==='mesh'?.12+.51*u:talking?.04:.11)
 sound.motion?.(s,prev)
}
mix();sound.setDirect(opt.media);menu(flight!=null||sample?'intro':'home')
