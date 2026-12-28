// A chapter has a single MP3. Opening, live lines and report are independent
// regions of the decoded buffer. The thirteenth file contains alternate endings.
import {followups} from './lines39.js?v=48'
// First-person replies use the same mixer, interruption and language paths
// as narration. Slot 20 + chapter is outside the 15 narrator reels.
export const messages48={3:3.878,4:3.863,5:4.218,8:3.4}
export function response48(s,q){
 if(s.phase!=='tail'||!s.followed||!messages48[s.m])return null
 const entry=followups[s.m],exit=s.m===3||s.m===4
 if(q.text!==entry[exit?'exit':'success'])return null
 const from=exit?q.a:s.at[20]
 if(from==null)return null
 const length=messages48[s.m]
 const span=Math.max(length+.25,q.b-from)
 return [20+s.m,0,span,Math.max(0,(s.extra-from)*span/(q.b-from))]
}
import {extraWords,clips39} from './script39.js?v=48'
import {nativeVoice} from './localvoice38.js?v=38'
import {words} from './words38.js?v=38'
import {times38} from './timings38.js?v=38'

export const enabled=opt=>!!(opt.narration&&!opt.mute&&opt.voice>0)
export const speed=(length,span)=>span?Math.max(1,length/(span-.085)):1
export function createNarration(sound,opt,status=()=>{},native=nativeVoice()){
 const cache=new Map()
 let active=null
 native.refresh(()=>{})
 function warm(m){
  if(!enabled(opt))return
  const bus=sound.voiceBus()
  let item=cache.get(m)
  if(!item){
   // Preload compressed bytes on the title screen. No audio context until a tap.
   const name=m>=20?'message48-'+(m-20)+'.mp3':m>12?'chapter39-'+(m-13)+'.mp3':'voice38-'+String(m).padStart(2,'0')+'.mp3'
   item={}
   item.raw=fetch(name).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
   cache.set(m,item)
   if(cache.size>3)cache.delete(cache.keys().next().value)
  }
  if(!bus)return
  if(!item.decoded)item.decoded=item.raw.then(bytes=>bytes?bus.ctx.decodeAudioData(bytes):null)
    .catch(()=>null).then(data=>{
     item.ready=data
     if(!data&&cache.get(m)===item)cache.delete(m)
     return data
    })
  return item.decoded
 }
 function stop(){
  const a=active
  if(!a)return
  active=null
  clearTimeout(a.timer)
  native.stop()
  if(a.node){
   a.node.onended=null
   try{a.node.stop()}catch{}
   a.node.disconnect()
   a.level.disconnect()
  }
  if(a.started)sound.speaking(false)
  status(false)
 }
 function say(m,i,span=0,elapsed=0){
  stop()
  if(!enabled(opt)||!sound.voiceBus()||document.hidden)return
  const a=active={time:performance.now(),started:false}
  const [offset,length]=m>=20?[0,messages48[m-20]]:(m>12?clips39[m-13]:times38[m])[i],bus=sound.voiceBus()
  const start=()=>{
   if(active!==a)return
   a.started=true
   sound.speaking(true)
  }
  status(true)
  const buffer=warm(m)
  let usingFile=false
  async function recorded(){
   if(usingFile||active!==a)return
   usingFile=true
   clearTimeout(a.timer)
   native.stop()
   const data=cache.get(m)?.ready||await buffer
   if(active!==a)return
   if(!data||!enabled(opt)||document.hidden){stop();return}
   // On a slow download, leave the full caption in view and skip a stale
   // line. Resume an interrupted line at the saved chapter position.
   const late=(performance.now()-a.time)/1000
   const skip=span?elapsed*speed(length,span):0
   const available=span?span-elapsed-late:0
   if(span&&(available<.25||skip>=length-.12||speed(length-skip,available)>1.125)){stop();return}
   const {ctx,out}=bus
   const source=a.node=ctx.createBufferSource(), level=a.level=ctx.createGain()
   source.buffer=data
   const rate=speed(length-skip,available)
   source.playbackRate.value=rate
   const now=ctx.currentTime,d=(length-skip)/rate
   level.gain.setValueAtTime(0,now)
   level.gain.linearRampToValueAtTime(opt.voice,now+.012)
   level.gain.setValueAtTime(opt.voice,now+d-.028)
   level.gain.linearRampToValueAtTime(0,now+d)
   source.connect(level)
   level.connect(out)
   source.onended=()=>{if(active===a)stop()}
   start()
   source.start(0,offset+skip,length-skip)
  }
  function fallback(){recorded().catch(()=>{if(active===a)stop()})}
  if(opt.lang&&opt.useLocal&&native.available(opt.lang)){
   // Installed voices cannot seek. Let the caption finish a resumed line.
   if(span&&elapsed>.32){stop();return}
   const spoken=native.say(opt.lang,(m>=20?followups[m-20][m===23||m===24?'exit':'success']:m>12?extraWords[9*(m-13)+i]:words[m][i]).split('|')[opt.lang],opt.voice,
    span?Math.max(.05,span-elapsed-.055):12,{
     start(){if(!usingFile){clearTimeout(a.timer);start()}},
     end(){
      if(active!==a||usingFile)return
      if(a.started)stop()
      else fallback()
     }
    })
   if(spoken){
    if(!a.started&&!usingFile)a.timer=setTimeout(fallback,span?Math.min(400,Math.max(120,(span-length/1.12-.11)*1000)):750)
    return
   }
  }
  fallback()
 }
 return {warm,say,stop,busy:()=>!!active,local:()=>native.available(opt.lang)}
}
