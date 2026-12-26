"""Run python check_voice38.py with Chromium and Playwright. CPU=1 uses Canvas."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


# Monitor the actual master output. Only narration starts with a bounded
# offset and duration. Track stop() synchronously because ended is queued.
MONITOR = """
if (window.speechSynthesis) speechSynthesis.getVoices = () => []
const connect = AudioNode.prototype.connect
AudioNode.prototype.connect = function(dest, ...rest) {
  if (dest === this.context.destination) {
    window.ac = this.context
    window.meter = ac.createAnalyser()
    connect.call(this, meter)
  }
  return connect.call(this, dest, ...rest)
}
window.peak = () => {
  const samples = new Float32Array(meter.fftSize)
  meter.getFloatTimeDomainData(samples)
  return Math.max(...samples.map(Math.abs))
}
const proto = AudioBufferSourceNode.prototype, {start, stop} = proto
const live = new Set()
window.starts = []
window.speaking = () => [...live].some(n => n.context.currentTime < n.until)
proto.start = function(...args) {
  if (args.length === 3) {
    const [when, offset, duration] = args
    if (speaking()) console.error('Overlapping narration')
    if (this.context !== window.ac) console.error('Second narration context')
    this.until = Math.max(when, ac.currentTime) + duration / this.playbackRate.value
    live.add(this)
    this.addEventListener('ended', () => live.delete(this))
    starts.push(offset)
  }
  return start.apply(this, args)
}
proto.stop = function(when=0) {
  if (live.has(this)) this.until = Math.min(this.until, when)
  return stop.call(this, when)
}
"""


def run(browser, url):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True,
                         is_mobile=True, reduced_motion='reduce', locale='en-US')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    p.add_init_script(MONITOR)
    p.set_default_timeout(15000)

    def tap(name):
        p.locator(f'[data-action={name}]').tap()

    def audible(count):
        p.wait_for_function(f'starts.length >= {count} && speaking() && peak() > .005')

    def quiet():
        p.wait_for_function('!speaking() && peak() < .0001', timeout=1500)

    p.goto(url)
    tap('settings')
    # Silence music and effects so any signal must come from the narrator.
    for selector, value in [('#music', '0'), ('#effects', '0'), ('#voice', '0.75')]:
        p.locator(selector).fill(value)
    tap('q1')
    tap('home')
    assert p.evaluate("JSON.parse(localStorage['da.1']).opt.voice") == .75
    tap('start')
    audible(1)
    tap('listen')
    quiet()
    count = p.evaluate('''async () => {
      const {times38} = await import('./timings38.js?v=38')
      let count=0
      for(const [m,row] of times38.entries()){
        const response=await fetch('voice38-'+String(m).padStart(2,'0')+'.mp3')
        const file=await ac.decodeAudioData(await response.arrayBuffer())
        for(const [offset,duration] of row){
          if(offset+duration>file.duration+.03)throw Error('Overrun in '+m)
          const samples=file.getChannelData(0).subarray(offset*file.sampleRate,(offset+duration)*file.sampleRate)
          if(!samples.some(v=>Math.abs(v)>.05))throw Error('Silent line in '+m)
          count++
        }
      }
      return count
    }''')
    assert count == 73
    print('Decoded and checked all 73 voice regions.')
    tap('listen')
    audible(2)
    assert p.evaluate('starts[0] === starts[1]')
    tap('go')
    audible(3)
    assert p.evaluate("starts[2] > starts[0] && !!document.querySelector('#sub').textContent")
    p.locator('#pause').tap()
    p.wait_for_function("ac.state === 'suspended'")
    frozen = p.evaluate('ac.currentTime')
    p.wait_for_timeout(300)
    assert p.evaluate('ac.currentTime') == frozen
    tap('resume')
    p.wait_for_function("ac.state === 'running' && speaking() && peak() > .005", timeout=2000)
    p.wait_for_function("document.querySelector('#cue').textContent.includes('yellow')")
    assert not p.evaluate('speaking()')
    quiet()
    audible(4)
    assert p.evaluate("starts.at(-1) > starts[2] && !!document.querySelector('#sub').textContent")
    p.locator('#pause').tap()
    tap('restart')
    tap('home')
    for switch in ['setnarration', 'setmute']:
        tap('settings')
        tap(switch)
        tap('home')
        before = p.evaluate('starts.length')
        tap('start')
        p.wait_for_timeout(650)
        quiet()
        assert p.evaluate('starts.length') == before, switch
        tap('home')
        tap('settings')
        tap(switch)
        tap('home')

    # Resume a last-chapter report to exercise both report and ending audio.
    p.add_init_script("""if (!location.search) {
      const d = JSON.parse(localStorage['da.1'])
      Object.assign(d.current, {m:11, t:30, record:Array(12).fill(0)})
      d.screen = 'debrief'
      localStorage['da.1'] = JSON.stringify(d)
    }""")
    p.reload()
    tap('start')
    audible(1)
    p.wait_for_timeout(400)  # report's accidental-tap guard
    tap('listen')
    quiet()
    tap('next')
    audible(2)
    tap('listen')
    quiet()
    saved = p.evaluate("localStorage['da.1']")
    p.goto(url + '?flight=ostra')
    p.locator('[data-action=listen]').wait_for()
    assert p.evaluate('starts.length') == 0
    tap('listen')
    audible(1)
    tap('go')
    audible(2)
    assert p.evaluate("localStorage['da.1']") == saved
    # Decode every chapter and ending with Chromium, including unplayed lines.
    p.evaluate("""async () => {
      const {times38} = await import('./timings38.js')
      const {clips39} = await import('./script39.js')
      const project = times38.map((clips,n)=>['voice38-' + String(n).padStart(2,'0') + '.mp3',clips])
      clips39.forEach((clips,n)=>project.push(['chapter39-'+n+'.mp3',clips]))
      project.push(['verdict39.mp3',[[0,30],[30,30]]])
      for (const [file, clips] of project) {
        const buf = await ac.decodeAudioData(await (await fetch(file)).arrayBuffer())
        for (const [start, length] of clips) {
          const end = start + length, rate = buf.sampleRate
          const pcm = buf.getChannelData(0).subarray(start*rate, end*rate)
          if (end > buf.duration+.03 || !pcm.some(x => Math.abs(x)>.02))
            throw Error('Empty or incomplete clip: ' + file + ' at ' + start)
        }
      }
    }""")
    print('Also decoded all 18 new lines and both halves of the score.')
    assert not errors, errors
    print('Passed isolated narration, replay, radio, pause, silent prompt, settings, ending and solo flight.')


if __name__ == '__main__':
    handler = partial(Quiet, directory=Path(__file__).resolve().parent)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        args = ['--disable-webgl'] if os.getenv('CPU') else [
            '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
                                     args=args + ['--autoplay-policy=user-gesture-required'])
        try:
            run(browser, f'http://127.0.0.1:{server.server_port}/')
        finally:
            browser.close()
            server.shutdown()
