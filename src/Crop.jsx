import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
// Where the eyes sit in every picture, as parts of its width. The lasers start here.
export const EYES=[[.36,.42],[.64,.42]]
const SIZE=300,OUT=160
// Drag to move, wheel, pinch or slider to resize, until the face fits the marks.
export default function Crop({image,done,close}){
 const fit=SIZE/Math.min(image.width,image.height),[v,set]=useState({x:0,y:0,k:1}),ref=useRef(),hands=useRef(new Map()),pinch=useRef(0)
 // The picture may be shrunk below the frame. What stays empty is filled with its blurred self.
 const paint=(g,size,p)=>{
  const s=size/SIZE,w=image.width*fit*p.k*s,h=image.height*fit*p.k*s
  g.fillStyle='#1b1230';g.fillRect(0,0,size,size);g.imageSmoothingQuality='high'
  const c=Math.max(size/image.width,size/image.height)*1.15;g.filter=`blur(${size*.05}px) brightness(.6)`;g.drawImage(image,(size-image.width*c)/2,(size-image.height*c)/2,image.width*c,image.height*c);g.filter='none'
  g.drawImage(image,size/2+p.x*s-w/2,size/2+p.y*s-h/2,w,h)
 }
 const move=f=>set(p=>{const n=f(p),k=Math.max(.35,Math.min(6,n.k)),mx=image.width*fit*k/2+SIZE*.3,my=image.height*fit*k/2+SIZE*.3;return {k,x:Math.max(-mx,Math.min(mx,n.x)),y:Math.max(-my,Math.min(my,n.y))}})
 const zoom=by=>move(p=>({k:p.k*by,x:p.x*by,y:p.y*by}))
 useEffect(()=>{paint(ref.current.getContext('2d'),SIZE*2,v)},[v])
 useEffect(()=>{const el=ref.current,wheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY/600))};el.addEventListener('wheel',wheel,{passive:false});return ()=>el.removeEventListener('wheel',wheel)},[])
 useEffect(()=>{const k=e=>{if(e.key==='Escape'){e.stopPropagation();close()}const d={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[e.key];if(d&&e.target.type!=='range'){e.preventDefault();move(p=>({...p,x:p.x+d[0],y:p.y+d[1]}))}};addEventListener('keydown',k,true);return ()=>removeEventListener('keydown',k,true)},[])
 const down=e=>{e.currentTarget.setPointerCapture(e.pointerId);hands.current.set(e.pointerId,[e.clientX,e.clientY]);pinch.current=0}
 const drag=e=>{
  const all=hands.current,was=all.get(e.pointerId);if(!was)return
  all.set(e.pointerId,[e.clientX,e.clientY])
  const real=e.currentTarget.getBoundingClientRect().width/SIZE
  if(all.size>1){const [a,b]=[...all.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch.current)zoom(d/pinch.current);pinch.current=d}
  else move(p=>({...p,x:p.x+(e.clientX-was[0])/real,y:p.y+(e.clientY-was[1])/real}))
 }
 const up=e=>{hands.current.delete(e.pointerId);pinch.current=0}
 const save=()=>{
  const c=document.createElement('canvas');c.width=c.height=OUT;paint(c.getContext('2d'),OUT,v)
  let q=.86,url;do{url=c.toDataURL('image/jpeg',q);q-=.08}while(url.length>=24000&&q>.15)
  done(url)
 }
 return createPortal(<div className="visit" role="dialog" aria-modal="true" aria-label="Picture"><div className="crop">
  <div className="cropView"><canvas ref={ref} width={SIZE*2} height={SIZE*2} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up}/>
   <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="1" y="1" width="98" height="98" rx="26" fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="3 2"/>{EYES.map(([x,y])=><g key={x} transform={`translate(${x*100} ${y*100})`}><circle r="8" fill="#ff2d4a22" stroke="#ff5a70" strokeWidth="1.400"/><path d="M-11 0H-5M5 0H11M0 -11V-5M0 5V11" stroke="#fff" strokeWidth="1"/><circle r="1.300" fill="#fff"/></g>)}</svg></div>
  <div className="cropZoom"><button aria-label="Smaller" onClick={()=>zoom(1/1.12)}>−</button><input type="range" aria-label="Size" min={-100} max={180} value={Math.round(Math.log(v.k)*100)} onChange={e=>{const k=Math.exp(Number(e.target.value)/100);zoom(k/v.k)}}/><button aria-label="Bigger" onClick={()=>zoom(1.12)}>+</button></div>
  <div className="saveRow"><button onClick={close}>Cancel</button><button className="primary" onClick={save}>Use picture</button></div></div></div>,document.body)
}
