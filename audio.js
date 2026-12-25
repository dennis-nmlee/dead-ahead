// DEAD AHEAD  |  Audio graph.
// One AudioContext for the life of the page. All loading happens after unlock.
// Music assets are local. All movement, machinery and interface sounds are
// synthesized here from compact noise, resonant envelopes and oscillators.
const tracks = ['paper', 'glass', 'drive', 'salt', 'witness', 'storm']
const sequences = [
  '01301', '21521', '32012', '10314', '03105', '34132',
  '15213', '23125', '41354', '30235', '10415', '52354'
]
const conclusions = ['430', '434', '043', '340', '143', '404']
const bound = (x, a = 0, b = 1) => Math.min(b, Math.max(a, Number(x) || 0))
let ctx, master, score, lowpass, duck, fx, noise, bed, delay
let music = .72, effects = .85, mute = false, paused = false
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
function mix(m, f, off) {
  music = bound(m)
  effects = bound(f)
  mute = !!off
  if (!ctx) return
  blend(score.gain, music * .73)
  blend(fx.gain, effects)
  blend(master.gain, mute ? 0 : .98)
}
function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  if (!ctx) {
    try { ctx = new AC({latencyHint:'interactive'}) } catch { return }
    master = gain(ctx.destination, 0)
    const safety = ctx.createDynamicsCompressor()
    safety.threshold.value = -8
    safety.knee.value = 6
    safety.ratio.value = 12
    safety.attack.value = .003
    safety.release.value = .17
    safety.connect(master)
    fx = gain(safety)
    score = gain(safety)
    duck = gain(score)
    lowpass = filter(duck, 'lowpass', 12600, .45)
    delay = ctx.createDelay(.5)
    delay.delayTime.value = .13
    delay.connect(gain(fx, .18))
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    let values = noise.getChannelData(0)
    for (let i = 0; i < values.length; i++) values[i] = Math.random() * 2 - 1
    // Prime WebKit on the same stack as the gesture.
    const first = ctx.createBufferSource()
    first.buffer = ctx.createBuffer(1, 16, ctx.sampleRate)
    first.connect(master)
    first.start()
    mix(music, effects, mute)
    setInterval(tick, 108)
    if (schedule) { world(); tick() }
  }
  if (!paused && ctx.state !== 'running') ctx.resume().catch(() => {})
}
function pause(value) {
  paused = !!value
  if (!ctx) return
  if (paused) ctx.suspend().catch(() => {})
  else ctx.resume().catch(() => {})
}
function scene(index) {
  mission = index
  change(sequences[index] || '0')
}
function ending(index) {
  mission = -1
  change(conclusions[index] || '4')
}
function change(seq) {
  revision++
  incoming?.cancel.abort()
  incoming = null
  schedule = seq
  stage = loadAfter = 0
  tension = 0
  if (!ctx) return
  world()
  if (running?.key === tracks[seq[0]]) stage++
  tick()
}

// Crossfade into the next cue. If download takes longer than a cue, the
// previous track wraps cleanly and plays until its successor is ready.
async function load() {
  const key = tracks[schedule[stage % schedule.length]]
  const job = incoming = { cancel:new AbortController(), id:revision }
  try {
    const response = await fetch(new URL('./' + key + '.mp3', import.meta.url), {signal:job.cancel.signal})
    if (!response.ok) throw new Error('Missing cue ' + key)
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
    if (job.id !== revision) return
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    const volume = gain(lowpass, 0)
    src.connect(volume)
    const now = time()
    const duration = running ? 2.8 : .7
    src.onended = () => { src.disconnect(); volume.disconnect() }
    src.start()
    volume.gain.linearRampToValueAtTime(1, now + duration)
    if (running) {
      const old = running.volume.gain
      const level = old.value
      old.cancelScheduledValues(now)
      old.setValueAtTime(level, now)
      old.linearRampToValueAtTime(0, now + duration)
      running.src.stop(now + duration + .05)
    }
    running = {key, src, volume}
    loadAfter = now + buffer.duration - 3.2
    stage++
  } catch {
    // Independent foley stays available with music temporarily unreachable.
    if (job.id === revision) { loadAfter = time() + 12; stage++ }
  } finally {
    if (incoming === job) incoming = null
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
function event(name, pan=0) {
  if (!ctx || paused || mute || !effects) return
  const p = bound(pan,-.93,.93)
  if (name !== 'select') {
    const now = time()
    duck.gain.cancelScheduledValues(now)
    duck.gain.setTargetAtTime(name === 'cue' ? .6 : .72, now, .016)
    duck.gain.setTargetAtTime(1, now + .14, .19)
  }
  switch (name) {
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
  if (bed) blend(bed.amp.gain, .7 + v*.6, .22)
}

// Scene foley. Constant sources get a slow drift in either pitch or spectral
// centre. The more exposed events have their own clocks and azimuths.
const footSeconds = [.52,0,0,.58,.5,0,.44,0,.37,0,.535,.333]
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
    case 2: wind(); motor(198,.028); layer(394,.018,-.43,29,.36,'triangle'); break
    case 3: layer(113,.11,-.2,18,.17); layer(618,.038,.37,176,.085); break
    case 4: motor(77,.039); layer(910,.076,-.49,57,1.8); break
    case 5: wind(); motor(65,.044); break
    case 6: motor(124,.032); layer(1316,.072,.58,140,.54); break
    case 7: motor(112,.048); wind(); break
    case 8: layer(187,.19,.32,93,.27); layer(716,.074,-.55,145,.63); break
    case 9: wind(); motor(90,.044); layer(721,.012,.29,6,.098,'sine'); break
    case 10: layer(248,.079,-.32,37,.46); layer(121,.016,.12,3,.19,'sine'); break
    case 11: rain(); wind(); motor(71,.029); break
  }
}
function tick() {
  if (!ctx || paused || !schedule) return
  const t = time()
  if (music && !mute && !incoming && t >= loadAfter) load()
  if (mute || !effects || mission < 0 || ctx.state !== 'running') return
  if (footSeconds[mission] && t >= nextStep - .11) {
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

export const sound = {unlock, mix, scene, event, pause, tension:setTension, ending}
