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
function step(ms) {
  const frame = pendingFrame
  pendingFrame = null
  frame(nowMs += ms)
}
window.checkSlowClock = () => {
  step(0)
  for(const ms of [1000,1000,7000,5000,11000,4900])step(ms)
  if(Object.keys(s.done).length!==3||s.record[0]!==2)throw Error('late frame timeout')
  step(200)
  if(mode!=='debrief')throw Error('no debrief')
}
window.playChapter=([chapter,choice,collect,draw])=>{
 const renderer=world.r,original=renderer.render
 const check=(ok,msg)=>{if(!ok)throw Error([chapter,s.t,msg].join(' '))}
 let taps=0
 step(0)
 renderer.render=()=>{}
 try{
  for(let i=0;i<160&&mode==='play';i++){
   step(200)
   const e=displayed
   if(mode!=='play'||!e||e.type==='hold'||(e.id===5&&!collect)||s.t<(e.a+e.b)*.5)continue
   const p=pts.find(o=>e.id===7?o.side===choice:e.id===5?o.side===1:o.safe!==false)
   check(p,'missing '+e.id+' '+JSON.stringify(pts.map(o=>[o.side,o.x,o.y])))
   if(e.type==='mesh')check(p.object?.isObject3D,'mesh')
   check(!document.getElementById('sub').textContent,'competing line')
   const {x,y}=p
   document.elementFromPoint(x,y).dispatchEvent(new PointerEvent('pointerdown',{
     clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch',isPrimary:true
   }))
   check(s.at[e.id]!=null,'tap '+e.id+' '+x+' '+y+' '+(world.cut||world).c.position.toArray())
   taps++
  }
 }finally{renderer.render=original}
 check(mode==='debrief'&&page.matches('.debrief'),'debrief')
 check(s.record[chapter]===choice&&s.proof.includes(chapter)===collect,'decision')
 check(s.routes.length===1&&(data.preview||s.logs.length===chapter),'history')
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
        print(f"{i+1}/6  {title}  |  38 opportunities, {taps} taps, summary and credits OK", flush=True)

    click('list')
    click('pick0')
    click('go')
    page.evaluate('checkSlowClock()')
    print('30 seconds with stalled frames, no taps and all 3 timeouts OK', flush=True)
    previous = page.evaluate("localStorage['da.1']")
    for slug, chapter in [('varda',9),('mill',6),('ostra',2)]:
        page.goto(url+'?v=37&flight='+slug)
        page.locator('[data-action=go]').wait_for()
        click('go')
        page.evaluate('playChapter',[chapter,0,True,True])
        assert page.locator('[data-action=restart]').count()==1
        assert page.evaluate("localStorage['da.1']") == previous
        print(slug, 'standalone flight and unchanged campaign save OK',flush=True)
    assert not errors,errors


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
