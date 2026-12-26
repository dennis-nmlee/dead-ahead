"""Inspect active HUD geometry in three languages. Projection and picking run separately."""
from functools import partial
from http.server import ThreadingHTTPServer
import os,re
from threading import Thread
from playwright.sync_api import sync_playwright
import outcomes as o

o.DRIVER = """
import {takes as schedule} from './take37.js?v=37'
window.measure=()=>{
 const issues=[]
 const bounds=el=>el.getBoundingClientRect()
 const outside=rect=>rect.left<-.5||rect.right>innerWidth+.5||rect.top<-.5||rect.bottom>innerHeight+.5
 const conflict=(a,b)=>a.top<b.bottom-2&&b.top<a.bottom-2&&a.left<b.right&&b.left<a.right
 mode='play';page.hidden=true;hud.hidden=false
 world={draw(){return []}}
 for(let l=0;l<3;l++){
  opt.lang=l
  for(const [m,row] of schedule.entries()){
   s=begin({...data.base[0],m})
   idx=m
   for(const e of row){
    s.t=(e.a+e.b)*.5
    tick(0)
    const nodes=[...hud.querySelectorAll('#cue span,#sub>div,.dispatch,.target,.dossier,#pause')]
    for(const n of nodes){
     const b=bounds(n)
     if(outside(b)||n.scrollWidth>n.clientWidth+3||n.classList.contains('target')&&b.height<34)issues.push([l,m,e.a,n.className,Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)])
    }
    const prompt=$('cue').firstElementChild
    if(prompt&&nodes.some(n=>n!==prompt&&conflict(bounds(prompt),bounds(n))))issues.push([l,m,e.a,'overlay'])
   }
  }
 }
 return issues
}
"""
with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=o.root)) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--disable-webgl'])
        page=browser.new_page(is_mobile=True,has_touch=True)
        page.route(re.compile(r'/main\.js(?:\?.*)?$'),o.instrument)
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.locator('[data-action=start]').wait_for()
        counts=[]
        for width,height in [(320,568),(390,844),(844,390),(1280,720)]:
            page.set_viewport_size({'width':width,'height':height})
            problems=page.evaluate('measure()')
            print(width,len(problems),problems[:6],flush=True)
            counts.append(len(problems))
        browser.close()
        assert sum(counts)==0,counts
    server.shutdown()
