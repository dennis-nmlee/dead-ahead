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
    # Miss the carbon on the boat, then recover it with the annex at the hearing.
    ("The second signature", "011001000000", "111110111111"),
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
  const misses=s.miss
  step(200)
  if(mode!=='play'||s.phase!=='tail')throw Error('skipped the second shot')
  // The shot has its own first-frame baseline.
  step(0)
  for(const ms of [9000,10000,10600])step(ms)
  if(mode!=='play'||!s.done[20]||s.at[20]!=null||s.miss!==misses+1)throw Error('late detail timeout')
  step(500)
  if(mode!=='debrief'||s.t+s.extra!==60)throw Error('no debrief')
}
window.playChapter=([chapter,choice,collect,detail=true])=>{
 const renderer=world.r,original=renderer.render
 const check=(ok,msg)=>{if(!ok)throw Error([chapter,s.phase,s.t,s.extra,msg].join(' '))}
 const airborne=[2,6,9].includes(chapter)
 const order=airborne?['lead','route']:['route','tail']
 const phases=new Set(),seen=new Set()
 let taps=0
 step(0)
 renderer.render=()=>{}
 try{
  for(let i=0;i<320&&mode==='play';i++){
   phases.add(s.phase)
   step(200)
   const e=displayed
   if(mode!=='play'||!e)continue
   seen.add(e.id)
   const extra=e.id===20
   if(extra){
    if(e.options)check(pts.length===e.options.length,"all options have targets")
    check(e.type===(airborne?'mesh':'detail'),'extra cue type')
    check(s.phase===(airborne?'lead':'tail'),'extra cue phase')
   }
   if(e.type==='hold'||(e.id===5&&!collect)||(extra&&!detail))continue
   if((extra?s.extra:s.t)<(e.a+e.b)*.5)continue
   const p=pts.find(o=>extra?o.safe===true:e.id===7?o.side===choice:e.id===5?o.side===1:o.safe!==false)
   check(p,'missing '+e.id+' '+JSON.stringify(pts.map(o=>[o.side,o.x,o.y])))
   if(e.type==='mesh')check(p.object?.isObject3D,'mesh')
   check(!document.getElementById('sub').textContent,'competing line')
   const {x,y}=p
   const target=document.elementFromPoint(x,y)
   check(target,'offscreen '+e.id+' '+x+' '+y)
   target.dispatchEvent(new PointerEvent('pointerdown',{
     clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch',isPrimary:true
   }))
   if(extra&&chapter===10&&!s.done[20]){check(s.first47===p.side,'first linked slip');taps++;continue}
   check(s.at[e.id]!=null,'tap '+e.id+' '+x+' '+y+' '+(world.cut||world).c.position.toArray())
   taps++
  }
 }finally{renderer.render=original}
 check([...phases].join()===order.join(),'shot order '+[...phases])
 check(s.t===30&&s.extra===30,'incomplete chapter')
 check(seen.has(20)&&s.done[20]&&(s.at[20]!=null)===detail,'extension result')
 check(seen.size===Object.keys(s.done).length,'unseen or unresolved action')
 const screen=chapter===11?'final':'debrief'
 check(mode===screen&&page.matches('.'+screen),screen)
 check(s.record[chapter]===choice&&s.proof.includes(chapter)===collect,'decision')
 check(s.routes.length===1&&(data.preview||s.logs.length===chapter),'history')
 return {taps,opportunities:seen.size}
}
// Exercise the real ending scheduler and renderer, including the branch where
// the ferry stays at the quay. Its harbour tug should still be under way.
window.checkFrozen=()=>{
 const x=world.harbour39.tug.position.x
 step(1500)
 if(world.harbour39.tug.position.x!==x)throw Error('film advanced during pause')
}
window.checkCoda=id=>{
 const renderer=world.r,original=renderer.render
 const positions=[]
 renderer.render=function(scene,camera){
  const h=world.harbour39
  if(h?.id===id&&h.scene===scene&&h.c===camera&&scene.isScene&&camera.isPerspectiveCamera){
   positions.push(h.tug.position.x)
  }
  return original.call(this,scene,camera)
 }
 try{
  for(const dt of [16,250,250,250]){
   if(typeof pendingFrame!=='function')throw Error('ending '+id+' has no next frame')
   step(dt)
  }
 }finally{renderer.render=original}
 if(mode!=='final'||world.harbour39?.id!==id||new Set(positions).size<2){
  throw Error('ending '+id+' failed to animate '+JSON.stringify(positions))
 }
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
        taps = opportunities = 0
        for m in range(12):
            click("go")
            # Leave the annex unanswered on both low-evidence routes.
            detail = not (m == 5 and i in (1, 3))
            result = page.evaluate("playChapter", [m, int(choices[m]), evidence[m] == "1", detail])
            taps += result["taps"]
            opportunities += result["opportunities"]
            if m != 11:
                click("next")
        assert opportunities == 50, (i, opportunities)
        final = page.evaluate("JSON.parse(localStorage['da.1'])")
        assert final["screen"] == "final"
        assert bool(final["current"].get("restored")) == (i == 5)
        expected = {m for m, taken in enumerate(evidence) if taken == "1"}
        if i == 5:
            expected.add(5)
        assert sorted(final["current"]["proof"]) == sorted(expected), (i, final["current"]["proof"])
        page.evaluate("checkCoda", i)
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
        print(f"{i+1}/6  {title}  |  {opportunities} opportunities, {taps} taps, 3D ending, summary and credits OK", flush=True)

    click('list')
    click('pick0')
    click('go')
    page.evaluate('checkSlowClock()')
    print('60 seconds with stalled frames, no taps and all 4 timeouts OK', flush=True)
    previous = page.evaluate("localStorage['da.1']")
    for slug, chapter in [('rain',0),('luma',1),('miren',7),('varda',9),('mill',6),('ostra',2)]:
        page.goto(url+'?v=41&flight='+slug)
        page.locator('[data-action=go]').wait_for()
        click('go')
        page.evaluate('playChapter',[chapter,0,True,True])
        assert page.locator('[data-action=restart]').count()==1
        assert page.evaluate("localStorage['da.1']") == previous
        print(slug, 'standalone chapter and unchanged campaign save OK',flush=True)
    page.goto(url+'?v=41&finale=1')
    page.locator('[data-action=go]').wait_for()
    click('go')
    page.evaluate('playChapter', [11, 0, True, True])
    page.evaluate('checkCoda', 2)
    click('freeze')
    page.evaluate('checkFrozen()')
    click('freeze')
    page.evaluate('checkCoda', 2)
    click('rewind')
    page.evaluate('checkCoda', 2)
    for _ in range(4):
        click('turn')
    assert page.locator('main.summary h2').text_content() == PLANS[2][0]
    click('replayfilm')
    page.evaluate('checkCoda', 2)
    assert page.evaluate("localStorage['da.1']") == previous
    print('Finale preview, freeze, resume, replay and unchanged campaign save OK', flush=True)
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
