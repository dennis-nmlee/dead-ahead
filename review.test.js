import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,next,fresh,read} from './state.js?v=36'
import {plan,relays,shoot,settle} from './salvo.js?v=36'
import {active,resolve} from './encounters.js?v=36'
import {subtitle} from './sprint.js?v=36'
import {onboard} from './rescue35.js?v=36'
const stage=m=>begin({...fresh(9),m})

test('only three FPV stages have relay shots and only losses there consume protection',()=>{
 assert.deepEqual(relays,[2,6,9])
 assert.equal(relays.flatMap(m=>plan(m)).length,80)
 for(const m of [0,1,3,4,5,7,8,10,11]){
   const s=stage(m);s.guard=1
   settle(s,30)
   assert.equal(s.guard,1);assert.equal(s.hp,85)
   assert.equal(s.combat.lost,plan(m).length)
 }
})
test('all four photos carry an identification forward, three leave the identification open',()=>{
 for(const n of [3,4]){
   const s=stage(0)
   for(const p of plan(0).slice(0,n))shoot(s,p)
   const car=begin(next(s))
   assert.equal(car.focus,n===4?4:0)
   assert.equal(subtitle(car,0).includes('LU 407'),n===4)
 }
})
test('rescue feed, ring travel, backup pickup and caption review agree',()=>{
 for(const hit of [false,true]){
   const s=stage(2)
   s.t=17.99;assert.equal(onboard(s),false)
   s.t=23.6;assert.ok(onboard(s))
   const e=active(s)
   resolve(s,e,hit?e.items[0]:null)
   assert.equal(s.guard,hit?1:0)
   assert.equal(subtitle(s,5).includes('Catch!'),hit)
   s.t=25.5;assert.ok(!onboard(s))
   assert.equal(subtitle(s,5).includes('Backup crew'),!hit)
 }
})
test('silence at the ferry protects names without taking credit for a choice',()=>{
 const s=stage(11);s.t=25
 resolve(s,active(s),null)
 assert.equal(s.record[11],0)
 assert.equal(s.defaultSealed,true)
 assert.deepEqual(s.trust,[0,0,0,0])
})
test('an old in-progress photo scene restarts at its briefing without losing unlocks',t=>{
 const base=fresh(9),current=begin(base)
 delete current.edition;current.t=16
 const original={current,base:[base,{...base,m:1}],v:3,opt:{lang:2},seen:[1],screen:'play'}
 const desc=Object.getOwnPropertyDescriptor(globalThis,'localStorage');t.after(()=>{if(desc)Object.defineProperty(globalThis,'localStorage',desc);else delete globalThis.localStorage});Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>JSON.stringify(original)}})
 const copy=read()
 assert.equal(copy.current.t,0);assert.equal(copy.screen,'intro')
 assert.equal(copy.base.length,2);assert.equal(copy.opt.lang,2);assert.deepEqual(copy.seen,[1])
})
