import {Fragment,useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ChevronLeft,ChevronRight,X} from 'lucide-react'
import {ARMOR,COIN,DOUBLE,FROZEN,GOLDEN,HOLE,PORTAL,PRESIDENT,FISH,deck,isSpell} from './cards.mjs'
import {Face,hues} from './Card'
import {calm} from './spells'
import {sfx} from './sfx'
const kind=id=>['*','&'].includes(deck[id][1])?deck[id][1]==='&'?2:3:deck[id][1]==='k'?1:0
const order=[...deck.keys()].filter(id=>id!==FISH).sort((a,b)=>kind(a)-kind(b)||a-b)
const split=(list,n)=>Array.from({length:Math.ceil(list.length/n)},(_,i)=>list.slice(i*n,i*n+n))
// Every chain that really moves something: each card picks up where the last one ended.
const men={p:'pawn',r:'rook',n:'knight',b:'bishop',q:'queen',k:'king'},step=(a,b)=>deck[a][2]===deck[b][1]&&deck[a][2]!=='p'
const walk=ids=>ids[0]===DOUBLE?'A pawn moves '+ids.length*2+' squares ahead.':'Move a '+men[deck[ids[0]][1]]+' like a '+men[deck[ids.at(-1)][2]]+'.'
const links=order.filter(id=>!isSpell(id)&&deck[id][1]!=='&'&&deck[id][2]&&id!==DOUBLE),pairs=links.flatMap(a=>links.filter(b=>step(a,b)).map(b=>[a,b]))
const chains=[...pairs,[DOUBLE,DOUBLE],...pairs.flatMap(p=>links.filter(c=>!p.includes(c)&&step(p[1],c)).map(c=>[...p,c]))].filter(ids=>(ids[0]===DOUBLE||deck[ids[0]][1]!==deck[ids.at(-1)][2])).map(ids=>({ids,text:walk(ids)}))
const tricks=[
 {ids:[PORTAL,HOLE],text:'Only you can use the portal.'},
 {ids:[FROZEN,ARMOR],text:'The ice and the armor both last 1 turn longer.'},
 {ids:[GOLDEN,PRESIDENT],text:'The piece that swaps with your king gets plot armor.'},
 {ids:[COIN,DOUBLE],text:'75% heads, 25% tails.'}
].map(t=>({...t,plus:true}))
const books={
 cards:{title:'Arcana',label:'Book of cards',pages:split(order,4)},
 combos:{title:'Combos',label:'Book of combos',pages:[...split(tricks,2),...split(chains,3)]}
}
const TURN=720
const Moon=()=><svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#e6bf86"><circle cx="60" cy="60" r="50" strokeWidth="2.5"/><circle cx="60" cy="60" r="42" strokeDasharray="2 6"/>{Array.from({length:16},(_,i)=><path key={i} d={i%2?'M60 14V5':'M60 16V-2'} strokeWidth="2" transform={'rotate('+i*22.5+' 60 60)'}/>)}</g><path d="M70 30A32 32 0 1 0 90 76A27 27 0 0 1 70 30" fill="#f3d5a4"/><path d="M82 38L85 47L94 50L85 53L82 62L79 53L70 50L79 47Z" fill="#fff"/></svg>
const Links=()=><svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#9fc4ee"><circle cx="60" cy="60" r="50" strokeWidth="2.5"/><circle cx="60" cy="60" r="42" strokeDasharray="2 6"/>{Array.from({length:16},(_,i)=><path key={i} d={i%2?'M60 14V5':'M60 16V-2'} strokeWidth="2" transform={'rotate('+i*22.5+' 60 60)'}/>)}</g>{[[-17,42,'#5a86c8'],[0,60,'#8fb6ea'],[17,78,'#e4f0ff']].map(([r,x,c])=><g key={x} transform={`rotate(${r} 60 92)`}><rect x="46" y="38" width="28" height="42" rx="4" fill={c} stroke="#14244a" strokeWidth="3"/><path d="M60 49L63 56L70 59L63 62L60 69L57 62L50 59L57 56Z" fill="#14244a"/></g>)}</svg>
function Page({pages,n,look}){
 if(!pages[n])return <div className="tomePage"/>
 if(pages[n][0].ids)return <div className="tomePage"><div className={'tomeRows'+(pages[n][0].plus?' named':'')}>{pages[n].map(c=><button key={c.ids.join()} className="tomeCard" onClick={look}>
  <span className="tomeSet">{c.ids.map((id,i)=><Fragment key={i}>{i>0&&<i aria-label={c.plus?'with':'then'}>{c.plus?'+':'›'}</i>}<span><Face id={id} color="w"/></span></Fragment>)}</span><p>{c.text}</p></button>)}</div><small>{n+1}</small></div>
 return <div className="tomePage"><div className="tomeGrid">{pages[n].map(id=><button key={id} className="tomeCard" style={{'--hue':hues[id]}} onClick={look}><span><Face id={id} color="w"/></span><p>{deck[id][3]}</p></button>)}</div><small>{n+1}</small></div>
}
const Cover=({kind})=><div className={'tomeCover '+kind}>{kind==='cards'?<Moon/>:<Links/>}<b>{books[kind].title}</b></div>
// A book. Sheets turn around the spine: sheet 0 is the cover, and the ones before `at` lie on the left.
function Book({kind,from,close}){
 const {label,pages}=books[kind]
 const [narrow]=useState(()=>innerWidth<innerHeight*.95),[at,turnTo]=useState(0),[moving,move]=useState(null),[near,zoom]=useState(null),[stage,go]=useState('far')
 // On a tall screen only the right-hand side fits, so every sheet carries one page.
 const sheets=narrow?[{front:'cover'},...pages.map((_,i)=>({front:i}))]:Array.from({length:pages.length/2+1|0},(_,i)=>({front:i?i*2-1:'cover',back:i*2}))
 const last=narrow?pages.length:sheets.length-1,frame=useRef(),box=useRef(),timers=useRef([]),swipe=useRef(null),now=useRef({})
 const later=(ms,fn)=>timers.current.push(setTimeout(fn,calm()?0:ms))
 now.current={at,near,stage}
 useEffect(()=>{
  const back=document.activeElement
  box.current.focus()
  sfx('whoosh',40)
  later(30,()=>go('near'));later(620,()=>{sfx('open');move(0);turnTo(1);go('open')});later(620+TURN,()=>move(null))
  return ()=>{timers.current.forEach(clearTimeout);back?.focus?.()}
 },[])
 function turn(by){
  const {at,near,stage}=now.current,to=at+by
  if(stage!=='open'||near||moving!=null||to<1||to>last)return
  sfx('leaf',0,.94+Math.random()*.14)
  move(by>0?at:to);turnTo(to);later(TURN,()=>move(null))
 }
 function look(e){
  if(now.current.stage!=='open'||moving!=null)return
  if(now.current.near)return out()
  const r=e.currentTarget.getBoundingClientRect(),s=Math.min(innerHeight*.86/r.height,innerWidth*.9/r.width,3.4)
  sfx('whoosh',0,1.12)
  zoom({s,x:(innerWidth/2-r.left-r.width/2)*s,y:(innerHeight/2-r.top-r.height/2)*s})
 }
 function out(){sfx('whoosh',0,.88);zoom(null)}
 function leave(){
  if(now.current.stage!=='open')return
  zoom(null);move(null);go('shutting');turnTo(0)
  sfx('shut',calm()?0:TURN*.72)
  later(TURN+60,()=>{sfx('whoosh',0,.85);go('far')});later(TURN+430,close)
 }
 useEffect(()=>{
  const key=e=>{
   if(e.key==='Escape'){e.stopImmediatePropagation();now.current.near?out():leave()}
   if(e.key==='ArrowRight')turn(1)
   if(e.key==='ArrowLeft')turn(-1)
  }
  addEventListener('keydown',key,true)
  return ()=>removeEventListener('keydown',key,true)
 })
 const open=stage==='open'
 const side=(what,shown)=>what==='cover'?<Cover kind={kind}/>:<div className="tomeLeaf" inert={!shown||moving!=null}><Page pages={pages} n={what} look={look}/></div>
 return createPortal(<div ref={box} tabIndex={-1} className={'tome '+stage+(narrow?' narrow':'')+(near?' zoomed':'')} role="dialog" aria-modal="true" aria-label={label} style={{'--from':from}} onClick={()=>now.current.near?out():leave()}
  onPointerDown={e=>{swipe.current=e.clientX}} onPointerUp={e=>{const d=e.clientX-(swipe.current??e.clientX);swipe.current=null;if(Math.abs(d)>60)turn(d<0?1:-1)}}>
  <div ref={frame} className="tomeZoom" style={near?{transform:`translate(${near.x}px,${near.y}px) scale(${near.s})`}:undefined}>
   <div className="tomeBook" onClick={e=>{e.stopPropagation();if(now.current.near&&!e.target.closest('.tomeCard'))out()}}>
    <div className="tomeBoard"/>{(at>0||stage==='shutting')&&!narrow&&<div className="tomeBoard left"/>}
    {sheets.map((s,k)=>{const flipped=k<at,close=Math.abs(k-at)<3||k===moving;return <div key={k} className={'tomeSheet'+(flipped?' over':'')} style={{zIndex:k===moving?60:stage==='shutting'?40-k:flipped?k+1:30-k,transitionDelay:stage==='shutting'?Math.max(0,3-k)*-30+'ms':undefined}}>
     <div className="tomeFront">{k===0?side('cover'):close?side(s.front,k===at):<div className="tomeLeaf"/>}</div><div className="tomeBackside">{!narrow&&close?side(s.back,k===at-1):<div className="tomeLeaf"/>}</div></div>})}
    <button className="tomeTurn prev" aria-label="Previous page" disabled={!open||at<=1} onClick={()=>turn(-1)}><ChevronLeft/></button>
    <button className="tomeTurn next" aria-label="Next page" disabled={!open||at>=last} onClick={()=>turn(1)}><ChevronRight/></button>
   </div></div>
  <button className="tomeClose" aria-label="Close the book" onClick={e=>{e.stopPropagation();now.current.near?out():leave()}}><X/></button>
 </div>,document.body)
}
// Both books lie side by side until one is picked up.
export default function Shelf({close}){
 const [kind,open]=useState(null),box=useRef()
 useEffect(()=>{if(!kind)box.current?.focus()},[kind])
 useEffect(()=>{sfx('whoosh',40)},[])
 useEffect(()=>{
  if(kind)return
  const key=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();leave()}}
  addEventListener('keydown',key,true)
  return ()=>removeEventListener('keydown',key,true)
 },[kind])
 const leave=()=>{sfx('whoosh',0,.85);close()}
 if(kind)return <Book kind={kind} from={kind==='cards'?-1:1} close={()=>open(null)}/>
 return createPortal(<div className="tome shelf" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Books" onClick={leave}><div className="shelfRow">
  {Object.keys(books).map(k=><button key={k} aria-label={books[k].label} onPointerEnter={()=>sfx('click')} onClick={e=>{e.stopPropagation();open(k)}}><Cover kind={k}/></button>)}</div>
  <button className="tomeClose" aria-label="Close" onClick={leave}><X/></button></div>,document.body)
}
