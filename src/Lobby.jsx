import {useState} from 'react'
import Book from './Book'
import {ModArt} from './Wheel'
import {MODS} from './cards.mjs'
import {BookOpen, Castle, Layers, Clock3, SlidersHorizontal} from 'lucide-react'
export default function Lobby({seconds,busy,create,error}){
 const [reads,read]=useState(false),[cards,mode]=useState(false),[three,seat]=useState(''),trio=cards&&!!three,arcana=cards&&!three,[time,limit]=useState(seconds)
 const [evaluation,bar]=useState(false),[ratings,grades]=useState(false),[open,reveal]=useState(false),[preget,early]=useState(false),[mods,choose]=useState(()=>MODS.map((_,i)=>i))
 const settings={trio,mode:trio?three:undefined,mods:cards?mods:undefined,arcana,open:arcana&&open,preget:arcana&&preget,seconds:time,evaluation,ratings,cheats:!arcana&&evaluation,casual:!arcana&&!evaluation&&ratings}
 return <div className="hostSetup">
 <h3>01 · Game mode</h3>
 <div className="hostModes">{[false,true].map(a=><button key={String(a)} aria-pressed={cards===a} onClick={()=>mode(a)}>
 {a?<Layers/>:<Castle/>}<strong>{a?'Arcana':'Normal'}</strong><small>{a?(open&&!three?'Open card hands':'Private card hands'):'Classic chess'}</small></button>)}</div>
 {cards&&<div className="hostSeats" role="group" aria-label="Players">{[['','1v1'],['three','1v1v1'],['duo','2v2'],['boss','Boss fight']].map(([k,n])=><button key={k} aria-pressed={three===k} onClick={()=>seat(k)}>{n}</button>)}</div>}
 <h3><Clock3/>02 · Time per player</h3>
 <div className="hostTimes">{[0,10,30,60,180,300,600].map(t=><button key={t} aria-pressed={time===t} onClick={()=>limit(t)}>{!t?'Untimed':t<60?t+'s':t/60+'m'}</button>)}</div>
 {!trio&&<><h3><SlidersHorizontal/>03 · Analysis for both players</h3>
 {[[evaluation,bar,'Evaluation bar'],[ratings,grades,'Move ratings']].map(([value,set,label])=><button key={label} className="hostToggle" role="switch" aria-checked={value} onClick={()=>set(!value)}>{label}<span/></button>)}</>}
 {arcana&&<><h3><Layers/>04 · Hands</h3>
 <button className="hostToggle" role="switch" aria-checked={open} onClick={()=>{if(open)early(false);reveal(!open)}}>See each other’s cards<span/></button>
 <button className="hostToggle" role="switch" aria-checked={preget} onClick={()=>{if(!preget)reveal(true);early(!preget)}}>Preget<span/></button></>}
 {cards&&<><h3><Layers/>{arcana?'05':'03'} · Modificators</h3>{MODS.map(([name],i)=><button key={name} className="hostToggle modToggle" role="switch" aria-checked={mods.includes(i)} onClick={()=>choose(l=>l.includes(i)?l.filter(v=>v!==i):[...l,i])}><i><ModArt id={i}/></i>{name}<span/></button>)}</>}
 {(arcana||trio)&&<button className="hostLocal bookOpen" type="button" onClick={()=>read(true)}><BookOpen/>Books</button>}
 {reads&&<Book close={()=>read(false)}/>}
 {arcana&&(evaluation||ratings)&&<p>Arcana compares material after standard replies. Hidden cards are excluded.</p>}
 {error&&<p role="alert">{error}</p>}
 <button className="primary" disabled={busy} onClick={()=>create(settings)}>{busy?'Creating…':'Create '+(trio?{three:'1v1v1',duo:'2v2',boss:'Boss'}[three]:arcana?'Arcana':'Normal')+' lobby'}</button>
 </div>
}
