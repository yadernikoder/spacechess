import {useLayoutEffect,useRef} from 'react'
import {burst,ring,dust,calm} from './spells'
export const LAUNCH=800,FLIGHT=1200
const rays=Array.from({length:16},(_,i)=><path key={i} d="M60 14L56 27H64Z" transform={`rotate(${i*22.5} 60 60)`}/>)
const Heads=()=><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="59" fill="#f2b632"/><circle cx="60" cy="60" r="50" fill="#ffd866" stroke="#a86a0c" strokeWidth="2.5"/><g fill="#c98412">{rays}</g>
 <g fill="#8a4f06"><path d="M36 80H84L88 46L73 60L60 36L47 60L32 46Z"/><circle cx="32" cy="43" r="4.5"/><circle cx="60" cy="32" r="4.5"/><circle cx="88" cy="43" r="4.5"/></g><path d="M37 86H83" stroke="#8a4f06" strokeWidth="5"/></svg>
const Tails=()=><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="59" fill="#8b88b5"/><circle cx="60" cy="60" r="50" fill="#b9b8dc" stroke="#4c4777" strokeWidth="2.5"/><circle cx="60" cy="60" r="42" fill="none" stroke="#6d69a0" strokeWidth="2" strokeDasharray="3 7"/>
 <path d="M68 28A34 34 0 1 0 90 76A28 28 0 0 1 68 28" fill="#3b3568"/><path d="M80 38L82.500 45.500L90 48L82.500 50.500L80 58L77.500 50.500L70 48L77.500 45.500Z" fill="#3b3568"/></svg>
// A thick coin made of stacked rims, thrown up from the board.
export default function Coin({at,side,done}){
 const box=useRef(),body=useRef(),shade=useRef()
 useLayoutEffect(()=>{
  const half=side==='tails'?180:0,quiet=calm(),wait=quiet?0:LAUNCH
  const end=setTimeout(done,quiet?1500:LAUNCH+FLIGHT+950)
  const land=setTimeout(()=>{
   if(side==='heads'){burst(at.x,at.y,'#ffcf4a',90,620);ring(at.x,at.y,'#ffd866',at.size*5,0,.55);ring(at.x,at.y,'#fff3c4',at.size*3,90,.55)}
   else{dust(at.x,at.y,'#8f8bd0');dust(at.x,at.y,'#5a5494',60);ring(at.x,at.y,'#8f8bd0',at.size*2.4,0,.55)}
  },quiet?0:LAUNCH+FLIGHT)
  if(quiet)body.current.style.transform=`rotateX(${half}deg)`
  else{
   const up=Math.min(at.y-70,innerHeight*.42),timing={delay:wait,fill:'both'}
   box.current.animate([
    {transform:'translateY(0) scale(.35)',opacity:0},{transform:'translateY(0) scale(.7)',opacity:1,offset:.03,easing:'cubic-bezier(.1,.7,.4,1)'},
    {transform:`translateY(${-up}px) scale(1.5)`,offset:.44,easing:'cubic-bezier(.6,0,.9,.4)'},
    {transform:'translateY(0) scale(1)',offset:.8,easing:'ease-out'},{transform:'translateY(-34px) scale(1.06)',offset:.9,easing:'ease-in'},{transform:'none',opacity:1}],{...timing,duration:FLIGHT*1.18})
   body.current.animate([{transform:'rotateX(0) rotateZ(-8deg)',easing:'cubic-bezier(.2,.5,.6,1)'},{transform:`rotateX(${1800+half}deg) rotateZ(10deg)`,offset:.8},{transform:`rotateX(${2160+half}deg) rotateZ(0)`}],{...timing,duration:FLIGHT*1.18})
   shade.current.animate([{opacity:0,scale:.4},{opacity:.6,offset:.05},{opacity:.15,scale:.45,offset:.44},{opacity:.6,scale:1,offset:.8},{opacity:.55,scale:1}],{...timing,duration:FLIGHT*1.18})
  }
  return ()=>{clearTimeout(end);clearTimeout(land)}
 },[])
 return <div className={'coin '+side} style={{left:at.x,top:at.y,'--land':(calm()?0:LAUNCH+FLIGHT)+'ms'}} aria-hidden="true">
  <div className="coinShade" ref={shade}/><div className="coinBox" ref={box}><div className="coinBody" ref={body}>
  {Array.from({length:9},(_,i)=><i key={i} style={{transform:`translateZ(${i-4}px)`}}/>)}
  <div className="coinFace">{<Heads/>}</div><div className="coinFace back">{<Tails/>}</div></div></div>
  <strong>{side==='heads'?'×2':'SKIPPED'}</strong></div>
}
