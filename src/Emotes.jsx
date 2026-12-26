import {sharp} from './lite'
import {useEffect,useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'
import {Glove} from './Hands'
import {Face} from './round'
import {Piece} from './art'
import {Back} from './Card'
import {EYES} from './Crop'
import {FlakeArt,backVars} from './looks'
import {Ball} from './tricks'
import {calm} from './spells'
import {beam,sfx} from './sfx'
import {EMOTES} from './skins.mjs'
export const [,POINT,SLAM,THINK,JUGGLE,LASER,SNAPS,FLAKE,SNOWBALL]=EMOTES.map((_,i)=>i),REST=30000,BURN_TIME=5000
export const LAST={[THINK]:3600,[JUGGLE]:4600,[LASER]:BURN_TIME+500}
export const emoteName={point:'Point',slam:'Table slam',think:'Think',juggle:'Juggle',laser:'Laser eyes',snap:'Brilliant snap',flake:'Snowflake',snowball:'Throw a snowball'}
// Four cards in the air, two hands below them.
function Juggling({skin,back,pile:pile0}){
 const box=useRef()
 useLayoutEffect(()=>{
  // One loop: thrown from the left hand, over the head, caught by the right and handed back underneath.
  const cards=[...box.current.querySelectorAll('.jugCard')],gloves=[...box.current.querySelectorAll('.glove')],start=performance.now(),TAU=Math.PI*2,T=1750,N=cards.length,R=128,HX=96,CY=-Math.sqrt(R*R-HX*HX),THROW=Math.PI-Math.asin(-CY/R);let frame,tossed=-1
  // The cards leave his own deck one by one, and go back into it when he is done.
  const near=!!box.current.closest('.near'),at=box.current.getBoundingClientRect(),pile=document.querySelector(near?'.aDeck':pile0||'.foeDeck'),p=pile?.getBoundingClientRect(),size=near?1:.72,dx=p?(p.left+p.width/2-at.left)/size:0,dy=p?(p.top+p.height/2-at.top)/size:30,ds=p?pile.offsetWidth/54/size:1,soft=v=>{const k=Math.max(0,Math.min(1,v));return k*k*(3-2*k)}
  const tick=now=>{
   const t=Math.max(0,now-start),end=t>3900?Math.min(1,(t-3900)/500):0,open=Math.min(1,t/450)*(1-end)
   cards.forEach((el,i)=>{
    // Slower at the top of the throw, quicker through the hands.
    const w=THROW+(t/T-i/N)*TAU,a=w-.3*Math.cos(w),x=Math.cos(a)*R,y=CY+Math.sin(a)*R,k=soft((t-i*110)/420)*(1-soft((t-3780-i*80)/400))
    el.style.transform=`translate(${dx+(x-dx)*k}px,${dy+(y-dy)*k-Math.sin(k*Math.PI)*34}px) rotate(${(a*180/Math.PI+90)*k}deg) scale(${ds+(1-ds)*k})`
   })
   const s=(t/T*N)%1,flick=Math.sin(s*TAU)*open
   gloves.forEach((el,i)=>{el.style.translate=i?`${-flick*7}px ${flick*13}px`:`${-flick*7}px ${-flick*15}px`})
   const beat=Math.floor(t/T*N);if(beat!==tossed&&t<3900){tossed=beat;sfx('draw',0,1.15+(beat%3)*.12)}
   if(t<4500)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(frame)
 },[])
 return <div className="juggle" ref={box} style={backVars(back)}><Glove name="open" skin={skin} turn={-14}/><Glove name="open" skin={skin} turn={14}/>{[0,1,2,3,4].map(i=><span key={i} className="jugCard"><Back/></span>)}</div>
}
function Lasers({eyes,aim,near}){
 const ref=useRef()
 useLayoutEffect(()=>{
  const c=ref.current,g=c.getContext('2d'),dpr=sharp(1.5);c.width=innerWidth*dpr;c.height=innerHeight*dpr;g.scale(dpr,dpr)
  const start=performance.now(),burns=[],sparks=[];let frame,at=null,was=start,hush=beam(BURN_TIME/1000);sfx('laser')
  const tick=now=>{
   const t=Math.max(0,now-start),dt=Math.max(0,Math.min(50,now-was));was=now;g.clearRect(0,0,innerWidth,innerHeight)
   const goal=aim(),from=eyes()
   if(goal){if(!at)at={...goal};const k=1-Math.exp(-dt/(near?34:150));at.x+=(goal.x-at.x)*k;at.y+=(goal.y-at.y)*k}
   const on=t<BURN_TIME&&at&&from
   if(on){const l=burns.at(-1);if(!l||Math.hypot(l.x-at.x,l.y-at.y)>5||now-l.t>160)burns.push({x:at.x,y:at.y,t:now});for(let i=0;i<3;i++){const a=Math.random()*7,s=.08+Math.random()*.36;sparks.push({x:at.x,y:at.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-.22,t:now})}}
   // Scorched wood cools from white to black.
   for(const b of burns){const age=(now-b.t)/2600;if(age>1)continue;g.globalAlpha=(1-age)*.75;g.fillStyle=age<.12?'#ffd08a':age<.35?'#e2441c':'#1a0608';g.beginPath();g.arc(b.x,b.y,7,0,7);g.fill()}
   g.globalAlpha=1;g.globalCompositeOperation='lighter';g.lineCap='round'
   if(on){
    const swell=Math.min(1,t/220)*(1+Math.sin(now/28)*.13)
    for(const e of from){for(const [w,col] of [[26,'#ff10204a'],[13,'#ff2b3a99'],[5,'#ffd6d6']]){g.lineWidth=w*swell;g.strokeStyle=col;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(at.x+(Math.random()-.5)*2,at.y+(Math.random()-.5)*2);g.stroke()}
     const q=g.createRadialGradient(e.x,e.y,0,e.x,e.y,24*swell);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ff4a5acc');q.addColorStop(1,'#ff102000');g.fillStyle=q;g.beginPath();g.arc(e.x,e.y,24*swell,0,7);g.fill()}
    const r=38+Math.random()*10,h=g.createRadialGradient(at.x,at.y,0,at.x,at.y,r);h.addColorStop(0,'#fff');h.addColorStop(.25,'#ffb36acc');h.addColorStop(1,'#ff200000');g.fillStyle=h;g.beginPath();g.arc(at.x,at.y,r,0,7);g.fill()
   }
   for(const s of sparks){const a=(now-s.t)/460;if(a>1)continue;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=.0011*dt;g.globalAlpha=1-a;g.fillStyle=a<.4?'#fff0c0':'#ff7a2c';g.fillRect(s.x-1.500,s.y-1.500,3,3)}
   g.globalAlpha=1;g.globalCompositeOperation='source-over'
   while(sparks.length&&now-sparks[0].t>460)sparks.shift();while(burns.length&&now-burns[0].t>2600)burns.shift()
   if(t<BURN_TIME+2600)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick);return ()=>{cancelAnimationFrame(frame);hush?.()}
 },[])
 return <canvas className="lasers" ref={ref}/>
}
const eyesOf=el=>{if(!el)return null;const r=el.getBoundingClientRect();return EYES.map(([x,y])=>({x:r.left+r.width*x,y:r.top+r.height*y}))}
function Act({act,done}){
 const {kind,near,pic,hat,color,skin,back,aim,seat,pile}=act,ref=useRef(),[spot]=useState(()=>{if(near)return null;const r=document.querySelector(seat||'.aRival .aHead')?.getBoundingClientRect();return r?{x:r.left+r.width/2,y:r.top+r.height/2,size:r.width}:{x:innerWidth/2,y:90,size:110}})
 useEffect(()=>{const t=setTimeout(done,LAST[kind]+(kind===LASER?2200:0));return ()=>clearTimeout(t)},[])
 const own=()=>near?ref.current?.querySelector('.actHead'):document.querySelector(seat||'.aRival .aPic')
 return <><div ref={ref} className={'act k'+kind+(near?' near':' far')} style={{'--last':LAST[kind]+'ms',...(spot?{left:spot.x,top:spot.y,'--h':spot.size+'px'}:{})}}>
   {near&&<div className="actHead">{pic!=null?<Face pic={pic} hat={hat}/>:<Piece p={{type:'k',color}}/>}</div>}
   {kind===THINK&&<><Glove name="chin" skin={skin}/><div className="hmm"><i/><i/><b><u/><u/><u/></b></div></>}
   {kind===JUGGLE&&<Juggling skin={skin} back={back} pile={pile}/>}</div>
  {kind===LASER&&<Lasers near={near} aim={aim} eyes={()=>eyesOf(own())}/>}</>
}
// A brilliant move deserves its badge, right on the piece.
// What is left of a snowball. It melts.
function Splat({at,size,done}){
 const ref=useRef()
 useEffect(()=>{let frame;const tick=()=>{const p=at();if(ref.current){ref.current.style.left=p.x+'px';ref.current.style.top=p.y+'px'}frame=requestAnimationFrame(tick)};tick();const t=setTimeout(done,6000);return ()=>{cancelAnimationFrame(frame);clearTimeout(t)}},[])
 return <div className="splatSnow" ref={ref} style={{'--b':size*1.150+'px'}}><svg viewBox="0 0 100 100"><path d="M50 8C58 18 66 6 74 16C80 26 94 24 92 38C88 48 100 54 92 64C82 70 86 84 72 84C62 82 60 96 48 92C40 84 28 94 22 82C20 72 4 70 8 56C16 48 2 40 12 30C22 28 20 14 32 14C40 18 42 6 50 8Z" fill="#fff" stroke="#a9cfe8" strokeWidth="3"/><path d="M30 40Q36 30 48 32M62 60Q68 66 60 72M40 66h6M68 38h5" stroke="#b8d6ea" strokeWidth="4" strokeLinecap="round" fill="none"/></svg></div>
}
function Badge({x,y,size,ice,done}){
 useEffect(()=>{const t=setTimeout(done,2300);return ()=>clearTimeout(t)},[])
 return <div className={'brill'+(ice?' ice':'')} style={{left:x,top:y,'--b':Math.max(76,size*1.25)+'px'}}><u/>{ice?<b><FlakeArt/></b>:<img src="./brilliant.png" alt=""/>}{Array.from({length:12},(_,i)=><i key={i} style={{'--a':i*30+'deg'}}/>)}</div>
}
export default function Stunts({api}){
 const [acts,set]=useState([]),n=useRef(0),off=key=>set(l=>l.filter(a=>a.key!==key))
 useImperativeHandle(api,()=>({
  play:act=>{if(calm())return;set(l=>[...l.filter(a=>a.badge||a.near!==act.near||a.seat!==act.seat),{...act,key:++n.current}])},
  badge:p=>set(l=>[...l,{...p,badge:true,key:++n.current}]),
  splat:p=>{if(!calm())set(l=>[...l,{...p,badge:true,splat:true,key:++n.current}])}
 }),[])
 return <div className="stunts" aria-hidden="true">{acts.map(a=>a.splat?<Splat key={a.key} {...a} done={()=>off(a.key)}/>:a.badge?<Badge key={a.key} {...a} done={()=>off(a.key)}/>:<Act key={a.key} act={a} done={()=>off(a.key)}/>)}</div>
}
// What each emote looks like on a button, in a case and on a shelf.
export const EmoteArt=({id})=>id==='point'||!id?<Glove name="point"/>:id==='flake'?<span className="emoArt"><Glove name="snap"/><b className="iceBadge"><FlakeArt/></b></span>:id==='snowball'?<span className="emoArt ballArt"><Ball/></span>:id==='snap'?<span className="emoArt"><Glove name="snap"/><img src="./brilliant.png" alt=""/></span>:id==='slam'?<span className="emoArt"><svg viewBox="0 0 100 100"><g fill="none" stroke="#ffb45e" strokeWidth="5" strokeLinecap="round"><path d="M8 82Q50 60 92 82M18 94Q50 78 82 94"/><path d="M14 50L4 40M86 50L96 40M50 14V4"/></g></svg><Glove name="fist"/></span>
 :id==='think'?<span className="emoArt big">🤔</span>:id==='juggle'?<span className="emoArt jug"><i/><i/><i/></span>:<span className="emoArt"><svg viewBox="0 0 100 100"><circle cx="50" cy="38" r="30" fill="#ffd05a" stroke="#6a3a08" strokeWidth="4"/><path d="M34 54Q50 62 66 54" fill="none" stroke="#6a3a08" strokeWidth="4" strokeLinecap="round"/><g strokeLinecap="round"><path d="M39 34L18 96M61 34L82 96" stroke="#ff2036" strokeWidth="11"/><path d="M39 34L18 96M61 34L82 96" stroke="#ffe0e0" strokeWidth="4"/></g></svg></span>
