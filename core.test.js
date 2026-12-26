// Run with node --test core.test.js. All tests run without a browser or a network.
import {sprint} from './sprint.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,begin,next,ending,merits,newSave,read,save} from './state.js'
import {starts,slot,active,hitTest,resolve,paths} from './encounters.js'
import {story,choices,clues,consequences,endings} from './story.js'
import {duration,span,stage,point,at,split,kit,city,cities,who,person,options,rand,speeds,amp} from './routes.js'
import {names} from './models.js'
import {lang,ui,graph,map} from './ui.js'

const count=story.length, districts=duration/span, events=starts.length*districts
const branches=[-1,0,1]
const times=Array.from({length:events},(_,id)=>Math.floor(id/starts.length)*span+starts[id%starts.length])
const region=(m=0,seed=378)=>begin({...fresh(seed),m})
const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps, a+' != '+b)
function translated(v){
 assert.equal(typeof v,'string')
 const words=v.split('|')
 assert.equal(words.length,3,v)
 words.forEach((part,i)=>{
  assert.ok(part.trim()&&part===lang(i,v),v)
  assert.doesNotMatch(part,/undefined|\[object Object\]|NaN|\uFFFD/)
 })
}
function rendered(html){
 assert.ok(html?.length>80)
 assert.doesNotMatch(html,/undefined|\[object Object\]|NaN|\uFFFD|\|/)
}

// Sample the live clock to measure each event's duration. This follows changes
// in focus and accessibility settings without hardcoding copies of the windows.
function encounter(s,id,u=.65,assist=false){
 const start=times[id]
 s.t=start+.125
 const intro=active(s,assist)
 assert.equal(intro?.id,id,'missing encounter #'+id+' in mission '+(s.m+1))
 const length=.125/intro.u
 assert.ok(length>0&&length<(times[id+1]??duration)-start)
 s.t=start+u*length
 const e=active(s,assist)
 assert.equal(e?.id,id)
 close(e.u,Math.min(u,1))
 return e
}
const findEvent=type=>{
 for(let m=0;m<count;m++)for(let id=0;id<events;id++){
  const s=region(m)
  if(encounter(s,id).type===type)return [s,id]
 }
 throw Error('No '+type+' event in any mission')
}
function trigger(s,id,u=.65,assist=false){
 const e=encounter(s,id,u,assist)
 return resolve(s,e,e.items[0],assist)
}
function defaultAction(s,id,assist=false){
 const e=encounter(s,id,1.0001,assist)
 return resolve(s,e,null,assist)
}

// Inputs to the simulation consist solely of the clock, tap locations, optional
// assistance and omissions. No assignment to evidence, condition, trust or choices.
function campaign({seed=4801,side=m=>m%2,lane=(m,j)=>(m+j)%2?1:-1,
                   evidence=()=>true,allMiss=false,assist=false,drop=()=>false}={}){
 let base=fresh(seed),final
 const trace=[],seen=new Set(),keys=[]
 for(let m=0;m<count;m++){
  const s=begin(base)
  assert.equal(s.m,m)
  assert.equal(s.logs.length,m)
  const moves=new Set()
  for(let id=0;id<events;id++){
   let e=encounter(s,id,.65,assist)
   const {type,j,items}=e
   moves.add(e.key); seen.add(type)
   assert.ok(e.precise)
   assert.ok(items.length>0&&items.length<=2)
   for(const item of items){
    assert.ok(names.includes(item.name),'missing model '+item.name)
    assert.ok(Math.abs(item.x)<1&&Math.abs(item.y)<1)
    if(type==='match'&&!item.label.includes('|'))assert.match(item.label,/^[A-Z0-9 :.-]+$/)
    else translated(item.label)
   }
   let target=items[0]
   if(type==='fork'){
    assert.equal(e.nav.default,0)
    assert.ok(items.every(i=>i.side!==e.nav.closed&&i.side!==0))
    target=items.find(i=>i.side===lane(m,j))
   }
   if(type==='choice')target=items.find(i=>i.side===side(m))
   if(type==='match'){
    translated(e.ref)
    translated(e.challenge)
    target=items.find(o=>lang(0,e.ref).endsWith(lang(0,o.label)))
    assert.equal(target?.side,1)
   }
   if(type==='hold'||['proof','match'].includes(type)&&!evidence(m)||allMiss||drop(m,id))target=null
   const tap=target!=null
   trace.push([m,id,e.key,e.nav.closed,tap?target.side:null])
   let answer
   if(!tap)answer=defaultAction(s,id,assist)
   else {
    answer=resolve(s,e,target,assist)
    if(type==='double'){
     assert.equal(s.partial,1)
     assert.ok(!s.done[id])
     answer=trigger(s,id,.724,assist)
    }
   }
   translated(answer[0])
   assert.ok(answer[1])
   assert.equal(s.partial,0)
   assert.equal(s.done[id],true)
   assert.equal(active(s,assist),null,'a completed target was still tappable')
   assert.ok(s.hp>=1&&s.hp<=100)
   if(type==='fork')assert.equal(s.routes[j],target?.side??0)
  }
  s.t=duration
  assert.equal(s.routes.length,districts)
  assert.equal(Object.keys(s.done).length,events)
  assert.ok(moves.size>=7)
  assert.equal(s.record.length,m+1)
  assert.equal(new Set(s.proof).size,s.proof.length)
  keys.push(moves)
  if(m===count-1)final=s
  else base=next(s)
 }
 return {final,id:ending(final),trace,seen,keys}
}

