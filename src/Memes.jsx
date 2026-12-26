import {useEffect,useRef,useState} from 'react'
import {guide} from '../analyze.js'
import {Chess} from '../chess.js'
import {Piece} from './art'
import {Mark} from './motion'
import {calm} from './spells'
import {shoutOut,hushVoice} from './sfx'
export const tints=Object.fromEntries(Object.entries(guide).map(([k,v])=>[k,v[0]]))
export const marks=Object.fromEntries(Object.entries(guide).map(([k,v])=>[k,v[1]]))
const names={r:'ROOK',q:'QUEEN',n:'KNIGHT',b:'BISHOP',k:'KING',p:'PAWN'}
const titles={'Missed Chance':'MISSED CHANCE!',Blunder:'OH NO. MY PIECE!',Great:'WHAT A MOVE!',Terrible:'THAT HURT.',Wonderful:'WONDERFUL!',Fork:'DOUBLE TROUBLE!',Worst:'WORST MOVE!'}
// The big full-screen moment.
function Scene({scene,close}){
 const {text,p,color,tag,cls}=scene
 return <button className={'scene '+(cls||'')} style={{'--accent':color}} onClick={close}><div className="rays"/><div className="ring"/>{Array.from({length:36},(_,i)=><i key={i} style={{transform:'rotate('+i*10+'deg)',animationDelay:i%6*.03+'s'}}/>)}
 <span>{tag}</span><div className="hero"><Piece p={p}/></div><strong>{text}</strong>{cls?.startsWith('sac')&&<div className="echo"><Mark grade="Brilliant" marks={marks}/></div>}</button>
}
// The comic burst over the board, whose medal flies to the square of the move.
function Burst({scene,board,spot}){
 const {grade,color,text,p,tag}=scene,x=(spot.x-board.x)/board.size,y=(spot.y-board.y)/board.size
 return <div className="memeStage" style={{left:board.x-board.size/2,top:board.y-board.size/2,width:board.size,height:board.size,'--s':board.size+'px'}}><div className={'popFX '+grade.split(' ')[0]} style={{'--hue':color,'--bx':x*100+'%','--by':y*100+'%'}} aria-live="polite">
 <div className="comic"/><div className="prism"/><div className="orbit"/><div className="orbit inner"/><div className="ripple"/>
 <div className="spokes">{Array.from({length:24},(_,i)=><i key={i} style={{rotate:i*15+'deg',animationDelay:(i%3)*.04+'s'}}/>)}</div>
 <div className="callout"><strong>{text}</strong><small>{tag}</small></div>
 <div className="fly"><div className="medal"><Mark grade={grade} marks={marks}/></div></div>
 {grade==='Brilliant'&&<div className="offering"><Piece p={p}/></div>}</div></div>
}
// Rates every move with Stockfish and celebrates or mourns it, exactly like the classic game.
export default function Memes({on,last,ply,fen,plain,end,lead,spot,stage,report,hold=0}){
 const [scene,play]=useState(null),worker=useRef(),before=useRef(fen),seen=useRef(ply),timers=useRef([]),now=useRef({}),ended=useRef(!!end)
 now.current={ply,spot,stage,report,end}
 const later=(ms,fn)=>timers.current.push(setTimeout(fn,ms))
 const show=(s,clip)=>{play({...s,id:Math.random()});shoutOut(clip)}
 useEffect(()=>{
  if(!on)return
  let w
  try{w=worker.current=new Worker('./rank-worker.js?v=arcana1')}catch{return}
  w.onmessage=({data:g})=>{
   if(!g.grade||g.grade==='Unavailable')return
   now.current.report(g.index,g.grade)
   const job=w.jobs?.get(g.index)
   if(!job||now.current.ply!==g.index||now.current.end)return
   const p={type:g.sac||job.type,color:job.color},text=g.grade==='Brilliant'?'SAC THE '+names[g.sac||job.type]+'!':titles[g.grade]
   if(!text)return
   later(Math.max(0,job.lands-performance.now()),()=>{
    if(now.current.ply!==g.index||calm())return
    const r=now.current.stage.current?.getBoundingClientRect(),size=Math.min(r.width,r.height,innerWidth*.96,innerHeight*.8)
    show({grade:g.grade,text,color:tints[g.grade],tag:g.missed?'Mate in one · '+g.missed:g.grade,p,board:{x:r.left+r.width/2,y:r.top+r.height/2,size},spot:now.current.spot(job.to,.3)},
     g.grade==='Brilliant'?(g.sac||job.type):g.grade==='Great'?'great':g.grade==='Terrible'?'terrible':g.grade==='Wonderful'||g.grade==='Fork'?'up':'down')
   })
  }
  w.jobs=new Map()
  return ()=>{w.terminate();worker.current=null;timers.current.forEach(clearTimeout)}
 },[on])
 useEffect(()=>{
  const old=before.current,step=ply-seen.current
  before.current=fen;seen.current=ply
  if(!on||step<=0)return
  play(null);hushVoice();timers.current.forEach(clearTimeout);timers.current=[]
  if(step>2||!last||old===fen)return
  const piece=new Chess(old,{skipValidation:true}).get(last.from),lands=performance.now()+lead+560
  if(!piece||piece.color!==last.color)return
  const p={type:last.promotion||piece.type,color:last.color},big=(text,color,tag,clip,cls)=>later(lead+560,()=>{if(!calm()&&!now.current.end)show({text,p,color,tag,cls,full:true},clip)})
  // Moments that need no engine
  if(!end){
   if(last.promotion)big('LEVEL UP!','#f3a7ff','Promotion')
   else if(last.rook||piece.type==='k'&&!last.ids?.length&&!last.swap&&Math.abs(last.from.charCodeAt(0)-last.to.charCodeAt(0))===2)big('FORTRESS MODE','#afa2ff','Castling','up')
   else if(last.victim&&!last.exit&&!last.ids?.length)big('WHERE DID IT GO?','#94ebfc','En passant','up')
   else if(last.defender?.type==='q'&&last.defender.color!==last.color)big('QUEEN DOWN!','#ff9eca','Royal capture','up')
  }
  // The engine knows nothing of holes, portals or free moves, so those turns stay unrated.
  // Nor will it look at a king that could simply be taken.
  const w=worker.current,then=new Chess(old,{skipValidation:true}),foe=last.color==='w'?'b':'w',crown=then.board().flat().find(p=>p?.type==='k'&&p.color===foe)
  if(!crown||/p/i.test(old.split(' ')[0].split('/')[0]+old.split(' ')[0].split('/')[7])||/p/i.test(fen.split(' ')[0].split('/')[0]+fen.split(' ')[0].split('/')[7])||then.turn()!==last.color||then.isAttacked(crown.square,last.color))return
  if(!w||!plain||last.exit||last.back)return
  const job={index:ply,fen:old,recaptured:undefined}
  if(!last.ids?.length&&!last.swap){
   try{const c=new Chess(old),m=c.move({from:last.from,to:last.to,promotion:last.promotion});if(c.fen().split(' ')[0]!==fen.split(' ')[0])return;job.san=m.san}catch{return}
  }else job.after=fen,Object.assign(job,{to:last.to,captured:last.defender?.color!==last.color?last.defender?.type:undefined,promotion:last.promotion,type:piece.type})
  w.jobs.set(ply,{lands,type:p.type,color:p.color,to:last.to});w.postMessage(job)
 },[ply])
 useEffect(()=>{
  if(!on||!end||ended.current)return
  ended.current=true
  if(!/checkmate|eating/.test(end)||calm())return
  const winner=end.startsWith('White')?'w':'b'
  setTimeout(()=>show({text:end.includes('eating')?'KING EATEN!':'CHECKMATE!',p:{type:last?.color===winner&&before.current?new Chess(before.current,{skipValidation:true}).get(last.exit||last.to)?.type||'q':'q',color:winner},color:'#ffdb89',tag:end,cls:'mate',full:true},'mate'),lead+1500+hold)
 },[end])
 useEffect(()=>{if(!scene)return;const t=setTimeout(()=>play(null),scene.cls==='mate'?6500:2150);return ()=>clearTimeout(t)},[scene])
 if(!scene)return null
 return scene.full?<Scene key={scene.id} scene={scene} close={()=>{hushVoice();play(null)}}/>:<Burst key={scene.id} {...scene} scene={scene}/>
}
