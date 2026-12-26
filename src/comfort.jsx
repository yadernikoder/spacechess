// Small comforts shared by every kind of game.
import {useEffect,useReducer,useRef,useState} from 'react'
import {Handshake,Repeat,Check,X} from 'lucide-react'
import {Piece} from './art'
import {sfx} from './sfx'
import {say} from './lang'
import {pace,setPace} from './pace'
import {gfx,setGfx} from './lite'
const typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)||e.ctrlKey||e.metaKey||e.altKey
// Somebody in another tab hears that it is his turn, and sees it on the tab itself.
export function useCall(on){
 useEffect(()=>{
  if(!on||!document.hidden)return
  const old=document.title;let k=0
  sfx('check');sfx('coin',240,1.2)
  const back=()=>{if(document.hidden)return;stop()},t=setInterval(()=>{document.title=k++%2?old:'● '+say('Your turn!')},900),stop=()=>{clearInterval(t);document.title=old;document.removeEventListener('visibilitychange',back)}
  document.addEventListener('visibilitychange',back);return stop
 },[on])
}
// 1 to 5 for the cards, R for the deck.
export function useKeys(act){
 const live=useRef(act);live.current=act
 useEffect(()=>{const f=e=>{if(typing(e)||e.repeat)return;const k=e.code?.match(/^(?:Digit|Numpad)([1-6])$/);if(k)live.current.card?.(Number(k[1])-1);else if(e.code==='KeyR')live.current.roll?.()};addEventListener('keydown',f);return ()=>removeEventListener('keydown',f)},[])
}
// The game he was in, so that he can find his way back.
const seat='spacechess.live'
export const leaveSeat=()=>{try{localStorage.removeItem(seat)}catch{}}
export const lastSeat=who=>{try{const v=JSON.parse(localStorage.getItem(seat));return v?.who===who&&Date.now()-v.at<864e5?v.code:null}catch{return null}}
export function useSeat(who,code,on){useEffect(()=>{if(!code||!who)return;try{if(on)localStorage.setItem(seat,JSON.stringify({who,code,at:Date.now()}));else if(lastSeat(who)===code)leaveSeat()}catch{}},[who,code,on])}
// Arrows drawn with the right button. A click on one square marks it, the left button wipes everything.
export function Arrows({stage,at,spot,wipe,cancel}){
 const [,draw]=useReducer(n=>n+1,0),marks=useRef([]),live=useRef({});Object.assign(live.current,{at,spot,cancel})
 useEffect(()=>{marks.current=[];draw()},[wipe])
 useEffect(()=>{
  const el=stage.current;if(!el)return;let from=null,frame=0,seen=''
  const watch=()=>{frame=0;if(!marks.current.length&&!from)return;const now=marks.current.map(m=>{const p=live.current.spot(m[0],0);return p.x+','+p.y+','+p.size}).join();if(now!==seen){seen=now;draw()}frame=requestAnimationFrame(watch)}
  const wake=()=>{draw();if(!frame)frame=requestAnimationFrame(watch)}
  const down=e=>{
   if(e.button===2){from=live.current.at(e.clientX,e.clientY);if(from)e.preventDefault()}
   else if(e.button===0&&marks.current.length){marks.current=[];draw()}
  }
  const up=e=>{
   if(e.button!==2||!from)return
   const to=live.current.at(e.clientX,e.clientY),a=from;from=null;if(!to)return
   if(a===to&&live.current.cancel?.())return
   const i=marks.current.findIndex(m=>m[0]===a&&m[1]===to);marks.current=i<0?[...marks.current,[a,to]]:marks.current.filter((_,k)=>k!==i);wake()
  }
  const menu=e=>e.preventDefault()
  el.addEventListener('pointerdown',down);addEventListener('pointerup',up);el.addEventListener('contextmenu',menu)
  return ()=>{cancelAnimationFrame(frame);el.removeEventListener('pointerdown',down);removeEventListener('pointerup',up);el.removeEventListener('contextmenu',menu)}
 },[])
 if(!marks.current.length)return null
 return <svg className="arrows" aria-hidden="true">{marks.current.map(([a,b])=>{
  const p=spot(a,0),q=spot(b,0);if(a===b)return <ellipse key={a} cx={p.x} cy={p.y} rx={p.size*.44} ry={p.size*.44} fill="none" strokeWidth={p.size*.07}/>
  const d=Math.hypot(q.x-p.x,q.y-p.y)||1,ux=(q.x-p.x)/d,uy=(q.y-p.y)/d,s=Math.min(p.size,q.size),h=s*.36,x=q.x-ux*h,y=q.y-uy*h
  return <g key={a+b}><path d={`M${p.x+ux*s*.3} ${p.y+uy*s*.3}L${x} ${y}`} fill="none" strokeWidth={s*.17}/><path className="tip" d={`M${q.x} ${q.y}L${x-uy*h*.62} ${y+ux*h*.62}L${x+uy*h*.62} ${y-ux*h*.62}Z`}/></g>})}</svg>
}
// Everything a side has lost so far.
export const Lost=({men,color,draw})=>men?<div className="aLost" aria-label={'Lost: '+men.length}>{[...men].map((t,i)=><span key={t+i} className={i&&men[i-1]!==t?'gap':''}>{draw?draw(t):<Piece p={{type:t,color}}/>}</span>)}</div>:null
export const DrawButton=({offered,busy,ask})=><button aria-label="Offer a draw" disabled={busy||offered} aria-pressed={!!offered} onClick={ask}><Handshake/></button>
export const DrawOffer=({name,busy,answer})=><div className="drawOffer" role="status"><Handshake/><b translate="no">{name}</b><span>offers a draw</span><button className="primary" disabled={busy} aria-label="Accept" onClick={()=>answer(true)}><Check/></button><button disabled={busy} aria-label="Decline" onClick={()=>answer(false)}><X/></button></div>
export const Rematch=({mine,theirs,busy,ask})=><button className={'primary again'+(theirs&&!mine?' wanted':'')} disabled={busy||mine} onClick={ask}><Repeat/>{mine?'Waiting…':'Rematch'}{theirs>0&&!mine&&<i>{theirs}</i>}</button>
export function Speed(){
 const [v,set]=useState(pace)
 const [g,paint]=useState(gfx)
 return <><div className="pref langRow speedRow"><b>Animations</b><span>{[['normal','Normal'],['fast','Fast'],['off','Off']].map(([k,n])=><button key={k} aria-pressed={v===k} onClick={()=>{setPace(k);set(k)}}>{n}</button>)}</span></div>
 <div className="pref langRow speedRow"><b>Graphics</b><span>{[['auto','Auto'],['high','High'],['low','Light']].map(([k,n])=><button key={k} aria-pressed={g===k} onClick={()=>{setGfx(k);paint(k)}}>{n}</button>)}</span></div></>
}
