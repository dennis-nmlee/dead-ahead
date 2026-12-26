"""Measure full-length Web Audio output with Chromium, Playwright and FFmpeg.

Run python3 levels42.py. CHROMIUM selects an executable. REF selects an older
Git revision for a baseline. RATE selects 44100 or 48000 Hz (default 48000).
FULL_LEVELS=1 includes every cue at maximum volume and in both mixed profiles.
No sound card, audio capture device, external service or saved PCM files.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import re
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
CUES = {'paper': 0, 'glass': 3, 'drive': 1, 'salt': 2, 'witness': 8,
        'storm': 11, 'verdict39': 12}

# Import the shipping modules into a fresh page for each render. Substitute
# only the hardware context. The real mix, fades, buses, speech ducking and
# master output are rendered. Disable the wall-clock timer so the playlist
# won't advance while measuring one full file. Schedule events on audio time.
RENDER = """
async ([name, chapter, profile, rate]) => {
  let seed = 42
  Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const ctx = new OfflineAudioContext(2, 64 * rate, rate)
  window.AudioContext = function () { return ctx }
  window.setInterval = () => 0
  // OfflineAudioContext starts with startRendering(), never resume().
  const resume = ctx.resume.bind(ctx)
  ctx.resume = async () => {}
  let cue, voices = 0
  const files = new WeakMap(), raw = Response.prototype.arrayBuffer
  Response.prototype.arrayBuffer = async function() {
    const data = await raw.call(this)
    files.set(data, new URL(this.url).pathname.split('/').pop())
    return data
  }
  const slice = ArrayBuffer.prototype.slice
  ArrayBuffer.prototype.slice = function(...args) {
    const copy = slice.apply(this, args)
    if (files.has(this)) files.set(copy, files.get(this))
    return copy
  }
  const decode = ctx.decodeAudioData.bind(ctx)
  ctx.decodeAudioData = async (data, ...args) => {
    const audio = await decode(data, ...args)
    files.set(audio, files.get(data))
    return audio
  }
  const start = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function(...args) {
    const file = files.get(this.buffer)
    if (file === name + '.mp3') {
      // Audit the entire recording, including bars outside the in-game
      // pickups and loop endpoints. sound42.py checks the live edits.
      cue = this.buffer
      this.loop = false
      args[1] = 0
    }
    if (file && /^(voice38|chapter39)/.test(file)) voices++
    return start.apply(this,args)
  }
  const {sound} = await import('./audio.js')
  const {createNarration} = await import('./narration38.js')
  const {newSave} = await import('./state.js')
  const opt = {...newSave().opt, lang:0, narration:true, voice:.9}
  const mixed = profile.endsWith('mix')
  if (profile.startsWith('max')) opt.music = opt.voice = opt.effects = 1
  if (!mixed) opt.effects = 0
  sound.mix(opt.music, opt.effects, false)
  sound.unlock()
  if (chapter === 12) sound.verdict()
  else sound.scene(chapter)
  for (let i=0; !cue && i<500; i++) await new Promise(r => setTimeout(r, 20))
  if (!cue || cue.duration < 40 || cue.duration > 64) throw Error('Bad cue: ' + name)

  const jobs = []
  if (mixed) {
    const narrator = createNarration(sound, opt)
    const lines = chapter === 12 ? [[14,5],[14,7],[12,0]] :
                                  [[chapter,0],[chapter,1],[chapter,2]]
    for (const m of new Set(lines.map(([m]) => m))) await narrator.warm(m)
    const at = (time, fn) => jobs.push(ctx.suspend(time).then(() => {
      try { fn() } finally { resume() }
    }))
    lines.forEach(([m,i], j) => at([1,16,32][j], () => narrator.say(m,i)))
    const fx = ['cue','shutter','door','miss','save','choice','clue','gate',
                'near','strap','stamp','sail','finish']
    fx.forEach((event, i) => at(2.5 + i*3.5, () => {
      sound.tension(i % 3 ? .7 : .12)
      sound.event(event, Math.sin(i))
      if (i === 5) sound.event('perfect', -.35)
    }))
  }
  ctx.resume = resume
  const [out] = await Promise.all([ctx.startRendering(), ...jobs])
  if (mixed && voices !== 3) throw Error('Expected three spoken clips, got ' + voices)
  const left = out.getChannelData(0), right = out.getChannelData(1)
  const pcm = new Float32Array(cue.length * 2)
  let peak = 0
  for (let i=0; i<cue.length; i++) {
    pcm[2*i] = left[i]
    pcm[2*i+1] = right[i]
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]))
  }
  if (!Number.isFinite(peak) || peak < .01) throw Error('Invalid audio: ' + name)
  const response = await fetch('/meter', {method:'POST', body:pcm})
  if (!response.ok) throw Error('FFmpeg measurement failed')
  return {...await response.json(), peak:20 * Math.log10(peak)}
}
"""


class Meter(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == '/levels':
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.end_headers()
            self.wfile.write(b'<!doctype html><title>Level check</title>')
            return
        super().do_GET()

    def do_POST(self):
        size = int(self.headers.get('Content-Length', 0))
        rate = self.server.rate
        if self.path != '/meter' or not 0 < size <= 64 * rate * 8:
            self.send_error(400)
            return
        # Float input preserves samples outside [-1, 1]. R128's oversampled
        # true peak also detects inter-sample overs that a sample meter misses.
        result = subprocess.run(
            ['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ac', '2',
             '-ar', str(rate), '-i', 'pipe:0', '-af', 'ebur128=peak=true:framelog=verbose',
             '-f', 'null', '-'], input=self.rfile.read(size), capture_output=True, check=True)
        summary = result.stderr.decode().split('Summary:')[-1]
        levels = {k: float(re.search(label + r'\s*([-0-9.]+)', summary).group(1))
                  for k, label in [('lufs', 'I:'), ('true', 'Peak:')]}
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(levels).encode())


def run(root):
    rate = int(os.getenv('RATE', '48000'))
    if rate not in (44100, 48000):
        raise ValueError('Use RATE=44100 or RATE=48000')
    full = os.getenv('FULL_LEVELS') == '1'
    failures = []
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Meter, directory=root)) as server, \
            sync_playwright() as pw:
        server.rate = rate
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        try:
            page = browser.new_page()
            print(f'Chromium {browser.version}, stereo {rate} Hz, {os.getenv("REF", "working tree")}')
            print('Profile        Cue          LUFS    dBFS    dBTP')
            for profile in ['score', 'max-score', 'mix', 'max-mix']:
                for name, scene in CUES.items():
                    if not full and profile != 'score' and name not in ('drive', 'verdict39'):
                        continue
                    page.goto(f'http://127.0.0.1:{server.server_port}/levels')
                    values = page.evaluate(RENDER, [name, scene, profile, rate])
                    print(f'{profile:14} {name:10} {values["lufs"]:6.1f}'
                          f' {values["peak"]:7.2f} {values["true"]:7.1f}', flush=True)
                    if values['peak'] >= 0 or values['true'] >= 0:
                        failures.append((name, profile))
        finally:
            browser.close()
            server.shutdown()
    if failures:
        raise AssertionError(f'Peaks reached full scale: {failures}')


if __name__ == '__main__':
    ref = os.getenv('REF')
    if ref:
        # Export a trusted local revision without altering the active checkout.
        from tempfile import TemporaryDirectory
        with TemporaryDirectory() as folder:
            revision = subprocess.check_output(
                ['git', 'rev-parse', '--verify', '--end-of-options', ref + '^{commit}'],
                cwd=ROOT, text=True).strip()
            archive = subprocess.check_output(
                ['git', 'archive', revision, '*.js', '*.mp3'], cwd=ROOT)
            subprocess.run(['tar', '-xf', '-', '-C', folder], input=archive, check=True)
            run(folder)
    else:
        run(ROOT)
