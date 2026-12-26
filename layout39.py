"""Inspect active HUD geometry in three languages. Projection and picking run separately."""
from functools import partial
from http.server import ThreadingHTTPServer
import os,re
from threading import Thread
from playwright.sync_api import sync_playwright
import outcomes as o

o.DRIVER = """
let requestAnimationFrame=()=>{}
window.measure=()=>{
 const issues=[]
 const bounds=el=>el.getBoundingClientRect()
 const outside=r=>r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5
 const conflict=(a,b)=>a.top<b.bottom-2&&b.top<a.bottom-2&&a.left<b.right&&b.left<a.right
 page.hidden=true;hud.hidden=false;mode='play';opt.reduce=true;opt.captions=true
 document.documentElement.classList.add('still')
 for(let m=0;m<12;m++){
  const shot=flights.includes(m)?'lead':'tail'
  s=newRun(begin({...data.base[0],m}));idx=m;s.phase=shot
  world??=new World(view)
  if(!world.scene)world.load(s,opt)
  world.c.aspect=innerWidth/innerHeight
  world.r.render=()=>{}
  hud.dataset.shot=s.phase
  for(let l=0;l<3;l++){
   opt.lang=l
   for(const time of [3,7.8,13.4,16.2,21.9,27]){
    s.extra=time;s.done=time>=18.5?{20:true}:{};s.at=time>=18.5?{20:17}:{}
    insert.replaceChildren();$('targets').replaceChildren();tick(0)
    const nodes=[...hud.querySelectorAll('#cue span,#sub>div,.chip39,.proof39 section,.still39,#pause')]
    for(const n of nodes){
     const b=bounds(n)
     if(outside(b)||n.scrollWidth>n.clientWidth+3)issues.push([l,m,time,'size',n.className,n.tagName,n.scrollWidth,n.clientWidth])
     for(const j of nodes.slice(nodes.indexOf(n)+1))if(conflict(b,bounds(j)))issues.push([l,m,time,'collision',n.className||n.tagName,j.className||j.tagName])
    }
   }
  }
  clearSets()
 }
 hud.hidden=true;page.hidden=false;page.className='final'
 for(let l=0;l<3;l++)for(let i=0;i<6;i++)for(let k=0;k<4;k++){
  opt.lang=l;s.legacyResult=i
  page.innerHTML=ui('final',data,s,11,'home',k)
  const a=page.querySelector('.epilogue39'),b=page.querySelector('.verdict')
  if(a&&conflict(bounds(a),bounds(b)))issues.push([l,i,k,'text overlaps ending photo'])
  if(page.scrollWidth>innerWidth||page.scrollHeight>innerHeight+2)issues.push([l,i,k,'film',page.scrollWidth,page.scrollHeight])
 }
 return issues
}
"""
with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=o.root)) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--disable-webgl'])
        page=browser.new_page(is_mobile=True,has_touch=True)
        page.add_init_script('window.AudioContext=undefined')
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
