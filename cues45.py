"""From the game directory, run python3 cues45.py with Playwright Chromium.
An optional GAME_ROOT points at an unpacked deployment. Set CHROMIUM if needed.

Step only the campaign clock. Music uses real downloads, decoding, Web Audio
time, crossfades and the shipping output graph. No production hooks needed.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import TimeoutError as PlaywrightTimeout, sync_playwright


# First cue on the chapter card and during play, then the second shot.
# Keep these independent of the production playlist.
CHAPTERS = [
    ('paper', 'drive'), ('drive', 'drive'), ('salt', 'salt'),
    ('glass', 'glass'), ('paper', 'paper'), ('salt', 'salt'),
    ('glass', 'storm'), ('drive', 'drive'), ('witness', 'witness'),
    ('salt', 'drive'), ('glass', 'glass'), ('storm', 'verdict39'),
]
CODAS = ['witness', 'witness', 'paper', 'salt', 'glass', 'witness']

# Identify each cue from its actual response URL, including reused buffers.
# The master tap is a parallel read-only branch after the game's compressor,
# master gain and mute. A track still fading out cannot satisfy a cue check.
MONITOR = """
(() => {
  const file = new WeakMap(), live = new Set()
  const {arrayBuffer} = Response.prototype
  Response.prototype.arrayBuffer = async function() {
    const bytes = await arrayBuffer.call(this)
    file.set(bytes, new URL(this.url).pathname.split('/').pop())
    // The music cache copies its compressed data before decoding.
    bytes.slice = function(...args) {
      const copy = ArrayBuffer.prototype.slice.apply(this, args)
      file.set(copy, file.get(this))
      return copy
    }
    return bytes
  }
  const {decodeAudioData} = BaseAudioContext.prototype
  BaseAudioContext.prototype.decodeAudioData = async function(bytes, ...args) {
    const buffer = await decodeAudioData.call(this, bytes, ...args)
    file.set(buffer, file.get(bytes))
    return buffer
  }
  let ac, master, changed = 0, starts = 0, crossfades = 0
  const {connect} = AudioNode.prototype
  const tap = node => {
    const meter = node.context.createAnalyser()
    meter.fftSize = 4096
    connect.call(node, meter)
    return meter
  }
  AudioNode.prototype.connect = function(output, ...args) {
    if (output === this.context.destination) {
      if (master) throw Error('Unexpected second master output')
      ac = this.context
      master = tap(this)
    }
    return connect.call(this, output, ...args)
  }
  const {start} = AudioBufferSourceNode.prototype
  AudioBufferSourceNode.prototype.start = function(...args) {
    if (this.loop && file.has(this.buffer)) {
      const src = {name:file.get(this.buffer), offset:args[1] || 0, raw:tap(this)}
      if (live.size) crossfades++
      starts++
      changed = ac.currentTime
      live.add(src)
      this.addEventListener('ended', () => {
        live.delete(src)
        changed = ac.currentTime
      })
    }
    return start.apply(this, args)
  }
  const samples = new Float32Array(4096)
  function rms(meter) {
    if (!meter) return 0
    meter.getFloatTimeDomainData(samples)
    return Math.sqrt(samples.reduce((s,x) => s+x*x, 0) / samples.length)
  }
  window.musicSample = () => {
    const list = [...live], last = list.at(-1)
    return {tracks:list.map(s => s.name), offset:last?.offset, starts, crossfades,
      time:ac?.currentTime, state:ac?.state, settled:ac?.currentTime - changed > .13,
      raw:rms(last?.raw), out:rms(master)}
  }
})()
"""

# Skip long pauses between events. Each step still goes through tick(),
# matchCut(), finish() and the real menus. Use the game's legacy ending field
# to exercise all six outcomes without playing through six entire campaigns.
DRIVER = """
import {Software as Raster45} from './software.js?v=36'
Raster45.prototype.render = (scene,camera) => {
  scene.updateMatrixWorld()
  camera.updateMatrixWorld()
}
const requestAnimationFrame = () => {}
window.stepShot = dt => {
  if (mode !== 'play') throw Error('Expected gameplay, got '+mode)
  tick(dt)
  return [mode, s.phase]
}
window.chooseEnding = id => { s.legacyResult = id }
"""


class TestHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path.split('?')[0] != '/main.js':
            return super().do_GET()
        script = (Path(self.directory) / 'main.js').read_bytes() + DRIVER.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript')
        self.send_header('Content-Length', str(len(script)))
        self.end_headers()
        self.wfile.write(script)


def run(browser, url):
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
                            has_touch=True, reduced_motion='reduce', locale='en-US')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    page.add_init_script(MONITOR)
    page.set_default_timeout(8000)
    page.goto(url)

    def tap(action):
        page.locator(f'[data-action={action}]').tap()

    def click(action):
        # Keyboard-style activation skips accidental-touch guards on reports.
        page.locator(f'[data-action={action}]').evaluate('b => b.click()')

    def audible(cue, offset=None, after=0):
        try:
            return page.wait_for_function("""([cue, offset, since, after]) => {
              const s = musicSample()
              if (s.state === 'running' && s.settled && s.time > since + .10 && s.starts > after &&
                  s.tracks.length === 1 && s.tracks[0] === cue+'.mp3' &&
                  (offset === null || s.offset >= offset - .02 && s.offset < offset + 2) &&
                  s.raw > .01 && s.out > .012) return s
            }""", arg=[cue, offset, page.evaluate('musicSample().time || 0'), after],
                polling=35, timeout=4000).json_value()
        except PlaywrightTimeout:
            raise AssertionError((cue, offset, page.evaluate('musicSample()'), errors)) from None

    def silence():
        page.wait_for_function('musicSample().out < .00001', timeout=1500)
        page.wait_for_timeout(120)
        assert page.evaluate('musicSample().out') < .00001

    def frozen():
        page.wait_for_function("musicSample().state === 'suspended'")
        stopped = page.evaluate('musicSample().time')
        page.wait_for_timeout(150)
        assert page.evaluate('musicSample().time') == stopped

    def level(value):
        page.locator('#music').fill(str(value))
        # Average output / source energy so quiet bars don't mimic attenuation.
        return page.evaluate("""async () => {
          const wait = ms => new Promise(done => setTimeout(done, ms))
          await wait(220)
          let input=0, output=0
          for (let i=0;i<6;i++) {
            const s=musicSample()
            input+=s.raw**2
            output+=s.out**2
            await wait(55)
          }
          return Math.sqrt(output/input)
        }""")

    page.locator('[data-action=titleaudio]').wait_for()
    assert page.evaluate('musicSample().starts') == 0
    tap('titleaudio')
    print('Cover glass RMS', round(audible('glass')['out'],5), flush=True)
    tap('titleaudio')
    silence()
    tap('titleaudio')
    audible('glass')
    tap('settings')
    page.locator('#effects').fill('0')
    tap('setnarration')
    tap('q1')
    default = page.locator('#music').input_value()
    low, full = level(.1), level(1)
    assert low > .01 and full > max(1.2, 4*low), (low, full)
    page.locator('#music').fill('0')
    silence()
    page.locator('#music').fill(default)
    audible('glass')
    tap('setmute')
    silence()
    tap('home')
    page.locator('h1').tap()
    silence()
    tap('titleaudio')
    audible('glass')
    tap('list')
    audible('glass')
    tap('home')
    audible('glass')
    page.reload()
    page.locator('h1').tap()
    audible('glass')
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    frozen()
    page.evaluate("window.dispatchEvent(new Event('pageshow'))")
    audible('glass')
    print(f'Title, mute, menus and music gain at 10% / 100% passed ({low:.3f} / {full:.3f})', flush=True)

    tap('start')
    for m, (first, second) in enumerate(CHAPTERS):
        if m:
            click('next')
        audible(first)
        click('go')
        initial = audible(first)
        if not m:
            page.locator('#pause').tap()
            tap('settings')
            page.evaluate("window.dispatchEvent(new Event('pageshow'))")
            frozen()
            tap('pause')
            tap('resume')
            assert audible(first)['starts'] == initial['starts']
        phase = 'route' if m in [2, 6, 9] else 'tail'
        assert page.evaluate('stepShot(30)') == ['play', phase]
        changed = audible(second, 0 if m == 11 else None)
        if second != first:
            assert changed['crossfades'] > initial['crossfades'], (m, initial, changed)
        if m in (0, 11):
            # Resume a car chase and the hearing from a persisted checkpoint.
            page.evaluate('stepShot(12)')
            page.reload()
            tap('start')
            audible(second, 12 if m == 11 else None)
        if m == 11:
            page.evaluate('chooseEnding(0)')
        screen = 'final' if m == 11 else 'debrief'
        assert page.evaluate('stepShot(30)') == [screen, 'done']
        audible(second, 30.98 if m == 11 else None)
        print(f'{m+1:02} {first} → {second} → {screen}, isolated output RMS '
              f'{initial["out"]:.3f} / {changed["out"]:.3f}', flush=True)

    click('freeze')
    frozen()
    click('freeze')
    audible('verdict39', 30.98)
    for result, coda in enumerate(CODAS):
        if result:
            page.evaluate('chooseEnding', result)
        before = page.evaluate('musicSample().starts')
        click('replayfilm' if result else 'rewind')
        signal=audible('verdict39', 30.98, after=before)
        title = page.locator('main.final h2').text_content()
        for _ in range(4):
            click('turn')
        assert page.locator('main.summary h2').text_content() == title
        assert page.evaluate("JSON.parse(localStorage['da.1']).seen") == list(range(result + 1))
        closing=audible(coda)
        click('credits')
        credits=audible(coda)
        click('summary')
        print(f'{title} → {coda}, film / summary / credits RMS {signal["out"]:.4f} / {closing["out"]:.4f} / {credits["out"]:.4f}', flush=True)
    page.reload()
    tap('start')
    audible(CODAS[-1])
    tap('newgame')
    tap('confirmnew')
    audible('paper')
    tap('home')
    audible('glass')
    assert not errors, errors
    page.close()
    print('PASSED cover, 12 chapters, hearing, six films and closing scores', flush=True)


if __name__ == '__main__':
    executable = os.getenv('CHROMIUM') or ('/tmp/chromium' if Path('/tmp/chromium').is_file() else None)
    root = Path(os.getenv('GAME_ROOT') or Path.cwd()).resolve()
    assert (root/'main.js').is_file(), root
    handler = partial(TestHandler, directory=root)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=executable,
                                     args=['--disable-webgl', '--autoplay-policy=user-gesture-required'])
        try:
            print('Chromium',browser.version,flush=True)
            run(browser, f'http://127.0.0.1:{server.server_port}/')
        finally:
            browser.close()
            server.shutdown()
