"""Sample warmed real rAF frames on both shots of every mission.
Times reflect the test host, never a claim about a simulated handset.
Run CHROMIUM=/path/to/chrome python3 profile45.py [low|high|auto].
Use WEBKIT=1 for an iOS 16 user agent on desktop Playwright WebKit.
Optional BASE_URL serves the exact same files with local instrumentation.
"""
import base64, os, sys, re, json
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import outcomes as o
o.DRIVER="""
const requestAnimationFrame=()=>{}
const paths45=[3.2,6.8,12.4,10,7,7.7,21.7,14.9,4.4,17.9,6.3,13.9]
const measure45=()=>{const {memory,render}=world.r.info
 return [memory.geometries,memory.textures,render.calls,render.triangles]}
window.setup45=async ([m,b,q])=>{
 const started=performance.now()
 if(b===0){
  opt.quality=q;opt.narration=true;opt.mute=false
  data.base[m]={...fresh(4801),m};intro(m);beginPlay()
 }else if(flights.includes(m)){
  if(m!==9)world.retire(world.approach39.scene)
  clearApproach(world)
 }else world.leaveStreet()
 s.phase=flights.includes(m)?b?'route':'lead':b?'tail':'route'
 s.t=s.phase==='route'?paths45[m]:s.phase==='lead'?0:30
 s.extra=s.phase==='lead'?11:s.phase==='tail'?9:flights.includes(m)?30:0
 s.at={};s.done={};s.record=[];s.routes=[1];s.followed=flights.includes(m)
 tick(0)
 const gl=world.r.getContext()
 if(!gl)throw Error('WebGL required')
 const device=gl.getExtension('WEBGL_debug_renderer_info')
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 return [Math.round(performance.now()-started),view.width,view.height,device?gl.getParameter(device.UNMASKED_RENDERER_WEBGL):'unavailable']
}
window.sample45=async([n,photo])=>{
 const st=await import('./stream45.js?v=48')
 await st.settled()
 const frames=[]
 for(let j=0;j<n+3;j++){
  await new Promise(resolve=>window.requestAnimationFrame(()=>resolve()))
  frames.push(performance.now())
  tick(j<3?0:1/60)
 }
 const stats=measure45()
 const image=photo?view.toDataURL('image/webp',.94).split(',')[1]:null
 return [stats,frames.slice(3).map((d,i)=>+(d-frames[i+2]).toFixed(2)),image,st.streaming(),st.radiance.value.image?.width]
}
window.drop45=()=>{clearSets();world.empty();return measure45().slice(0,2)}
"""
def run():
    tier=sys.argv[1] if len(sys.argv)>1 else 'low'
    quality={'low':1,'high':2,'auto':0}[tier]
    chapters=[int(n)-1 for n in sys.argv[2:]] or range(12)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=o.root)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        base=os.getenv('BASE_URL',f'http://127.0.0.1:{server.server_port}/')
        webkit=os.getenv('WEBKIT')=='1'
        b=pw.webkit.launch() if webkit else pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        phone=dict(width=375,height=667)
        override={'user_agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1'} if webkit else {}
        p=b.new_page(screen=phone,viewport=phone,device_scale_factor=2 if webkit else 1,is_mobile=True,has_touch=True,**override)
        errors=[];loaded=set();new=[]
        def response(r):
            if r.status>=400:errors.append(str(r.status)+r.url)
            name=r.url.split('/')[-1].split('?')[0] or 'index.html'
            if name not in loaded and (o.root/name).is_file():
                loaded.add(name);new.append(name)
        p.on('response',response)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda c:errors.append(c.text) if c.type=='error' else None)
        p.route(re.compile(r'/main\.js(?:\?.*)?$'),o.instrument)
        p.goto(base);p.locator('[data-action=start]').wait_for()
        for m in chapters:
            for j in [0,1]:
                ms,w,h,device=p.evaluate('setup45',[m,j,quality])
                if m==0 and j==0 and quality==2:p.wait_for_timeout(4500)
                p.wait_for_load_state('networkidle')
                stats,times,image,etc,probe=p.evaluate('sample45',[int(os.getenv('FRAMES','10')),bool(os.getenv('CAPTURE'))])
                if image:
                    f=Path(os.environ['CAPTURE'])/f'view{tier}-{m+1:02}-{j}.webp'
                    f.write_bytes(base64.b64decode(image))
                dropped=p.evaluate('drop45()') if j else []
                assert not errors,errors[:4]
                print(json.dumps(dict(chapter=m+1,shot=j,firstMS=ms,width=w,height=h,gpu=device,
                    geom=stats[0],textures=stats[1],calls=stats[2],tris=stats[3],after=dropped,
                    ms=times,ETC=etc,probe=probe,assets=new,
                    bytes=sum((o.root/k).stat().st_size for k in new))),flush=True)
                new.clear()
        b.close();server.shutdown()
if __name__=='__main__': run()
