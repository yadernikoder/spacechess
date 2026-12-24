import {initial,playArc} from '../server/arcana.mjs'
import {format} from './round'
import {useState,useMemo,useEffect} from 'react'
import {Chess,SQUARES} from '../chess.js'
import {Piece,Sky} from './art'
import {deck,options} from './cards.mjs'

const names={w:'White',b:'Black',r:'rook',n:'knight',p:'pawn',q:'queen',k:'king'}
const pieces={...names,b:'bishop'}
function Card({id,color}){
 const [name,type,mask,desc]=deck[id]
 return <><span><Piece p={{type,color}}/> → <Piece p={{type:mask||'p',color:mask?color:color==='w'?'b':'w'}}/></span><strong>{name}</strong><small>{desc}</small></>
}
export default function Arcana({room,busy,message,send,invite,clocks}){
 const arc=room?.arc
 const [game,set]=useState(()=>{
  if(arc)return null
  const params=new URLSearchParams(location.search)
  const seconds=Number(params.get('seconds'))
  const ms=[10,30,60,180,300,600].includes(seconds)?seconds*1000:0
  return {arc:initial(),moves:[],ratings:params.get('ratings')==='1',evaluation:params.get('evaluation')==='1',w:ms,b:ms,start:0,phase:'pass'}
 })
 const position=arc||game.arc
 const board=useMemo(()=>new Chess(position.fen),[position.fen])
 const side=board.turn(),last=position.last
 const phase=!arc?game.phase:!room.ready||room.side!==side?'wait':arc.discard?'discard':'play'
 const [now,tick]=useState(Date.now)
 const left=color=>game[color]-(game.start&&side===color?Math.max(0,now-game.start):0)
 const timedOut=game?.start&&left(side)<=0
 useEffect(()=>{
  if(!game?.start||timedOut)return
  const timer=setInterval(()=>tick(Date.now()),100)
  return ()=>clearInterval(timer)
 },[game?.start,timedOut])
 if(game)clocks=game.w||game.b?['w','b'].map(c=>names[c]+' '+format(Math.max(0,left(c)))).join(' · '):'Untimed'
 const material=board.board().flat().reduce((total,p)=>p?total+({p:1,n:3,b:3,r:5,q:9,k:0}[p.type])*(p.color==='w'?1:-1):total,0)
 const hand=arc?arc.hand:position.hands[side],other=side==='w'?'b':'w'
 const [slot,arm]=useState(null),[from,pick]=useState(''),[promote,ask]=useState(null)
 const legal=useMemo(()=>[null,...deck.keys()].map(id=>options(board,id)),[board])
 const moves=legal[(hand[slot]??-1)+1]
 const end=arc?room.end:timedOut?names[other]+' wins on time':game.end
 function localMove(body){
  const stamp=Date.now()
  const next=structuredClone(game)
  if(game.start&&game[side]<=stamp-game.start){tick(stamp);return}
  if(playArc(next,side,body))return
  if(body.move||next.end){
   if(game.start)next[side]-=stamp-game.start
   next.start=0
   next.phase='pass'
  }else next.phase='play'
  set(next);pick('');arm(null);ask(null)
 }
 function begin(discard){
  if(arc)return send('move',{discard})
  if(phase==='pass'){
   const start=Date.now()
   tick(start)
   return set({...game,start:game[side]?start:0,phase:position.discard?'discard':'play'})
  }
  localMove({discard})
 }
 function commit(m){
  const body={slot,move:{from:m.from,to:m.to,promotion:m.promotion}}
  if(arc)return send('move',body)
  localMove(body)
 }
 function tap(s){
  const targets=moves.filter(m=>m.from===from&&m.to===s)
  if(targets.length>1)ask(targets)
  else if(targets.length)commit(targets[0])
  else pick(from!==s&&moves.some(m=>m.from===s)?s:'')
 }
 const hidden=phase==='pass'||end
 const flipped=arc?room.side==='b':(hidden?last?.color:side)==='b'
 const title=end||names[side]+(board.inCheck()?' in check':' to move')
 return <div className="arc"><Sky/>
 <div className="arcTop"><a href={location.pathname}>← SpaceChess</a><b>✦ Arcana</b>{arc?(room.ready&&!end?<button disabled={busy} onClick={()=>confirm('Resign this game?')&&send('resign')}>Resign</button>:<span>{room.code}</span>):<button onClick={()=>{if(confirm('Restart this match?'))location.reload()}}>Restart</button>}</div>
 <div className="arcLayout">
 <div className="aStage"><div className="aBoard">
 {(flipped?[...SQUARES].reverse():SQUARES).map((s,i)=>{
 const landing=last?.to===s&&(arc||phase==='pass'),direction=flipped?-100:100
 const travel=landing?{'--dx':direction*(last.from.charCodeAt(0)-s.charCodeAt(0))+'%','--dy':direction*(s[1]-last.from[1])+'%'}:{}
 const p=board.get(s),target=moves.some(m=>m.from===from&&m.to===s)
 const ready=!hidden&&slot!=null&&!from&&moves.some(m=>m.from===s)
 return <button key={s} aria-label={s+(p?' '+names[p.color]+' '+pieces[p.type]:'')} disabled={busy||phase!=='play'||!!end||!!promote} onClick={()=>tap(s)}
 className={[(i+(i>>3))%2?'aDark':'',last&&[last.from,last.to].includes(s)?'aLast':'',ready||s===from?'aReady':'',target?'aTarget':'',p?.type==='k'&&p.color===side&&board.inCheck()?'aCheck':''].join(' ')}>
 {(arc||phase==='pass')&&last?.defender&&(last.victim||last.to)===s&&<span className="aFallen"><Piece p={last.defender}/></span>}
 {p&&<span className={landing?'aLand':''} style={travel} key={s+board.moveNumber()+side}><Piece p={p}/></span>}
 <small>{i%8===0?s[1]:''}{i>=56?s[0]:''}</small></button>
 })}</div></div>
 <div className="aPanel">
 <div className="aEyebrow">{arc?'LOBBY '+room.code+' · YOU PLAY '+names[room.side].toUpperCase():'LOCAL DUEL'} · TURN {board.moveNumber()}</div>
 {<><p>{clocks}</p>{message&&<p role="status">{message}</p>}
 {(room||game).evaluation&&<div className="arcMeter">Material · {material>0?'+':''}{material}<div style={{width:(50+45*Math.tanh(material/6))+'%'}}/></div>}</>}
 <h2 aria-live="polite">{arc&&!room.ready?'Waiting for a friend':title}</h2>
 {last&&<div className="aLog">{last.grade&&<strong>{last.grade} · </strong>}{names[last.color]} · {last.id!=null?deck[last.id][0]+' · ':''}{last.from} → {last.to}{last.promotion?' = '+pieces[last.promotion]:''}</div>}
 {arc&&last?.id!=null&&<div className="aReveal"><Card id={last.id} color={last.color}/></div>}
 {arc&&end?<a href={location.pathname}>Return to SpaceChess</a>:phase==='wait'?room.ready?<p>Waiting for {room.players[side].name}…</p>:<button className="primary" onClick={invite}>Copy invite link</button>:end?<button className="primary" onClick={()=>location.reload()}>Play again</button>:phase==='pass'?<>
 {last?.id!=null&&<div className="aReveal"><Card id={last.id} color={last.color}/></div>}
 <p>{last?'Pass to '+names[side]+'. Your hand is hidden.':'Two players on one device. Each side starts with Prism and Slipstream. Draw one card per turn and play up to one before moving.'}</p>
 <button className="primary" onClick={()=>begin()}>Reveal {names[side]}’s hand</button></>:promote?<><p>Promote to</p>{promote.map(m=><button key={m.promotion} onClick={()=>commit(m)}>{pieces[m.promotion]}</button>)}</>:<>
 <p>{phase==='discard'?'Hand full. Select a card to discard and draw a replacement.':from?'Choose a highlighted destination.':slot!=null?deck[hand[slot]][3]+' Select a glowing piece.':legal[0].length?'Make a move or play a card. Powers last one move.':'Use a card to escape.'}</p>
 <div className="aEyebrow">YOUR HAND · {hand.length}/5</div>
 <div className="aHand">{hand.map((id,i)=><button key={i+'-'+id} aria-pressed={i===slot} disabled={busy||phase==='play'&&!legal[id+1].length}
 onClick={()=>{if(phase==='discard')return begin(i);pick('');arm(i===slot?null:i)}}><Card id={id} color={side}/></button>)}</div>
 {phase==='discard'?<button onClick={()=>begin(-1)}>Keep hand and skip draw</button>:slot!=null?<button onClick={()=>{arm(null);pick('')}}>Cancel card</button>:<small>Dimmed cards have no legal targets.</small>}
 </>}
 </div></div></div>
}
