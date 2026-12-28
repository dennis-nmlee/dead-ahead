"""Render isolated Foley through the shipping effects bus and master.
Run python3 foley48.py from the game directory. CHROMIUM selects the browser.
The clock probes include missed choices, reloads and silent controls.
"""
from functools import partial
from http.server import ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
from cues45 import TestHandler


RENDER = """
async () => {
  let id = 0
  window.setInterval = () => 0
  const results = []
  async function probe(label, m, t, opts = {}) {
    const rate = opts.rate || 44100
    const ctx = new OfflineAudioContext(2, rate * (opts.film ? 5 : 1), rate)
    window.AudioContext = function () {return ctx}
    ctx.resume = ctx.suspend = async () => {}
    let seed = 193
    Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647
    const {sound} = await import('./audio.js?probe=' + (++id))
    sound.mix(0, opts.level ?? .85, !!opts.mute)
    sound.unlock()
    if (opts.pause) sound.pause(true)
    if (opts.film) {
      sound.verdict(30, 1, true)
      sound.event('sail', .25)
    } else {
      const answer = m===11 ? 12 : 8
      const at = opts.miss ? {} : {20:answer}
      const done = opts.live ? {} : {20:true}
      sound.insert({m, extra:t, at, done, answer40:opts.timeout ? undefined : answer},
        opts.prev ?? t-.05)
    }
    const buf = await ctx.startRendering()
    const left = buf.getChannelData(0), right = buf.getChannelData(1)
    let peak = 0, sum = 0, onset = -1
    for (let i=0;i<buf.length;i++) {
      const sample = Math.max(Math.abs(left[i]), Math.abs(right[i]))
      if (onset<0 && sample>.001) onset = i/rate
      if (!opts.film || i/rate>2.35) {
        peak = Math.max(peak, sample)
        sum += sample*sample
      }
    }
    const rms = Math.sqrt(sum/buf.length)
    const ok = opts.quiet ? peak < .00001 : peak > .005 && peak < .95 && rms > .0004
    if (!ok || opts.stamp && !(onset>.42 && onset<.46))
      throw Error(JSON.stringify({label, peak, rms, onset}))
    results.push({label, peak, rms, onset})
    return rms
  }
  await probe('badge', 0, 8.24)
  await probe('brakes', 1, 4.81)
  await probe('hotel slip', 3, 8.38)
  await probe('wet paper', 4, 8.32)
  await probe('handset', 5, 8.29)
  await probe('depot stamp', 7, 8.69)
  await probe('clerk stamps instead', 7, 20.69, {miss:true})
  await probe('redaction', 8, 8.22)
  await probe('withdrawn page', 8, 8.4, {miss:true})
  await probe('first stroke', 10, 8.25)
  await probe('last stroke', 10, 11.63)
  await probe('signature on fallback', 10, 20.85, {miss:true})
  await probe('filing', 11, 12.01, {stamp:true, rate:48000})
  await probe('corrected on expiry', 11, 18.03, {stamp:true, miss:true, timeout:true})
  await probe('docket', 11, 19.82)
  await probe('propeller wash after horn', 11, 0, {film:true})
  const high = await probe('full effects', 5, 8.29, {level:1})
  const low = await probe('low effects', 5, 8.29, {level:.1})
  if (high < 4*low) throw Error('Effects gain ineffective')
  for (const [label, opts] of Object.entries({
    mute:{mute:true}, disabled:{level:0}, paused:{pause:true},
    restored:{prev:12.01}, unanswered:{live:true}
  })) await probe(label, 11, 12.01, {...opts,quiet:true})
  await probe('stalled past stamp', 11, 14, {prev:7,quiet:true})
  await probe('missed redaction', 8, 8.22, {miss:true,quiet:true})
  return results
}
"""

if __name__ == '__main__':
    handler = partial(TestHandler, directory=Path(__file__).resolve().parent)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        try:
            page = browser.new_page()
            page.goto(f'http://127.0.0.1:{server.server_port}/AUDIO.md')
            rows = page.evaluate(RENDER)
            for row in rows:
                print(f"{row['label']:<30} peak {row['peak']:.4f} RMS {row['rms']:.5f}")
            print('PASSED', len(rows), 'Foley checks')
        finally:
            browser.close()
            server.shutdown()
