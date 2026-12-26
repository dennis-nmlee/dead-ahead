"""Repeat both airport tickets on a phone and check all eight photographic inserts.

The test instruments a local copy in memory. Each input goes through a real
touchscreen tap on a rendered object, using a controlled clock to find the shot.
"""
import os, re
from functools import partial
from threading import Thread
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import outcomes as o

o.DRIVER = """
let requestAnimationFrame=()=>{}
window.setupTest=([m,phase,time,good])=>{
 if(!world||idx!==m||mode!=='play'){
  data.base[m]={...fresh(4801),m}
  intro(m)
  beginPlay()
 }
 s.phase=phase;s.extra=phase==='route'?0:time;s.t=phase==='route'?time:30
 hud.dataset.shot=phase
 s.done={};s.at={};s.routes=[];s.answer40=null
 tick(0)
 const item=pts.find(p=>phase==='route'?p.side===1:p.safe===good)
 return item&&[item.x,item.y,pts.length]
}
window.nextFrame=()=>tick(.04)
window.hasFrame=()=>!document.querySelector('#focus40').hidden
window.leftScene=()=>[s.followed,mode]
"""

def run(browser,base):
    errors=[]
    p=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('crash',lambda _:errors.append('tab crashed'))
    p.add_init_script('window.AudioContext=window.webkitAudioContext=undefined')
    p.route(re.compile(r'/main\.js(?:\?.*)?$'),o.instrument)
    p.goto(base)
    p.locator('[data-action=start]').wait_for()
    p.evaluate("Promise.all(['shutter40.webp','flight40.webp'].map(src=>{const i=new Image();i.src=src;return i.decode()}))")
    def touch(m,phase,t,good=True):
        x,y,n=p.evaluate('setupTest',[m,phase,t,good])
        p.wait_for_timeout(130)
        p.touchscreen.tap(x,y)
        p.evaluate('nextFrame')
        return n
    for m,phase,t in [(0,'route',4.5),(0,'route',13),(1,'route',5.5),(1,'route',14),(2,'lead',12),(6,'lead',12),(7,'route',5.6),(9,'route',16.5)]:
        touch(m,phase,t)
        assert p.evaluate('hasFrame()'),[m,t]
        assert p.evaluate("""()=>{
          const a=document.querySelector('#focus40').getBoundingClientRect()
          const b=document.querySelector('#notice span')?.getBoundingClientRect()
          return a.top>0&&a.right<=innerWidth&&(!b||a.bottom+12<b.top)
        }"""),[m,t]
    print('8 photographic details on touch, no notice overlap')
    for n in range(4):
        if n==2:p.set_viewport_size({'width':844,'height':390})
        good=n%2==0
        assert touch(1,'tail',7.2,good)==2
        for j in range(2):
            p.wait_for_timeout(800)
            p.evaluate('nextFrame')
            rect=p.locator('#sub .turn40').bounding_box()
            p.touchscreen.tap(rect['x']+8,rect['y']+6)
        assert p.evaluate('leftScene()')==[good,'debrief']
    assert not errors,errors
    print('4 ticket replays in one tab, both options, optional advance and debrief OK')

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=o.root)) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-webgl'])
        run(browser,f'http://127.0.0.1:{srv.server_port}/')
        browser.close()
