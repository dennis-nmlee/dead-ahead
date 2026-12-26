// Require an installed voice with an explicit language. A default voice can
// be a network service, and a generic Chinese tag does not identify a dialect.
const locales = [
 /^en(?:-[a-z]{2}|-[0-9]{3})?$/,
 /^(?:zh|cmn|zh-cmn)(?:-hans(?:-cn)?|-cn)$/,
 /^(?:zh(?:-hant)?-hk|(?:zh-)?yue(?:-hant)?(?:-hk)?)$/
]

// Read room, plate and receipt numbers digit by digit, separately from counts.
const spoken = {
 'U48': ['U forty-eight','U 四八','U 四八'],
 'LU407': ['L U four oh seven','L U 四零七','L U 四零七'],
 'PM48': ['P M forty-eight','P M 四八','P M 四八'],
 '806': ['eight oh six','八零六','八零六'],
 '36-048': ['three six, zero four eight','三六，零四八','三六，零四八'],
 '16:20': ['four twenty P M','下午四点二十分','下晝四點四'],
 '16:45': ['four forty-five P M','下午四点四十五分','下晝四點九'],
 '18:00': ['six P M','下午六点','下晝六點'],
 '04': ['zero four','零四','零四'],
 '19': ['nineteen','十九','十九'],
 '36': ['thirty-six','三十六','三十六'],
 '47': ['forty-seven','四十七','四十七'],
 '48': ['forty-eight','四十八','四十八']
}
function speechText(lang,text){
 // Some transcript entries have two speakers on the same line.
 return text.trim()
  .replace(/(^|\s{2,}|　)(?:[A-Za-z]+(?: [A-Za-z]+)?|[\u3400-\u9fff]{1,5}|LU\s*407)\s*[:：]\s*/g,' ')
  .replace(/\b(?:U\s*48|LU\s*407|PM\s*48|806|36-048|16:20|16:45|18:00|04|19|36|47|48)\b/g,
   code=>spoken[code.replace(/\s/g,'')][lang])
  .replace(/\s+/g,' ').trim()
}
function rateFor(line,seconds){
 if(!seconds)return 1
 const words=line.match(/[a-z0-9]+(?:[’'-][a-z]+)*/ig)?.length||0
 const syllables=line.match(/[\u3400-\u9fff]/g)?.length||0
 const pauses=line.match(/[,，。.!！?？]/g)?.length||0
 const estimate=words/2.8+syllables/4.7+pauses*.12
 return Math.min(1.2,Math.max(1,estimate/Math.max(.1,seconds-.15)))
}

export function nativeVoice(){
 const synth=globalThis.speechSynthesis, Utterance=globalThis.SpeechSynthesisUtterance
 let active=null, listener=null
 function select(lang){
  if(!locales[lang]||!synth?.speak||!synth.cancel||!Utterance)return
  try{
   return synth.getVoices().find(voice=>voice.localService===true && voice.lang &&
    locales[lang].test(voice.lang.toLowerCase().replaceAll('_','-')))
  }catch{return undefined}
 }
 const available=lang=>!!select(lang)
 function refresh(fn){
  listener=fn
  // Asking for the list starts asynchronous enumeration in some browsers.
  available(0)
 }
 const changed=()=>listener?.()
 if(synth?.addEventListener)synth.addEventListener('voiceschanged',changed)
 else if(synth&&'onvoiceschanged' in synth){
  const previous=synth.onvoiceschanged
  synth.onvoiceschanged=event=>{previous?.call(synth,event);changed()}
 }
 function finish(current){
  if(current!==active)return
  active=null
  clearTimeout(current.timer)
  current.hooks.end?.()
 }
 function stop(){
  const current=active
  if(!current)return
  // Engines vary between emitting an error, an end event and no event on cancel.
  try{synth.cancel()}catch{/* The operating system can revoke speech access. */}
  finish(current)
 }
 function say(lang,text,volume=1,seconds=0,hooks={}){
  stop()
  const voice=select(lang)
  if(!voice||!text||!(volume>0)||seconds<0)return false
  const line=speechText(lang,text)
  if(!line)return false
  const current={hooks,started:false}
  try{
   const utterance=new Utterance(line)
   utterance.voice=voice
   if(utterance.voice!==voice)return false
   utterance.lang=voice.lang
   utterance.volume=Math.min(1,volume)
   utterance.rate=rateFor(line,seconds)
   utterance.onstart=()=>{
    if(current!==active||current.started)return
    current.started=true
    hooks.start?.()
   }
   utterance.onend=utterance.onerror=()=>finish(current)
   current.utterance=utterance
   active=current
   // The window includes engine startup. Never spill into the next action.
   if(seconds>0)current.timer=setTimeout(()=>{if(active===current)stop()},seconds*1000)
   synth.speak(utterance)
   return current.started||active===current
  }catch{
   finish(current)
   return false
  }
 }
 return {available,say,stop,refresh}
}
