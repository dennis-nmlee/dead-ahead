import {playbackSession,appleMobile,mediaPlayer,testSpeaker,stopTest} from './playback43.js?v=46'
// DEAD AHEAD  |  Audio graph.
// One AudioContext for the life of the page. Playback starts after unlock.
// Music assets are local. All movement, machinery and interface sounds are
// synthesized here from compact noise, resonant envelopes and oscillators.
const tracks = ['paper', 'glass', 'drive', 'salt', 'witness', 'storm', 'verdict39']
const sequences = [
  '01301', '21521', '32012', '10314', '03105', '34132',
  '15213', '23125', '41354', '30235', '10415', '52354'
]
const conclusions = ['430', '434', '043', '340', '143', '404']
const bound = (x, a = 0, b = 1) => Math.min(b, Math.max(a, Number(x) || 0))
let ctx, master, backing, spoken, score, lowpass, duck, fx, noise, bed, delay
let music = .72, effects = .85, mute = false, paused = false
let moving = false, sheltered = false
let mission = -1, tension = 0, running, incoming, stage = 0, schedule = '', revision = 0
let nextStep = 0, nextDetail = 0, nextWarning = 0, step = 0, loadAfter = 0
const time = () => ctx.currentTime

function gain(dest, level = 1) {
  let g = ctx.createGain()
  g.gain.value = level
  g.connect(dest)
  return g
}
function blend(param, target, seconds = .015) {
  param.setTargetAtTime(target, time(), seconds)
}
// One path for recorded voices, environmental beds, score and one-shot effects.
// The compressor handles sustained level. The oversampled curve catches only
// the remaining transients, leaving ordinary samples and quiet passages linear.
function output(){
  master = gain(ctx.destination, 0)
  const shaper = ctx.createWaveShaper()
  const transfer = new Float32Array(8193), knee=.71, top=.887
  for(let i=0;i<transfer.length;i++){
    const v=i/1024-4,a=Math.abs(v)
    transfer[i]=Math.sign(v)*(a<=knee?a:knee+(top-knee)*Math.tanh((a-knee)/(top-knee)))
  }
  shaper.curve=transfer
  shaper.oversample='2x'
  shaper.connect(master)
  const safety=ctx.createDynamicsCompressor()
  safety.threshold.value=-9
  safety.knee.value=6
  safety.ratio.value=5
  safety.attack.value=.003
  safety.release.value=.14
  // WaveShaper inputs span [-1, 1]. Scale down by four before the
  // transfer function so its input retains 12 dB of extra headroom.
  safety.connect(gain(shaper,1.37/4))
  backing=gain(safety)
  spoken=gain(safety,1.06)
  fx=gain(backing,0)
  score=gain(backing,0)
  duck=gain(score)
  lowpass=filter(duck,'lowpass',12600,.45)
}
let unlocked=false, manual=false, backup=false, speakingNow=false
let watchdog=0, monitorStarted=false
const announce=()=>window.dispatchEvent(new Event('soundstate'))
const media=mediaPlayer(announce,fetchCue,key=>bytes.get(key)?.data)
const direct=()=>manual||backup
function syncMedia(){
 if(direct())media.mix(unlocked&&!mute&&!paused,music,speakingNow)
}
function setDirect(wanted,auto=false){
 const previous=direct()
 if(auto)backup=wanted
 else{manual=wanted;backup=false}
 if(previous===direct()){syncMedia();return}
 if(ctx)blend(score.gain,direct()?0:music*1.02)
 if(direct()){
  syncMedia()
  media.cue([...schedule].map(i=>tracks[i]),position)
 }else media.stop()
 announce()
}
function monitor(){
 if(!ctx||ctx.startRendering||paused||mute||!music||direct()||watchdog)return
 const mark=ctx.currentTime
 watchdog=setTimeout(()=>{
  watchdog=0
  if(!direct()&&!paused&&!mute&&music&&!document.hidden&&ctx.currentTime<=mark+.01)setDirect(true,true)
  announce()
 },850)
}
function status(){
 if(mute)return 'muted'
 if(!unlocked)return 'ready'
 if(!music&&!effects)return 'empty'
 if(direct()&&music)return media.playing()?'playing':media.blocked()?'blocked':'starting'
 if(ctx?.state==='running'&&(running||!music))return 'playing'
 return !watchdog&&ctx?.state!=='running'?'blocked':'starting'
}
function mix(m, f, off) {
  music=bound(m)
  effects=bound(f)
  mute=!!off
  if(mute)stopTest()
  syncMedia()
  if(!ctx)return
  blend(score.gain,direct()?0:music*1.02)
  blend(fx.gain,effects)
  // An extra 0.63 dB after reconstruction protects inter-sample peaks.
  blend(master.gain,mute?0:.93)
}
function unlock() {
  const firstTap=!unlocked
  unlocked=true
  const permitted=!mute&&playbackSession()
  if(!firstTap&&direct()&&!mute)media.retry()
  if(!mute&&firstTap&&!permitted&&appleMobile()&&!direct())setDirect(true,true)
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC){setDirect(true,true);syncMedia();return}
  syncMedia()
  if(!ctx){
    try{
     try{ctx=new AC({latencyHint:'interactive'})}catch{ctx=new AC()}
     output()
    }catch{
     ctx?.close?.().catch(()=>{})
     ctx=null
     setDirect(true,true);return
    }
    ctx.onstatechange=()=>{announce();if(!paused&&ctx.state!=='running')monitor()}
    delay=ctx.createDelay(.5)
    delay.delayTime.value=.13
    delay.connect(gain(fx,.18))
    noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const values=noise.getChannelData(0)
    for(let i=0;i<values.length;i++)values[i]=Math.random()*2-1
    const first=ctx.createBufferSource()
    first.buffer=ctx.createBuffer(1,16,ctx.sampleRate)
    first.connect(master)
    first.start()
    mix(music,effects,mute)
    if(!monitorStarted){setInterval(tick,108);monitorStarted=true}
    if(schedule){world();tick()}
  }
  if(!paused&&ctx.state!=='running')ctx.resume().catch(announce)
  if(!paused&&(firstTap||ctx.state!=='running'))monitor()
}
function pause(value) {
  const wasPaused=paused
  paused=!!value
  if(paused){clearTimeout(watchdog);watchdog=0;stopTest()}
  else if(wasPaused&&unlocked&&!mute)playbackSession()
  syncMedia()
  if(!ctx)return
  if(paused)ctx.suspend().catch(()=>{})
  else{
    if(ctx.state!=='running')ctx.resume().catch(announce)
    if(wasPaused)monitor()
    tick()
  }
}

