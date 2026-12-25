import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Gavel,Mail,Minus,Plus} from 'lucide-react'
import {Face,Reverse,label} from './Card'
import {deck} from './cards.mjs'
import {Money} from './Rules'
import {Dealer,Patience} from './Market'
import {calm} from './spells'
import {sfx,voice} from './sfx'
// One card, two sealed bids. Nobody sees a number before both are in.
export default function Auction({market,ends,seats,buyer,busy,bid,leave,choose}){
 const me=seats.find(p=>p.color===buyer),foe=seats.find(p=>p.color!==buyer),mine=market.bid||0,out=!!market.out[buyer],least=Math.max(mine+1,market.floor||0),top=me.banned?0:me.coins,can=least<=top
 const [sum,set]=useState(least),[turned,flip]=useState(false),box=useRef()
 useLayoutEffect(()=>{
  box.current.focus({preventScroll:true});voice(19)
  if(calm())return
  box.current.querySelector('.dealer').animate([{transform:'translateY(70%) scale(.8)',opacity:0},{transform:'translateY(-6%)',opacity:1,offset:.7},{transform:'none'}],{duration:560,easing:'cubic-bezier(.2,.9,.3,1)'})
  box.current.querySelector('.lot').animate([{transform:'translateY(-120px) rotateY(180deg) scale(.3)',opacity:0},{transform:'none',opacity:1}],{duration:620,delay:560,fill:'backwards',easing:'cubic-bezier(.2,1.2,.4,1)'});sfx('flip',640)
 },[])
 useEffect(()=>{set(Math.min(Math.max(least,mine?mine+5:5),Math.max(least,top)))},[buyer,mine])
 // Someone already bid exactly that: go at least one higher.
 useEffect(()=>{if(!market.floor)return;voice(22);set(v=>Math.max(v,least));if(!calm())box.current.querySelector('.bidRow')?.animate([-9,8,-6,4,0].map(x=>({translate:x+'px'})),320)},[market.floor])
 // Every raise is heard, whoever made it. What it was stays secret.
 const raises=market.times.w+market.times.b,heard=useRef(raises)
 useEffect(()=>{if(raises>heard.current){voice(18);sfx('leaf',60,1.2)}heard.current=raises},[raises])
 const step=n=>{sfx('click',0,1+(sum+n)/200);set(v=>Math.max(least,Math.min(top,v+n)))}
 return <div className="bazaar auction" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Auction"><div className="bazaarIn">
  <Dealer/><div className="cloth"><Patience ends={ends}/>
  <button className="lot" aria-label={label(market.lot)+(turned?'. '+deck[market.lot][3]:'')} onClick={()=>{sfx('flip',0,.85);flip(!turned)}} onContextMenu={e=>{e.preventDefault();sfx('flip',0,.85);flip(!turned)}}><div className={'cFlip'+(turned?' round':'')}><Face id={market.lot} color={buyer}/><Reverse id={market.lot} color={buyer}/></div></button>
  {out||!can?<div className="sealed"><Mail/>{mine>0&&<Money n={mine}/>}</div>:<div className="bidRow"><button aria-label="5 less" disabled={sum<=least} onClick={()=>step(-5)}><Minus/></button><span><Money n={sum}/>{market.floor>0&&<small>≥ {market.floor}</small>}</span><button aria-label="5 more" disabled={sum>=top} onClick={()=>step(5)}><Plus/></button>
   <input type="range" min={least} max={Math.max(least+1,top)} value={sum} aria-label="Your bid" onChange={e=>set(Math.min(top,Number(e.target.value)))}/>
   <button className="primary" disabled={busy} onClick={()=>bid(sum)}><Gavel/>Bid</button></div>}
  <div className="bidders">{[me,foe].map(p=>{const gone=!!market.out[p.color],mineToo=p.color===buyer
   return <div key={p.color} className={'bidder'+(gone?' gone':'')+(mineToo?' on':'')} onClick={p.mine&&!mineToo?()=>{sfx('flip',0,1.2);choose(p.color)}:undefined}><strong>{p.name}</strong>{p.coins!=null&&<Money n={p.coins}/>}
    <span className="bidCount" key={market.times[p.color]} aria-label={market.times[p.color]+' bids'}>{market.times[p.color]>0&&<><Mail/>{mineToo?<Money n={mine}/>:'×'+market.times[p.color]}</>}</span>
    {gone?<em>OUT</em>:mineToo?<button className="imOut" disabled={busy} onClick={e=>{e.stopPropagation();sfx('page',0,1.4);leave(p.color)}}>I’m out</button>:<i className="mulling" aria-label="Deciding"><u/><u/><u/></i>}</div>})}</div>
  </div></div></div>
}
// Both envelopes open at once.
export function Sold({sold,seats}){
 useEffect(()=>{voice(18);sfx('leaf',500);sfx('leaf',620);sfx('coins',1350);const t=setTimeout(()=>voice(sold.winner?20:22),1300);return ()=>clearTimeout(t)},[])
 return <div className="bazaar auction soldShow" role="status"><div className="bazaarIn"><Dealer/><div className="cloth"><div className={'lot'+(sold.winner?'':' kept')}><Face id={sold.id} color={sold.winner||'w'}/></div>
  <div className="envelopes">{seats.map(p=><div key={p.color} className={'envelope'+(p.color===sold.winner?' won':'')}><strong>{p.name}</strong><span><Money n={sold.bids[p.color]}/></span>{p.color===sold.winner&&<em>SOLD</em>}</div>)}</div></div></div></div>
}
