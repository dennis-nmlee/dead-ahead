import {sprint} from './sprint.js?v=30'
import {story,endings} from './story.js?v=30'
import {duration,stage,who,person,cities,city,clamp} from './routes.js?v=30'
import {read,save,begin,next,ending} from './state.js?v=30'
import {active,resolve,hitTest,starts} from './encounters.js?v=30'
import {ui,num,lang} from './ui.js?v=30'
import {sound} from './audio.js'
import {World} from './world.js?v=30'
const $=id=>document.getElementById(id),page=$('page'),hud=$('hud'),view=$('view')
const data=read(),opt=data.opt,t=v=>lang(opt.lang,v),mix=()=>sound.mix(opt.music,opt.effects,opt.mute)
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
 mode=data.screen='play';page.hidden=true;hud.hidden=false
 $('pause').ariaLabel=t('Pause|暂停|暫停')
 $('notice').innerHTML='';$('cue').innerHTML='';$('targets').innerHTML=''
 sound.pause(false);sound.scene(s.m);save(data)
 displayed=null;pts=[];last=0;cued=-1;until=0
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
page.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)click(b.dataset.action)})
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
 const [v,fx]=resolve(s,e,p,opt.assist)
 notice(v,fx,p?clamp((p.x/innerWidth-.5)*2,-1,1):0)
 if(s.done[e.id]){if(idx===0&&e.id===0)s.answered=!!p;if(p)world.react(e,p,fx);displayed=null;pts=[];$('targets').innerHTML='';$('cue').innerHTML=''}
 save(data)
}
hud.addEventListener('pointerdown',ev=>{
 if(mode!=='play'||ev.target.closest('button')||!ev.isPrimary)return
 ev.preventDefault();sound.unlock()
 if(!displayed)return
 const hit=hitTest(pts,ev.clientX,ev.clientY,Math.max(48,diameter()*.62))
 if(hit){const partial=s.partial;act(displayed,hit);if(!partial&&s.partial)tick(0)}
 else notice('Tap inside the ring|点击圆环内|撳個圈入面','select')
})
const diameter=()=>clamp(Math.min(innerWidth,innerHeight)*.244,72,154)
function message(e){
 if(!e)return ''
 if(!s.m&&!e.id)return 'Tap the phone|点击手机|撳部電話'
 if(e.type==='match')return t(e.challenge)+'　'+t(e.ref)
 if(e.type==='fork'&&!e.nav.closed&&e.j===0)return 'Tap a route or go straight|点选路线，不点直行|撳一下揀路，唔撳直行'
 if(e.type==='fork')return e.nav.closed?'Closure · tap or go straight|道路封闭，绕行或直走|封路，改道或者直行':'Straight ahead if you wait|不点就直走|唔撳就直行'
 if(e.type==='choice'&&idx===11){
   const viable=s.hp>=30&&s.proof.length>=5&&s.proof.length+s.record.filter(v=>v===1).length>=10
   if(!viable)return 'Not enough proof · public names all|证据不足，公开会披露所有姓名|證據未夠，公開會列晒人名'
   return s.support>=3?'Both viable · public names Eno and Yan|两种都可行，公开会点名埃诺和阿欣|兩種都得，公開會點名埃諾同阿欣':'Sealed viable · public lacks support|保密可行，公开缺少人证|保密得，公開唔夠人撐'
 }
 if(e.type==='choice')return sprint[idx][4]
 if(e.hand){
  if(s.partial)return '2 / 2 · Tap the new ring|2 / 2 · 点新圆环|2 / 2 · 撳新嘅圈'
  return e.hand.help===0?'1 / 2 · Crew will cover you|1 / 2 · 工友会保护你|1 / 2 · 工友會幫手':e.hand.help===1?'1 / 2 · Previous record buys time|1 / 2 · 上份记录换来加时|1 / 2 · 上份紀錄幫你加時':'1 / 2 · Tap both in order|1 / 2 · 依次点击两个圆环|1 / 2 · 順住撳兩個圈'
 }
 if(e.type==='double')return s.partial?'Tap again|再点一下|再撳一下':'Two taps|点两下|撳兩下'
 if(e.type==='beat')return e.good||opt.assist?'Tap now|现在点|而家撳':'Tap on green|变绿时点|轉綠先撳'
 if(e.type==='move'&&e.u<.19&&!opt.assist)return 'Get ready|准备|準備'
 if(e.type==='hold')return 'No tap|不要点|唔好撳'
 if(e.type==='proof')return 'Verify a copy for the port|核实副本，交给港口|核實副本交畀碼頭'
 return ''
}
function put(id,v){const el=$(id);if(el._last!==v){el.innerHTML=v;el._last=v}}
function tick(dt){
 const prev=s.t
 // A slow renderer may skip an entire opportunity. Charge elapsed active
 // time in full and resolve missed windows in order, just as at full speed.
 const target=Math.min(duration,prev+dt)
 for(let i=0;i<starts.length;i++){
  const end=starts[i+1]??duration
  if(end>target)break
  if(s.done[i])continue
  s.t=end-.001
  const missed=active(s,opt.assist)
  if(missed)resolve(s,missed,null,opt.assist)
 }
 s.t=target
 if(target>=duration)return finish()
 let e=active(s,opt.assist)
 if(e?.u>=1){act(e,null);e=null}
 displayed=e
 if(Math.floor(prev/2)!==Math.floor(s.t/2))save(data)
 const beat=Math.floor(s.t/5)
 let line=sprint[idx][beat]
 if(idx===0&&beat===0&&!s.done[0])line='Dispatch is calling.|调度来电。|調度打嚟。'
 if(idx===0&&beat===0&&s.done[0]&&!s.answered)line='Voicemail: Yan, you signed six minutes ago.|留言：阿欣，你六分钟前签收了。|留言：阿欣，你六分鐘前簽收咗喇。'
 if(e?.type==='choice'&&idx!==11)line=''
 put('sub',line&&(e?.type==='choice'||opt.captions)?'<div>'+t(line)+'</div>':'')
 put('stats','<b>'+num(idx)+'　'+t(person[who[idx]])+' · '+t(cities[city[idx]])+'</b><strong class="remain">'+Math.ceil(duration-s.t)+'s</strong><div>'+t('KIT|设备|裝備')+' <meter min="0" max="100" value="'+s.hp+'"></meter>'+s.hp+'% '+(s.shield||s.guard?' ◇':'')+'</div>')
 $('line').firstElementChild.style.transform='scaleX('+s.t/duration+')'
 if(s.t>until)$('notice').innerHTML=''
 pts=world.draw(s,e?.items||[],Math.min(dt,.4))
 if(e&&e.id!==cued){
  $('notice').innerHTML=''
  cued=e.id;sound.event('cue',pts.length===1?(pts[0].x/innerWidth-.5)*2:0)
 }
 const cue=t(message(e))
 if((idx===5||idx===9)&&s.t>=10&&s.t<17.48){
   const reveal=idx===9||s.done[4]||s.t>=12.8
   put('compare','<div class="paper '+(reveal?'open':'')+'"><b>36-048</b><div>'+t('Travel advance · 36|预支车费 · 36|預支車費 · 36')+'</div><i>'+t('Received in full|全额收讫|全數收妥')+'</i></div><div class="paper crop"><b>36-048</b><div>·····················</div><i>'+t('Received in full|全额收讫|全數收妥')+'</i></div>')
 }else put('compare','')
 $('cue').innerHTML=cue?'<span>'+cue+'</span>':''
 sound.tension(e?e.u*.7+(s.hp<40?.25:0):.05)
 const root=$('targets')
 if(root.childElementCount!==pts.length)root.innerHTML=pts.map(()=>'<div class="target"><div class="ring"></div><div class="label"></div></div>').join('')
 pts.forEach((p,i)=>{
  const a=root.children[i]
  const colour=e.type==='choice'?'#a1dbff':e.type==='match'?'#abe2db':e.type==='hold'?'#ff856c':e.type==='beat'?(opt.assist||e.good?'#67ffb9':'#f48161'):e.type==='proof'?'#77eaf5':'#ffbc57'
  a.style.cssText='left:'+p.x+'px;top:'+p.y+'px;--d:'+diameter()+'px;--c:'+colour+';--p:'+(100-p.u*100)+'%'
  a.lastElementChild.textContent=t(p.label)
  if(e.type==='choice'&&idx!==11)a.lastElementChild.innerHTML=t(p.label)+'<br><small>'+t(p.side?'Record +1|记录 +1|紀錄 +1':'Pledge +1|支持 +1|支持 +1')+'</small>'
  if(e.type==='fork')a.lastElementChild.innerHTML=t(p.label).replace('  ·  ','<br><small>')+'</small>'
 })
}
mix();menu('home')
