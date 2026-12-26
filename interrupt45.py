"""Exercise stalled and failed texture packs on a compact WebGL2 client.
Run in the serving directory with python3 interrupt45.py. The two 503s in
each run are injected here. Fallback images and progress are required.
"""
import os,sys,time,threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
class Web(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.endswith('.bin'):
   print('withhold',self.path,flush=True);gate.wait(24);self.send_error(503);return
  return super().do_GET()
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1'
with ThreadingHTTPServer(('127.0.0.1',0),Web) as server, sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--autoplay-policy=user-gesture-required','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 for fast in [False,True]:
  gate=threading.Event()
  if fast:gate.set()
  p=b.new_page(viewport=dict(width=375,height=667),screen=dict(width=375,height=667),device_scale_factor=2,user_agent=UA,is_mobile=True,has_touch=True)
  p.set_default_timeout(23000)
  responses=[]
  p.on('response',lambda r:responses.append((urlparse(r.url).path,r.status)) if r.url.endswith('.bin') or '.webp' in r.url else None)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda e:print('ERR',e.text[:250]) if e.type=='error' else None)
  go=time.monotonic()
  p.goto('http://127.0.0.1:%s/'%server.server_port)
  def tap(action):p.locator('[data-action="'+action+'"]').tap()
  def snap(label):print(label,round(time.monotonic()-go,2),p.evaluate("""[document.getElementById('view').width,JSON.parse(localStorage['da.1'])?.current?.t,document.querySelector('#line i')?.style.transform,!!document.querySelector('#view').getContext('webgl2')]"""),responses,flush=True)
  tap('start');p.wait_for_timeout(1200);snap('intro')
  tap('go');p.locator('#pause').wait_for();snap('first')
  p.wait_for_timeout(1200)
  p.locator('#pause').tap();p.locator('.pause').wait_for();snap('paused')
  before=p.evaluate("JSON.parse(localStorage['da.1']).current.t")
  gate.set()
  p.wait_for_timeout(1250)
  tap('resume');p.locator('#pause').wait_for();p.wait_for_timeout(1300);snap('resumed')
  p.locator('#pause').tap();p.locator('.pause').wait_for();snap('paused2')
  assert p.evaluate("JSON.parse(localStorage['da.1']).current.t")>before>0
  assert not errors,errors
  assert all(('/'+name+'.webp',200) in responses for name in ['build','materials']),responses
  p.close()
 b.close();server.shutdown()