// Prefetch compressed music during a briefing. Keep four small responses
// and at most two decoded standby tracks. Sharing promises avoids restarting
// a slow download when an intro is dismissed before its first beat.
const bytes=new Map(), decoded=new Map()
function bounded(map,key,value,limit){
  if(map.size>=limit)map.delete(map.keys().next().value)
  map.set(key,value)
  return value
}
function fetchCue(key){
  if(bytes.has(key))return bytes.get(key).pending
  const request=new AbortController()
  const timeout=setTimeout(()=>request.abort(),15000)
  const entry={data:null}
  entry.pending=fetch(new URL('./'+key+'.mp3'+(key==='salt'?'?v=46':''),import.meta.url),{signal:request.signal})
    .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).then(value=>{
      clearTimeout(timeout)
      entry.data=value
      if(!value&&bytes.get(key)===entry)bytes.delete(key)
      return value
    })
  return bounded(bytes,key,entry,4).pending
}
function warm(key){
  if(mute||!music)return
  if(!ctx){fetchCue(key);return}
  if(decoded.has(key))return decoded.get(key)
  const pending=fetchCue(key).then(b=>b?ctx.decodeAudioData(b.slice(0)):null)
    .catch(()=>null).then(value=>{
      if(!value&&decoded.get(key)===pending){decoded.delete(key);bytes.delete(key)}
      return value
    })
  return bounded(decoded,key,pending,2)
}
function prepareVerdict(){warm('verdict39')}
function prepareChapter(index){
  if(index===0||index===9)warm('drive')
  if(index===6)warm('storm')
  if(index===11)prepareVerdict()
}
let section='',failures=0,position=0,atChange=0
function title(){change('cover',-1,'10')}
function scene(index,phase='lead'){
  if(!index&&phase==='tail'){change('luma-car',1,sequences[1]);return}
  const route=phase==='route'||phase==='done'
  const seq=route&&index===9?'235':route&&index===6?'512':sequences[index]||'0'
  change('chapter'+index+'-'+seq,index,seq)
}
function ending(index){
  change('ending'+index,-1,conclusions[index]||'4')
}
function verdict(cursor=0,index=0,replay=false){
  // The first cut accompanies the hearing. The second begins on the
  // harbour signal. Its quiet tail gives way to the chosen ending music.
  if(cursor<30)change('hearing',-1,'645',cursor)
  else change('film'+index,-1,'6'+(conclusions[index]||'4'),cursor,replay)
}
function change(id,index,seq,offset=0,force=false){
  if(section===id&&!force)return
  section=id
  revision++
  incoming=null
  schedule=seq
  stage=failures=loadAfter=0
  mission=index
  position=offset
  atChange=ctx?time():0
  tension=0;moving=false;sheltered=false
  if(direct())media.cue([...seq].map(i=>tracks[i]),offset,force)
  if(!ctx){if(!direct())warm(tracks[seq[0]]);return}
  world()
  if(!force&&seq[0]!=='6'&&running?.key===tracks[seq[0]]){
    stage=1
    loadAfter=running.next
  }
  tick()
}
// Start inside the audible part of the cue. Move to the next track before
// a recorded fade reaches silence. Never put the hearing back on after credits.
const pickups={glass:11.3,witness:6.12}
async function load(){
  const slot=stage%schedule.length
  const key=tracks[schedule[slot]]
  const job=incoming={id:revision}
  try{
    const buffer=await warm(key)
    if(job.id!==revision)return
    if(!buffer)throw Error('Missing cue '+key)
    const now=time(),film=key==='verdict39'
    const seek=position+Math.max(0,now-atChange)
    // The recording has a silent break between 29 and 31 seconds.
    const offset=film?(position>=30?30.98+seek-30:seek):pickups[key]||0
    const end=film?(position>=30?55.9:27.15):buffer.duration-(key==='witness'?1.8:0)
    if(film&&offset>end-.55){stage++;loadAfter=now;return}
    const src=ctx.createBufferSource()
    const volume=gain(lowpass,0)
    src.buffer=buffer
    src.loop=true
    if(film){
      src.loopStart=position>=30?32:14
      src.loopEnd=end
    }
    src.connect(volume)
    const duration=(!running||film) ? .24 : stage===0 ? .60 : 2.8
    src.onended=()=>{src.disconnect();volume.disconnect()}
    src.start(0,offset)
    volume.gain.setValueAtTime(0,now)
    volume.gain.linearRampToValueAtTime(1,now+duration)
    if(running){
      const old=running.volume.gain, level=old.value
      old.cancelScheduledValues(now)
      old.setValueAtTime(level,now)
      old.linearRampToValueAtTime(0,now+duration)
      running.src.stop(now+duration+.03)
    }
    loadAfter=now+Math.max(.25,end-offset-3)
    running={key,src,volume,next:loadAfter}
    announce()
    stage++;failures=0
    if(schedule[0]==='6'&&stage===schedule.length)stage=1
  }catch{
    if(job.id===revision){
      // Retry the right cue before advancing. A failed download never
      // tears down the previous loop or leaves a rejected promise cached.
      failures++
      if(failures>=2&&!running&&!direct())setDirect(true,true)
      loadAfter=time()+(failures===1?.38:1.25)
      if(failures>=2){failures=0;stage++}
    }
  }finally{
    if(incoming===job)incoming=null
  }
}
function filter(dest, type, hz, q) {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = hz
  node.Q.value = q
  node.connect(dest)
  return node
}
function stereo(dest, pan) {
  if (!ctx.createStereoPanner) return dest
  const p = ctx.createStereoPanner()
  p.pan.value = bound(pan, -.95, .95)
  p.connect(dest)
  return p
}
function voice(type, hz) {
  if (type === 'noise') {
    const src = ctx.createBufferSource()
    src.buffer = noise
    src.loop = true
    return src
  }
  const src = ctx.createOscillator()
  src.type = type
  src.frequency.value = hz
  return src
}
// A transient with an independent pitch drop or a sweep in noise colour.
function grain(type, hz, end, amp, duration, pan=0, later=0, attack=.004, echo=0, dest=fx) {
  const now = time() + later
  const ampNode = gain(stereo(dest, pan), 0)
  if (echo) ampNode.connect(gain(delay, echo))
  const src = voice(type, hz)
  const shape = type === 'noise' ? filter(ampNode, 'bandpass', hz, 1.35) : null
  src.connect(shape || ampNode)
  const p = shape ? shape.frequency : src.frequency
  p.setValueAtTime(hz, now)
  p.exponentialRampToValueAtTime(end, now + duration * .86)
  ampNode.gain.setValueAtTime(0, now)
  ampNode.gain.linearRampToValueAtTime(amp, now + attack)
  ampNode.gain.exponentialRampToValueAtTime(.00001, now + duration)
  if (shape) src.start(now, Math.random() * 2.5)
  else src.start(now)
  src.stop(now + duration + .012)
}
function thump(p, amp, pitch=185, t=0) {
  grain('sine', pitch, 58, amp, .23, p, t)
  grain('noise', 620, 115, amp * 1.23, .14, p, t)
}
function latch(p, t=0) {
  grain('noise', 3290, 1100, .31, .056, p, t, .001, .47)
  grain('triangle', 1485, 420, .089, .077, p, t, .001)
  grain('noise', 1450, 565, .28, .11, p, t+.033, .002)
}
function ring(hz, p, amp=.12, t=0, len=.48) {
  grain('sine', hz, hz*.998, amp, len, p, t, .006, .8)
  grain('sine', hz*2.68, hz*2.63, amp*.25, len*.55, p, t, .005)
}
// Sustained friction or motor whine. The contour follows the mechanism
// through spin-up, travel and release. Knocks use separate short grains.
function motion(type, pan, later, contour, q=1.1) {
  const start = time() + later
  const out = gain(stereo(fx, pan), 0)
  const src = voice(type, contour[0][1])
  const band = type === 'noise' ? filter(out,'bandpass',contour[0][1],q) : null
  const pitch = band ? band.frequency : src.frequency
  src.connect(band || out)
  pitch.setValueAtTime(contour[0][1], start)
  out.gain.setValueAtTime(0, start)
  for (const [at, hz, level] of contour) {
    pitch.exponentialRampToValueAtTime(hz, start + at)
    out.gain.linearRampToValueAtTime(level, start + at)
  }
  if (band) src.start(start, Math.random()*2)
  else src.start(start)
  src.stop(start + contour[contour.length-1][0] + .012)
}
function event(name, pan=0) {
  if (!ctx || paused || mute || !effects) return
  const p = bound(pan,-.93,.93)
  if (name !== 'select') {
    const now = time()
    duck.gain.cancelScheduledValues(now)
    duck.gain.setTargetAtTime(name === 'cue' ? .75 : .84, now, .016)
    duck.gain.setTargetAtTime(1, now + .14, .19)
  }
  switch (name) {
    // Near-field Foley follows contact on the miniature sets. Keep the
    // reveal clear of the next spoken line, including on slower iPhones.
    case 'imprint':
      // Lift the handle now, then stamp at contact on the insert clock.
      grain('noise',1440,3160,.22,.18,p,0,.012)
      grain('sine',347,244,.096,.097,p,.012,.003)
      return
    case 'punch':
      grain('noise',1410,280,.24,.084,p,0,.002)
      grain('sine',390,102,.26,.16,p,.018,.003)
      grain('noise',1900,4120,.14,.067,p,.157,.004)
      grain('sine',2938,2690,.048,.22,p,.176,.001)
      return
    case 'folio':
      for(const [i,hz] of [870,1590,2870,1610].entries())
        grain('noise',hz,hz*1.76,.105,.18,p-.1+i*.05,i*.07,.04)
      return
    case 'deskBell':
      grain('noise',2800,680,.16,.066,p,0,.002)
      for(const hz of [1296,1310,2640])grain('sine',hz,hz*.999,.038,.84,p,.04,.003,.1)
      return
    case 'ink':
      // Uncap on the tap. The nib follows the animated signature below.
      grain('noise',3150,960,.28,.096,p,0,.002)
      grain('triangle',722,313,.096,.077,p,.012,.002)
      return
    case 'recorder':
      grain('noise',3400,1090,.15,.047,p,0,.002)
      grain('sine',440,183,.12,.07,p,.01,.001)
      grain('noise',820,1210,.19,.085,p,.1,.002)
      return
    case 'sail': {
      if(section.startsWith('film'))castOff()
      for(const hz of [138,207,276])grain('sine',hz*.98,hz,.039,2.15,p,.08,.23,.1)
      motion('noise',p,.18,[[0,380,.001],[.45,580,.042],[1.95,390,.001]])
      return
    }
    case 'shot': {
      // Fast synthetic pulse, followed by the charging contact. Leave space
      // in the middle of the stereo field for the distant hit and next cue.
      const pitch=.96+Math.random()*.08
      grain('noise',5660,1760,.46,.057,p*.25,0,.001)
      grain('triangle',1590*pitch,188,.159,.136,p*.4,0,.001,.19)
      grain('sine',326*pitch,83,.22,.121,p*.3,0,.002)
      grain('noise',894,2814,.162,.12,p,.024,.012)
      return
    }
    case 'linked': {
      grain('triangle',485,915,.19,.11,p,.012,.003)
      grain('sine',962,1260,.092,.13,p,.074,.007)
      grain('noise',1730,780,.18,.089,p,.018,.001)
      return
    }
    case 'blast': {
      const lead=.023,pitch=.895+Math.random()*.21
      // A dry crack, bass impact, short metallic splinters and escaping air.
      grain('noise',2850,362,.52,.198,p,lead,.001,.42)
      grain('sine',176*pitch,49,.295,.327,p,lead,.004)
      grain('triangle',614*pitch,110,.117,.205,p,lead,.002)
      grain('noise',520,171,.51,.419,p,lead+.017,.018)
      for(let j=0;j<3;j++){
        const t=.061+j*.058+Math.random()*.02
        const side=bound(p*.69+(Math.random()-.5)*.8,-.9,.9)
        grain('noise',4330,1250,.19,.088,side,t,.001)
        grain('sine',pitch*(2290+59*j*j),1180,.034,.145,side,t,.001,.2)
      }
      return
    }
    case 'belt':
      // Contactor, motor and the accelerating conveyor rollers.
      latch(p)
      motion('triangle',p,.02,[[.04,87,.05],[.34,183,.083],[.61,179,.055],[.83,183,0]])
      motion('noise',p,.04,[[.04,441,.12],[.41,1280,.26],[.75,950,0]])
      for (const [i, t] of [.08,.223,.343,.441,.528,.607].entries()) {
        const side = p*.72 + (i-2.5)*.095
        grain('noise',1982,413,.34,.127,side,t,.002,.19)
        grain('sine',386,136,.108,.122,side,t)
      }
      return
    case 'bend':
      // Two narrow rubber squeals against a much wider wash of road spray.
      motion('noise',p,.01,[[.07,481,.19],[.23,1950,.36],[.41,1400,.23],[.69,480,0]])
      motion('noise',p,0,[[.06,720,.16],[.21,1310,.52],[.27,1190,.33],[.38,1430,.46],[.58,691,0]],14)
      motion('triangle',p,.035,[[.086,518,.013],[.194,762,.051],[.237,737,.025],[.31,775,.038],[.5,504,0]])
      return
    case 'gate':
      // Audible teeth slow to a stop, followed by the end of travel.
      latch(p)
      motion('triangle',p,.015,[[.03,148,.047],[.16,334,.073],[.315,321,.046],[.451,123,0]])
      for (const t of [.049,.107,.169,.236,.311,.396]) {
        grain('noise',3450,694,.36,.09,p,t,.001,.24)
        grain('triangle',972,585,.092,.074,p,t,.001)
      }
      thump(p,.21,256,.466)
      grain('sine',871,846,.054,.42,p,.469,.002,.34)
      return
    case 'stamp':
      stamp(p)
      return
    case 'flare':
      thump(p,.22,316)
      grain('noise',3662,464,.54,.29,p,0,.001,.58)
      motion('noise',p,.035,[[.028,961,.114],[.149,3789,.232],[.31,2130,.11],[.66,3010,0]])
      for (const t of [.087,.13,.206,.295,.34])
        grain('noise',5523,1361,.22,.053,p,t,.001)
      return
    case 'strap':
      grain('noise',3921,722,.34,.221,p,0,.032)
      thump(p,.25,192,.047)
      motion('noise',p,.06,[[.031,378,.23],[.09,712,.3],[.163,519,0]],3.4)
      latch(p,.151)
      return
    case 'boarding':
      // Air valve opens, pressure drops and the folded door catches.
      grain('noise',2687,711,.39,.085,p)
      motion('noise',p,0,[[.026,4700,.245],[.109,3578,.24],[.225,3217,.178],[.56,860,0]])
      motion('sine',p,.041,[[.063,333,.051],[.174,447,.043],[.438,216,0]])
      thump(p,.19,184,.464)
      grain('noise',1141,196,.41,.178,p,.487,.003)
      return
    case 'shutter':
      // Mirror up, curtain travel, mirror slap and damped return.
      for (const [t, a] of [[0,1],[.077,.79],[.113,.43]]) {
        grain('noise',4370,1442,.36*a,.064,p,t,.001)
        grain('triangle',962,441,.107*a,.068,p,t,.002)
        grain('noise',1331,513,.39*a,.111,p,t+.006,.002)
      }
      grain('sine',295,169,.117,.114,p,.079)
      return
    case 'run':
      // A ferry horn from the quay with uneven reeds, a breath and a reflection.
      motion('noise',p,0,[[.049,1042,.198],[.198,757,.139],[.61,413,0]])
      for (const [f, a] of [[177,.092],[354.6,.073],[531,.042],[718,.031]]) {
        motion('triangle',p,0,[[.054,f*.94,a*.72],[.105,f,a],[.41,f*1.007,a*.76],[.57,f*.88,0]])
      }
      grain('noise',980,304,.27,.72,-p,.32,.132,.47)
      grain('triangle',358,326,.052,.72,-p,.34,.118,.48)
      return
    case 'cue':
      ring(995,p,.115,0,.22)
      ring(1330,p,.089,.092,.29)
      return
    case 'select':
      grain('noise', 2650, 1380, .17, .077, p)
      grain('sine', 772, 602, .11, .072, p)
      return
    case 'near':
      grain('noise', 3050, 215, .53, .91, p, 0, .138)
      grain('sine', 288, 61, .12, .59, -p, .099, .1)
      return
    case 'miss':
      thump(p,.26)
      grain('triangle', 314, 121, .108, .43, p, .04)
      grain('noise', 2168, 201, .13, .64, p, .035)
      return
    case 'door':
      grain('noise', 1410, 295, .23, .85, p, .05, .19, .4)
      grain('sine', 271, 132, .043, .68, p, .04, .194)
      latch(p)
      thump(p, .25, 170, .47)
      return
    case 'choice':
      grain('noise', 524, 3800, .14, .4, p, 0, .031)
      thump(p,.19,261)
      ring(736,p,.094,.069)
      return
    case 'clue':
      grain('noise', 4980, 1910, .13, .31, p)
      ring(1396,p,.13,0,.52)
      ring(1050,-p,.112,.13,.95)
      return
    case 'save':
      grain('noise', 633, 2440, .09, .89, p, 0, .23)
      ring(441,p,.10,.02,.89)
      ring(662,-p,.088,.08,1.2)
      return
    case 'finish':
      if(section==='film0'){
        // Engine winds down as the officer holds the ferry.
        motion('triangle',.23,0,[[.19,124,.069],[.74,115,.052],[2.31,62,0]])
        motion('noise',.19,.25,[[.075,2380,.108],[.48,937,.139],[1.26,390,0]])
      }
      grain('noise', 2980, 148, .32, 1.8, 0, 0, .21)
      thump(0,.27,181,.175)
      ring(294,-.25,.135,.184,1.62)
      ring(884,.25,.091,.38,1.9)
      return
    case 'perfect':
      ring(1175,p,.102,.047,.46)
      ring(1760,p,.078,.143,.58)
      break
  }
  latch(p)
  thump(p,.20,231)
}
function setTension(level) {
  const v = bound(level)
  if (Math.abs(v - tension) < .018) return
  tension = v
  if (!ctx) return
  blend(lowpass.frequency, 7250 + v * 9000, .25)
  if (bed) blend(bed.amp.gain, sheltered ? .18 : .7 + v*.6, .22)
}

