"""Bake two panoramic reflection/light probes per chapter from the 3D sets.
Run with the same packages as capture44.py and etcpak 0.9.15. Inputs are
independent of the existence of previous .bin builds (no recursive bounces).
"""
from pathlib import Path
import base64, os, sys, re, struct, tempfile, subprocess
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import outcomes as o
import etcpak
root=Path(__file__).resolve().parent
# Eye-height staging, first and second shot of each chapter
TIMES=[(3.5,7),(10,6),(14,18),(8.5,7),(7,8),(6.6,6.4),(9,20.8),(11,6),(7,8),(16,6),(6.4,8),(12.7,17)]
o.DRIVER="""
const requestAnimationFrame=()=>{}
let scene45,cam45
window.setup45=async([m,b,t])=>{
 opt.reduce=false;opt.quality=2;opt.mute=true
 if(!b){data.base[m]={...fresh(4801),m};intro(m);beginPlay()}
 s.phase=flights.includes(m)?b?'route':'lead':b?'tail':'route'
 s.t=s.phase==='route'?t:s.phase==='lead'?0:30
 s.extra=s.phase!=='route'?t:flights.includes(m)?30:0
 s.at={};s.done={};s.record=[];s.routes=[1];s.followed=flights.includes(m)
 const r=world.r
 if(!r.isWebGLRenderer)throw Error('Expected WebGL')
 const render=r.render
 r.render=function(s,c){scene45=s;cam45=c;return render.call(r,s,c)}
 if(b>=2)harbour(world,b-2,t,false);else tick(0)
 r.render=render
}
window.bake45=async()=>{
 const T=await import('./three.js')
 const r=world.r
 const cube=new T.WebGLCubeRenderTarget(768,{type:T.HalfFloatType})
 // The film camera sees a 310-degree sky. Extend the far edges and
 // top row behind the camera for seamless off-axis metal reflections.
 const sky=world.harbour39?.sky
 if(sky&&sky.parent===scene45){
  const g=sky.geometry,p=g.attributes.position,uv=g.attributes.uv
  for(let i=0;i<p.count;i++){
   const az=(uv.getX(i)-.5)*Math.PI*2,el=uv.getY(i)*(Math.PI/2+.19)-.19
   p.setXYZ(i,245*Math.sin(az)*Math.cos(el),245*Math.sin(el),-245*Math.cos(az)*Math.cos(el))
   uv.setXY(i,Math.max(0,Math.min(1,az/5.4+.5)),Math.min(1,(el+.19)/1.4))
  }
  p.needsUpdate=uv.needsUpdate=true
 }
 const eye=new T.CubeCamera(.22,cam45.far,cube)
 eye.position.copy(cam45.position);eye.update(r,scene45)
 const projection=new T.ShaderMaterial({
  uniforms:{source:{value:cube.texture}},
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 coord;uniform samplerCube source;
   void main(){
    float a=(coord.x-.5)*6.283185307,b=(coord.y-.5)*3.141592654;
    vec3 d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));
    vec3 energy=max(textureCube(source,d).rgb,vec3(0.));
    gl_FragColor=vec4(sqrt(energy/(1.+energy)),1.);
   }`
 })
 const frame=new T.Mesh(new T.PlaneGeometry(2,2),projection)
 frame.frustumCulled=false
 const target=new T.WebGLRenderTarget(2048,1024,{depthBuffer:false})
 const img=new Uint8Array(2048*1024*4)
 r.setRenderTarget(target);r.render(frame,new T.Camera())
 r.readRenderTargetPixels(target,0,0,2048,1024,img)
 r.setRenderTarget(null)
 target.dispose();cube.dispose();frame.geometry.dispose();projection.dispose()
 let data=''
 for(let i=0;i<img.length;i+=24576)data+=btoa(String.fromCharCode(...img.subarray(i,i+24576)))
 return data
}
"""
def pack(raw,w,h):
    chain=bytearray()
    while True:
        # Downsample and edge-pad small mip blocks with ImageMagick.
        pixels=subprocess.check_output(['convert','-size',f'{w}x{h}','-depth','8','rgba:-','-virtual-pixel','edge','-set','option:distort:viewport',f'{(w+3)//4*4}x{(h+3)//4*4}+0+0','-filter','point','-distort','SRT','0','rgba:-'],input=raw) if w%4 or h%4 else raw
        data=etcpak.compress_etc2_rgb(pixels,(w+3)//4*4,(h+3)//4*4)
        assert len(data)==((w+3)//4)*((h+3)//4)*8
        chain.extend(data)
        if w==h==1:break
        a,b=max(1,w//2),max(1,h//2)
        raw=subprocess.check_output(['convert','-size',f'{w}x{h}','-depth','8','rgba:-','-filter','box','-resize',f'{a}x{b}!','rgba:-'],input=raw)
        w,h=a,b
    return chain
def run():
    endings=sys.argv[1:]==["endings"]
    chapters=[11] if endings else [int(x)-1 for x in sys.argv[1:]] or range(12)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(o.Quiet,directory=root)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        for m in chapters:
            errors=[]
            p=b.new_page(viewport={'width':740,'height':420})
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
            p.add_init_script('window.baking45=true;window.AudioContext=undefined')
            p.route(re.compile(r'/main\.js(?:\?.*)?$'),o.instrument)
            p.goto(f'http://127.0.0.1:{server.server_port}/')
            p.locator('[data-action=start]').wait_for()
            out=bytearray()
            for j,t in enumerate((*TIMES[m],16,17,14,19,15,18) if endings else TIMES[m]):
                if endings and j==1:continue
                p.evaluate('setup45',[m,j,t])
                p.wait_for_load_state('networkidle')
                raw=base64.b64decode(p.evaluate('bake45()'))
                assert len(raw)==8388608 and max(raw[::32])>40 and not errors,(m,j,errors)
                if 'PREVIEW' in os.environ:subprocess.run(['convert','-size','2048x1024','-depth','8','rgba:-','-flip','-resize','360x',f'/tmp/light45-{m+1:02}-{j}.jpg'],input=raw,check=True)
                if endings:
                    if j>=2:(root/f'end45-{j-2}.bin').write_bytes(pack(raw,2048,1024))
                    print('ending setup',j,flush=True)
                    continue
                out.extend(pack(raw,2048,1024))
                print(m+1,j,len(out),flush=True)
            if not endings:(root/f'light45-{m+1:02}.bin').write_bytes(out)
            p.close()
        b.close();server.shutdown()
def bounce():
    maps=[root/f'light45-{m:02}.bin' for m in range(1,13)]
    if all(p.exists() for p in maps):
        # Strip off the 2048, 1024 and 512 levels, keeping 256 through 1.
        low=bytearray()
        for p in maps:
            data=p.read_bytes()
            assert len(data)==2796240
            for i in (0,1398120):
                low+=data[i+1376256:i+1398120]
        (root/'bounce45.bin').write_bytes(low)
if __name__=='__main__':
    run()
    bounce()
