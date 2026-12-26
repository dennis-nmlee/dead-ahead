"""Build ETC2 RGB mip chains and detail plates for WebGL2.
Requires ImageMagick, a C++17 compiler and etcpak. Run from project root.
"""
import subprocess, tempfile, concurrent.futures, os
from pathlib import Path
from bake45 import pack
SHEETS=['build','materials','workshop44','quarry44','forged45','joinery45']
SLOTS=[*range(8),*range(13,29)]
def bake(arg):
    j,k=arg
    def tile(n):
        x=(j%2)*627+5
        y=((j//2)%2)*627+5
        return subprocess.check_output(['convert',SHEETS[j//4]+'.webp','-crop',f'617x617+{x}+{y}','+repage','-flip','-resize',f'{n}x{n}!','-depth','8','rgba:-'])
    # Opposite edges of each shared surface meet exactly at streamed seams.
    def seamless(n):
        p=bytearray(tile(n))
        if k<4 or k==28:return p
        for d in range(n//32):
            f=.5*(1-d/(n//32))**2
            for i in range(n):
                for a,b in [(n*d+i,n*(n-1-d)+i),(n*i+d,n*i+n-1-d)]:
                    for ch in range(3):
                        c,e=4*a+ch,4*b+ch
                        delta=round((p[e]-p[c])*f)
                        p[c]+=delta
                        p[e]-=delta
        return p
    base=pack(bytes(seamless(256)),256,256)
    dst=pack(bytes(seamless(512)),512,512)
    if k>=4 and k!=28:
        micro=subprocess.check_output([str(compiler),str(k)],input=seamless(1024))
        dst+=pack(micro,1024,1024)
    Path(f'map45-{k:02}.bin').write_bytes(dst)
    print(k,len(dst),flush=True)
    return base
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        compiler=Path(tmp)/'micro'
        subprocess.run(['c++','-O3','-std=c++17','metals45.cpp','-o',str(compiler)],check=True)
        with concurrent.futures.ThreadPoolExecutor(4) as pool:
            Path('stock45.bin').write_bytes(b''.join(pool.map(bake,enumerate(SLOTS))))
