// Offline baked colour, slope and radiance mip chains. Buckets are fixed-size
// ETC2 RGB blocks, in GPU order (bottom row first). No runtime transcoder.
import * as T from './three.js'
import {compact,enhanced} from './quality45.js?v=48'
const slots=[0,1,2,3,4,5,6,7,...Array.from({length:16},(_,i)=>i+13)]
const pad=i=>String(i).padStart(2,'0')
export function levels(w,h=w){
 const rows=[]
 for(;;){
  rows.push([w,h,Math.ceil(w/4)*Math.ceil(h/4)*8])
  if(w===1&&h===1)return rows
  w=Math.max(1,w>>1);h=Math.max(1,h>>1)
 }
}
export const size=(w,h)=>levels(w,h).reduce((sum,r)=>sum+r[2],0)
export function upload(data,offset,w,h,colour=false){
 let n=offset
 const mips=levels(w,h).map(([width,height,bytes])=>{
  const part=new Uint8Array(data,n,bytes)
  n+=bytes
  return {width,height,data:part}
 })
 const map=new T.CompressedTexture(mips,w,h,T.RGB_ETC2_Format,T.UnsignedByteType)
 map.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=compact()?1:2
 map.needsUpdate=true
 return map
}
const plain=(r,g,b)=>{
 const map=new T.DataTexture(new Uint8Array([r,g,b,255]),1,1)
 map.needsUpdate=true
 return map
}
const fallback=plain(70,83,98),flat=plain(128,128,115)
export const radiance={value:fallback},power={value:0}
const small=size(256),wide=size(2048,1024),mini=size(256,128)
let finale=-1,closing=null,native=false,chapter=-1,part=0,stamp=0,shared,sky,probes,live,low,high
const requests=new Map(),bound=new Map(),base=new Map()
export const streaming=()=>native
export const settled=()=>Promise.all([...requests.values()].map(i=>i.promise))
const jobs=[],delayed=new Set()
let running=0
function pump(){
 while(jobs.length&&running<2){
  const job=jobs.shift()
  if(job.controller.signal.aborted){job.done(null);continue}
  running++
  const timer=setTimeout(()=>job.controller.abort(),22000)
  fetch(new URL(job.name,import.meta.url),{signal:job.controller.signal,priority:'low'})
   .then(r=>r.ok?r.arrayBuffer():null).then(job.done,()=>job.done(null))
   .finally(()=>{clearTimeout(timer);running--;pump()})
 }
}
function request(name,bytes,receive,persistent=false){
 if(requests.has(name))return
 const at=stamp,controller=new AbortController()
 const job={name,persistent,controller}
 job.promise=new Promise(done=>{job.done=done}).then(data=>{
  if(requests.get(name)===job)requests.delete(name)
  if(!persistent&&at!==stamp)return
  receive(data?.byteLength===bytes?data:null)
 })
 requests.set(name,job)
 jobs.push(job);pump()
}
function changeLight(){
 if(!native)return
 const data=closing||probes||sky
 if(!data)return
 const i=probes?part:chapter*2+part
 const map=closing?upload(closing,0,2048,1024):probes?upload(data,wide*i,2048,1024):upload(data,mini*i,256,128)
 map.wrapT=T.ClampToEdgeWrapping;map.anisotropy=1
 live?.dispose()
 live=map;radiance.value=map;power.value=closing||probes?1:.83
}
export function secondShot(state){
 const i=Number(state.phase==='tail'||state.phase==='done'||state.phase==='route'&&[2,6,9].includes(state.m))
 if(part!==i){part=i;changeLight()}
}
function basic(k,b){
 if(b.high||b.base||!shared)return
 if(!base.has(k))base.set(k,upload(shared,slots.indexOf(k)*small,256,256,true))
 b.base=base.get(k)
 if(b.mat.bumpMap)b.mat.bumpMap=b.base
 b.disposeStub()
 b.mat.map=b.base
}
export function startStream(renderer,m){
 const gl=renderer?.isWebGLRenderer&&renderer.getContext()
 const next=!!(gl&&!globalThis.baking45&&gl.getExtension('WEBGL_compressed_texture_etc'))
 if(chapter===m&&native===next&&low===compact()&&high===enhanced())return
 stopStream()
 chapter=m;native=next;low=compact();high=enhanced()
 if(!native)return
 if(!shared)request('stock45.bin',small*slots.length,data=>{
  if(data){
   shared=data
   for(const [k,b] of bound)basic(k,b)
  }else for(const b of bound.values())b.recover()
 },true)
 if(!enhanced()||m===0){
  if(sky)changeLight()
  else request('bounce45.bin',mini*24,data=>{
   sky=data
   if(chapter>=0&&!probes)changeLight()
  },true)
 }
 if(enhanced()&&m>0)request('light45-'+pad(m+1)+'.bin',wide*2,data=>{
  probes=data
  if(data)changeLight()
 })
}
export function stopStream(){
 stamp++
 // A quick replay can leave the deferred first-shot upgrades holding
 // the retired material tree for several seconds.
 for(const timer of delayed)clearTimeout(timer)
 delayed.clear()
 for(const req of requests.values())if(!req.persistent){requests.delete(req.name);req.controller.abort()}
 for(const v of bound.values()){
  v.disposeStub()
  if(v.high)v.high.dispose()
  if(v.slope)v.slope.dispose()
 }
 for(const map of base.values())map.dispose()
 base.clear();bound.clear()
 live?.dispose();live=null;probes=null;closing=null;finale=-1
 radiance.value=fallback;power.value=0
 part=0;chapter=-1;native=false
}
// Upgrade only surfaces actually submitted for a draw, including streamed
// chunks at forks. Invisible furniture does not schedule any full-size maps.
export function bindSurface(k,material,restore){
 if(!native||!slots.includes(k))return
 const entry={stub:material.map,disposeStub(){this.stub?.dispose();this.stub=null},mat:material,base:null,high:null,slope:null,recover(){
  if(entry.high||entry.base||entry.recovered)return
  entry.recovered=true
  entry.disposeStub()
  material.map=entry.stub=restore()
  if(material.bumpMap)material.bumpMap=material.map
 }}
 bound.set(k,entry)
 basic(k,entry)
 // The briefing may have already attempted (and failed) the shared file.
 if(!shared&&!requests.has('stock45.bin'))entry.recover()
 if(!enhanced())return
 const detail=k>=4&&k!==28
 if(detail){
  material.normalMap=flat;material.bumpMap=null
  material.normalScale.setScalar(k===4||k===18?.46:k===19?.87:.34)
 }
 material.onBeforeRender=()=>{
  if(bound.get(k)!==entry)return
  material.onBeforeRender=()=>{}
  // Do not crowd the first playable frame with hero-asset transfers.
  const at=stamp
  const start=()=>{
   if(at!==stamp)return
   if(chapter===0&&!probes)request('light45-01.bin',wide*2,data=>{
    probes=data;if(data)changeLight()
   })
   request('map45-'+pad(k)+'.bin',size(512)+(detail?size(1024):0),data=>{
    if(!data){if(!shared)entry.recover();return}
    entry.disposeStub()
    material.map=entry.high=upload(data,0,512,512,true)
    if(detail)material.normalMap=entry.slope=upload(data,size(512),1024,1024)
   })
  }
  if(chapter===0){
   const timer=setTimeout(()=>{delayed.delete(timer);start()},2300+k*90)
   delayed.add(timer)
  }else start()
 }
}

// Keep the storm probe until the chosen outcome's own light is ready.
export function finalProbe(id){
 if(!native||chapter!==11||!enhanced()||finale===id)return
 finale=id;closing=null
 if(id<0){changeLight();return}
 request('end45-'+id+'.bin',wide,data=>{
  if(finale===id&&data){closing=data;changeLight()}
 })
}
