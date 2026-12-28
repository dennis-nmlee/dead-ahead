"""Capture real WebGL shots for the 12 briefing cards. No UI overlays."""
import base64, os, re, sys
from http.server import ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import outcomes as o

TIMES=[2.5,7,12.5,10,7,7.7,21.7,14.9,3.3,17.9,6.3,14.1]
o.DRIVER="""
const requestAnimationFrame=()=>{}
window.setUp44=async([m,t])=>{
 opt.reduce=false;opt.quality=2;opt.mute=true
 data.base[m]={...fresh(4801),m};intro(m);beginPlay()
 s.phase='route';s.extra=flights.includes(m)?30:0;s.t=t
 s.at={};s.done={};s.record=[];s.routes=[1];s.followed=flights.includes(m)
 tick(0)
 if(!world.r.isWebGLRenderer)throw Error('Expected WebGL')
}
window.ready44=()=>s.m!==7||!!world.road?.horizon?.visible
window.still44=async()=>{
 await (await import('./stream45.js?v=48')).settled()
 tick(0)
 return view.toDataURL('image/webp',.94).split(',')[1]
}
"""
def run():
    chapters=[int(x)-1 for x in sys.argv[1:]] or range(len(TIMES))
    with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=o.root)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        page=browser.new_page(viewport={'width':1024,'height':576},device_scale_factor=1)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
        page.route(re.compile(r'/main\.js(?:\?.*)?$'),o.instrument)
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.locator('[data-action=start]').wait_for()
        for m in chapters:
            page.evaluate('setUp44',[m,TIMES[m]])
            page.wait_for_function('ready44()',polling=100,timeout=15000)
            if m==0:page.wait_for_timeout(5000)
            page.wait_for_load_state('networkidle')
            data=base64.b64decode(page.evaluate('still44()'))
            assert not errors,errors
            assert data[8:12]==b'WEBP'
            (o.root / f'frame44-{m+1:02}.webp').write_bytes(data)
            print(m+1,len(data),flush=True)
        browser.close()
        server.shutdown()
if __name__=='__main__':
    run()
