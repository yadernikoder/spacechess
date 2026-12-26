import {useLayoutEffect,useRef} from 'react'
// The board under a loupe: the wheel or a pinch zooms to where you point, dragging moves it about.
const LOW=.5,HIGH=5
export function useZoom(box,apply,key){
 const live=useRef();live.current=apply
 useLayoutEffect(()=>{
  const el=box.current,stage=el.classList.contains('tZoom')?el.parentElement:el,v={z:1,x:0,y:0},down=new Map();let moved=0,gap=0
  const show=()=>{
   const w=el.clientWidth,h=el.clientHeight,hold=(n,size)=>v.z<=1?size*(1-v.z)/2:Math.min(0,Math.max(size*(1-v.z),n))
   v.x=hold(v.x,w);v.y=hold(v.y,h);stage.classList.toggle('zoomed',v.z>1);live.current({...v,w,h},el)
  }
  const zoom=(cx,cy,by)=>{const r=el.getBoundingClientRect(),x=cx-r.left,y=cy-r.top,z=Math.min(HIGH,Math.max(LOW,v.z*by)),k=z/v.z;v.x=x-(x-v.x)*k;v.y=y-(y-v.y)*k;v.z=Math.abs(z-1)<.03?1:z;show()}
  const wheel=e=>{e.preventDefault();const d=e.deltaY*(e.deltaMode?33:1);zoom(e.clientX,e.clientY,Math.exp(-Math.max(-240,Math.min(240,d))*.0016))}
  const two=()=>{const [a,b]=[...down.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1}}
  const press=e=>{if(e.button===2)return;if(e.isPrimary){down.clear();moved=0}down.set(e.pointerId,{x:e.clientX,y:e.clientY});if(down.size===2)gap=two().d}
  const move=e=>{
   const p=down.get(e.pointerId);if(!p)return
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   if(down.size===2){const was=two();p.x=e.clientX;p.y=e.clientY;const m=two();v.x+=m.x-was.x;v.y+=m.y-was.y;moved=99;zoom(m.x,m.y,m.d/gap);gap=m.d;return}
   if(v.z<=1||down.size>2||moved<7&&(moved=Math.hypot(dx,dy))<7)return
   p.x=e.clientX;p.y=e.clientY;v.x+=dx;v.y+=dy;show()
  }
  const lift=e=>down.delete(e.pointerId)
  // Letting go after a drag is not a click on whatever lies underneath.
  const click=e=>{if(moved>=7){moved=0;e.stopPropagation();e.preventDefault()}}
  const size=new ResizeObserver(show);size.observe(el);show()
  el.addEventListener('wheel',wheel,{passive:false});el.addEventListener('pointerdown',press);el.addEventListener('click',click,true)
  addEventListener('pointermove',move);addEventListener('pointerup',lift);addEventListener('pointercancel',lift)
  return ()=>{size.disconnect();stage.classList.remove('zoomed');el.removeEventListener('wheel',wheel);el.removeEventListener('pointerdown',press);el.removeEventListener('click',click,true);removeEventListener('pointermove',move);removeEventListener('pointerup',lift);removeEventListener('pointercancel',lift)}
 },[key])
}
export default function Zoom({children,apply}){
 const box=useRef();useZoom(box,apply,0)
 return <div className="tZoom" ref={box}>{children}</div>
}
