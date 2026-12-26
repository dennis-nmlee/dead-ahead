"""Optional: python outcomes.py (Playwright + Chromium, or set CHROMIUM).

Play all six campaigns through the UI. The in-memory main module gets a manual
frame clock. The game still builds each scene, projects its targets, handles
pointer events, resolves timeouts and writes its own saves. Skip most raster
work and disable audio for this accelerated run. No production file changes.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import re
from threading import Thread

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent

# Title, choice per chapter (0 left, 1 right), chapters collecting evidence.
PLANS = [
    ("A licence for a receipt", "0" * 11 + "1", "1" * 12),
    ("A room for everyone", "0" * 12, "0" * 12),
    ("The other ledgers", "0" * 10 + "10", "0" + "1" * 11),
    ("Half today", "1" * 11 + "0", "0" * 12),
    ("The missing witness", "1" * 12, "1" * 12),
    ("The second signature", "011001000000", "1" * 12),
]

DRIVER = """
// Override the scheduler inside this module only. Step the actual frame loop.
let pendingFrame, nowMs = 1000
const requestAnimationFrame = fn => { pendingFrame = fn }
function advance(ms) {
  const frame = pendingFrame
  pendingFrame = null
  frame(nowMs += ms)
}
function tap(index) {
  const target = wave ? pts.filter(p=>!p.mail)[index] : pts[index]
  const {x,y}=target
  if (wave && (document.querySelector('.hostile')||!target.object?.isObject3D)) throw Error('nonphysical target')
  document.elementFromPoint(x, y).dispatchEvent(new PointerEvent('pointerdown', {
    clientX:x, clientY:y, bubbles:true, cancelable:true, pointerType:'touch', isPrimary:true
  }))
}
window.checkSlowClock = () => {
  world.r.render = () => {}
  advance(0)
  // 1 FPS, then frames spaced further apart than complete tap windows.
  for (const ms of [1000, 1000, 7000, 5000, 11000, 4900]) advance(ms)
  if (mode !== 'play' || Math.abs(s.t - 29.9) > .00001) throw Error('early finish')
  advance(101)
  if (s.t !== 30 || mode !== 'debrief' || Object.keys(s.done).length !== 9 || s.combat.lost !== 4 ||
      s.record[0] !== 2 || s.routes[0] !== 0) throw Error('slow clock, missed fork or skipped choice')
}
window.playChapter = ([chapter, choice, collect, render]) => {
  const check = (ok, cause) => {
    if (!ok) throw Error('Chapter ' + (chapter+1) + ' at ' + s.t + 's: ' + cause)
  }
  check(mode === 'play' && s.m === chapter && s.t === 0, 'start')
  const renderer = world.r, original = renderer.render
  const seen = new Set()
  let taps = 0, handovers = 0
  try {
    // Draw one frame per chapter on the first run.
    if (render) advance(0)
    renderer.render = () => {}
    for (let step = 0; step < 180 && mode === 'play'; step++) {
      advance(200)
      if (mode !== 'play') break
      while (wave && pts.some(p=>!p.mail)) {
        const n=pts.length
        tap(0)
        taps++
        check(pts.length===n-1, 'missed object ' + (pts[0]?.serial??'?')+' ')
      }
      const e = displayed
      if (!e || e.u < .55 || seen.has(e.id)) continue
      seen.add(e.id)
      if (e.type === 'hold' || (!collect && ['proof','match'].includes(e.type))) continue
      let index = 0
      if (e.type === 'fork') {
        const side = (chapter + e.j) % 2 ? 1 : -1
        index = pts.findIndex(p => p.side === side)
        if (index < 0) continue  // Closed lane. Wait to go straight.
      }
      if (e.type === 'choice') index = pts.findIndex(p => p.side === choice)
      if (['match','belt','endorse'].includes(e.type)) index = pts.findIndex(p => p.side === 1)
      if (e.type === 'bend') index = pts.findIndex(p => p.safe)
      for (const p of pts) check(p.x > 0 && p.x < innerWidth && p.y > 0 && p.y < innerHeight,'offscreen target '+e.id)
      check(index >= 0, 'missing target ' + e.id)
      tap(index)
      taps++
      if (e.type === 'board') {
        check(pts.length===2,'remaining passengers')
        tap(1)
        check(pts.length===1,'last passenger')
        tap(0)
        taps+=2
      }
      if (e.type === 'double') {
        check(s.partial === 1, 'first tap ' + e.id)
        advance(100)
        if (e.hand) {
          check(displayed.hand.name !== e.hand.name, 'handover object did not change')
          check(displayed.hand.label !== e.hand.label, 'handover prompt did not change')
          handovers++
        }
        tap(0)
        taps++
      }
      check(s.done[e.id], 'unresolved tap ' + e.id)
    }
  } finally {
    renderer.render = original
  }
  check(s.combat.hits === plan(chapter).length && s.combat.lost===0 && s.combat.shots===s.combat.hits,'all physical targets '+s.combat.hits+'/'+plan(chapter).length)
  check(handovers === [1,1,0,0,0,0,0,0,0,0,1,1][chapter], 'handover count')
  check(mode === 'debrief' && page.matches('.debrief'), 'debrief')
  check(seen.size === score[chapter].length && Object.keys(s.done).length === score[chapter].length, 'event count')
  check(s.record[chapter] === choice && s.proof.includes(chapter) === collect, 'decision')
  check(s.routes.length === 1 && s.logs.length === chapter, 'route history')
  return taps
}
"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def instrument(route):
    response = route.fetch()
    route.fulfill(response=response, body=response.text() + "\n" + DRIVER)


def run(browser, url):
    page = browser.new_page(viewport={"width": 390, "height": 844},
                            is_mobile=True, has_touch=True, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    # Date.now() truncated to 32 bits gives the same 4801 seed as core.test.js.
    page.add_init_script("""
        Date.now = () => 400 * 2**32 + 4801
        window.AudioContext = window.webkitAudioContext = undefined
    """)
    page.route(re.compile(r"/main\.js(?:\?.*)?$"), instrument)
    page.goto(url)
    page.locator("[data-action=start]").wait_for()

    def click(action):
        page.evaluate("a => document.querySelector('[data-action='+a+']').click()", action)

    click("lang0")
    for i, (title, choices, evidence) in enumerate(PLANS):
        if i:
            click("list")
            click("pick0")
        else:
            click("start")
        taps = 0
        for m in range(12):
            click("go")
            taps += page.evaluate("playChapter", [m, int(choices[m]), evidence[m] == "1", i == 0])
            click("next")
        for part in range(4):
            assert page.locator("main.final h2").text_content() == title, (title, part)
            assert page.locator("main.final p").inner_text().strip(), (title, part)
            click("turn")
        assert page.locator("main.summary h2").text_content() == title
        assert page.locator("main.summary .track").count() == 12
        saved = page.evaluate("JSON.parse(localStorage['da.1'])")
        assert saved["seen"] == list(range(i + 1)), saved["seen"]
        assert saved["screen"] == "summary"
        click("credits")
        assert page.locator("main.credits h2").inner_text() == "End of the line"
        assert not errors, errors
        print(f"{i+1}/6  {title}  |  74 encounters, 184 3D targets, 4 handovers, {taps} taps, summary and credits OK", flush=True)

    click('list')
    click('pick0')
    click('go')
    page.evaluate('checkSlowClock()')
    print('30 seconds with stalled frames, no taps and 9 decisions and 4 photos OK', flush=True)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=root)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=[
                    "--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
                run(browser, f"http://127.0.0.1:{server.server_port}/")
                browser.close()
        finally:
            server.shutdown()
