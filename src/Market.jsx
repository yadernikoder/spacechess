import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Flame} from 'lucide-react'
import {Back,Face,Reverse,label as named} from './Card'
import {deck,HAGGLE,CASH} from './cards.mjs'
import {Money} from './Rules'
import {calm} from './spells'
import {sfx,voice} from './sfx'
const label=id=>id<0?'Mystery card':named(id)
export const Dealer=()=><svg className="dealer" viewBox="0 0 200 130" aria-hidden="true">
 <path d="M20 134Q30 66 64 50Q70 8 100 6Q130 8 136 50Q170 66 180 134Z" fill="#241a3d" stroke="#0a0418" strokeWidth="7" strokeLinejoin="round"/>
 <path d="M68 60Q70 26 100 24Q130 26 132 60Q128 92 100 96Q72 92 68 60Z" fill="#07040f"/><path d="M64 50Q56 84 82 106M136 50Q144 84 118 106" fill="none" stroke="#40306a" strokeWidth="5" strokeLinecap="round"/>
 <g className="dealerEyes" fill="#ffd84a"><path d="M78 56L96 62Q90 72 80 67Z"/><path d="M122 56L104 62Q110 72 120 67Z"/></g><path d="M84 80Q100 90 117 78" fill="none" stroke="#ffd84a" strokeWidth="4" strokeLinecap="round"/><path d="M108 82l3 5l4 -8z" fill="#fff"/></svg>
export function Patience({ends}){
 const [now,tick]=useState(Date.now),left=Math.max(0,Math.min(HAGGLE,ends-now)),secs=Math.ceil(left/1000),hot=secs<=5
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),100);return ()=>clearInterval(t)},[ends])
 useEffect(()=>{if(hot&&secs>0)voice(15)},[secs,hot])
 return <div className={'fuse patience'+(hot?' hot':'')} role="timer" aria-label={secs+' seconds left'} style={{'--left':left/HAGGLE}}><div><i/></div><b key={hot?secs:0}>{secs}</b></div>
}
// The dealer takes the middle of the table and everything waits. Both players see the same three cards.
export default function Market({market,ends,seats,buyer,choose,busy,buy,burn,leave,spots,leaving}){
 const [turned,flip]=useState(null),[want,pick]=useState(null),box=useRef(),held=useRef(0)
 const me=seats.find(p=>p.color===buyer),out=!!market.out[buyer],stuffed=me.hand?.length>=5
 useLayoutEffect(()=>{
  box.current.focus({preventScroll:true});voice(19)
  if(calm())return
  const q=s=>box.current.querySelector(s)
  q('.dealer').animate([{transform:'translateY(70%) scale(.8)',opacity:0},{transform:'translateY(-6%)',opacity:1,offset:.7},{transform:'none'}],{duration:560,easing:'cubic-bezier(.2,.9,.3,1)'})
  q('.cloth').animate([{clipPath:'inset(0 50% 0 50%)'},{clipPath:'inset(-40px -40px -40px -40px)'}],{duration:420,delay:180,fill:'backwards',easing:'ease-out'})
  box.current.querySelectorAll('.ware').forEach((el,i)=>{el.animate([{transform:`translate(${(1-i)*110}px,-120px) rotate(${(i-1)*-40+200}deg) scale(.3)`,opacity:0},{transform:'none',opacity:1}],{duration:440,delay:640+i*190,fill:'backwards',easing:'cubic-bezier(.2,1.2,.4,1)'});sfx('flip',660+i*190,1.05+i*.1)})
 },[])
 useEffect(()=>{pick(null)},[buyer,market.cards.map(c=>c.sold).join()])
 useEffect(()=>{const k=e=>{if(e.key==='Escape')pick(null)};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)},[])
 // Remember where the wares lie, so that a sold one can be carried off from there.
 useLayoutEffect(()=>{spots.current=[...box.current.querySelectorAll('.ware')].map(el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})})
 const hold=(i,c)=>e=>{if(e.pointerType==='mouse')return;clearTimeout(held.current);held.current=setTimeout(()=>{if(c.id>=0)flip(v=>v===i?null:i);held.current=-1},430)}
 const take=i=>{if(stuffed){sfx('flip');pick(v=>v===i?null:i)}else buy(i)}
 return <div className={'bazaar'+(leaving?' leaving':'')} ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Black market"><div className="bazaarIn">
  <Dealer/><div className="cloth"><Patience ends={ends}/>
  <div className="wares">{market.cards.map((c,i)=>{
   const poor=me.coins<c.price,off=!!c.sold||poor||out||busy||leaving||me.banned
   return <div className="wareSpot" key={i}><button className={'ware'+(c.sold?' sold':'')+(turned===i?' read':'')+(want===i?' wanted':'')} aria-disabled={off} aria-label={label(c.id)+', '+c.price+' bishoops'+(c.sold?', sold':'')+(turned===i?'. '+(deck[c.id]?.[3]||''):'')}
    onPointerDown={hold(i,c)} onPointerUp={()=>{if(held.current!==-1)clearTimeout(held.current)}} onContextMenu={e=>{e.preventDefault();if(held.current===-1||c.sold||c.id<0)return;sfx('flip',0,.85);flip(v=>v===i?null:i)}}
    onClick={()=>{if(held.current===-1){held.current=0;return}if(!off)take(i)}}>
    {c.id<0?<div className="cFlip mystery"><Back/><b>?</b></div>:<div className="cFlip"><Face id={c.id} color={buyer}/><Reverse id={c.id} color={buyer}/></div>}{c.sold?<em>{c.burned?'BURNED':seats.find(p=>p.color===c.sold)?.mine?'YOURS':'SOLD'}</em>:<span className={'tag'+(poor?' poor':'')}><Money n={c.price}/></span>}</button>
    {c.sold===buyer&&!c.burned&&!out&&!leaving&&<button className="burnIt" aria-label={'Burn '+label(c.id)+' for '+CASH+' bishoops'} disabled={busy} onClick={()=>burn(i)}><Flame/>+{CASH}</button>}</div>})}</div>
  {want!=null&&!out&&<div className="swapRow" role="group" aria-label="Swap a card">{[...me.hand,market.cards[want].id].map((id,i,all)=><button key={i} className={'toss'+(i===all.length-1?' fresh':'')} aria-label={'Burn '+label(id)} onClick={()=>{buy(want,i);pick(null)}}>{id<0?<div className="cFlip mystery"><Back/><b>?</b></div>:<Face id={id} color={buyer}/>}<b><Flame/></b></button>)}</div>}
  <div className="bidders">{seats.map(p=>{const gone=!!market.out[p.color],act=p.mine
   return <div key={p.color} className={'bidder'+(gone?' gone':'')+(p.color===buyer?' on':'')} onClick={act&&p.color!==buyer?()=>{sfx('flip',0,1.2);choose(p.color)}:undefined}><strong>{p.name}</strong>{p.coins!=null&&<Money n={p.coins}/>}{gone?<em>OUT</em>:act?<button className="imOut" disabled={busy||leaving} onClick={e=>{e.stopPropagation();sfx('page',0,1.4);leave(p.color)}}>I’m out</button>:<i className="mulling" aria-label="Deciding"><u/><u/><u/></i>}</div>})}</div>
  </div></div></div>
}
// How many moves everybody has made.
export const Moves=({n=0,hot})=>{const was=useRef(n);useEffect(()=>{if(n>was.current)sfx('toll');was.current=n},[n]);return <div className={'moveCount'+(hot?' hot':'')} role="img" aria-label={'Moves: '+n}><small>Moves</small><b key={n}>{n}</b></div>}
