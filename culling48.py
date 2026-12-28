"""Compare compact WebGL draw counts and every RGBA byte in the same scene.

Run python3 culling48.py with Playwright WebKit installed. Uses the two
profile45.py shots per chapter. This is a workload test, not a frame timer.
"""
from functools import partial
from http.server import ThreadingHTTPServer
import json
import re
from threading import Thread
from playwright.sync_api import sync_playwright
from profile45 import o  # shared test clock, chapter setup and resource counts

COMPARE = """
window.compare48=async()=>{
 const st=await import('./stream45.js?v=48')
 await st.settled()
 const gl=world.r.getContext()
 const pix=()=>{
  const data=new Uint8Array(view.width*view.height*4)
  gl.readPixels(0,0,view.width,view.height,gl.RGBA,gl.UNSIGNED_BYTE,data)
  if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('WebGL readback failed')
  return data
 }
 // Hold the clock and let uploads settle before sampling in one task.
 tick(0);tick(0)
 window.baseline48=true
 tick(0)
 const prev=pix(),stats=measure45()
 window.baseline48=false
 tick(0)
 const test=pix(),next=measure45()
 const diff=prev.reduce((count,v,i)=>count+(v!==test[i]),0)
 return {calls:[stats[2],next[2]],triangles:[stats[3],next[3]],diff}
}
"""

def instrument_world(route):
    response = route.fetch()
    code = response.text()
    # Only this test page has a bypass. Use the same WebGL context, assets,
    # transforms and camera for both submissions.
    hook = 'if(!compact()||!scene.isScene'
    assert code.count(hook) == 1
    route.fulfill(response=response, body=code.replace(hook, 'if(window.baseline48||!compact()||!scene.isScene'))

def run():
    o.DRIVER += COMPARE
    with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=o.root)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.webkit.launch()
        phone=dict(width=375,height=667)
        p=browser.new_page(screen=phone,viewport=phone,user_agent='iPhone OS 16_6',
                           is_mobile=True,has_touch=True,device_scale_factor=2)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
        p.route(re.compile(r'/main\.js(?:\?.*)?$'),o.instrument)
        p.route(re.compile(r'/world\.js(?:\?.*)?$'),instrument_world)
        p.goto(f'http://127.0.0.1:{server.server_port}/')
        p.locator('[data-action=start]').wait_for()
        samples=[]
        for m in range(12):
            for j in [0,1]:
                _,w,h,_=p.evaluate('setup45',[m,j,0])
                p.wait_for_load_state('networkidle')
                row=p.evaluate('compare48()')
                if j:
                    row['after']=p.evaluate('drop45()')
                    assert row['after'][0]==0,row
                print(json.dumps(dict(mission=m+1,shot=j,width=w,height=h,**row)),flush=True)
                assert not errors,errors[:4]
                assert row['diff']==0 and row['triangles'][0]>=row['triangles'][1]>0,row
                samples.append(row)
        totals={k:[sum(r[k][i] for r in samples) for i in (0,1)] for k in ('calls','triangles')}
        assert totals['triangles'][0]>totals['triangles'][1],totals
        print(json.dumps(totals))
        browser.close()
        server.shutdown()

if __name__=='__main__':
    run()
