"""Render comparable chapter samples via real WebKit and the in-game clock.
Run python replay49.py /tmp/frames. Set SIZE=667x375 or LANG_ID=1 for variants.
Only sampled frames are rendered. Audio disabled. Not a throughput benchmark.
"""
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
let chapter46, choice46, wall46, draw46, render46, sheet46=[], prior46='',hold46=0
window.load46=([chapter,choice])=>{
 chapter46=chapter;choice46=+choice;sheet46=[];prior46=''
 wall46=0;hold46=0
 const renderer=world.r
 render46=renderer.render
 renderer.render=function(...args){if(draw46)render46.apply(renderer,args)}
 step(0)
}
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
  const touch=(x,y)=>{
   document.elementFromPoint(x,y).dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,bubbles:true,isPrimary:true,pointerType:'touch',cancelable:true}))
  }
  if(!e&&s.m===6&&s.phase==='lead'&&s.extra>=26.75&&s.extra<28&&s.airCall49==null){
   const a=world.approach39,object=a.rescue.body,p=project([{object,focus:object.position}],a.c)[0]
   if(p){touch(p.x,p.y);if(!s.airCall49)throw Error('helicopter');hold46=2}
  }
  if(spotCar49()&&s.t>3.19){const p=spotCar49();touch(p.x,p.y);if(!s.car49)throw Error('car tap');hold46=2}
  if(!e&&s.m===11&&s.phase==='tail'&&s.done[20]&&!s.align49&&s.extra>15.8&&s.extra<18){
   touch(innerWidth*.5,innerHeight*.46);if(!s.align49)throw Error('filing');hold46=2
  }
  snap()
  if(e&&e.type!=='hold'&&(e.id===20?s.extra:s.t)>=e.a+Math.min(1.55,.40*(e.b-e.a))){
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
 if(chapter46===9&&!s.car49)throw Error('car photo not taken')
 if(chapter46===6&&!s.airCall49)throw Error('crew not signalled')
 if(chapter46===11&&s.align49==null)throw Error('comparison not made')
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
   page.add_init_script('Date.now=()=>400*2**32+4801; window.AudioContext=window.webkitAudioContext=undefined')
   page.goto(f'http://127.0.0.1:{server.server_port}/')
   page.locator('[data-action=start]').wait_for()
   def click(act):page.evaluate("a=>document.querySelector('[data-action='+a+']').click()",act)
   click('lang'+os.getenv('LANG_ID','0'));click('start')
   for m in range(12):
    print(m+1,flush=True)
    click('go');page.evaluate('load46',[m,choices[m]])
    page.wait_for_timeout(210)
    schedule=[(i,v) for i,v in enumerate([5,11.7,14.05 if m==7 else 15,21.8,24.5,28.3,31.95,37,40,47,56,59.76,61])]
    if m in [2,6,9]: schedule.extend([(13,55),(14,58.8)])
    if m in [3,4,7,8,10]:schedule.extend([(13,42.9),(14,50.4)])
    if m==11:schedule.extend([(13,45.3),(14,52.6)])
    if os.getenv('TRIM'):schedule=[x for x in schedule if x[0] in (6,7,8,9,10,12,13,14)]
    if m+1<int(os.getenv('FROM','1')):schedule=[(12,61)]
    if m in (6,9):schedule.extend([(15,25.5),(16,26.7),(17,27.9),(18,29.4)])
    if m==11:schedule.extend([(15,44.75),(16,46.52),(17,47.68)])
    if m==9:schedule.extend([(19,32.35),(20,32.89),(21,33.15),(22,33.57),(23,34.5)])
    if m not in (6,7,9,11):schedule=[(12,61)]
    if m in (6,7,9,11) and os.getenv("QUICK"):schedule=[x for x in schedule if x[0] in (2,7,10,12,16,17,21,22)]
    for k,t in sorted(schedule,key=lambda v:v[1]):
     result=page.evaluate('move46',t)
     # Let real-time transitions settle while the game clock is parked.
     if k in (0,6):page.wait_for_timeout(495)
     if k in (2,7,8,9,10,13,14):page.wait_for_timeout(260)
     page.screenshot(path=str(out/f'{m+1:02}-{k:02}.jpg'),quality=83,type='jpeg',timeout=12000)
     if result is not None:
      print(json.dumps(result,ensure_ascii=False),flush=True)
      break
    assert not errors,errors
    if m!=11:click('next')
   browser.close()
 finally:server.shutdown()
