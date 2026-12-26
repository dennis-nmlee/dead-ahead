import {test} from 'node:test'
import assert from 'node:assert/strict'
import {seconds,waves,plan,incoming,settle,aim,shoot,couriers} from './salvo.js'
import {fresh,begin,next} from './state.js'
import {lens} from './cinema.js'
import {score} from './rhythm.js'
import {active} from './encounters.js'

const start=(m,seed=917)=>begin({...fresh(seed),m})
test('the clock reserves half the campaign for physical tasks, including the assisted schedule',()=>{
 assert.ok(seconds>=180&&seconds<=185)
 assert.equal(waves.flatMap((r,m)=>plan(m)).length,184)
 assert.equal(couriers.flat().length,7)
 for(const [m,row] of waves.entries())for(const assist of [false,true]){
  const list=plan(m,assist)
  assert.ok(list.length<=plan(m).length)
  for(const [i,[a,b]] of row.entries()){
   const p=list.filter(v=>v.i===i)
   assert.ok(!score[m].some(([c,,d])=>c<b&&d>a))
   assert.equal(p[0].birth,a)
   assert.equal(p.at(-1).end,b)
   p.forEach((jet,j)=>{
    assert.ok(jet.end-jet.birth>=1-1e-7)
    if(j){assert.ok(p[j-1].end<=jet.end);assert.ok(p[j-1].end>=jet.birth)}
    if(j>=4)assert.ok(p[j-4].end<=jet.birth)
   })
  }
 }
})
test('the five target shapes stay in separated sectors even in paired dives',()=>{
 const kinds=new Set()
 let twin=0
 for(const [m] of score.entries())for(const assist of [false,true]){
  const s=start(m)
  for(let tick=0;tick<1800;tick++){
   s.t=tick/60
   const w=incoming(s,{assist})
   if(!w)continue
   assert.equal(active(s,assist),null)
   const groups=new Set()
   for(const item of w.items){
    if(![1,2,5,6,7,9].includes(m))continue
    assert.ok(Math.abs(item.x)<.67&&Math.abs(item.y)<.36)
    if(item.mail)continue
    kinds.add(item.kind)
    const group=Math.sign(item.x)+2*Math.sign(item.y)
    assert.ok(!groups.has(group));groups.add(group)
   }
   if(w.items.length>=2&&w.items[0].birth===w.items[1].birth)twin++
  }
 }
 assert.equal(kinds.size,5)
 assert.ok(twin>0)
})
test('the nearest sight wins, with clear distance limits, cover and no double credit',()=>{
 const s=start(2),targets=[{serial:0,x:42,y:30},{serial:1,x:106,y:30}]
 assert.equal(aim(targets,77,30,52),targets[1])
 assert.equal(aim(targets,78,135,52),undefined)
 for(const p of plan(2).slice(0,6)){
  assert.ok(shoot(s,p));assert.ok(!shoot(s,p))
 }
 assert.equal(s.hp,87);assert.equal(s.guard,1)
 assert.equal(s.combat.best,6);assert.equal(s.combat.shots,6)
 assert.equal(shoot(s,null),false)
 assert.equal(s.combat.chain,0)
 const restored=JSON.parse(JSON.stringify(s))
 settle(restored,30)
 assert.equal(restored.combat.hits,6)
 assert.equal(restored.combat.lost,plan(2).length-6)
 assert.equal(restored.guard,0)
 const log=next(restored).logs[0]
 assert.deepEqual([log.kills,log.shots,log.best],[6,7,6])
})
test('protecting mail pays once, hitting it breaks the streak and silence alone earns no cover',()=>{
 for(const [m,list] of couriers.entries())for(const runner of list){
  const s=start(m)
  s.t=runner.birth+.02
  const {items}=incoming(s)
  const mail=items.find(p=>p.mail),enemy=items.find(p=>!p.mail)
  assert.ok(mail&&enemy)
  const idle=structuredClone(s)
  shoot(s,enemy)
  const error=structuredClone(s)
  assert.equal(shoot(error,mail),false)
  assert.equal(error.combat.chain,0)
  for(const a of [idle,error,s]){settle(a,runner.end);settle(a,runner.end)}
  assert.equal(idle.combat.saved,undefined)
  assert.equal(error.combat.saved,undefined)
  assert.equal(s.combat.saved,1)
  assert.equal(s.guard,1)
 }
})
test('6 minutes without input still resolves every attack once and never exhausts the kit',()=>{
 let b=fresh()
 for(let m=0;m<12;m++){
  let s=begin(b)
  s.combat.assist=false
  settle(s,30,{assist:true})
  assert.equal(s.combat.lost,plan(m,false).length)
  assert.ok(s.hp>=1&&s.combat.damage<=18)
  const copy=JSON.stringify(s)
  settle(s,30)
  assert.equal(JSON.stringify(s),copy)
  b=next(s)
 }
})
test('all 12 camera rigs travel forward on each route, without discontinuities or reduced-mode banking',()=>{
 for(let m=0;m<12;m++)for(const lane of [-1,0,1]){
  const s=start(m);s.routes=[lane]
  let last
  for(let k=0;k<1800;k++){
   s.t=k/60
   const a=lens(s)
   assert.ok(a.fov>65&&a.fov<106&&a.look[2]<a.pos[2])
   assert.equal(Math.abs(lens(s,true).roll),0)
   if(last){
    assert.ok(Math.hypot(...a.pos.map((v,i)=>v-last.pos[i]))<1.6)
    assert.ok(Math.abs(a.roll-last.roll)<.09)
    assert.ok(a.pos[2]<last.pos[2])
   }
   last=a
  }
 }
})
