import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Face,Reverse,label} from './Card'
import {deck} from './cards.mjs'
import {PICK,picker} from './draft.mjs'
import {calm} from './spells'
import {sfx,voice} from './sfx'
function Turn({ends}){
 const [now,tick]=useState(Date.now),left=Math.max(0,Math.min(PICK,ends-now)),secs=Math.ceil(left/1000),hot=secs<=5
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),100);return ()=>clearInterval(t)},[ends])
 useEffect(()=>{if(hot&&secs>0)voice(15)},[secs,hot])
 return <div className={'fuse patience'+(hot?' hot':'')} role="timer" aria-label={secs+' seconds left'} style={{'--left':left/PICK}}><div><i/></div><b key={hot?secs:0}>{secs}</b></div>
}
// Before the first move: the cards lie face up, and everybody takes one in turn.
export default function Draft({market,ends,seats,buyer,busy,pick,spots,leaving}){
 const [turned,flip]=useState(null),box=useRef(),held=useRef(0),now=leaving?null:picker(market),mine=now===buyer
 useLayoutEffect(()=>{
  box.current.focus({preventScroll:true});if(calm())return
  box.current.querySelectorAll('.ware').forEach((el,i)=>{el.animate([{transform:`translateY(-60vh) rotate(${i%2?-50:50}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:420,delay:120+i*90,fill:'backwards',easing:'cubic-bezier(.2,1.1,.4,1)'});sfx('flip',140+i*90,.95+i*.03)})
 },[])
 useLayoutEffect(()=>{spots.current=[...box.current.querySelectorAll('.ware')].map(el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})})
 const was=useRef(false);useEffect(()=>{if(mine&&!was.current)sfx('bell',0,1.3);was.current=mine},[mine])
 const hold=i=>e=>{if(e.pointerType==='mouse')return;clearTimeout(held.current);held.current=setTimeout(()=>{flip(v=>v===i?null:i);held.current=-1},430)}
 return <div className={'bazaar draft'+(leaving?' leaving':'')} ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Card draft"><div className="bazaarIn">
  <h2>Card draft</h2><Turn ends={ends}/>
  <div className="wares" style={{'--n':Math.ceil(market.cards.length/2)}}>{market.cards.map((c,i)=>{
   const who=seats.find(p=>p.color===c.sold),off=!!(c.sold||!mine||busy||leaving)
   return <div className="wareSpot" key={i}><button className={'ware'+(c.sold?' sold':'')+(turned===i?' read':'')} aria-disabled={off} aria-label={label(c.id)+(who?', '+who.name:'')+(turned===i?'. '+deck[c.id][3]:'')}
    onPointerDown={hold(i)} onPointerUp={()=>{if(held.current!==-1)clearTimeout(held.current)}} onPointerCancel={()=>clearTimeout(held.current)} onContextMenu={e=>{e.preventDefault();if(held.current===-1)return;sfx('flip',0,.85);flip(v=>v===i?null:i)}}
    onClick={()=>{if(held.current===-1){held.current=0;return}if(!off)pick(i)}}>
    <div className="cFlip"><Face id={c.id} color={buyer}/><Reverse id={c.id} color={buyer}/></div>{who&&<em style={who.tint?{color:who.tint}:undefined}>{who.name}</em>}</button></div>})}</div>
  <div className="pickers">{seats.map(p=>{const got=market.cards.filter(c=>c.sold===p.color),n=market.order.filter(c=>c===p.color).length
   return <div key={p.color} className={'picker'+(now===p.color?' now':'')} style={p.tint?{'--team':p.tint}:undefined}><strong>{p.name}</strong><span>{Array.from({length:n},(_,i)=><i key={i} className={got[i]?'in':''}>{got[i]&&<Face id={got[i].id} color={buyer}/>}</i>)}</span></div>})}</div>
 </div></div>
}
