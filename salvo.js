// Each interlude belongs to one job. No target can overlap a story choice.
import {schedule} from './observe35.js?v=36'
import {schedule as convoy} from './convoy36.js?v=36'
import {schedule as skiff} from './skiff36.js?v=36'
export const relays=[2,6,9]
import {score} from './rhythm.js?v=36'
import {clamp,rand} from './routes.js?v=36'
export const waves=score.map(row=>{
 const windows=[]
 let a=0
 for(const [start,,end] of [...row,[30,0,30]]){
   if(start-a>=1)windows.push([a,start])
   a=end
 }
 return windows
})
export const seconds=waves.reduce((sum,w)=>sum+w.reduce((n,[a,b])=>n+b-a,0),0)
const tempo=[.92,.64,.51,.72,.68,.59,.5,.52,.6,.46,.57,.43]
const targets=new Map()
export function plan(m,assist=false){
 const key=m+':'+assist
 if(targets.has(key))return targets.get(key)
 const all=[]
 for(const [i,[a,b]] of waves[m].entries()){
  if(!relays.includes(m)){
    const run=m===1||m===7?convoy:m===5?skiff:schedule
    const row=m?run(m,i,a,b,assist):i===1?[{i,j:0,birth:a,end:17.7},{i,j:1,birth:17.7,end:b}]:[{i,j:0,birth:a,end:b}]
    for(const p of row)all.push({...p,serial:all.length})
    continue
  }
  const time=b-a,life=Math.min(time,(m<1?2:m<5?1.74:1.51)+(assist?.57:0))
  const n=1+Math.max(0,Math.round((time-life)/(tempo[m]*(assist?1.29:1))))
  for(let j=0;j<n;j++){
    // Paired ambushes alternate with single-file pursuit. The fourth
    // predecessor must have cleared before a slot can be used again.
    const twin=m>=2&&!assist&&n>=4&&j%2===1&&j<n-1&&(m+i)%3!==1
    const base=a+(n===1?0:(time-life)*j/(n-1))
    const birth=twin?Math.min(base,Math.max(all.at(-1).birth,j>=4?all.at(-4).end+.025:0)):base
    all.push({serial:all.length,birth,end:n===1||j===n-1?b:birth+life,i,j})
  }
 }
 targets.set(key,all)
 return all
}
// A blue dispatch runner passes through the most crowded part of a wave.
// Only players who protect it by intercepting another craft earn the cover.
export const couriers=waves.map((row,m)=>row.flatMap(([a,b],i)=>
 [2,6,9].includes(m)&&b-a>=3.9?
 [{serial:'mail'+i,i,birth:a+.72,end:a+Math.min(3.36,b-a-.24)}]:[]))
export function incoming(s,opt={}){
 const [a,b]=waves[s.m].find(([a,b])=>s.t>=a&&s.t<b)||[]
 if(a==null)return null
 const n=s.combat,items=[]
 if(!s.m){
   // These are reminders, not restrictions. Photograph any legible mark
   // while the viewfinder is live, even on the last pass.
   const remaining=plan(0).filter(p=>!n.resolved[p.serial])
   const u=clamp((s.t-a)/(b-a))
   remaining.sort((p,q)=>Number(s.t>=q.birth&&s.t<q.end)-Number(s.t>=p.birth&&s.t<p.end))
   return {a,b,items:remaining.map(p=>({...p,u}))}
 }
 for(const p of plan(s.m,s.combat.assist??opt.assist)){
   if(p.birth>s.t)break
   if(n.resolved[p.serial]||s.t>=p.end)continue
   const u=clamp((s.t-p.birth)/(p.end-p.birth)),v=opt.reduce?.1:u
   if(!relays.includes(s.m)){items.push({...p,u});continue}
   const route=s.routes[0]||0,seed=s.seed+s.m*133+route*79
   const pattern=Math.floor(rand(seed,p.i+54)*4),dir=rand(seed,23+p.i)>.5?1:-1
   // A four-slot formation keeps simultaneous neighbours in distinct sectors.
   const k=(p.j+[0,2,1,3][pattern])%4
   const side=(k%2?1:-1)*dir,level=([0,3].includes(k)?1:-1)
   const h=rand(seed,553+p.serial)*Math.PI
   const kind=(s.m+pattern+p.j)%5
   // Each airframe has a readable silhouette and a different approach.
   // Ducted craft dive, wings sweep in, hoppers turn back into the lane.
   const h1=Math.sin(v*Math.PI)
   let dx=.32+.19*v+.115*Math.cos(h+v*4),dy=.174+.088*v+.058*Math.sin(h+v*6)
   if(s.m>0)switch(kind){
    case 1:dx=.29+v*.26;dy=.34-.185*h1;break
    case 2:dx=.63-.36*v;dy=.17+v*.144;break
    case 3:dx=.34+.26*h1;dy=.246+.083*Math.sin(h+7*v);break
    case 4:dx=.51+.129*Math.sin(h+7*v);dy=.29-.11*v;break
   }
   items.push({...p,u,x:side*dx,y:level*dy,kind})
 }
 for(const p of couriers[s.m])if(p.birth<=s.t&&s.t<p.end&&!n.resolved[p.serial]){
   const u=(s.t-p.birth)/(p.end-p.birth)
   for(const item of items)item.x=Math.sign(item.x)*Math.max(.39,Math.abs(item.x))
   items.push({...p,mail:true,kind:5,u,x:0,y:opt.reduce?0:.087*Math.sin(u*6.28)})
 }
 return {a,b,items}
}
// Any unsolved attack expires once even after a tab stalls or the renderer skips frames.
export function settle(s,until,opt={}){
 const c=s.combat
 let harm=0
 for(const p of plan(s.m,s.combat.assist??opt.assist)){
  if((s.m?p.end:27)>until)break
  if(c.resolved[p.serial])continue
  c.resolved[p.serial]=-1;c.lost++;c.chain=0
  if(!relays.includes(s.m))continue
  if(s.shield){s.shield=false;continue}
  if(s.guard>0){s.guard--;continue}
  if(c.lost%2===1&&c.damage<18){
    const loss=Math.min(s.hp-1,s.m===0||opt.assist?1:2)
    s.hp-=loss;c.damage+=loss;harm+=loss
  }
 }
 for(const p of couriers[s.m]){
   if(p.end>until||c.resolved[p.serial])continue
   c.resolved[p.serial]=2
   if(c.protected===p.i){
    c.saved=(c.saved||0)+1
    s.guard=Math.min(2,s.guard+1)
   }
 }
 return harm
}
export function shoot(s,target){
 const c=s.combat
 if(target&&c.resolved[target.serial])return false
 c.shots++
 if(!target){c.chain=0;return false}
 if(target.mail){
  c.resolved[target.serial]=-2;c.chain=0
  return false
 }
 if(couriers[s.m].some(p=>p.birth<=s.t&&s.t<p.end&&p.i===target.i))c.protected=target.i
 c.resolved[target.serial]=1;c.hits++;c.chain++
 c.best=Math.max(c.best,c.chain)
 // Four clear photos identify the van. Pilar recognises it on the next leg.
 if(!s.m&&c.hits===4){s.guard=Math.min(2,s.guard+1);s.plateSet=true}
 if(c.chain%6===0){s.hp=Math.min(100,s.hp+2);s.guard=Math.min(2,s.guard+1)}
 return true
}
export function aim(pts,x,y,r){
 let best,dist=r
 for(const p of pts){
  const d=Math.hypot(p.x-x,p.y-y)
  if(d<=dist){dist=d;best=p}
 }
 return best
}
