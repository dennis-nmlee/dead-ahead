// Preserve the spline and checkpoint coordinates of existing saves. Time
// compression only runs between resolved actions and the next spoken beat.
import {clockRate,takes} from './take37.js?v=37'
import {clips39} from './script39.js?v=39'
import {cue39} from './extension39.js?v=40'
const timed=(dt,left,rate)=>Math.max(dt,Math.min(left,dt*rate))
const ramp=u=>u>=1?1:u<=0?0:u*u*(3-2*u)
export function routeDelta(s,dt,opt,speaking=false){
 if(opt.reading||dt>.5||s.m===11)return dt*clockRate(s,opt.reading)
 // The first Varda line is 3.79s long. Dive once it has finished.
 if(s.m===9&&!opt.reduce&&s.t>4.03&&s.t<6&&!speaking)return timed(dt,6-s.t,2.1)
 const cut=takes[s.m].find(e=>e.id!=null&&s.t>=e.a&&s.t<e.b&&s.done[e.id])
 if(!cut)return dt
 const age=s.t-(s.at[cut.id]??s.response40?.[cut.id]??cut.a)
 const peak=opt.reduce?1.35:[1,2,6,7,9].includes(s.m)?1.89:2.85
 // Feather back to normal speed before the next line.
 const rate=1+(peak-1)*ramp(age/.47)*ramp((cut.b-s.t)/.42)
 return timed(dt,cut.b-s.t,rate)
}
export function captionTime(text){
 return Math.max(3.65,Math.min(5.3,text.split('|')[0].trim().split(/\s+/).length*.31+.58))
}
export function extraDelta(s,dt,opt,speaking=false){
 if(dt>.5||s.m===11||opt.reading)return dt
 const q=cue39(s)
 if(q.id!=null||!q.text)return dt
 if(q.vo!=null){
  if(opt.reduce)return dt
  const [,duration]=clips39[Math.floor(q.vo/9)][q.vo%9]
  // After the clock, carry the next line over the ascent. Motion and
  // subtitles share the shot, while the recorded voice plays at normal pitch.
  if(q.vo===12&&(!opt.lang||!opt.useLocal)){
   if(speaking&&s.extra>q.b-.6)return dt
   return timed(dt,q.b-s.extra,(q.b-q.a)/(duration+.54))
  }
  if(speaking||s.extra<q.a+duration+.18)return dt
  return timed(dt,q.b-s.extra,2.28)
 }
 const lead=s.phase==='lead',setup=!s.done[20],exit=q.b===30
 const from=exit||setup?q.a:(s.at[20]??s.answer40??(lead?17:18.5))
 const span=q.b-from
 const max=opt.reduce?1.48:lead?2.65:s.m===0?2.82:3.6
 const rate=Math.min(max,span/captionTime(q.text))
 return timed(dt,q.b-s.extra,rate)
}
