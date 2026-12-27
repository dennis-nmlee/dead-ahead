// Some mobile browsers treat an AudioContext as ambient until the site
// explicitly requests media playback. Request it inside a user gesture.
export function playbackSession(){
 try{
  const session=navigator.audioSession
  if(session&&session.type!=='playback')session.type='playback'
  return session?.type==='playback'
 }catch{return false}
}
export const appleMobile=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||
 (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)

// A short two-strike relay check. Its mono PCM file is generated here so the
// player can test the device's media path even with a failed network request.
let testNode,url
function relay(){
 const rate=22050,n=Math.floor(.65*rate),bytes=new ArrayBuffer(44+2*n),d=new DataView(bytes)
 const tag=(i,s)=>[...s].forEach((ch,j)=>d.setUint8(i+j,ch.charCodeAt(0)))
 const u=(i,v)=>d.setUint32(i,v,true),short=(i,v)=>d.setInt16(i,v,true)
 tag(0,'RIFF');u(4,36+n*2);tag(8,'WAVEfmt ');u(16,16);short(20,1);short(22,1)
 u(24,rate);u(28,rate*2);short(32,2);short(34,16);tag(36,'data');u(40,n*2)
 let seed=238
 for(let i=0;i<n;i++){
  const b=i/rate>=.235,t=i/rate-(b?.235:0),p=t*2*Math.PI
  seed=seed*16807%2147483647
  const strike=(seed/1073741824-1)*Math.exp(-158*t)
  const body=Math.sin(p*(b?920:695))*Math.exp(-19*t)+.31*Math.sin(1836*p)*Math.exp(-36*t)
  short(44+2*i,Math.min(1,t*900)*(.39*body+.22*strike)*32767)
 }
 return URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}))
}
export function testSpeaker(){
 playbackSession()
 try{
  url??=relay()
  testNode??=new Audio(url)
  testNode.currentTime=0
  return Promise.resolve(testNode.play()).then(()=>true,()=>false)
 }catch{return Promise.resolve(false)}
}
export function stopTest(){testNode?.pause()}

// Reuse the same media element between chapters. The browser owns decoding
// and output here, completely separate from the game's Web Audio music bus.
export function mediaPlayer(changed,download,cached=()=>null){
 let el,sequence=[],index=0,start=0,enabled=false,level=0,talking=false,denied=false
 let selected='',generation=0,seek=0,localURL=null,recovering=false
 const release=()=>{if(localURL)URL.revokeObjectURL(localURL);localURL=null}
 const localSource=bytes=>URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
 const pickup=()=>selected==='verdict39'?(start>=30?start+.98:start):({glass:11.3,witness:6.12}[selected]||0)
 // Some embedded web views reject a complete HTTP 200 response to a
 // byte-range request. Let the native player seek in a local copy instead.
 async function recover(){
  if(recovering||!enabled)return
  if(localURL){denied=true;changed();return}
  const id=generation
  recovering=true
  const bytes=await download(selected)
  if(id!==generation)return
  recovering=false
  if(!bytes){denied=true;changed();return}
  useLocal(bytes)
 }
 function useLocal(bytes){
  generation++
  localURL=localSource(bytes)
  seek=pickup()
  el.src=localURL
  denied=false
  play(true)
 }
 const adjust=()=>{
  if(!el)return
  el.muted=!enabled||!level
  try{el.volume=Math.min(1,level*(talking?.45:1))}catch{}
 }
 function play(force=false){
  if(!el||!enabled||!level||(!force&&!el.paused))return
  const id=generation
  try{el.play()?.catch(()=>{if(id===generation&&enabled&&!el.error){denied=true;changed()}})}
  catch{denied=true;changed()}
 }
 const reset=()=>{if(el&&seek!=null){try{if(seek>.01)el.currentTime=seek;seek=null}catch{}}}
 function choose(){
  if(!sequence.length)return
  if(!el){
   el=new Audio()
   el.preload='auto'
   el.setAttribute('playsinline','')
   el.onloadedmetadata=reset
   el.onplaying=()=>{denied=false;changed()}
   el.onpause=changed
   el.onended=advance
   el.onerror=recover
   el.ontimeupdate=()=>{
    if(!enabled||el.paused||el.seeking||seek!=null)return
    const limit=selected==='verdict39'?(start>=30?54.4:26.4):el.duration-(selected==='witness'?2.4:.48)
    if(el.currentTime>=limit)advance()
   }
  }
  generation++;release();recovering=false
  selected=sequence[index]
  denied=false
  seek=pickup()
  el.pause()
  // The hearing, harbour film and replays use separate cuts of the same
  // prefetched file. A second native transfer can hang without an error.
  const ready=selected==='verdict39'&&cached(selected)
  if(ready)localURL=localSource(ready)
  el.src=localURL||new URL('./'+selected+'.mp3'+(selected==='salt'?'?v=46':''),import.meta.url).href
  adjust()
  play(true)
  // A restored hearing can begin on the same tap as its prefetch. Keep
  // that gesture for play(), then use the download if the stream stalled.
  if(selected==='verdict39'&&!ready){
   const id=generation
   download(selected).then(bytes=>{
    if(bytes&&id===generation&&enabled&&!denied&&!recovering&&el.readyState<2)useLocal(bytes)
   })
  }
 }
 function advance(){
  if(!enabled||!sequence.length)return
  if(++index>=sequence.length)index=sequence[0]==='verdict39'?1:0
  choose()
 }
 function cue(list,offset=0,force=false){
  sequence=list;index=0;start=offset
  if(!list.length)return
  if(!force&&selected===list[0]&&selected!=='verdict39'&&!el?.error){play();return}
  if(selected===''||enabled)choose()
  else selected=''
 }
 function mix(on,volume,speech){
  enabled=on;level=volume;talking=speech
  adjust()
  if(!enabled||!level){el?.pause();return}
  if(!selected&&sequence.length)choose()
  else play()
 }
 function stop(){
  enabled=false;generation++;sequence=[];selected=''
  if(el){el.muted=true;el.pause()}
  release()
 }
 function retry(){
  if(el?.error&&!recovering&&enabled&&level&&sequence.length)choose()
 }
 return {cue,mix,stop,retry,playing:()=>!!(enabled&&el&&!el.paused&&!denied&&el.readyState>=2),blocked:()=>denied}
}
