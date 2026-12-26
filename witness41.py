"""Exercise camera inserts and reports with real pixels on both browser renderers."""
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
import os
import re
from playwright.sync_api import sync_playwright
import outcomes as qa

qa.DRIVER = """
let requestAnimationFrame=()=>{}
window.setUp=(m)=>{
 data.base[m]={...fresh(4801),m}
 intro(m);beginPlay()
}
window.pose=([phase,t])=>{
 s.phase=phase
 s.t=phase==='route'?t:0
 s.extra=phase==='lead'?t:30
 hud.dataset.shot=phase;tick(0)
 return pts.filter(p=>p.safe!==false).map(p=>[p.x,p.y])
}
window.report=lang=>{opt.lang=lang;menu('debrief',true)}
window.closeScene=()=>tick(.4)
window.testLate=()=>{
 const button=page.querySelector('[data-action=review]')
 debriefAt=performance.now()-460
 button.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerType:'touch'}))
 debriefAt=performance.now()-460
 button.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}))
 return mode
}
window.ink=selector=>{
 const c=document.querySelector(selector),ctx=c.getContext('2d')
 const pixels=ctx.getImageData(0,0,c.width,c.height).data
 return new Set(pixels.filter((_,i)=>i%4===0)).size
}
"""

def run(browser, base, size):
    w,h=size
    page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script('window.AudioContext=window.webkitAudioContext=undefined')
    page.route(re.compile(r'/main\.js(?:\?.*)?$'),qa.instrument)
    page.goto(base)
    page.locator('[data-action=start]').wait_for()
    def pose(t, choice=None, phase='route'):
        pts=page.evaluate('pose',[phase,t])
        if choice is not None:
            page.touchscreen.tap(*pts[choice])
            page.evaluate('pose',[phase,t+.03])
    def snap(label):
        if os.getenv('SHOTS'):
            page.screenshot(path=os.environ['SHOTS']+str(w)+label+'.jpg',quality=90)
    for d in [0,1,None]:
        page.evaluate('setUp',9)
        pose(11,0,'lead')
        page.evaluate("""Promise.all(['flight40.webp','witness41.webp'].map(src=>{
          const img=new Image();img.src=src;return img.decode()}))""")
        pose(1.8)
        assert page.locator('#spot41').is_visible()
        pose(8,0)
        pose(11.45)
        assert page.locator('#spot41.bike').is_visible()
        pose(16.5,0)
        assert page.locator('#spot41').is_hidden()
        assert page.evaluate("ink('#focus40 canvas')")>40
        snap('lock')
        pose(24,d)
        pose(29.92)
        page.evaluate('closeScene()')
        assert page.evaluate('testLate()')=='debrief'
        for lang in [0,1,2]:
            page.evaluate('report',lang)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth&&page.scrollWidth<=innerWidth')
            if d is None:
                assert page.locator('.proof41').count()==0
            else:
                assert page.evaluate("ink('canvas.proof41')")>40
                assert page.locator('.proof41.box').count()==int(d==0)
                if lang==0:
                    snap('report'+str(d))
    assert not errors,errors
    page.close()
    print(w,h,'Both deliveries, timeout, two radio references, two in-game photos and three languages passed')

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(qa.Quiet,directory=qa.root)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        for size,args in [((390,844),['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']),
                          ((844,390),['--disable-webgl']),((320,568),['--disable-webgl'])]:
            browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=args)
            run(browser,f'http://127.0.0.1:{server.server_port}/',size)
            browser.close()
