import {useLayoutEffect,useRef} from 'react'
import {Face,Back} from './Card'
// A card pulled out of one hand and into the other.
export default function Snatch({id,color,from,to,delay,shown,skin,done}){
 const ref=useRef()
 useLayoutEffect(()=>{
  const el=ref.current,w=el.offsetWidth/2,h=el.offsetHeight/2
  const at=(p,s,r)=>`translate(${p.x-w}px,${p.y-h}px) rotate(${r}deg) scale(${s})`
  const mid={x:(from.x+to.x)/2+90,y:(from.y+to.y)/2}
  const a=el.animate([{transform:at(from,from.scale,0),easing:'ease-in'},{transform:at({x:from.x-6,y:from.y+(to.y<from.y?14:-14)},from.scale*1.08,-9),offset:.16},{transform:at({x:from.x+6,y:from.y},from.scale*1.08,9),offset:.28,easing:'cubic-bezier(.6,0,.3,1)'},
   {transform:at(mid,.9,-200),offset:.68},{transform:at(to,to.scale,-360),opacity:1,offset:.96},{transform:at(to,to.scale,-360),opacity:0}],{duration:780,delay,fill:'both'})
  a.onfinish=done
  const t=setTimeout(done,delay+1000)
  return ()=>{clearTimeout(t);a.cancel()}
 },[])
 return <div className={'cast card snatch'+(shown?'':' faceless')} ref={ref} style={skin} aria-hidden="true">{shown?<Face id={id} color={color}/>:<Back/>}</div>
}
