import {useLayoutEffect,useRef,useState} from 'react'
import {Offer} from './Rules'
import {calm} from './spells'
const FALL=640,OPEN=460
const Seal=()=><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 4Q74 1 81 12Q95 10 99 24Q113 29 109 44Q120 55 111 67Q116 82 102 88Q99 103 84 102Q74 115 60 108Q46 116 36 103Q21 104 18 89Q4 83 9 68Q0 56 11 44Q7 29 21 24Q26 10 40 12Q47 1 60 4Z" fill="#b01f36"/><circle cx="60" cy="57" r="39" fill="#cf3349" stroke="#8a1226" strokeWidth="4"/><path d="M45 82Q52 75 52 68Q37 54 60 32L67 38L58 50L72 41Q83 55 68 68Q68 75 75 82Z" fill="#7a0f22"/><circle cx="60" cy="29" r="5" fill="#7a0f22"/><path d="M30 40Q38 24 54 22" fill="none" stroke="#ff9aa6" strokeWidth="5" strokeLinecap="round" opacity=".7"/></svg>
// A rolled decree falls out of the sky, lands mid-screen and opens. It is stamped or torn, never ignored.
export default function Decree({offer,hand,home,answer,effect,done}){
 const [choice,choose]=useState(null)
 const scene=useRef(),fly=useRef(),sheet=useRef(),top=useRef(),low=useRef(),seal=useRef(),timers=useRef([])
 const after=(ms,fn)=>timers.current.push(setTimeout(fn,ms))
 const roll=(open,delay,duration)=>{
  const h=sheet.current.offsetHeight/2,o={duration,delay,fill:'both',easing:open?'cubic-bezier(.3,1.25,.5,1)':'cubic-bezier(.5,0,.8,.4)'}
  const shut={clipPath:'inset(50% -20px 50% -20px)'},wide={clipPath:'inset(0% -20px 0% -20px)'}
  sheet.current.animate(open?[shut,wide]:[wide,shut],{...o,easing:open?'cubic-bezier(.3,.9,.4,1)':o.easing})
  for(const [rod,way] of [[top,1],[low,-1]]){const a={transform:`translateY(${way*h}px)`},b={transform:'none'};rod.current.animate(open?[a,b]:[b,a],{...o,easing:open?'cubic-bezier(.3,.9,.4,1)':o.easing})}
 }
 useLayoutEffect(()=>{
  scene.current.focus({preventScroll:true})
  if(calm()){effect('open');return}
  fly.current.animate([
   {transform:'translate(26vw,-95vh) rotate(-560deg) scale(.25)',easing:'cubic-bezier(.35,0,.75,.6)'},
   {transform:'translate(0,0) rotate(0deg) scale(1.16)',offset:.74},{transform:'translateY(16px) scale(1.12,.86)',offset:.82},{transform:'none'}],{duration:FALL*1.25,fill:'both'})
  roll(true,FALL+60,OPEN)
  after(FALL*.92,()=>effect('land'));after(FALL+30,()=>effect('open'))
  return ()=>timers.current.forEach(clearTimeout)
 },[])
 function pick(yes){
  if(choice!=null)return
  choose(yes);answer(yes)
  if(calm())return after(yes?500:100,done)
  if(yes){
   seal.current.animate([{opacity:0,transform:'scale(4) rotate(-50deg)'},{opacity:1,transform:'scale(.86) rotate(-14deg)',offset:.75},{opacity:1,transform:'scale(1) rotate(-14deg)'}],{duration:300,fill:'both',easing:'ease-in'})
   fly.current.animate([{transform:'none'},{transform:'scale(.965) rotate(-.8deg)'},{transform:'none'}],{duration:220,delay:225})
   after(230,()=>effect('stamp'))
   roll(false,850,260)
   seal.current.animate([{opacity:1},{opacity:0}],{duration:160,delay:900,fill:'forwards'})
   const r=fly.current.getBoundingClientRect(),to=home()
   fly.current.animate([{transform:'none',opacity:1},{transform:`translate(${(to.x-r.left-r.width/2)*.45}px,${(to.y-r.top-r.height/2)*.45-110}px) rotate(200deg) scale(.6)`,opacity:1,offset:.5},{transform:`translate(${to.x-r.left-r.width/2}px,${to.y-r.top-r.height/2}px) rotate(360deg) scale(.12)`,opacity:.2}],{duration:460,delay:1080,fill:'both',easing:'ease-in'})
   after(1550,()=>{effect('home',to);done()})
  }else{
   // Two copies of the page, cut along the same jagged line.
   const page=fly.current,edge=Array.from({length:13},(_,i)=>[50+(i%2?3.2:-3.2)+Math.sin(i*2.1)*2,i/12*110-5])
   const left=`polygon(-10% -5%,${edge.map(([x,y])=>x+'% '+y+'%').join()},-10% 105%)`,right=`polygon(110% -5%,${edge.map(([x,y])=>x+'% '+y+'%').join()},110% 105%)`
   for(const [clip,way] of [[left,-1],[right,1]]){
    const half=page.cloneNode(true)
    half.classList.add('torn');half.setAttribute('aria-hidden','true');half.style.clipPath=clip
    page.parentNode.appendChild(half)
    half.animate([{transform:'none'},{transform:`translate(${way*16}px,-6px) rotate(${way*3}deg)`,offset:.22,easing:'cubic-bezier(.5,0,.9,.5)'},{transform:`translate(${way*190}px,95vh) rotate(${way*75}deg)`,opacity:.9}],{duration:820,fill:'both',easing:'ease-out'})
   }
   page.style.visibility='hidden'
   after(840,done)
  }
 }
 return <div className={'decree'+(choice==null?'':' leaving')} ref={scene} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Game rule"><div className="decreeRays"/>
  <div className="decreeStack"><div className="scroll" ref={fly}><div className="rod" ref={top}/><div className="sheet" ref={sheet}><Offer offer={offer} hand={hand} busy={choice!=null} answer={pick}/></div><div className="rod" ref={low}/><div className="waxSeal" ref={seal}><Seal/></div></div></div></div>
}
