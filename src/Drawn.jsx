import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowDownUp,Flame,Hand} from 'lucide-react'
import {CASH} from './cards.mjs'
import {Back,Face,Reverse,label} from './Card'
import {Coin as Bishoop} from './Rules'
import {flick} from './Arcana'
import {sfx} from './sfx'
import {calm} from './spells'
// The hand reaches for the deck and pulls the top card into the middle, where it turns over.
export function pullFrom(el,gesture){
 const centre=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}
 const pile=document.querySelector('.aDeck .cBack:nth-child(3)')
 if(calm()||!pile){sfx('flip',260);return}
 const a=centre(pile),b=centre(el),x=a.x-b.x,y=a.y-b.y,s=pile.offsetWidth/el.offsetWidth,WAIT=300,LONG=820,time={duration:LONG,delay:WAIT,fill:'backwards'},p='perspective(1000px) '
 el.animate([{transform:`translate(${x}px,${y}px) ${p}rotate(9deg) scale(${s})`,easing:'ease-in'},{transform:`translate(${x*.82}px,${y-el.offsetHeight*s*.45}px) ${p}rotate(3deg) scale(${s*1.1})`,offset:.3,easing:'ease-in-out'},
  {transform:`translate(${x*.2}px,${y*.2-24}px) ${p}rotateY(90deg) scale(.92)`,offset:.68},{transform:`translate(${x*.2}px,${y*.2-24}px) ${p}rotateY(-90deg) scale(.92)`,offset:.68,easing:'ease-out'},{transform:`translate(0px,0px) ${p}rotateY(0deg) scale(1)`}],time)
 el.querySelector('.drawnBack').animate([{opacity:1},{opacity:1,offset:.68},{opacity:0,offset:.68},{opacity:0}],time)
 sfx('draw',WAIT);sfx('flip',WAIT+LONG*.62)
 const at=()=>{if(!el.isConnected)return null;const r=el.getBoundingClientRect();return {x:r.left+r.width*.62,y:r.top+r.height*.6}}
 gesture([{t:WAIT-20,at,pose:'pinch'},{t:WAIT+LONG,at,pose:'pinch'},{t:WAIT+LONG+140,at,pose:'open'}])
}
// A card fresh from the deck, held up in the middle: keep it or burn it. Only a full hand has to give one up for it.
export default function Drawn({id,hand,color,busy,place,pull}){
 const [turned,flip]=useState(false),big=useRef(),row=useRef(),box=useRef()
 useLayoutEffect(()=>pull(big.current),[]);useEffect(()=>box.current.focus(),[id])
 const at=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}
 return <div className="drawn" role="dialog" aria-modal="true" aria-label={'New card: '+label(id)} tabIndex={-1} ref={box}>
  <button className="drawnCard" ref={big} aria-label={'Flip '+label(id)} onClick={()=>{sfx('flip',0,.85);flip(!turned)}} onContextMenu={e=>{e.preventDefault();sfx('flip',0,.85);flip(!turned)}}><div className={'cFlip'+(turned?' round':'')}><Face id={id} color={color}/><Reverse id={id} color={color}/></div><span className="drawnBack"><Back/></span></button>
  <div className="drawnPick">{hand.length<5&&<button className="keepIt" disabled={busy} aria-label={'Keep '+label(id)} onClick={()=>place(hand.length,at(big.current),null)}><Hand/>Keep</button>}<button className="burnIt" aria-label={'Burn '+label(id)+' for '+CASH+' bishoops'} disabled={busy} onClick={()=>place(-1,at(big.current),at(big.current))}><Flame/>+{CASH}<Bishoop/></button></div>
  {hand.length>=5&&<><ArrowDownUp className="drawnSwap" aria-hidden="true"/><div className="swapRow" ref={row} role="group" aria-label="Replace a card">{hand.map((v,i)=><button key={i} className="toss" disabled={busy} aria-label={'Replace '+label(v)} onPointerEnter={()=>flick(i)} onClick={e=>place(i,at(big.current),at(e.currentTarget))}><Face id={v} color={color}/><b><ArrowDownUp/></b></button>)}</div></>}
 </div>
}
