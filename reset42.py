"""Touch-test New game in Chromium. Set CHROMIUM for a custom path or CPU=1 for canvas."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

from outcomes import Quiet, root


def saved(page):
    return page.evaluate("JSON.parse(localStorage['da.1'])")


def button(page, action):
    return page.locator(f'button[data-action="{action}"]')


def fixture(browser, url):
    # Use a real first start as the reference for every per-journey field.
    page = browser.new_page(is_mobile=True, has_touch=True, reduced_motion='reduce')
    page.add_init_script("window.AudioContext=window.webkitAudioContext=undefined")
    page.goto(url)
    button(page, 'start').wait_for()
    assert not button(page, 'newgame').count()
    for action in ['settings', 'setmute', 'setnarration', 'setassist', 'setreading',
                   'q1', 'home', 'start']:
        button(page, action).tap()
    initial = saved(page)
    assert initial['screen'] == 'intro' and initial['current']['m'] == 0
    # Build populated chapter snapshots with the game's own checkpoint format.
    completed = page.evaluate("""async d => {
        const {begin,next} = await import('./take37.js')
        for(let m=0;m<12;m++){
            const s=d.current=begin(d.base[m])
            Object.assign(s,{t:30,extra:30,phase:'done',routes:[m%2?1:-1],hit:3,
                hp:84-m,done:{1:true,5:true,7:true},at:{1:5,5:14,7:23}})
            s.proof.push(m)
            s.record.push(m%2)
            s.trust[m%4]++
            if(m%2===0)s.support++
            if(m<11)d.base.push(next(s))
        }
        d.seen=[4,2,0]
        d.screen='summary'
        Object.assign(d.opt,{voice:.33,effects:.42,music:.27,useLocal:false})
        return d
    }""", initial)
    page.close()
    return initial, completed


def run(browser, url, initial, completed, lang, size):
    storage = {'origins': [{'origin': url.rstrip('/'), 'localStorage': [
        {'name': 'da.1', 'value': json.dumps(completed)}]}], 'cookies': []}
    page = browser.new_page(viewport=dict(zip(('width', 'height'), size)), is_mobile=True,
                            has_touch=True, reduced_motion='reduce', storage_state=storage)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.text.startswith('Preview wrote') else None)
    page.add_init_script("""
        window.AudioContext=window.webkitAudioContext=undefined
        if (/[?&](flight|finale)=/.test(location.search)) {
            for(const key of ['setItem','removeItem','clear']){
                const original=Storage.prototype[key]
                Storage.prototype[key]=function(...args){
                    if(this===localStorage&&(key==='clear'||args[0]==='da.1'))
                        console.error('Preview wrote '+key)
                    return original.apply(this,args)
                }
            }
        }
    """)

    def tap(action):
        button(page, action).tap()

    def check_layout():
        problems = page.evaluate(r"""() => {
            const p=document.querySelector('main'), errors=[]
            if(p.scrollWidth>innerWidth+1 || document.documentElement.scrollWidth>innerWidth+1)
                errors.push('horizontal scroll')
            if(/undefined|\|/.test(p.innerText))errors.push('untranslated text')
            for(const b of p.querySelectorAll('button')){
                const r=b.getBoundingClientRect()
                if(p.matches('.home,.newgame') && (r.top < -1 || r.bottom > innerHeight+1))
                    errors.push('off screen: '+b.dataset.action)
                if(r.left < -1 || r.right > innerWidth+1 || b.scrollWidth > b.clientWidth+1 ||
                   b.scrollHeight > b.clientHeight+1 || !b.innerText.trim())errors.push(b.dataset.action)
            }
            return errors
        }""")
        assert not problems, (size, page.locator('main').get_attribute('class'), problems)

    def prompt(source):
        page.locator('main.' + source).wait_for()
        check_layout()
        before = saved(page)
        tap('newgame')
        button(page, 'cancelnew').wait_for()
        assert button(page, 'confirmnew').is_visible()
        check_layout()
        assert saved(page) == before, ('prompt changed progress', source)
        return before

    def cancel(source):
        before = prompt(source)
        text = page.locator('main').inner_text()
        tap('cancelnew')
        page.locator('main.' + source).wait_for()
        assert saved(page) == before, ('cancel changed progress', source)
        return text

    def confirm(source):
        before = prompt(source)
        if source == 'summary':
            # Simulate two starts within one clock tick.
            page.evaluate('seed => Date.now=()=>seed', before['current']['seed'])
        tap('confirmnew')
        page.locator('main.intro').wait_for()
        new = saved(page)
        seed = new['base'][0]['seed']
        assert seed not in (before['base'][0]['seed'], before['current']['seed'])
        assert new['screen'] == 'intro'
        assert new['base'][0] == dict(initial['base'][0], seed=seed)
        assert new['current'] == dict(initial['current'], seed=seed), new['current']
        assert new['base'][1:] == completed['base'][1:]
        assert new['opt'] == before['opt'] and new['seen'] == completed['seen']
        page.reload()
        button(page, 'start').wait_for()
        assert saved(page) == new
        tap('start')
        page.locator('main.intro').wait_for()
        assert saved(page) == new

    page.goto(url)
    prompts = set()
    for index in [(lang+1) % 3, (lang+2) % 3, lang]:
        tap(f'lang{index}')
        assert page.locator('html').get_attribute('lang') == ['en', 'zh-Hans', 'zh-HK'][index]
        assert button(page, 'newgame').inner_text() == ['New game', '新游戏', '新遊戲'][index]
        prompts.add(cancel('home'))
    assert len(prompts) == 3, 'confirmation must be localized'
    assert saved(page)['opt'] == dict(completed['opt'], lang=lang)
    tap('start')
    assert page.locator('main.summary .track').count() == 12
    cancel('summary')
    before = prompt('summary')
    page.keyboard.press('Escape')
    page.locator('main.summary').wait_for()
    assert saved(page) == before
    confirm('summary')

    # Replay a later chapter from its old snapshot. Restart stays in that chapter.
    tap('home')
    tap('list')
    assert page.locator('.chapters button:enabled').count() == 12
    tap('pick5')
    replay = saved(page)
    assert replay['current']['m'] == 5
    assert replay['current']['logs'] == completed['base'][5]['logs']
    tap('go')
    page.locator('#pause').tap()
    cancel('pause')
    before = prompt('pause')
    page.reload()  # Closing a pending prompt cannot commit it.
    button(page, 'start').wait_for()
    assert saved(page) == before
    tap('start')
    page.locator('#pause').tap()
    tap('restart')
    assert saved(page) == replay
    tap('go')
    page.locator('#pause').tap()
    confirm('pause')
    tap('home')
    confirm('home')

    previous = page.evaluate("localStorage['da.1']")
    for query in ['?flight=luma', '?finale=1']:
        page.goto(url + query)
        button(page, 'go').wait_for()
        assert not button(page, 'newgame').count()
        tap(f'lang{(lang+1)%3}')
        tap('go')
        page.locator('#pause').tap()
        assert not button(page, 'newgame').count()
        tap('restart')
        if query == '?finale=1':
            # Skip ahead to the ending without answering the timed prompts.
            page.clock.install()
            tap('go')
            for _ in range(5):
                if page.locator('main.final').count():
                    break
                page.clock.fast_forward(60000)
            for _ in range(4):
                button(page, 'turn').press('Enter')
            page.locator('main.summary').wait_for()
            assert not button(page, 'newgame').count()
        tap('home')
        button(page, 'start').wait_for()
        assert page.evaluate("localStorage['da.1']") == previous
    assert not errors, errors
    page.close()
    print(*size, 'three languages, cancel, reload, chapter replay, three resets and preview saves OK', flush=True)


if __name__ == '__main__':
    executable = os.getenv('CHROMIUM') or ('/tmp/chromium' if Path('/tmp/chromium').is_file() else None)
    args = ['--disable-webgl'] if os.getenv('CPU') else [
        '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/'
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=executable, args=args)
                initial, completed = fixture(browser, url)
                for lang, size in enumerate([(320, 568), (390, 844), (844, 390)]):
                    run(browser, url, initial, completed, lang, size)
                browser.close()
        finally:
            server.shutdown()