test('campaign schedule, location reuse, cast and written translations',()=>{
 assert.equal(count,12)
 assert.equal(new Set(kit).size,count)
 assert.equal(new Set(city).size,6)
 assert.equal(new Set(who).size,4)
 assert.equal(endings.length,6)
 assert.equal(districts,1)
 assert.equal(events,10)
 assert.equal(events*count,120)
 assert.equal(duration*count,6*60)
 assert.equal(new Set(names).size,names.length)
 for(let m=0;m<count;m++){
  const c=story[m]
  assert.equal(sprint[m].length*5,duration)
  sprint[m].forEach(translated)
  assert.ok(city.filter(id=>id===city[m]).length<=2)
  ;[c.title,c.intro,c.outro,...c.beats,cities[city[m]],person[who[m]],clues[m],
    ...choices[m],...consequences[m],...paths[m]].forEach(translated)
 }
 assert.equal(new Set(endings.map(e=>e.title)).size,6)
 for(const epilogue of endings){
  assert.ok(epilogue.beats.length>=3)
  ;[epilogue.title,...epilogue.beats].forEach(translated)
 }
})

test('camera position and velocity remain continuous across forks, merges and district boundaries',()=>{
 const dt=.0001
 for(let m=0;m<count;m++){
  for(let j=0;j<districts;j++){
   const begin=j*span
   assert.equal(stage(begin),j)
   assert.equal(split(begin),0)
   assert.equal(split(begin+17),1)
   for(const direction of branches){
    const center=point(m,begin+17,0)
    const branch=point(m,begin+17,direction)
    close(branch[0]-center[0],direction*amp[m])
    for(const u of [0,8,14,21,29,span]){
     const t=begin+u,p=point(m,t,direction)
     const before=point(m,t-dt,direction),after=point(m,t+dt,direction)
     if(u<=8||u>=29)assert.deepEqual(p,point(m,t,0))
     for(let axis=0;axis<3;axis++){
      const left=(p[axis]-before[axis])/dt,right=(after[axis]-p[axis])/dt
      close(left,right,.008)
      if(axis===2)close(left,-speeds[m])
     }
    }
   }
  }
  // Every geometric route, including branches normally closed by a seed.
  for(let code=0;code<3**districts;code++){
   const routes=Array.from({length:districts},(_,j)=>branches[Math.floor(code/3**j)%3])
   const state={m,routes}
   for(let j=1;j<districts;j++){
    const time=j*span
    assert.deepEqual(at(state,time),point(m,time))
    const A=at(state,time-dt),B=at(state,time+dt)
    assert.ok(Math.hypot(...A.map((v,i)=>B[i]-v))<.02)
   }
  }
 }
})

