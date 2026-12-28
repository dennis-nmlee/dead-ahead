from pathlib import Path
from playwright.sync_api import sync_playwright
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import os
class Q(SimpleHTTPRequestHandler):
 def log_message(*args):pass
with ThreadingHTTPServer(('127.0.0.1',0),Q) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 for kind in ['chromium','webkit']:
  b=pw.chromium.launch(executable_path=os.environ['CHROMIUM']) if kind=='chromium' else pw.webkit.launch()
  p=b.new_page(is_mobile=True,has_touch=True)
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/AUDIO.md')
  print(kind,p.evaluate("""async()=>{
   const {createNarration,response48,messages48}=await import('./narration38.js?v=49')
   const {followups}=await import('./lines39.js?v=49')
   const stats=[]
   for(const m of [3,4,5,8]){
    const rate=44100,ctx=new OfflineAudioContext(2,rate*5,rate)
    const n=createNarration({voiceBus:()=>({ctx,out:ctx.destination}),speaking(){}},{narration:true,mute:false,voice:.9,lang:0})
    const q={text:followups[m][m<5?'exit':'success'],a:20,b:30}
    const value=response48({m,phase:'tail',extra:20,followed:true,at:{20:20}},q)
    const a=await n.warm(value[0])
    if(!a)throw Error('decode '+m)
    n.say(...value)
    const out=(await ctx.startRendering()).getChannelData(0)
    let rms=0,peak=0
    for(const v of out){rms+=v*v;peak=Math.max(peak,Math.abs(v))}
    if(rms<=.1||peak>=1)throw Error('output '+m)
    stats.push([m,+a.duration.toFixed(3),+Math.sqrt(rms/out.length).toFixed(3),+peak.toFixed(3)])
   }
   return stats
  }"""),flush=True)
  b.close()
 server.shutdown()
