// The front page: somebody to play with, the computer, or friends.
import {useEffect,useRef,useState} from 'react'
import {Bot,Link2,Plus,Search,Swords,Users,X} from 'lucide-react'
import {sfx} from './sfx'
const KINDS=[['arcana','Arcana','1v1'],['three','Arcana','1v1v1'],['duo','Arcana','2v2'],['chess','Normal chess','1v1']]
const kept=(k,d)=>{try{return localStorage.getItem(k)||d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
export default function Home({send,enter,computer,create,join,busy,day}){
 const [kind,choose]=useState(()=>KINDS.some(k=>k[0]===kept('spacechess.seek'))?kept('spacechess.seek'):'arcana'),[level,rank]=useState(()=>Number(kept('spacechess.level','2'))||2),[since,look]=useState(0),[note,say]=useState(''),[,tick]=useState(0),live=useRef(false)
 useEffect(()=>{
  if(!since)return
  live.current=true;let timer
  const ask=async()=>{
   try{const r=await send({action:'seek',kind});if(!live.current)return
    if(r.code){live.current=false;sfx('bell');enter(r.code);look(0);return}
    if(r.error){say(r.error);look(0);return}say('')
   }catch{if(live.current)say('Reconnecting…')}
   if(live.current)timer=setTimeout(ask,2300)
  }
  ask();const clock=setInterval(()=>tick(n=>n+1),1000)
  return ()=>{live.current=false;clearTimeout(timer);clearInterval(clock)}
 },[since])
 const stop=()=>{look(0);say('');send({action:'seek',off:true}).catch(()=>{})},s=Math.floor((Date.now()-since)/1000)
 return <main className="home"><article className="findBox"><h1>{since?'Looking for an opponent':'Play online'}</h1>
  <div className="kinds" role="group" aria-label="Game">{KINDS.map(([k,name,n])=><button key={k} disabled={!!since} aria-pressed={kind===k} onClick={()=>{choose(k);keep('spacechess.seek',k)}}><strong>{n}</strong><small>{name}</small></button>)}</div>
  {since?<div className="seeking" role="status"><i/><b>{Math.floor(s/60)}:{String(s%60).padStart(2,'0')}</b><button onClick={stop}><X/>Cancel</button></div>:<button className="primary find" disabled={busy} onClick={()=>look(Date.now())}><Search/>Find opponent</button>}
  {note&&<p role="alert">{note}</p>}</article>
  <article className="pcBox"><h2><Bot/>Play vs computer</h2><div className="levels" role="group" aria-label="Computer level">{[[1,'Easy'],[2,'Medium'],[3,'Hard']].map(([n,label])=><button key={n} aria-pressed={level===n} onClick={()=>{rank(n);keep('spacechess.level',n)}}>{label}</button>)}</div><button disabled={busy||!!since} onClick={()=>computer(level)}><Swords/>Play</button></article>
  <article className="friendBox"><h2><Users/>Play with friends</h2><button disabled={busy||!!since} onClick={create}><Plus/>Create lobby</button><button disabled={!!since} onClick={join}><Link2/>Join lobby</button></article>
  <article className="dayCard">{day}</article></main>
}