test('deterministic seeds vary closures, leave a visible alternative and respect earned access',()=>{
 for(let m=0;m<count;m++){
  const seen=new Set()
  for(let seed=0;seed<128;seed++){
   const s=region(m,seed)
   for(let j=0;j<districts;j++){
    const nav=options(s,j)
    assert.deepEqual(nav,options(structuredClone(s),j))
    assert.ok(nav.weather>=0&&nav.weather<1)
    assert.ok(branches.includes(nav.closed))
    if(!m)assert.equal(nav.closed,0)
    seen.add(nav.closed)
    const fork=encounter(s,starts.length*j+1)
    assert.equal(fork.type,'fork')
    assert.deepEqual(fork.items.map(o=>o.side),[-1,1].filter(v=>v!==nav.closed))
    if(nav.closed===1)assert.equal(options({...s,pass:true},j).closed,0)
    if(nav.closed===-1)assert.equal(options({...s,support:4},j).closed,0)
   }
  }
  assert.deepEqual(seen,new Set(m?branches:[0]))
 }
 const s=region()
 for(let seed=0;seed<200;seed++){
  const r=region(1,seed)
  r.record=[0];r.proof=[0]
  assert.equal(options(r,0).closed,0)
 }
 assert.equal(rand(-1,32),rand(0xffffffff,32))
})

test('timed offers fit within their slots in every mission, with and without assistance',()=>{
 for(let m=0;m<count;m++){
  const s=region(m)
  for(let id=0;id<events;id++){
   const start=times[id]
   s.t=start+.0001
   assert.equal(slot(s.t),id)
   assert.ok(active(s).u<.001)
   const e=encounter(s,id,.65),normal=s.t
   const long=encounter(s,id,.65,true)
   assert.equal(e.key,long.key)
   assert.ok(s.t>=normal-1e-9)
   encounter(s,id,1.0001,true)
   assert.ok(s.t<(times[id+1]??duration))
  }
 }
})

test('first chapter introduces a phone and fork before the first half minute',()=>{
 const s=region()
 assert.equal(active(s),null)
 assert.ok(starts[1]<30)
 assert.equal(encounter(s,0).items[0].name,'phone')
 const young=structuredClone(s),old=structuredClone(s)
 const fork=encounter(young,1)
 resolve(young,fork,fork.items[0])
 trigger(old,0)
 const other=encounter(old,1)
 resolve(old,other,other.items[1])
 assert.equal(young.routes[0],-1)
 assert.equal(old.routes[0],1)
 assert.equal(young.guard,1)
 assert.equal(old.focus,3)
 assert.notDeepEqual(at(young,27),at(old,27))
 assert.notEqual(encounter(young,3).key,encounter(old,3).key)
 assert.deepEqual(at(young,30),at(old,30))
})

test('tap radius, label extension, nearest hit and untouched geometry',()=>{
 const points=[{side:0,x:100,y:230},{side:1,x:188,y:230}]
 const originals=structuredClone(points)
 assert.equal(hitTest(points,100,230).dist,0)
 assert.equal(hitTest(points,145,230).side,1)
 assert.equal(hitTest(points,143,230).side,0)
 assert.equal(hitTest(points,48,230).side,0)
 assert.equal(hitTest(points,100,307).side,0)
 assert.equal(hitTest(points,100,320),undefined)
 assert.equal(hitTest(points,100,177),undefined)
 assert.equal(hitTest([],100,230),undefined)
 assert.deepEqual(points,originals)
})

