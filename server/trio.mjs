import {SIDES,FULL,HOME,LAST,setup,moves,plain,resolve,eaten,usable,aims,between,rebirth,chooses,mirrored,inCheck,depth,look} from '../src/trio.mjs'
import {deck,volley,isSpell,isFake,disguise,secret,aimed,REDO,TIMER,FISH,GOLDEN,COIN,YOINK,SABOTAGE,DOUBLE,MIRROR,FROZEN,FAKE,GHOST,NOPE,PRESIDENT,PORTAL,HOLE,ARMOR,PEEK,REBORN} from '../src/cards.mjs'
const any=l=>l[Math.floor(Math.random()*l.length)]
const pool=(a,hand)=>[...deck.keys()].flatMap(id=>id===FISH||id===TIMER&&!a.timed||hand.some(v=>look(v)===id)&&id!==DOUBLE?[]:id<7||id===DOUBLE?[id,id]:[id])
const draw=(a,side)=>{const h=a.hands[side];if(h.length<FULL)h.push(any(pool(a,h)))}
export function initial(timed){
 const a={board:setup(),home:[...HOME],turn:'r',alive:[...SIDES],hands:{r:[],b:[],g:[]},ply:0,n:0,still:0,timed:!!timed,out:[]}
 for(const c of SIDES)for(let i=c==='r'?0:1;i<3;i++)draw(a,c)
 return a
}
const event=(a,id,color,more)=>{a.cast={n:++a.n,id,color,...more}}
const keep=a=>{const {undo,...rest}=a;return structuredClone(rest)}
const drop=(list,s)=>list?.filter(v=>v.square!==s)
function forget(a,s){for(const k of ['ice','armor','ghosts'])if(a[k])a[k]=drop(a[k],s)}
// Armor, ice and ghosts belong to the piece, so they travel along.
function follow(a,m,lost){
 if(m.bounce){lost.forEach(s=>forget(a,s));return}
 lost.forEach(s=>forget(a,s))
 const land=m.exit||m.to
 for(const k of ['ice','armor','ghosts'])for(const v of a[k]||[])v.square=m.swap?v.square===m.from?m.to:v.square===m.to?m.from:v.square:v.square===m.from?land:m.push&&v.square===m.exit?m.to:v.square
}
export function eliminate(a,side,why){
 if(!a.alive.includes(side))return
 for(const s in a.board)if(a.board[s][0]===side)delete a.board[s]
 a.alive=a.alive.filter(c=>c!==side);a.hands[side]=[];a.out=[...a.out,{side,why,n:++a.n}]
 for(const k of ['holes','portals','armor','ghosts','ice'])if(a[k])a[k]=a[k].filter(v=>v.side!==side)
 a.shield=(a.shield||[]).filter(c=>c!==side)
 if(a.veil?.side===side)delete a.veil
 delete a.undo
 if(a.alive.length===1){a.end={winner:a.alive[0]};return}
 if(a.turn===side)pass(a,side)
}
// The turn goes round to the next player who is still in.
function pass(a,side){
 delete a.extra;delete a.bonus;delete a.encore;delete a.run;delete a.full
 a.ice=(a.ice||[]).filter(v=>v.side!==side||v.hold&&v.hold--)
 if(a.still>=200||a.alive.every(c=>Object.values(a.board).filter(p=>p[0]===c).length===1)){a.end={draw:true};return}
 for(let i=0,at=SIDES.indexOf(side);i<3;i++){
  at=(at+1)%3;const c=SIDES[at];if(!a.alive.includes(c))continue
  a.turn=c;a.ply++
  a.shield=(a.shield||[]).filter(v=>v!==c)
  a.armor=(a.armor||[]).filter(v=>v.side!==c||v.hold&&v.hold--)
  for(const k of ['holes','portals','ghosts'])a[k]=(a[k]||[]).filter(v=>v.side!==c||--v.left>0)
  if(a.veil?.side===c&&--a.veil.left<=0)delete a.veil
  if(a.ep)delete a.ep[c]
  if(a.hands[c].length>=FULL)a.full=true;else draw(a,c)
  // Somebody who cannot move at all is passed over.
  if(plain(a,c).length)return
  a.ice=(a.ice||[]).filter(v=>v.side!==c)
  if(plain(a,c).length)return
  delete a.full
 }
 a.end={draw:true}
}
function nope(a,side){
 const {color,slots,was}=a.undo,mine=a.hands[side].findIndex(v=>look(v)===NOPE),now={n:a.n,ply:a.ply}
 const before=keep(a),hand=was.hands[color].filter((_,i)=>!slots.includes(i))
 for(const k of Object.keys(a))delete a[k]
 Object.assign(a,structuredClone(was),{n:now.n,ply:now.ply+1})
 a.hands[color]=hand
 const i=a.hands[side].findIndex(v=>look(v)===NOPE);if(i>=0)a.hands[side].splice(i,1)
 event(a,NOPE,side,{victim:color})
 a.undo={color:side,slots:[mine],was:before}
}
const spooked=(a,g)=>{a.ghosts=a.ghosts.filter(v=>v!==g);event(a,GHOST,g.side,{bump:g.square})}
// What a player sees: no hidden pawns of the others.
const glimpse=(a,side)=>{const hidden=(a.ghosts||[]).filter(g=>g.side!==side);if(!hidden.length)return a;const board={...a.board};hidden.forEach(g=>delete board[g.square]);return {...a,board}}
export function play(a,side,body){
 if(a.end)return 'Game finished'
 if(!a.alive.includes(side))return 'You are out'
 const held=a.hands[side],hand=held.map(look)
 if(body.use!=null&&hand[body.use]===NOPE){
  if(isFake(held[body.use]))return fizz(a,side,[body.use])
  if(!usable(a,side,NOPE))return 'Nothing to cancel'
  nope(a,side);return
 }
 if(a.turn!==side)return 'Wait for your turn'
 if(body.discard!=null){
  if(!a.full||!Number.isInteger(body.discard)||hand[body.discard]===undefined)return 'Invalid card'
  held.splice(body.discard,1);draw(a,side);delete a.full;event(a,-1,side,{slot:body.discard});return
 }
 const acted=()=>{delete a.full;if(a.undo&&a.undo.color!==side)delete a.undo}
 if(body.use!=null)return cast(a,side,body,held,hand,acted)
 const slots=body.slots??[],{move}=body
 if(!Array.isArray(slots)||slots.length>hand.length||new Set(slots).size!==slots.length||slots.some(i=>!Number.isInteger(i)||hand[i]===undefined))return 'Invalid cards'
 if(slots.some(i=>isFake(held[i])))return fizz(a,side,slots.filter(i=>isFake(held[i])).slice(0,1))
 const ids=slots.map(i=>hand[i]),same=x=>x.from===move?.from&&x.to===move?.to&&x.promotion===move?.promotion
 const m=moves(a,side,ids).find(same)
 if(!m){
  // It looked fine to him, but somebody he cannot see is in the way.
  const seen=glimpse(a,side)
  if(seen!==a&&moves(seen,side,ids).some(same)){spooked(a,a.ghosts.find(g=>g.side!==side));return}
  return 'Invalid move'
 }
 acted()
 if(ids.length){a.undo={color:side,slots,was:keep(a)};a.played={...a.played,[side]:{id:ids.at(-1),n:++a.n}}}
 if(!a.bonus)a.past={...a.past,[side]:{board:a.board,home:a.home,alive:a.alive.length}}
 const bd=a.board,p=bd[m.from],lost=eaten(bd,m),prey=lost.map(s=>bd[s]),land=m.exit||m.to
 for(const s of lost)a.fallen={...a.fallen,[bd[s][0]]:s}
 a.last={n:++a.n,from:m.from,to:m.to,exit:m.exit,push:m.push,victim:m.victim,back:m.bounce,swap:m.swap,rook:m.rook,mask:m.mask,promotion:m.promotion,defender:prey[0],second:prey[1],piece:p,color:side,ids}
 a.board=resolve(bd,m);a.home=a.home.filter(s=>s!==m.from&&s!==m.to&&s!==m.rook?.from||m.bounce&&s===m.from)
 follow(a,m,lost)
 if(m.rush)a.ep={...a.ep,[side]:{at:m.rush,pawn:m.to}}
 a.still=lost.length||p[1]==='p'?0:a.still+1
 a.trace={...a.trace,[side]:{t:p[1],n:a.n}}
 a.hands[side]=held.filter((_,i)=>!slots.includes(i))
 // A ghost may walk unseen. Anything louder gives it away.
 const ghost=(a.ghosts||[]).find(g=>g.side===side&&(g.square===land||m.swap&&g.square===m.from))
 if(ghost){if(m.swap||m.bounce||lost.length||m.promotion)a.ghosts=a.ghosts.filter(g=>g!==ghost);else if(ghost.square===land)a.last.veiled=true}
 if(m.friendly){draw(a,side);draw(a,side)}
 if(m.swap&&ids[0]===PRESIDENT&&a.run?.includes(GOLDEN))a.armor=[...(a.armor||[]),{square:m.from,side}]
 const fallen=prey.find(v=>v[1]==='k')
 if(fallen){const undo=a.undo;eliminate(a,fallen[0],'king');if(a.end)return;if(undo)a.undo=undo}
 const again=a.encore;delete a.encore
 if(volley(ids)){a.encore=a.bonus=true;if(plain(a,side).length){a.ply++;return}delete a.encore;delete a.bonus}
 if(a.extra){delete a.extra;a.bonus=true;if(plain(a,side).length){a.ply++;return}}
 pass(a,side)
}
function fizz(a,side,slots){const id=look(a.hands[side][slots[0]]);a.hands[side]=a.hands[side].filter((_,i)=>!slots.includes(i));event(a,FAKE,side,{fizz:true,card:id})}
function cast(a,side,body,held,hand,acted){
 const i=body.use,id=hand[i],{boost,square,squares}=body
 if(!Number.isInteger(i)||id===undefined||!isSpell(id)||a.encore)return 'Invalid card'
 if(isFake(held[i]))return fizz(a,side,[i])
 if(!usable(a,side,id))return 'Invalid card'
 if(boost!=null&&(id!==COIN||boost===i||hand[boost]!==DOUBLE))return 'Invalid cards'
 if(boost!=null&&isFake(held[boost]))return fizz(a,side,[boost])
 if(aimed(id)){
  const want=id===PORTAL?squares:[square],spots=aims(a,side,id===PORTAL?HOLE:id)
  if(!Array.isArray(want)||want.length!==(id===PORTAL?2:1)||want[0]===want[1])return 'Choose a square'
  const ghost=(a.ghosts||[]).find(g=>g.side!==side&&(want.includes(g.square)||id===PORTAL&&between(...want)?.includes(g.square)))
  if(ghost&&(id===PORTAL||id===HOLE)){spooked(a,ghost);return}
  if(want.some(q=>!spots.includes(q)))return 'Choose a square'
  if(id===PORTAL&&!between(...want)?.every(q=>!a.board[q]))return 'Choose a square in line'
 }
 const pick=body.pick,foe=pick?.side
 if(chooses(id)&&(!a.alive.includes(foe)||foe===side||!Number.isInteger(pick.slot)||a.hands[foe][pick.slot]===undefined))return 'Choose a card'
 acted()
 a.undo={color:side,slots:boost!=null?[i,boost]:[i],was:keep(a)}
 const copy=mirrored(a,side)
 a.hands[side]=held.filter((_,k)=>k!==i&&k!==boost)
 event(a,id,side)
 if(!secret(id)&&id!==MIRROR)a.played={...a.played,[side]:{id,n:a.n}}
 const theirs=foe&&a.hands[foe],put=(k,v)=>{a[k]=[...(a[k]||[]),v]}
 if(id===MIRROR){a.cast.card=copy;a.hands[side].push(copy)}
 if(id===FAKE){a.cast.foe=foe;const real=theirs.flatMap((v,k)=>isFake(v)?[]:[k]),k=real.includes(pick.slot)?pick.slot:any(real);if(k!=null)theirs[k]+=100}
 if(id===FROZEN){put('ice',{square,side:a.board[square][0]});a.cast.square=square}
 if(id===GHOST){put('ghosts',{square,side,left:3});a.cast.square=square}
 if(id===ARMOR){put('armor',{square,side});a.cast.square=square}
 if(id===HOLE){put('holes',{square,side,left:3});a.cast.square=square}
 if(id===PORTAL){put('portals',{squares:[...squares],side,left:3});a.cast.squares=[...squares];a.cast.square=squares[0]}
 if(id===REBORN){
  const p=a.board[square];a.cast.square=square;a.cast.felled=p
  forget(a,square);if(p)a.fallen={...a.fallen,[p[0]]:square}
  a.board=rebirth(a.board,square,side);delete a.fallen[side]
 }
 if(id===YOINK||id===SABOTAGE){const [card]=theirs.splice(pick.slot,1);if(id===YOINK)a.hands[side].push(card);Object.assign(a.cast,{foe,slot:pick.slot,card:look(card)})}
 if(id===PEEK){Object.assign(a.cast,{foe,slot:pick.slot});a.peek={n:a.n,side,foe,slot:pick.slot,card:look(theirs[pick.slot])}}
 if(id===TIMER)a.veil={side,left:5}
 if(id===GOLDEN)a.shield=[...(a.shield||[]),side]
 if(id===REDO){
  const {board,home}=a.past[side];a.board=board;a.home=home;a.last=null
  for(const k of ['extra','ice','ghosts','holes','portals','armor','ep','fallen','bonus'])delete a[k]
  a.shield=[];delete a.past[side]
 }
 a.run=[...(a.run||[]),id]
 const both=(x,y)=>[x,y].includes(id)&&a.run.includes(x)&&a.run.includes(y),own=k=>(a[k]||[]).filter(v=>v.side===side)
 if(both(PORTAL,HOLE))own('portals').forEach(v=>v.own=true)
 if(both(FROZEN,ARMOR)){(a.ice||[]).forEach(v=>v.hold=1);own('armor').forEach(v=>v.hold=1)}
 if(id===COIN){
  a.cast.coin=boost!=null||Math.random()<.5?'heads':'tails'
  if(a.cast.coin==='heads')a.extra=true;else{a.last=null;pass(a,side)}
 }
}
export function view(a,side){
 const {hands,undo,past,ghosts,peek,cast,...rest}=a,seen=glimpse(a,side),mine=a.last?.veiled&&a.last.color!==side
 const hush=cast&&cast.color!==side&&secret(cast.id)&&!cast.fizz&&!cast.bump
 return {...rest,board:seen.board,you:side,hand:hands[side].map(look),hands:Object.fromEntries(SIDES.map(c=>[c,hands[c].length])),last:mine?null:a.last,unseen:!!mine,
  cast:cast&&(hush?{n:cast.n,color:cast.color,id:-1}:{...cast,card:cast.id!==YOINK||[cast.color,cast.foe].includes(side)?cast.card:undefined}),
  ghosts:(ghosts||[]).filter(g=>g.side===side),peek:peek&&{...peek,card:peek.side===side?peek.card:undefined},nope:!!undo&&undo.color!==side,past:past?.[side]?{[side]:{alive:past[side].alive}}:undefined,check:a.alive.filter(c=>inCheck(seen,c))}
}
