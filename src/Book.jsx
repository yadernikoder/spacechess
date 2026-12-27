import {Fragment,useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ChevronLeft,ChevronRight,X} from 'lucide-react'
import {ARMOR,BOOMERANG,COIN,DOUBLE,EQUALS,retired,MEDIC,FEIGN,INSURE,REINFORCE,FROZEN,GOLDEN,HOLE,PORTAL,PRESIDENT,SNIPER,SHRINK,DECOY,YEET,BOMB,GHOST,FAKE,YOINK,SWAP,FRIENDLY,REBORN,TIMER,deck} from './cards.mjs'
import {Stage,borrow,films,gradeFilms,thrown,volleyFilm,useFilm} from './Demo'
import {Mark} from './motion'
import {marks,tints} from './Memes'
import {Face,hues} from './Card'
import {calm} from './spells'
import {sfx} from './sfx'
const kind=id=>['*','&'].includes(deck[id][1])?deck[id][1]==='&'?2:3:deck[id][1]==='k'?1:0
const order=[...deck.keys()].filter(id=>!retired(id)).sort((a,b)=>kind(a)-kind(b)||a-b)
const split=(list,n)=>Array.from({length:Math.ceil(list.length/n)},(_,i)=>list.slice(i*n,i*n+n))
const LINKS=[0,2,3,4,5,6,EQUALS],folk={r:'rook',b:'bishop',n:'knight',q:'queen',k:'king'},way={n:'jumps like a knight',b:'slides like a bishop',r:'slides like a rook'}
// Every way to stack different cards in one move, shortest first. A hand holds five.
const chains=[]
for(let list=LINKS.map(id=>[id]);list[0].length<5;){
 list=list.flatMap(ids=>LINKS.filter(id=>!ids.includes(id)&&deck[ids.at(-1)][2]===deck[id][1]).map(id=>[...ids,id]))
 chains.push(...list.filter(ids=>deck[ids[0]][1]!==deck[ids.at(-1)][2]))
}
function tell(ids){
 const type=deck[ids[0]][1],like=deck[ids.at(-1)][2],same=LINKS.find(id=>deck[id][1]===type&&deck[id][2]===like),start='Your '+folk[type]+' '+way[like]
 if(same!=null)return ids.includes(same)?start+'. '+deck[same][0]+' alone does the same.':start+', as if you had '+deck[same][0]+'.'
 if(type==='q')return start+'. She can already do that without cards.'
 if(type==='k'&&like!=='n')return start+'. Equals alone lets him do that too.'
 return ids.length>2?start+'. '+(type==='k'?'Equals › Orbit':'Sunrise › Meridian')+' is enough.':start+'. No single card does that.'
}
const rank=ids=>ids.length*10-(/No single/.test(tell(ids))?3:/as if/.test(tell(ids))?2:0)
const combos=[
 {ids:[PORTAL,HOLE],film:films.private,text:'Your enemy can’t use the portal.'},
 {ids:[GOLDEN,PRESIDENT],film:films.guard,text:'The piece that swaps with your king gets plot armor.'},
 {ids:[FROZEN,ARMOR],film:films.fortress,text:'The ice and the armor hold for 2 of his turns, not 1.'},
 {ids:[COIN,DOUBLE],film:films.coin,text:'It always lands on heads.'},
 {ids:[COIN,COIN],film:films.coins2,text:'Two heads: 3 moves. Two tails: you lose your next turn too.'},
 {ids:[COIN,COIN,DOUBLE],film:films.coins3,text:'Always 3 moves.'},
 {ids:[YOINK,FAKE],film:films.swindle,text:'You take a card and leave a fake in its place. He isn’t told.'},
 {ids:[FAKE,FAKE],film:films.fakes2,text:'Two of his cards become fakes.'},
 {ids:[DECOY,BOMB],film:films.trap,text:'The fake queen explodes when she’s captured.'},
 {ids:[DECOY,GHOST],film:films.slip,text:'Your queen steps aside and turns invisible. The fake one takes her place.'},
 {ids:[DECOY,SWAP],film:films.switcheroo,text:'The fake takes your queen’s place, and the real one stands where he expects the fake.'},
 {ids:[DECOY,DECOY],film:films.twins,text:'Two fake queens. The second one picks her own square.'},
 {ids:[PRESIDENT,DECOY],film:films.bodydouble,text:'When checked, your king swaps with the fake queen, wherever she is.'},
 {ids:[BOMB,YEET],film:films.grenade,text:'A grenade. It goes off where it lands, up to 3 squares from one of your pieces.'},
 {ids:[PORTAL,BOMB],film:films.parcel,text:'A bomb waits at the far end of the portal. It goes off after 2 moves.'},
 {ids:[GHOST,BOMB],film:films.sneak,text:'An invisible piece with a bomb on its back.'},
 {ids:[YEET,BOOMERANG],film:films.yeetback,text:'The thrown piece captures where it lands, then flies back.'},
 {ids:[SHRINK,YOINK],film:films.pocket,text:'Shrink something down to a pawn and you get an extra card.'},
 {ids:[HOLE,HOLE],film:films.bigHole,text:'One hole that covers 4 squares.'},
 {ids:[ARMOR,SWAP],film:films.plates,text:'Both pieces get plot armor.'},
 {ids:[REBORN,DOUBLE],film:films.rookBack,text:'It comes back as a rook.'},
 {ids:[REINFORCE,DOUBLE],film:films.rookHelp,text:'A rook joins you instead of a pawn.'},
 {ids:[REINFORCE,DOUBLE,DOUBLE],film:films.queenHelp,text:'A queen joins you instead of a pawn.'},
 {ids:[MEDIC,REINFORCE],film:films.rush,text:'It comes back right away.'},
 {ids:[FEIGN,DOUBLE],film:films.lives,text:'Works for the next two pieces you lose.'},
 {ids:[INSURE,DOUBLE],film:films.policy2,text:'Pays twice as much.'},
 {ids:[REBORN,PORTAL],film:films.elsewhere,text:'It comes back on any empty square of your half.'},
 {ids:[FRIENDLY,REBORN],film:films.recycle,text:'The piece you captured gets back up as itself, where the other one came from.'},
 {ids:[TIMER,GHOST],film:films.longGhost,text:'The piece stays invisible as long as his clock is hidden.'},
 {ids:[DOUBLE,DOUBLE],film:films.pawnRush,then:true,text:'Your pawn runs 4 squares.'},
 {ids:[DOUBLE,BOOMERANG],film:volleyFilm,text:'Two boomerangs, one after the other.'},
 ...LINKS.map(id=>({ids:[id,BOOMERANG],film:thrown(deck[id][1],deck[id][2]),text:'Your '+folk[deck[id][1]]+' captures like a '+folk[deck[id][2]]+', then flies back.'})),
 ...chains.sort((a,b)=>rank(a)-rank(b)).map(ids=>({ids,then:true,film:borrow(ids.length,deck[ids[0]][1],deck[ids.at(-1)][2]),text:tell(ids)}))
]
const even=list=>list.length%2?[...list,null]:list
const grades=Object.entries({
 Brilliant:'You give up a piece and come out ahead.',Great:'The only move that holds everything together.',Best:'Nothing else was stronger.',Excellent:'Almost as good as the best one.',
 Good:'Fine, but there was something better.',Forced:'There was no other move.',Tricky:'A trap. If he takes, he regrets it.',Miss:'One move was winning. This was another one.',
 Inaccuracy:'A bit worse than it had to be.',Mistake:'It costs you something.',Blunder:'It throws a lot away.'
}).map(([grade,text])=>({grade,text,film:gradeFilms[grade]}))
const books={
 cards:{title:'Arcana',label:'Book of cards',pages:split(order,4)},
 // An empty last page keeps the sheets even.
 combos:{title:'Combos',label:'Book of combos',pages:even(split(combos,2))},
 ratings:{title:'Ratings',label:'Book of move ratings',pages:even(split(grades,2))}
}
const TURN=720
const Moon=()=><svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#e6bf86"><circle cx="60" cy="60" r="50" strokeWidth="2.5"/><circle cx="60" cy="60" r="42" strokeDasharray="2 6"/>{Array.from({length:16},(_,i)=><path key={i} d={i%2?'M60 14V5':'M60 16V-2'} strokeWidth="2" transform={'rotate('+i*22.5+' 60 60)'}/>)}</g><path d="M70 30A32 32 0 1 0 90 76A27 27 0 0 1 70 30" fill="#f3d5a4"/><path d="M82 38L85 47L94 50L85 53L82 62L79 53L70 50L79 47Z" fill="#fff"/></svg>
const Links=()=><svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#9fc4ee"><circle cx="60" cy="60" r="50" strokeWidth="2.5"/><circle cx="60" cy="60" r="42" strokeDasharray="2 6"/>{Array.from({length:16},(_,i)=><path key={i} d={i%2?'M60 14V5':'M60 16V-2'} strokeWidth="2" transform={'rotate('+i*22.5+' 60 60)'}/>)}</g>{[[-17,42,'#5a86c8'],[0,60,'#8fb6ea'],[17,78,'#e4f0ff']].map(([r,x,c])=><g key={x} transform={`rotate(${r} 60 92)`}><rect x="46" y="38" width="28" height="42" rx="4" fill={c} stroke="#14244a" strokeWidth="3"/><path d="M60 49L63 56L70 59L63 62L60 69L57 62L50 59L57 56Z" fill="#14244a"/></g>)}</svg>
const Stars=()=><svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#a9e0b4"><circle cx="60" cy="60" r="50" strokeWidth="2.5"/><circle cx="60" cy="60" r="42" strokeDasharray="2 6"/>{Array.from({length:16},(_,i)=><path key={i} d={i%2?'M60 14V5':'M60 16V-2'} strokeWidth="2" transform={'rotate('+i*22.5+' 60 60)'}/>)}</g><path d="M60 28L68.500 49L91 50.500L73.500 65L79 87L60 75L41 87L46.500 65L29 50.500L51.500 49Z" fill="#d9f5df"/></svg>
const Rated=({live,look,grade,film,text})=>{
 const f=useFilm(film.frames,live)
 return <button className="tomeCard tomeCombo tomeRated" onClick={look}><span className="tomeRow"><span className="tomeGrade"><u style={{color:tints[grade]}}><Mark grade={grade} marks={marks}/></u><strong>{grade}</strong></span><Stage film={film} f={f}/></span><p>{text}</p></button>
}
const Entry=({live,look,ids,film,then,text,kind})=>{
 const f=useFilm(film.frames,live)
 return <button className={'tomeCard tomeCombo '+kind+' n'+ids.length} onClick={look}><span className="tomeRow"><span className="tomeSet">{ids.map((id,i)=><Fragment key={i}>{i>0&&<i aria-label={then?'then':'with'}>{then?'›':'+'}</i>}<span className={(f.lift>i?'picked':'')+(f.used?' used':'')}><Face id={id} color="w"/>{f.lift>i&&ids.length>1&&<b>{i+1}</b>}</span></Fragment>)}</span>
  <Stage film={film} f={f}/></span><p>{text}</p></button>
}
function Page({pages,n,look,live}){
 if(!pages[n])return <div className="tomePage"/>
 const single=typeof pages[n][0]==='number'
 return <div className="tomePage"><div className={single?'tomeGrid':'tomeRows'}>{pages[n].map(c=>single?<Entry key={c} kind="solo" ids={[c]} film={films[c]} text={deck[c][3]} {...{live,look}}/>:c.grade?<Rated key={c.grade} {...c} {...{live,look}}/>:<Entry key={c.ids.join()} kind="chain" {...c} {...{live,look}}/>)}</div><small>{n+1}</small></div>
}
const Cover=({kind})=><div className={'tomeCover '+kind}>{kind==='cards'?<Moon/>:kind==='combos'?<Links/>:<Stars/>}<b>{books[kind].title}</b></div>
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
 const side=(what,shown)=>what==='cover'?<Cover kind={kind}/>:<div className="tomeLeaf" inert={!shown||moving!=null}><Page live={shown&&stage==='open'} pages={pages} n={what} look={look}/></div>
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
// The books lie side by side until one is picked up.
export default function Shelf({close,seen}){
 const [kind,open]=useState(null),box=useRef()
 useEffect(()=>{if(!kind)box.current?.focus()},[kind])
 useEffect(()=>{sfx('whoosh',40)},[])
 useEffect(()=>{seen?.(kind)},[kind])
 useEffect(()=>{
  if(kind)return
  const key=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();leave()}}
  addEventListener('keydown',key,true)
  return ()=>removeEventListener('keydown',key,true)
 },[kind])
 const leave=()=>{sfx('whoosh',0,.85);close()}
 if(kind)return <Book kind={kind} from={{cards:-2,combos:0,ratings:2}[kind]} close={()=>open(null)}/>
 return createPortal(<div className="tome shelf" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Books" onClick={leave}><div className="shelfRow">
  {Object.keys(books).map(k=><button key={k} aria-label={books[k].label} onPointerEnter={()=>sfx('click')} onClick={e=>{e.stopPropagation();open(k)}}><Cover kind={k}/></button>)}</div>
  <button className="tomeClose" aria-label="Close" onClick={leave}><X/></button></div>,document.body)
}
