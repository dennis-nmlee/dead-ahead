// Offline micro-surface synthesis. Input is a cropped, linear-scaled, flipped
// RGBA8 colour tile. Output is a periodic tangent slope pair and smoothness.
// Compile with c++ -O3 -std=c++17. No graphics library is required.
#include <cmath>
#include <algorithm>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
using namespace std;
constexpr int n=1024;
static unsigned char rgba[n*n][4];
static float height[n*n],grain[n*n],smoothness[n*n];
static int at(int x,int y){return ((y&(n-1))*n+(x&(n-1)));}
static float random45(int x,int y){
 uint32_t v=at(x,y)*417578239u+1331u;
 v^=v>>16;v*=2246822519u;v^=v>>13;
 return (v&65535)/65535.f-.5f;
}
static float clamp01(float v){return clamp(v,0.f,1.f);}
static unsigned char quant(float v){return lroundf(255*clamp01(v));}
int main(int argc,char**argv){
 if(argc!=2||fread(rgba,4,n*n,stdin)!=n*n)return 2;
 int k=atoi(argv[1]);
 const bool metal=(k==7||k==14||k==21||k==22||k==25),timber=(k==13||k==26),stone=(k==4||k==17||k==18||k==19||k==24);
 for(int y=0;y<n;y++)for(int x=0;x<n;x++){
  int i=at(x,y);auto p=rgba[i];
  const float l=(.2126f*p[0]+.7152f*p[1]+.0722f*p[2])/255;
  const float speck=random45(x,y), fibre=.61f*random45(0,y)+.39f*random45(x/32,y);
  const float etch=.6f*random45(x,y/3)+.4f*random45(x,y);
  const float pores=powf(max(0.f,-2*speck),8);
  float rough=metal?.26f:timber?.39f:stone?.69f:.44f;
  float small=metal?.036f*fibre+.015f*speck:timber?.043f*fibre+.018f*etch:stone?.062f*speck-.065f*pores:.037f*etch;
  if(k==16)small+=.045f*pores;
  if(k==18)rough+=.16f*sin((x+3*y)*.012271846f)*cos(y*.02454369f);
  if(k==20||k==23){rough+=.53f*clamp01(.48f-l);small+=.025f*speck;}
  if(k==5||k==15)rough=.18f+.08f*speck;
  height[i]=l*(metal?.44f:timber?.35f:stone?1.04f:.56f)+small;
  smoothness[i]=clamp01(1.f-rough+.22f*(l-.5f)+.09f*speck-.12f*pores);
 }
 for(int y=0;y<n;y++)for(int x=0;x<n;x++){
  int i=at(x,y);
  float dx=height[at(x-1,y)]-height[at(x+1,y)],dy=height[at(x,y-1)]-height[at(x,y+1)];
  dx+=.4f*(height[at(x-3,y)]-height[at(x+3,y)]);
  dy+=.4f*(height[at(x,y-3)]-height[at(x,y+3)]);
  rgba[i][0]=quant(.5f+dx*.78f);rgba[i][1]=quant(.5f+dy*.78f);
  rgba[i][2]=quant(smoothness[i]);rgba[i][3]=255;
 }
 return fwrite(rgba,4,n*n,stdout)==n*n?0:3;
}
