import {Chess} from '../chess.js'
import {draw,resolve,options,canPlay,situation,load,isSpell,passed,REDO,TIMER,GOLDEN,COIN,YOINK,grabs,look,isFake,disguise,secret,aimed,aims,MIRROR,FROZEN,FAKE,GHOST,NOPE,BOOMERANG,SWAP} from '../src/cards.mjs'

// White starts with three random cards. Black starts with two and draws his third on his first turn.
export function initial(timed=false,open=false){
 const deal=n=>{let hand=[];while(hand.length<n)hand=draw(hand,undefined,timed);return hand}
 return {open,fen:new Chess().fen(),hands:{w:deal(3),b:deal(2)},discard:false,timed,history:[]}
}
// Walks back over the enemy's last turn and the turn before it, whatever the coin made of them.
function rewind(a){
 const side=a.fen.split(' ')[1],list=[...(a.history||[])],undone=[],turn=()=>list.at(-1)?.fen.split(' ')[1]
 if(a.bonus||!list.length||turn()===side)return null
 while(list.length&&turn()!==side)undone.push(list.pop())
 if(!list.length)return null
 while(list.length&&turn()===side)undone.push(list.pop())
 return {list,undone}
}
const foeOf=side=>side==='w'?'b':'w'
// The table as one side may know it. A ghost pawn is simply missing from the enemy's board.
export function glimpse(a,side){
 if(!a.ghost||a.ghost.side===side)return a.fen
 const board=load(a.fen);board.remove(a.ghost.square)
 const f=board.fen().split(' ');f[3]='-'
 return f.join(' ')
}
export const context=(a,side=a.fen.split(' ')[1])=>({rival:a.hands[foeOf(side)].length,shield:a.shield,past:rewind(a)?2:0,extra:!!a.extra,bonus:!!a.bonus,timed:!!a.timed,veil:a.veil,
 ice:a.ice?.side===a.fen.split(' ')[1]?a.ice.square:undefined,frost:a.ice?.square,chilled:!!a.ice,haunts:a.ghost?.side===side,ghost:a.ghost?.side===side?a.ghost:undefined,
 nope:!!a.undo&&a.undo.color!==side,copy:a.played?.[foeOf(side)]})
