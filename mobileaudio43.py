"""Touch audio recovery in Playwright Chromium and WebKit.

Run python3 -m playwright install chromium webkit beforehand. Set CHROMIUM
for a custom binary and AUDIO_BROWSERS=webkit to run one engine. The tests
measure Web Audio samples and native media progress. An iPhone viewport and
an AudioSession stub cannot test physical speaker routing or a silent switch.
"""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import TimeoutError as PlaywrightTimeout, sync_playwright

from sound42 import MONITOR


# Desktop builds may have no AudioSession at all. Exercise both a successful
# request and an environment that throws. No audio decoding or play() is faked.
PROBE = MONITOR + """
;(() => {
  let mode = 'auto'
  window.sessionWrites = []
  Object.defineProperty(navigator, 'audioSession', {configurable:true, value:{
    get type(){return mode},
    set type(value){
      sessionWrites.push(value)
      if(location.search.includes('deny')) throw new DOMException('Denied','NotAllowedError')
      mode = value
    }
  }})
  const play = HTMLMediaElement.prototype.play
  const seen = new Set()
  window.mediaStarts = []
  HTMLMediaElement.prototype.play = function(...args){
    if(window.disallowMedia) return Promise.reject(new DOMException('Denied','NotAllowedError'))
    if(!seen.has(this)){
      seen.add(this)
      this.addEventListener('playing', () => {
        if(!this.muted && this.volume > 0)
          mediaStarts.push({src:this.currentSrc.slice(-75),duration:this.duration})
      })
    }
    return play.apply(this,args)
  }
  window.mediaNow = () => [...seen].filter(a => !a.paused && !a.muted && a.volume > 0 &&
    a.readyState >= 2 && !a.ended).map(a => ({at:a.currentTime,duration:a.duration,src:a.currentSrc.slice(-75)}))
})()
"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def saved(page):
    return page.evaluate("JSON.parse(localStorage['da.1'])")


def tap(page, action):
    page.locator(f'button[data-action="{action}"]').tap()


def signal(page, name):
    page.wait_for_function("""name => {
      const a = musicSample()
      return a.state === 'running' && a.tracks.join() === name && a.out > .004 && a.raw > .005
    }""", arg=name+'.mp3')


def direct(page, name):
    # A successful play() call alone doesn't mean the playhead advances.
    src = name + '.mp3'
    try:
        first = page.wait_for_function(
            '''([src,seconds]) => mediaNow().find(m => m.src.includes(src) ||
             (m.src.startsWith("blob:") && Math.abs(m.duration-seconds)<.15))''',
            arg=[src,{'glass':56,'paper':61.33}[name]], polling=50).json_value()
        page.wait_for_function(
            'm => mediaNow().some(a => a.src===m.src && a.at>m.at+.35)', arg=first, polling=50)
    except PlaywrightTimeout:
        state = page.evaluate('[document.querySelector("main").className, mediaNow(), mediaStarts]')
        raise AssertionError((src, state)) from None


def exercise(browser, device, origin):
    errors = []
    page = browser.new_page(**device, locale='en-US')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(PROBE)
    page.set_default_timeout(9000)
    page.goto(origin)
    tap(page, 'titleaudio')
    signal(page, 'glass')
    assert page.evaluate("navigator.audioSession.type") == 'playback'
    assert not errors, errors
    print('  Title signal and playback request passed', flush=True)

    # Preserve the chapter save and simulate an earlier save without sliders.
    page.add_init_script("""(() => {
      const d=JSON.parse(localStorage['da.1'])
      delete d.opt.music
      delete d.opt.effects
      localStorage['da.1']=JSON.stringify(d)
    })()""")
    page.goto(origin+'?legacy=1')
    tap(page, 'start')
    signal(page, 'paper')
    assert 'playback' in page.evaluate('sessionWrites')
    opts = saved(page)['opt']
    assert (opts['music'], opts['effects']) == (.72, .85), opts
    assert not errors, errors
    print('  Direct start and missing sliders passed', flush=True)

    tap(page, 'go')
    page.locator('#pause').tap()
    before = saved(page)['current']
    tap(page, 'settings')
    for field in ['music', 'effects', 'voice']:
        page.locator('#'+field).fill('0')
    tap(page, 'setnarration')
    tap(page, 'setmute')
    starts = page.evaluate('mediaStarts.length')
    silent = saved(page)['opt']
    assert silent['mute'] and not silent['narration']
    assert (silent['music'], silent['effects'], silent['voice']) == (0, 0, 0), silent
    tap(page, 'restoreaudio')
    page.wait_for_function('n => mediaStarts.slice(n).some(a => a.duration>0 && a.duration<12)', arg=starts)
    stored = saved(page)
    opts = stored['opt']
    assert opts['narration'] and not opts['mute'], opts
    assert (opts['music'], opts['effects'], opts['voice']) == (.72, .85, .9), opts
    assert before == stored['current']
    tap(page, 'pause')
    tap(page, 'resume')
    signal(page, 'paper')
    assert not errors, errors
    print('  Paused recovery, native test sound and resume passed', flush=True)

    page.locator('#pause').tap()
    tap(page, 'home')
    tap(page, 'settings')
    tap(page, 'setmedia')
    tap(page, 'home')
    direct(page, 'glass')
    assert saved(page)['opt']['media']
    tap(page, 'titleaudio')
    page.wait_for_function('mediaNow().length===0')
    tap(page, 'titleaudio')
    direct(page, 'glass')
    tap(page, 'start')
    direct(page, 'paper')
    page.locator('#pause').tap()
    page.wait_for_function('mediaNow().length===0')
    tap(page, 'resume')
    direct(page, 'paper')
    assert not errors, errors
    print('  Native score through cover, play, pause and resume passed', flush=True)
    page.close()

    for mode in ['deny','noaudio']:
        alt = browser.new_page(**device, locale='en-US')
        alt.set_default_timeout(9000)
        alt.on('pageerror', lambda e: errors.append(str(e)))
        alt.add_init_script(PROBE)
        if mode == 'noaudio':
            alt.add_init_script('window.AudioContext=window.webkitAudioContext=undefined')
            alt.route('**/glass.mp3', lambda route: route.fulfill(status=503))
        alt.goto(origin+'?'+mode+'=1')
        if mode == 'deny':
            alt.evaluate('window.disallowMedia=true')
        tap(alt, 'titleaudio')
        alt.locator('[data-action=titleaudio]').get_by_text('Retry', exact=True).wait_for()
        if mode == 'deny':
            alt.evaluate('window.disallowMedia=false')
        else:
            alt.unroute('**/glass.mp3')
        tap(alt, 'titleaudio')
        direct(alt, 'glass')
        tap(alt, 'start')
        direct(alt, 'paper')
        assert 'playback' in alt.evaluate('sessionWrites')
        assert not errors, errors
        print(f'  Automatic native fallback ({mode}) passed', flush=True)
        alt.close()


def run(root):
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root)) as server, \
            sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            for name in os.getenv('AUDIO_BROWSERS','chromium webkit').split():
                if name == 'chromium':
                    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
                        args=['--disable-webgl', '--autoplay-policy=user-gesture-required'])
                elif name == 'webkit':
                    browser = pw.webkit.launch()
                else:
                    raise ValueError(name)
                try:
                    print(name, browser.version, flush=True)
                    exercise(browser, pw.devices['iPhone 13'], f'http://127.0.0.1:{server.server_port}/')
                finally:
                    browser.close()
        finally:
            server.shutdown()


if __name__ == '__main__':
    run(Path(__file__).resolve().parent)