// Scene foley. Constant sources get a slow drift in either pitch or spectral
// centre. The more exposed events have their own clocks and azimuths.
const footSeconds = [.52,0,0,.58,.5,0,0,0,.37,0,.535,.333]
function world() {
  if (bed) {
    blend(bed.amp.gain, 0, .17)
    for (const n of bed.nodes) n.stop(time()+1)
  }
  step = 0
  nextStep = time()+.19
  nextDetail = time()+1.53
  nextWarning = time()
  blend(lowpass.frequency, 8100, .2)
  bed = {amp:gain(fx, 0),nodes:[]}
  blend(bed.amp.gain, .7, .28)
  function layer(hz, level, p, drift, rate, type='noise') {
    const n = voice(type, hz)
    const out = gain(stereo(bed.amp,p), level)
    const shaper = type === 'noise' ? filter(out,'bandpass',hz,.9) : null
    n.connect(shaper || out)
    if (drift) {
      const lfo = voice('sine', rate)
      lfo.connect(gain(shaper ? shaper.frequency : n.frequency, drift))
      lfo.start()
      bed.nodes.push(lfo)
    }
    if (shaper) n.start(0, Math.random()*2.8)
    else n.start()
    bed.nodes.push(n)
  }
  function motor(base, gain) {
    layer(base,gain,-.09,base*.084,.135,'triangle')
    layer(base*2+.8,gain*.61,.25,base*.169,.135,'sine')
    layer(297,.128,-.22,76,.128)
  }
  function wind() {
    layer(534,.094,-.52,220,.41)
    layer(190,.24,.5,109,.17)
  }
  function rain() {
    layer(3100,.07,-.59,390,.28)
    layer(1590,.083,.69,293,.16)
  }
  switch (mission) {
    case 0: rain(); layer(175,.18,-.1,87,.1); break
    case 1: motor(94,.06); layer(971,.09,.23,216,.34); break
    case 2: case 6: case 9: {
      // Fast three-motor interference with uneven power under changes in load.
      const rpm=mission===6?189:mission===9?224:208
      wind();motor(rpm,.027)
      layer(rpm*1.91,.018,-.43,29,.36,'triangle')
      layer(rpm*1.96,.016,.42,32,.41,'triangle')
      layer(1540,.104,.53,441,.72)
      if(mission===6)layer(874,.083,-.55,131,.58)
      break
    }
    case 3: layer(113,.11,-.2,18,.17); layer(618,.038,.37,176,.085); break
    case 4: motor(77,.039); layer(910,.076,-.49,57,1.8); break
    case 5: wind(); motor(65,.044); break
    case 7: motor(112,.048); wind(); break
    case 8: layer(187,.19,.32,93,.27); layer(716,.074,-.55,145,.63); break
    case 10: layer(248,.079,-.32,37,.46); layer(121,.016,.12,3,.19,'sine'); break
    case 11: rain(); wind(); motor(71,.029); break
  }
}
function tick() {
  if (!ctx || paused || !schedule) return
  const t = time()
  if (music && !mute && !incoming && t >= loadAfter) load()
  if (mute || !effects || mission < 0 || ctx.state !== 'running') return
  if (moving && footSeconds[mission] && t >= nextStep - .11) {
    const p = (++step % 2 ? -.22 : .22) + Math.random()*.08
    const delay = Math.max(0,nextStep-t)
    const hard = [4,6,10].includes(mission)
    grain('noise', hard?1454:959, 182, hard?.19:.155, .27, p, delay,.006,hard?.78:.12,bed.amp)
    grain('sine', 160+Math.random()*34, 70, .064, .16, p, delay,.019,0,bed.amp)
    grain('noise', (mission===0||mission===11)?4329:2320, 734, .081, .226, p, delay+.081,.026,0,bed.amp)
    nextStep = t + delay + footSeconds[mission]*(1-.15*tension) + Math.random()*.036
  }
  if (t >= nextWarning && tension > .65) {
    // A double heartbeat becomes audible only in danger.
    const strength = .25*(tension-.65)
    grain('sine',169,75,strength,.21,0,.01,.017)
    grain('sine',187,78,strength*.72,.2,0,.163,.015)
    nextWarning = t + 1.2 - tension*.66
  }
  if (t < nextDetail) return
  const x = Math.random(), p = (x < .5 ? -1 : 1)*(.39 + Math.random()*.5)
  let wait = 2.3+x*3.9
  const foley = (...a) => grain(...a,bed.amp)
  switch (mission) {
    case 0:
      if (x < .6) {
        foley('noise',2037,4700,.091,.107,p,0,.004,.23)
        foley('sine',880,1932,.027,.115,p,0,.001,.19)
        wait = .32+x
        break
      }
      // A car passes the listener and the tyre hiss crosses the stereo field.
      foley('noise', 417, 1470, .23, 1.95, p, 0, .95, .28)
      foley('noise', 1450, 335, .22, 2.51, -p, .81, .19, .22)
      foley('sine', 163, 77, .075, 2.63, -p, .24, .76, .31)
      break
    case 1: case 7:
      foley('noise',610,2600,.26,.91,p,0,.293,0)
      foley('noise',2740,224,.23,1.3,-p,.26,.082,.11)
      foley('triangle',235,83,.085,1.41,-p,.13,.18,.14)
      break
    case 2: case 9:
      // A support column whips past one ear.
      foley('noise',398,2010,.22,.285,p,0,.064,.18)
      foley('noise',1125,227,.258,.343,p*.72,.077,.061,.15)
      foley('noise',176,980,.18,2.87,p,0,1.39,0)
      foley('noise',914,179,.22,3.3,-p,1.21,.177,0)
      break
    case 3: case 10:
      foley('noise',1847,837,.16,.17,p,0,.01,1.2)
      foley('noise',530,148,.28,.43,p,.13,.012,1.5)
      wait += 2
      break
    case 4:
      foley('noise',377,126,.3,.156,p,0,.003,.65)
      foley('noise',934,144,.19,.198,p,.112,.004,.52)
      wait = .56
      break
    case 5: case 11:
      foley('noise',393,1620,.28,2.15,p,0,.43,.11)
      foley('noise',2398,568,.23,2.16,p,.32,.24,.25)
      if (x < .24) {
        foley('triangle',124,120,.07,2.52,-p,0,.39,.94)
        foley('sine',180,177,.066,2.34,-p,.05,.42,.89)
      }
      break
    case 6:
      foley('noise',3572,583,.188,1.33,p,0,.18,.72)
      foley('noise',1627,285,.38,.39,-p,.37,.003,1.5)
      foley('sine',522,495,.079,.66,-p,.37,.001,1.3)
      break
    case 8:
      for(let n=0;n<5;n++) foley('noise',628+x*410,160,.18,.261,p,.265*n,.035,.51)
      wait = 1.52+x
      break
  }
  nextDetail = t + wait
}