test('a second tap is required, follows the new position and cannot leak into the next offer',()=>{
 const [s,id]=findEvent('double')
 const e=encounter(s,id,.46), initial=structuredClone(s)
 const first=resolve(s,e,e.items[0])
 assert.equal(first[1],'hit')
 assert.equal(s.hit,0)
 assert.equal(s.partial,1)
 assert.ok(!s.done[id])
 const nextTap=active(s)
 close(nextTap.items[0].x,-e.items[0].x)
 const abandoned=structuredClone(s)
 trigger(s,id,.68)
 assert.equal(s.hit,1)
 assert.equal(s.repair,1)
 assert.equal(s.partial,0)
 assert.equal(active(s),null)
 defaultAction(abandoned,id)
 assert.equal(abandoned.partial,0)
 assert.equal(abandoned.miss,1)
 assert.equal(abandoned.repair,0)
 assert.ok(abandoned.hp<initial.hp)
})

test('timing recognizes an early retry, a precise beat, a late miss, a near miss and assistance',()=>{
 const [s,id]=findEvent('beat')
 const late=structuredClone(s),aided=structuredClone(s)
 trigger(s,id,.17)
 assert.ok(!s.done[id])
 assert.equal(s.miss,0)
 assert.ok(!encounter(s,id,.45).good)
 assert.ok(encounter(s,id,.47).good)
 assert.ok(encounter(s,id,.86).good)
 assert.ok(!encounter(s,id,.88).good)
 trigger(s,id)
 assert.equal(s.precise,1)
 assert.equal(s.hit,1)
 trigger(late,id,.95)
 assert.equal(late.miss,1)
 assert.equal(late.hit,0)
 trigger(aided,id,.24,true)
 assert.equal(aided.hit,1)
 const near=region()
 trigger(near,0,.91)
 assert.equal(near.near,1)
 assert.equal(merits(near)[4],true)
})

test('moving targets traverse the scene, grant cover and permit a second chance after a miss',()=>{
 const s=region()
 const start=encounter(s,2,.1),end=encounter(s,2,.92)
 const early=region()
 assert.equal(trigger(early,2,.1)[1],'select')
 assert.ok(!early.done[2])
 assert.equal(early.miss,0)
 assert.equal(start.type,'move')
 assert.ok(Math.abs(end.items[0].x-start.items[0].x)>.5)
 trigger(s,2)
 const condition=s.hp
 assert.ok(s.guard>0)
 defaultAction(s,3)
 assert.equal(s.hp,condition)
 assert.equal(s.guard,0)
 defaultAction(s,6)
 assert.ok(s.hp<condition)
 assert.ok(s.detour)
 const recovery=encounter(s,8)
 assert.equal(recovery.type,'second')
 trigger(s,8)
 assert.ok(!s.detour)
 assert.ok(s.hp>=condition)
})

test('a quiet phone earns trust, answering causes an alarm, a backup unlocks a passage',()=>{
 const [wait,id]=findEvent('hold'),answered=structuredClone(wait)
 defaultAction(wait,id)
 assert.ok(wait.pass)
 assert.equal(wait.trust[who[wait.m]],1)
 trigger(answered,id)
 assert.ok(answered.alarm)
 assert.equal(answered.pass,false)
 const [chain,n]=findEvent('chain')
 trigger(chain,n)
 assert.ok(chain.link)
 const bonusId=times.findIndex((_,i)=>i>n&&i%starts.length===8)
 assert.ok(bonusId>n)
 assert.equal(encounter(chain,bonusId).type,'bonus')
 trigger(chain,bonusId)
 assert.ok(chain.pass)
 assert.equal(chain.chain,1)
})

test('replaying a chapter leaves the checkpoint and prior mission log unchanged',()=>{
 const base=fresh(777),s=begin(base)
 trigger(s,0)
 trigger(s,1)
 trigger(s,4)
 assert.equal(base.proof.length,0)
 const saved=next(s),firstRun=structuredClone(saved),replay=begin(saved)
 replay.logs[0].routes[0]=1
 replay.proof.length=0
 replay.trust[0]++
 assert.deepEqual(saved,firstRun)
 assert.equal(saved.m,1)
 assert.equal(saved.seed,777)
 assert.equal(saved.logs[0].routes[0],-1)
 assert.equal(s.logs.length,0)
 assert.deepEqual(begin(saved).routes,[])
 assert.equal(begin(saved).t,0)
 assert.equal(begin(saved).hit,0)
})

