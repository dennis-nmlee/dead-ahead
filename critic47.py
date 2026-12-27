"""Independent touch review. Run python critic47.py /tmp/reviewdir with Playwright WebKit.
The game clock waits at five investigations for a text file tap-NN in reviewdir.
Each file contains x y in CSS pixels, or x y x y for a linked pair. -1 skips a decision.
Other taps are assisted. This test measures readability and deduction, never reaction speed.
"""
import time
import json, os, re, sys
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
import outcomes as o
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
width,height=map(int,os.getenv('SIZE','375x667').split('x'))
choices=os.getenv('CHOICES','001100011010')
o.DRIVER+=r"""
let manual47=false;let chapter46, choice46, wall46, draw46, render46, sheet46=[], prior46='',hold46=0
window.load46=([chapter,choice])=>{
 manual47=false;chapter46=chapter;choice46=+choice;sheet46=[];prior46=''
 wall46=0;hold46=0
 const renderer=world.r
 render46=renderer.render
 renderer.render=function(...args){if(draw46)render46.apply(renderer,args)}
 step(0)
}
window.tap47=([x,y])=>{
 const el=document.elementFromPoint(x,y)
 if(el)el.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,bubbles:true,isPrimary:true,pointerType:'touch',cancelable:true}))
 if(s.done[20])manual47=true
 return [!!s.done[20],s.first47,s.followed]
}
window.skip47=()=>{manual47=true}
window.move46=t=>{
 const snap=()=>{
  const key=hud.innerText.replace(/\s+/g,' ').trim()
  if(key!==prior46){sheet46.push([+wall46.toFixed(1),key]);prior46=key}
 }
 for(let j=0;j<600&&mode==='play';j++){
  let before=elapsed(s)
  draw46=before>=t-.16||hold46>0
  step(140);wall46+=.14
  hold46--
  if(mode!=='play')break
  const e=displayed
  snap()
  if(e&&e.id===20&&[3,4,7,8,10].includes(s.m)&&!manual47){if(draw46)return 'inspect';continue}
  if(e&&!(manual47&&e.id===20)&&e.type!=='hold'&&(e.id===20?s.extra:s.t)>=e.a+Math.min(1.55,.40*(e.b-e.a))){
   const p=pts.find(o=>e.id===20?o.safe===true:e.id===7?o.side===choice46:e.id===5?o.side===1:o.safe!==false)
   if(!p)throw new Error('Missing target '+s.m+'/'+e.id)
   const el=document.elementFromPoint(p.x,p.y)
   el.dispatchEvent(new PointerEvent('pointerdown',{clientX:p.x,clientY:p.y,bubbles:true,isPrimary:true,pointerType:'touch',cancelable:true}))
   if(e.id===20&&s.m===10&&!s.done[20]&&s.first47===p.side)continue
   if(s.at[e.id]==null)throw new Error('Missed '+s.m+'/'+e.id)
   hold46=2
  }
  if(draw46&&elapsed(s)>=t)return null
 }
 world.r.render=render46
 if(mode==='final'){step(0);step(1200)}
 return {wall:+wall46.toFixed(2),track:sheet46,result:page.innerText}
}
"""
with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=str(o.root))) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 try:
  with sync_playwright() as pw:
   browser=pw.webkit.launch()
   page=browser.new_page(viewport={'width':width,'height':height},screen={'width':width,'height':height},is_mobile=True,has_touch=True)
   errors=[]
   page.on('pageerror',lambda error:errors.append(str(error)))
   page.route(re.compile(r'/main\.js(?:\?.*)?$'),o.instrument)
   page.add_init_script('Date.now=()=>400*2**32+'+str(int(os.getenv('SEED','4801')))+'; window.AudioContext=window.webkitAudioContext=undefined')
   page.goto(f'http://127.0.0.1:{server.server_port}/')
   page.locator('[data-action=start]').wait_for()
   def click(act):page.evaluate("a=>document.querySelector('[data-action='+a+']').click()",act)
   click('lang'+os.getenv('LANG_ID','0'));click('start')
   for m in range(12):
    print(m+1,flush=True)
    click('go');page.evaluate('load46',[m,choices[m]])
    page.wait_for_timeout(210)
    for k,t in enumerate([5,14.5,24,31.95,37.5,42,56,59.76,61]):
     result=page.evaluate('move46',t)
     if result=='inspect':
      key=f'{m+1:02}'
      for attempt in range(4):
       page.wait_for_timeout(310)
       page.screenshot(path=str(out/f'question-{key}.jpg'),quality=93,type='jpeg')
       tap=out/('tap-'+key)
       print('WAITING',key,flush=True)
       for _ in range(1500):
        if tap.exists() and tap.stat().st_size:break
        page.wait_for_timeout(200)
       coords=list(map(int,tap.read_text().split()))
       tap.rename(out/f'used-{key}-{attempt}')
       if coords[0]<0:
        page.evaluate('skip47()');break
       for k2 in range(0,len(coords),2):
        state=page.evaluate('tap47',coords[k2:k2+2])
        print(state,flush=True)
        page.wait_for_timeout(120)
        if state[0]:break
       if state[0]:break
      result=page.evaluate('move46',t+.5)
     page.screenshot(path=str(out/f'{m+1:02}-{k:02}.jpg'),quality=83,type='jpeg',timeout=12000)
     if result is not None:
      print(json.dumps(result,ensure_ascii=False),flush=True)
      break
    assert not errors,errors
    if m!=11:click('next')
   browser.close()
 finally:server.shutdown()
