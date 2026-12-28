// A cautious floor for older Safari, including small, high-DPI iPhones.
// Start conservatively when the browser withholds memory or CPU information.
export function profile(env=globalThis){
 const nav=env.navigator||{},ua=nav.userAgent||'',screen=env.screen||{}
 const apple=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&nav.maxTouchPoints>1)
 const small=Math.min(screen.width||1500,screen.height||1500)<=375
 const core=nav.hardwareConcurrency||0,ram=nav.deviceMemory||0
 const legacy=apple&&(small||/OS 1[0-6]_/.test(ua))
 if(legacy||nav.connection?.saveData||core&&core<=4||ram&&ram<=3)return 0
 return (core>=6&&(!ram||ram>=6))||apple&&!small&&core>=5?2:1
}
let preferred=profile(),tier=preferred
export const compact=()=>tier===0
export const enhanced=()=>tier===2
export function selectQuality(opt={},env=globalThis){
 preferred=profile(env)
 tier=opt.quality===1?0:opt.quality===2?2:preferred
 return tier
}

// Auto only. A 30 Hz compact loop cannot report 16 ms frames. Let it
// recover after sustained on-time frames, and give an overloaded scene
// relief early without reacting to an isolated shader or loading stall.
export class Scaler{
 constructor(){this.reset()}
 reset(){
  this.samples=[];this.good=0;this.cooldown=0
  this.ratio=compact()?.93:enhanced()?1.38:1.06
 }
 step(delta,fast){
  if(!(delta>0&&delta<.35))return false
  if(this.cooldown){this.cooldown--;return false}
  const samples=this.samples,n=samples.push(delta),small=compact()
  if(n!==14&&n!==42)return false
  samples.sort((a,b)=>a-b)
  const median=samples[n>>1],p85=samples[Math.floor(n*.85)]
  const urgent=median>.045
  if(n===14&&!urgent)return false
  this.samples.length=0
  const floor=small?.67:.74,ceiling=small?1:fast?1.42:1.72
  const drop=median>.036||p85>.049||(!small&&median>.023&&median<.031)
  const grow=small?median<.0346&&p85<.036:median<.0185&&p85<.022
  this.good=grow?this.good+1:0
  const before=this.ratio
  this.ratio=Math.max(floor,Math.min(ceiling,before+(drop?-.17:this.good>=3?.075:0)))
  if(before===this.ratio)return false
  this.good=0
  // Do not count buffer reallocation as a second overload.
  this.cooldown=42-n
  return true
 }
}
