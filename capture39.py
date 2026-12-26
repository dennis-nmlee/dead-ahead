"""Capture the released harbour renderer at a fixed simulation rate. Needs FFmpeg."""
import base64
import os
import subprocess
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from outcomes import Quiet, root

def capture(pw, url):
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
        args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width':768, 'height':432})
    page.goto(url+'package.json')
    page.evaluate("""async () => {
      const {harbour}=await import('./harbour39.js')
      const T=await import('./three.js')
      const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
      r.setSize(innerWidth,innerHeight,false)
      const w={r,c:{aspect:innerWidth/innerHeight}}
      window.render=(id,t)=>{
        harbour(w,id,t,false)
        return r.domElement.toDataURL('image/jpeg',.94).split(',')[1]
      }
      render(-1,0)
    }""")
    page.wait_for_load_state('networkidle')
    ff = subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe',
        '-framerate','20','-c:v','mjpeg','-i','-','-ss','24','-t','15',
        '-i','verdict39.mp3','-af','afade=t=in:d=0.6,afade=t=out:st=13.4:d=1.5',
        '-c:a','aac','-b:a','128k','-c:v','libx264','-threads','2','-pix_fmt',
        'yuv420p','-crf','19','-movflags','+faststart','senda39.mp4'],stdin=subprocess.PIPE,cwd=root)
    try:
        for outcome, start, frames in [(-1,24,120),(5,16,180)]:
            for i in range(frames):
                enc=page.evaluate('([id,t])=>render(id,t)', [outcome, start+i/20])
                ff.stdin.write(base64.b64decode(enc))
                if (i+1)%30==0:
                    print(outcome,i+1,flush=True)
    finally:
        ff.stdin.close()
        browser.close()
    assert ff.wait()==0

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            capture(pw, f'http://127.0.0.1:{server.server_port}/')
        server.shutdown()