function installStorage(t){
 const db=new Map()
 function mock(key,value){
  const old=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value,configurable:true})
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key])
 }
 mock('navigator',{language:'en-US'})
 mock('matchMedia',()=>({matches:false}))
 mock('localStorage',{setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k)??null})
 return db
}
test('autosave survives a half-complete action, option changes and a full reload',t=>{
 const db=installStorage(t)
 const [s,id]=findEvent('double')
 trigger(s,id,.51)
 const data=newSave()
 data.opt.lang=2
 data.opt.music=.37
 data.current=s
 data.screen='play'
 assert.equal(save(data),true)
 assert.equal(db.size,1)
 const resumed=read()
 assert.deepEqual(resumed,data)
 assert.notEqual(resumed.current,s)
 assert.deepEqual(active(resumed.current),active(s))
 trigger(s,id,.7)
 trigger(resumed.current,id,.7)
 assert.deepEqual(resumed.current,s)
 resumed.opt.lang=1
 assert.equal(save(resumed),true)
 assert.equal(read().opt.lang,1)
 assert.deepEqual(read().current,s)
})
test('initial locale, malformed storage and blocked writes have safe fallbacks',t=>{
 const db=installStorage(t)
 for(const [locale,num] of [['en-GB',0],['zh-CN',1],['zh-Hans',1],['zh-HK',2],['zh-Hant',2],['zh-TW',2]]){
  navigator.language=locale
  assert.equal(newSave().opt.lang,num)
 }
 const d=newSave()
 save(d)
 const key=db.keys().next().value
 for(const broken of ['{','null','{}','{"v":2}','[]']){
  db.set(key,broken)
  assert.equal(read().screen,'home')
  assert.equal(read().base.length,1)
 }
 localStorage.setItem=()=>{throw new Error('quota')}
 localStorage.getItem=()=>{throw new Error('private browsing')}
 assert.equal(save(d),false)
 assert.equal(read().current,null)
})

const plans=[
 {side:m=>m===11?1:0}, // Public testimony, evidence and support.
 {side:()=>0,evidence:()=>false}, // Protect the people, miss the paperwork.
 {side:m=>m===10?1:0,evidence:m=>m!==0}, // Sealed investigation, one missing lead.
 {side:m=>m===11?0:1,evidence:()=>false}, // Too little to hold the ship.
 {side:()=>1}, // Name witnesses without support.
 {side:()=>0} // Complete evidence and protective decisions.
]
for(const [target,plan] of plans.entries()){
 test('all 120 encounters lead to “'+lang(0,endings[target].title)+'” through taps and omissions',t=>{
  installStorage(t)
  const run=campaign(plan)
  assert.equal(run.id,target)
  assert.equal(run.trace.length,120)
  assert.equal(run.final.logs.length,11)
  assert.ok(run.final.trust.every(v=>v>=0))
  assert.equal(run.final.proof.length,plan.evidence?Array.from({length:12},(_,i)=>i).filter(plan.evidence).length:12)
  const data=newSave()
  data.current=run.final
  data.seen=[run.id]
  data.screen='final'
  assert.ok(save(data))
  const restored=read()
  assert.equal(ending(restored.current),target)
  for(let l=0;l<3;l++){
   restored.opt.lang=l
   for(let part=0;part<endings[target].beats.length;part++){
    const html=ui('final',restored,restored.current,11,'home',part)
    rendered(html)
    assert.ok(html.includes(lang(l,endings[target].beats[part])))
   }
   rendered(ui('summary',restored,restored.current,11,'home'))
  }
 })
}

