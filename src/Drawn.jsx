import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowDownUp,Flame,Hand} from 'lucide-react'
import {CASH} from './cards.mjs'
import {Back,Face,Reverse,label} from './Card'
import {Coin as Bishoop} from './Rules'
import {flick} from './Arcana'
import {sfx} from './sfx'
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
