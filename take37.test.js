import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from './three.js'
import {World} from './world.js'
import {pick} from './picking.js?v=36'
import {fresh} from './state.js?v=36'
import {takes,actions,apply,begin,advance,ending,next,read,save,current} from './take37.js?v=37'
import {choices,story,clues,consequences} from './story.js?v=37'

test('The 38 actions exclude dialogue, give at least four seconds and keep trilingual text in budget',()=>{
 assert.equal(actions.flat().length,38)
 for(const [m,row] of takes.entries()){
  let end=0
  const ids=new Set()
  for(const e of row){
   assert.ok(e.a>=end&&e.b<=30&&e.b>e.a)
   end=e.b
   const parts=(e.line||e.note).split('|')
   assert.equal(parts.filter(Boolean).length,3)
   const sec=e.b-e.a
   if(e.line){
    assert.ok(parts[0].trim().split(/\s+/).length<=sec*3+.001,e.line)
    for(const zh of parts.slice(1))assert.ok([...zh].length<=sec*7+.001,zh)
   }else{
    assert.ok(sec>=4-.001&&!ids.has(e.id))
    ids.add(e.id)
   }
  }
  for(const entry of [story[m].intro,story[m].outro,clues[m],...choices[m],...consequences[m]])assert.equal(entry.split('|').filter(Boolean).length,3)
  assert.ok(ids.has(5)&&ids.has(7))
 }
})
test('All six conclusions follow the written choices, with zero compulsory restarts',()=>{
 const plans=[['000000000001',12],['000000000000',0],['000000000010',11],['111111111110',0],['111111111111',12],['011001000000',12]]
 for(const [result,[p,n]] of plans.entries())for(let seed=1;seed<=25;seed++){
  let s=begin(fresh(seed))
  for(let m=0;m<12;m++){
   for(const e of actions[m]){
    advance(s,(e.a+e.b)/2)
    assert.equal(e,current(s))
    if(e.id===5&&m>=n||e.type==='hold')continue
    assert.ok(apply(s,e,{side:e.id===7?+p[m]:1}))
   }
   advance(s,30)
   if(m<11)s=begin(next(s))
  }
  assert.equal(ending(s),result)
 }
 let s=begin(fresh(4))
 for(let m=0;m<12;m++){
  advance(s,108)
  assert.equal(s.t,30)
  assert.equal(Object.keys(s.done).length,actions[m].length)
  if(m<11)s=begin(next(s))
 }
 assert.equal(s.record[11],0)
 assert.equal(s.received,false)
 assert.equal(ending(s),3)
})
test('Current windows survive reload and a previous edition restarts only its active chapter',()=>{
 let raw
 globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
 const base=fresh(14),s=begin(base)
 const data={v:3,opt:{lang:2},base:[base],current:s,screen:'play',seen:[2]}
 advance(s,5);apply(s,current(s),{side:1})
 advance(s,14)
 save(data);assert.deepEqual(read(),data)
 s.edition=36;save(data)
 const old=read()
 assert.equal(old.current.t,0);assert.equal(old.screen,'intro')
 assert.equal(old.opt.lang,2);assert.deepEqual(old.seen,[2])
})
test('Walk-in shots keep every gesture on the visible object at phone and desktop aspect ratios',t=>{
 const context=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(o,k)=>o[k]||(()=>{})})
 globalThis.document={createElement:()=>({getContext:()=>context})}
 globalThis.Image=class{}
 t.after(()=>{delete globalThis.document;delete globalThis.Image})
 const issues=[]
 const r={setPixelRatio(){},setSize(){},render(a,c){a.updateMatrixWorld();c.updateMatrixWorld()}}
 globalThis.devicePixelRatio=1
 for(const [W,H] of [[320,800],[390,844],[844,390],[1280,720]]){
  globalThis.innerWidth=W;globalThis.innerHeight=H
  const w=Object.assign(Object.create(World.prototype),{c:new PerspectiveCamera(),level:1,r,frames:[]})
  for(const m of [0,3,4,8,10,11]){
   const s=begin({...fresh(147),m})
   w.load(s,{reduce:W===320||W===844,quality:1})
   let last
   for(let frame=0;frame<=300;frame++){
    advance(s,frame/10)
    const e=current(s)
    const pts=w.draw(s,e?.id,.1)
    const {position,quaternion}=w.c
    if(last){
     const d=position.distanceTo(last.pos),angle=quaternion.angleTo(last.q)
     if(d>1.21||angle>.32)issues.push(['discontinuity',W,m,frame/10,d.toFixed(2),angle.toFixed(2)])
    }
    last={pos:position.clone(),q:quaternion.clone()}
    if(e?.type!=='mesh'||frame%3)continue
    const expected=e.id===7||m===10&&e.id===5||m===3||m===8&&e.id===1?2:1
    if(pts.length!==expected)issues.push(['framing',W,m,s.t,e.id,pts.length])
    for(const p of pts){
     if(pick(w,pts,p.x,p.y)?.side!==p.side)issues.push(['occluded',W,m,s.t,e.id,p.side])
    }
   }
  }
 }
 assert.equal(issues.length,0,JSON.stringify(issues.slice(0,15)))
})
test('Optional reading mode eases between lines without slowing the response windows',async()=>{
 const {clockRate}=await import('./take37.js?v=37')
 for(const m of takes.keys()){
  const s=begin({...fresh(),m})
  for(const e of takes[m]){
   advance(s,(e.a+e.b)/2)
   assert.equal(clockRate(s,false),1)
   assert.equal(clockRate(s,true),e.line ? .65 : 1)
  }
 }
})
