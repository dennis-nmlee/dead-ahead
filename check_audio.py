"""Start from any directory with Python Playwright, chromium and this checkout."""
import contextlib
import functools
import http.server
from pathlib import Path
import os
import threading
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        return

    def do_GET(self):
        if self.path == '/audio-test':
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.end_headers()
            self.wfile.write(b'<meta name=viewport content=width=device-width><button>Audio</button>')
        else:
            super().do_GET()


@contextlib.contextmanager
def server():
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0),
            functools.partial(Handler, directory=root)) as site:
        thread = threading.Thread(target=site.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{site.server_port}'
        finally:
            site.shutdown()
            thread.join()


with server() as base, sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                                       args=['--autoplay-policy=user-gesture-required'])
    page = browser.new_page(**playwright.devices['iPhone 13'])
    # This test isolates the Web Audio graph. mobileaudio43.py exercises media playback.
    page.add_init_script("Object.defineProperty(navigator,'audioSession',{value:{type:'auto'}})")
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base + '/audio-test')
    page.evaluate("""async () => {
      const AC = AudioContext
      window.AudioContext = class extends AC {
        constructor(options){
          super(options)
          window.context = this
          window.meter = this.createAnalyser()
          meter.fftSize = 2048
        }
        async decodeAudioData(data){
          const b = await super.decodeAudioData(data)
          window.durations.push(b.duration)
          return b
        }
      }
      const connect = AudioNode.prototype.connect
      AudioNode.prototype.connect = function(...args) {
        if (args[0] === context.destination) connect.call(this, meter)
        return connect.apply(this,args)
      }
      window.peak = () => {
        const v = new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(v)
        return Math.max(...v.map(Math.abs))
      }
      window.durations = []
      window.films = []
      window.played = []
      const original = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function(...args){
        if (this.loop && this.buffer?.duration>40) played.push(this.buffer.duration)
        if (this.buffer?.duration>61.9 && this.buffer.duration<62.2) films.push(args[1])
        return original.apply(this,args)
      }
      window.s = (await import('/audio.js')).sound
      document.querySelector('button').onclick = () => { s.unlock();s.pause(false) }
    }""")
    page.tap('button')
    page.wait_for_function('context.state === "running"')
    # Isolate a directional prompt from the score and movement.
    page.evaluate("""() => {
        const split = context.createChannelSplitter(2)
        window.lr = [0,1].map(i => {
          const node = context.createAnalyser()
          split.connect(node,i)
          return node
        })
        meter.connect(split)
        window.observe = side => {
          const values = new Float32Array(2048)
          side.getFloatTimeDomainData(values)
          return Math.max(...values.map(Math.abs))
        }
        window.checkPan = setInterval(() => s.event('cue', -.91), 230)
    }""")
    page.wait_for_function('observe(lr[0]) > .03 && observe(lr[0]) > 3*observe(lr[1])')
    page.evaluate('clearInterval(checkPan)')
    page.wait_for_timeout(550)
    page.evaluate("window.checkPan = setInterval(() => s.event('cue', .91), 230)")
    page.wait_for_function('observe(lr[1]) > .03 && observe(lr[1]) > 3*observe(lr[0])')
    page.evaluate('clearInterval(checkPan)')
    page.wait_for_timeout(650)
    page.evaluate('s.mix(.75, 0, false);s.scene(0)')
    page.wait_for_function('played.length >= 1 && peak() > .005')
    if os.environ.get('FULL_AUDIO'):
        page.wait_for_function('played.length >= 2', timeout=90000)
        page.wait_for_timeout(3800)
        assert page.evaluate('peak()') > .0001
        page.evaluate('s.scene(0)')
        page.wait_for_timeout(350)
        assert page.evaluate('played.length') == 2, 'resume skipped the current cue'
        page.evaluate('played.splice(0,1)')
    page.evaluate('s.mix(.75, 1, true)')
    page.wait_for_function('peak() < .00001')
    page.evaluate('s.mix(0, .85, false)')
    page.wait_for_function('peak() > .01')
    page.evaluate('s.pause(true)')
    page.wait_for_function('context.state === "suspended"')
    t = page.evaluate('context.currentTime')
    page.wait_for_timeout(300)
    assert t == page.evaluate('context.currentTime')
    page.tap('button')
    page.wait_for_function('context.state === "running"')
    page.evaluate("""() => {
        s.mix(.75,.85,false)
        let i=0
        for (const key of ['cue','hit','perfect','miss','choice','clue','door',
          'save','near','finish','select','shot','linked','run','shutter','strap']) setTimeout(() => s.event(key, Math.sin(i)), i++ * 264)
    }""")
    # Order forces a new first cue on each transition, covering all 6 tracks.
    for i, mission in enumerate([1, 3, 5, 8, 11, 2, 4, 6, 7, 9, 10]):
        page.evaluate('(n) => {s.scene(n); s.tension(n/11)}', mission)
        page.wait_for_function(f'played.length >= {i+2}')
        page.evaluate('''m=>{
          for(const t of ({1:[12.91],2:[3.25,15.9],6:[7.9,21.8],9:[.63,11,12.49,14.8,22,23.7]}[m]||[]))
            s.motion({t,m,at:{},routes:[1]},t-.4)
        }''',mission)
        page.wait_for_timeout(450)
    lengths = [round(d, 2) for d in page.evaluate('played')]
    print('Decoded cue durations in seconds', lengths)
    assert len(set(lengths)) == 6 and min(lengths) >= 40
    for i in range(6):
        page.evaluate('(i) => s.ending(i)', i)
        page.wait_for_timeout(300)
    page.wait_for_function('peak() > .005')
    page.evaluate("s.mix(.8,0,false);s.prepareVerdict();s.verdict()")
    page.wait_for_function('films.length===1 && peak()>.005')
    page.wait_for_timeout(1100)
    assert page.evaluate('peak()')>.0001
    page.evaluate('s.verdict(30)')
    page.wait_for_function('films.length===2')
    # Browser decoding takes a few milliseconds. Start the second region
    # just beyond the recorded silence, adjusted for any decode delay.
    hearing, film = page.evaluate('films')
    assert 0 <= hearing < 1 and 30.98 <= film < 31.98, (hearing, film)
    print('Hearing score and replay offset OK')
    browser.close()
    assert not errors, errors
    print('Passed touch unlock, nonzero music and foley, mute, suspend/resume, events, scene changes and endings.')