// Crossings are on the game clock. A restored save never repeats the previous geography.
function travel(s,previous){
 const {t,m}=s
 moving=m===0?t<5.3||t>25:m===11?t<4||t>8.8&&t<12.7:t<({3:10,4:8,8:12,10:6.6}[m]||0)
 if(!ctx||paused||!bed||mission!==m||mute||!effects)return
 const inRoom=!s.bank&&m===9&&t>10.72&&t<14.18
 if(inRoom!==sheltered){
  sheltered=inRoom
  blend(bed.amp.gain,sheltered?.18:.7+tension*.6,.25)
 }
 const cross=a=>previous<a&&a<=t&&t-a<.7
 const rush=(p,len,strength)=>{
  grain('noise',405,2118,strength,len*.59,p,0,len*.31,.12,bed.amp)
  grain('noise',2443,174,strength*.88,len*.67,-p,len*.41,len*.13,.21,bed.amp)
 }
 if(s.bank){
  const start=s.at?.[20]??17
  if(cross(start+.316*(30-start))){
   const near=s.at?.[20]!=null
   rush(.6,1.16,near?.37:.19)
   for(let i=0;i<5;i++)grain('triangle',398-i*40,187-i*18,near?.095:.046,.14,.61-i*.29,.18+.119*i,.009,.21,bed.amp)
   grain('noise',1174,265,near?.23:.105,.93,-.11,.12,.32,.19,bed.amp)
  }
  if(cross(29.03)){ring(392,-.15,.071,0,2.1);ring(791,.13,.025,.03,1.3)}
  return
 }
 if(m===0){
  if(cross(19.6))event('door',.16)
  if(cross(20.116))grain('noise',2600,411,.26,.47,-.46,0,.036,.16,bed.amp)
  if(cross(20.65)){
   grain('triangle',174,57,.15,.26,-.28,0,.005,.17,bed.amp)
   grain('noise',890,224,.24,.27,-.23,.026,.018,.11,bed.amp)
  }
  if(s.helpAt&&cross(s.helpAt+.46))grain('noise',1417,582,.19,.33,.04,0,.02,.07,bed.amp)
  if(cross(29.1))latch(.49)
 }
 if(m===7){
  if(cross(2.12)||cross(3.4)){
   grain('triangle',226,53,.18,.28,.43,0,.007,.14,bed.amp)
   for(let i=0;i<5;i++)grain('noise',996+412*i,225,.22-i*.031,.32,.48-.14*i,i*.081,.005,.08,bed.amp)
  }
  if(cross(2.44))rush(-.67,.45,.29)
  if(s.record?.[7]===0&&cross(s.at?.[7]+.75)){
   for(const f of [309,385])grain('triangle',f,f*.95,.085,.53,-.43,0,.04,.13,bed.amp)
  }
 }
 if(m===1&&!s.underpass){
  if(cross(27.49))rush(-.61,1.83,.22)
  if(cross(28.34)){
   rush(.83,2.43,.28)
   for(let i=0;i<8;i++)for(const gap of [0,.082]){
    grain('noise',1610,396,.16,.103,.83-.216*i,.29*i+gap,.005,.19,bed.amp)
    grain('triangle',182,55,.062,.135,.75-.202*i,.29*i+gap,.008,.26,bed.amp)
   }
  }
 }
 if(m===1||m===7){
  const passing=s.underpass?[3,6.8,11.12,18.2,23.8]:m===1?[1.04,2.76,12.43,19.33,23.85,28.7]:[3.4,15.7,22.6]
  passing.forEach((at,i)=>{
   if(!cross(at))return
   const side=s.underpass?(i%2?-.74:.76):m===1?[.76,-.74,-.74,.76,-.74,.76][i]:-.74
   rush(side,.82,.22)
   grain('triangle',232,84,.088,.74,side,0,.16,.08,bed.amp)
  })
  if(cross(.42)||cross(17.86)||cross(23.54)){
   grain('triangle',82,237,.092,2.5,-.08,0,.65,.08,bed.amp)
   grain('triangle',168,455,.048,2.46,.11,0,.8,.03,bed.amp)
  }
 }
 if(m===1&&!s.underpass){
  if(cross(12.9))grain('noise',2334,771,.164,1.6,.32,0,.32,.02,bed.amp)
  if(cross(26.16))rush(-.62,2.4,.22)
 }
 if(m===2){
  if(cross(3.24)||cross(7.08))rush(s.routes[0]*.72,1.19,.24)
  if(cross(14.6))rush(-.71,1.4,.26)
  if(cross(15.72)){
   grain('triangle',158,44,.17,.46,-.29,0,.009,.15,bed.amp)
   grain('noise',820,236,.32,.54,-.43,0,.018,.11,bed.amp)
  }
  if(cross(16.02))grain('noise',2716,833,.22,.37,-.29,0,.035,.13,bed.amp)
  if(cross(16.66)){
   grain('noise',314,4078,.34,.51,-.41,0,.059,.12,bed.amp)
   grain('noise',2523,260,.28,1.32,-.16,.12,.17,.06,bed.amp)
  }
  if(cross(17.34))grain('noise',321,2186,.24,.49,.11,0,.05,.14,bed.amp)
  if(cross(s.ringAt?s.ringAt+.53:28.64))rush(s.ringAt?.2:-.48,.63,.22)
  if(cross(s.ringAt?s.ringAt+1.45:29.82)){
   // Weight on the rubber tube, then water running off Eno's jacket.
   thump(.14,.136,193)
   grain('noise',620,2220,.19,.48,.15,0,.16,.07,bed.amp)
   grain('noise',3890,741,.17,.34,.24,.13,.026,.09,bed.amp)
  }
 }
 if(m===4&&cross(18.58)){
  grain('triangle',847,241,.058,2.16,.27,0,.42,.17,bed.amp)
  rush(.36,1.3,.18)
 }
 if(m===6){
  if(s.record?.[6]===0&&cross(s.at[7]+.25)){
   for(const delay of [0,.38])grain('triangle',675,780,.14,.25,-.32,delay,.014,.09,bed.amp)
  }
  if(cross(7.84)||cross(14.66))rush(s.routes[0]*.66,1,.34)
  if(s.at[0]&&cross(s.at[0]+.12))grain('triangle',417,61,.083,1.14,-.26,0,.025,.21,bed.amp)
  if(cross(s.at[0]+.414)){
   // Lever hits its stop, the spring rebounds once.
   thump(-.21,.149,254)
   grain('noise',2120,515,.29,.115,-.2,.071,.001,.22,bed.amp)
  }
  if(cross(21.77))rush(-.52,3.47,.37)
 }
 if(m===9){
  if(s.record?.[9]===0||s.record?.[9]===1){
   const p=s.record[9]===0?-.36:.36
   // The case scrapes off the rack, then settles into the waiting arms.
   if(cross(29.04)){
    grain('noise',1780,350,.276,.32,p,0,.032,.1,bed.amp)
    grain('triangle',618,222,.067,.164,p,.09,.002,.06,bed.amp)
   }
   if(cross(29.61))thump(p,.13,162)
   if(s.followed&&s.at?.[5]!=null&&cross(29.81))event('shutter',.06)
  }
  if(cross(.62)||cross(19.93))rush(-.39,2.65,.28)
  if(cross(12.48)){
   grain('triangle',120,222,.093,1.11,.7,0,.71)
   grain('triangle',214,78,.094,1.32,-.66,.94,.15)
  }
  if(s.routes?.[0]===1&&cross(27.38)){
   rush(-.68,.89,.25)
   grain('triangle',126,63,.11,1.24,-.41,0,.13,.11,bed.amp)
  }
  if(cross(14.77)||cross(26.8)){
   grain('triangle',173,382,.074,1.62,.49,0,.57,.13,bed.amp)
   grain('triangle',366,139,.061,1.71,-.59,1.36,.11,.11,bed.amp)
  }
  if(!s.bank&&cross(22.78)){
   // The launch approaches head on, crossing to the left of the drone.
   grain('triangle',166,78,.08,1.19,-.67,0,.39,.12,bed.amp)
   grain('noise',813,3230,.152,.41,-.71,.18,.14,.06,bed.amp)
   grain('noise',2260,386,.106,.67,-.83,.51,.03,.13,bed.amp)
  }
  if(cross(21.98)||cross(23.62)){
   rush(.27,.69,.28)
   grain('sine',272,112,.11,.71,-.36,.15,.07,.52,bed.amp)
  }
 }
}
// Broad rubber face hitting paper, then the little spring return.
function stamp(p,d=0){
  thump(p,.25,275,d)
  grain('noise',2132,463,.53,.147,p,d,.001)
  grain('triangle',434,186,.094,.105,p,d+.008)
  grain('noise',624,3543,.28,.203,p,d+.066,.038)
  grain('sine',1172,839,.066,.148,p,d+.121,.001)
}
// Near-field effects at the second camera. Cross on game time, including
// slow reading and pause. A seek or restored checkpoint skips old contacts.
function insert(s,previous){
  const {m,extra:t}=s
  if(!ctx||paused||mute||!effects||!(t>previous))return
  const cross=at=>previous<at&&at<=t&&t-at<.36
  const taken=s.at?.[20]??undefined, answered=s.answer40??(m===11?18:18.5)
  const exit=Math.min(24.6,Math.max(20.8,(taken??18.5)+7))
  switch(m){
    case 0:
      if(cross(taken+.23)){
        // The relay closes and the squelch cuts off on badge lock.
        grain('noise',2300,740,.43,.19,.25,0,.006)
        grain('noise',3290,1070,.28,.056,.25,.12,.001)
      }
      break
    case 1:
      // The Bellac train brakes to a halt at 9 s and pulls left at 20 s.
      if(cross(4.8)){
        motion('noise',.41,0,[[.21,530,.091],[.73,1030,.21],[1.41,680,.12],[1.89,460,0]])
        motion('noise',.22,0,[[.29,1150,.085],[.6,1480,.29],[.78,1260,.13],[1.47,940,0]],16)
      }
      if(cross(8.65)){
        motion('noise',.11,0,[[.045,3500,.17],[.15,2900,.15],[.56,1480,0]])
        thump(.06,.115,237,.34)
      }
      if(cross(20.08)){
        motion('triangle',-.24,0,[[.21,88,.048],[1.1,146,.073],[2.36,217,0]])
        motion('noise',-.56,.2,[[.39,385,.13],[1.29,780,.18],[2.65,510,0]])
      }
      break
    case 3:
      if(cross(taken+.37))paperSlide(.29)
      if(cross(taken+6.36))motion('noise',-.18,0,[[.08,370,.14],[.29,614,.21],[.67,248,0]])
      break
    case 4:
      if(cross(taken+.31)){
        // Wet paper resists the board, then separates at the fold.
        motion('noise',-.19,0,[[.03,730,.12],[.14,2220,.21],[.32,1360,0]])
        grain('noise',4360,850,.25,.113,.17,.23,.003)
      }
      break
    case 5:
      if(cross(taken+.28)){
        // A small motor rattles against the ridged pad under the phone.
        for(const d of [0,.18]){
          motion('triangle',.02,d,[[.018,131,.088],[.065,157,.08],[.105,102,0]])
          grain('noise',610,340,.19,.124,.04,d,.031)
        }
      }
      break
    case 7:
      // The seal touches down at +.68. If the clerk takes over, the
      // prop's fallback animation starts at 20 s instead of on the tap.
      if(cross((taken??20)+.68))event('stamp',-.14)
      if(cross(exit)){
        // Opening squelch of the urgent call from the hostel.
        grain('noise',3630,1450,.35,.106,.32,0,.003)
        motion('noise',.32,.04,[[.016,1610,.14],[.29,1270,.094],[.37,2100,0]],2.6)
        grain('noise',2940,824,.32,.085,.32,.38,.003)
      }
      break
    case 8:
      if(cross(taken+.21)){
        // Felt tip dragging across a name, followed by the cap.
        motion('noise',-.09,0,[[.023,1310,.17],[.12,2180,.27],[.28,1770,.19],[.37,890,0]],1.9)
        grain('noise',3560,773,.31,.105,.25,.46,.002)
        grain('triangle',850,356,.075,.079,.25,.47,.001)
      }
      if(taken!=null?cross(exit):cross(answered+.39))paperSlide(taken!=null?.28:-.32)
      break
    case 10: {
      // objects39 draws the signature over 4.2 s. Schedule each stroke
      // separately, so the long underline stays with the moving nib.
      const at=taken!=null?taken+.24:20.84
      if(t<at||previous>=at+4.2)break
      for(const [start,len,pan] of strokes){
        if(!cross(at+start))continue
        motion('noise',pan,0,[[.012,1190,.08],[len*.39,2800,.141],[len*.82,1940,.095],[len,830,0]],1.85)
      }
      break
    }
    case 11:
      if(cross(6))paperSlide(-.21)
      // The receipt animation is in real seconds even when the text runs
      // faster. Start on the first frame after either a choice or expiry.
      if(s.done[20]&&cross(answered+.001))stamp(.23,.43)
      if(cross(19.8)){
        paperSlide(.21)
        grain('noise',3900,1200,.22,.092,.27,.28,.003)
        grain('triangle',466,183,.097,.11,.27,.31,.003)
      }
      break
  }
}
const strokes=[[0,.57,-.23],[.64,.34,-.17],[1.03,.21,-.22],[1.27,.34,-.11],
  [1.66,.24,-.04],[1.93,.36,.08],[2.33,.31,.19],[2.73,.58,-.14],[3.38,.82,.24]]
