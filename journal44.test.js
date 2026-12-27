import {test} from 'node:test'
import assert from 'node:assert/strict'
import {accounts,titles,epilogues} from './journal44.js?v=46'
import {story,consequences,endings} from './story.js?v=46'
import {takes} from './take37.js?v=47'
import {extraWords} from './script39.js?v=39'
import {followups} from './lines39.js?v=47'

// Compare the same authored narrative collections. Both branches of a
// decision are counted once. Exclude commands, menu copy, speaker replays,
// old unused story.beats, audio summaries and the repeated journal view.
const original=[
 ...story.flatMap(c=>[c.intro,c.outro]),
 ...takes.flat().filter(t=>t.line).map(t=>t.line),
 ...extraWords.flat(),
 ...Object.values(followups).flatMap(c=>[c.success,c.miss,c.exit]),
 ...consequences.flat(),
 ...endings.flatMap(e=>e.beats)
]
const added=[...accounts.flat(),...epilogues.flat()]
const count=list=>list.map(x=>x.split('|')[0]).join(' ').match(/[A-Za-z0-9]+(?:[’',.:-][a-zA-Z0-9]+)*/g).length
test('All 12 chapters and 6 epilogues have complete language variants',()=>{
 assert.equal(accounts.length,12)
 assert.equal(titles.length,12)
 assert.equal(epilogues.length,6)
 for(const a of accounts)assert.equal(a.length,4)
 for(const e of epilogues)assert.equal(e.length,2)
 for(const x of [...added,...titles.flat()]){
  const versions=x.split('|')
  assert.equal(versions.length,3)
  assert.ok(versions[0].trim().length>0)
  for(const v of versions.slice(1))assert.match(v,/\p{Script=Han}/u)
  assert.doesNotMatch(x,/[<>]|undefined|TODO/)
 }
})
test('The available English story has at least doubled, with new material in every chapter and ending',()=>{
 const base=count(original),extra=count(added)
 console.log({base,extra,total:base+extra,chapterAdditions:count(accounts.flat()),epilogueAdditions:count(epilogues.flat())})
 assert.ok(extra>=base)
 for(const a of accounts){
  assert.ok(count(a)>=150)
  assert.ok(count([a[0]])<=32)
 }
 for(const ending of epilogues)assert.ok(count(ending)>=85)
})
