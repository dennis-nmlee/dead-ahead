import {incoming,settle,shoot,aim,plan} from './salvo.js?v=33'
import {fire} from './barrage.js?v=34'
import {score,caption} from './rhythm.js?v=33'
import {presentPaper} from './evidence.js?v=33'
import {sprint,replies} from './sprint.js?v=33'
import {story,endings} from './story.js?v=33'
import {duration,stage,who,person,cities,city,clamp} from './routes.js?v=33'
import {read,save,begin,next,ending} from './state.js?v=33'
import {active,resolve,hitTest} from './encounters.js?v=34'
import {ui,num,lang} from './ui.js?v=34'
import {sound} from './audio.js?v=33'
import {World} from './world.js?v=34'
const $=id=>document.getElementById(id),page=$('page'),hud=$('hud'),view=$('view')
const data=read(),opt=data.opt,t=v=>lang(opt.lang,v),mix=()=>sound.mix(opt.music,opt.effects,opt.mute)
let debriefAt=0,wave=null,shownAt=0,shownId=null,untilFlash=0
let s=data.current,idx=s?.m||0,mode='home',world,last,serial=0,cued=-1,displayed=null,pts=[],part=0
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
 try{world??=new World(view);if(world.m!==s.m)world.load(s,opt);else world.resize()}
 catch(err){console.error(err);page.innerHTML='<div class="shell">'+t('3D could not start. Enable WebGL 2 and reload.|请启用 WebGL 2 并重新加载。|請開啟 WebGL 2 再重新載入。')+'</div>';return}
 s.combat.assist??=opt.assist
 mode=data.screen='play';page.hidden=true;hud.hidden=false
 $('pause').ariaLabel=t('Pause|暂停|暫停')
 $('notice').innerHTML='';$('cue').innerHTML='';$('targets').innerHTML='';$('compare').replaceChildren()
 sound.pause(false);sound.scene(s.m);save(data)
 hud.dataset.flying=world.flying?'yes':'no'
 displayed=null;pts=[];wave=null;shownId=null;untilFlash=0;last=0;cued=-1;until=0
 // Pay the initial geometry and shader cost before the active clock starts.
 if(s.t===0){
  world.draw(s,[],0)
  const gl=world.r.getContext?.()
  if(gl&&!world.warmed){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));world.warmed=true}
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
 if(e.type==='match'&&fx==='miss'){
   const correct=e.items.find(a=>a.side===1).label
   v=t('Answer|正确答案|答案')+' · '+t(correct)
 }
 if(p&&s.m===4&&e.id===8){
  const ticket='<b style="display:inline-block;background:#f0dab0;color:#172637;padding:8px 17px;transform:rotate(-3deg);border-right:4px dashed #aa8759;font:700 15px monospace;text-shadow:none">PM 48　／　36-048</b>'
  v=ticket+'<br>'+t(e.key==='salvage'?'Seal broken · ticket saved · kit −5|已拆封 · 找回车票 · 设备 −5|拆咗封 · 搵返車飛 · 裝備 −5':'Seal broken · wet papers|已拆封 · 文件湿了|拆咗封 · 啲文件濕晒')
 }
 if(p&&e.type==='board')world.react(e,p,fx)
 notice(v,fx,p?clamp((p.x/innerWidth-.5)*2,-1,1):0)
 if(s.done[e.id]){if(idx===0&&e.id===0)s.answered=!!p;if(p&&e.type!=='board')world.react(e,p,fx);if(e.paper)$('compare').replaceChildren();displayed=null;pts=[];$('targets').innerHTML='';$('cue').innerHTML=''}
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
   const victim=aim(pts,x,y,Math.max(44,Math.min(innerWidth,innerHeight)*(opt.assist?.178:.133)))
   const ok=shoot(s,victim),p=ok?victim:{x,y}
   if(victim?.mail){
     pts=pts.filter(o=>o!==victim)
     document.getElementById('shot'+victim.serial)?.remove()
     notice('Mail diverted · streak lost|邮机绕行 · 连击中断|郵機改道 · 斷咗連擊','miss')
     save(data);return
   }
   const pan=clamp(x/innerWidth*2-1,-1,1)
   sound.event(idx===3?'select':'shot',pan)
   fire(world,s,p,ok)
   world.kick=idx===3?.055:ok?.36:.16
   if(ok){
     pts=pts.filter(o=>o!==victim)
     sound.event(idx===3?'shutter':'blast',pan)
     if(s.combat.chain%6===0)notice('6× · Cover +1|连中6次 · 防护 +1|連中6次 · 保護 +1','perfect',pan)
     const el=$('impact')
     el.style.left=p.x+'px';el.style.top=p.y+'px'
     el.className='';void el.offsetWidth;el.className='hit'
     untilFlash=s.t+.22
     document.getElementById('shot'+victim.serial)?.remove()
   }
   save(data)
   return
 }
 if(!displayed)return
 // Never let a late shot pick a route or name a witness on the first frame.
 if(displayed.type==='choice'&&displayed.u<.035)return
 const hit=hitTest(pts,ev.clientX,ev.clientY,Math.max(48,diameter()*.62))
 if(hit){const partial=s.partial;act(displayed,hit);if(!partial&&s.partial||displayed?.type==='board')tick(0)}
 else notice(displayed.paper?'Tap the highlighted row|点击高亮行|撳有顏色嗰行':'Tap inside the ring|点击圆环内|撳個圈入面','select')
})
const diameter=()=>clamp(Math.min(innerWidth,innerHeight)*.244,72,154)
function message(e){
 if(!e)return ''
 if(!s.m&&!e.id)return 'Tap the phone|点击手机|撳部電話'
 if(e.prompt)return e.prompt
 if(e.type==='match')return opt.captions||e.paper?e.challenge:t(e.challenge)+'　'+t(e.ref)
 if(e.key==='salvage')return 'Recover copy · costs 5% kit|补救副本 · 消耗5%设备|救返副本 · 用5%裝備'
 if(e.type==='fork'&&!e.nav.closed&&e.j===0)return 'Tap a route or go straight|点选路线，不点直行|撳一下揀路，唔撳直行'
 if(e.type==='fork')return e.nav.closed?'One side closed · wait to go straight|一侧不通，不点就直走|一邊唔通，唔撳就直行':'Straight ahead if you wait|不点就直走|唔撳就直行'
 if(e.type==='choice'&&idx===11){
   const viable=s.hp>=30&&s.proof.length>=5&&s.proof.length+s.record.filter(v=>v===1).length>=10
   if(s.hp<30)return 'Kit too damaged · under 30%|设备损坏，低于30%|裝備損壞，唔夠30%'
   if(!viable)return 'Not enough proof · public names all|证据不足，公开会披露所有姓名|證據未夠，公開會列晒人名'
   return s.support>=3?'Both viable · public names Eno and Yan|两种都可行，公开会点名埃诺和阿欣|兩種都得，公開會點名埃諾同阿欣':'Sealed viable · public lacks support|保密可行，公开缺少人证|保密得，公開唔夠人撐'
 }
 if(e.type==='choice')return sprint[idx][4]
 if(e.hand){
  if(s.partial)return '2 / 2 · Tap the new ring|2 / 2 · 点新圆环|2 / 2 · 撳新嘅圈'
  return e.hand.help===0?'1 / 2 · Crew will cover you|1 / 2 · 工友会保护你|1 / 2 · 工友會幫手':e.hand.help===1?'1 / 2 · Previous record buys time|1 / 2 · 上份记录换来加时|1 / 2 · 上份紀錄幫你加時':'1 / 2 · Tap to reveal next ring|1 / 2 · 点击后出现下一个圆环|1 / 2 · 撳完先出下個圈'
 }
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
 if((s.combat.saved||0)>protectedBefore&&incoming(s,opt))notice('Mail delivered · cover +1|邮机送达 · 防护 +1|郵機送到 · 保護 +1','save')
 if(damage&&target<duration){sound.event('miss');world.kick=-.52}
 if(s.t>=untilFlash)$('impact').className=''
 if(target>=duration)return finish()
 let e=active(s,opt.assist)
 if(e?.u>=1){act(e,null);e=null}
 displayed=e
 wave=incoming(s,opt)
 const tag=wave?'shoot'+wave.a:e?.id??null
 if(shownId!==tag){
  shownId=tag;shownAt=performance.now()
  if(wave){sound.event(idx===3?'cue':'run');$('notice').innerHTML=''}
 }
 if(Math.floor(prev/2)!==Math.floor(s.t/2))save(data)
 const beat=caption(idx,s.t)
 let line=sprint[idx][beat]
 if(idx===11&&beat===1&&s.logs[8]?.passengers>=5)line='Welder: You got us out. I’m on the gates.|焊工：你帮我们撤离了。这次我来帮你开闸。|焊工：你幫我哋走出嚟，今次我幫你開閘。'
 if(idx===0&&beat===0&&!s.done[0])line='Dispatch is calling.|调度来电。|調度打嚟。'
 if(idx===0&&beat===0&&s.done[0]&&!s.answered)line='Voicemail: Yan, you signed six minutes ago.|留言：阿欣，你六分钟前签收了。|留言：阿欣，你六分鐘前簽收咗喇。'
 if(idx===2&&beat===5&&!s.done[10])line='Eno can’t reach the rail.|埃诺够不到栏杆。|埃諾掂唔到欄杆。'
 if(idx===4&&beat===5&&s.done[8])line='Yan: The pages are wet. Every scan cuts off the top.|阿欣：纸湿了。每张扫描件都缺了上面一截。|阿欣：啲紙濕晒。張張掃描檔最頂都少咗一截。'
 if(beat===4&&idx!==11)line=replies[idx][s.record[idx]]||''
 if(beat===4&&idx===11&&s.done[7])line=s.record[11]===1?'Public hearing requested|已申请公开听证|申請咗公開聆訊':'Names sealed|姓名已封存|人名保密'
 put('sub',line&&(e?.type==='choice'||opt.captions)?'<div>'+t(line)+'</div>':'')
 put('stats','<b>'+num(idx)+'　'+t(person[who[idx]])+' · '+t(cities[city[idx]])+'</b><strong class="remain">'+Math.ceil(duration-s.t)+'s</strong><div>'+t('KIT|设备|裝備')+' <meter min="0" max="100" value="'+s.hp+'"></meter>'+s.hp+'% '+(s.shield||s.guard?' ◇':'')+'</div>')
 $('line').firstElementChild.style.transform='scaleX('+s.t/duration+')'
 if(s.t>until)$('notice').innerHTML=''
 pts=world.draw(s,e?.paper?[]:e?.items||[],Math.min(dt,.4),wave?.items||[])
 if(e?.paper)pts=presentPaper($('compare'),e,opt.lang,opt.reduce)
 else if($('compare').firstChild)$('compare').replaceChildren()
 const root=$('targets')
 const kind=wave?'shoot':e?.type||''
 if(hud.dataset.kind!==kind){root.replaceChildren();hud.dataset.kind=kind}
 if(wave){
   const c=s.combat
   const hint=pts.some(p=>p.mail)?'Spare blue|别打蓝色|咪射藍色':idx===3?'Silent pulse|静音脉冲|靜音脈衝':idx===0&&wave.a<5?'Tap drones to fire|点击无人机射击|撳無人機射擊':'Fire|射击|射擊'
   put('lock','<i></i>'+t(hint)+'　'+c.hits+' / '+plan(idx,s.combat.assist).length+(c.chain>=2?'　<b>×'+c.chain+'</b>':''))
   $('cue').innerHTML=''
   sound.tension(idx===3?.24:.62+pts.length*.08)
   const live=new Set(pts.map(p=>'shot'+p.serial))
   for(const child of [...root.children])if(!live.has(child.id))child.remove()
   for(const p of pts){
     let dot=$('shot'+p.serial)
     if(!dot){
       dot=document.createElement('div');dot.id='shot'+p.serial;dot.className=p.mail?'target escort':'target hostile'
       dot.setAttribute('aria-label',p.mail?t('Let mail through|放行邮机|放行郵機'):t(idx===3?'Pulse the lens|点按镜头|撳鏡頭':'Shoot drone|射击无人机|射擊無人機')+' '+(p.serial+1))
       dot.innerHTML='<i></i><i></i><i></i><i></i>';root.appendChild(dot)
     }
     dot.style.cssText='left:'+p.x+'px;top:'+p.y+'px;--d:'+Math.max(53,Math.min(innerWidth,innerHeight)*(p.mail?.143:.20+.046*p.u))+'px;--c:'+(p.u>.72?'#ff4420':'#ffcf7d')
   }
   return
 }
 put('lock','')
 if(e&&e.id!==cued){
  $('notice').innerHTML=''
  cued=e.id;sound.event(e.type==='belt'?'belt':e.type==='bend'?'bend':e.key==='gate10'?'run':'cue',pts.length===1?(pts[0].x/innerWidth-.5)*2:0)
 }
 const cue=t(message(e))
 $('cue').innerHTML=cue?'<span>'+cue+'</span>':''
 sound.tension(e?e.u*.7+(s.hp<40?.25:0):.05)
 if(e?.paper){root.replaceChildren();return}
 if(root.childElementCount!==pts.length)root.innerHTML=pts.map(()=>'<div class="target"><div class="ring"></div><div class="label"></div></div>').join('')
 pts.forEach((p,i)=>{
  const a=root.children[i]
  const colour=e.type==='bend'?(p.safe?'#8bffd4':'#ff7058'):e.type==='gate'?'#f9d473':e.type==='choice'?'#a1dbff':e.type==='match'?'#abe2db':e.type==='hold'?'#ff856c':e.type==='beat'?(opt.assist||e.good?'#67ffb9':'#f48161'):e.type==='proof'?'#77eaf5':'#ffbc57'
  a.style.cssText='left:'+p.x+'px;top:'+p.y+'px;--d:'+(p.small?diameter()*.76:diameter())+'px;--c:'+colour+';--p:'+(100-p.u*100)+'%'
  a.lastElementChild.textContent=t(p.label)
  if(e.type==='choice'){
   const n=p.side?s.record.filter(r=>r===1).length:s.support
   const sub=idx===11?(p.side?'Names exposed|公开姓名|公開人名':'Private|保密|保密'):(p.side?'Records|额外记录|額外紀錄':'Pledges|工友支持|工友支持')
   a.lastElementChild.innerHTML=t(p.label)+'<br><small>'+t(sub)+(idx===11?'':' '+n+' → '+(n+1)+(p.side?'':(n<3?' / 3':'')))+'</small>'
  }
  if(e.type==='fork')a.lastElementChild.innerHTML=t(p.label).replace('  ·  ','<br><small>')+'</small>'
 })
}
mix();menu('home')
