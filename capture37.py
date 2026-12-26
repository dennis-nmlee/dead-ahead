"""Record real WebGL gameplay on the chapter clock. Requires Playwright and FFmpeg."""
import os
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from tempfile import TemporaryDirectory
import subprocess
import re
from playwright.sync_api import sync_playwright
import outcomes as o

o.DRIVER += """
window.startCapture=()=>{
  opt.lang=0;opt.quality=2;opt.mute=true;opt.reduce=false
  data.base[9]={...data.base[0],m:9,seed:718}
  intro(9)
  beginPlay()
  step(0)
}
window.movie=()=>{
  const e=displayed
  if(e&&s.t>e.a+(e.b-e.a)*.59){
    const p=pts.find(item=>e.id===7?item.side===0:item.safe!==false)
    if(!p)throw Error('Missing chase target')
    document.elementFromPoint(p.x,p.y).dispatchEvent(new PointerEvent('pointerdown',{
      clientX:p.x,clientY:p.y,bubbles:true,cancelable:true,pointerType:'touch',isPrimary:true
    }))
    if(!s.done[e.id])throw Error('Missed input')
  }
  step(50)
  return s.t
}
"""
with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=o.root)) as server,TemporaryDirectory() as temp:
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        p=b.new_page(viewport={'width':400,'height':800},is_mobile=True,device_scale_factor=1,has_touch=True)
        p.add_init_script('window.AudioContext = window.webkitAudioContext = undefined')
        p.on('pageerror',lambda e:print(e))
        p.route(re.compile(r"/main\.js(?:\?.*)?$"),o.instrument)
        p.goto(f'http://127.0.0.1:{server.server_port}/')
        p.locator('[data-action=start]').wait_for()
        p.evaluate('startCapture()')
        for f in range(600):
            if f>0:
                p.evaluate('movie()')
            p.screenshot(path=f'{temp}/{f:03}.jpg',quality=93)
            if f%60==0:
                print(f,flush=True)
        b.close()
    server.shutdown()
    subprocess.run(['ffmpeg','-v','error','-framerate','20','-i',temp+'/%03d.jpg','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','20','-movflags','+faststart','-y','varda37.mp4'],check=True)
