import {display,panel,radio,payoff} from './direction36.js?v=36'
import * as road from './convoy36.js?v=36'
import * as sea from './skiff36.js?v=36'
import {incoming,settle,shoot,plan,relays} from './salvo.js?v=36'
import {onboard} from './rescue35.js?v=36'
import {pulse} from './flight35.js?v=36'
import {photoCue,photoNote} from './pursuit.js?v=36'
import {instruction,react} from './observe35.js?v=36'
import {pick} from './picking.js?v=36'
import {score,caption} from './rhythm.js?v=36'
import {presentPaper} from './evidence.js?v=36'
import {sprint,replies,subtitle} from './sprint.js?v=36'
import {story,endings} from './story.js?v=36'
import {duration,stage,who,person,cities,city,clamp} from './routes.js?v=36'
import {read,save,begin,next,ending} from './state.js?v=36'
import {active,resolve,hitTest} from './encounters.js?v=36'
import {ui,num,lang} from './ui.js?v=36'
import {sound} from './audio.js?v=36'
import {World} from './world.js?v=36'
const $=id=>document.getElementById(id),page=$('page'),hud=$('hud'),view=$('view')
const data=read(),opt=data.opt,t=v=>lang(opt.lang,v),mix=()=>sound.mix(opt.music,opt.effects,opt.mute)
let debriefAt=0,wave=null,shownAt=0,shownId=null
let s=data.current,idx=s?.m||0,mode='home',world,last,serial=0,cued=-1,displayed=null,pts=[],part=0
const snapshots=document.createElement('div');snapshots.id='prints';hud.append(snapshots)
function expose(p){
 const frame=document.createElement('canvas'),w=frame.width=168,h=frame.height=108
 const k=view.width/innerWidth,x=p.x*k,y=p.y*k
 // Copy the frame on the successful pointer event, before the van advances.
 world.r.render(world.scene,world.c)
 const area=k*[167,105,118,155][p.serial]
 frame.getContext('2d').drawImage(view,x-area/2,y-area*h/w/2,area,area*h/w,0,0,w,h)
 snapshots.append(frame)
}
const links={
  2:'Link orange · find Eno|点橙色 · 寻找埃诺|撳橙色 · 搵埃諾',
  6:'Link orange · flood alert|点橙色 · 发送警报|撳橙色 · 發警報',
  9:'Link the lit one first|依次点亮橙灯|順住撳橙燈'
}
const parents={settings:'home',list:'home',review:'pause',credits:'settings'}
function menu(name,redraw=false){
 if(!redraw&&name in parents&&name!==mode&&parents[mode]!==name)parents[name]=mode
 mode=name;serial++
 document.documentElement.lang=['en','zh-Hans','zh-HK'][opt.lang]
 document.documentElement.classList.toggle('still',opt.reduce)
 hud.hidden=true;page.hidden=false;page.className=mode+' menu'
 if(['home','intro','debrief','final','summary'].includes(mode))page.className=mode
 const top=redraw?page.scrollTop:0
 page.innerHTML=ui(mode,data,s,idx,parents[mode]||'home',part)
 page.scrollTop=top
 if(!save(data))page.insertAdjacentHTML('afterbegin','<p>'+t('Storage unavailable. Progress is temporary.|无法存档，进度仅本次有效。|儲唔到檔，進度只限今次。')+'</p>')
}
function intro(n){
 idx=n;s=data.current=begin(data.base[n]);data.screen='intro'
 sound.pause(false);sound.scene(n);menu('intro')
}
function beginPlay(){
 try{world??=new World(view);if(world.m!==s.m||s.t===0)world.load(s,opt);else world.resize()}
 catch(err){console.error(err);page.innerHTML='<div class="shell">'+t('3D could not start. Enable WebGL 2 and reload.|请启用 WebGL 2 并重新加载。|請開啟 WebGL 2 再重新載入。')+'</div>';return}
 s.combat.assist??=opt.assist
 mode=data.screen='play';page.hidden=true;hud.hidden=false
 $('pause').ariaLabel=t('Pause|暂停|暫停')
 $('notice').innerHTML='';$('cue').innerHTML='';$('targets').innerHTML='';$('compare').replaceChildren()
 sound.pause(false);sound.scene(s.m);save(data)
 hud.dataset.street=s.m?'no':'yes'
 if(s.t===0||s.m)snapshots.replaceChildren()
 hud.dataset.flying=world.flying?'yes':'no'
 displayed=null;pts=[];wave=null;shownId=null;last=0;cued=-1;until=0
 // Pay the initial geometry and shader cost before the active clock starts.
 if(s.t===0||!world.warmed){
  world.draw(s,[],0)
  const gl=world.r.getContext?.()
  if(gl)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  world.warmed=true
 }
 const id=++serial
 const frame=now=>{
  if(mode!=='play'||id!==serial)return
  const dt=last?Math.max(0,(now-last)*.001):0
  last=now;tick(dt)
  if(mode==='play')requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function pause(){
 if(mode!=='play')return
 sound.pause(true);menu('pause')
}
function finish(){
 s.t=duration
 if(s.m<11)data.base[s.m+1]=next(s)
 debriefAt=performance.now()
 data.screen='debrief';sound.tension(0);sound.event('finish');menu('debrief')
}
function end(){
 const id=ending(s)
 if(!data.seen.includes(id))data.seen.push(id)
 part=0;data.screen='final';sound.pause(false);sound.ending(id);menu('final')
}
function click(k){
 sound.unlock();mix();sound.event('select')
 if(k.startsWith('lang')){opt.lang=+k.at(-1);menu(mode,true);return}
 if(k.startsWith('pick')){intro(+k.slice(4));return}
 if(k.startsWith('set')&&k!=='settings'){const a=k.slice(3);opt[a]=!opt[a];mix();menu(mode,true);return}
 if(k.startsWith('q')){opt.quality=+k[1];menu(mode,true);return}
 if(k==='start'){
  if(!s)return intro(0)
  if(data.screen==='play')return beginPlay()
  if(data.screen==='final')return end()
  sound.pause(false);sound.scene(idx);return menu(data.screen)
 }
 if(k==='go'||k==='resume')return beginPlay()
 if(k==='restart')return intro(idx)
 if(k==='next')return idx===11?end():intro(idx+1)
 if(k==='turn'){
  if(++part>=endings[ending(s)].beats.length){data.screen='summary';return menu('summary')}
  return menu('final')
 }
 if(k==='home')sound.pause(true)
 menu(k)
}
page.addEventListener('click',e=>{
 // A tap aimed at the last drone must not accidentally skip the report.
 if(mode==='debrief'&&e.detail>0&&e.timeStamp-debriefAt<360)return
 const b=e.target.closest('button');if(b&&!b.disabled)click(b.dataset.action)})
page.addEventListener('input',e=>{opt[e.target.id]=+e.target.value;mix();save(data)})
$('pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();sound.pause(true)}})
window.addEventListener('pagehide',()=>{pause();save(data)})
window.addEventListener('blur',pause)
window.addEventListener('resize',()=>{if(world&&world.scene)world.resize()})
view.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')mode==='play'?pause():mode==='pause'&&beginPlay()})
let until=0
function notice(v,fx,pan=0){
 $('notice').innerHTML='<span>'+t(v)+'</span>';until=s.t+.86
 sound.event(fx,pan)
 const miss=fx==='miss'
 world.kick=miss?-.9:.46
 if(!opt.reduce){
  hud.classList.remove('flash');void hud.offsetWidth
  hud.style.setProperty('--flash',miss?'#fb5b3f':'#f7c88099');hud.classList.add('flash')
 }
}
function act(e,p){
 let [v,fx]=resolve(s,e,p,opt.assist)
 if(p&&e.type==='choice'&&(idx===4||idx===5)){
   const rescue=idx===4?['Guard safe · Pledge +1|扶住邮务员 · 支持 +1|扶實郵務員 · 支持 +1','Stamp saved · Record +1|保住印章 · 记录 +1|保住個印 · 紀錄 +1']:['Skiff clear · Pledge +1|小艇脱险 · 支持 +1|小艇脫險 · 支持 +1','Copy dry · Record +1|存根保住了 · 记录 +1|保住底單 · 紀錄 +1']
   v=rescue[p.side]
 }
 if(e.type==='match'&&fx==='miss'){
   const correct=e.items.find(a=>a.side===1).label
   v=t('Answer|正确答案|答案')+' · '+t(correct)
 }
 if(p&&s.m===4&&e.id===8){
  const ticket='<b style="display:inline-block;background:#f0dab0;color:#172637;padding:8px 17px;transform:rotate(-3deg);border-right:4px dashed #aa8759;font:700 15px monospace;text-shadow:none">PM 48　／　36-048</b>'
  v=ticket+'<br>'+t(e.key==='salvage'?'Seal broken · ticket saved · kit −5|已拆封 · 找回车票 · 设备 −5|拆咗封 · 搵返車飛 · 裝備 −5':'Seal broken · wet papers|已拆封 · 文件湿了|拆咗封 · 啲文件濕晒')
 }
 if(!idx&&p&&e.id===4){fx='clue';v='Badge log open|工牌记录已打开|開咗職員證紀錄'}
 if(idx===11&&p&&e.id===9&&s.done[9])s.received=true
 if(p&&[4,8,9].includes(idx)){
   const key=e.type==='board'?e.id+'-'+p.side:e.id
   if(fx!=='select'&&fx!=='miss')(s.savedAt??={})[key]=s.t
 }
 notice(v,fx,p?clamp((p.x/innerWidth-.5)*2,-1,1):0)
 if(p&&e.type==='choice')until=s.t+1.65
 if(s.done[e.id]){if(idx===0&&e.id===0)s.answered=!!p;if(e.paper)$('compare').replaceChildren();displayed=null;pts=[];$('targets').innerHTML='';$('cue').innerHTML=''}
 save(data)
}
hud.addEventListener('pointerdown',ev=>{
 if(mode!=='play'||ev.target.closest('button')||!ev.isPrimary)return
 ev.preventDefault();sound.unlock()
 // A queued press can arrive after a slow frame already changed the target.
 if(ev.timeStamp>0&&ev.timeStamp<shownAt)return
 if(wave){
   if(!pts.length)return
   const x=ev.clientX,y=ev.clientY
   const victim=pick(world.cut||world,pts,x,y,opt.assist)
   if(idx===9&&victim&&!victim.mail&&victim!==pts.find(p=>!p.mail)){
     notice('Orange first|先点亮橙灯|撳橙燈先','select');return
   }
   const ok=shoot(s,victim?.wrong?null:victim),p=victim||{x,y},fast=relays.includes(idx)
   const pan=clamp(x/innerWidth*2-1,-1,1)
   if(fast){
     sound.event('shot',pan);pulse(world,s,p,ok)
     world.kick=ok?.29:.12
   }else if(!idx&&ok){
     expose(p)
     notice(photoNote[p.serial],'shutter',pan)
     world.kick=.06
   }else if(idx){
     const respond=idx===1||idx===7?road.react:idx===5?sea.react:react
     respond(world,s,p,ok)
     if(ok)sound.event(({1:p.serial===5?'shutter':'clue',3:'clue',4:'strap',5:'strap',7:p.serial===4?'stamp':'boarding',8:'boarding',10:'shutter',11:'strap'})[idx],pan)
   }
   if(victim&&!victim.wrong)pts=pts.filter(o=>o.serial!==victim.serial)
   if(victim?.wrong){
     notice('Try the other one|试试另一个|試吓另一個','near',pan)
     return
   }
   if(ok&&idx===1&&s.combat.hits===3){
     s.guard=Math.min(2,s.guard+1)
     notice('Pilar closes in · Cover +1|皮拉尔追上了 · 防护 +1|皮拉爾追到喇 · 保護 +1','save',pan)
   }else if(ok&&!fast&&idx){
     const note=payoff(idx,p)
     if(note){$('notice').innerHTML='<span>'+t(note)+'</span>';until=s.t+.95}
   }
   if(victim?.mail)notice('Already linked · chain broken|已连接 · 连击中断|駁咗線 · 斷咗連擊','near',pan)
   else if(ok){
     if(idx===9&&s.combat.chain%6!==0)$('notice').replaceChildren()
     if(fast)sound.event('linked',pan)
     if(idx===2&&s.combat.hits===6)notice('Boat tracked · steady rescue feed|船只已定位 · 救援画面稳定|定位到隻船 · 救援畫面穩定','perfect',pan)
     else if(s.combat.chain%6===0)notice(idx===1?'LU 407 locked · cover +1|已锁定 LU 407 · 防护 +1|搵到 LU 407 · 保護 +1':idx===2?'Rescue link · cover +1|救援连线 · 防护 +1|救援連線 · 保護 +1':'6× · Cover +1|连中6次 · 防护 +1|連中6次 · 保護 +1','perfect',pan)
   }else if(!fast)sound.event('select',pan)
   save(data)
   return
 }
 if(!displayed)return
 // Never let a late shot pick a route or name a witness on the first frame.
 if(displayed.type==='choice'&&(idx===2?s.t<18.88:idx!==11&&displayed.u<.055))return
 const hit=pts[0]?.object?pick(onboard(s)?world.launch:world.cut||world,pts,ev.clientX,ev.clientY,opt.assist):hitTest(pts,ev.clientX,ev.clientY,Math.max(48,diameter()*.62))
 if(hit){const partial=s.partial;act(displayed,hit);if(!partial&&s.partial||displayed?.type==='board')tick(0)}
 else if(displayed.paper)notice('Choose a highlighted line|点选高亮内容|撳有顏色嗰行','select')
 else sound.event('select')
})
const diameter=()=>clamp(Math.min(innerWidth,innerHeight)*.244,72,154)
function message(e){
 if(!e)return ''
 if(idx===2&&e.id===7&&s.t<18.88)return 'South pier · rescue camera|南码头 · 救援艇画面|南碼頭 · 救援艇鏡頭'
 if(idx===2&&e.id===7)return 'Tap raft to mark Eno · boat to film U48|点筏标记埃诺 · 点船拍下U48|撳筏標記埃諾 · 撳船影低U48'
 if(idx===2&&e.id===10)return e.u<.19&&!opt.assist?'Ready the ring|准备救生圈|準備救生圈':'Tap Eno’s raft to throw the ring|点埃诺的筏子抛救生圈|撳埃諾隻筏掟救生圈'
 if(!s.m&&!e.id)return ''
 if(!s.m&&e.id===2&&e.u<.19&&!opt.assist)return 'Watch the umbrella|留意雨伞|留意把遮'
 if(!s.m&&e.id===9)return s.partial?'2 / 2 · Forward it|2 / 2 · 转发|2 / 2 · 轉發':'1 / 2 · New message|1 / 2 · 新消息|1 / 2 · 新訊息'
 if(!s.m&&e.id===8)return ''
 if(!s.m&&e.id===7)return 'Help the porter or film the van?|扶人还是拍车？|扶人定影車？'
 if(idx===4&&e.id===5)return 'Find the guard’s canvas mailbag|找出邮务员的帆布邮袋|搵出郵務員個帆布郵袋'
 if(idx===4&&e.type==='fall')return e.items[0].label
 if(idx===4&&e.id===7)return 'Catch the guard or save the stamp in his bag?|扶住邮务员，还是抢救邮袋里的印章？|扶實郵務員，定救佢袋入面個印？'
 if(idx===5&&e.id===7)return 'Pull the skiff in or save the yellow copy?|拖回小艇，还是救黄色存根？|拖返隻艇，定救黃色底單？'
 if(idx===9&&e.id===9)return opt.assist||e.good?'Dock on the pad now|点平台降落|撳平台降落':'Land on green|平台变绿时降落|平台轉綠先降落'
 if(e.type==='align')return 'Tap amber to guide the drone|点黄灯引导无人机|撳黃燈帶航拍機埋站'
 if(e.type==='hold')return 'Stay quiet · Let it ring|别出声，不要接|咪出聲，唔好聽'
 if(e.type==='board')return t(e.prompt)+'  ·  '+(3-e.items.length)+'/3'
 if(e.type==='gate')return (e.id-9)+'/5 · '+t('Tap the green switch|点绿色开关|撳綠色掣')
 if(e.prompt)return e.prompt
 if(e.type==='match')return opt.captions||panel(e)?e.challenge:t(e.challenge)+'　'+t(e.ref)
 if(e.key==='salvage')return 'Recover copy · costs 5% kit|补救副本 · 消耗5%设备|救返副本 · 用5%裝備'
 if(e.type==='fork'&&!e.nav.closed&&idx===0)return 'Tap a route or go straight|点选路线，不点直行|撳一下揀路，唔撳直行'
 if(e.type==='fork')return e.nav.closed?'One side closed · wait to go straight|一侧不通，不点就直走|一邊唔通，唔撳就直行':'Straight ahead if you wait|不点就直走|唔撳就直行'
 if(e.type==='choice'&&idx===11){
   const viable=s.hp>=30&&s.proof.length>=5&&s.proof.length+s.record.filter(v=>v===1).length>=10
   if(s.hp<30)return 'Kit too damaged · under 30%|设备损坏，低于30%|裝備損壞，唔夠30%'
   if(!viable)return 'Not enough proof · public names all|证据不足，公开会披露所有姓名|證據未夠，公開會列晒人名'
   return s.support>=3?'Either for now · public names Yan and Eno|目前均可，公开会点名阿欣和埃诺|暫時都得，公開會點名阿欣同埃諾':'Sealed viable · public lacks support|保密可行，公开缺少人证|保密得，公開唔夠人撐'
 }
 if(e.type==='choice'&&idx===10)return 'Vale offered Eno a job for silence. Name him?|韦尔用工作换埃诺沉默。公开姓名吗？|韋爾用份工換埃諾收聲。開唔開佢名？'
 if(e.type==='choice')return sprint[idx][4]
 if(e.hand)return ''
 if(e.type==='double')return s.partial?'Tap again|再点一下|再撳一下':'Two taps|点两下|撳兩下'
 if(e.type==='beat')return e.good||opt.assist?'Tap now|现在点|而家撳':'Tap on green|变绿时点|轉綠先撳'
 if(e.type==='move'&&e.u<.19&&!opt.assist)return 'Get ready|准备|準備'
 if(e.type==='hold')return 'No tap|不要点|唔好撳'
 if(e.type==='proof'&&s.done[5]&&!s.proof.includes(idx))return 'Recover copy · costs 5% kit|补救副本 · 消耗5%设备|救返副本 · 用5%裝備'
 if(e.type==='proof'&&idx<3)return 'Verify a copy for the port|核实副本，交给港口|核實副本交畀碼頭'
 return ''
}
function put(id,v){const el=$(id);if(el._last!==v){el.innerHTML=v;el._last=v}}
function tick(dt){
 const prev=s.t
 // A slow renderer may skip an entire opportunity. Charge elapsed active
 // time in full and resolve missed windows in order, just as at full speed.
 const target=Math.min(duration,prev+dt)
 const row=score[idx]
 const protectedBefore=s.combat.saved||0
 let damage=0
 for(let pos=0;pos<row.length;pos++){
  const end=row[pos][2],i=row[pos][1]
  if(end>target)break
  if(s.done[i])continue
  damage+=settle(s,end,opt)
  s.t=end-.001
  const missed=active(s,opt.assist)
  if(missed)resolve(s,missed,null,opt.assist)
 }
 s.t=target
 damage+=settle(s,target,opt)
 if((s.combat.saved||0)>protectedBefore&&incoming(s,opt))notice('Link intact · cover +1|连接稳定 · 防护 +1|連線穩定 · 保護 +1','save')
 if(damage&&target<duration){sound.event('miss');world.kick=-.52}
 if(idx===2&&s.ringAt!=null&&prev<s.ringAt+.48&&target>=s.ringAt+.48)notice('Eno caught it · cover +1|埃诺接住了 · 防护 +1|埃諾接到喇 · 保護 +1','save')
 if(target>=duration)return finish()
 let e=active(s,opt.assist)
 if(e?.u>=1){act(e,null);e=null}
 displayed=e
 wave=incoming(s,opt)
 const tag=wave?'shoot'+wave.a:e?.id??null
 if(shownId!==tag){
  shownId=tag;shownAt=performance.now()
  if(wave){sound.event(relays.includes(idx)?'run':'cue');$('notice').innerHTML=''}
 }
 if(Math.floor(prev/2)!==Math.floor(s.t/2))save(data)
 if(idx===2)hud.dataset.flying=onboard(s)?'rescue':'yes'
 const beat=caption(idx,s.t)
 const line=subtitle(s,beat)
 put('sub',line&&(e?.type!=='choice'&&opt.captions)?radio(t(line)):'')
 put('stats','<b>'+num(idx)+'　'+t(person[who[idx]])+' · '+t(cities[city[idx]])+'</b><strong class="remain">'+Math.ceil(duration-s.t)+'s</strong><div>'+t('KIT|设备|裝備')+' <meter min="0" max="100" value="'+s.hp+'"></meter>'+s.hp+'% '+(s.shield||s.guard?' ◇':'')+'</div>')
 $('line').firstElementChild.style.transform='scaleX('+s.t/duration+')'
 if(s.t>until)$('notice').innerHTML=''
 world.dockGreen=!!(opt.assist||e?.good)
 const screen=panel(e)
 pts=world.draw(s,e?.paper||screen?[]:e?.items||[],Math.min(dt,.4),wave?.items||[])
 if(e?.paper)pts=presentPaper($('compare'),e,opt.lang,opt.reduce)
 else if($('compare').firstChild)$('compare').replaceChildren()
 const root=$('targets')
 const kind=wave?'shoot':e?.type||''
 if(hud.dataset.kind!==kind){root.replaceChildren();hud.dataset.kind=kind}
 if(!screen&&root.firstChild)root.replaceChildren()
 if(screen)pts=display(root,e,s,t)
 hud.style.setProperty('--left',String(1-(e?.u??wave?.items[0]?.u??1)))
 if(wave){
   const c=s.combat
   const fast=relays.includes(idx),task=pts.find(p=>!p.mail)
   const hint=!idx?(c.hits===4?'All four sent · Pilar has the plate|四张已发 · 皮拉尔收到车牌了|四張傳晒 · 皮拉爾收到車牌喇':c.hits&&task?.serial===0?'Tap yellow case U48|点黄箱 U48|撳黃箱 U48':photoCue[task?.serial]):fast?
      pts.some(p=>p.mail)?'Link orange · skip blue|点橙色 · 避开蓝色|撳橙色 · 避開藍色':idx===2&&s.t>25?'Link orange · call Irena|点橙色 · 联系伊雷娜|撳橙色 · 聯絡伊蓮娜':links[idx]:
      idx===1||idx===7?road.instruction(s,task):idx===5?sea.instruction(s,task):instruction(idx,task?.i,s,task)
   const counter=idx===2&&s.t<18.1?(c.hits>=6?t('Boat tracked|已锁定船只|追蹤到隻船'):t('Track boat|锁定船只|追蹤隻船')+' '+c.hits+'/6'):c.hits+' / '+plan(idx,s.combat.assist).length
   put('lock',hint&&(fast||task||!idx)?'<i></i>'+t(hint)+'　<b>'+counter+'</b>'+(fast&&c.chain>=2?'　×'+c.chain:''):'')
   $('cue').innerHTML=''
   sound.tension(fast?.55+pts.length*.08:idx===11?.52:.19)
   root.replaceChildren()
   return
 }
 put('lock','')
 if(e&&e.id!==cued){
  $('notice').innerHTML=''
  cued=e.id;sound.event(e.type==='belt'?'belt':e.type==='bend'?'bend':e.key==='gate10'?'run':'cue',pts.length===1?(pts[0].x/innerWidth-.5)*2:0)
 }
 const cue=t(message(e))
 if($('cue').textContent!==cue)$('cue').innerHTML=cue?'<span>'+cue+'</span>':''
 sound.tension(e?e.u*.7+(s.hp<40?.25:0):.05)
}
mix();menu('home')
