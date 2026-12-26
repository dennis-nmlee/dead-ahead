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

// React to frame cost across route, inserts and the ending. Ignore tab
// suspensions. Hysteresis prevents repeated buffer allocation at a threshold.
export class Scaler{
 constructor(){
  this.reset()
 }
 reset(){
  this.samples=[];this.good=0;this.ratio=compact()?.93:enhanced()?1.38:1.06
 }
 step(delta,fast){
  if(!(delta>0&&delta<.35))return false
  this.samples.push(delta)
  if(this.samples.length<42)return false
  const sorted=this.samples.sort((a,b)=>a-b),median=sorted[21],p85=sorted[35]
  this.samples=[]
  const floor=compact()?.67:.74,ceiling=compact()?1:fast?1.42:1.72
  const drop=median>.036||p85>.049||(!compact()&&median>.023&&median<.031)
  const grow=median<.0185&&p85<.022
  this.good=grow?this.good+1:0
  const before=this.ratio
  this.ratio=Math.max(floor,Math.min(ceiling,before+(drop?-.17:this.good>=3?.075:0)))
  if(before!==this.ratio){this.good=0;return true}
  return false
 }
}
