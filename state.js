import {who,clamp} from './routes.js?v=30'
export const fresh=(seed=Date.now()>>>0)=>({
 seed,m:0,hp:85,trust:[0,0,0,0],support:0,proof:[],record:[],logs:[],aids:0,guard:0
})
export function begin(base){
 return {...structuredClone(base),t:0,done:{},routes:[],pass:false,streak:0,hit:0,miss:0,precise:0,near:0,rescue:0,repair:0,chain:0,peak:0,doors:0,focus:0,alarm:false,link:false,skipped:0,shield:false,detour:false,earned:0,partial:0}
}
export function next(s){
 const out=fresh(s.seed)
 for(const k of Object.keys(out))out[k]=structuredClone(s[k])
 out.logs.push({routes:[...s.routes],hit:s.hit,miss:s.miss,rescue:s.rescue,precise:s.precise,peak:s.peak,near:s.near,hp:s.hp,doors:s.doors})
 out.m++;out.hp=clamp(out.hp+7,35,100);return out
}
export function ending(s){
 const publicFile=s.record[11]===1,docs=s.proof.length,corroboration=s.record.slice(0,11).filter(a=>a===1).length
 const enough=docs>=5&&docs+corroboration>=10&&s.hp>=30
 if(publicFile&&s.support<3)return 4
 if(publicFile&&enough)return 0
 if(!publicFile&&docs===12&&s.support>=6&&s.hp>=78&&s.trust.every(v=>v>=2)&&s.record[10]===0)return 5
 if(!publicFile&&enough)return 2
 if(s.support>=5)return 1
 return 3
}
export function merits(s){
 return [s.rescue>=1,s.routes.some(Boolean),s.peak>=5,s.precise>=4,s.near>0,s.proof.includes(s.m)]
}
export const newSave=()=>({v:2,base:[fresh()],current:null,screen:'home',seen:[],opt:{
 lang:/^zh/i.test(navigator.language)?(/hant|hk|tw|mo/i.test(navigator.language)?2:1):0,music:.72,effects:.85,mute:false,captions:true,quality:0,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,assist:false
}})
const slot='da.1'
export function read(){
 try{let d=JSON.parse(localStorage.getItem(slot));if([1,2].includes(d?.v)&&d.base?.[0]&&d.opt){
   // A long-form mid-mission save has no equivalent short event index.
   // Keep completed chapters, the original route logs, settings and endings.
   if(d.v===1){
    if(d.current&&d.screen==='play'){
     d.current=begin(d.base[d.current.m])
     d.screen='intro'
    }else if(d.current&&d.screen!=='intro')d.current.t=30
    d.v=2
   }
   return d
  }}catch{}
 return newSave()
}
export function save(data){
 try{localStorage.setItem(slot,JSON.stringify(data));return true}catch{return false}
}
