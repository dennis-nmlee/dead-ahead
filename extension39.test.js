import {test} from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {fresh} from './state.js'
import {who} from './routes.js'
import {actions,advance,apply,begin,ending,next,read,save} from './take37.js'
import {speed} from './narration38.js'
import {extraWords,clips39} from './script39.js'
import {followups} from './lines39.js'
import {
 act39,atlas,auxiliary,cue39,elapsed,flights,hearing,newRun,restoreShot,review39,step39,transition
} from './extension39.js'

const chapters=Array.from({length:12},(_,i)=>i)
const airborne=m=>[2,6,9].includes(m)
const base=m=>({...fresh(39),m,record:Array(m).fill(2),logs:Array.from({length:m},()=>({}))})
const shot=m=>{
 const s=newRun(begin(base(m)))
 if(!airborne(m)){
  s.t=30
  assert.equal(transition(s),false)
 }
 return s
}
function translated(text){
 const parts=text.split('|')
 assert.equal(parts.length,3,text)
 assert.match(parts[0],/[a-z]/i)
 for(const zh of parts.slice(1))assert.match(zh,/\p{Script=Han}/u)
 assert.doesNotMatch(text,/�|undefined/)
}

test('Every chapter has one translated intervention and a complete 30-second script',()=>{
 assert.deepEqual(flights,[2,6,9])
 assert.deepEqual(Object.keys(followups).map(Number),[0,1,3,4,5,7,8,10])
 assert.deepEqual(atlas,[0,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1])
 const voices=[]
 for(const m of chapters){
  const s=shot(m)
  const line=at=>{
   const q=cue39({...s,extra:at})
   assert.equal(q.a,at)
   assert.ok(q.b>at&&q.b<=30)
   assert.equal(q.id,undefined)
   translated(q.title)
   translated(q.text)
   if(q.vo!=null){
    assert.equal(q.text,extraWords[q.vo])
    const [,length]=clips39[Math.floor(q.vo/9)][q.vo%9]
    assert.ok(speed(length,q.b-q.a)<=1.125,q.text)
    voices.push(q.vo)
   }
   return q
  }
  const opening=line(0),setup=[0,1,3,4,5,7,8,10].includes(m)?null:line(6),q=cue39({...s,extra:13})
  assert.equal(opening.b,6)
  assert.equal(setup?.b??6,q.a)
  assert.equal(q.id,20)
  assert.ok([0,1,3,4,5,7,8,10].includes(m)?q.a===6:q.a>=8&&q.a<=12)
  assert.equal(q.b,airborne(m)?17:m===11?18:18.5)
  assert.equal(q.type,airborne(m)?'mesh':'detail')
  assert.equal(q.text,undefined)
  translated(q.note)
  assert.equal(cue39({...s,extra:q.a}).id,20)
  assert.equal(cue39({...s,extra:q.b-.001}).id,20)
  assert.equal(cue39({...s,extra:q.b}).id,undefined)
  const row=m===11?hearing:followups[m]
  if(row){
   assert.equal(q.title,row.title)
   if(setup&&m!==11)assert.equal(setup.text,row.setup)
   assert.equal(q.note,row.action)
   assert.deepEqual(q.options,row.options)
   assert.equal(q.options.length,[0,5].includes(m)?1:m===10?3:2)
   q.options.forEach(translated)
  }else assert.equal(q.options,undefined)
  const result=cue39({...s,extra:q.b})
  assert.equal(result.b,m===9?19.6:airborne(m)?20.9:m===11?19.8:24.6)
  const exit=line(result.b)
  if(m===11){
   assert.equal(exit.b,25.2)
   assert.equal(line(exit.b).b,30)
  }else{
   assert.equal(exit.b,30)
   if(row)assert.equal(exit.text,row.missExit||row.exit)
  }
 }
 assert.deepEqual(voices,Array.from({length:18},(_,i)=>i))
 assert.equal(extraWords.length,voices.length)
 assert.deepEqual(clips39.map(row=>row.length),[9,9])
 for(const [i,clips] of clips39.entries()){
  // The two English narration tracks are 80 kbit/s.
  const seconds=statSync(new URL('./chapter39-'+i+'.mp3',import.meta.url)).size/10000
  let end=-1
  for(const [offset,length] of clips){
   assert.ok(offset>end&&length>0)
   end=offset+length
   assert.ok(end<=seconds)
  }
 }
})

