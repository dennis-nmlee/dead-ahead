import {test} from 'node:test'
import assert from 'node:assert/strict'
import {statSync,readFileSync} from 'node:fs'
import * as T from './three.js'
import {profile,selectQuality,Scaler} from './quality45.js?v=48'
import {levels,upload,size,startStream,secondShot,stopStream,settled,streaming,radiance,finalProbe,power} from './stream45.js?v=48'
const older={navigator:{hardwareConcurrency:6,userAgent:'iPhone OS 16_6 like Mac OS X'},screen:{width:375,height:667}}
const newer={navigator:{hardwareConcurrency:8,deviceMemory:8}}
test('iOS 16, small iPhones and data saver get compact assets automatically',()=>{
 assert.equal(profile(older),0)
 assert.equal(profile({...older,navigator:{userAgent:'iPhone OS 18_0',hardwareConcurrency:6}}),0)
 assert.equal(profile({navigator:{...newer.navigator,connection:{saveData:true}}}),0)
 assert.equal(profile(newer),2)
 assert.equal(selectQuality({quality:2},older),2)
 assert.equal(selectQuality({quality:1},newer),0)
})
test('scaler ignores suspension and requires three fast groups to increase',()=>{
 selectQuality({},older)
 const meter=new Scaler(),initial=meter.ratio
 for(let i=0;i<42;i++)assert.equal(meter.step(8,false),false)
 for(let i=0;i<42;i++)meter.step(.051,true)
 const lowered=meter.ratio
 assert.ok(lowered<initial)
 for(let i=0;i<125;i++)meter.step(.016,false)
 assert.equal(meter.ratio,lowered)
 assert.equal(meter.step(.016,false),true)
 assert.ok(meter.ratio>lowered)
})
test('complete ETC2 mip chains cover all 24 surfaces, 24 locations and six epilogues',()=>{
 const bytes=f=>statSync(f).size
 const pad=i=>String(i).padStart(2,'0')
 assert.deepEqual(levels(4,2),[[4,2,8],[2,1,8],[1,1,8]])
 assert.equal(bytes('stock45.bin'),size(256)*24)
 assert.equal(bytes('bounce45.bin'),size(256,128)*24)
 for(let i=0;i<=28;i++)if(i<=7||i>=13)assert.equal(bytes('map45-'+pad(i)+'.bin'),size(512)+(i<4||i===28?0:size(1024)))
 for(let i=1;i<=12;i++)assert.equal(bytes('light45-'+pad(i)+'.bin'),size(2048,1024)*2)
 for(let i=0;i<6;i++)assert.equal(bytes('end45-'+i+'.bin'),size(2048,1024))
 const tex=upload(new ArrayBuffer(size(256)),0,256,256,true)
 assert.equal(tex.format,T.RGB_ETC2_Format)
 assert.equal(tex.mipmaps.length,9)
 assert.equal(tex.colorSpace,T.SRGBColorSpace)
 tex.dispose()
})
test('no unsupported GPU upload, no costly probes on compact, only earned ending loads',async()=>{
 const old=globalThis.fetch,seen=[]
 const renderer={isWebGLRenderer:true,getContext:()=>({getExtension:()=>true})}
 try{
  globalThis.fetch=async url=>{
   const file=url.pathname.split('/').pop()
   seen.push(file)
   return {ok:true,arrayBuffer:async()=>Uint8Array.from(readFileSync(file)).buffer}
  }
  selectQuality({},older)
  startStream(null,11)
  assert.ok(!streaming())
  startStream(renderer,11);await settled()
  secondShot({m:11,phase:'tail'});finalProbe(4);await settled()
  assert.deepEqual(seen,['stock45.bin','bounce45.bin'])
  assert.equal(radiance.value.image.width,256)
  stopStream()
  assert.equal(power.value,0)
  selectQuality({},newer)
  startStream(renderer,11);await settled()
  const previous=radiance.value
  finalProbe(4);await settled()
  assert.deepEqual(seen.slice(2),['light45-12.bin','end45-4.bin'])
  assert.notEqual(radiance.value,previous)
  assert.equal(radiance.value.image.width,2048)
 }finally{stopStream();globalThis.fetch=old}
})
