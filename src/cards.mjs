import {Chess,SQUARES} from '../chess.js'
export const deck=[
 ['Prism','r','b','Move a rook like a bishop.'],
 ['Slipstream','p',null,'Pass an adjacent enemy pawn diagonally and capture it, even if it waited.'],
 ['Vault','r','n','Leap with a rook like a knight.'],
 ['Meridian','b','r','Move a bishop like a rook.'],
 ['Sunrise','n','b','Slide a knight like a bishop.'],
 ['Comet','b','n','Leap with a bishop like a knight.'],
 ['Orbit','q','n','Leap with the queen like a knight.'],
 // Spells ('*') act at once and leave you your move. The king cards replace the move.
 ['Redo-Mydo','*',null,'Take back your last move and your enemy’s. Play it again.'],
 ['Let Me Pass!','k',null,'Your king walks through the pieces beside him to the first empty square.'],
 ['Time, Timer?','*',null,'Your enemy can’t see either clock for 5 of his moves.'],
 // Retired. It keeps its number so games already running still read their hands correctly.
 ['Fish-and-Man','*',null,'This card has been retired.'],
 ['Nah, I’d Castle','k',null,'Castle with any rook in line with your king, if the squares between are empty.'],
 ['Golden King','*',null,'While in check: move any piece. Your king can’t be eaten next turn.'],
 ['Flip a Coin','*',null,'Heads: two moves in a row. Tails: your turn is skipped.'],
 ['Equals','k','q','Your king moves like a queen.'],
 ['Yoink!','*',null,'Steal a random card from your enemy. With open hands, you pick it.'],
 ['Sabotage','*',null,'Burn a random card in your enemy’s hand. With open hands, you pick it.'],
 ['Double','p','p','A pawn moves 2 squares ahead.']
]
export const REDO=7,PASS=8,TIMER=9,FISH=10,CASTLE=11,GOLDEN=12,COIN=13,EQUALS=14,YOINK=15,SABOTAGE=16,DOUBLE=17
// These two reach into the enemy's hand.
export const grabs=id=>id===YOINK||id===SABOTAGE
// How long the coin is in the air. Clocks wait for it.
export const TOSS=2900
export const isSpell=id=>deck[id]?.[1]==='*'
export const load=fen=>new Chess(fen,{skipValidation:true})
const royal=(board,color)=>board.board().flat().find(p=>p?.type==='k'&&p.color===color)?.square
const step=(s,x,y)=>{const f=s.charCodeAt(0)-97+x,r=Number(s[1])+y;return f<0||f>7||r<1||r>8?null:String.fromCharCode(97+f)+r}
const around=[-1,0,1].flatMap(x=>[-1,0,1].map(y=>[x,y])).filter(([x,y])=>x||y)
// Movement cards come up twice as often as the special ones.
export function draw(hand,discard,timed){
 const next=hand.filter((_,i)=>i!==discard)
 const pool=[...deck.keys()].flatMap(id=>id===FISH||id===TIMER&&!timed?[]:id<7||id===DOUBLE?[id,id]:[id])
 if(next.length<5)next.push(pool[Math.floor(Math.random()*pool.length)])
 return next
}
export function extensions(hand,slots){
 const tail=slots.length?deck[hand[slots.at(-1)]][2]:null
 return hand.flatMap((id,i)=>!slots.includes(i)&&(!slots.length||tail&&deck[id][1]===tail&&(tail!=='p'||id===DOUBLE))?[i]:[])
}
function usable(board,id,ctx){
 if(id===REDO)return ctx.past>=2
 if(id===TIMER)return !!ctx.timed&&!ctx.veil
 if(id===COIN)return !ctx.extra&&!ctx.bonus
 if(grabs(id))return ctx.rival>0
 return id===GOLDEN&&board.inCheck()&&ctx.shield!==board.turn()
}
// ctx holds the table state: rival (cards in the enemy's hand), shield (whose king is golden), past, timed, veil,
// extra (a second move is coming) and bonus (this is that move, which may not eat a king).
export function canPlay(board,hand,slots=[],ctx={},rescue=false){
 const ids=slots.map(i=>hand[i])
 if(ids.length&&isSpell(ids[0]))return ids.length===1&&usable(board,ids[0],ctx)&&!(rescue&&(ids[0]===TIMER||ids[0]===COIN||grabs(ids[0])))
 if(ids.length&&options(board,ids,ctx).length)return true
 return extensions(hand,slots).some(i=>canPlay(board,hand,[...slots,i],ctx,rescue))
}
// A trapped king gets one free move before he can be eaten. A golden one moves freely too.
export function situation(board,hand,ctx={}){
 const side=board.turn(),guarded=!!ctx.bonus||!!ctx.shield&&ctx.shield!==side,base={...ctx,guarded,free:ctx.shield===side}
 const trapped=!base.free&&board.inCheck()&&!options(board,null,base).length&&!canPlay(board,hand,[],base,true)
 return trapped?{...base,free:true,trapped}:base
}
// Every move of the side to play, ignoring the safety of its own king.
function reckless(board){
 const color=board.turn(),home=royal(board,color)
 if(!home)return []
 const trial=load(board.fen())
 trial.remove(home);trial.put({type:'n',color},home)
 const list=trial.moves({verbose:true}).filter(m=>m.from!==home).map(m=>({from:m.from,to:m.to,promotion:m.promotion,captured:m.captured,bold:true}))
 for(const [x,y] of around){
  const to=step(home,x,y),p=to&&board.get(to)
  if(to&&p?.color!==color)list.push({from:home,to,captured:p?.type,bold:true})
 }
 return list
}
function kingWalk(board,id){
 const color=board.turn(),foe=color==='w'?'b':'w',from=royal(board,color),list=[]
 if(!from)return list
 for(const [x,y] of around){
  if(id===PASS){
   let to=step(from,x,y),crossed=0
   while(to&&board.get(to)){crossed++;to=step(to,x,y)}
   if(to&&crossed)list.push({from,to,bold:true})
  }else if(!x||!y){
   let at=step(from,x,y),gap=0
   while(at&&!board.get(at)){gap++;at=step(at,x,y)}
   const p=at&&board.get(at)
   if(gap&&p?.type==='r'&&p.color===color)list.push({from,to:step(step(from,x,y),x,y),rook:{from:at,to:step(from,x,y)},bold:true})
  }
 }
 return list.filter(m=>!resolve(board,m).isAttacked(m.to,foe))
}
// Two squares for every Double, over empty squares only.
function rush(board,far){
 const color=board.turn(),foe=color==='w'?'b':'w',up=color==='w'?1:-1,home=royal(board,color),list=[]
 for(const from of SQUARES){
  const p=board.get(from)
  if(p?.type!=='p'||p.color!==color)continue
  let to=from
  for(let i=0;i<far&&to;i++){to=step(to,0,up);if(to&&board.get(to))to=null}
  if(!to)continue
  for(const promotion of '18'.includes(to[1])?['q','r','b','n']:[undefined])list.push({from,to,promotion,bold:true})
 }
 return list.filter(m=>!home||!resolve(board,m).isAttacked(home,foe))
}
export function options(board,id,ctx={}){
 const moves=[],prey=m=>board.get(m.to)?.type==='k'
 if(id==null){
  const wild=reckless(board),list=board.moves({verbose:true}).filter(m=>!prey(m))
  if(!ctx.guarded)list.push(...wild.filter(prey).map(m=>({...m,crown:true})))
  if(ctx.free)list.push(...wild.filter(m=>!prey(m)&&!list.some(l=>l.from===m.from&&l.to===m.to&&l.promotion===m.promotion)))
  return list
 }
 const ids=Array.isArray(id)?id:[id]
 if(ids.some((v,i)=>!deck[v]||(i&&deck[ids[i-1]][2]!==deck[v][1]))||isSpell(ids[0]))return []
 if(ids.includes(DOUBLE))return ids.every(v=>v===DOUBLE)?rush(board,ids.length*2):[]
 if(ids[0]===PASS||ids[0]===CASTLE)return kingWalk(board,ids[0])
 const type=deck[ids[0]][1],mask=deck[ids.at(-1)][2],color=board.turn()
 if(mask===type)return []
 for(const from of SQUARES){
  const piece=board.get(from)
  if(piece?.color!==color||piece.type!==type)continue
  const trial=load(board.fen())
  if(mask){
   trial.put({color,type:mask},from)
   for(const m of trial.moves({square:from,verbose:true})){
    const move={from,to:m.to,mask}
    // A king in disguise still may not land where he can be eaten.
    if(board.get(m.to)?.type!=='k'&&(type!=='k'||!resolve(board,move).isAttacked(m.to,color==='w'?'b':'w')))moves.push(move)
   }
  }else{
   for(const dx of [-1,1]){
    const file=String.fromCharCode(from.charCodeAt(0)+dx)
    const victim=file+from[1],enemy=board.get(victim)
    const to=file+(Number(from[1])+(color==='w'?1:-1))
    if(enemy?.type!=='p'||enemy.color===color||board.get(to))continue
    // Model the passed pawn as a diagonal capture for king safety and promotion.
    const test=load(board.fen())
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
// Moves chess itself has no name for are set down by hand.
function place(board,m){
 const next=load(board.fen()),piece=next.get(m.from),color=piece.color
 const taken=next.get(m.to)||(piece.type==='p'&&m.from[0]!==m.to[0]&&next.get(m.to[0]+m.from[1]))
 if(piece.type==='p'&&m.from[0]!==m.to[0]&&!next.get(m.to))next.remove(m.to[0]+m.from[1])
 next.remove(m.from);next.remove(m.to)
 if(m.rook){next.remove(m.rook.from);next.put({type:'r',color},m.rook.to)}
 next.put({color,type:m.promotion||piece.type},m.to)
 const f=next.fen().split(' ')
 return load([f[0],color==='w'?'b':'w',f[2],'-',taken||piece.type==='p'?0:Number(f[4])+1,Number(f[5])+(color==='b')].join(' '))
}
// The same position with the other side to play.
export function passed(board){
 const f=board.fen().split(' ')
 return load([f[0],f[1]==='w'?'b':'w',f[2],'-',Number(f[4])+1,Number(f[5])+(f[1]==='b')].join(' '))
}
export function resolve(board,m){
 if(m.bold)return place(board,m)
 const next=load(board.fen()),piece=next.get(m.from)
 if(m.mask)next.put({...piece,type:m.mask},m.from)
 if(m.victim)next.put(next.remove(m.victim),m.to)
 next.move({from:m.from,to:m.to,promotion:m.promotion})
 if(m.mask)next.put(piece,m.to)
 return load(next.fen())
}
