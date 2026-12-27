import os,sys,json,re,time,mimetypes,urllib.parse as U,urllib.request as R
from pathlib import Path
from playwright.sync_api import sync_playwright
name,width,height,speed,choices=sys.argv[1:7]
width,height=int(width),int(height)
out=Path('/tmp/critic46')/name;out.mkdir(exist_ok=True,parents=True)
base='https://dennis-nmlee.github.io/dead-ahead/'
cache=Path(os.getenv('CACHE',str(Path(__file__).resolve().parent)))
monitor="""
const rate46=RATE,branch46='BRANCH';
let recent46='',tag46='',counter46=0;
window.state46=()=>[mode,idx,s?.phase,s?.t,s?.extra,tag46,document.querySelector('#hud').innerText]
function observe46(){
 const e=displayed;
 const shot=idx+'/'+s.phase
 const n=s.phase==='route'?s.t:s.extra;
 const summary=hud.innerText.replace(/\\s+/g,' ').trim()
 if(summary&&summary!==recent46){console.log('@'+shot+' '+n.toFixed(1)+' '+summary);recent46=summary}
 if(e&&e.type!=='hold'){
  const ratio=(n-e.a)/(e.b-e.a)
  const p=pts.find(o=>e.id===20?o.safe===true:e.id===7?o.side===Number(branch46[idx]):e.id===5?o.side===1:o.safe!==false)
  if(p&&ratio>.45&&!(e.id===5&&OMIT)){
   const x=p.x,y=p.y
   const el=document.elementFromPoint(x,y)
   if(el){el.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch',isPrimary:true}));console.log('@tap '+shot+' '+n.toFixed(1)+' '+e.id+' '+x.toFixed(0)+' '+y.toFixed(0))}
  }
 }
 tag46=shot+'-'+Math.floor(n/5)
}
""".replace('RATE',speed).replace('BRANCH',choices).replace('OMIT',os.getenv('MISSES','false'))
sounds="""
const elements=new Set(),meters=[]
const play=HTMLMediaElement.prototype.play
HTMLMediaElement.prototype.play=function(){elements.add(this);return play.apply(this,arguments)}
const connect=AudioNode.prototype.connect
AudioNode.prototype.connect=function(out,...args){
 if(out===this.context.destination){const m=this.context.createAnalyser();m.fftSize=1024;connect.call(this,m);meters.push(m)}
 return connect.call(this,out,...args)
}
window.level46=()=>[...Array.from(elements).filter(e=>!e.paused).map(e=>[e.src.split('/').pop().slice(0,18),+e.currentTime.toFixed(1)]),...meters.map(m=>{let a=new Float32Array(1024);m.getFloatTimeDomainData(a);return Math.round(Math.hypot(...a)*1000/32)/1000})]
"""
def serve(route):
 url=route.request.url
 file=U.urlparse(url).path.split('/')[-1] or 'index.html'
 f=cache/file
 if not f.is_file():print('MISS',file);route.abort();return
 data=f.read_bytes()
 if file=='main.js':
  src=data.decode().replace('world.pace(dt);tick(dt)',"world.pace(dt);tick(Math.min(.42,dt*rate46));if(mode==='play')observe46()")
  data=(src+'\n'+monitor).encode()
 headers={'Content-Type':mimetypes.guess_type(file)[0] or 'application/octet-stream','Accept-Ranges':'bytes'}
 code=200
 if 'range' in route.request.headers:
  rng=route.request.headers['range'][6:].split('-');a=int(rng[0]);b=min(len(data)-1,int(rng[1]) if rng[1] else len(data)-1)
  headers['Content-Range']=f'bytes {a}-{b}/{len(data)}';code=206;data=data[a:b+1]
 route.fulfill(status=code,headers=headers,body=data)
with sync_playwright() as pw:
 b=pw.webkit.launch()
 p=b.new_page(viewport={'width':width,'height':height},screen={'width':width,'height':height},is_mobile=True,has_touch=True,device_scale_factor=1,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1')
 p.on('console',lambda e:print(e.text[:380]) if e.text.startswith('@') or e.type=='error' else None)
 p.on('pageerror',lambda e:print('PAGE ERROR',str(e)[:300]))
 p.route(base+'**',serve);p.add_init_script(sounds)
 p.goto(base+'?v='+os.getenv('VER','46'));p.set_default_timeout(25000)
 def tap(a):p.locator('[data-action="'+a+'"]').first.tap()
 tap('start')
 for j in range(12):
  num=f'{j+1:02}'
  print('CHAPTER',num,p.locator('main').inner_text().replace('\n',' ')[:750])
  tap('go')
  last='';start=time.time();count=0
  while time.time()-start<125:
   state=p.evaluate('state46()')
   if state[0]!='play':break
   if state[5] and last!=state[5]:
    last=state[5]
    print('FRAME',num,count,last,p.evaluate('level46()'))
    p.screenshot(path=str(out/f'{num}-{count:02}.jpg'),quality=78,type='jpeg',timeout=17000)
    count+=1
   p.wait_for_timeout(200)
  print('RESULT',j+1,round(time.time()-start,1),p.locator('main').inner_text().replace('\n',' ')[:620])
  if j<11:
   p.wait_for_timeout(915);tap('next');p.wait_for_timeout(250)
   if p.evaluate('state46()[0]')=='debrief':tap('next')
 p.wait_for_timeout(1500);p.screenshot(path=str(out/'13-00.jpg'))
 print('DONE');b.close()
