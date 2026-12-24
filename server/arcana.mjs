import {Chess} from '../chess.js'
import {draw,resolve,options,canPlay,situation,load,isSpell,passed,REDO,TIMER,GOLDEN,COIN,YOINK,grabs} from '../src/cards.mjs'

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
export const context=a=>({rival:a.hands[a.fen.split(' ')[1]==='w'?'b':'w'].length,shield:a.shield,past:rewind(a)?2:0,extra:!!a.extra,bonus:!!a.bonus,timed:!!a.timed,veil:a.veil})
export function publicArc(s,side){
 const {fen,hands,last,discard,cast}=s.arc
 const foe=hands[side==='w'?'b':'w']
 // The enemy's cards leave the server only when the host chose open hands.
 return {fen,last,open:!!s.arc.open,seen:s.arc.open?foe:undefined,hand:hands[side],discard,cast,...context(s.arc),rival:foe.length,ply:s.moves.length}
}
const full={w:'White',b:'Black'}
function finish(s,board){
 const side=board.turn(),hand=s.arc.hands[side]
 if(board.isInsufficientMaterial()||board.isDrawByFiftyMoves()){s.end='Draw';return}
 if(s.arc.discard)return
 const now=situation(board,hand,context(s.arc))
 if(options(board,null,now).length||canPlay(board,hand,[],now,true))return
 s.end=board.inCheck()?full[side==='w'?'b':'w']+' wins by checkmate':'Stalemate'
}
const value={p:1,n:3,b:3,r:5,q:9,k:0}
function gain(m){return (value[m.captured]||0)+(m.promotion?value[m.promotion]-1:0)}
function score(board,m){
 const after=resolve(board,m)
 const captured=board.get(m.victim||m.to)?.type
 return gain({...m,captured})-Math.max(0,...after.moves({verbose:true}).filter(r=>r.captured||r.promotion).map(gain))
}
// Ends a turn: protections run out and the enemy draws.
function handOver(s,side,next){
 const a=s.arc,opponent=side==='w'?'b':'w'
 a.fen=next.fen()
 delete a.extra;delete a.bonus
 if(a.shield&&a.shield!==side)delete a.shield
 if(a.veil?.side===side&&--a.veil.left<=0)delete a.veil
 a.discard=a.hands[opponent].length===5
 if(!a.discard)a.hands[opponent]=draw(a.hands[opponent],undefined,a.timed)
 finish(s,next)
}
export function playArc(s,side,body){
 const a=s.arc,hand=a.hands[side],board=load(a.fen)
 if(side!==board.turn())return 'Wait for your turn'
 if(a.discard){
  const i=body.discard
  if(!Number.isInteger(i)||i<0||i>=hand.length)return 'Sacrifice a card'
  a.hands[side]=draw(hand,i,a.timed)
  a.discard=false
  finish(s,board)
  return
 }
 a.history??=[]
 const now=situation(board,hand,context(a))
 if(body.use!=null){
  const i=body.use,id=hand[i]
  if(!Number.isInteger(i)||!isSpell(id)||!canPlay(board,hand,[i],now))return 'Invalid card'
  const foe=a.hands[side==='w'?'b':'w'],pick=!grabs(id)?null:a.open?body.pick:Math.floor(Math.random()*foe.length)
  if(grabs(id)&&(!Number.isInteger(pick)||foe[pick]===undefined))return 'Choose a card'
  hand.splice(i,1)
  a.cast={n:(a.cast?.n||0)+1,id,color:side}
  if(grabs(id)){
   const [card]=foe.splice(pick,1)
   if(id===YOINK)hand.push(card)
   Object.assign(a.cast,{slot:pick,card})
  }
  if(id===TIMER)a.veil={side:side==='w'?'b':'w',left:5}
  if(id===GOLDEN)a.shield=side
  if(id===REDO){
   const {list,undone}=rewind(a)
   a.cast.undone=undone.filter(u=>u.from).map(({from,to})=>({from,to}))
   a.fen=undone.at(-1).fen;a.history=list;a.last=null
   delete a.shield;delete a.extra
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
 const m=choices.find(x=>x.from===move?.from&&x.to===move?.to&&x.promotion===move?.promotion)
 if(!m)return 'Invalid move'
 const next=resolve(board,m)
 a.last={from:m.from,to:m.to,victim:m.victim||(!m.rook&&!board.get(m.to)&&board.get(m.from).type==='p'&&m.from[0]!==m.to[0]?m.to[0]+m.from[1]:undefined),defender:board.get(m.victim||m.to)||(board.get(m.from).type==='p'&&m.from[0]!==m.to[0]?board.get(m.to[0]+m.from[1]):undefined),promotion:m.promotion,rook:m.rook,color:side,id:ids[0]??null,ids}
 a.history=[...a.history,{fen:a.fen,from:m.from,to:m.to}].slice(-16)
 if(s.ratings&&!now.free&&!choices.some(x=>x.crown)){
  const loss=Math.max(...choices.map(x=>score(board,x)))-score(board,m)
  a.last.grade=loss===0?'Best':loss<=1?'Good':loss<=3?'Mistake':'Blunder'
 }
 a.hands[side]=hand.filter((_,i)=>!slots.includes(i))
 s.moves.push(m.from+m.to)
 a.fen=next.fen()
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