test('the same seed and decisions reproduce the entire run, another seed changes it',()=>{
 const first=campaign()
 assert.deepEqual(campaign(),first)
 assert.notDeepEqual(campaign({seed:71234}).trace,first.trace)
})
test('no taps and mixed accuracy all reach the last debrief and closing credits',t=>{
 installStorage(t)
 const all=campaign({allMiss:true})
 assert.deepEqual(all.final.routes,[0])
 assert.equal(all.final.proof.length,0)
 assert.equal(all.final.record[11],0)
 assert.deepEqual(all.final.record.slice(0,11),Array(11).fill(2))
 assert.ok(all.final.logs.every(v=>v.miss>0&&v.hp>=1))
 const seen=new Set(all.seen)
 const keys=Array.from({length:count},()=>new Set())
 for(let seed=0;seed<15;seed++){
  const run=campaign({seed,assist:!!(seed%2),drop:(m,id)=>rand(seed,100*m+id)<.22,
                      lane:(m,j)=>branches[(m+seed+j)%3]})
  assert.ok(endings[run.id])
  for(const type of run.seen)seen.add(type)
  run.keys.forEach((set,i)=>set.forEach(k=>keys[i].add(k)))
 }
 assert.ok(seen.size>=15)
 for(const item of ['hold','move','double','assist','shield','chain','bonus','second','favour','proof','choice','fork','beat'])assert.ok(seen.has(item),item)
 for(const set of keys){
  for(const key of ['proof','choice','route','match'])assert.ok(set.has(key))
  assert.ok(set.size>=10)
 }
 const data=newSave()
 for(let l=0;l<3;l++){
  data.opt.lang=l
  for(const mode of ['home','intro','pause','settings','review','list','debrief','summary','credits']){
   rendered(ui(mode,data,all.final,11,'home'))
  }
 }
 assert.equal((graph(all.final.routes).match(/class="track"/g)??[]).length,1)
 assert.equal((map([...all.final.logs,all.final]).match(/class="track"/g)??[]).length,12)
})

test('the reference identifies exactly one match in every language and both layouts',()=>{
 for(let m=0;m<count;m++){
  const positions=new Set()
  for(let seed=0;seed<24;seed++){
   const s=region(m,seed)
   const proofId=4
   const matchId=5
   const saved=structuredClone(s)
   trigger(saved,proofId)
   defaultAction(s,proofId)
   assert.ok(!s.proof.includes(m))
   const check=encounter(s,matchId),wrong=structuredClone(s)
   assert.equal(check.type,'match')
   const answer=check.items.find(a=>a.side===1)
   const decoy=check.items.find(a=>a.side===0)
   for(let l=0;l<3;l++){
    const ref=lang(l,check.ref)
    assert.ok(ref.endsWith(lang(l,answer.label)))
    assert.ok(!ref.endsWith(lang(l,decoy.label)))
   }
   positions.add(Math.sign(answer.x))
   assert.equal(resolve(wrong,check,decoy)[1],'miss')
   assert.deepEqual(wrong.proof,[])
   assert.equal(resolve(s,check,answer)[1],'clue')
   assert.deepEqual(s.proof,[m])
   const repeat=encounter(saved,matchId)
   resolve(saved,repeat,repeat.items.find(x=>x.side===1))
   assert.deepEqual(saved.proof,[m])
   assert.ok(saved.pass)
  }
  assert.deepEqual(positions,new Set([-1,1]))
 }
})

test('an unprotected error breaks a chain, a shield covers exactly one error',()=>{
 const s=region()
 trigger(s,0)
 assert.equal(s.streak,1)
 defaultAction(s,1)
 defaultAction(s,2)
 assert.equal(s.streak,0)
 assert.equal(s.miss,1)
 const shield=region(1),id=0 // Headlights give one charge before the early events.
 trigger(shield,id)
 assert.equal(shield.shield,true)
 const hp=shield.hp
 const offers=times.flatMap((_,k)=>{
  if(k<=id)return []
  const type=encounter(structuredClone(shield),k).type
  return ['proof','match','choice','hold','fork'].includes(type)?[]:[k]
 })
 defaultAction(shield,offers[0])
 assert.ok(!shield.shield)
 assert.equal(shield.hp,hp)
 defaultAction(shield,offers[1])
 assert.ok(shield.hp<hp)
})

