import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Gavel,Mail,Minus,Plus} from 'lucide-react'
import {Face,Reverse,label} from './Card'
import {deck} from './cards.mjs'
import {Money} from './Rules'
import {Dealer,Patience} from './Market'
import {calm} from './spells'
import {sfx,voice} from './sfx'
// One card, two sealed bids. Nobody sees a number before both are in.
export default function Auction({market,ends,seats,buyer,busy,bid}){
 const me=seats.find(p=>p.color===buyer),sent=market.bid!=null,[sum,set]=useState(0),[turned,flip]=useState(false),box=useRef(),top=me.banned?0:me.coins
 useLayoutEffect(()=>{
  box.current.focus({preventScroll:true});voice(19)
  if(calm())return
  box.current.querySelector('.dealer').animate([{transform:'translateY(70%) scale(.8)',opacity:0},{transform:'translateY(-6%)',opacity:1,offset:.7},{transform:'none'}],{duration:560,easing:'cubic-bezier(.2,.9,.3,1)'})
  box.current.querySelector('.lot').animate([{transform:'translateY(-120px) rotateY(180deg) scale(.3)',opacity:0},{transform:'none',opacity:1}],{duration:620,delay:560,fill:'backwards',easing:'cubic-bezier(.2,1.2,.4,1)'});sfx('flip',640)
 },[])
 useEffect(()=>{set(0)},[buyer])
 const step=n=>{sfx('click',0,1+(sum+n)/200);set(v=>Math.max(0,Math.min(top,v+n)))}
 return <div className="bazaar auction" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Auction"><div className="bazaarIn">
  <Dealer/><div className="cloth"><Patience ends={ends}/>
  <button className="lot" aria-label={label(market.lot)+(turned?'. '+deck[market.lot][3]:'')} onClick={()=>{sfx('flip',0,.85);flip(!turned)}} onContextMenu={e=>{e.preventDefault();sfx('flip',0,.85);flip(!turned)}}><div className={'cFlip'+(turned?' round':'')}><Face id={market.lot} color={buyer}/><Reverse id={market.lot} color={buyer}/></div></button>
  {sent?<div className="sealed"><Mail/></div>:<div className="bidRow"><button aria-label="5 less" disabled={sum<=0} onClick={()=>step(-5)}><Minus/></button><Money n={sum}/><button aria-label="5 more" disabled={sum>=top} onClick={()=>step(5)}><Plus/></button>
   <input type="range" min="0" max={Math.max(1,top)} value={sum} disabled={!top} aria-label="Your bid" onChange={e=>set(Number(e.target.value))}/>
   <button className="primary" disabled={busy} onClick={()=>{sfx('page',0,1.2);bid(sum)}}><Gavel/>Bid</button></div>}
  <div className="bidders">{seats.map(p=><div key={p.color} className={'bidder'+(p.color===buyer?' on':'')}><strong>{p.name}</strong>{p.coins!=null&&<Money n={p.coins}/>}{market.placed[p.color]?<Mail className="inEnvelope" aria-label="Bid is in"/>:p.color===buyer?null:<i className="mulling" aria-label="Deciding"><u/><u/><u/></i>}</div>)}</div>
  </div></div></div>
}
// Both envelopes open at once.
export function Sold({sold,seats}){
 useEffect(()=>{voice(18);sfx('leaf',500);sfx('leaf',620);sfx('coins',1350);const t=setTimeout(()=>voice(sold.winner?20:22),1300);return ()=>clearTimeout(t)},[])
 return <div className="bazaar auction soldShow" role="status"><div className="bazaarIn"><Dealer/><div className="cloth"><div className={'lot'+(sold.winner?'':' kept')}><Face id={sold.id} color={sold.winner||'w'}/></div>
  <div className="envelopes">{seats.map(p=><div key={p.color} className={'envelope'+(p.color===sold.winner?' won':'')}><strong>{p.name}</strong><span><Money n={sold.bids[p.color]}/></span>{p.color===sold.winner&&<em>SOLD</em>}</div>)}</div></div></div></div>
}
