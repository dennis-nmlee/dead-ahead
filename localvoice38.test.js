import test from 'node:test'
import assert from 'node:assert/strict'
import {nativeVoice} from './localvoice38.js'
import {takes} from './take37.js'

const local=lang=>({lang,localService:true})
function browser(t,voices){
 const synth=Object.assign(new EventTarget(),{
  voices,lines:[],cancelled:0,
  getVoices(){return this.voices},
  speak(line){this.lines.push(line)},
  cancel(){this.cancelled++}
 })
 globalThis.speechSynthesis=synth
 globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
 t.after(()=>{
  delete globalThis.speechSynthesis
  delete globalThis.SpeechSynthesisUtterance
 })
 return {synth,reader:nativeVoice()}
}

test('No speech API, remote voices, unknown provenance and ambiguous locales stay silent',t=>{
 const disabled=nativeVoice()
 assert.equal(disabled.say(0,'Hello'),false)
 disabled.stop()
 disabled.refresh(()=>{})
 const {reader,synth}=browser(t,[
  {lang:'en-GB',localService:false,default:true},{lang:'zh-HK'},
  {lang:'zh-CN',localService:false},local('zh'),local('zh-TW'),local('yue-CN'),local('fr-FR')
 ])
 for(const lang of [0,1,2]){
  assert.equal(reader.available(lang),false)
  assert.equal(reader.say(lang,'U48'),false)
 }
 assert.equal(synth.lines.length,0)
 assert.equal(synth.cancelled,0)
})

test('Voices load asynchronously and the selected dialect must still be installed when speaking',t=>{
 const {synth,reader}=browser(t,[])
 const calls=[]
 reader.refresh(()=>calls.push([0,1,2].map(reader.available)))
 const english=local('en-GB'),mandarin=local('zh-Hans-CN'),cantonese=local('zh_HK')
 synth.voices=[{lang:'zh-HK',localService:false},english,mandarin,cantonese]
 synth.dispatchEvent(new Event('voiceschanged'))
 for(const [lang,voice] of [english,mandarin,cantonese].entries()){
  assert.equal(reader.say(lang,'U48'),true)
  const line=synth.lines.at(-1)
  assert.equal(line.lang,voice.lang)
  assert.equal(line.voice,voice)
  line.onend()
 }
 synth.voices=[mandarin]
 synth.dispatchEvent(new Event('voiceschanged'))
 assert.deepEqual(calls,[[true,true,true],[false,true,false]])
 assert.equal(reader.say(2,'U48'),false)
 synth.voices=[local('yue-Hant-HK')]
 assert.equal(reader.available(1),false)
 assert.equal(reader.available(2),true)
 assert.equal(synth.lines.length,3)
})

test('Radio turns, call signs, timestamps and quantities are spoken in context',t=>{
 const {synth,reader}=browser(t,[local('en-US'),local('zh-CN'),local('yue-HK')])
 for(const [lang,text,expected] of [
  [0,'Yan: Badge 19?   LU 407: Suite 806.','Badge nineteen? Suite eight oh six.'],
  [0,'Dispatch: U48. LU 407. PM 48.','U forty-eight. L U four oh seven. P M forty-eight.'],
  [1,'调度：U48，19号。　阿欣：LU 407，806。','U 四八，十九号。 L U 四零七，八零六。'],
  [2,'郵務員：PM 48，48個人，每人36蚊。','P M 四八，四十八個人，每人三十六蚊。'],
  [0,'Wednesday, 16:20.','Wednesday, four twenty P M.'],
  [2,'16:45，36-048。','下晝四點九，三六，零四八。']
 ]){
  assert.equal(reader.say(lang,text),true)
  assert.equal(synth.lines.at(-1).text,expected)
 }
 for(const beat of takes.flat().filter(e=>e.line)){
  for(const [lang,text] of beat.line.split('|').entries()){
   assert.equal(reader.say(lang,text,.7,beat.b-beat.a),true)
   const line=synth.lines.at(-1)
   assert.doesNotMatch(line.text,/[:：0-9]/)
   assert.ok(line.rate>=1&&line.rate<=1.2)
   assert.equal(line.volume,.7)
   line.onend()
  }
 }
})

test('Replacing and stopping speech ends each line once, ignoring stale browser events',t=>{
 const {synth,reader}=browser(t,[local('zh-HK')])
 const calls=[],hooks=i=>({start:()=>calls.push('start'+i),end:()=>calls.push('end'+i)})
 reader.say(2,'一',1,null,hooks(1))
 const first=synth.lines[0]
 first.onstart()
 first.onstart()
 reader.say(2,'二',1,0,hooks(2))
 first.onerror()
 first.onend()
 first.onstart()
 reader.stop()
 reader.stop()
 synth.lines[1].onstart()
 assert.deepEqual(calls,['start1','end1','end2'])
 assert.equal(synth.cancelled,2)
 reader.say(2,'三',1,0,hooks(3))
 synth.lines[2].onerror()
 synth.lines[2].onend()
 assert.equal(calls.at(-1),'end3')
 assert.equal(calls.length,4)
})

test('The deadline includes startup and never cancels a later untimed utterance',t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const {synth,reader}=browser(t,[local('en')])
 let ends=0
 const hooks={end(){ends++}}
 reader.say(0,'This line cannot fit.',1,.2,hooks)
 assert.equal(synth.lines[0].rate,1.2)
 t.mock.timers.tick(199)
 assert.equal(ends,0)
 t.mock.timers.tick(1)
 assert.equal(ends,1)
 assert.equal(synth.cancelled,1)
 reader.say(0,'Then',1,1,hooks)
 synth.lines[1].onend()
 reader.say(0,'After',1,null,hooks)
 t.mock.timers.tick(60000)
 assert.equal(ends,2)
 assert.equal(synth.cancelled,1)
 assert.equal(synth.lines[2].rate,1)
 synth.cancel=()=>synth.lines[2].onerror()
 reader.stop()
 assert.equal(ends,3)
})

test('A rejected utterance never retries with the default service',t=>{
 const {synth,reader}=browser(t,[local('en-US')])
 let attempts=0,ends=0
 synth.speak=()=>{attempts++;throw Error('speech unavailable')}
 assert.equal(reader.say(0,'Muted',0),false)
 assert.equal(reader.say(0,'Expired',1,-1),false)
 assert.equal(reader.say(0,'Try',1,3,{end:()=>ends++}),false)
 reader.stop()
 assert.equal(ends,1)
 assert.equal(attempts,1)
 synth.getVoices=()=>{throw Error('voices revoked')}
 assert.equal(reader.available(0),false)
 assert.equal(reader.say(0,'No voice'),false)
 assert.equal(attempts,1)
})
