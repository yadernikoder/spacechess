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
 ['Golden King','*',null,'While in check: move any piece, as if there was no check.'],
 ['Flip a Coin','*',null,'Heads: two moves in a row. Tails: your turn is skipped.'],
 ['Equals','k','q','Your king moves like a queen.'],
 ['Yoink!','*',null,'Steal a card from your enemy. You pick which one.'],
 ['Sabotage','*',null,'Burn a card in your enemy’s hand. You pick which one.'],
 ['Double','p','p','A pawn moves 2 squares ahead, or 3 if it hasn’t moved yet.'],
 ['Mirror Mirror','*',null,'Turns into the last card your enemy played.'],
 ['Frozen','*',null,'Freeze an enemy piece. It can’t move on his next turn.'],
 ['Boomerang','&',null,'Capture with a piece. It flies back to where it started.'],
 ['Swap!','&',null,'Two of your pieces trade places.'],
 ['Fake Card','*',null,'A random card in your enemy’s hand becomes a fake. It burns when he plays it.'],
 ['Ghost Piece','*',null,'Your enemy can’t see one of your pieces for 3 of his turns.'],
 ['Nope!','*',null,'Cancels the last card your enemy played. Works on his turn too.'],
 ['Get Down, Mr. President!','&',null,'When checked, your king swaps with a piece right next to him.'],
 ['Portal','*',null,'Connect two empty squares in a straight line, with no piece between them, for 3 turns. Whoever lands on one comes out of the other and goes on the same way.'],
 ['Friendly Fire','&',null,'Capture your own piece and draw 2 cards.'],
 ['Copycat','&',null,'A piece moves like the last piece your enemy moved.'],
 ['Black Hole','*',null,'Nothing can enter or slide past an empty square for 3 turns.'],
 ['Plot Armor','*',null,'One of your pieces can’t be captured on your enemy’s next turn.'],
 ['Take a Peek','*',null,'Look at a hidden card in your enemy’s hand. You pick which one. He sees which one you looked at.'],
 ['Reincarnate','*',null,'Your last captured piece comes back as a pawn, right where it fell. Whoever stands there is captured.'],
 ['Sniper','&',null,'Your bishop shoots a piece on its diagonal without moving.'],
 ['Shrink Ray','*',null,'The first enemy piece in a column drops one rank: queen, rook, bishop, knight, pawn.'],
 ['Decoy','*',null,'Put a fake queen on your half. It moves, but can’t capture or give check.'],
 ['Yeet','&',null,'Throw one of your pieces 2 or 3 squares, over anything.'],
 ['Time Bomb','*',null,'Stick a bomb on an enemy pawn. After 3 of his moves it blows up everything around it.'],
 ['Lightning','*',null,'Strikes the first enemy piece in a column dead. Not a king, not a queen.'],
 ['Wall','*',null,'Two empty squares side by side are walled up for 3 turns. Only knights jump over.'],
 ['Zombie','*',null,'One of your pieces rots. It walks on its own after your moves, and every enemy it eats rises as yours. It eats your men too. After 3 moves it falls apart.'],
 ['Reinforcement','*',null,'A new pawn joins you on an empty square of your back row. You choose where.'],
 ['Fake Move','*',null,'It looks like your piece moves, but only a copy goes there. The real one stays where it was, hidden for 3 turns. This is your move.'],
 ['Fake Death','*',null,'The next piece you lose comes back to the square it started on. Your enemy doesn’t know.'],
 ['Medic','*',null,'Pick a square on your back row and a piece you’ve lost. It comes back there after 3 of your moves. Your enemy sees it coming.'],
 ['Insurance','*',null,'If this piece is captured, you get bishoops for what it was worth. The longer it lives, the more you get.'],
]
export const REDO=7,PASS=8,TIMER=9,FISH=10,CASTLE=11,GOLDEN=12,COIN=13,EQUALS=14,YOINK=15,SABOTAGE=16,DOUBLE=17
export const MIRROR=18,FROZEN=19,BOOMERANG=20,SWAP=21,FAKE=22,GHOST=23,NOPE=24
export const PRESIDENT=25,PORTAL=26,FRIENDLY=27,COPYCAT=28,HOLE=29,ARMOR=30,PEEK=31,REBORN=32
export const SNIPER=33,SHRINK=34,DECOY=35,YEET=36,BOMB=37,LIGHTNING=38,WALL=39,ZOMBIE=40,REINFORCE=41,FEINT=42,FEIGN=43,MEDIC=44,INSURE=45,ROT=3
// Cards that are no longer dealt, sold or shown. They keep their numbers, so old games and replays still work.
export const retired=id=>id===FISH||id===ZOMBIE
// A fake is stored as 100 plus the card it pretends to be. Players are only ever told the pretence.
export const look=v=>v%100,isFake=v=>v>=100
export const disguise=()=>{const l=[0,2,3,4,5,6,14,15,16];return 100+l[Math.floor(Math.random()*l.length)]}
// Played face down: the enemy sees that something happened, not what.
export const secret=id=>id===FAKE||id===GHOST||id===DECOY||id===FEIGN
export const aimed=id=>[FROZEN,GHOST,PORTAL,HOLE,ARMOR,REBORN,SHRINK,DECOY,BOMB,LIGHTNING,WALL,ZOMBIE,REINFORCE,FEINT,MEDIC,INSURE].includes(id)
// Cards that want two squares.
export const spans=id=>id===PORTAL||id===WALL||id===FEINT
// These two reach into the enemy's hand.
export const grabs=id=>id===YOINK||id===SABOTAGE
// Cards played on one of the enemy's cards.
export const reaches=id=>grabs(id)||id===PEEK
// How long the coin is in the air. Clocks wait for it.
export const TOSS=2900
export const isSpell=id=>deck[id]?.[1]==='*'
// While the wheel says Infinite, the left and the right side of the board are one. Told to every board that is set up from here on.
let joined=0,sunken=0
export const tie=(mod,edge)=>{sunken=edge||0;joined=has(mod,INFINITE)?sunken+1:0}
export const load=(fen,walls)=>{const board=new Chess(fen,{skipValidation:true});if(joined)board.wrap=joined;if(sunken)board.sunk=sunken;if(walls?.length||walls?.duds?.length)board.wall(walls);return board}
const solid=(board,s)=>!!board.get(s)||!!board.walls?.includes(s)
// The rows no pawn may stand on, and the one where each side promotes. They move inwards when the outer ones have fallen.
const edge=s=>s[1]<=1+sunken||s[1]>=8-sunken
export const goal=color=>String(color==='w'?8-sunken:1+sunken)
const royal=(board,color)=>board.board().flat().find(p=>p?.type==='k'&&p.color===color)?.square
const step=(s,x,y)=>{const f=s.charCodeAt(0)-97+x,r=Number(s[1])+y;return f<0||f>7||r<1||r>8?null:String.fromCharCode(97+f)+r}
// The same, over the border and in again on the other side.
const hop=(s,x,y)=>{if(!joined)return step(s,x,y);const lo=joined-1,n=10-2*joined,f=s.charCodeAt(0)-97+x,r=Number(s[1])+y,g=f<lo?f+n:f>=lo+n?f-n:f;return r<1||r>8||g<0||g>7?null:String.fromCharCode(97+g)+r}
// Whether a move went over a border: 1 out on the right, -1 out on the left.
export function seam(board,m){
 if(!joined||m.swap||m.rook||m.yeet||m.bounce||m.snipe)return 0
 const n=10-2*joined,dx=m.to.charCodeAt(0)-m.from.charCodeAt(0),dy=m.to[1]-m.from[1],type=m.mask||board.get(m.from)?.type
 if(!'brq'.includes(type)||!type)return Math.abs(dx)>n/2?-Math.sign(dx):0
 const clear=d=>{if(d&&dy&&Math.abs(d)!==Math.abs(dy)||!d&&!dy)return false;if(type==='b'?!d||!dy:type==='r'&&d&&dy)return false;const k=Math.max(Math.abs(d),Math.abs(dy));let s=m.from;for(let i=1;i<k;i++){s=hop(s,Math.sign(d),Math.sign(dy));if(!s||board.get(s)||board.walls?.includes(s))return false}return true}
 return clear(dx)?0:clear(dx+n)?1:clear(dx-n)?-1:0
}
const around=[-1,0,1].flatMap(x=>[-1,0,1].map(y=>[x,y])).filter(([x,y])=>x||y)
// One card a day hangs on the wall.
export function dayCard(now=Date.now()){
 const list=[...deck.keys()].filter(id=>!retired(id)&&id!==TIMER&&id!==PEEK);let n=Math.floor(now/864e5)
 n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return list[((n^n>>>15)>>>0)%list.length]
}
// Every card is as likely as any other.
export const dealt=(timed,open)=>[...deck.keys()].filter(id=>!retired(id)&&(id!==TIMER||timed)&&(id!==PEEK||!open))
export function draw(hand,discard,timed,open){
 const next=hand.filter((_,i)=>i!==discard)
 const pool=dealt(timed,open)
 if(next.length<5)next.push(pool[Math.floor(Math.random()*pool.length)])
 return next
}
// Spells that are raised together and cast as one. The first of each is the one that gives the orders.
export const DUOS=[[COIN,DOUBLE],[COIN,COIN],[COIN,COIN,DOUBLE],[YOINK,FAKE],[FAKE,FAKE],[HOLE,HOLE],[REBORN,DOUBLE],[REBORN,PORTAL],[PORTAL,BOMB],[GHOST,BOMB],[DECOY,GHOST],[DECOY,BOMB],[DECOY,SWAP],[DECOY,DECOY],[BOMB,YEET],[REINFORCE,DOUBLE],[REINFORCE,DOUBLE,DOUBLE],[MEDIC,REINFORCE],[FEIGN,DOUBLE],[INSURE,DOUBLE]]
// What comes to help: a pawn, with one Double a rook, with two a queen.
export const recruit=ids=>'prq'[ids.filter(id=>id===DOUBLE).length]
// Cards that are raised together and make one move.
export const MOVES=[[PRESIDENT,DECOY],[FRIENDLY,REBORN],[YEET,BOOMERANG]]
const bag=ids=>[...ids].sort((a,b)=>a-b).join()
export const duo=ids=>ids.length>1?DUOS.find(d=>bag(d)===bag(ids)):undefined
const pairing=ids=>ids.length===2?MOVES.find(d=>bag(d)===bag(ids)):undefined
export const isDuo=(ids,x,y)=>bag(ids)===bag([x,y])
const within=(few,many)=>{const rest=[...many];return few.every(v=>{const i=rest.indexOf(v);if(i<0)return false;rest.splice(i,1);return true})}
const grows=ids=>[...DUOS,...MOVES].some(d=>d.length>=ids.length&&within(ids,d))
export const loaded=ids=>!!duo(ids)
// Double and Boomerang together: a throw, then another one.
export const volley=ids=>ids.length===2&&ids.includes(BOOMERANG)&&ids.includes(DOUBLE)
// A card that lends a piece the steps of another can go with a Boomerang.
const lends=id=>!!deck[id][2]&&id!==DOUBLE
export function extensions(hand,slots){
 const base=chainsOf(hand,slots),ids=slots.map(i=>hand[i])
 return slots.length?[...new Set([...base,...hand.flatMap((id,i)=>!slots.includes(i)&&grows([...ids,id])?[i]:[])])].sort((a,b)=>a-b):base
}
function chainsOf(hand,slots){
 const at=slots.findIndex(i=>hand[i]===BOOMERANG)
 if(at===0&&slots.length===1)return hand.flatMap((id,i)=>i!==slots[0]&&(id===DOUBLE||lends(id))?[i]:[])
 if(at>0||at===0&&hand[slots[1]]===DOUBLE)return []
 const wraps=at<0&&slots.length>0&&(slots.length===1&&hand[slots[0]]===DOUBLE||slots.every(i=>lends(hand[i])))
 const tail=slots.length?deck[hand[slots.at(-1)]][2]:null
 const only=slots.length===1?hand[slots[0]]:null
 return hand.flatMap((id,i)=>!slots.includes(i)&&(!slots.length||only===COIN&&id===DOUBLE||only===DOUBLE&&id===COIN||tail&&deck[id][1]===tail&&(tail!=='p'||id===DOUBLE)||wraps&&id===BOOMERANG)?[i]:[])
}
// Which cards in the hand make a combo with the ones already picked (or with the single one being looked at).
export const TWINS=[[PORTAL,HOLE],[FROZEN,ARMOR],[GOLDEN,PRESIDENT],[SHRINK,YOINK],[TIMER,GHOST],[ARMOR,SWAP]]
// Whichever of two partners is picked first, both come up. Some are played in one go and need an order, others follow each other.
export function pairUp(hand,slots,i,fits){
 if(slots.length!==1||slots[0]===i)return null
 const j=slots[0];if(extensions(hand,[i]).includes(j)&&fits([i,j]))return {slots:[i,j]}
 const twin=hand[i]!==hand[j]&&TWINS.find(t=>t.includes(hand[i])&&t.includes(hand[j]));if(!twin)return null
 const first=hand[i]===twin[0]?i:j;return fits([first])?{slots:[first],then:first===i?j:i}:null
}
export function partners(hand,base){
 if(!base.length)return []
 const leads=slots=>{
  const ids=slots.map(i=>hand[i])
  if(loaded(ids)||pairing(ids)||volley(ids)||ids.every(id=>id===DOUBLE))return true
  if(ids.includes(BOOMERANG)){const rest=ids.filter(id=>id!==BOOMERANG);return rest.length>0&&deck[rest[0]][1]!==deck[rest.at(-1)][2]||extensions(hand,slots).some(i=>leads([...slots,i]))}
  if(isSpell(ids[0])||deck[ids[0]][1]==='&')return extensions(hand,slots).some(i=>leads([...slots,i]))
  return deck[ids[0]][1]!==deck[ids.at(-1)][2]||extensions(hand,slots).some(i=>leads([...slots,i]))
 }
 const out=new Set(extensions(hand,base).filter(i=>leads([...base,i])))
 if(base.length===1)hand.forEach((id,k)=>{
  if(k===base[0])return
  if(extensions(hand,[k]).includes(base[0])&&leads([k,base[0]])||TWINS.some(t=>t.includes(id)&&t.includes(hand[base[0]])&&id!==hand[base[0]]))out.add(k)
 })
 return [...out]
}
// The squares between two others in a straight line. Null when they are not in line.
export function between(a,b){
 const x=b.charCodeAt(0)-a.charCodeAt(0),y=b[1]-a[1],n=Math.max(Math.abs(x),Math.abs(y))
 if(!n||x&&y&&Math.abs(x)!==Math.abs(y))return null
 return Array.from({length:n-1},(_,i)=>String.fromCharCode(a.charCodeAt(0)+x/n*(i+1))+(+a[1]+y/n*(i+1)))
}
const joins=(board,a,b)=>!!between(a,b)?.every(s=>!board.get(s))
// A pawn climbs out of the grave, on top of whoever stands there.
export function rebirth(board,s){
 const next=load(board.fen(),board.walls),color=board.turn()
 next.remove(s);next.put({type:'p',color},s)
 const f=next.fen().split(' ');f[3]='-';f[4]=0
 return load(f.join(' '),board.walls)
}
// Squares an aimed spell may be cast on. A portal sees its other end from the first one.
const reinforce=(board,ctx,type)=>{const color=board.turn(),row=String(color==='w'?1+sunken:8-sunken);return SQUARES.filter(s=>s[1]===row&&!solid(board,s)&&!(ctx.gates?.map(g=>g.squares)||ctx.portal)?.some(p=>p.includes(s))&&!exposed(edit(board,b=>b.put({type,color},s))))}
// What an insured piece brings when it is taken: its worth, and five more for every move it stood through.
export const cover=(type,age=0,times=1)=>({p:10,n:20,b:20,r:30,q:50}[type]||0)*times+Math.min(60,5*age)*times
const empties=(board,ctx,row)=>SQUARES.filter(s=>s[1]===String(row)&&!solid(board,s)&&!(ctx.gates?.map(g=>g.squares)||ctx.portal)?.some(p=>p.includes(s)))
const backRow=color=>color==='w'?1+sunken:8-sunken
// The free square nearest to where a piece began. Nobody's king may stand open to whoever plays next.
export function homeOf(board,type,color,near,ctx={}){
 const files={q:'d',r:'ah',b:'cf',n:'bg',p:near[0]}[type],row=backRow(color)+(type==='p'?color==='w'?1:-1:0),far=s=>Math.min(...[...files].map(f=>Math.abs(f.charCodeAt(0)-s.charCodeAt(0))))*10+Math.abs(near.charCodeAt(0)-s.charCodeAt(0))
 return empties(board,ctx,row).sort((x,y)=>far(x)-far(y)).find(s=>!exposed(edit(board,b=>b.put({type,color},s))))
}
// The same for somebody the medic brings: his own square, or the next one that is free.
export const berth=(board,type,color,near,ctx={})=>empties(board,ctx,backRow(color)).sort((x,y)=>Math.abs(x.charCodeAt(0)-near.charCodeAt(0))-Math.abs(y.charCodeAt(0)-near.charCodeAt(0))).find(s=>!exposed(edit(board,b=>b.put({type,color},s))))
// Quiet moves that somebody could pretend to make. One that would give check gives itself away.
const feints=(board,ctx)=>{
 const color=board.turn(),foe=royal(board,color==='w'?'b':'w'),busy=[ctx.shell,ctx.shell2,ctx.ice,ctx.frost,...(ctx.zombies||[]),...(ctx.lit||[])]
 return options(board,null,ctx).filter(m=>{const p=board.get(m.from);return p&&p.type!=='k'&&!m.swap&&!m.rook&&!m.exit&&!m.push&&!m.promotion&&!m.victim&&!board.get(m.to)&&!(p.type==='p'&&m.from[0]!==m.to[0])&&!busy.includes(m.from)&&!resolve(board,m).isAttacked(foe,color)})
}
// The enemies who stand open: in every file the first one seen from his own side.
const front=(board,color)=>{const men=board.board().flat().filter(p=>p&&p.color!==color),near=p=>color==='w'?Number(p.square[1]):9-p.square[1];return men.filter(p=>!men.some(q=>q.square[0]===p.square[0]&&near(q)<near(p)))}
export function aims(board,id,ctx={},from){
 const color=board.turn()
 if(id===REINFORCE)return reinforce(board,ctx,'p')
 if(id===FEINT){const l=feints(board,ctx);return [...new Set(l.filter(m=>!from||m.from===from).map(m=>from?m.to:m.from))]}
 if(id===MEDIC)return ctx.missing?empties(board,ctx,backRow(color)).filter(s=>!ctx.medics?.some(m=>m.square===s)):[]
 if(id===INSURE)return board.board().flat().filter(p=>p?.color===color&&p.type!=='k'&&!board.walls?.duds?.includes(p.square)).map(p=>p.square)
 if(id===PORTAL){const free=aims(board,HOLE,ctx);return free.filter(s=>from?joins(board,from,s):free.some(o=>joins(board,s,o)))}
 if(id===WALL){const free=aims(board,HOLE,ctx),next=s=>[step(s,1,0),step(s,-1,0),step(s,0,1),step(s,0,-1)].filter(q=>free.includes(q));return from?next(from):free.filter(s=>next(s).length)}
 // It flies up a file from his own side and stops at the first enemy it meets, so whoever stands behind is safe.
 if(id===LIGHTNING)return front(board,color).filter(p=>!(p.type==='k'||p.type==='q')&&!clad(ctx,p.square)).map(p=>p.square)
 if(id===ZOMBIE)return board.board().flat().filter(p=>p?.color===color&&p.type!=='k'&&!board.walls?.duds?.includes(p.square)&&!ctx.zombies?.includes(p.square)&&ctx.ghost?.square!==p.square).map(p=>p.square)
 if(id===HOLE)return SQUARES.filter(s=>!solid(board,s)&&!(ctx.gates?.map(g=>g.squares)||ctx.portal)?.some(p=>p.includes(s)))
 if(id===REBORN){
  const s=ctx.grave,p=s&&board.get(s)
  if(!s||s[1]===goal(color)||board.walls?.includes(s)||p&&(p.color===color||p.type==='k'||clad(ctx,s)||ctx.law?.pacifist))return []
  const after=rebirth(board,s),king=royal(after,color==='w'?'b':'w')
  return king&&!after.isAttacked(king,color)?[s]:[]
 }
 if(id===ARMOR)return board.board().flat().filter(p=>p?.color===color&&p.type!=='k').map(p=>p.square)
 const duds=board.walls?.duds||[],foe=color==='w'?'b':'w'
 if(id===GHOST)return board.board().flat().filter(p=>p?.color===color&&p.type!=='k'&&!duds.includes(p.square)&&!ctx.zombies?.includes(p.square)).map(p=>p.square)
 // A knight on the first or the last row cannot become a pawn there.
 if(id===SHRINK)return front(board,color).filter(p=>!'kp'.includes(p.type)&&!(p.type==='n'&&edge(p.square)&&!duds.includes(p.square))).map(p=>p.square)
 if(id===BOMB)return board.board().flat().filter(p=>p?.color===foe&&p.type==='p'&&!ctx.lit?.includes(p.square)).map(p=>p.square)
 if(id===DECOY)return ctx.decoys?.length?[]:SQUARES.filter(s=>!solid(board,s)&&(color==='w'?s[1]<'5':s[1]>'4')&&!(ctx.gates?.map(g=>g.squares)||ctx.portal)?.some(p=>p.includes(s)))
 return board.board().flat().filter(p=>p&&p.type!=='k'&&p.color!==color).map(p=>p.square)
}
// The board after one edit by hand. The side to move stays.
export function edit(board,f){
 const next=load(board.fen(),board.walls);f(next)
 const v=next.fen().split(' ');v[3]='-'
 return load(v.join(' '),board.walls)
}
// May the side to move take the enemy's king right now? Nothing done by a spell may leave it so.
const exposed=board=>{const foe=board.turn()==='w'?'b':'w',king=royal(board,foe);return !king||board.isAttacked(king,board.turn())}
// Everything an explosion takes: whoever stands on the square or next to it. Kings and armor hold, and bombs set each other off.
export function blast(board,squares,ctx={}){
 const next=load(board.fen(),board.walls),seen=new Set(),queue=[...squares],gone=[]
 while(queue.length){
  const q=queue.pop();if(seen.has(q))continue;seen.add(q)
  for(const s of [q,...around.map(([x,y])=>step(q,x,y))]){
   const p=s&&next.get(s);if(s&&ctx.fuses?.includes(s))queue.push(s)
   if(!p||p.type==='k'||clad(ctx,s))continue
   next.remove(s);gone.push({square:s,piece:{type:p.type,color:p.color}})
  }
 }
 const v=next.fen().split(' ');v[3]='-'
 const walls=board.walls&&Object.assign([...board.walls],{duds:(board.walls.duds||[]).filter(s=>!gone.some(g=>g.square===s))})
 return {board:load(v.join(' '),walls),gone,burst:[...seen]}
}
const clad=(ctx,s)=>!!s&&(ctx.armor===s||ctx.armor2===s||ctx.shell===s||ctx.shell2===s)
const block=s=>[s,step(s,1,0),step(s,0,1),step(s,1,1)]
export const quad=block
export const queenOf=(board,duds=board.walls?.duds||[])=>board.board().flat().find(p=>p?.type==='q'&&p.color===board.turn()&&!duds.includes(p.square))?.square
// Squares for two spells cast as one.
export function targets(board,ids,ctx={},from){
 if(ids.length<2)return aims(board,ids[0],ctx,from)
 const color=board.turn(),is=(x,y)=>isDuo(ids,x,y),half=s=>color==='w'?s[1]<'5':s[1]>'4'
 if(is(MEDIC,REINFORCE))return ctx.missing?[...new Set(ctx.missing)].map(t=>reinforce(board,ctx,t)).reduce((a,b)=>a.filter(s=>b.includes(s))):[]
 if(ids.includes(REINFORCE))return reinforce(board,ctx,recruit(ids))
 if(is(HOLE,HOLE)){const free=aims(board,HOLE,ctx);return free.filter(s=>block(s).every(q=>free.includes(q)))}
 if(is(REBORN,DOUBLE)){const s=ctx.grave,p=s&&board.get(s);if(!s||board.walls?.includes(s)||p&&(p.color===color||p.type==='k'||clad(ctx,s)||ctx.law?.pacifist))return [];return exposed(edit(board,b=>{b.remove(s);b.put({type:'r',color},s)}))?[]:[s]}
 if(is(REBORN,PORTAL))return ctx.grave?SQUARES.filter(s=>!solid(board,s)&&half(s)&&!edge(s)&&!ctx.gates?.some(g=>g.squares.includes(s))&&!exposed(edit(board,b=>b.put({type:'p',color},s)))):[]
 if(ids[0]===DECOY||is(DECOY,GHOST)||is(DECOY,SWAP)){
  if(ctx.decoys?.length)return []
  const queen=queenOf(board)
  if(is(DECOY,GHOST))return queen&&!ctx.haunts?around.map(([x,y])=>step(queen,x,y)).filter(s=>s&&!solid(board,s)):[]
  if(is(DECOY,SWAP))return queen?aims(board,DECOY,ctx).filter(s=>!exposed(edit(board,b=>{b.remove(queen);b.put({type:'q',color},s)}))):[]
  return aims(board,DECOY,ctx)
 }
 if(is(BOMB,YEET)){
  const own=board.board().flat().filter(p=>p?.color===color).map(p=>p.square),far=(a,b)=>Math.max(Math.abs(a.charCodeAt(0)-b.charCodeAt(0)),Math.abs(a[1]-b[1]))
  return SQUARES.filter(s=>!board.walls?.includes(s)&&own.some(o=>far(o,s)<4)).filter(s=>{const r=blast(board,[s],ctx);return r.gone.some(g=>g.piece.color!==color)&&!exposed(r.board)})
 }
 return aims(board,ids[0]===BOMB?ids[1]:ids[0],ctx,from)
}
// Whether two spells can be cast as one.
function usablePair(board,ids,ctx){
 const [id]=duo(ids)
 if(id===COIN)return !ctx.extra&&!ctx.bonus&&!board.inCheck()
 if(id===FAKE)return ctx.rival>1
 if(id===FEIGN)return !ctx.spared
 if(id===INSURE&&ctx.covered)return false
 if(id===YOINK)return ctx.rival>0
 if(id===HOLE&&ctx.dug||id===PORTAL&&ctx.linked||id===GHOST&&ctx.haunts)return false
 return targets(board,ids,ctx).length>0
}
function usable(board,id,ctx){
 if(id===NOPE)return !!ctx.nope
 if(id===MIRROR)return ctx.copy!=null
 if(id===FEINT)return !ctx.haunts&&!ctx.decoys?.length&&!ctx.extra&&!ctx.bonus&&!board.inCheck()&&aims(board,id,ctx).length>0
 if(id===FEIGN)return !ctx.spared
 if(id===MEDIC)return !ctx.healing&&aims(board,id,ctx).length>0
 if(id===INSURE)return !ctx.covered&&aims(board,id,ctx).length>0
 if(id===FAKE)return ctx.rival>0
 if(id===LIGHTNING)return aims(board,id,ctx).length>0
 if(id===WALL)return !ctx.walled&&aims(board,id,ctx).length>0
 if(id===ZOMBIE)return !ctx.undead&&aims(board,id,ctx).length>0
 if(id===FROZEN)return !ctx.chilled&&aims(board,id).length>0
 if(id===GHOST)return !ctx.haunts&&aims(board,id,ctx).length>0
 if([SHRINK,DECOY,BOMB,REINFORCE].includes(id))return aims(board,id,ctx).length>0
 if(id===REBORN)return aims(board,id,ctx).length>0
 if(id===HOLE)return !ctx.dug
 if(id===PORTAL)return !ctx.linked&&aims(board,id,ctx).length>0
 if(id===ARMOR)return !ctx.shell&&aims(board,id).length>0
 if(id===REDO)return ctx.past>=2
 if(id===TIMER)return !!ctx.timed&&!ctx.veil
 if(id===COIN)return !ctx.extra&&!ctx.bonus&&!board.inCheck()
 if(grabs(id))return ctx.rival>0
 if(id===PEEK)return ctx.rival>0&&!ctx.open
 return id===GOLDEN&&board.inCheck()&&ctx.shield!==board.turn()
}
// ctx holds the table state: rival (cards in the enemy's hand), shield (whose king is golden), past, timed, veil,
// portal (pairs of joined squares), linked (his own pair is open), armor (a square that may not be captured), echo (what the enemy last moved),
// ice (a square whose piece is stuck), nope, copy (the enemy's last card),
// extra (a second move is coming) and bonus (this is that move, which may not eat a king).
// Whether exactly these raised spells can be cast now, without adding another card.
export const castable=(board,ids,ctx)=>!ctx.encore&&(loaded(ids)?usablePair(board,ids,ctx):ids.length===1&&isSpell(ids[0])&&usable(board,ids[0],ctx))
export function canPlay(board,hand,slots=[],ctx={},rescue=false){
 if(ctx.encore)return false
 const ids=slots.map(i=>hand[i])
 if(loaded(ids)&&usablePair(board,ids,ctx)&&!rescue)return true
 if(ids.length===1&&isSpell(ids[0])&&usable(board,ids[0],ctx)&&!(rescue&&![REDO,GOLDEN,NOPE].includes(ids[0])))return true
 if(ids.length&&!(ids.length===1&&isSpell(ids[0]))&&options(board,ids,ctx).length)return true
 return extensions(hand,slots).some(i=>canPlay(board,hand,[...slots,i],ctx,rescue))
}
// A king is trapped when no plain move gets him out of check: only a card can. A golden one does not care about check for one move.
export function situation(board,hand,ctx={}){
 const base={...ctx,free:ctx.shield===board.turn()}
 const trapped=!base.free&&board.inCheck()&&!options(board,null,base).length
 return trapped?{...base,trapped}:base
}
// Every move of the side to play, ignoring the safety of its own king.
function reckless(board){
 const color=board.turn(),home=royal(board,color)
 if(!home)return []
 // A knight stands in for the king, so the engine forgets about check but the square stays taken.
 const f=board.fen().split(' ')
 f[0]=color==='w'?f[0].replace('K','N'):f[0].replace('k','n');f[2]='-'
 const trial=load(f.join(' '),board.walls)
 const list=trial.moves({verbose:true}).filter(m=>m.from!==home).map(m=>({from:m.from,to:m.to,promotion:m.promotion,captured:m.captured,bold:true}))
 for(const [x,y] of around){
  const to=hop(home,x,y),p=to&&board.get(to)
  if(to&&p?.color!==color&&!board.walls?.includes(to))list.push({from:home,to,captured:p?.type,bold:true})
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
   if(to&&crossed&&!solid(board,to))list.push({from,to,bold:true})
  }else if(!x||!y){
   let at=step(from,x,y),gap=0
   while(at&&!solid(board,at)){gap++;at=step(at,x,y)}
   const p=at&&board.get(at)
   if(gap&&p?.type==='r'&&p.color===color)list.push({from,to:step(step(from,x,y),x,y),rook:{from:at,to:step(from,x,y)},bold:true})
  }
 }
 return list.filter(m=>!resolve(board,m).isAttacked(m.to,foe))
}
// Two squares for every Double, over empty squares only.
// A borrowed step with a Boomerang: capture that way, then fly back.
function hurl(board,rest){
 const type=deck[rest[0]][1],mask=deck[rest.at(-1)][2],color=board.turn(),foe=color==='w'?'b':'w',home=royal(board,color),list=[]
 if(type===mask)return []
 for(const from of SQUARES){
  const p=board.get(from)
  if(p?.color!==color||p.type!==type)continue
  const f=board.fen().split(' ');f[0]=color==='w'?f[0].replace('K','N'):f[0].replace('k','n');f[2]='-'
  const trial=load(f.join(' '),board.walls);trial.put({color,type:mask},from)
  for(const m of trial.moves({square:from,verbose:true}))if(m.captured&&m.captured!=='k')list.push({from,to:m.to,captured:m.captured,mask,bounce:true,bold:true})
 }
 return list.filter(m=>!home||!resolve(board,m).isAttacked(home,foe))
}
function rush(board,far){
 const color=board.turn(),foe=color==='w'?'b':'w',up=color==='w'?1:-1,home=royal(board,color),list=[]
 for(const from of SQUARES){
  const p=board.get(from)
  if(p?.type!=='p'||p.color!==color)continue
  let to=from
  for(let i=0,n=far===2&&from[1]===(color==='w'?'2':'7')?3:far;i<n&&to;i++){to=step(to,0,up);if(to&&solid(board,to))to=null}
  if(!to)continue
  for(const promotion of edge(to)?['q','r','b','n']:[undefined])list.push({from,to,promotion,bold:true})
 }
 return list.filter(m=>!home||!resolve(board,m).isAttacked(home,foe))
}
// Boomerang and Swap work on any piece, so they are listed by result rather than by movement.
function tricks(board,id){
 const color=board.turn(),foe=color==='w'?'b':'w',list=[],home=royal(board,color)
 if(id===BOOMERANG){
  const seen=new Set()
  for(const m of reckless(board)){
   const victim=m.captured&&!board.get(m.to)?m.to[0]+m.from[1]:undefined
   if(!m.captured||m.captured==='k'||seen.has(m.from+m.to))continue
   seen.add(m.from+m.to);list.push({from:m.from,to:m.to,victim,captured:m.captured,bounce:true,bold:true})
  }
 }else if(id===YEET){
  for(const {square:from,type} of board.board().flat().filter(p=>p?.color===color&&p.type!=='k'))for(const [x,y] of around)for(const n of [2,3]){
   const to=step(from,x*n,y*n);if(to&&!solid(board,to)&&!(type==='p'&&edge(to)))list.push({from,to,yeet:true,bold:true})
  }
 }else if(id===PRESIDENT){
  if(!home||!board.inCheck())return []
  for(const [x,y] of around){
   const to=step(home,x,y),p=to&&board.get(to)
   if(p?.color===color&&!(p.type==='p'&&edge(home)))list.push({from:home,to,swap:true,bold:true})
  }
 }else{
  const own=board.board().flat().filter(p=>p?.color===color)
  for(const a of own)for(const b of own)if(a.type!==b.type&&!(a.type==='p'&&edge(b.square))&&!(b.type==='p'&&edge(a.square)))list.push({from:a.square,to:b.square,swap:true,bold:true})
 }
 return list.filter(m=>{const king=m.swap&&m.from===home?m.to:m.swap&&m.to===home?m.from:home;return !resolve(board,m).isAttacked(king,foe)})
}
const name=i=>'abcdefgh'[i&15]+(8-(i>>4))
// Each friend in turn wears the enemy's colour, and the engine is asked who could take it.
function betrayals(board){
 const color=board.turn(),foe=color==='w'?'b':'w',list=[]
 for(const p of board.board().flat()){
  if(p?.color!==color||p.type==='k')continue
  const trial=load(board.fen(),board.walls)
  trial.remove(p.square);trial.put({type:'n',color:foe},p.square)
  for(const m of trial._moves())if(name(m.to)===p.square)list.push({from:name(m.from),to:p.square,promotion:m.promotion,captured:p.type,friendly:true,bold:true})
 }
 return list
}
function mimic(board,mask){
 const color=board.turn(),foe=color==='w'?'b':'w',home=royal(board,color),list=[]
 if(!mask)return list
 for(const p of board.board().flat()){
  if(p?.color!==color||p.type===mask)continue
  const from=p.square,reach=new Set()
  if(mask==='k'){for(const [x,y] of around){const to=hop(from,x,y);if(to&&board.get(to)?.color!==color&&!board.walls?.includes(to))reach.add(to)}}
  else{
   const trial=load(board.fen(),board.walls)
   trial.remove(from);trial.put({type:mask,color},from)
   for(const m of trial._moves({square:from,legal:false})){const to=name(m.to);if(SQUARES.includes(to)&&(!m.captured||board.get(to)))reach.add(to)}
  }
  for(const to of reach){
   if(board.get(to)?.type==='k'||p.type==='p'&&to[1]===goal(color==='w'?'b':'w'))continue
   for(const promotion of p.type==='p'&&edge(to)?['q','r','b','n']:[undefined])list.push({from,to,promotion,mask,bold:true})
  }
 }
 return list.filter(m=>!resolve(board,m).isAttacked(m.from===home?m.to:home,foe))
}
// Landing on one end of a portal carries the piece to the other, if that end is free.
function warp(board,list,id,ctx){
 if(!ctx.portal)return list
 const twin=new Map(ctx.portal.flatMap(([a,b])=>[[a,b],[b,a]])),color=board.turn(),foe=color==='w'?'b':'w'
 // Every landing on a gate goes through. An enemy in the doorway is eaten. Whoever may not be eaten (your own piece,
 // a king, a piece in armor) is pushed through the other way instead.
 const through=m=>{
  const out=twin.get(m.to)
  if(!out||out===m.from||m.swap||m.bounce||board.walls?.includes(out))return [m]
  const there=board.get(out),trip={...m,exit:out}
  if(there&&(there.color===color||there.type==='k'||clad(ctx,out)))trip.push=true
  return there?finish(trip):beyond(m,out).flatMap(exit=>finish({...trip,exit,...(exit!==out?{gate:out}:{})}))
 }
 // The way goes on behind the portal in the same direction. Whoever slides picks how far, everybody else takes one more step.
 const beyond=(m,out)=>{
  const dx=m.to.charCodeAt(0)-m.from.charCodeAt(0)+seam(board,m)*(10-2*joined),dy=m.to[1]-m.from[1],w=Math.abs(dx),h=Math.abs(dy),line=!w||!h||w===h,x=line||w>h?Math.sign(dx):0,y=line||h>w?Math.sign(dy):0
  const slides=line&&!m.yeet&&!m.friendly&&'brq'.includes(m.mask||board.get(m.from).type),far=[];let s=out
  while(s=hop(s,x,y)){
   if(board.walls?.includes(s)||twin.has(s)||far.includes(s))break
   if(s===m.from){if(slides)continue;break}
   const p=board.get(s)
   if(p){if(p.color!==color&&p.type!=='k'&&!clad(ctx,s)&&!(board.get(m.from).type==='p'&&!m.mask&&!x))far.push(s);break}
   far.push(s);if(!slides)break
  }
  return slides||!far.length?[out,...far]:far
 }
 const finish=trip=>{const out=trip.exit,m=trip
  // A pawn that comes out on the last row has made it.
  if(board.get(m.from).type==='p'&&!m.promotion&&out[1]===goal(color))return ['q','r','b','n'].map(promotion=>({...trip,promotion}))
  return [trip]
 }
 const next=list.flatMap(through)
 // Coming out elsewhere can save a king that the plain move would have left in danger.
 if(id==null&&!ctx.free&&!ctx.encore)for(const m of reckless(board)){
  if(board.get(m.to)?.type!=='k'&&!next.some(l=>l.from===m.from&&l.to===m.to&&l.promotion===m.promotion))next.push(...through(m).filter(w=>w.exit&&!next.some(l=>l.from===w.from&&l.to===w.to&&l.exit===w.exit&&l.promotion===w.promotion)))
 }
 return ctx.free?next:next.filter(m=>{
  if(!m.exit)return true
  const after=resolve(board,m),king=royal(after,color)
  return !king||!after.isAttacked(king,foe)
 })
}
// Game rules, offered to each player after every ten of his own turns.
export const BAN=0,MUDDLE=1,CHESS=2,BULLET=3,PACIFIST=4,ONWARD=5,OPENED=6,TINY=7,HUNGRY=8,TIRED=9,DRUNK=10,POTATO=11,BLIND=12,PEACE=13,SOLO=14,GUARDS=15,BUTTER=16,FLIP=17,RENT=18,COPY=19,WHEEL=20,FEE=20,RATE=10
export const HURRY=15000,PAY=[200,35,100,250,110,120,70,90,120,90,180,200,180,130,100,100,110,60,160,110,180],GIFT=[2,1,0,3,0,1,1,0,2,0,2,0,1,0,1,1,0,1,0,0,1],SPAN=5,CASH=10,MELT=25
// Double trouble hangs a second rule on the first. Both run for the same moves, and the bishoops are doubled.
export const parts=rule=>rule?[rule,...(rule.also?[rule.also]:[])]:[]
export const under=(rule,id)=>parts(rule).find(r=>r.id===id)
export const payOf=(deal,hand)=>parts(deal).reduce((n,r)=>n+PAY[r.id],0)*(deal.also?2:1)+(under(deal,CHESS)?hand*MELT:0)
export const giftOf=deal=>parts(deal).reduce((n,r)=>n+GIFT[r.id],0)
// The squares a move takes something from.
export function eats(board,m){
 if(m.swap)return []
 const slant=board.get(m.from)?.type==='p'&&m.from[0]!==m.to[0]&&!m.drunk&&!m.yeet&&!m.mask?m.to[0]+m.from[1]:null
 const list=[m.victim||(board.get(m.to)?m.to:slant&&board.get(slant)?slant:null)]
 if(m.exit&&!m.push&&board.get(m.exit))list.push(m.exit)
 return list.filter(Boolean)
}
// Rules a player agreed to. When they leave him nothing at all to play, they give way.
function obey(board,id,list,ctx){
 const law=ctx.law,color=board.turn(),up=color==='w'?1:-1
 const fine=m=>{
  if(law.picks&&!law.picks.includes(m.from)||m.from===law.tired||law.pacifist&&eats(board,m).some(s=>s!==law.avenge))return false
  if(law.peace){const after=resolve(board,m),king=royal(after,color==='w'?'b':'w');if(king&&after.isAttacked(king,color))return false}
  if(m.swap||m.bounce)return true
  const rise=m.to[1]-m.from[1],wide=Math.abs(m.to.charCodeAt(0)-m.from.charCodeAt(0)),side=joined?Math.min(wide,10-2*joined-wide):wide
  return !(law.onward&&rise*up<0)&&!(law.tiny&&Math.max(Math.abs(rise),Math.abs(side))>2)
 }
 const bites=m=>eats(board,m).some(s=>board.get(s).color!==color)
 let kept=list.filter(fine)
 // Nobody thinks of food while his king is trapped.
 if(law.hungry&&!ctx.trapped&&(id==null?kept:options(board,null,{...ctx,law:{...law,hungry:false}})).some(bites))kept=kept.filter(bites)
 // The same kind of piece as the enemy just moved, as long as one of them can.
 const alike=m=>board.get(m.from).type===law.same
 if(law.same&&!ctx.trapped&&(id==null?kept:options(board,null,{...ctx,law:{...law,same:undefined}})).some(alike))kept=kept.filter(alike)
 return id==null&&!kept.length?list:kept
}
// What a turn costs him: a king that stands in the wrong company, and men on foreign ground.
export function dues(board,color,rule){
 const home=royal(board,color),near=home&&around.some(([x,y])=>board.get(step(home,x,y)||'')?.color===color)
 return (under(rule,near?SOLO:GUARDS)?FEE:0)+(under(rule,RENT)?RATE*board.board().flat().filter(p=>p?.color===color&&(color==='w'?p.square[1]>'4':p.square[1]<'5')).length:0)
}
// One square off, onto anything but a king. Never into check.
export function stumble(board,m,ctx={}){
 const p=board.get(m.from)
 if(m.swap||m.bounce||m.yeet||m.rook||m.exit||m.promotion||m.friendly||castles({...m,piece:p.type}))return null
 const list=around.flatMap(([x,y])=>{
  const to=(x||y)&&step(m.to,x,y),there=to&&board.get(to)
  if(!to||to===m.from||there?.type==='k'||board.walls?.includes(to)||clad(ctx,to)||ctx.gates?.some(g=>g.squares.includes(to))||p.type==='p'&&edge(to))return []
  const next={from:m.from,to,mask:m.mask,captured:there?.type,bold:true,drunk:m.to},after=resolve(board,next)
  return after.isAttacked(royal(after,p.color),p.color==='w'?'b':'w')?[]:[next]
 })
 return list[Math.floor(Math.random()*list.length)]||null
}
export const rollPrice=rolls=>20*((rolls||0)+1)
// How good each card is, by its number. The computer plans with it and the dealer prices with it.
export const WORTH=[60,40,80,75,55,70,85,90,45,65,35,60,95,50,65,90,75,45,70,72,68,50,64,58,88,63,63,40,68,63,66,46,74,82,84,52,54,80,86,56,72,74,66,70,84,50]
// After so many moves the edge of the board falls away, and ten moves later the next row does.
export const SUDDEN=40
export const sinks=n=>n>=SUDDEN+10?2:n>=SUDDEN?1:0
export const cracks=n=>n>=SUDDEN+7&&n<SUDDEN+10?2:n>=SUDDEN-3&&n<SUDDEN?1:0
export const rim=(s,k)=>{const x=s.charCodeAt(0)-97,y=s[1]-1;return Math.min(x,y,7-x,7-y)<k}
export const askPrice=id=>Math.round((WORTH[id]*.95-22)/5)*5
// The dealer calls every ten moves. Everything stops for half a minute while both players shop. Bets run for two of one's own moves.
// Who comes to the table after how many moves. When two fall on the same move, the second one comes a move later.
export const EVERY=[['shop',5],['rule',10],['bid',10],['mod',20]]
const agendas={}
export function agenda(n,mods=true){
 const list=agendas[mods]??=[null],line=list.line??=[]
 for(let i=list.length;i<=n;i++){
  // Whoever would be back on the very next move anyway does not come twice.
  for(let k=line.length-1;k>=0;k--){const every=EVERY.find(e=>e[0]===line[k])[1];if(i%every===0||(i+1)%every===0)line.splice(k,1)}
  for(const [kind,every] of EVERY)if(i%every===0&&(mods||kind!=='mod'))line.push(kind)
  list.push(line.shift()||null)
 }
 return list[n]||null
}
// Modificators: whatever the wheel gives stays on the table until the end, and the next one joins it.
export const held=mod=>mod?mod.all||[mod.id]:[]
export const has=(mod,id)=>held(mod).includes(id)
export const MODS=[['Check Cards','Every check: 2 cards.'],['Time = Money','Every capture pays.'],['Infinite','Out on one side, in on the other.']]
export const CHECKS=0,MONEY=1,INFINITE=2,SPINNING=5200,BOUNTY={p:10,n:25,b:25,r:50,q:100}
export const allowed=list=>Array.isArray(list)?MODS.map((_,i)=>i).filter(i=>list.includes(i)):MODS.map((_,i)=>i)
// Where a zombie could go next. It eats whatever stands in its way, but never a king.
export function prowl(board,from,shut=[]){
 const p=board.get(from),up=p.color==='w'?1:-1,list=[],open=s=>s&&!board.walls?.includes(s)&&!shut.includes(s),put=s=>{const q=board.get(s);if(q?.type!=='k')list.push({to:s,prey:q||undefined});return !q}
 if(p.type==='p'){
  const one=step(from,0,up);if(open(one)&&!board.get(one)){put(one);const two=step(one,0,up);if(from[1]===(up>0?'2':'7')&&open(two)&&!board.get(two))put(two)}
  for(const x of [-1,1]){const s=step(from,x,up);if(open(s)&&board.get(s))put(s)}
  return list
 }
 if(p.type==='n'){for(const x of [-2,-1,1,2])for(const y of [-2,-1,1,2])if(Math.abs(x)!==Math.abs(y)){const s=step(from,x,y);if(open(s))put(s)}return list}
 for(const [x,y] of around)if(p.type==='q'||p.type===(x&&y?'b':'r')){let s=from;while((s=step(s,x,y))&&open(s)&&put(s));}
 return list
}
export const LOTS=1/3,GAVEL=3800,RAISE=2000,VISIT=5,HAGGLE=30000,ARRIVE=1800,RUN=2,STAKES=[5,10,25,50,75,100]
const things={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'}
export const betText=b=>({twice:'Check him twice',snap:'Capture with check',clean:'Capture without losing a piece',three:'Capture 3 pieces',mate:'Checkmate him',promo:'Promote a pawn',check:'Check him',take:'Capture a '+things[b.arg],two:'Capture 2 pieces',cards:'Play 3 cards',safe:'Don’t lose a piece',king:'Move your king twice',march:'Get a pawn to row '+b.arg,castle:'Castle',eat:'Checkmate a king'})[b.kind]
export const betGoal=b=>['two','king','twice'].includes(b.kind)?2:['cards','three'].includes(b.kind)?3:1
export const betPays=b=>b.pays||2
// Which figure a square seems to hold while the board is muddled. The same seed always gives the same picture.
export const guise=(seed,square,type)=>{
 let h=seed*2654435761+square.charCodeAt(0)*7919+square.charCodeAt(1)*104729
 h=Math.imul(h^h>>>15,2246822519);h^=h>>>13
 const others='pnbrqk'.replace(type,'')
 return others[(h>>>0)%others.length]
}
const castles=m=>m.piece==='k'&&!m.bold&&Math.abs(m.from.charCodeAt(0)-m.to.charCodeAt(0))===2
// A frozen piece takes no part in any move, castling included. Nor does a kind its owner agreed not to use.
export function options(board,id,ctx={}){
 let list=warp(board,choices(board,id,ctx),id,ctx)
 if(ctx.armor)list=list.filter(m=>!clad({armor:ctx.armor,armor2:ctx.armor2},m.to)&&!clad({armor:ctx.armor,armor2:ctx.armor2},m.victim)&&!(m.captured&&!board.get(m.to)&&clad({armor:ctx.armor,armor2:ctx.armor2},m.to[0]+m.from[1])))
 const ice=ctx.ice,ban=ctx.ban
 if(ban)list=list.filter(m=>board.get(m.from).type!==ban&&!(m.swap&&board.get(m.to).type===ban)&&!(ban==='r'&&(m.rook||castles(m))))
 if(ctx.zombies?.length){const dead=s=>ctx.zombies.includes(s);list=list.filter(m=>!dead(m.from)&&!dead(m.rook?.from)&&!(m.swap&&dead(m.to))&&!(castles(m)&&dead((m.to[0]==='g'?'h':'a')+m.from[1])))}
 if(ice)list=list.filter(m=>m.from!==ice&&m.rook?.from!==ice&&!(m.swap&&m.to===ice)&&!(castles(m)&&ice===(m.to[0]==='g'?'h':'a')+m.from[1]))
 return ctx.law?obey(board,id,list,ctx):list
}
 // Two cards, one move.
function paired(board,id,ctx){
 const color=board.turn(),foe=color==='w'?'b':'w',home=royal(board,color),safe=(m,king=home)=>!resolve(board,m).isAttacked(king,foe)
 if(id===PRESIDENT)return home&&board.inCheck()?(ctx.decoys||[]).map(s=>({from:home,to:s,swap:true,bold:true})).filter(m=>safe(m,m.to)):[]
 // He takes his own man, and the man stands up again where the taker came from.
 if(id===FRIENDLY){const seen=new Set();return betrayals(board).filter(m=>!m.promotion&&!seen.has(m.from+m.to)&&seen.add(m.from+m.to)&&!(board.get(m.to).type==='p'&&edge(m.from))).map(m=>({from:m.from,to:m.to,swap:true,friendly:true,bold:true})).filter(m=>safe(m,m.from===home?m.to:home))}
 const list=[],duds=board.walls?.duds||[]
 for(const {square:from} of board.board().flat().filter(p=>p?.color===color&&p.type!=='k'&&!duds.includes(p.square)))for(const [x,y] of around)for(const n of [1,2,3]){
  const to=step(from,x*n,y*n),p=to&&board.get(to);if(p?.color===foe&&p.type!=='k')list.push({from,to,captured:p.type,bounce:true,yeet:true,bold:true})
 }
 return list.filter(m=>safe(m))
}
function choices(board,id,ctx){
 // The second throw of a pair is nothing but that.
 if(ctx.encore)return id==null?tricks(board,BOOMERANG):[]
 const moves=[],prey=m=>board.get(m.to)?.type==='k'
 if(id==null){
  const wild=reckless(board),list=board.moves({verbose:true}).filter(m=>!prey(m))
  if(ctx.free)list.push(...wild.filter(m=>!prey(m)&&!list.some(l=>l.from===m.from&&l.to===m.to&&l.promotion===m.promotion)))
  return list
 }
 const ids=Array.isArray(id)?id:[id],match=pairing(ids)
 if(match)return paired(board,match[0],ctx)
 if(ids.length>1&&ids.every(v=>deck[v])&&(ids[0]===BOOMERANG||ids.at(-1)===BOOMERANG)){
  const rest=ids[0]===BOOMERANG?ids.slice(1):ids.slice(0,-1)
  return volley(ids)?tricks(board,BOOMERANG):rest.every((v,i)=>lends(v)&&(!i||deck[rest[i-1]][2]===deck[v][1]))?hurl(board,rest):[]
 }
 if(ids.some((v,i)=>!deck[v]||(i&&deck[ids[i-1]][2]!==deck[v][1]))||isSpell(ids[0]))return []
 if(ids[0]===SNIPER)return ids.length>1?[]:tricks(board,BOOMERANG).filter(m=>board.get(m.from).type==='b').map(m=>({...m,snipe:true}))
 if(deck[ids[0]][1]==='&')return ids.length>1?[]:ids[0]===FRIENDLY?betrayals(board):ids[0]===COPYCAT?mimic(board,ctx.echo):tricks(board,ids[0])
 if(ids.includes(DOUBLE))return ids.every(v=>v===DOUBLE)?rush(board,ids.length*2):[]
 if(ids[0]===PASS||ids[0]===CASTLE)return kingWalk(board,ids[0])
 const type=deck[ids[0]][1],mask=deck[ids.at(-1)][2],color=board.turn()
 if(mask===type)return []
 for(const from of SQUARES){
  const piece=board.get(from)
  if(piece?.color!==color||piece.type!==type)continue
  const trial=load(board.fen(),board.walls)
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
    const test=load(board.fen(),board.walls)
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
 if(m.swap||m.bounce){
  const next=load(board.fen(),board.walls),a=next.get(m.from),b=next.get(m.to)
  if(m.bounce)next.remove(m.victim||m.to)
  else{next.remove(m.from);next.remove(m.to);next.put(a,m.to);next.put(b,m.from)}
  return passed(next,true)
 }
 const next=load(board.fen(),board.walls),piece=next.get(m.from),color=piece.color
 const taken=next.get(m.to)||(piece.type==='p'&&!m.drunk&&!m.yeet&&!m.mask&&m.from[0]!==m.to[0]&&next.get(m.to[0]+m.from[1]))
 if(piece.type==='p'&&!m.drunk&&!m.yeet&&!m.mask&&m.from[0]!==m.to[0]&&!next.get(m.to))next.remove(m.to[0]+m.from[1])
 next.remove(m.from);next.remove(m.to)
 if(m.rook){next.remove(m.rook.from);next.put({type:'r',color},m.rook.to)}
 next.put({color,type:m.promotion||piece.type},m.to)
 const f=next.fen().split(' ')
 return load([f[0],color==='w'?'b':'w',f[2],'-',taken||piece.type==='p'?0:Number(f[4])+1,Number(f[5])+(color==='b')].join(' '),board.walls)
}
// The same position with the other side to play.
export function passed(board,reset){
 const f=board.fen().split(' ')
 if(reset)f[4]=-1
 return load([f[0],f[1]==='w'?'b':'w',f[2],'-',Number(f[4])+1,Number(f[5])+(f[1]==='b')].join(' '),board.walls)
}
// The hollow pieces go along with every move, or are taken like any other.
export function resolve(board,m){
 const next=carried(board,m),duds=board.walls?.duds
 if(!duds?.length)return next
 const end=m.exit||m.to,kept=duds.flatMap(s=>m.swap?[s===m.from?m.to:s===m.to?m.from:s]:m.bounce?s===(m.victim||m.to)?[]:[s]:s===m.from?[end]:m.push&&s===m.exit?[m.to]:s===m.to||s===m.victim||s===m.exit?[]:[s])
 return load(next.fen(),Object.assign([...board.walls],{duds:kept}))
}
function carried(board,m){
 const next=settle(board,m)
 if(!m.exit)return next
 const walker=next.remove(m.to),other=next.remove(m.exit)
 next.put({color:walker.color,type:m.promotion||walker.type},m.exit)
 if(m.push&&other)next.put({color:other.color,type:other.type==='p'&&m.to[1]===goal(other.color)?'q':other.type},m.to)
 const f=next.fen().split(' ');f[3]='-'
 return load(f.join(' '),board.walls)
}
function settle(board,m){
 if(m.bold)return place(board,m)
 const next=load(board.fen(),board.walls),piece=next.get(m.from)
 if(m.mask)next.put({...piece,type:m.mask},m.from)
 if(m.victim)next.put(next.remove(m.victim),m.to)
 next.move({from:m.from,to:m.to,promotion:m.promotion})
 if(m.mask)next.put(piece,m.to)
 return load(next.fen(),board.walls)
}
