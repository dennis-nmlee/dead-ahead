import {sceneRate} from './rhythm43.js?v=43'
// Preserve the spline and checkpoint coordinates of existing saves. Time
// compression only runs between resolved actions and the next spoken beat.
import {clockTime} from './cable41.js?v=41'
import {clockRate,takes} from './take37.js?v=37'
import {clips39} from './script39.js?v=39'
import {cue39} from './extension39.js?v=43'
const timed=(dt,left,rate)=>Math.max(dt,Math.min(left,dt*rate))
const ramp=u=>u>=1?1:u<=0?0:u*u*(3-2*u)
export function routeDelta(s,dt,opt,speaking=false){
 if(dt>.5)return dt*clockRate(s,opt.reading)
 const rate43=sceneRate(s)
 if(rate43!=null)return dt*Math.min(rate43,clockRate(s,opt.reading))
 if(opt.reading)return dt*clockRate(s,true)
 // The first Varda line is 3.79s long. Dive once it has finished.
 if(s.m===9&&!opt.reduce&&s.t>4.03&&s.t<6&&!speaking)return timed(dt,6-s.t,2.1)
 const cut=takes[s.m].find(e=>e.id!=null&&s.t>=e.a&&s.t<e.b&&s.done[e.id])
 if(!cut)return dt
 // Allow the mail launch to cross frame, and keep the river chase at
 // flight speed once the player has chosen a recipient.
 if(s.m===9&&cut.id===7||s.m===2&&cut.id===7)return dt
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
 if(dt>.5||opt.reading)return dt
 const q=cue39(s)
 if(s.m===11){
  // Keep all four lines intact. Only shorten the hold after a filing.
  if(!s.done[20]||q.vo!=null||!q.text)return dt
  const answer=s.at[20]??s.answer40??18
  const span=19.8-answer
  return dt*Math.max(.5,Math.min(1.94,span/4.35))
 }
 if(q.id!=null||!q.text)return dt
 if(s.phase==='lead'&&s.done[20]){
  // Start the radio line during the flight. The three different lengths
  // leave at least .4 s beyond each recording. Keep the sighting legible.
  const travel={2:7.65,6:8.82,9:6.7}[s.m]
  const duration=travel+(opt.reduce?2:opt.lang&&opt.useLocal?1.1:0)
  if(speaking&&s.extra>29.35)return dt
  return timed(dt,q.b-s.extra,(30-clockTime(s))/duration)
 }
 if(q.vo!=null){
  if(opt.reduce)return dt
  const [,duration]=clips39[Math.floor(q.vo/9)][q.vo%9]
  if(speaking||s.extra<q.a+duration+.18)return dt
  return timed(dt,q.b-s.extra,2.28)
 }
 const lead=s.phase==='lead',setup=!s.done[20],exit=q.b===30
 const from=exit||setup?q.a:(s.at[20]??s.answer40??(lead?17:18.5))
 const span=q.b-from
 const max=opt.reduce?1.48:lead?2.65:s.m===0?2.82:3.6
 const rate=Math.min(max,span/(s.m===8&&!exit?5.65:captionTime(q.text)))
 return timed(dt,q.b-s.extra,rate)
}
