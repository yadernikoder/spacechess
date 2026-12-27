import {useEffect,useRef} from 'react'
import {Piece} from './art'
import {Coin} from './Rules'
// Small marks that hang on squares: what an insured piece is worth by now, and who the medic is bringing.
export default function Tags({spot,tags}){
 const box=useRef(),at=useRef(spot);at.current=spot
 useEffect(()=>{
  let frame;const place=()=>{box.current?.querySelectorAll('[data-at]').forEach(el=>{const p=at.current(el.dataset.at,el.dataset.kind==='medic'?.35:.05);el.style.setProperty('--s',p.size+'px');el.style.transform=`translate(${p.x}px,${p.y}px)`});frame=requestAnimationFrame(place)}
  place();return ()=>cancelAnimationFrame(frame)
 },[])
 return <div className="tags" ref={box} aria-hidden="true">{tags.map(t=><div key={t.kind+t.square} data-at={t.square} data-kind={t.kind} style={t.tint?{'--team':t.tint}:undefined}>{t.kind==='medic'?<span className="tagMedic" style={t.dye?{'--inkw':t.dye}:undefined}><Piece p={{type:t.type,color:t.color}}/><b key={t.left}>{t.left}</b></span>:<span className="tagCoin"><Coin/>{t.worth}</span>}</div>)}</div>
}
