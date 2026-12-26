import {who,clamp} from './routes.js?v=36'
export const fresh=(seed=Date.now()>>>0)=>({
 seed,m:0,hp:85,trust:[0,0,0,0],support:0,proof:[],record:[],logs:[],aids:0,guard:0
})
export function begin(base){
 const previous=base.record[base.m-1]
 return {...structuredClone(base),t:0,edition:36,combat:{hits:0,shots:0,lost:0,chain:0,best:0,resolved:{},damage:0},done:{},routes:[],pass:false,streak:0,hit:0,miss:0,precise:0,near:0,rescue:0,repair:0,chain:0,peak:0,doors:0,focus:base.m===1&&base.logs[0]?.plateSet?4:previous===1?2:0,alarm:false,link:false,skipped:0,shield:previous===0,detour:false,earned:0,partial:0}
}
export function next(s){
 const out=fresh(s.seed)
 for(const k of Object.keys(out))out[k]=structuredClone(s[k])
 out.logs.push({routes:[...s.routes],passengers:s.passengers||0,plateSet:!!s.plateSet,kills:s.combat?.hits||0,shots:s.combat?.shots||0,best:s.combat?.best||0,hit:s.hit,miss:s.miss,rescue:s.rescue,precise:s.precise,peak:s.peak,near:s.near,hp:s.hp,doors:s.doors})
 out.m++;out.hp=clamp(out.hp,24,100);return out
}
export function ending(s){
 if(Number.isInteger(s.legacyResult))return s.legacyResult
 const publicFile=s.record[11]===1,docs=s.proof.length,corroboration=s.record.slice(0,11).filter(a=>a===1).length
 const enough=docs>=5&&docs+corroboration>=10&&s.hp>=30
 if(publicFile&&s.support<3)return 4
 if(publicFile&&enough)return 0
 if(!publicFile&&docs===12&&corroboration>=3&&s.support>=6&&s.hp>=78&&s.trust.every(v=>v>=2)&&s.record[10]===0)return 5
 if(!publicFile&&enough)return 2
 if(s.support>=5)return 1
 return 3
}
export function merits(s){
 return [s.rescue>=1,s.routes.some(Boolean),s.peak>=5,s.precise>=4,s.near>0,s.proof.includes(s.m)]
}
export const newSave=()=>({v:3,base:[fresh()],current:null,screen:'home',seen:[],opt:{
 lang:/^zh/i.test(navigator.language)?(/hant|hk|tw|mo/i.test(navigator.language)?2:1):0,music:.72,effects:.85,mute:false,captions:true,quality:0,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,assist:false
}})
const slot='da.1'
export function read(){
 try{let d=JSON.parse(localStorage.getItem(slot));if([1,2,3].includes(d?.v)&&d.base?.[0]&&d.opt){
   // Past editions used different event windows.
   // Keep completed chapters, the original route logs, settings and endings.
   if(d.v<3){
    if(d.current&&['final','summary'].includes(d.screen)){
     const s=d.current
     if(s.record[11]!==1&&s.proof.length===12&&s.support>=6&&s.hp>=78&&s.trust.every(v=>v>=2)&&s.record[10]===0&&d.seen.includes(5))s.legacyResult=5
    }
    if(d.current&&['play','intro'].includes(d.screen)){
     d.current=begin(d.base[d.current.m])
     d.screen='intro'
    }else if(d.current&&d.screen!=='intro')d.current.t=30
    d.v=3
   }
   // Earlier versions used different target IDs during civilian chapters.
   const run=d.current
   if(run&&(run.edition||0)<36&&['play','intro'].includes(d.screen)&&(!run.edition&&!run.m||[1,3,4,5,7,8,10,11].includes(run.m))){
     d.current=begin(d.base[run.m]);d.screen='intro'
   }
   return d
  }}catch{}
 return newSave()
}
export function save(data){
 try{localStorage.setItem(slot,JSON.stringify(data));return true}catch{return false}
}