export function publicArc(s,side){
 const a=s.arc,foe=a.hands[foeOf(side)],{last,discard,cast}=a,hidden=cast&&cast.color!==side&&secret(cast.id)&&!cast.bump&&!cast.fizz
 // The enemy's cards leave the server only when the host chose open hands. Secrets never do.
 return {...context(a,side),fen:glimpse(a,side),last:last?.veiled&&a.ghost&&last.color!==side?null:last,open:!!a.open,seen:a.open?foe.map(look):undefined,hand:a.hands[side].map(look),
  rival:foe.length,discard,cast:hidden?{n:cast.n,id:-1,color:cast.color}:cast,ply:s.moves.length}
}
const full={w:'White',b:'Black'}
function finish(s,board){
 const side=board.turn(),hand=s.arc.hands[side].map(look)
 if(board.isInsufficientMaterial()||board.isDrawByFiftyMoves()){s.end='Draw';return}
 if(s.arc.discard)return
 const now=situation(board,hand,context(s.arc))
 if(options(board,null,now).length||canPlay(board,hand,[],now,true))return
 // Ice alone may never end a game: it cracks when nothing else can move.
 if(s.arc.ice){delete s.arc.ice;return finish(s,board)}
 s.end=board.inCheck()?full[side==='w'?'b':'w']+' wins by checkmate':'Stalemate'
}
const value={p:1,n:3,b:3,r:5,q:9,k:0}
function gain(m){return (value[m.captured]||0)+(m.promotion?value[m.promotion]-1:0)}
function score(board,m){
 const after=resolve(board,m)
 const captured=board.get(m.victim||m.to)?.type
 return gain({...m,captured})-Math.max(0,...after.moves({verbose:true}).filter(r=>r.captured||r.promotion).map(gain))
}
// The next card, or the fake someone slipped into the deck.
function take(a,side,discard){
 const hand=a.hands[side]
 if(a.plant?.[side]){
  const next=hand.filter((_,i)=>i!==discard)
  if(next.length>=5)return next
  a.plant={...a.plant,[side]:a.plant[side]-1}
  return [...next,disguise()]
 }
 return draw(hand,discard,a.timed)
}
const kept=['fen','hands','last','history','shield','ice','ghost','veil','extra','bonus','played','plant','discard']
const snap=a=>structuredClone(Object.fromEntries(kept.map(k=>[k,a[k]])))
// Nope: back to the moment before the enemy's card. His card is spent, and it is his turn again.
function nope(s,side,slot){
 const a=s.arc,undo=a.undo,foe=foeOf(side)
 if(!undo||undo.color===side)return 'Nothing to cancel'
 const now=snap(a),moved=a.fen!==undo.arc.fen&&a.last&&!a.last.swap&&!a.last.back&&!a.ghost?[{from:a.last.from,to:a.last.to}]:[]
 for(const k of kept)a[k]=undo.arc[k]
 a.hands[foe]=a.hands[foe].filter((_,i)=>!undo.slots.includes(i))
 const mine=a.hands[side].indexOf(NOPE)
 if(mine>=0)a.hands[side].splice(mine,1)
 a.last=null
 a.cast={n:(a.cast?.n||0)+1,id:NOPE,color:side,card:secret(undo.id)?undefined:undo.id,undone:moved}
 a.undo={color:side,id:NOPE,slots:[slot],arc:now}
 const board=load(a.fen)
 if((s.moves.length%2?'b':'w')!==board.turn())s.moves.push('--')
 finish(s,board)
}
// Ends a turn: protections run out and the enemy draws.
function handOver(s,side,next){
 const a=s.arc,opponent=side==='w'?'b':'w'
 a.fen=next.fen()
 delete a.extra;delete a.bonus
 if(a.shield&&a.shield!==side)delete a.shield
 if(a.veil?.side===side&&--a.veil.left<=0)delete a.veil
 if(a.ice?.side===side)delete a.ice
 if(a.ghost&&a.ghost.side!==side&&--a.ghost.left<=0)delete a.ghost
 a.discard=a.hands[opponent].length===5
 if(!a.discard)a.hands[opponent]=take(a,opponent)
 finish(s,next)
}
export function playArc(s,side,body){
 const a=s.arc,held=a.hands[side],hand=held.map(look),board=load(a.fen)
 if(body.use!=null&&held[body.use]===NOPE)return nope(s,side,body.use)
 if(side!==board.turn())return 'Wait for your turn'
 if(a.discard){
  const i=body.discard
  if(!Number.isInteger(i)||i<0||i>=hand.length)return 'Sacrifice a card'
  a.hands[side]=take(a,side,i)
  a.discard=false
  finish(s,board)
  return
 }
 a.history??=[]
 const now=situation(board,hand,context(a))
 const event=(id,more)=>{a.cast={n:(a.cast?.n||0)+1,id,color:side,...more}}
 const fake=[body.use,body.slot,...(Array.isArray(body.slots)?body.slots:[])].find(i=>isFake(held[i]))
 if(fake!=null){
  event(FAKE,{fizz:true,card:hand[fake]})
  held.splice(fake,1)
  finish(s,board)
  return
 }
 const acted=()=>{if(a.undo&&a.undo.color!==side)delete a.undo}
 if(body.use!=null){
  const i=body.use,id=hand[i]
  if(!Number.isInteger(i)||!isSpell(id)||!canPlay(board,hand,[i],now))return 'Invalid card'
  if(aimed(id)&&!aims(board,id).includes(body.square))return 'Choose a piece'
  const foe=a.hands[side==='w'?'b':'w'],pick=!grabs(id)?null:a.open?body.pick:Math.floor(Math.random()*foe.length)
  if(grabs(id)&&(!Number.isInteger(pick)||foe[pick]===undefined))return 'Choose a card'
  acted()
  a.undo={color:side,id,slots:[i],arc:snap(a)}
  held.splice(i,1)
  event(id)
  if(!secret(id)&&id!==MIRROR)a.played={...a.played,[side]:id}
  if(id===MIRROR){a.cast.card=now.copy;held.push(now.copy)}
  if(id===FAKE)a.plant={...a.plant,[foeOf(side)]:(a.plant?.[foeOf(side)]||0)+1}
  if(id===FROZEN){a.ice={square:body.square,side:foeOf(side)};a.cast.square=body.square}
  if(id===GHOST){a.ghost={square:body.square,side,left:3};a.cast.square=body.square}
  if(grabs(id)){
   const [card]=foe.splice(pick,1)
   if(id===YOINK)held.push(card)
   Object.assign(a.cast,{slot:pick,card:look(card)})
  }
  if(id===TIMER)a.veil={side:side==='w'?'b':'w',left:5}
  if(id===GOLDEN)a.shield=side
  if(id===REDO){
   const {list,undone}=rewind(a)
   a.cast.undone=undone.filter(u=>u.from).map(({from,to})=>({from,to}))
   a.fen=undone.at(-1).fen;a.history=list;a.last=null
   delete a.shield;delete a.extra;delete a.ice;delete a.ghost
   finish(s,load(a.fen))
  }
  if(id===COIN){
   a.cast.coin=Math.random()<.5?'heads':'tails'
   if(a.cast.coin==='heads')a.extra=true
   else{
    a.history=[...a.history,{fen:a.fen}].slice(-16)
    a.last=null
    s.moves.push('--')
    handOver(s,side,passed(board))
   }
  }
  return
 }
 const {slot,move}=body
 if(slot!=null&&(!Number.isInteger(slot)||hand[slot]===undefined))return 'Invalid card'
 const id=slot==null?null:hand[slot]
 const slots=body.slots??(id==null?[]:[slot])
 if(!Array.isArray(slots)||slots.length>hand.length||new Set(slots).size!==slots.length||
 slots.some(i=>!Number.isInteger(i)||hand[i]===undefined))return 'Invalid cards'
 const ids=slots.map(i=>hand[i])
 const choices=options(board,ids.length?ids:null,now)
 const same=x=>x.from===move?.from&&x.to===move?.to&&x.promotion===move?.promotion
 const m=choices.find(same)
 if(!m){
  // A move that looks fine to the player but runs into a pawn he cannot see gives the ghost away.
  if(a.ghost&&a.ghost.side!==side){
   const seen=load(glimpse(a,side))
   if(options(seen,ids.length?ids:null,situation(seen,hand,context(a))).some(same)){
    const {square,side:owner}=a.ghost
    delete a.ghost
    event(GHOST,{color:owner,bump:square})
    return
   }
  }
  return 'Invalid move'
 }
 acted()
 if(ids.length){a.undo={color:side,id:ids.at(-1),slots,arc:snap(a)};a.played={...a.played,[side]:ids.at(-1)}}
 const next=resolve(board,m)
 a.last={from:m.from,to:m.to,victim:m.victim||(!m.rook&&!m.swap&&!board.get(m.to)&&board.get(m.from).type==='p'&&m.from[0]!==m.to[0]?m.to[0]+m.from[1]:undefined),back:m.bounce,swap:m.swap,defender:m.swap?undefined:board.get(m.victim||m.to)||(board.get(m.from).type==='p'&&m.from[0]!==m.to[0]?board.get(m.to[0]+m.from[1]):undefined),promotion:m.promotion,rook:m.rook,color:side,id:ids[0]??null,ids}
 a.history=[...a.history,{fen:a.fen,from:m.from,to:m.to}].slice(-16)
 if(s.ratings&&!ids.includes(SWAP)&&!ids.includes(BOOMERANG)&&!now.free&&!choices.some(x=>x.crown)){
  const loss=Math.max(...choices.map(x=>score(board,x)))-score(board,m)
  a.last.grade=loss===0?'Best':loss<=1?'Good':loss<=3?'Mistake':'Blunder'
 }
 a.hands[side]=held.filter((_,i)=>!slots.includes(i))
 s.moves.push(m.from+m.to)
 a.fen=next.fen()
 if(a.ghost?.side===side&&[m.from,m.to].includes(a.ghost.square)){
  // A ghost may walk unseen. Anything louder gives it away.
  if(m.swap||m.bounce||a.last.defender||m.promotion)delete a.ghost
  else{a.ghost.square=m.to;a.last.veiled=true}
 }
 const spook=a.ghost&&next.get(a.ghost.square)
 if(a.ghost&&(spook?.type!=='p'||spook.color!==a.ghost.side))delete a.ghost
 const cold=a.ice&&next.get(a.ice.square)
 if(a.ice&&cold?.color!==a.ice.side)delete a.ice
 if(m.crown){s.end=full[side]+' wins by eating the king';return}
 if(a.extra){
  // Heads: the same side goes again, if it still has a move to make.
  delete a.extra;a.bonus=true
  const again=passed(next)
  if(options(again,null,situation(again,a.hands[side],context({...a,fen:again.fen()}))).length){
   a.fen=again.fen()
   s.moves.push('--')
   return
  }
 }
 handOver(s,side,next)
}
