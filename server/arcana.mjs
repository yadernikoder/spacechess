import {Chess} from '../chess.js'
import {draw,resolve,options,canPlay,situation,load,isSpell,REDO,TIMER,GOLDEN} from '../src/cards.mjs'

export function initial(timed=false){
 return {fen:new Chess().fen(),hands:{w:[0,1,5],b:[0,1]},discard:false,timed,history:[]}
}
export const context=a=>({shield:a.shield,past:a.history?.length||0,timed:!!a.timed,veil:a.veil})
export function publicArc(s,side){
 const {fen,hands,last,discard,cast}=s.arc
 return {fen,last,hand:hands[side],rival:hands[side==='w'?'b':'w'].length,discard,cast,...context(s.arc),ply:s.moves.length}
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
  hand.splice(i,1)
  a.cast={n:(a.cast?.n||0)+1,id,color:side}
  if(id===TIMER)a.veil={side:side==='w'?'b':'w',left:5}
  if(id===GOLDEN)a.shield=side
  if(id===REDO){
   const [mine,theirs]=a.history.splice(-2)
   a.cast.undone=[theirs,mine].map(({from,to})=>({from,to}))
   a.fen=mine.fen;a.last=null;delete a.shield
   finish(s,load(a.fen))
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
 a.history=[...a.history,{fen:a.fen,from:m.from,to:m.to}].slice(-12)
 if(s.ratings&&!now.free&&!choices.some(x=>x.crown)){
  const loss=Math.max(...choices.map(x=>score(board,x)))-score(board,m)
  a.last.grade=loss===0?'Best':loss<=1?'Good':loss<=3?'Mistake':'Blunder'
 }
 a.hands[side]=hand.filter((_,i)=>!slots.includes(i))
 s.moves.push(m.from+m.to)
 a.fen=next.fen()
 if(m.crown){s.end=full[side]+' wins by eating the king';return}
 if(a.shield&&a.shield!==side)delete a.shield
 if(a.veil?.side===side&&--a.veil.left<=0)delete a.veil
 const opponent=next.turn()
 a.discard=a.hands[opponent].length===5
 if(!a.discard)a.hands[opponent]=s.moves.length===1?[...a.hands[opponent],5]:draw(a.hands[opponent],undefined,a.timed)
 finish(s,next)
}