test('The same answer is correct in all three languages, and the follow-up leaves time for the exit',()=>{
 const answers={1:[/Train/,/火车/,/火車/],3:[/Parcel/,/包裹/,/包裹/],
  4:[/Backed/,/有底板/,/有底板/],7:[/^Ostra →/,/^奥斯特拉 →/,/^奧斯特拉 →/],11:[/36/,/36/,/36/]}
 for(const [key,patterns] of Object.entries(answers)){
  const q=cue39({...shot(+key),extra:13})
  for(const [i,pattern] of patterns.entries()){
   assert.match(q.options[0].split('|')[i],pattern)
   assert.doesNotMatch(q.options[1].split('|')[i],pattern)
  }
 }
 for(const key of Object.keys(followups)){
  for(const [tap,exit] of [[13,20.8],[16,23],[18.4,24.6]]){
   const s=shot(+key)
   step39(s,tap)
   assert.equal(cue39(s).id,20)
   assert.ok(act39(s,{safe:true}))
   assert.equal(cue39(s).b,exit)
   assert.equal(cue39({...s,extra:exit-.001}).text,followups[key].success)
   assert.equal(cue39({...s,extra:exit}).text,followups[key].exit)
  }
 }
})

test('Reading mode slows dialogue only, keeping the ferry and all input windows in real time',()=>{
 for(const m of chapters){
  const s=shot(m)
  step39(s,1,true)
  assert.equal(s.extra,m===11?1:.78)
  s.extra=13
  step39(s,1,true)
  assert.equal(s.extra,14)
  assert.equal(s.t,airborne(m)?0:30)
 }
})

for(const m of chapters)test('Chapter '+(m+1)+' handles a hit, wrong answer, timeout and skipped frame exactly once',()=>{
 const responses=new Set()
 for(const method of ['hit','wrong','timeout','skip']){
  const s=shot(m),ok=method==='hit'
  s.record=[1,0,1]
  s.proof=[0,2]
  s.done[5]=true
  s.at[5]=14
  assert.deepEqual(review39(s),[])
  const {b}=cue39({...s,extra:13})
  if(method==='skip')step39(s,b+.25)
  else if(method==='timeout'){
   step39(s,b-.25)
   assert.equal(s.done[20],undefined)
   step39(s,.25,true)
   assert.equal(s.extra,b)
  }else{
   step39(s,13)
   assert.equal(act39(s,{safe:ok}),ok)
  }
  assert.equal(s.done[20],true)
  assert.equal(s.followed,ok)
  assert.equal(s.at[20],ok?13:undefined)
  assert.equal(s.hit,+ok)
  assert.equal(s.miss,+!ok)
  assert.equal(s.guard,ok&&airborne(m)?1:0)
  assert.equal(s.hp,ok&&[1,4,5,7,11].includes(m)?89:85)
  const trust=[0,0,0,0]
  if(ok&&[0,3,8,10].includes(m))trust[who[m]]++
  assert.deepEqual(s.trust,trust)
  assert.equal(s.at[5],14)
  assert.deepEqual(s.record,[1,0,1])
  assert.deepEqual(s.proof,[0,2])
  const result=cue39(s).text,row=m===11?hearing:followups[m]
  translated(result)
  if(row)assert.equal(result,ok?row.success:row.miss)
  responses.add(result)
  const before=structuredClone(s)
  assert.equal(act39(s,{safe:!ok}),false)
  assert.deepEqual(s,before)
  step39(s,55)
  assert.deepEqual(s,{...before,extra:30})
  const transcript=review39(s)
  assert.equal(transcript.length,m===11?5:4)
  assert.equal(transcript[2],result)
  assert.equal(new Set(transcript).size,transcript.length)
 }
 assert.equal(responses.size,2)
})

