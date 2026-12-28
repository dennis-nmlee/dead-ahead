"""Test the production journal and scene notes with Playwright Chromium.
Only UI fixtures are simulated. Run from the repository or copy the script there.
"""
from functools import partial
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
if not (ROOT / 'index.html').is_file():
    ROOT = Path.cwd()

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

SETUP = """async () => {
 const {ui}=await import('./ui.js?v=48')
 const {newSave,begin}=await import('./state.js?v=36')
 const {story,endings,consequences}=await import('./story.js?v=48')
 const {accounts,epilogues,titles}=await import('./journal44.js?v=48')
 const page=document.querySelector('#page')
 document.documentElement.className='still'
 const check=(ok,what)=>{if(!ok)throw Error(what)}
 window.journal44=l=>{
  document.documentElement.lang=['en','zh-Hans','zh-HK'][l]
  const t=s=>s.split('|')[l]
  const includes=(root,s)=>root.textContent.includes(t(s))
  function render(mode,m,id=0,sample=false){
   const data=newSave(),s=begin({...data.base[0],m})
   data.opt.lang=l;s.record=Array.from({length:m+1},(_,k)=>(k+id)%3)
   s.logs=Array.from({length:m},()=>({routes:[0],hit:3,miss:1}))
   s.routes=[0];s.t=30;s.phase='done';s.legacyResult=id
   data.sample=data.preview=sample;data.seen=sample?[]:[id]
   page.className=mode+' menu'
   page.innerHTML=ui(mode,data,s,m,'home')
   page.scrollTop=0
   check(!/undefined|NaN|[|]/.test(page.textContent),mode+' invalid string '+m)
   return s
  }
  const fits=tag=>{
   check(page.scrollWidth<=page.clientWidth+1,tag+' horizontal overflow '+page.scrollWidth+' / '+page.clientWidth)
   for(const node of page.querySelectorAll('summary,p,.eyebrow,.prose44,.memo44,button,h2')){
    if(!node.getClientRects().length)continue
    const r=node.getBoundingClientRect()
    check(r.left>=-1&&r.right<=innerWidth+1&&node.scrollWidth<=node.clientWidth+2,tag+' overflow '+node.outerHTML.slice(0,150)+' '+r.left+' '+r.right+' '+node.scrollWidth+'/'+node.clientWidth)
   }
   page.scrollTop=page.scrollHeight
   check(page.scrollTop+page.clientHeight>=page.scrollHeight-2,tag+' unreachable end')
  }
  const expand=(d,tag)=>{
   check(d&&!d.open,tag+' not folded')
   const button=d.querySelector('summary')
   button.click()
   check(d.open&&button.offsetHeight>=43,tag+' tap')
  }
  for(let m=0;m<12;m++){
   render('intro',m)
   const note=page.querySelector('details.account44')
   check(includes(page,accounts[m][0])&&includes(note,titles[m][0]),'intro '+m)
   expand(note,'intro '+m)
   check(includes(note,accounts[m][2]),'missing note '+m)
   check(!page.querySelector('.library44')&&!includes(page,accounts[m][3]),'future scene shown '+m)
   fits('intro '+m)
   if(m<11){
    render('debrief',m)
    check(includes(page,accounts[m][1])&&includes(page,accounts[m][3]),'report '+m)
    check(!page.querySelector('.library44')&&!includes(page,accounts[m+1][2]),'next scene shown '+m)
    fits('report '+m)
   }
  }
  for(let id=0;id<6;id++){
   const s=render('summary',11,id)
   const lib=page.querySelector('.library44'),tag='ending '+id
   check(includes(page.querySelector('h2'),endings[id].title),tag+' heading')
   check(epilogues[id].every(p=>includes(page.querySelector('.memo44'),p)),tag+' coda')
   for(let j=0;j<6;j++)if(j!==id){
    for(const p of [endings[j].title,...endings[j].beats,...epilogues[j]])
     check(!includes(page,p),tag+' spoiler '+j+' '+t(p).slice(0,35))
   }
   expand(page.querySelector('.account44'),tag+' receipt')
   expand(lib,tag+' full story')
   const all=lib.querySelectorAll(':scope > details')
   check(all.length===13,tag+' chapter count')
   all.forEach((d,m)=>{
    expand(d,tag+' section '+m)
    if(m===12){
     for(const p of [endings[id].title,...endings[id].beats,...epilogues[id]])
      check(includes(d,p),tag+' ending content')
    }else{
     for(const p of [story[m].title,story[m].intro,story[m].outro,...accounts[m]])
      check(includes(d,p),tag+' chapter '+m+' missing '+t(p).slice(0,30))
     if(m===2&&s.record[m]===0)check(includes(d,'You marked the raft.|你标记了救生筏|你標低咗架筏'),tag+' missed raft')
     else if(m<11)consequences[m].forEach((v,k)=>check(includes(d,v)===(k===s.record[m]),tag+' wrong choice '+m))
    }
   })
   fits(tag)
   lib.querySelector('summary').click()
   check(!lib.open,'cannot close journal')
   render('summary',11,id,true)
   check(!page.querySelector('.library44')&&!includes(page,accounts[0][2]),'rehearsal leaks story')
  }
 }
}"""

def run():
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-webgl'])
        try:
            page=browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.locator('[data-action=start]').wait_for()
            page.evaluate(SETUP)
            for width,height in [(320,568),(390,844),(844,390)]:
                page.set_viewport_size({'width':width,'height':height})
                for l in range(3):
                    page.evaluate('l=>journal44(l)',l)
                    print(width,height,['English','简体','粵語'][l],'12 openings, 11 reports, 6 endings and rehearsals OK',flush=True)
        finally:
            browser.close()
            server.shutdown()

if __name__ == '__main__':
    run()
