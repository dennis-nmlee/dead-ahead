// Camera profiles. Metres for displacement and degrees for lens angle.
// Handheld, pursuit, gimbal, dolly, carriage, launch, coach and sprint rigs
// all move continuously through the same geometry as their subjects.
import {streetLens} from './pursuit.js?v=43'
import {droneCam} from './fpv.js?v=36'
import {at,speeds,height,clamp,ease} from './routes.js?v=36'
import {sway} from './chase.js?v=36'
// side travel / lift / bank / focal push / base pitch / lookahead
const rigs=[
 [.19,.14,.036,6,.13,1.65], [.63,.38,.083,12,.58,1.03], null,
 [.21,.15,.042,5,.20,1.85], [.078,.07,.046,6,.075,1.5], [.74,.32,.085,8,.82,1.33],
 null,[.45,.20,.079,9,.93,.94],[.20,.128,.041,7,.15,1.46],null,
 [.19,.12,.029,6,.06,1.48],[.29,.22,.052,10,.23,1.03]
]
export function lens(s,reduce=false){
 const {t,m}=s
 if(!m)return streetLens(s,reduce)
 if(!rigs[m])return droneCam(s,reduce)
 const [offset,lift,tilt,push,pitch,lead]=rigs[m]
 const pos=at(s,t),look=at(s,t+lead),past=at(s,t-.34),next=at(s,t+.34)
 const k=reduce?0:1,d=speeds[m],move=d>9,turn=clamp((past[0]+next[0]-2*pos[0])/(d*.037),-1,1)
 const phase=t*(move?.94:.63)+m*1.67
 const sweep=.5+.5*Math.sin(t*.68+m),lean=Math.sin(phase)*offset*k
 const dodge=sway(s)*(reduce?.14:1),liftOff=lift*Math.sin(t*.49+m)
 const stride=move?.012*Math.sin(t*15):m===5?.14*Math.sin(t*2.7):.033*Math.cos(t*(m===11?15:9))
 pos[0]+=dodge+lean;look[0]+=dodge*.84+lean*.34
 pos[1]+=height[m]+(liftOff+stride)*k
 look[1]+=height[m]-pitch+liftOff*k*.54
 const roll=(Math.cos(phase+.6)*.48-turn*.73)*tilt*k
 const pull=(sweep-.5)*push*k
 return {pos,look,roll,fov:(move?85:76)+pull,wideFov:(move?67:57)+pull}
}
