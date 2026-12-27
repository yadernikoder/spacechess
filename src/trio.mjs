// Arcana for three on a T: a bar of 14 by 8 with a stem of 8 by 3. Red sits at the foot, Blue on the left, Green on the right.
import {FEINT,FEIGN,MEDIC,INSURE,REINFORCE,recruit,has,under,BAN,PACIFIST,ONWARD,TINY,HUNGRY,TIRED,PEACE,SOLO,GUARDS,RENT,FEE,RATE,deck,volley,loaded,extensions,isSpell,grabs,look,REDO,PASS,TIMER,FISH,CASTLE,GOLDEN,COIN,YOINK,SABOTAGE,DOUBLE,MIRROR,FROZEN,BOOMERANG,SWAP,FAKE,GHOST,NOPE,PRESIDENT,PORTAL,FRIENDLY,COPYCAT,HOLE,ARMOR,PEEK,REBORN,SNIPER,SHRINK,DECOY,YEET,BOMB,COPY,WHEEL,MOVES,LIGHTNING,WALL,ZOMBIE,duo,isDuo} from './cards.mjs'
// Four sit round a plus in two teams, Red with Gold and Blue with Green. The boss sits alone at the foot of the T.
export const FULL=5,LAST=11
export let SIDES=['r','b','g'],ALL=[],HOME=[]
const coast=new Map()
let shape='',plus=false,teams={}
const SHAPES={three:['r','b','g'],duo:['r','b','y','g'],boss:['r','b','g']}
// Everything below reads the table that was laid out last, so whoever begins to think about a game lays it out first.
export function lay(mode='three'){
 if(!SHAPES[mode])mode='three';if(shape===mode)return
 shape=mode;plus=mode==='duo';SIDES=SHAPES[mode];teams=mode==='duo'?{r:'y',y:'r',b:'g',g:'b'}:mode==='boss'?{b:'g',g:'b'}:{}
 coast.clear();ALL=Array.from({length:196},(_,i)=>sq(i%14,i/14|0)).filter(Boolean)
 HOME=['h1','d1','k1','a7','a11','a4','n8','n4','n11',...(plus?['g14','k14','d14']:[])]
}
export const seatsOf=mode=>SHAPES[mode]||SHAPES.three
export const kin=(x,y)=>x===y||teams[x]===y
export const mate=c=>teams[c]
const foesOf=(a,side)=>a.alive.filter(c=>!kin(c,side))
const X='abcdefghijklmn'
export const sq=(x,y)=>x<0||x>13||y<0||y>(plus?13:10)||(y<3||y>10)&&(x<3||x>10)?null:X[x]+(y+1)
export const xy=s=>[X.indexOf(s[0]),Number(s.slice(1))-1]
const step=(s,dx,dy)=>{const [x,y]=xy(s);return sq(x+dx,y+dy)}
// While the wheel says Infinite, the left and the right side of the bar are one.
let joined=0,sunken=0
export const tie3=(mod,edge)=>{sunken=edge||0;joined=has(mod,2)?sunken+1:0}
// Pawns promote on their eleventh row. For red that is the top of the T, so when the top falls away it is the row below.
export const made=(side,s)=>depth(side,s)>=LAST-(side==='r'&&!plus?sunken:0)
const wide=()=>16-2*joined
const hop=(s,dx,dy)=>{const [x,y]=xy(s);if(!joined)return sq(x+dx,y+dy);const lo=joined-1,n=wide(),X=x+dx;return sq(X<lo?X+n:X>=lo+n?X-n:X,y+dy)}
// Whether a move went over a border: 1 out on the right, -1 out on the left.
export function seam3(bd,walls,m,type=m.mask||bd[m.from]?.[1]){
 if(!joined||m.swap||m.rook||m.yeet||m.bounce||m.snipe||!type)return 0
 const n=wide(),[ax,ay]=xy(m.from),[bx,by]=xy(m.to),dx=bx-ax,dy=by-ay;if(!'brq'.includes(type))return Math.abs(dx)>n/2?-Math.sign(dx):0
 const clear=d=>{if(d&&dy&&Math.abs(d)!==Math.abs(dy)||!d&&!dy||(type==='b'?!d||!dy:type==='r'&&d&&dy))return false;const k=Math.max(Math.abs(d),Math.abs(dy));let s=m.from;for(let i=1;i<k;i++){s=hop(s,Math.sign(d),Math.sign(dy));if(!s||bd[s]||walls?.has(s))return false}return true}
 return clear(dx)?0:clear(dx+n)?1:clear(dx-n)?-1:0
}
const FWD={r:[0,1],b:[1,0],g:[-1,0],y:[0,-1]}
// How far a square is from that player's own edge, his own back row being 1. Pawns are promoted on 11: the far side of the middle.
export const depth=(side,s)=>{const [x,y]=xy(s);return side==='r'?y+1:side==='b'?x+1:side==='y'?14-y:14-x}
// How many rows of board there are between a square and the nothing around it. The outermost is 1.
export function shore(s){if(!coast.size){let left=new Set(ALL),k=1;while(left.size){const now=[...left].filter(q=>around.some(([x,y])=>!left.has(step(q,x,y))));for(const q of now)coast.set(q,k);now.forEach(q=>left.delete(q));k++}}return coast.get(s)}
const straight=[[1,0],[-1,0],[0,1],[0,-1]],slant=[[1,1],[1,-1],[-1,1],[-1,-1]],around=[...straight,...slant],hops=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]
const rays={r:straight,b:slant,q:around}
export function setup(){
 const board={}
 'rnbqkbnr'.split('').forEach((t,i)=>{
  board[sq(3+i,0)]='r'+t;board[sq(3+i,1)]='rp'
  board[sq(0,10-i)]='b'+t;board[sq(1,10-i)]='bp'
  board[sq(13,3+i)]='g'+t;board[sq(12,3+i)]='gp'
  if(plus){board[sq(10-i,13)]='y'+t;board[sq(10-i,12)]='yp'}
 })
 // The boss brings two queens and a knight for every rook.
 if(shape==='boss'){board.e1='rq';board.j1='rn';board.f1='rb';board.g1='rq';board.i1='rb'}
 return board
}
lay()
export const kingOf=(bd,side)=>{for(const s in bd)if(bd[s]===side+'k')return s}
// Three for themselves: two of the kings live back to back at the borders, so nobody reaches a king through the sides.
const shy=()=>joined&&shape==='three',over=(s,t)=>Math.abs(xy(s)[0]-xy(t)[0])>7
export function attacked(bd,walls,s,foes){
 const go=shy()?step:hop
 for(const [dx,dy] of around){
  let t=s,i=0
  while(t=go(t,dx,dy)){
   i++;if(t===s||walls.has(t))break
   const p=bd[t];if(!p)continue
   if(!walls.duds?.has(t)&&foes.includes(p[0])&&(p[1]==='q'||p[1]===(dx&&dy?'b':'r')||i===1&&p[1]==='k'))return true
   break
  }
 }
 for(const [dx,dy] of hops){const p=bd[go(s,dx,dy)];if(p?.[1]==='n'&&foes.includes(p[0]))return true}
 for(const f of foes){const [fx,fy]=FWD[f];for(const k of [1,-1])if(bd[go(s,-fx+fy*k,-fy+fx*k)]===f+'p')return true}
 return false
}
// Every square a piece of this type could step to from here, whoever stands on it.
function reach(bd,walls,from,type){
 const list=[]
 if(type==='n'||type==='k'){for(const [dx,dy] of type==='n'?hops:around){const t=hop(from,dx,dy);if(t&&!walls.has(t)&&!(bd[t]?.[1]==='k'&&shy()&&over(from,t)))list.push(t)}return [...new Set(list)]}
 for(const [dx,dy] of rays[type]){let t=from,q=from,far=false;while(t=hop(t,dx,dy)){far||=!!joined&&over(q,t);q=t;if(t===from||walls.has(t)||far&&bd[t]?.[1]==='k'&&shy())break;list.push(t);if(bd[t])break}}
 return joined?[...new Set(list)]:list
}
const crowned=(m,side,to=m.to)=>made(side,to)?['q','r','b','n'].map(promotion=>({...m,promotion})):[m]
const beside=(s,side,k)=>{const [fx,fy]=FWD[side];return hop(s,fx+fy*k,fy+fx*k)}
function pawn(a,walls,from,side,slants){
 const bd=a.board,[fx,fy]=FWD[side],list=[]
 if(!slants){
  const one=step(from,fx,fy)
  if(one&&!bd[one]&&!walls.has(one)){
   list.push(...crowned({from,to:one},side))
   const two=depth(side,from)===2&&step(one,fx,fy)
   if(two&&!bd[two]&&!walls.has(two))list.push({from,to:two,rush:one})
  }
 }
 for(const k of [1,-1]){
  const to=beside(from,side,k);if(!to||walls.has(to))continue
  if(bd[to]&&!kin(bd[to][0],side))list.push(...crowned({from,to},side))
  else if(!bd[to]){const e=Object.entries(a.ep||{}).find(([c,v])=>!kin(c,side)&&v.at===to&&bd[v.pawn]===c+'p');if(e)list.push(...crowned({from,to,victim:e[1].pawn},side))}
 }
 return list
}
export function resolve(bd,m){
 const next={...bd}
 if(m.swap){[next[m.from],next[m.to]]=[next[m.to],next[m.from]];return next}
 if(m.bounce){delete next[m.victim||m.to];return next}
 const p=next[m.from],prey=next[m.to];delete next[m.from]
 if(m.victim)delete next[m.victim]
 if(prey?.[1]==='k')for(const s in next)if(next[s][0]===prey[0])delete next[s]
 if(m.rook){next[m.rook.to]=next[m.rook.from];delete next[m.rook.from]}
 const walker=p[0]+(m.promotion||p[1])
 if(!m.exit){next[m.to]=walker;return next}
 const other=next[m.exit];delete next[m.to];next[m.exit]=walker
 if(m.push&&other)next[m.to]=other[1]==='p'&&made(other[0],m.to)?other[0]+'q':other
 return next
}
export const eaten=(bd,m)=>m.swap?[]:[m.victim||(bd[m.to]?m.to:null),m.exit&&!m.push&&bd[m.exit]?m.exit:null].filter(Boolean)
const count=(a,side)=>Array.isArray(a.hands?.[side])?a.hands[side].length:a.hands?.[side]||0
// Squares with a hollow piece on them. It stands in the way, but attacks nothing.
export const hollow=a=>a.duds||(a.decoys||[]).map(d=>d.square)
export function table(a,side){
 const walls=new Set((a.holes||[]).map(h=>h.square));walls.duds=new Set(hollow(a))
 return {walls,gates:(a.portals||[]).filter(p=>!p.own||p.side===side).map(p=>p.squares),armored:new Set((a.armor||[]).filter(v=>v.side!==side).map(v=>v.square)),
  dead:new Set((a.zombies||[]).filter(v=>v.side===side).map(v=>v.square)),ice:new Set((a.ice||[]).filter(v=>v.side===side).map(v=>v.square)),foes:foesOf(a,side),free:(a.shield||[]).includes(side)}
}
export const inCheck=(a,side)=>{const k=kingOf(a.board,side);return !!k&&attacked(a.board,table(a,side).walls,k,foesOf(a,side))}
const latest=(map,side,alive)=>Object.entries(map||{}).filter(([c])=>!kin(c,side)&&alive.includes(c)).sort((x,y)=>y[1].n-x[1].n)[0]?.[1]
export const echo=(a,side)=>latest(a.trace,side,a.alive)?.t
export const mirrored=(a,side)=>latest(a.played,side,a.alive)?.id
// What has not been played yet and could be, before anybody asks about the king.
function wild(a,side,c){
 const bd=a.board,list=[]
 for(const from in bd){
  if(bd[from][0]!==side)continue
  const type=bd[from][1]
  if(type==='p'){list.push(...pawn(a,c.walls,from,side));continue}
  for(const to of reach(bd,c.walls,from,type))if(!(bd[to]&&kin(bd[to][0],side))&&!(bd[to]&&c.walls.duds.has(from)))list.push({from,to})
  if(type==='k'&&a.home?.includes(from)&&!attacked(bd,c.walls,from,c.foes))for(const [dx,dy] of straight){
   let t=from,n=0;while((t=step(t,dx,dy))&&!bd[t]&&!c.walls.has(t))n++
   const mid=step(from,dx,dy)
   if(t&&n>1&&bd[t]===side+'r'&&a.home.includes(t)&&!attacked(bd,c.walls,mid,c.foes))list.push({from,to:step(mid,dx,dy),rook:{from:t,to:mid},castle:true})
  }
 }
 return list
}
const kingly=(a,m)=>a.board[m.to]?.[1]==='k'&&!m.swap
// Nobody eats a golden king, and a second move in a row never eats one.
const barred=(a,m)=>kingly(a,m)&&(a.bonus||(a.shield||[]).includes(a.board[m.to][0]))
function safe(a,side,m,c){const after=resolve(a.board,m),k=kingOf(after,side);return !k||!attacked(after,c.walls,k,c.foes)}
function finish(a,side,list,c){
 const bd=a.board,twin=new Map(c.gates.flatMap(([x,y])=>[[x,y],[y,x]]))
 const through=m=>{
  const out=twin.get(m.to)
  if(!out||out===m.from||m.swap||m.bounce||kingly(a,m)||c.walls.has(out)||m.castle)return [m]
  const there=bd[out],trip={...m,exit:out},finished=t=>bd[m.from][1]==='p'&&!m.promotion&&made(side,t.exit)?crowned(t,side,t.exit):[t]
  if(there&&(kin(there[0],side)||there[1]==='k'||c.armored.has(out)))trip.push=true
  return there?finished(trip):beyond(m,out).flatMap(exit=>finished({...trip,exit,...(exit!==out?{gate:out}:{})}))
 }
 // The way goes on behind the portal in the same direction. Whoever slides picks how far, everybody else takes one more step.
 const beyond=(m,out)=>{
  const [ax,ay]=xy(m.from),[bx,by]=xy(m.to),dx=bx-ax+seam3(bd,c.walls,m)*wide(),dy=by-ay,w=Math.abs(dx),h=Math.abs(dy),line=!w||!h||w===h,x=line||w>h?Math.sign(dx):0,y=line||h>w?Math.sign(dy):0,type=bd[m.from][1]
  const slides=line&&!m.yeet&&!m.friendly&&'brq'.includes(m.mask||type),far=[];let s=out
  while(s=hop(s,x,y)){
   if(c.walls.has(s)||twin.has(s)||far.includes(s))break
   if(s===m.from){if(slides)continue;break}
   const p=bd[s]
   if(p){if(!kin(p[0],side)&&p[1]!=='k'&&!c.armored.has(s)&&!(type==='p'&&!m.mask&&!(x&&y))&&!c.walls.duds.has(m.from))far.push(s);break}
   far.push(s);if(!slides)break
  }
  return slides||!far.length?[out,...far]:far
 }
 return list.flatMap(through).filter(m=>!eaten(bd,m).some(s=>c.armored.has(s))&&![c.ice,c.dead].some(l=>l.has(m.from)||l.has(m.rook?.from)||m.swap&&l.has(m.to)))
}
// What a player promised. When his promises leave him nothing at all, they give way.
function obey(a,side,list,cards,hungry=true){
 const rule=a.rule?.[side];if(!rule)return list
 const has=id=>under(rule,id),bd=a.board,ban=has(BAN)?.piece,calm=has(PACIFIST),still=has(TIRED)?.square,picks=has(WHEEL)?.picks,same=has(COPY)&&echo(a,side),foes=foesOf(a,side),walls=table(a,side).walls
 const fine=m=>{
  if(ban&&(bd[m.from][1]===ban||m.swap&&bd[m.to][1]===ban||m.rook&&ban==='r')||m.from===still||picks&&!picks.includes(m.from))return false
  if(calm&&eaten(bd,m).some(s=>!kin(bd[s][0],side)&&s!==calm.avenge))return false
  if(has(PEACE)){const after=resolve(bd,m);if(foes.some(f=>{const k=kingOf(after,f);return k&&attacked(after,walls,k,[side])}))return false}
  if(m.swap||m.bounce)return true
  const [x,y]=xy(m.from),[u,w]=xy(m.to)
  return !(has(ONWARD)&&depth(side,m.to)<depth(side,m.from))&&!(has(TINY)&&Math.max(joined?Math.min(Math.abs(u-x),wide()-Math.abs(u-x)):Math.abs(u-x),Math.abs(w-y))>2)
 }
 const bites=m=>eaten(bd,m).some(s=>!kin(bd[s][0],side))
 let kept=list.filter(fine)
 if(hungry&&has(HUNGRY)&&(cards?plain({...a,rule:undefined},side):kept).some(bites))kept=kept.filter(bites)
 const alike=m=>bd[m.from][1]===same
 if(same&&(cards?plain({...a,rule:undefined},side):kept).some(alike))kept=kept.filter(alike)
 return !cards&&!kept.length?list:kept
}
// What a turn costs: a king in the wrong company, and men past the middle.
export function dues(a,side){
 const rule=a.rule?.[side],k=kingOf(a.board,side),near=k&&around.some(([x,y])=>a.board[step(k,x,y)]?.[0]===side)
 return (under(rule,near?SOLO:GUARDS)?FEE:0)+(under(rule,RENT)?RATE*Object.keys(a.board).filter(s=>a.board[s][0]===side&&depth(side,s)>6).length:0)
}
// One square off, onto anything but a king. Never into check.
export function stumble(a,side,m){
 const c=table(a,side),bd=a.board
 if(m.swap||m.bounce||m.yeet||m.rook||m.exit||m.promotion||m.friendly||m.victim)return null
 const list=around.map(([x,y])=>step(m.to,x,y)).filter(s=>s&&s!==m.from&&bd[s]?.[1]!=='k'&&!c.walls.has(s)&&!c.armored.has(s)&&!(a.portals||[]).some(p=>p.squares.includes(s))&&(bd[m.from][1]!=='p'||depth(side,s)>1&&!made(side,s))).map(to=>({from:m.from,to,mask:m.mask,drunk:m.to})).filter(n=>safe(a,side,n,c))
 return list[Math.floor(Math.random()*list.length)]||null
}
// The plain moves. Nobody leaves his own king in check, and nobody ever takes one.
export function plain(a,side,c=table(a,side)){
 if(a.encore)return throws(a,side,c).filter(m=>safe(a,side,m,c))
 const list=finish(a,side,wild(a,side,c),c).filter(m=>!barred(a,m)&&!kingly(a,m))
 if(c.free)return obey(a,side,list)
 return obey(a,side,list.filter(m=>safe(a,side,m,c)))
}
export const trapped=(a,side)=>{const c=table(a,side);return !c.free&&!a.encore&&inCheck(a,side)&&!finish(a,side,wild(a,side,c),c).some(m=>!barred(a,m)&&safe(a,side,m,c))}
function throws(a,side,c){
 const seen=new Set()
 return finish(a,side,wild(a,side,c).filter(m=>eaten(a.board,m).length&&!kingly(a,m)&&!seen.has(m.from+m.to)&&seen.add(m.from+m.to)).map(m=>({from:m.from,to:m.to,victim:m.victim,bounce:true})),c)
}
const lends=id=>!!deck[id][2]&&id!==DOUBLE
function borrowed(a,side,c,rest,bounce){
 const bd=a.board,type=deck[rest[0]][1],mask=deck[rest.at(-1)][2],list=[]
 if(type===mask)return list
 for(const from in bd)if(bd[from]===side+type)for(const to of reach(bd,c.walls,from,mask)){
  const p=bd[to];if(p&&(kin(p[0],side)||p[1]==='k')||bounce&&!p)continue
  list.push({from,to,mask,...(bounce?{bounce:true}:{})})
 }
 return list
}
function cards(a,side,ids,c){
 const bd=a.board,list=[],id=ids[0],mine=Object.keys(bd).filter(s=>bd[s][0]===side)
 const pair=ids.length===2&&MOVES.find(d=>isDuo(ids,...d))?.[0]
 if(pair===PRESIDENT){const k=mine.find(s=>bd[s][1]==='k');return inCheck(a,side)?(a.decoys||[]).filter(d=>(d.side??side)===side).map(d=>({from:k,to:d.square,swap:true})):[]}
 // He takes his own man, and the man stands up again where the taker came from.
 if(pair===FRIENDLY){const seen=new Set();return cards(a,side,[FRIENDLY],c).filter(m=>!m.promotion&&!seen.has(m.from+m.to)&&seen.add(m.from+m.to)&&!(bd[m.to][1]==='p'&&(depth(side,m.from)<2||made(side,m.from)))).map(m=>({from:m.from,to:m.to,swap:true,friendly:true}))}
 if(pair===YEET||id===YEET&&ids.length===1){
  for(const from of mine)if(bd[from][1]!=='k'&&!(pair&&c.walls.duds.has(from)))for(const [dx,dy] of around)for(const n of pair?[1,2,3]:[2,3]){
   const to=step(from,dx*n,dy*n),p=to&&bd[to];if(!to||c.walls.has(to))continue
   if(pair?p&&!kin(p[0],side)&&p[1]!=='k':!p&&(bd[from][1]!=='p'||depth(side,to)>1&&!made(side,to)))list.push(pair?{from,to,bounce:true,yeet:true}:{from,to,yeet:true})
  }
  return list
 }
 if(id===SNIPER)return ids.length>1?[]:throws(a,side,c).filter(m=>bd[m.from][1]==='b').map(m=>({...m,snipe:true}))
 if(ids.length>1&&(id===BOOMERANG||ids.at(-1)===BOOMERANG)){
  if(volley(ids))return throws(a,side,c)
  const rest=id===BOOMERANG?ids.slice(1):ids.slice(0,-1)
  return rest.every((v,i)=>lends(v)&&(!i||deck[rest[i-1]][2]===deck[v][1]))?borrowed(a,side,c,rest,true):[]
 }
 if(ids.some((v,i)=>!deck[v]||i&&deck[ids[i-1]][2]!==deck[v][1])||isSpell(id))return []
 if(deck[id][1]==='&'&&ids.length>1)return []
 if(id===BOOMERANG)return throws(a,side,c)
 if(ids.includes(DOUBLE)){
  if(ids.some(v=>v!==DOUBLE))return []
  const [fx,fy]=FWD[side]
  for(const from of mine)if(bd[from][1]==='p'){
   let to=from
   for(let i=0,n=ids.length===1&&depth(side,from)===2?3:ids.length*2;i<n&&to;i++){to=made(side,to)?null:step(to,fx,fy);if(to&&(bd[to]||c.walls.has(to)))to=null}
   if(to)list.push(...crowned({from,to},side))
  }
  return list
 }
 if(id===1){
  const [fx,fy]=FWD[side]
  for(const from of mine)if(bd[from][1]==='p')for(const k of [1,-1]){
   const victim=step(from,fy*k,fx*k),to=victim&&step(victim,fx,fy)
   if(to&&bd[victim]?.[1]==='p'&&!kin(bd[victim][0],side)&&!bd[to]&&!c.walls.has(to))list.push(...crowned({from,to,victim},side))
  }
  return list
 }
 const king=mine.find(s=>bd[s][1]==='k')
 if(id===PASS){for(const [dx,dy] of around){let to=step(king,dx,dy),over=0;while(to&&bd[to]){over++;to=step(to,dx,dy)}if(to&&over&&!c.walls.has(to))list.push({from:king,to})}return list}
 if(id===CASTLE){for(const [dx,dy] of straight){let t=step(king,dx,dy),gap=0;while(t&&!bd[t]&&!c.walls.has(t)){gap++;t=step(t,dx,dy)}if(gap&&t&&bd[t]===side+'r'&&step(step(king,dx,dy),dx,dy))list.push({from:king,to:step(step(king,dx,dy),dx,dy),rook:{from:t,to:step(king,dx,dy)},castle:true})}return list}
 const stands=(p,s)=>p[1]!=='p'||depth(side,s)>1&&!made(side,s)
 if(id===SWAP){for(const x of mine)for(const y of mine)if(bd[x][1]!==bd[y][1]&&stands(bd[x],y)&&stands(bd[y],x))list.push({from:x,to:y,swap:true});return list}
 if(id===PRESIDENT){if(inCheck(a,side))for(const [dx,dy] of around){const to=step(king,dx,dy);if(bd[to]?.[0]===side&&stands(bd[to],king))list.push({from:king,to,swap:true})}return list}
 if(id===FRIENDLY){
  for(const from of mine){
   const type=bd[from][1],hit=type==='p'?[1,-1].map(k=>beside(from,side,k)).filter(s=>s&&!c.walls.has(s)):reach(bd,c.walls,from,type)
   for(const to of hit)if(bd[to]?.[0]===side&&bd[to][1]!=='k')list.push(...(type==='p'?crowned({from,to,friendly:true},side):[{from,to,friendly:true}]))
  }
  return list
 }
 if(id===COPYCAT){
  const mask=echo(a,side);if(!mask)return list
  for(const from of mine){
   const type=bd[from][1];if(type===mask)continue
   const to=mask==='p'?pawn(a,c.walls,from,side).filter(m=>!m.victim).map(m=>m.to):reach(bd,c.walls,from,mask)
   for(const t of new Set(to))if(!bd[t]||!kin(bd[t][0],side)&&bd[t][1]!=='k')if(type!=='p'||depth(side,t)>1)list.push(...(type==='p'?crowned({from,to:t,mask},side):[{from,to:t,mask}]))
  }
  return list
 }
 return borrowed(a,side,c,ids)
}
// Every move for the raised cards, or without any.
export function moves(a,side,ids){
 const c=table(a,side)
 if(!ids?.length)return plain(a,side,c)
 if(a.encore)return []
 return obey(a,side,finish(a,side,cards(a,side,ids,c),c).filter(m=>!kingly(a,m)&&safe(a,side,m,c)),true)
}
// The straight way between two squares, or null when there is none.
export function between(x,y){
 const [ax,ay]=xy(x),[bx,by]=xy(y),dx=bx-ax,dy=by-ay,n=Math.max(Math.abs(dx),Math.abs(dy))
 if(!n||dx&&dy&&Math.abs(dx)!==Math.abs(dy))return null
 const way=Array.from({length:n-1},(_,i)=>sq(ax+dx/n*(i+1),ay+dy/n*(i+1)))
 return way.includes(null)?null:way
}
export function rebirth(bd,s,side){return {...bd,[s]:side+'p'}}
// Where help may arrive: the squares his officers started on, or where the pawns did once those are gone.
const starts=t=>Object.entries(setup()).filter(([,p])=>p===t).map(([s])=>s)
const rows=(a,side)=>{const c=table(a,side),at=Object.entries(setup());return [at.filter(([,p])=>p[0]===side&&p[1]!=='p'),at.filter(([,p])=>p===side+'p')].map(l=>l.map(([s])=>s).filter(s=>!c.walls.has(s))).find(l=>l.length)||[]}
const empty=(a,s)=>!a.board[s]&&!table(a,'r').walls.has(s)&&!(a.portals||[]).some(p=>p.squares.includes(s))
// Whether whoever plays next could take a king because of somebody new on the board.
const opens=(a,s,p,next)=>{const bd={...a.board,[s]:p};return a.alive.some(f=>{const k=!kin(f,next)&&kingOf(bd,f);return k&&attacked(bd,table(a,next).walls,k,[next])})}
const span=(x,y)=>{const [a,b]=xy(x),[c,d]=xy(y);return Math.max(Math.abs(a-c),Math.abs(b-d))}
export const homeOf=(a,p,near,next)=>{const at=starts(p),l=(p[1]==='p'?at:rows(a,p[0])).filter(s=>empty(a,s)&&!opens(a,s,p,next)),far=s=>p[1]==='p'?span(s,near):Math.min(...at.map(q=>span(q,s)))*20+span(s,near);return l.sort((x,y)=>far(x)-far(y))[0]}
export const berth=(a,p,near,next)=>rows(a,p[0]).filter(s=>empty(a,s)&&!opens(a,s,p,next)).sort((x,y)=>span(x,near)-span(y,near))[0]
export const missing=(a,side)=>[['q',1],['r',2],['b',2],['n',2],['p',8]].map(([t,n])=>t.repeat(Math.max(0,n-Object.entries(a.board).filter(([s,p])=>p===side+t&&!(a.decoys||[]).some(d=>d.square===s)&&!hollow(a).includes(s)).length))).join('')
const feints=(a,side)=>{const c=table(a,side),busy=[...(a.armor||[]),...(a.ice||[]),...(a.zombies||[]),...(a.bombs||[]).filter(b=>!b.ground)].map(v=>v.square);return plain(a,side).filter(m=>{const p=a.board[m.from];return p[1]!=='k'&&!a.board[m.to]&&!m.victim&&!m.castle&&!m.rook&&!m.swap&&!m.exit&&!m.push&&!m.promotion&&!busy.includes(m.from)&&!c.walls.duds?.has(m.from)&&!c.foes.some(f=>{const bd=resolve(a.board,m),k=kingOf(bd,f);return k&&attacked(bd,c.walls,k,[side])})})}
const reinforce=(a,side,type)=>{
 const bd=a.board,c=table(a,side)
 return rows(a,side).filter(s=>!bd[s]&&!(a.portals||[]).some(p=>p.squares.includes(s))&&!c.foes.some(f=>{const k=kingOf(bd,f);return k&&attacked({...bd,[s]:side+type},c.walls,k,[side])}))
}
export function aims(a,side,id,from){
 const bd=a.board,c=table(a,side)
 if(id===REINFORCE)return reinforce(a,side,'p')
 if(id===FEINT){const l=feints(a,side);return [...new Set(l.filter(m=>!from||m.from===from).map(m=>from?m.to:m.from))]}
 if(id===MEDIC)return missing(a,side)?rows(a,side).filter(s=>empty(a,s)&&!(a.medics||[]).some(m=>m.square===s)):[]
 if(id===INSURE)return Object.keys(bd).filter(s=>bd[s][0]===side&&bd[s][1]!=='k'&&!c.walls.duds.has(s))
 if(id===HOLE)return ALL.filter(s=>!bd[s]&&!c.walls.has(s)&&!(a.portals||[]).some(p=>p.squares.includes(s)))
 if(id===WALL){const free=aims(a,side,HOLE),next=s=>straight.map(([x,y])=>step(s,x,y)).filter(q=>free.includes(q));return from?next(from):free.filter(s=>next(s).length)}
 // It flies away from his own side and stops at the first enemy it meets, so whoever stands behind is safe.
 const front=()=>{const men=Object.keys(bd).filter(s=>!kin(bd[s][0],side)),lane=s=>xy(s)[FWD[side][0]?1:0];return men.filter(s=>!men.some(q=>lane(q)===lane(s)&&depth(side,q)<depth(side,s)))}
 if(id===LIGHTNING)return front().filter(s=>!'kq'.includes(bd[s][1])&&!c.armored.has(s))
 if(id===ZOMBIE)return Object.keys(bd).filter(s=>bd[s][0]===side&&bd[s][1]!=='k'&&!c.walls.duds.has(s)&&!c.dead.has(s)&&!(a.ghosts||[]).some(g=>g.square===s))
 if(id===PORTAL){const open=aims(a,side,HOLE),joins=(x,y)=>between(x,y)?.every(s=>!bd[s]);return open.filter(s=>from?joins(from,s):open.some(o=>joins(s,o)))}
 if(id===REBORN){
  const s=a.fallen?.[side],p=s&&bd[s]
  if(!s||made(side,s)||c.walls.has(s)||p&&(kin(p[0],side)||p[1]==='k'||c.armored.has(s)))return []
  const after=rebirth(bd,s,side)
  return c.foes.some(f=>[1,-1].some(k=>after[beside(s,side,k)]===f+'k'))?[]:[s]
 }
 if(id===ARMOR)return Object.keys(bd).filter(s=>bd[s][0]===side&&bd[s][1]!=='k'&&!(a.armor||[]).some(v=>v.square===s))
 if(id===GHOST)return Object.keys(bd).filter(s=>bd[s][0]===side&&bd[s][1]!=='k'&&!c.walls.duds.has(s)&&!c.dead.has(s))
 if(id===SHRINK)return front().filter(s=>!'kp'.includes(bd[s][1])&&(bd[s][1]!=='n'||c.walls.duds.has(s)||depth(bd[s][0],s)>1&&!made(bd[s][0],s)))
 if(id===BOMB)return Object.keys(bd).filter(s=>!kin(bd[s][0],side)&&bd[s][1]==='p'&&!(a.bombs||[]).some(b=>b.square===s&&!b.potato&&!b.hidden))
 if(id===DECOY)return mineFakes(a,side).length?[]:ALL.filter(s=>depth(side,s)<5&&!bd[s]&&!c.walls.has(s)&&!(a.portals||[]).some(p=>p.squares.includes(s)))
 return Object.keys(bd).filter(s=>!kin(bd[s][0],side)&&bd[s][1]!=='k'&&!(a.ice||[]).some(v=>v.square===s))
}
const mineFakes=(a,side)=>(a.decoys||[]).filter(d=>(d.side??side)===side)
export const queenOf=(a,side)=>Object.keys(a.board).find(s=>a.board[s]===side+'q'&&!hollow(a).includes(s))
export const quad=s=>[s,step(s,1,0),step(s,0,1),step(s,1,1)]
// Everything an explosion takes. Kings and armor hold, and bombs set each other off.
export function blast(a,squares){
 const board={...a.board},seen=new Set(),queue=[...squares],gone=[],hard=new Set((a.armor||[]).map(v=>v.square))
 while(queue.length){
  const q=queue.pop();if(seen.has(q))continue;seen.add(q)
  for(const s of [q,...around.map(([x,y])=>step(q,x,y))]){
   if(!s)continue
   if((a.bombs||[]).some(b=>b.square===s))queue.push(s)
   if(!board[s]||board[s][1]==='k'||hard.has(s))continue
   gone.push({square:s,piece:board[s]});delete board[s]
  }
 }
 return {board,gone,burst:[...seen]}
}
// Squares for two spells cast as one.
export function targets(a,side,ids,from){
 if(ids.length<2)return aims(a,side,ids[0],from)
 const bd=a.board,c=table(a,side),is=(x,y)=>isDuo(ids,x,y)
 if(is(MEDIC,REINFORCE)){const l=[...new Set(missing(a,side))];return l.length?l.map(t=>reinforce(a,side,t)).reduce((x,y)=>x.filter(s=>y.includes(s))):[]}
 if(ids.includes(REINFORCE))return reinforce(a,side,recruit(ids))
 if(is(HOLE,HOLE)){const free=aims(a,side,HOLE);return free.filter(s=>quad(s).every(q=>free.includes(q)))}
 if(is(REBORN,DOUBLE)){const s=a.fallen?.[side],p=s&&bd[s];return !s||c.walls.has(s)||p&&(kin(p[0],side)||p[1]==='k'||c.armored.has(s))||c.foes.some(f=>{const k=kingOf(bd,f);return k&&attacked({...bd,[s]:side+'r'},c.walls,k,[side])})?[]:[s]}
 if(is(REBORN,PORTAL))return a.fallen?.[side]?ALL.filter(s=>depth(side,s)>1&&depth(side,s)<6&&!bd[s]&&!c.walls.has(s)&&!(a.portals||[]).some(p=>p.squares.includes(s))&&!c.foes.some(f=>[1,-1].some(k=>bd[beside(s,side,k)]===f+'k'))):[]
 if(ids.includes(DECOY)){
  if(mineFakes(a,side).length)return []
  const queen=queenOf(a,side)
  if(is(DECOY,GHOST))return queen&&!(a.ghosts||[]).some(g=>g.side===side)?around.map(([x,y])=>step(queen,x,y)).filter(s=>s&&!bd[s]&&!c.walls.has(s)):[]
  if(is(DECOY,SWAP))return queen?aims(a,side,DECOY).filter(s=>{const next={...bd,[s]:side+'q'};delete next[queen];return !c.foes.some(f=>{const k=kingOf(next,f);return k&&attacked(next,c.walls,k,[side])})}):[]
  return aims(a,side,DECOY)
 }
 if(is(BOMB,YEET)){
  const mine=Object.keys(bd).filter(s=>bd[s][0]===side).map(xy)
  return ALL.filter(s=>{const [x,y]=xy(s);if(c.walls.has(s)||!mine.some(([u,v])=>Math.max(Math.abs(u-x),Math.abs(v-y))<4))return false
   const r=blast(a,[s]);return r.gone.some(g=>!kin(g.piece[0],side))&&!c.foes.some(f=>{const k=kingOf(r.board,f);return k&&attacked(r.board,c.walls,k,[side])})})
 }
 return aims(a,side,ids[0]===BOMB?ids[1]:ids[0],from)
}
function usablePair(a,side,ids){
 const [id]=duo(ids),foes=foesOf(a,side),own=list=>(list||[]).some(v=>v.side===side)
 if(id===COIN)return !a.extra&&!a.bonus&&!inCheck(a,side)
 if(id===FAKE)return foes.some(f=>count(a,f)>1)
 if(id===FEIGN)return !a.spare?.[side]
 if(id===INSURE&&own(a.policies))return false
 if(id===YOINK)return foes.some(f=>count(a,f)>0)
 if(id===HOLE&&own((a.holes||[]).filter(h=>!h.wall))||id===PORTAL&&own(a.portals)||id===GHOST&&own(a.ghosts))return false
 return targets(a,side,ids).length>0
}
export function usable(a,side,id){
 const mineIn=list=>(list||[]).some(v=>v.side===side),foes=foesOf(a,side)
 if(id===NOPE)return !!(a.undo?.color?!kin(a.undo.color,side):a.nope)
 if(id===MIRROR)return mirrored(a,side)!=null
 if(id===FEIGN)return !a.spare?.[side]
 if(id===FEINT&&(a.extra||a.bonus||mineIn(a.ghosts)||mineFakes(a,side).length||inCheck(a,side))||id===MEDIC&&mineIn(a.medics)||id===INSURE&&mineIn(a.policies))return false
 if([FAKE,YOINK,SABOTAGE,PEEK].includes(id))return foes.some(f=>count(a,f)>0)
 if(id===REDO)return a.past?.[side]?.alive===a.alive.length
 if(id===TIMER)return !!a.timed&&!a.veil
 if(id===COIN)return !a.extra&&!a.bonus&&!inCheck(a,side)
 if(id===FROZEN&&(a.ice||[]).some(v=>v.by===side))return false
 if(id===GOLDEN)return inCheck(a,side)&&!(a.shield||[]).includes(side)
 if(id===WALL&&mineIn((a.holes||[]).filter(h=>h.wall))||id===ZOMBIE&&mineIn(a.zombies))return false
 if(id===HOLE&&mineIn((a.holes||[]).filter(h=>!h.wall))||id===PORTAL&&mineIn(a.portals)||id===ARMOR&&mineIn(a.armor)||id===GHOST&&mineIn(a.ghosts))return false
 return aims(a,side,id).length>0
}
// Which enemies may be chosen, and whether a particular card of theirs must be.
export const chooses=id=>grabs(id)||id===PEEK||id===FAKE
// Whether exactly these raised spells can be cast now, without adding another card.
export const castable=(a,side,ids)=>!a.encore&&(loaded(ids)?usablePair(a,side,ids):ids.length===1&&isSpell(ids[0])&&usable(a,side,ids[0]))
export function canPlay(a,side,hand,slots){
 if(a.encore)return false
 const ids=slots.map(i=>hand[i])
 if(loaded(ids)&&usablePair(a,side,ids)||ids.length===1&&isSpell(ids[0])&&usable(a,side,ids[0]))return true
 if(ids.length&&!(ids.length===1&&isSpell(ids[0]))&&moves(a,side,ids).length)return true
 return extensions(hand,slots).some(i=>canPlay(a,side,hand,[...slots,i]))
}
// Where a zombie could go next. It eats whatever stands in its way, but never a king.
export function prowl(a,from){
 const bd=a.board,c=table(a,bd[from][0]),side=bd[from][0],type=bd[from][1],hard=new Set((a.armor||[]).map(v=>v.square)),shut=s=>c.walls.has(s)||hard.has(s)||(a.portals||[]).some(p=>p.squares.includes(s))||bd[s]?.[1]==='k'
 const to=type==='p'?(()=>{const [fx,fy]=FWD[side],one=step(from,fx,fy),l=[1,-1].map(k=>beside(from,side,k)).filter(s=>s&&bd[s]);if(one&&!bd[one])l.push(one);return l})():reach(bd,c.walls,from,type)
 return to.filter(s=>!shut(s))
}
export {look,FISH}
