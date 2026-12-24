import {Chess} from '../chess.js'
import {draw,resolve,options,canPlay} from '../src/cards.mjs'

export function initial(){
 return {fen:new Chess().fen(),hands:{w:[0,1,5],b:[0,1]},discard:false}
}
export function publicArc(s,side){
 const {fen,hands,last,discard}=s.arc
 return {fen,last,hand:hands[side],discard,ply:s.moves.length}
}
function finish(s,board){
 const hand=s.arc.hands[board.turn()]
 if(board.isInsufficientMaterial()||board.isDrawByFiftyMoves())s.end='Draw'
 else if(!s.arc.discard&&!options(board,null).length&&!canPlay(board,hand)){
  s.end=board.inCheck()?(board.turn()==='w'?'Black':'White')+' wins by checkmate':'Stalemate'
 }
}
const value={p:1,n:3,b:3,r:5,q:9,k:0}
function gain(m){return (value[m.captured]||0)+(m.promotion?value[m.promotion]-1:0)}
function score(board,m){
 const after=resolve(board,m)
 const captured=board.get(m.victim||m.to)?.type
 return gain({...m,captured})-Math.max(0,...after.moves({verbose:true}).filter(r=>r.captured||r.promotion).map(gain))
}
export function playArc(s,side,body){
 const a=s.arc,hand=a.hands[side],board=new Chess(a.fen)
 if(side!==board.turn())return 'Wait for your turn'
 if(a.discard){
  const i=body.discard
  if(!Number.isInteger(i)||i< -1||i>=hand.length)return 'Choose a discard or keep your hand'
  if(i!==-1)a.hands[side]=draw(hand,i)
  a.discard=false
  finish(s,board)
  return
 }
 const {slot,move}=body
 if(slot!=null&&(!Number.isInteger(slot)||hand[slot]===undefined))return 'Invalid card'
 const id=slot==null?null:hand[slot]
 const slots=body.slots??(id==null?[]:[slot])
 if(!Array.isArray(slots)||slots.length>hand.length||new Set(slots).size!==slots.length||
 slots.some(i=>!Number.isInteger(i)||hand[i]===undefined))return 'Invalid cards'
 const ids=slots.map(i=>hand[i])
 const choices=options(board,ids.length?ids:null)
 const m=choices.find(x=>x.from===move?.from&&x.to===move?.to&&x.promotion===move?.promotion)
 if(!m)return 'Invalid move'
 const next=resolve(board,m)
 a.last={from:m.from,to:m.to,victim:m.victim,defender:board.get(m.victim||m.to),promotion:m.promotion,color:side,id:ids[0]??null,ids}
 if(s.ratings){
  const loss=Math.max(...choices.map(x=>score(board,x)))-score(board,m)
  a.last.grade=loss===0?'Best':loss<=1?'Good':loss<=3?'Mistake':'Blunder'
 }
 a.hands[side]=hand.filter((_,i)=>!slots.includes(i))
 s.moves.push(m.from+m.to)
 a.fen=next.fen()
 const opponent=next.turn()
 a.discard=a.hands[opponent].length===5
 if(!a.discard)a.hands[opponent]=s.moves.length===1?[...a.hands[opponent],5]:draw(a.hands[opponent])
 finish(s,next)
}
