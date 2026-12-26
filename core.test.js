import {plan as jets,settle,shoot} from './salvo.js'
// Run with node --test core.test.js. All tests run without a browser or a network.
import {sprint} from './sprint.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,begin,next,ending,merits,newSave,read,save} from './state.js'
import {score,count as events,windowAt,caption,dilemma,cues,forks} from './rhythm.js'
import {setPiece,sway} from './chase.js'
import {PerspectiveCamera,Scene} from './three.js'
import {slot,active,hitTest,resolve,paths} from './encounters.js'
import {story,choices,clues,consequences,endings} from './story.js'
import {duration,span,stage,point,at,split,kit,city,cities,who,person,options,rand,speeds,amp} from './routes.js'
import {names} from './models.js'
import {lang,ui,graph,map} from './ui.js'

const count=story.length, districts=duration/span
const branches=[-1,0,1]
const endOf=(m,id)=>score[m].find(([,k])=>k===id)[2]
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
 const start=windowAt(s.m,id)
 s.t=start+.125
 const intro=active(s,assist)
 assert.equal(intro?.id,id,'missing encounter #'+id+' in mission '+(s.m+1))
 const length=.125/intro.u
 assert.ok(length>0&&length<endOf(s.m,id)-start)
 s.t=start+u*length
 const e=active(s,assist)
 assert.equal(e?.id,id)
 close(e.u,Math.min(u,1))
 return e
}
const findEvent=type=>{
 for(let m=0;m<count;m++)for(const [,id] of score[m]){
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
  for(const [,id] of score[m]){
   const until=windowAt(m,id)
   if(!allMiss)for(const p of jets(m,assist))if(p.end<=until&&!s.combat.resolved[p.serial])shoot(s,p)
   settle(s,until,{assist})
   let e=encounter(s,id,.65,assist)
   const {type,j,items}=e
   moves.add(e.key); seen.add(type)
   assert.ok(e.precise)
   assert.ok(items.length>0&&items.length<=3)
   for(const item of items){
    assert.ok(names.includes(item.name),'missing model '+item.name)
    if(!e.paper)assert.ok(Math.abs(item.x)<1&&Math.abs(item.y)<1)
    if(type==='match'&&!item.label.includes('|'))assert.match(item.label,/^[A-Z0-9 ×:.-]+$/)
    else translated(item.label)
   }
   let target=items[0]
   if(type==='fork'){
    assert.equal(e.nav.default,0)
    assert.ok(items.every(i=>i.side!==e.nav.closed&&i.side!==0))
    target=items.find(i=>i.side===lane(m,j))
   }
   if(type==='choice')target=items.find(i=>i.side===side(m))
   if(type==='belt'||type==='endorse')target=items.find(i=>i.side===1)
   if(type==='bend')target=items.find(i=>i.safe)
   if(type==='match'){
    if(e.ref.includes('|'))translated(e.ref)
    else assert.match(e.ref,/^[0-9]+$/)
    translated(e.challenge)
    target=items.find(o=>o.side===1)
    assert.equal(target?.side,1)
   }
   if(type==='hold'||['proof','match'].includes(type)&&!evidence(m)||allMiss||drop(m,id))target=null
   const tap=target!=null
   trace.push([m,id,e.key,e.nav.closed,tap?target.side:null])
   let answer
   if(!tap)answer=defaultAction(s,id,assist)
   else {
    answer=resolve(s,e,target,assist)
    if(type==='board'){
     for(let i=2;i>=1;i--){
      assert.ok(!s.done[id])
      const remaining=active(s,assist)
      assert.equal(remaining.items.length,i)
      answer=resolve(s,remaining,remaining.items[0],assist)
     }
    }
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
  if(!allMiss)for(const p of jets(m,assist))if(!s.combat.resolved[p.serial])shoot(s,p)
  settle(s,duration,{assist})
  assert.equal(s.combat.hits,allMiss?0:jets(m,assist).length)
  s.t=duration
  assert.equal(s.routes.length,districts)
  assert.equal(Object.keys(s.done).length,score[m].length)
  assert.ok(moves.size>=4)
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
 assert.deepEqual(score.map(row=>row.length),[9,6,4,6,6,5,5,7,5,6,6,9])
 assert.equal(events,74)
 assert.equal(new Set(score.map(row=>row.map(a=>a[1]).join(','))).size,12)
 assert.deepEqual([windowAt(0,1),windowAt(1,1)],[2.15,3.75])
 assert.equal(duration*count,6*60)
 assert.equal(new Set(names).size,names.length)
 for(let m=0;m<count;m++){
  const c=story[m]
  assert.equal(sprint[m].length,6)
  if(m)translated(cues[m])
  const ids=score[m].map(([,id])=>id)
  assert.equal(new Set(ids).size,ids.length)
  for(const id of [1,5,7])assert.ok(ids.includes(id))
  assert.ok(forks[m]<=8)
  if(ids.includes(3))assert.ok(forks[m]<=windowAt(m,3))
  assert.deepEqual(dilemma[m],[windowAt(m,7),endOf(m,7)])
  assert.ok(dilemma[m][1]-dilemma[m][0]>4)
  assert.equal(caption(m,dilemma[m][0]),4)
  assert.equal(caption(m,dilemma[m][1]),5)
  assert.deepEqual([...new Set(Array.from({length:300},(_,n)=>caption(m,n/10)))],[0,1,2,3,4,5])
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
    const fork=encounter(s,1)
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
  for(const [,id] of score[m]){
   const start=windowAt(s.m,id)
   s.t=start+.0001
   assert.equal(slot(s.t,m),id)
   assert.ok(active(s).u<.001)
   const e=encounter(s,id,.65),normal=s.t
   const long=encounter(s,id,.65,true)
   assert.equal(e.key,long.key)
   assert.ok(s.t>=normal-1e-9)
   encounter(s,id,1.0001,true)
   assert.ok(s.t<endOf(s.m,id))
  }
 }
})

test('first chapter introduces a phone and fork before the first half minute',()=>{
 const s=region()
 assert.equal(active(s),null)
 assert.ok(windowAt(0,1)<6)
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
 assert.equal(s.repair,0)
 assert.equal(s.hp,initial.hp)
 assert.equal(s.partial,0)
 assert.equal(active(s),null)
 defaultAction(abandoned,id)
 assert.equal(abandoned.partial,0)
 assert.equal(abandoned.miss,1)
 assert.equal(abandoned.repair,0)
 assert.equal(abandoned.hp,initial.hp) // a missed text does not damage the phone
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
 assert.equal(s.guard,0) // cover protects against the stop
 defaultAction(s,0)
 assert.equal(s.hp,condition) // voicemail costs no physical damage
 assert.ok(s.detour)
 const recovery=encounter(s,8)
 assert.equal(recovery.type,'second')
 trigger(s,8)
 assert.ok(!s.detour)
 assert.ok(s.hp>=condition)
})

test('a quiet phone earns trust, answering causes an alarm, a shooting streak earns cover',()=>{
 const [wait,id]=findEvent('hold'),answered=structuredClone(wait)
 defaultAction(wait,id)
 assert.ok(wait.pass)
 assert.equal(wait.trust[who[wait.m]],1)
 trigger(answered,id)
 assert.ok(answered.alarm)
 assert.equal(answered.pass,false)
 const chain=region(2)
 for(const p of jets(chain.m).slice(0,6))shoot(chain,p)
 assert.equal(chain.guard,1)
 assert.equal(chain.combat.best,6)
 assert.equal(chain.hp,87)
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

const balanced=m=>[1,2,5].includes(m)?1:0
const plans=[
 {side:m=>m===11?1:0}, // Public testimony, evidence and support.
 {side:()=>0,evidence:()=>false}, // Protect the people, miss the paperwork.
 {side:m=>m===10?1:0,evidence:m=>m!==0}, // Sealed investigation, one missing lead.
 {side:m=>m===11?0:1,evidence:()=>false}, // Too little to hold the ship.
 {side:()=>1}, // Name witnesses without support.
 {side:balanced} // Complete exhibits, three supplementary records and protected witnesses.
]
for(const [target,plan] of plans.entries()){
 test('all 74 encounters lead to “'+lang(0,endings[target].title)+'” through taps and omissions',t=>{
  installStorage(t)
  const run=campaign(plan)
  assert.equal(run.id,target)
  assert.equal(run.trace.length,events)
  assert.equal(run.final.support,run.final.record.slice(0,11).filter(r=>r===0).length)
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
    if(!part&&[1,3].includes(target)){
     // Both of these runs deliberately collected no exhibits. The first
     // card now reports the actual shortfall even when the title is shared.
     assert.equal(restored.current.proof.length,0)
     assert.ok(html.includes(['only 0 of the five exhibits','只核实了0份','淨係驗到0份'][l]))
    }else assert.ok(html.includes(lang(l,endings[target].beats[part])))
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
 for(const item of ['hold','move','double','assist','shield','second','proof','bend','gate','align','fall','board','belt','choice','fork','beat'])assert.ok(seen.has(item),item)
 for(const set of keys){
  for(const key of ['choice','route','match'])assert.ok(set.has(key))
  assert.ok(set.size>=4)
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

test('each inspection has one valid answer across languages, paper layouts and seeded flips',()=>{
 for(let m=0;m<count;m++){
  const positions=new Set()
  for(let seed=0;seed<24;seed++){
   const s=region(m,seed)
   const check=encounter(s,5)
   assert.equal(check.type,'match')
   assert.equal(!!check.paper,[0,3,5,7,9,10].includes(m))
   const answer=check.items.find(a=>a.side===1)
   assert.equal(check.items.filter(a=>a.side===1).length,1)
   for(let l=0;l<3;l++){
    const ref=lang(l,check.ref)
    assert.deepEqual(check.items.filter(item=>ref.endsWith(lang(l,item.label))),[answer])
   }
   positions.add(check.items.indexOf(answer))
   for(const decoy of check.items.filter(o=>!o.side)){
    const wrong=structuredClone(s)
    assert.equal(resolve(wrong,check,decoy)[1],'miss')
    assert.deepEqual(wrong.proof,[])
   }
   resolve(s,check,answer)
   assert.deepEqual(s.proof,[m])
   assert.ok(s.pass)
   if(windowAt(m,4)>windowAt(m,5)){
    trigger(s,4)
    assert.deepEqual(s.proof,[m])
   }
  }
  // The fare line and the chronological audit trail have fixed row order.
  if(m===5||m===10)assert.deepEqual(positions,new Set([m===5?0:1]))
  else assert.deepEqual(positions,new Set([0,1]))
 }
})

test('an unverified source can rescue a missed inspection but is never counted twice',()=>{
 for(let m=0;m<count;m++){
  const saved=region(m),missing=region(m)
  const order=score[m].map(a=>a[1]).filter(id=>[4,5,8].includes(id))
  for(const id of order){
   if(id===5){
    defaultAction(saved,id)
    defaultAction(missing,id)
   }else if(id===4){
    trigger(saved,id)
    defaultAction(missing,id)
    if(m>=3&&windowAt(m,4)<windowAt(m,5)){
     assert.ok(saved.source)
     assert.deepEqual(saved.proof,[])
    }
   }else{
    for(const s of [saved,missing]){
     const e=encounter(s,id)
     if(s===missing&&e.type==='proof'){defaultAction(s,id);continue}
     trigger(s,id)
     if(e.type==='double')trigger(s,id,.8)
    }
   }
  }
  assert.deepEqual(missing.proof,[])
  if(windowAt(m,8)!=null||windowAt(m,5)<windowAt(m,4))assert.deepEqual(saved.proof,[m],'recovery '+(m+1))
  else assert.deepEqual(saved.proof,[])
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
 shield.m=2 // Carry the earned shield into a flight for this damage check.
 const hp=shield.hp
 settle(shield,jets(shield.m)[0].end)
 assert.ok(!shield.shield)
 assert.equal(shield.hp,hp)
 settle(shield,jets(shield.m)[2].end)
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
 const success=campaign({side:balanced})
 const noClerk=campaign({side:m=>m===10?1:balanced(m)})
 const noCopy=campaign({side:balanced,evidence:m=>m!==6})
 const twoExtras=campaign({side:m=>[1,2].includes(m)?1:0})
 const allLeft=campaign({side:()=>0})
 assert.equal(twoExtras.id,2)
 assert.equal(allLeft.id,2)
 assert.ok(success.final.trust.every(t=>t>=2))
 assert.equal(success.id,5)
 assert.equal(noClerk.id,2)
 assert.equal(noCopy.id,2)
 assert.deepEqual(noClerk.final.proof,success.final.proof)
 assert.equal(noCopy.final.proof.length,11)
})

test('irregular frame times, long windows and inactivity resolve all 74 events without waiting',()=>{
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
   assert.equal(Object.keys(s.done).length,score[m].length)
   assert.deepEqual(s.routes,Array(districts).fill(0))
   if(m===count-1)assert.equal(ending(s),3)
   else base=next(s)
  }
 }
})

test('linked handovers change object, reward the preceding decision and restore mid-step',()=>{
 for(let m=1;m<12;m++)for(const previous of [0,1,2]){
  if(windowAt(m,9)==null||m===9)continue
  const s=region(m)
  s.record[m-1]=previous
  const first=encounter(s,9,.25)
  assert.equal(first.hand.help,previous)
  resolve(s,first,first.items[0])
  const restored=JSON.parse(JSON.stringify(s))
  const second=encounter(restored,9,.65)
  assert.notEqual(first.items[0].name,second.items[0].name)
  assert.ok(first.items[0].x*second.items[0].x<0)
  resolve(restored,second,second.items[0])
  assert.equal(restored.guard,previous===0?2:0)
  assert.equal(restored.focus,previous===1?4:0)
  assert.ok(restored.done[9])
 }
})

for(const version of [1,2])test('a v'+version+' mission resumes at its chapter and keeps earlier decisions',t=>{
 installStorage(t)
 const d=newSave(),s=begin(d.base[0])
 d.v=version;s.record[0]=1;s.routes=version===1?[1,0,-1,0,1]:[1];d.base[1]=next(s)
 d.seen=[1,3];d.opt.lang=2
 d.current=begin(d.base[1]);d.current.t=version===1?89:19;d.screen='play'
 save(d);const restored=read()
 assert.equal(restored.screen,'intro')
 assert.equal(restored.current.t,0)
 assert.equal(restored.current.m,1)
 assert.deepEqual(restored.current.record,[1])
 assert.deepEqual(restored.seen,d.seen)
 assert.equal(restored.opt.lang,2)
 assert.deepEqual(restored.base,d.base)
 assert.equal(restored.v,3)
})

test('falling train cases cross opposite ways as they drop',()=>{
 const s=region(4)
 for(const id of [10,11]){
  const a=encounter(s,id,.05),b=encounter(s,id,.83)
  assert.equal(a.type,'fall')
  assert.ok(b.items[0].y<a.items[0].y)
  assert.equal(Math.sign(b.items[0].x-a.items[0].x),id===10?-1:1)
  trigger(s,id)
  assert.ok(s.done[id])
 }
 assert.equal(s.hit,2)
})

test('conveyor swaps the yellow case and bag, and penalizes the decoy',()=>{
 for(const id of [0,10]){
  const s=region(6),wrong=region(6),e=encounter(s,id)
  assert.equal(e.type,'belt')
  const a=e.items.find(item=>item.side===1)
  const b=e.items.find(item=>item.side===0)
  assert.equal(a.name,'case')
  assert.equal(b.name,'bag')
  assert.equal(e.items.indexOf(a),id===0?0:1)
  resolve(s,e,a)
  const trap=encounter(wrong,id)
  resolve(wrong,trap,b)
  assert.equal(s.hit,1)
  assert.equal(s.cases,1)
  assert.equal(s.pickup.side,1)
  assert.equal(wrong.pickup.side,0)
  assert.equal(wrong.miss,1)
  assert.ok(s.hp>wrong.hp)
 }
})

test('every hairpin has exactly one open side, with a smooth return to centre',()=>{
 for(let seed=0;seed<20;seed++){
  const s=region(7,seed)
  let previous
  for(const id of [10,11,12,13]){
   const e=encounter(s,id)
   assert.equal(e.type,'bend')
   const open=e.items.filter(i=>i.safe)
   assert.equal(open.length,1)
   if(id===11)assert.equal(open[0].side,-previous)
   const crash=region(7,seed),collision=encounter(crash,id)
   const hp=crash.hp
   resolve(crash,collision,collision.items.find(i=>!i.safe))
   assert.ok(crash.hp<hp)
   resolve(s,e,open[0])
   previous=open[0].side
   assert.equal(s.swerve.side,previous)
   close(sway(s),0)
   s.t+=.54
   assert.equal(Math.sign(sway(s)),previous)
   s.t+=1.18
   close(sway(s),0)
  }
  assert.equal(s.hit,4)
  assert.equal(s.bends,4)
 }
})

test('both buses can board all passengers in any order and resume halfway',()=>{
 const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
 for(const order of orders){
  let s=region(8)
  for(const id of [6,10]){
   for(const [i,side] of order.entries()){
    const e=encounter(s,id,.24+i*.23)
    assert.equal(e.type,'board')
    assert.equal(e.items.length,3-i)
    for(const prev of order.slice(0,i))assert.ok(!e.items.some(o=>o.side===prev))
    resolve(s,e,e.items.find(o=>o.side===side))
    assert.equal(!!s.done[id],i===2)
    s=JSON.parse(JSON.stringify(s))
   }
   assert.equal(active(s),null)
  }
  assert.equal(s.passengers,6)
  assert.equal(s.hit,2)
 }
 const s=region(8)
 trigger(s,6)
 defaultAction(s,6)
 assert.equal(s.done[6],true)
 assert.equal(encounter(s,10).items.length,3)
})

test('five final gates are playable, mirror with route choice and never block progress',()=>{
 const main=region(11),right=region(11),miss=region(11)
 right.routes=[1]
 for(const id of [10,11,12,13,14]){
  const a=encounter(main,id),b=encounter(right,id)
  assert.equal(a.type,'gate')
  assert.equal(a.items.length,1)
  assert.equal(a.items[0].side,-b.items[0].side)
  resolve(main,a,a.items[0])
  resolve(right,b,b.items[0])
  defaultAction(miss,id)
  assert.equal(miss.lift.side,a.items[0].side)
  assert.ok(miss.done[id]&&right.done[id]&&main.done[id])
 }
 assert.equal(main.gates,5)
 assert.equal(miss.forced,5)
 assert.equal(main.hit,5)
 assert.equal(miss.miss,5)
 assert.ok(miss.hp<main.hp)
 assert.equal(encounter(miss,7).type,'choice')
})

test('3D gate, bend and conveyor targets project inside the playable mobile area',t=>{
 const dims=['innerWidth','innerHeight']
 const saved=dims.map(k=>Object.getOwnPropertyDescriptor(globalThis,k))
 t.after(()=>dims.forEach((k,i)=>saved[i]?Object.defineProperty(globalThis,k,saved[i]):delete globalThis[k]))
 for(const [width,height] of [[320,568],[390,844],[844,390]]){
  globalThis.innerWidth=width
  globalThis.innerHeight=height
  const c=new PerspectiveCamera(width/height<.82?77:58,width/height,.055,500)
  c.position.y=1.7
  c.lookAt(0,1.6,-1)
  c.updateMatrixWorld()
  for(const [m,ids] of [[6,[0,10]],[7,[10,11,12,13]],[11,[10,11,12,13,14]]]){
   const world={scene:new Scene(),c,opt:{reduce:false}}
   const s=region(m)
   for(const id of ids){
    for(const u of [.01,.32,.67,.96]){
     const e=encounter(s,id,u)
     const pts=setPiece(world,s,e.items,.016)
     assert.equal(pts.length,e.items.length)
     for(const p of pts){
      assert.ok(p.x>width*.1&&p.x<width*.9)
      assert.ok(p.y>height*.27&&p.y<height*.69)
      assert.equal(hitTest(pts,p.x,p.y).side,p.side)
     }
     if(pts.length===2)assert.ok(Math.abs(pts[0].x-pts[1].x)>90)
    }
    s.t+=.81
    assert.equal(setPiece(world,s,[],.016),null)
   }
  }
 }
})

test('each displayed route benefit agrees with its actual protection or time bonus',()=>{
 const leftEffects=new Set()
 for(let m=0;m<count;m++){
  for(const side of [-1,1]){
   const s=region(m)
   // Supplying this prior chapter history leaves both lanes open.
   if(m){s.record[m-1]=0;s.proof.push(m-1)}
   const e=encounter(s,1)
   const item=e.items.find(i=>i.side===side)
   const guard=lang(0,item.label).includes('Shield')
   if(side===-1)leftEffects.add(guard)
   resolve(s,e,item)
   assert.equal(s.guard,guard?1:0)
   assert.equal(s.focus,guard?0:3)
  }
 }
 assert.equal(leftEffects.size,2)
})

test('the preceding pledge, record or missed call carries into the next stage with any damage',()=>{
 for(let m=0;m<11;m++){
  for(const agreement of [0,1,2]){
   const s=region(m),e=encounter(s,7)
   resolve(s,e,e.items.find(i=>i.side===agreement)??null)
   settle(s,30)
   if([2,6,9].includes(m))assert.ok(s.hp<85)
   else assert.equal(s.hp,85)
   const start=begin(next(s))
   assert.equal(start.shield,agreement===0)
   assert.equal(start.focus,agreement===1?2:0)
   assert.equal(start.hp,s.hp)
   assert.equal(start.support,agreement===0?1:0)
  }
 }
})

test('paper hits respect the printed row boundary, including edges, and ignore gaps',()=>{
 const rows=[0,1,2].map(side=>({
  side,x:172,y:220+side*60,box:{left:20,right:324,top:196+side*60,bottom:244+side*60}
 }))
 for(const row of rows){
  for(const x of [20,172,324])for(const y of [row.box.top,row.y,row.box.bottom]){
   assert.equal(hitTest(rows,x,y).side,row.side)
  }
  assert.equal(hitTest(rows,row.x,row.box.bottom+1),undefined)
  assert.equal(hitTest(rows,19,row.y),undefined)
 }
})

test('decisions change sides and each immediate reply is available in all languages',async()=>{
 const {replies}=await import('./sprint.js')
 const locations=new Set()
 for(let m=0;m<11;m++){
   const s=region(m),e=encounter(s,7)
   assert.deepEqual(e.items.map(i=>Math.sign(i.x)),[-1,1])
   locations.add(e.items[0].side)
   for(const item of e.items){
    const copy=structuredClone(s)
    resolve(copy,e,item)
    assert.equal(copy.record[m],item.side)
    translated(replies[m][item.side])
    assert.equal(choices[m][item.side],item.label)
   }
 }
 assert.equal(locations.size,2)
})

test('retrieving a missed inspection spends kit, a first-pass match does not',()=>{
 const s=region(5)
 const check=encounter(s,5),wrong=structuredClone(s)
 resolve(wrong,check,check.items.find(i=>!i.side))
 resolve(s,check,check.items.find(i=>i.side))
 const e=encounter(wrong,8)
 assert.equal(e.key,'salvage')
 const initial=wrong.hp
 resolve(wrong,e,e.items[0])
 assert.equal(wrong.hp,initial-5)
 assert.equal(s.hp,initial)
 assert.deepEqual(wrong.proof,s.proof)
})

test('an already-earned rare ending stays available in an old summary',t=>{
 installStorage(t)
 const d=newSave()
 d.v=2;d.current=campaign({side:()=>0}).final
 d.seen=[5];d.screen='summary'
 save(d)
 assert.equal(ending(read().current),5)
})

test('helping five passengers earns one emergency lift at the ferry',()=>{
 const assisted=region(8)
 for(const [id,amount] of [[6,3],[10,2]]){
  for(let i=0;i<amount;i++)trigger(assisted,id,.23+i*.19)
  if(!assisted.done[id])defaultAction(assisted,id)
 }
 const checkpoint=next(assisted)
 assert.equal(checkpoint.logs[0].passengers,5)
 const final=region(11)
 final.logs[8]=checkpoint.logs[0]
 const hp=final.hp
 assert.equal(defaultAction(final,10)[1],'gate')
 assert.ok(final.welder)
 assert.equal(final.hp,hp)
 defaultAction(final,11)
 assert.equal(final.hp,hp-9)
})

test('the two runway lights pull opposite ways and both are needed for cover',()=>{
 for(const d of [-1,0,1]){
  const s=region(9)
  s.routes=[d]
  trigger(s,10)
  assert.equal(s.guard,0)
  const first=s.bank.side
  trigger(s,11)
  assert.equal(s.bank.side,-first)
  assert.equal(s.guard,1)
  const other=region(9)
  defaultAction(other,10)
  trigger(other,11)
  assert.equal(other.guard,0)
 }
})
test('the audit signature prompt follows the confidentiality decision',()=>{
 for(const side of [0,1]){
  const s=region(10)
  const clue=encounter(s,5)
  resolve(s,clue,clue.items.find(i=>i.side===1))
  const decision=encounter(s,7)
  resolve(s,decision,decision.items.find(i=>i.side===side))
  const e=encounter(s,8)
  assert.equal(e.type,'endorse')
  const who=e.items.find(i=>i.side===1)
  assert.equal(lang(0,who.label),side?'Irena':'Eno')
  resolve(s,e,who)
  assert.equal(s.guard,1)
 }
})

test('both train paths offer the seal, but only replacement proof costs kit',()=>{
 for(const valid of [true,false]){
  const s=region(4),scan=encounter(s,5)
  resolve(s,scan,scan.items.find(item=>!!item.side===valid))
  const hp=s.hp,seal=encounter(s,8)
  assert.equal(seal.items[0].name,'case')
  assert.equal(seal.items[0].label,'Break the seal|拆开封条|拆封')
  assert.equal(seal.key,valid?'unseal':'salvage')
  resolve(s,seal,seal.items[0])
  assert.deepEqual(s.proof,[4])
  assert.equal(hp-s.hp,valid?0:5)
 }
})
