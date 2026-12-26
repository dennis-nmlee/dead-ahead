"""Repeat the heaviest cross-set handovers. Use 1 for compact or 2 for high."""
import sys,os,re
sys.path.insert(0,os.getcwd())
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer
from threading import Thread
from functools import partial
import outcomes as o
o.DRIVER="""
const requestAnimationFrame=f=>{}
window.runMem=async ([m,q])=>{
 const {settled}=await import('./stream45.js?v=45')
 opt.quality=q;opt.reduce=false;opt.mute=true;opt.narration=false
 data.base[m]={...fresh(4801),m};intro(m);beginPlay()
 const r=world.r,gl=r.getContext()
 const metrics={}
 const snap=k=>{
  gl.finish()
  metrics[k]=[r.info.memory.geometries,r.info.memory.textures,r.info.programs.length]
 }
 const draw=async(t)=>{
  s.t=t;tick(0);await settled();tick(0)
 }
 s.at={};s.done={};s.record=Array(m+1).fill(0);s.routes=[1]
 if(s.phase==='lead'){s.extra=15;tick(0);await settled();tick(0);snap('lead');matchCut()}
 for(const t of m===5?[6,12,21,29]:m===6?[2,6,11,16,23,28]:[3,15,24])await draw(t)
 snap('route')
 if(m!==6){
  matchCut()
  s.extra=16;tick(0);await settled();tick(0);snap('tail')
 }
 if(m===11){
  for(const id of [1,5,3]){
   harbour(world,id,16.3,false);await settled()
   harbour(world,id,16.3,false);snap('film'+id)
  }
 }
 menu('home')
 snap('exit')
 return metrics
}
"""
with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=o.root)) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 for q in map(int,sys.argv[1:] or [2]):
  p=b.new_page(viewport={'width':264,'height':480},is_mobile=True,has_touch=True,device_scale_factor=1)
  p.on('pageerror',lambda e:print(e))
  p.on('console',lambda e:print(e.text[:210]) if e.type=='error' else None)
  p.route(re.compile(r'/main\.js(?:\?.*)?$'),o.instrument)
  p.goto(f'http://127.0.0.1:{server.server_port}/')
  p.locator('[data-action=start]').wait_for()
  previous={}
  for n in range(3):
   for m in [5,6,11]:
    row=p.evaluate('runMem',[m,q])
    print(q,n+1,m+1,row,flush=True)
    assert row['exit'][0]==0
    if n==2:assert row['exit'][:2]==previous[m][:2]
    previous[m]=row['exit']
  p.close()
 b.close();server.shutdown()