test('Legacy saves do not replay a completed approach or skip a pending follow-up',()=>{
 restoreShot(null,'home')
 for(const m of chapters){
  const intro=begin(base(m))
  restoreShot(intro,'intro')
  assert.deepEqual(intro,newRun(begin(base(m))))
  const playing=begin(base(m))
  playing.t=14
  playing.at[5]=12
  restoreShot(playing,'play')
  assert.equal(playing.phase,'route')
  assert.equal(playing.at[5],12)
  assert.equal(elapsed(playing),airborne(m)?44:14)
  playing.t=30
  assert.equal(transition(playing),airborne(m))
  assert.equal(playing.phase,airborne(m)?'done':'tail')
  for(const screen of ['debrief','final','summary']){
   const done=begin(base(m))
   done.t=30
   restoreShot(done,screen)
   assert.equal(done.phase,'done')
   assert.equal(elapsed(done),60)
  }
 }
})

test('Saved chapters resume before and after input and play exactly two shots in order',t=>{
 let raw
 globalThis.localStorage={getItem:()=>raw,setItem:(key,value)=>{raw=value}}
 t.after(()=>{delete globalThis.localStorage})
 function reload(s){
  const data={v:3,opt:{lang:2},base:Array.from({length:s.m+1},(_,m)=>base(m)),current:s,screen:'play',seen:[]}
  assert.ok(save(data))
  const d=read()
  restoreShot(d.current,d.screen)
  assert.deepEqual(d,data)
  return d.current
 }
 for(const m of chapters){
  let s=newRun(begin(base(m)))
  const phases=airborne(m)?['lead','route']:['route','tail']
  for(const [i,phase] of phases.entries()){
   assert.equal(s.phase,phase)
   assert.equal(auxiliary(s),phase!=='route')
   assert.equal(elapsed(s),30*i)
   if(auxiliary(s)){
    step39(s,13)
    s=reload(s)
    assert.equal(cue39(s).id,20)
    assert.ok(act39(s,{safe:true}))
    s=reload(s)
    assert.equal(cue39(s).id,undefined)
    assert.equal(act39(s,{safe:true}),false)
    step39(s,17)
   }else{
    advance(s,13)
    s=reload(s)
    advance(s,30)
   }
   assert.equal(elapsed(s),30*(i+1))
   assert.equal(transition(s),i===1)
  }
  assert.equal(s.phase,'done')
  assert.equal(auxiliary(s),false)
  assert.equal(s.at[20],13)
 }
})

test('The fare and Pilar’s message can restore one missing carbon and turn a borderline public claim',()=>{
 assert.match(hearing.options[0],/^36\s/)
 assert.match(hearing.options[1],/^4,000\s/)
 for(const photo of [false,true])for(const message of [false,true])for(const fare of [false,true]){
  const pilar=newRun(begin(base(5)))
  const paper=actions[5].find(e=>e.id===5)
  advance(pilar,13)
  apply(pilar,paper,photo?{side:1}:null)
  advance(pilar,30)
  transition(pilar)
  step39(pilar,13)
  act39(pilar,{safe:message})
  const campaign=next(pilar)
  // main.finish stores each follow-up on the chapter log.
  campaign.logs.at(-1).annex=pilar.followed
  const s=shot(11)
  s.logs=campaign.logs
  s.proof=[0,1,2,3,...campaign.proof]
  s.record=[1,1,1,1,1,0,0,0,0,0,0,1]
  s.support=3
  s.hp=99
  step39(s,13)
  act39(s,{safe:fare})
  const restored=!photo&&message&&fare
  assert.equal(!!s.restored,restored)
  assert.equal(s.proof.filter(i=>i===5).length,+(photo||restored))
  assert.equal(s.hp,fare?100:99)
  assert.equal(ending(s),photo||restored?0:3)
  assert.equal(act39(s,{safe:true}),false)
  assert.equal(s.proof.length,photo||restored?5:4)
 }
})

test('A receipt marked during the voice line counts once after a stalled frame',()=>{
 for(const mark of [0,1]){
  const s=shot(11)
  step39(s,7)
  s.mark43=mark
  const hits=s.hit,miss=s.miss
  step39(s,12)
  assert.ok(s.done[20])
  assert.equal(s.answer40,12)
  assert.equal(s.hit,hits+(1-mark))
  assert.equal(s.miss,miss+mark)
  assert.equal(act39(s,{safe:true}),false)
 }
})
