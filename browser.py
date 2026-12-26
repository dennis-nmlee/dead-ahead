"""Playwright smoke and layout checks for local modules or the live site (BASE_URL)."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import os, threading, functools
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parent

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=os.environ.get('BASE_URL',f'http://127.0.0.1:{server.server_port}/')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--disable-webgl'] if os.getenv('CPU') else ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    errors=[]
    p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
    p.set_default_timeout(30000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.goto(base,timeout=60000)
    p.locator('[data-action=start]').wait_for()
    def tap(name):p.locator('[data-action='+name+']').tap()
    def saved():return p.evaluate("JSON.parse(localStorage['da.1'])")
    tap('settings')
    tap('q1')
    tap('setassist')
    tap('setreduce')
    tap('home')
    tap('start')
    tap('go')
    def touch(selector):
        x,y=p.wait_for_function("""q=>{
            const rect=document.querySelector(q)?.getBoundingClientRect()
            return rect ? [rect.x+rect.width/2,rect.y+rect.height/2] : false
        }""",arg=selector).json_value()
        p.touchscreen.tap(x,y)
    touch('#hud[data-kind=info] .target')
    p.locator('#pause').tap()
    before=saved()
    assert before['current']['hit']>0, before
    tap('lang2')
    assert saved()['current']==before['current']
    tap('review')
    tap('pause') if p.locator('[data-action=pause]').count()==1 else p.locator('[data-action=pause]').first.tap()
    p.wait_for_timeout(550)
    assert before['current']==saved()['current']
    p.reload()
    tap('start')
    touch('#hud[data-kind=fork] .target')
    p.wait_for_function("document.querySelector('#hud[data-kind=shoot] #lock')?.textContent.length>0")
    p.touchscreen.tap(218,445)  # painted yellow case on the moving van
    assert not p.locator('.hostile').count()
    p.wait_for_function("JSON.parse(localStorage['da.1']).current.combat.hits>0",timeout=3500)
    p.evaluate("window.dispatchEvent(new Event('blur'))")
    p.locator('.pause').wait_for()
    assert saved()['current']['routes'][0]==-1
    print('Touch, hit, pause, caption review, language, reload, resume, route, first photograph, interruption OK',flush=True)
    p.close()
    p=b.new_page(viewport={'width':1280,'height':720})
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(base,timeout=60000)
    p.locator('[data-action=start]').wait_for()
    for w,h in [(1280,720),(844,390),(320,568),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        failures=p.evaluate("""async () => {
          const url=document.querySelector('script[type=module]').src
          const {ui}=await import(new URL('ui.js'+new URL(url).search,url))
          const {newSave,begin}=await import(new URL('state.js'+new URL(url).search,url))
          const data=newSave(),page=document.querySelector('main'),failed=[]
          data.opt.reduce=true;document.documentElement.className='still'
          for(let lang=0;lang<3;lang++){
            data.opt.lang=lang
            for(let m=0;m<12;m++){
              const s=begin({...data.base[0],m})
              s.record=Array(12).fill(m%2);s.t=30
              for(const mode of ['intro','debrief','pause','settings','list','review','home']){
                page.className=mode
                page.innerHTML=ui(mode,data,s,m,'home')
                if(page.scrollWidth>innerWidth+2||page.innerText.includes('undefined')||page.innerText.includes('|'))failed.push([lang,m,mode,page.scrollWidth])
              }
            }
          }
          return failed
        }""")
        assert not failures,(w,h,failures[:15])
        print(w,h,'trilingual layouts OK',flush=True)
    assert not errors,errors
    b.close()
server.shutdown()
