"""Mobile regression for the hearing. Run python hearing43.py with Playwright and CHROMIUM.

Only the in-memory main module gets a manual frame clock. Use the public
finale preview, real touch input, the game's own timeouts and both documents and all four epilogue cards.
"""
from functools import partial
from http.server import ThreadingHTTPServer
import os
import re
from threading import Thread

from playwright.sync_api import sync_playwright

from outcomes import Quiet, root


DRIVER = """
let frame, now=1000
const requestAnimationFrame=fn=>{frame=fn}
window.step=ms=>frame(now+=ms)
window.status43=()=>({
  at:s.at[20]??null, mark:s.mark43??null, done:!!s.done[20], phase:s.phase,
  hit:s.hit, miss:s.miss, copies:s.proof.filter(i=>i===5).length,
  time:s.extra, line:lastLine, mode
})
window.arrive=()=>{
  world.r.render=()=>{}
  step(0)
  for(let i=0;i<200&&s.phase==='route';i++)step(200)
  step(0)
  if(s.phase!=='tail'||s.extra!==0)throw Error('hearing did not start')
  step(5900)
}
window.checkLayout=()=>{
  const items=[...document.querySelectorAll(mode==='play'?
    '#stats b,#pause,#cue>span,#sub>div,.proof39 section,.chip39':
    '.epilogue39,.screening,.verdict')]
  for(const [i,n] of items.entries()){
    const b=n.getBoundingClientRect()
    if(b.left<-.5||b.right>innerWidth+.5||b.top<-.5||b.bottom>innerHeight+.5||n.scrollWidth>n.clientWidth+3)
      throw Error('clipped '+n.innerText)
    for(const m of items.slice(i+1)){
      const a=m.getBoundingClientRect()
      if(a.top<b.bottom-2&&b.top<a.bottom-2&&a.left<b.right&&b.left<a.right)
        throw Error('overlap '+n.innerText+' / '+m.innerText)
    }
  }
  if(document.querySelector('.turn40'))throw Error('hearing offered a skip')
}
window.holdTime=()=>{
  let ms=0
  while(s.extra<19.8&&ms<10000){step(50);ms+=50}
  return ms
}
"""


def instrument(route):
    response = route.fetch()
    route.fulfill(response=response, body=response.text() + "\n" + DRIVER)


def run(browser, url, locale, size, method):
    width, height = size
    page = browser.new_page(is_mobile=True, has_touch=True, locale=locale,
                            viewport=dict(width=width, height=height))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route(re.compile(r"/main\.js(?:\?.*)?$"), instrument)
    page.goto(url + '?finale=1')
    page.locator('[data-action=go]').tap()
    page.evaluate('arrive()')
    cards = page.locator('.proof39 section')

    def state():
        return page.evaluate('status43()')

    def touch(target):
        # The paper is drawn over the HUD with pointer-events:none.
        box = target.bounding_box()
        page.touchscreen.tap(box['x'] + box['width']/2, box['y'] + box['height']/2)

    assert cards.count() == 0
    page.evaluate('step(100)')
    before = state()
    assert before['time'] == 6 and before['line'] == 15 and cards.count() == 2, before
    page.evaluate('checkLayout()')
    receipt, caption = {'en-US': ('Bus fare', 'yellow copy'),
                        'zh-CN': ('大巴车费', '黄色存根'),
                        'zh-HK': ('旅巴車費', '黃底單')}[locale]
    assert receipt in cards.first.inner_text()
    assert caption in page.locator('#sub').inner_text()
    for i, expected in [(1, 1), (1, None), (0, 0)]:
        touch(cards.nth(i))
        page.evaluate('step(250)')
        outcome = state()
        assert not outcome['done'] and outcome['mark'] == expected and outcome['line'] == 15, outcome
        assert page.locator('.marked43').count() == int(expected is not None)
        page.evaluate('checkLayout()')
    touch(page.locator('#sub>div'))
    assert state() == outcome
    if method in ('late', 'timeout'):
        touch(cards.first)
    if method == 'wrong':
        touch(cards.last)
    if method == 'early':
        page.locator('#pause').tap()
        page.locator('[data-action=resume]').tap()
        page.evaluate('step(0)')
        assert state() == outcome and page.locator('.marked43').count() == 1
    page.evaluate('step(5100)')
    assert not state()['done'] and cards.count() == 2
    page.evaluate('step(6500)' if method == 'stall' else 'step(150)')
    if method in ('late', 'timeout'):
        assert not state()['done'] and cards.count() == 2 and page.locator('.chip39').count() == 0
        page.evaluate('checkLayout()')
        if method == 'late':
            touch(cards.first)
            page.evaluate('step(0)')
        else:
            page.evaluate('step(6000)')
    result = state()
    success = method not in ('wrong', 'timeout')
    assert result['done'] and result['copies'] == int(success), result
    assert result['hit'] - before['hit'] == int(success), result
    assert result['miss'] - before['miss'] == int(not success), result
    assert cards.count() == 0 and page.locator('.chip39').count() == 0
    assert page.locator('#sub').inner_text().strip()
    page.evaluate('checkLayout()')
    ms = page.evaluate('holdTime()')
    if method in ('early', 'wrong', 'late'):
        assert 4100 <= ms <= 4700, ms
    assert state()['line'] == 16
    page.evaluate('step(5500)')
    assert state()['line'] == 17
    page.evaluate('step(5000)')
    page.wait_for_timeout(400)  # The game ignores accidental taps just after a cut.
    for part in range(4):
        assert page.locator('main.final p').inner_text().strip()
        assert str(part+1)+' / 4' in page.locator('.verdict .eyebrow').inner_text()
        page.evaluate('checkLayout()')
        page.locator('[data-action=turn]').tap()
    assert page.locator('main.summary .track').count() == 12
    assert not errors, errors
    print(locale, size, method, ms, 'ms of feedback, four cards and summary OK', flush=True)
    page.close()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                                         args=['--disable-webgl'])
            for case in [('en-US', (390, 844), 'early'), ('zh-CN', (320, 568), 'wrong'),
                         ('zh-HK', (844, 390), 'late'), ('en-US', (568, 320), 'timeout'),
                         ('en-US', (320, 480), 'stall')]:
                run(browser, f'http://127.0.0.1:{server.server_port}/', *case)
            browser.close()
        server.shutdown()
