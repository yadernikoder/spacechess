import {Chess} from './chess.js'
const value={p:100,n:320,b:330,r:510,q:930,k:0}
function score(c){
 let total=0
 for(let i=0;i<120;i++){
 if(i&8){i+=7;continue}
 let p=c._board[i];if(!p)continue
 let x=i%16,y=p.color==='w'?7-(i>>4):i>>4
 let center=7-Math.abs(x-3.5)-Math.abs(y-3.5)
 let pos={p:y*7+center*5,n:center*11,b:center*6,r:y*2,q:center*2,k:-center*7+(y===0&&(x===6||x===2)?38:0)}[p.type]
 total+=(value[p.type]+pos)*(p.color==='w'?1:-1)
 }
 return total*(c.turn()==='w'?1:-1)
}
const priority=m=>m.promotion?10000:m.captured?10*value[m.captured]-value[m.piece]:0
function mateInTwo(c){
 for(let a of c._moves()){
 c._makeMove(a)
 const win=c.inCheck()&&c._moves().every(b=>{
 c._makeMove(b)
 const mate=c._moves().some(d=>{
 c._makeMove(d);const ok=c.isCheckmate();c._undoMove();return ok})
 c._undoMove();return mate})
 c._undoMove();if(win)return true
 }
 return false
}
function search(c,d,a,b){
 if(d<=-2)return score(c)
 let list=c._moves()
 if(!list.length)return c.inCheck()?-20000-d:0
 if(d<=0&&!c.inCheck()){
 a=Math.max(a,score(c));if(a>=b)return a
 list=list.filter(m=>m.captured||m.promotion)
 }
 list.sort((x,y)=>priority(y)-priority(x))
 for(let m of list){
 c._makeMove(m)
 let s=-search(c,d-1,-b,-a)
 c._undoMove()
 a=Math.max(a,s);if(a>=b)break
 }
 return a
}
self.onmessage=({data:{fen,san,index}})=>{
 const c=new Chess(fen),sign=c.turn()==='w'?1:-1
 const move=c.move(san),end=c.isGameOver()
 const offers=c._moves().filter(m=>m.captured&&value[m.captured]-(value[move.captured]||0)>=200)
 let sac,trap=false
 for(const reply of offers.sort((a,b)=>value[b.captured]-value[a.captured])){
 c._makeMove(reply)
 const forced=mateInTwo(c)
 const loose=!c.isAttacked('abcdefgh'[reply.to%16]+(8-(reply.to>>4)),c.turn())||value[reply.captured]>value[reply.piece]+100
 c._undoMove()
 if(forced||loose&&reply.to===(8-Number(move.to[1]))*16+move.to.charCodeAt(0)-97){sac=reply.captured;trap=forced;break}
 }
 const risk=!!sac
 const walkedIntoMate=move.captured&&mateInTwo(c)
 const actual=end?(c.isCheckmate()?20002:0):walkedIntoMate?-20000:trap?Math.min(...c._moves().map(m=>{
 c._makeMove(m);let s=mateInTwo(c)?20000:search(c,2,-30000,30000);c._undoMove();return s
 })):-search(c,2,-30000,30000)
 c.undo()
 const missed=move.san.endsWith('#')?undefined:c.moves().find(m=>m.endsWith('#'))
 let alt=-30000
 for(const m of c._moves()){
 c._makeMove(m)
 if(c.fen()!==move.after)alt=Math.max(alt,-search(c,2,-30000,-alt))
 c._undoMove()
 }
 let loss=alt-actual
 let grade=missed?'Missed Chance':trap&&actual>=-60&&loss<80?'Brilliant':loss>=300?'Blunder':loss>=175?'Terrible':loss>=85?'Bad':loss>=45?'Confusing':loss<=10&&risk&&actual>=-40?'Brilliant':actual>19000||loss<=-60?'Great':'Good'
 self.postMessage({index,grade,sac,missed,eval:Math.min(99,Math.max(-99,actual*sign/100)),san})
}
