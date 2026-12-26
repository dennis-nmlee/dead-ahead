import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh} from './state.js'
import {current,takes,begin,advance,apply} from './take37.js?v=37'
import {auxiliary,act39,newRun,cue39,step39,transition} from './extension39.js?v=43'
import {routeDelta,extraDelta} from './tempo40.js'
import {clips39} from './script39.js?v=39'

function run(m,delay=.95,opt={},fps=60){
 const s=newRun(begin({...fresh(4801),m}))
 const dt=1/fps,events=[],lines=new Map()
 let t=0
 for(;s.phase!=='done'&&t<100;t+=dt){
  const aux=auxiliary(s),q=aux?cue39(s):current(s)
  const pos=aux?s.extra:s.t
  if(q?.vo!=null)lines.set(q.vo,(lines.get(q.vo)||0)+dt)
  if(q?.id!=null&&q.type!=='hold'&&pos>=q.a+delay){
   events.push({id:q.id,t})
   if(aux){s.answer40=pos;act39(s,{safe:true})}
   else apply(s,q,{side:q.id===5?1:0,safe:true})
  }
  if(aux){
   step39(s,extraDelta(s,dt,opt),opt.reading)
   if(s.extra===30)transition(s)
  }else{
   advance(s,s.t+routeDelta(s,dt,opt))
   if(s.t===30)transition(s)
  }
 }
 assert.equal(s.phase,'done')
 assert.equal(Object.keys(s.done).length,takes[m].filter(q=>q.id!=null).length+1)
 for(const [i,span] of lines){
  const len=clips39[Math.floor(i/9)][i%9][1]
  assert.ok(span+dt>=Math.min(6,len),[m,i,span,len].join(' '))
 }
 return {m,t,events,lines}
}

test('Quick taps remove resolved holds across twelve chapters and preserve the closing hearing',()=>{
 const times=Array.from({length:12},(_,m)=>run(m))
 const a=times[0],b=times[1],v=times[9]
 assert.ok(a.t<45&&b.t<47&&b.t>42&&v.t>46&&v.t<53)
 assert.ok(a.t-a.events.at(-1).t<9&&b.t-b.events.at(-1).t<9)
 assert.ok(v.events[1].t-.95-v.events[0].t<12.1)
 for(const m of [0,2,6,7,9]){
  const x=times[m].events
  const i=[0,7].includes(m)?x.length-1:1
  assert.ok(x[i].t-.95-x[i-1].t<13.1)
  console.log('Chapter',m+1,'response to next prompt',(x[i].t-.95-x[i-1].t).toFixed(2))
 }
 for(const m of [2,6,9])for(const delay of [0,5.75,Infinity]){
  run(m,delay,{lang:2,useLocal:true},30)
  run(m,delay,{},30)
 }
 assert.ok(times[11].t>48&&times[11].t<56)
 console.log('Simulated at 60 Hz, 0.95s response, seconds',times.map(r=>r.t.toFixed(1)).join(' '))
})
test('No acceleration while aiming, including after restoring a checkpoint',()=>{
 for(let m=0;m<12;m++){
  const s=newRun(begin({...fresh(),m}))
  for(const q of takes[m].filter(q=>q.id!=null)){
   for(const t of [q.a+.01,q.b-.01]){
    s.t=t
    assert.equal(routeDelta(structuredClone(s),.02,{}),.02)
   }
  }
  s.extra=13
  assert.equal(extraDelta(s,.02,{}),.02)
  for(const opt of [{},{reading:true},{reduce:true}])run(m,Infinity,opt,30)
 }
})
test('A slow device or active spoken line never causes a jump to the next choice',()=>{
 for(const m of [0,1,2,6,7,9]){
  const s=newRun(begin({...fresh(),m}))
  s.t=5.2
  s.extra=5.98
  assert.equal(routeDelta(s,.1,{},true),.1)
  assert.equal(extraDelta(s,.1,{},true),.1)
  assert.equal(extraDelta(s,.85,{}),.85)
  assert.equal(extraDelta(s,.05,{reading:true}),.05)
  assert.equal(extraDelta(s,.05,{reduce:true}),.05)
 }
})
