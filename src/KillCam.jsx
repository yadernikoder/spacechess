// The move that won the game once more, slowly and from up close.
import {useLayoutEffect,useRef} from 'react'
import {calm,burst} from './spells'
import {hush,sfx,voice} from './sfx'
import {pace} from './pace'
export const KILL=3300,killFor=()=>calm()?0:KILL*(pace()==='fast'?.6:1)
const TILT=54,soft=k=>k*k*(3-2*k),clip=v=>Math.max(0,Math.min(1,v)),mix=(a,b,k)=>a+(b-a)*k
// men: {key,x,y,art}. Columns and rows count from the top left of the board as it is drawn.
export default function KillCam({cols,rows,men,from,to,prey,king,falls,cut,style,close}){
 const box=useRef(),floor=useRef(),hero=useRef(),lost=useRef(),crowned=useRef()
 useLayoutEffect(()=>{
  const len=killFor(),S=Math.max(64,Math.min(innerWidth,innerHeight*1.6)*.115),timers=[],later=(k,f)=>timers.push(setTimeout(f,k*len));let frame,hit=false
  box.current.style.setProperty('--s',S+'px')
  const start=performance.now(),dir=to.x>=from.x?1:-1
  sfx('whoosh',0,.5);later(.2,()=>voice(18));later(.33,()=>voice(18));later(.62,()=>{sfx(prey?'capture':'slam',0,.7);sfx('blast',60,1.5);const r=hero.current?.getBoundingClientRect();if(r){burst(r.left+r.width/2,r.top+r.height*.7,'#ffd58a',80,560);burst(r.left+r.width/2,r.top+r.height*.7,'#ff5a4a',40,380)}})
  const tick=now=>{
   const t=(now-start)/len,go=soft(clip((t-.16)/.46)),k=soft(clip(t/.75)),end=soft(clip((t-.66)/.22)),x=mix(from.x,to.x,go),y=mix(from.y,to.y,go),goal=king||to,fx=mix(mix(from.x,x,.7),mix(to.x,goal.x,.72),end),fy=mix(mix(from.y,y,.7),mix(to.y,goal.y,.72),end),turn=dir*mix(-34,22,k),zoom=mix(1.7,1.12,soft(clip(t*1.1)))+(t>.62&&t<.72?Math.sin((t-.62)*31.4)*.14:0)
   floor.current.style.transform=`translate(${(-fx-.5)*S}px,${(-fy-.5)*S}px)`;floor.current.parentNode.style.transform=`scale(${zoom}) rotateX(${TILT}deg) rotateZ(${turn}deg)`;box.current.style.setProperty('--up',`rotateZ(${-turn}deg) rotateX(${-TILT}deg)`)
   hero.current.style.translate=`${x*S}px ${y*S}px`;hero.current.firstChild.style.translate=`0 ${-Math.sin(go*Math.PI)*S*.5}px`
   if(t>.6&&!hit){hit=true;box.current.classList.add('struck')}
   if(lost.current&&t>.6){const f=clip((t-.6)/.3);lost.current.firstChild.style.transform=`var(--up) translate(${dir*f*S*2.4}px,${-Math.sin(f*2.4)*S*1.6}px) rotate(${dir*f*620}deg)`;lost.current.style.opacity=1-clip((f-.7)/.3)}
   if(falls&&crowned.current&&t>.72){const f=clip((t-.72)/.16);crowned.current.firstChild.style.transform=`var(--up) rotate(${dir*88*f*f}deg)`}
   if(t<1)frame=requestAnimationFrame(tick);else close()
  }
  tick(start);frame=requestAnimationFrame(tick)
  return ()=>{cancelAnimationFrame(frame);timers.forEach(clearTimeout)}
 },[])
 const spot=m=>({translate:`calc(var(--s)*${m.x}) calc(var(--s)*${m.y})`})
 return <button className="killCam" ref={box} style={style} aria-label="Kill cam" onClick={()=>{hush();close()}}><span className="kcStage"><span className="kcTurn"><span className="kcFloor" ref={floor}>
  {Array.from({length:cols*rows},(_,i)=>{const x=i%cols,y=i/cols|0;return cut?.(x,y)?null:<i key={i} className={((x+y)%2?'dark':'')+(king&&king.x===x&&king.y===y?' doom':x===from.x&&y===from.y||x===to.x&&y===to.y?' way':'')} style={spot({x,y})}/>})}
  {men.map(m=><b key={m.key} ref={m.hero?hero:m.lost?lost:m.king?crowned:null} className={m.hero?'hero':''} style={spot(m)}><span>{m.art}</span></b>)}</span></span></span><strong>KILL CAM</strong></button>
}
