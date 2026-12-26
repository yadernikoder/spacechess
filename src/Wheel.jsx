import {useEffect,useRef,useState} from 'react'
import {MODS,SPINNING,held} from './cards.mjs'
import {calm} from './spells'
import {sfx} from './sfx'
const TONE=['#5aa9ff','#f2b632','#a06bff'],DARK=['#1c4f95','#8a5608','#4d25a0']
// One small picture for each modificator.
export const ModArt=({id})=><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">{id===0?<><rect x="7" y="17" width="23" height="33" rx="4" fill="#fff" stroke="#12284d" strokeWidth="3" transform="rotate(-12 18 34)"/><rect x="33" y="17" width="23" height="33" rx="4" fill="#fff" stroke="#12284d" strokeWidth="3" transform="rotate(12 45 34)"/><path d="M32 6V20M25 12H39M22 50L25 33C14 22 26 18 32 28C38 18 50 22 39 33L42 50Z" fill="#5aa9ff" stroke="#12284d" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/></>:
 id===1?<><circle cx="26" cy="36" r="20" fill="#ffd23f" stroke="#5a3400" strokeWidth="3"/><circle cx="26" cy="36" r="13" fill="none" stroke="#b97a08" strokeWidth="2.500"/><path d="M26 27V36L33 40" fill="none" stroke="#5a3400" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><circle cx="47" cy="18" r="11" fill="#fff" stroke="#5a3400" strokeWidth="3"/><path d="M42 18H52M47 13V23" stroke="#5a3400" strokeWidth="3.500" strokeLinecap="round"/></>:
 <><path d="M32 32C24 18 6 18 6 32S24 46 32 32S58 18 58 32S40 46 32 32Z" fill="none" stroke="#1d0a40" strokeWidth="12"/><path d="M32 32C24 18 6 18 6 32S24 46 32 32S58 18 58 32S40 46 32 32Z" fill="none" stroke="#ffa03c" strokeWidth="6"/><path d="M32 32C24 18 6 18 6 32S24 46 32 32" fill="none" stroke="#5cc8ff" strokeWidth="6"/></>}</svg>
const at=(deg,r)=>{const t=(deg-90)*Math.PI/180;return [100+Math.cos(t)*r,100+Math.sin(t)*r]}
// The big wheel. It turns, it stops, and what it says is on the whole table.
export default function Wheel({mod,mods}){
 const seen=useRef(mod?.n||0),[now,turn]=useState(null)
 useEffect(()=>{
  if(!mod||mod.n<=seen.current)return
  seen.current=mod.n;const rest=(mods||[]).filter(id=>id===mod.id||!held(mod).includes(id)),pool=rest.length?rest:[mod.id],slots=pool.length===1?[pool[0],pool[0],pool[0],pool[0]]:Array.from({length:pool.length*2},(_,i)=>pool[i%pool.length]),step=360/slots.length,hits=slots.flatMap((id,i)=>id===mod.id?[i]:[]),stop=hits[Math.floor(Math.random()*hits.length)]
  const to=360*(calm()?0:6)-stop*step+(Math.random()-.5)*step*.55,quiet=calm(),time=quiet?0:3000,timers=[]
  turn({key:mod.n,id:mod.id,slots,step,to,time})
  if(!quiet){sfx('whoosh',0,.8);for(let k=1,total=Math.floor(to/step);k<=total;k++){const p=k/total,t=1-(1-p)**(1/3.200);if(total-k<13||k%2===0)timers.push(setTimeout(()=>sfx('tick',0,1.2+p*.3),t*time))}}
  timers.push(setTimeout(()=>sfx('stamp'),time+80),setTimeout(()=>turn(null),quiet?1800:SPINNING-250))
  return ()=>timers.forEach(clearTimeout)
 },[mod?.n])
 if(!now)return null
 const {slots,step,to,time,id}=now
 return <div className="wheel" key={now.key} role="status" style={{'--to':to+'deg','--spin':time+'ms','--tone':TONE[id]}}><div className="wheelBody"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98" fill="#160a24"/><circle cx="100" cy="100" r="95" fill="none" stroke="#f0c878" strokeWidth="5"/>
  <g className="wheelSpin">{slots.map((m,i)=>{const [x,y]=at((i-.5)*step,90),[u,v]=at((i+.5)*step,90),[p,q]=at(i*step,58);return <g key={i}><path d={`M100 100L${x} ${y}A90 90 0 0 1 ${u} ${v}Z`} fill={i%2?DARK[m]:TONE[m]} stroke="#160a24" strokeWidth="2.500"/><g transform={`translate(${p} ${q}) rotate(${i*step}) translate(-17 -17) scale(.53)`}><ModArt id={m}/></g></g>})}{slots.map((_,i)=>{const [x,y]=at((i+.5)*step,95);return <circle key={i} cx={x} cy={y} r="3.200" fill="#fff3c4"/>})}</g>
  <circle cx="100" cy="100" r="13" fill="#f0c878" stroke="#160a24" strokeWidth="4"/><path d="M100 26L88 -2H112Z" fill="#fff" stroke="#160a24" strokeWidth="4" strokeLinejoin="round"/></svg></div>
  <div className="wheelSays"><ModArt id={id}/><strong>{MODS[id][0]}</strong><span>{MODS[id][1]}</span></div></div>
}
export const ModTag=({mod})=>mod?<div className="modTags">{held(mod).map(id=><span className="modTag" style={{'--tone':TONE[id]}} title={MODS[id][1]} key={id}><ModArt id={id}/><b>{MODS[id][0]}</b></span>)}</div>:null
// A bolt out of the sky, and what is left of whoever stood there.
export const Bolt=({x,y,size,seed=1})=>{const zig=(n,w)=>{let s='M'+x+' -20';for(let i=1;i<n;i++)s+=`L${x+Math.sin(seed*13+i*7.3)*w} ${(y+20)*i/n-20}`;return s+`L${x} ${y}`}
 return <div className="bolt" aria-hidden="true"><i/><svg>{[[9,size*.9],[7,size*1.3]].map(([n,w],i)=><g key={i} opacity={i?.55:1}><path d={zig(n,w)} stroke="#8fd0ff" strokeWidth={i?7:17}/><path d={zig(n,w)} stroke="#fff" strokeWidth={i?2.500:6}/></g>)}<ellipse cx={x} cy={y+size*.32} rx={size*.44} ry={size*.17} fill="#0b0710" opacity=".7"/></svg></div>}
