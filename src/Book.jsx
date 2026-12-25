import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ChevronLeft,ChevronRight,X} from 'lucide-react'
import {deck,FISH} from './cards.mjs'
import {Face,hues} from './Card'
import {calm} from './spells'
import {sfx} from './sfx'
const kind=id=>['*','&'].includes(deck[id][1])?deck[id][1]==='&'?2:3:deck[id][1]==='k'?1:0
const order=[...deck.keys()].filter(id=>id!==FISH).sort((a,b)=>kind(a)-kind(b)||a-b)
const pages=Array.from({length:Math.ceil(order.length/4)},(_,i)=>order.slice(i*4,i*4+4))
const TURN=720
const Moon=()=><svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#e6bf86"><circle cx="60" cy="60" r="50" strokeWidth="2.5"/><circle cx="60" cy="60" r="42" strokeDasharray="2 6"/>{Array.from({length:16},(_,i)=><path key={i} d={i%2?'M60 14V5':'M60 16V-2'} strokeWidth="2" transform={'rotate('+i*22.5+' 60 60)'}/>)}</g><path d="M70 30A32 32 0 1 0 90 76A27 27 0 0 1 70 30" fill="#f3d5a4"/><path d="M82 38L85 47L94 50L85 53L82 62L79 53L70 50L79 47Z" fill="#fff"/></svg>
function Page({n,look}){
 if(!pages[n])return <div className="tomePage"/>
 return <div className="tomePage"><div className="tomeGrid">{pages[n].map(id=><button key={id} className="tomeCard" style={{'--hue':hues[id]}} onClick={look}><span><Face id={id} color="w"/></span><p>{deck[id][3]}</p></button>)}</div><small>{n+1}</small></div>
}
// The book of every card. Sheets turn around the spine: sheet 0 is the cover, and the ones before `at` lie on the left.
export default function Book({close}){
 const [narrow]=useState(()=>innerWidth<innerHeight*.95),[at,turnTo]=useState(0),[moving,move]=useState(null),[near,zoom]=useState(null),[stage,go]=useState('far')
 // On a tall screen only the right-hand side fits, so every sheet carries one page.
 const sheets=narrow?[{front:'cover'},...pages.map((_,i)=>({front:i}))]:Array.from({length:pages.length/2+1|0},(_,i)=>({front:i?i*2-1:'cover',back:i*2}))
 const last=narrow?pages.length:sheets.length-1,frame=useRef(),box=useRef(),timers=useRef([]),swipe=useRef(null),now=useRef({})
 const later=(ms,fn)=>timers.current.push(setTimeout(fn,calm()?0:ms))
 now.current={at,near,stage}
 useEffect(()=>{
  const back=document.activeElement
  box.current.focus()
  sfx('whoosh',40)
  later(30,()=>go('near'));later(620,()=>{sfx('open');move(0);turnTo(1);go('open')});later(620+TURN,()=>move(null))
  return ()=>{timers.current.forEach(clearTimeout);back?.focus?.()}
 },[])
 function turn(by){
  const {at,near,stage}=now.current,to=at+by
  if(stage!=='open'||near||moving!=null||to<1||to>last)return
  sfx('leaf',0,.94+Math.random()*.14)
  move(by>0?at:to);turnTo(to);later(TURN,()=>move(null))
 }
 function look(e){
  if(now.current.stage!=='open'||moving!=null)return
  if(now.current.near)return out()
  const r=e.currentTarget.getBoundingClientRect(),s=Math.min(innerHeight*.86/r.height,innerWidth*.9/r.width,3.4)
  sfx('whoosh',0,1.12)
  zoom({s,x:(innerWidth/2-r.left-r.width/2)*s,y:(innerHeight/2-r.top-r.height/2)*s})
 }
 function out(){sfx('whoosh',0,.88);zoom(null)}
 function leave(){
  if(now.current.stage!=='open')return
  zoom(null);move(null);go('shutting');turnTo(0)
  sfx('shut',calm()?0:TURN*.72)
  later(TURN+60,()=>{sfx('whoosh',0,.85);go('far')});later(TURN+430,close)
 }
 useEffect(()=>{
  const key=e=>{
   if(e.key==='Escape'){e.stopImmediatePropagation();now.current.near?out():leave()}
   if(e.key==='ArrowRight')turn(1)
   if(e.key==='ArrowLeft')turn(-1)
  }
  addEventListener('keydown',key,true)
  return ()=>removeEventListener('keydown',key,true)
 })
 const open=stage==='open'
 const side=(what,shown)=>what==='cover'?<div className="tomeCover"><Moon/><b>Arcana</b></div>:<div className="tomeLeaf" inert={!shown||moving!=null}><Page n={what} look={look}/></div>
 return createPortal(<div ref={box} tabIndex={-1} className={'tome '+stage+(narrow?' narrow':'')+(near?' zoomed':'')} role="dialog" aria-modal="true" aria-label="Book of cards" onClick={()=>now.current.near?out():leave()}
  onPointerDown={e=>{swipe.current=e.clientX}} onPointerUp={e=>{const d=e.clientX-(swipe.current??e.clientX);swipe.current=null;if(Math.abs(d)>60)turn(d<0?1:-1)}}>
  <div ref={frame} className="tomeZoom" style={near?{transform:`translate(${near.x}px,${near.y}px) scale(${near.s})`}:undefined}>
   <div className="tomeBook" onClick={e=>{e.stopPropagation();if(now.current.near&&!e.target.closest('.tomeCard'))out()}}>
    <div className="tomeBoard"/>{(at>0||stage==='shutting')&&!narrow&&<div className="tomeBoard left"/>}
    {sheets.map((s,k)=>{const flipped=k<at,close=Math.abs(k-at)<3||k===moving;return <div key={k} className={'tomeSheet'+(flipped?' over':'')} style={{zIndex:k===moving?60:stage==='shutting'?40-k:flipped?k+1:30-k,transitionDelay:stage==='shutting'?Math.max(0,3-k)*-30+'ms':undefined}}>
     <div className="tomeFront">{k===0?side('cover'):close?side(s.front,k===at):<div className="tomeLeaf"/>}</div><div className="tomeBackside">{!narrow&&close?side(s.back,k===at-1):<div className="tomeLeaf"/>}</div></div>})}
    <button className="tomeTurn prev" aria-label="Previous page" disabled={!open||at<=1} onClick={()=>turn(-1)}><ChevronLeft/></button>
    <button className="tomeTurn next" aria-label="Next page" disabled={!open||at>=last} onClick={()=>turn(1)}><ChevronRight/></button>
   </div></div>
  <button className="tomeClose" aria-label="Close the book" onClick={e=>{e.stopPropagation();now.current.near?out():leave()}}><X/></button>
 </div>,document.body)
}
