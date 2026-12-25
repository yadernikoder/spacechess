import {useEffect,useState} from 'react'
import {HURRY} from './cards.mjs'
import {voice} from './sfx'
// A burning fuse: what is left of a Bullet turn. The last five seconds tick.
export default function Fuse({due,foe}){
 const [now,tick]=useState(Date.now),left=Math.max(0,due-now),secs=Math.ceil(left/1000),hot=secs<=5
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),100);return ()=>clearInterval(t)},[due])
 useEffect(()=>{if(!foe&&hot&&secs>0)voice(15)},[secs,foe,hot])
 return <div className={'fuse'+(foe?' foe':'')+(hot?' hot':'')} role="timer" aria-label={secs+' seconds left'} style={{'--left':Math.min(1,left/HURRY)}}>{!foe&&<div><i/></div>}<b key={hot?secs:0}>{secs}</b></div>
}
