import sys,time,os,traceback
sys.path.insert(0,os.getcwd())
from functools import partial
from threading import Thread
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from mobileaudio43 import PROBE as MONITOR, direct
class Local(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def handle_error(self,*a):pass
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1'
with ThreadingHTTPServer(('127.0.0.1',0),Local) as server, sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 for name in os.getenv('BR','webkit chromium').split():
  b=pw.webkit.launch() if name=='webkit' else pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--autoplay-policy=user-gesture-required','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  try:
   p=b.new_page(viewport=dict(width=375,height=667),screen=dict(width=375,height=667),device_scale_factor=2,user_agent=UA,is_mobile=True,has_touch=True)
   print(name,b.version,flush=True)
   p.add_init_script(MONITOR+""";
    Object.defineProperty(navigator,'audioSession',{configurable:true,value:undefined});
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(n,...args){
      const ret=get.call(this,n,...args)
      if(this.id==='view'&&ret)window.__renderType=n
      return ret
    };
    window.__gaps=[];let last=performance.now()
    function frame(t){__gaps.push(t-last);last=t;requestAnimationFrame(frame)}
    requestAnimationFrame(frame)
   """)
   p.set_default_timeout(18000)
   p.on('pageerror',lambda e:print(name,'ERROR',str(e)[:500]))
   p.on('console',lambda c:print('ERR',c.type,c.text[:250]) if c.type=='error' else None)
   p.on('response',lambda r:print('HTTP',r.status,r.url) if r.status>=400 else None)
   p.on('requestfailed',lambda r:print('failed',r.failure,r.url) if 'cancel' not in str(r.failure).lower() and 'abort' not in str(r.failure).lower() else None)
   go=time.perf_counter()
   p.goto('http://127.0.0.1:%s/'%server.server_port)
   p.locator('[data-action=start]').wait_for()
   def tap(action): p.locator('[data-action="'+action+'"]').tap()
   def saved():return p.evaluate("JSON.parse(localStorage['da.1'])")
   def signal(file):
    direct(p,file.split('.')[0])
    print(name,'playing',p.evaluate('mediaNow()'))
   def check(txt):
    print(name,txt,p.evaluate("""async()=>{const q=await import('./quality45.js?v=45');return [q.profile(),q.compact(),window.__renderType,document.getElementById('view').width,document.querySelector('main').className,JSON.parse(localStorage['da.1'])?.current?.t,musicSample()?.state]}"""))
   print('cover',round(1000*(time.perf_counter()-go)))
   tap('titleaudio');signal('glass.mp3')
   tap('start');signal('paper.mp3')
   go=time.perf_counter();tap('go')
   p.locator('#pause').wait_for();p.wait_for_function('window.__renderType')
   print(name,'go-to-hud-ms',round(1000*(time.perf_counter()-go)))
   p.wait_for_timeout(1000);check('initial')
   print('assets',p.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('45')&&r.name.includes('.bin')).map(r=>r.name.split('/').pop())"))
   p.evaluate("window.dispatchEvent(new Event('blur'))")
   p.locator('.pause').wait_for()
   before=saved()['current']
   tap('settings');tap('q1');tap('pause')
   assert before==saved()['current'] and saved()['opt']['quality']==1
   tap('resume');p.locator('#pause').wait_for();signal('paper.mp3');check('manual-low')
   p.evaluate('window.__gaps=[]')
   p.wait_for_timeout(1700);p.locator('#pause').tap()
   p.locator('.pause').wait_for()
   print(name,'gaps',p.evaluate("(()=>{const l=__gaps.slice().sort((a,b)=>a-b);return [l.length,l[Math.floor(.5*l.length)],l[Math.floor(.95*l.length)]]})()"))
   before=saved()['current']
   tap('settings');tap('q0');tap('pause')
   assert before==saved()['current'] and saved()['opt']['quality']==0
   tap('resume');p.locator('#pause').wait_for();check('auto')
   p.wait_for_timeout(500);p.locator('#pause').tap()
   p.locator('.pause').wait_for()
   before=saved()['current']
   p.reload()
   p.locator('[data-action=start]').wait_for()
   assert before==saved()['current']
   tap('start');p.locator('#pause').wait_for()
   signal('paper.mp3');check('reload')
   print(name,'PASSED')
  except Exception as e:
   print('Exception',str(e)[:520],flush=True);raise
  b.close()
 server.shutdown()