function paperSlide(p){
  motion('noise',-p,0,[[.031,1140,.128],[.11,2150,.215],[.25,960,0]])
  grain('noise',2910,680,.21,.18,p,.097,.032)
  grain('noise',870,222,.25,.116,p,.21,.002)
}

// On clearance two lines slip off the bollards 380 ms apart. Keep the
// hearing horn independent. During a hold the ferry remains tied up.
function castOff(){
  for(const [p,d] of [[-.53,.28],[.55,.66]]){
    grain('noise',860,210,.29,.16,p,d,.004)
    motion('noise',p,d,[[.044,460,.074],[.37,1070,.153],[.7,637,.119],[1.11,270,0]])
    grain('noise',1970,312,.36,.31,p,d+1.08,.006)
    grain('sine',186,88,.102,.19,p,d+1.1,.003)
  }
  motion('noise',.22,1.81,[[.26,275,.072],[1.35,780,.182],[2.81,445,0]])
}

// Keep voice on the master mute and limiter. The backing bus preserves the
// chosen balance of effects and score while leaving space for the narrator.
function speaking(active){
  speakingNow=active;syncMedia()
  if(ctx)blend(backing.gain,active ? .47 : 1,active ? .032 : .16)
}
const voiceBus=()=>ctx?{ctx,out:spoken}:null
export const sound = {status,setDirect,testSpeaker,title,prepareChapter,prepareVerdict,verdict,voiceBus,speaking,motion:travel,insert,unlock, mix, scene, event, pause, tension:setTension, ending}
