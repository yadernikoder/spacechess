import {Chess,SQUARES} from '../chess.js'
export const deck=[
 ['Prism','r','b','Move a rook like a bishop.'],
 ['Slipstream','p',null,'Pass an adjacent enemy pawn diagonally and capture it, even if it waited.'],
 ['Vault','r','n','Leap with a rook like a knight.'],
 ['Meridian','b','r','Move a bishop like a rook.'],
 ['Sunrise','n','b','Slide a knight like a bishop.'],
 ['Comet','b','n','Leap with a bishop like a knight.'],
 ['Orbit','q','n','Leap with the queen like a knight.']
]
export function draw(hand,discard){
 const next=hand.filter((_,i)=>i!==discard)
 if(next.length<5) next.push(Math.floor(Math.random()*deck.length))
 return next
}
export function extensions(hand,slots){
 const tail=slots.length?deck[hand[slots.at(-1)]][2]:null
 return hand.flatMap((id,i)=>!slots.includes(i)&&(!slots.length||deck[id][1]===tail)?[i]:[])
}
export function canPlay(board,hand,slots=[]){
 const ids=slots.map(i=>hand[i])
 if(slots.length&&options(board,ids).length)return true
 return extensions(hand,slots).some(i=>canPlay(board,hand,[...slots,i]))
}
export function options(board,id){
 const moves=[]
 if(id==null)return board.moves({verbose:true}).filter(m=>board.get(m.to)?.type!=='k')
 const ids=Array.isArray(id)?id:[id]
 if(ids.some((v,i)=>!deck[v]||(i&&deck[ids[i-1]][2]!==deck[v][1])))return []
 const type=deck[ids[0]][1],mask=deck[ids.at(-1)][2],color=board.turn()
 if(mask===type)return []
 for(const from of SQUARES){
  const piece=board.get(from)
  if(piece?.color!==color||piece.type!==type)continue
  const trial=new Chess(board.fen())
  if(mask){
   trial.put({color,type:mask},from)
   for(const m of trial.moves({square:from,verbose:true})){
    if(board.get(m.to)?.type!=='k')moves.push({from,to:m.to,mask})
   }
  }else{
   for(const dx of [-1,1]){
    const file=String.fromCharCode(from.charCodeAt(0)+dx)
    const victim=file+from[1],enemy=board.get(victim)
    const to=file+(Number(from[1])+(color==='w'?1:-1))
    if(enemy?.type!=='p'||enemy.color===color||board.get(to))continue
    // Model the passed pawn as a diagonal capture for king safety and promotion.
    const test=new Chess(board.fen())
    test.remove(victim)
    test.put(enemy,to)
    for(const m of test.moves({square:from,verbose:true})){
     if(m.to===to)moves.push({from,to,victim,promotion:m.promotion})
    }
   }
  }
 }
 return moves
}
export function resolve(board,m){
 const next=new Chess(board.fen()),piece=next.get(m.from)
 if(m.mask)next.put({...piece,type:m.mask},m.from)
 if(m.victim)next.put(next.remove(m.victim),m.to)
 next.move({from:m.from,to:m.to,promotion:m.promotion})
 if(m.mask)next.put(piece,m.to)
 return new Chess(next.fen())
}