test('omitting a time-limited intervention never silently promises support before the quay',t=>{
 installStorage(t)
 const data=newSave()
 for(let m=0;m<count;m++){
  const s=region(m)
  defaultAction(s,7)
  if(m<11){
   assert.equal(s.record[m],2)
   assert.equal(s.support,0)
   assert.equal(s.earned,0)
  }else assert.equal(s.record[11],0)
  for(let l=0;l<3;l++){
   data.opt.lang=l
   const card=ui('debrief',data,s,m,'home')
   rendered(card)
   if(m<11)for(const c of consequences[m])assert.ok(!card.includes(lang(l,c)))
   else assert.ok(card.includes(lang(l,consequences[m][0])))
  }
 }
})

test('with otherwise identical public filings, the third pledge changes the result',()=>{
 const few=campaign({side:m=>m<2?0:1})
 const enough=campaign({side:m=>m<3?0:1})
 assert.equal(few.id,4)
 assert.equal(enough.id,0)
 assert.equal(few.final.support,2)
 assert.equal(enough.final.support,3)
 assert.deepEqual(few.final.proof,enough.final.proof)
})

test('the observation recovery and the clerk decision independently affect the sealed ending',()=>{
 const success=campaign({side:()=>0})
 const noClerk=campaign({side:m=>m===10?1:0})
 const noCopy=campaign({side:()=>0,evidence:m=>m!==6})
 assert.equal(success.id,5)
 assert.equal(noClerk.id,2)
 assert.equal(noCopy.id,2)
 assert.deepEqual(noClerk.final.proof,success.final.proof)
 assert.equal(noCopy.final.proof.length,11)
})

test('irregular frame times, long windows and inactivity resolve all 120 events without waiting',()=>{
 for(const assist of [true,false]){
  let base=fresh(1337)
  for(let m=0;m<count;m++){
   const s=begin(base)
   let shown=null,ticks=0
   while(s.t<duration){
    s.t+=.01+.88*rand(98+m,ticks++)
    if(s.t>=duration){if(shown&&!s.done[shown.id])resolve(s,shown,null,assist);break}
    let e=active(s,assist)
    if(shown&&shown.id!==e?.id&&!s.done[shown.id]){
     resolve(s,shown,null,assist)
     e=active(s,assist)
    }
    if(e?.u>=1){
     resolve(s,e,null,assist)
     e=null
    }
    shown=e
   }
   assert.equal(Object.keys(s.done).length,events)
   assert.deepEqual(s.routes,Array(districts).fill(0))
   if(m===count-1)assert.equal(ending(s),3)
   else base=next(s)
  }
 }
})

test('linked handovers change object, reward the preceding decision and restore mid-step',()=>{
 for(let m=1;m<12;m++)for(const previous of [0,1,2]){
  const s=region(m)
  s.record[m-1]=previous
  const first=encounter(s,2,.25)
  assert.equal(first.hand.help,previous)
  resolve(s,first,first.items[0])
  const restored=JSON.parse(JSON.stringify(s))
  const second=encounter(restored,2,.65)
  assert.notEqual(first.items[0].name,second.items[0].name)
  assert.ok(first.items[0].x*second.items[0].x<0)
  resolve(restored,second,second.items[0])
  assert.equal(restored.guard,previous===0?2:0)
  assert.equal(restored.focus,previous===1?4:0)
  assert.ok(restored.done[2])
 }
})

test('a previous long mission resumes from its own chapter and keeps the earlier decisions',t=>{
 installStorage(t)
 const d=newSave(),s=begin(d.base[0])
 d.v=1;s.record[0]=1;s.routes=[1,0,-1,0,1];d.base[1]=next(s)
 d.seen=[1,3];d.opt.lang=2
 d.current=begin(d.base[1]);d.current.t=89;d.screen='play'
 save(d);const restored=read()
 assert.equal(restored.screen,'intro')
 assert.equal(restored.current.t,0)
 assert.equal(restored.current.m,1)
 assert.deepEqual(restored.current.record,[1])
 assert.deepEqual(restored.seen,d.seen)
 assert.equal(restored.opt.lang,2)
 assert.deepEqual(restored.base,d.base)
 assert.equal(restored.v,2)
})
