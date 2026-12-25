import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ShoppingBag,X} from 'lucide-react'
import {Face,Reverse,label} from './Card'
import {deck} from './cards.mjs'
import {Money} from './Rules'
import {calm} from './spells'
import {sfx,voice} from './sfx'
const Dealer=()=><svg className="dealer" viewBox="0 0 200 130" aria-hidden="true">
 <path d="M20 134Q30 66 64 50Q70 8 100 6Q130 8 136 50Q170 66 180 134Z" fill="#241a3d" stroke="#0a0418" strokeWidth="7" strokeLinejoin="round"/>
 <path d="M68 60Q70 26 100 24Q130 26 132 60Q128 92 100 96Q72 92 68 60Z" fill="#07040f"/><path d="M64 50Q56 84 82 106M136 50Q144 84 118 106" fill="none" stroke="#40306a" strokeWidth="5" strokeLinecap="round"/>
 <g className="dealerEyes" fill="#ffd84a"><path d="M78 56L96 62Q90 72 80 67Z"/><path d="M122 56L104 62Q110 72 120 67Z"/></g><path d="M84 80Q100 90 117 78" fill="none" stroke="#ffd84a" strokeWidth="4" strokeLinecap="round"/><path d="M108 82l3 5l4 -8z" fill="#fff"/></svg>
// Three cards on a cloth. Whoever pays first takes them, whoever's turn it is.
export default function Market({market,coins,room,color,owner,buy,spots}){
 const [turned,flip]=useState(null),[open,show]=useState(false),box=useRef(),held=useRef(0)
 useLayoutEffect(()=>{
  voice(19)
  if(calm())return
  box.current.animate([{opacity:0,transform:'translateY(60px) scale(.9)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,1.4,.4,1)'})
  box.current.querySelectorAll('.ware').forEach((el,i)=>{el.animate([{transform:`translate(${(1-i)*70}px,-70px) rotate(${(i-1)*-30}deg) scale(.4)`,opacity:0},{transform:'none',opacity:1}],{duration:360,delay:420+i*140,fill:'backwards',easing:'cubic-bezier(.2,1.2,.4,1)'});sfx('flip',430+i*140,1.1+i*.1)})
 },[market.n])
 useEffect(()=>{if(open){const k=e=>{if(e.key==='Escape')show(false)};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)}},[open])
 // Remember where the wares lie, so that a sold one can be carried off from there.
 useLayoutEffect(()=>{spots.current=[...box.current.querySelectorAll('.ware')].map(el=>{const r=el.getBoundingClientRect();return r.width?{x:r.left+r.width/2,y:r.top+r.height/2,scale:r.width}:null})})
 const hold=i=>e=>{if(e.pointerType==='mouse')return;clearTimeout(held.current);held.current=setTimeout(()=>{flip(v=>v===i?null:i);held.current=-1},430)}
 return <><button className="stall" aria-label="Black market" onClick={()=>show(!open)}><ShoppingBag/><b>{market.cards.filter(c=>!c.sold).length}</b></button>
 <div className={'market'+(open?' open':'')} ref={box} role="group" aria-label="Black market"><button className="marketShut" aria-label="Close" onClick={()=>show(false)}><X/></button><Dealer/>
  <div className="wares">{market.cards.map((c,i)=>{
   const poor=coins<c.price||!room
   return <button key={i} className={'ware'+(c.sold?' sold':'')+(turned===i?' read':'')} aria-disabled={!!c.sold||poor} aria-label={label(c.id)+', '+c.price+' bishoops'+(c.sold?', sold':'')+(turned===i?'. '+deck[c.id][3]:'')}
    onPointerDown={hold(i)} onPointerUp={()=>{if(held.current!==-1)clearTimeout(held.current)}} onContextMenu={e=>{e.preventDefault();if(held.current===-1||c.sold)return;sfx('flip',0,.85);flip(v=>v===i?null:i)}}
    onClick={()=>{if(held.current===-1){held.current=0;return}if(!c.sold&&!poor)buy(i)}}>
    <div className="cFlip"><Face id={c.id} color={color}/><Reverse id={c.id} color={color}/></div>{c.sold?<em>{c.sold===owner?'YOURS':'SOLD'}</em>:<span className={'tag'+(poor?' poor':'')}><Money n={c.price}/></span>}</button>})}</div></div></>
}
