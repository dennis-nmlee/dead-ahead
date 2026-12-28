import {test} from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {words} from './words38.js'
import {times38} from './timings38.js'
import {takes} from './take37.js'
import {endings} from './story.js'
import {createNarration,speed} from './narration38.js'

test('All 73 regions are separated, translated and fit before the next cue',()=>{
 assert.equal(words.length,takes.length+1)
 assert.equal(words.flat().length,73)
 assert.equal(words.at(-1).length,endings.length)
 for(const [m,row] of words.entries()){
  const marks=times38[m]
  assert.equal(row.length,marks.length)
  const bytes=statSync(new URL('./voice38-'+String(m).padStart(2,'0')+'.mp3',import.meta.url)).size
  let prev=-1
  for(const [i,[offset,length]] of marks.entries()){
   const variants=row[i].split('|')
   assert.equal(variants.length,3)
   assert.ok(variants.every(t=>t.trim()))
   assert.ok(length>1&&offset>prev)
   prev=offset+length
   assert.ok(prev<bytes/10000)
  }
  if(m===takes.length)continue
  const live=takes[m].filter(b=>b.line)
  assert.equal(live.length,row.length-2)
  for(const [i,beat] of live.entries()){
   const length=marks[i+1][1],span=beat.b-beat.a
   assert.ok(speed(length,span)<=1.09, [m,i])
   assert.ok(length/speed(length,span)<span-.08)
  }
 }
})

const flush=()=>new Promise(resolve=>setImmediate(resolve))
function mock(t,overrides={},native={}){
 const opt={voice:.9,narration:true,mute:false,lang:0,useLocal:true,...overrides}
 const ducks=[],played=[],names=[]
 globalThis.document={hidden:false}
 const gain={setValueAtTime(){},linearRampToValueAtTime(){}}
 const ctx={currentTime:0,createGain:()=>({gain,connect(){},disconnect(){}}),
  decodeAudioData:async b=>b,createBufferSource:()=>({
   playbackRate:{},connect(){},disconnect(){},stop(){this.stopped=true},
   start(...p){played.push({node:this,p})}
  })}
 globalThis.fetch=async name=>{names.push(name);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}}
 t.after(()=>{delete globalThis.document})
 const narrator=createNarration({voiceBus:()=>({ctx}),speaking:v=>ducks.push(v)},opt,()=>{},
  {refresh(){},stop(){},available:()=>false,...native})
 return {narrator,opt,ducks,played,names}
}
test('Cancelling a pending decode cannot start a stale clip. A boundary releases ducking',async t=>{
 const {narrator:n,played,ducks,names}=mock(t)
 n.say(3,1,3.8)
 n.stop()
 await flush()
 assert.deepEqual(played,[])
 n.say(3,2,3.5)
 await flush()
 assert.equal(played.length,1)
 const {p,node}=played[0]
 assert.deepEqual(p,[0,...times38[3][2]])
 n.stop()
 assert.ok(node.stopped)
 assert.deepEqual(ducks,[true,false])
 assert.deepEqual(names,['voice38-03.mp3'])
})
test('Mute, disabled narration, zero gain and hidden tabs do not speak',async t=>{
 const {narrator:n,opt,played}=mock(t)
 opt.mute=true;n.say(0,0)
 opt.mute=false;opt.narration=false;n.say(0,0)
 opt.narration=true;opt.voice=0;n.say(0,0)
 opt.voice=.7;document.hidden=true;n.say(0,0)
 await flush()
 assert.equal(played.length,0)
})
test('A resumed line seeks forward and each ending selects just its matching take',async t=>{
 const {narrator:n,played}=mock(t)
 n.say(0,1,3.7,1.1)
 await flush()
 assert.ok(played[0].p[1]>times38[0][1][0]+1)
 for(let i=0;i<endings.length;i++){
  n.say(12,i)
  await flush()
  assert.deepEqual(played.at(-1).p,[0,...times38[12][i]])
  played.at(-1).node.onended()
  assert.equal(n.busy(),false)
 }
})
test('Local Mandarin and Cantonese have priority. Unavailable engines fall back once',async t=>{
 for(const lang of [1,2]){
  let works=true
  const {narrator:n,played,ducks}=mock(t,{lang},{
   available:()=>true,
   say(l,text,vol,duration,hooks){
    assert.equal(l,lang)
    assert.equal(text,words[5][1].split('|')[lang])
    if(works)hooks.start()
    else hooks.end()
    return works
   }})
  n.say(5,1,4)
  await flush()
  assert.deepEqual(ducks,[true])
  assert.equal(played.length,0)
  n.stop()
  works=false
  n.say(5,1,4)
  await flush()
  assert.equal(played.length,1)
  n.stop()
 }
})
import {response48,messages48} from './narration38.js'
import {followups} from './lines39.js'
test('Only earned answers play the matching testimony and seek after interruption',async t=>{
 const {narrator:n,played,names,opt}=mock(t)
 for(const m of [3,4,5,8]){
  const exit=m<=4,record=followups[m],key=exit?'exit':'success'
  const s={phase:'tail',m,followed:true,at:{20:8},extra:exit?22:10}
  const q={a:exit?20:6,b:exit?30:21,text:record[key]}
  assert.equal(response48({...s,followed:false},q),null)
  assert.equal(response48(s,{...q,text:record.miss}),null)
  assert.equal(response48({...s,phase:'route'},q),null)
  n.say(...response48(s,q));await flush()
  const last=played.at(-1)
  assert.equal(names.at(-1),'message48-'+m+'.mp3')
  assert.ok(last.p[1]>=1.99)
  assert.ok(Math.abs(last.p[1]+last.p[2]-messages48[m])<.01)
  n.stop()
  assert.ok(last.node.stopped)
 }
 opt.mute=true;n.say(25,0);await flush()
 assert.equal(played.length,4)
})
