import {Chess} from '../chess.js'
import {balance,judge,TOP} from '../src/plan.mjs'
import {accuracy,book,cardWorth,deals,mark} from '../src/cardsman.mjs'
import {ROT} from '../src/cards.mjs'
import {rounds as snake,lay as spread,take as draftCard,hurry} from '../src/draft.mjs'
import {FEINT,FEIGN,MEDIC,INSURE,cover,homeOf,berth,REINFORCE,recruit,dealt,has,held,goal,sinks,cracks,rim,volley,draw,resolve,options,canPlay,situation,load,isSpell,passed,REDO,TIMER,GOLDEN,COIN,YOINK,SABOTAGE,extensions,grabs,reaches,PEEK,look,isFake,disguise,secret,aimed,spans,aims,between,MIRROR,FROZEN,FAKE,GHOST,NOPE,BOOMERANG,SWAP,BAN,MUDDLE,CHESS,MELT,PAY,GIFT,SPAN,CASH,PACIFIST,ONWARD,OPENED,TINY,HUNGRY,TIRED,DRUNK,POTATO,BLIND,PEACE,SOLO,GUARDS,BUTTER,REBORN,rebirth,SHRINK,DECOY,BOMB,YEET,COPY,WHEEL,duo,castable,targets,edit,blast,quad,queenOf,dues,parts,under,payOf,giftOf,eats,stumble,rollPrice,BULLET,HURRY,TOSS,PORTAL,HOLE,ARMOR,DOUBLE,PRESIDENT,FRIENDLY,askPrice,VISIT,HAGGLE,GAVEL,RAISE,LIGHTNING,WALL,ZOMBIE,agenda,MODS,CHECKS,MONEY,INFINITE,SPINNING,tie,seam,BOUNTY,allowed,prowl,ARRIVE,RUN,STAKES,betGoal,betPays} from '../src/cards.mjs'

// White starts with three random cards. Black starts with two and draws his third on his first turn.
// With preget every card is drawn at the end of one's own turn instead, in the open, so both start with three.
export function initial(timed=false,open=false,preget=false,mods){
 tie()
 const deal=n=>{let hand=[];while(hand.length<n)hand=draw(hand,undefined,timed,open||preget);return hand}
 const start={fen:new Chess().fen(),hands:{w:[],b:[]}}
 return {mods:allowed(mods),bets:{w:{choices:promises(start,'w')},b:{choices:promises(start,'b')}},open:open||preget,...(preget?{preget}:{}),fen:new Chess().fen(),hands:{w:deal(3),b:deal(preget?3:2)},discard:false,timed,history:[]}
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
const foeOf=side=>side==='w'?'b':'w',turnOf=a=>a.fen.split(' ')[1]
// Whoever is being waited for: usually the side to move, but with preget a full hand is settled right after the move.
export const actor=a=>a.burner||turnOf(a)
// Preget moves rerolling to the enemy's turn, before he answers.
// With hidden cards a player may reroll at any moment, even while the enemy thinks.
export const mayRoll=(a,side)=>!a.open||(a.preget?a.burner?side===a.burner:side!==turnOf(a)&&!!a.moved?.[side]:side===turnOf(a))
// The board as it stands, holes included.
const at=(a,fen=a.fen,decoys=a.decoys)=>load(fen,Object.assign((a.holes||[]).map(h=>h.square),{duds:(decoys||[]).map(d=>d.square)}))
// What the rules he agreed to forbid right now.
function law(a,side){
 const rule=a.rule?.[side],has=id=>under(rule,id),calm=has(PACIFIST)
 return [PEACE,PACIFIST,ONWARD,TINY,HUNGRY,TIRED,COPY,WHEEL].some(has)?{same:has(COPY)?a.trace?.[foeOf(side)]:undefined,picks:has(WHEEL)?.picks,peace:!!has(PEACE),pacifist:!!calm,avenge:calm?.avenge,onward:!!has(ONWARD),tiny:!!has(TINY),hungry:!!has(HUNGRY),tired:has(TIRED)?.square}:undefined
}
// Lets go of one of his rules. The other half of a double stays.
function drop(a,side,id){
 const {also,...first}=a.rule[side]
 if(first.id!==id)a.rule[side]=first
 else if(also)a.rule[side]={...also,left:first.left,seed:first.seed}
 else delete a.rule[side]
}
// The rules follow the pieces they are about.
function follow(a,side,m,land,lost,next){
 const all=['w','b'].flatMap(c=>parts(a.rule?.[c]).map(r=>({r,c}))),end=m.bounce?m.from:land
 if(m.push)for(const {r} of all)for(const k of ['square','avenge'])if(r[k]===m.exit)r[k]=m.to
 const castle=m.rook||next.get(m.to)?.type==='k'&&!m.bold&&Math.abs(m.from.charCodeAt(0)-m.to.charCodeAt(0))===2&&{from:(m.to[0]==='g'?'h':'a')+m.from[1],to:(m.to[0]==='g'?'f':'d')+m.from[1]}
 for(const {r,c} of all){
  if(r.id===PACIFIST){
   if(c===side)delete r.avenge
   else if(lost.includes(c))r.avenge=end
   else if(r.avenge===m.from)r.avenge=end
  }
  if(r.id===TIRED&&c===side)r.square=end
  if(r.id===POTATO&&c===side){
   const to=r.square===m.from?end:m.swap&&r.square===m.to?m.from:castle&&castle.from===r.square?castle.to:null
   if(to){r.square=to;r.moved=true}
   else if(r.square===m.to&&!m.push)r.gone=true
  }
  if(r.id===POTATO&&(r.gone||next.get(r.square)?.color!==c))drop(a,c,POTATO)
 }
}
// Somebody was captured. His insurance pays, and whoever only pretends to be dead gets up later.
function bury(a,square,{type,color}){
 const p=a.policies?.find(v=>v.square===square&&v.side===color)
 if(p){const coins=cover(type,p.age,p.times);a.policies=a.policies.filter(v=>v!==p);earn(a,color,coins);a.boon={n:(a.boon?.n||0)+1,side:color,coins}}
 if(a.spare?.[color]&&type!=='k')a.dead=[...(a.dead||[]),{square,type,color}]
}
const enter=(a,square,piece,why)=>{a.fen=edit(at(a),b=>b.put(piece,square)).fen();a.comeback={n:(a.comeback?.n||0)+1,square,piece,why}}
const gates=a=>({gates:a.portals?.length?a.portals:undefined})
// The dead who were not dead get up, and a copy fades once the real one is seen again.
function rise(a){
 let changed=false
 for(const d of a.dead||[])if(a.spare?.[d.color]>0){const s=homeOf(at(a),d.type,d.color,d.square,gates(a));if(s){a.spare[d.color]--;enter(a,s,{type:d.type,color:d.color},'death');changed=true}}
 delete a.dead
 const gone=(a.decoys||[]).find(d=>d.feint&&a.ghost?.side!==d.side)
 if(gone){const next=edit(at(a),b=>b.remove(gone.square)),turn=next.turn(),king=next.board().flat().find(p=>p?.type==='k'&&p.color!==turn);if(!king||!next.isAttacked(king.square,turn)){a.fen=next.fen();a.decoys=a.decoys.filter(d=>d!==gone);changed=true}}
 return changed
}
// After three of his own moves the medic is there.
function heal(a,side){
 for(const m of (a.medics||[]).filter(m=>m.side===side)){
  if(--m.left>0)continue
  const s=berth(at(a),m.type,side,m.square,gates(a));if(!s)continue
  enter(a,s,{type:m.type,color:side},'medic');a.medics=a.medics.filter(v=>v!==m)
 }
}
// Things that ride on a piece go where it goes, and are lost with it. What is left are those that were taken.
function haul(list,m,land,prey){
 const taken=[],left=(list||[]).filter(v=>{
  if(v.ground)return true
  if(m.swap){v.square=v.square===m.from?m.to:v.square===m.to?m.from:v.square;return true}
  if(!m.bounce&&v.square===m.from){v.square=land;return true}
  if(m.push&&v.square===m.exit){v.square=m.to;return true}
  if(prey.includes(v.square)){taken.push(v);return false}
  return true
 })
 return [left,taken]
}
// An explosion, and everything it takes with it. Not while it would leave a king to be taken out of turn.
function explode(a,squares){
 const board=at(a),r=blast(board,squares,{shell:a.armor?.square,shell2:a.armor?.twin,fuses:[...(a.bombs||[]).map(b=>b.square),...['w','b'].flatMap(c=>under(a.rule?.[c],POTATO)?.square||[])]}),turn=r.board.turn(),king=r.board.board().flat().find(p=>p?.type==='k'&&p.color!==turn)
 if(king&&r.board.isAttacked(king.square,turn))return false
 a.fen=r.board.fen()
 const [first,...more]=[...r.gone].sort((x,y)=>squares.includes(y.square)-squares.includes(x.square)),hit=s=>r.gone.some(g=>g.square===s)
 a.boom={n:(a.boom?.n||0)+1,square:squares[0],piece:first?.square===squares[0]?first.piece:undefined,more:first?.square===squares[0]?more:r.gone}
 for(const g of r.gone)if(!a.decoys?.some(d=>d.square===g.square))bury(a,g.square,g.piece)
 a.bombs=(a.bombs||[]).filter(b=>!r.burst.includes(b.square)&&!hit(b.square));a.decoys=(a.decoys||[]).filter(d=>!hit(d.square))
 swept(a,r.gone,r.burst)
 return true
}
// What the pieces that are gone had with them.
function swept(a,gone,burst=[]){
 const hit=s=>gone.some(g=>g.square===s)
 for(const k of ['armor','ghost','ice'])if(hit(a[k]?.square))delete a[k]
 if(a.zombies)a.zombies=a.zombies.filter(z=>!hit(z.square))
 for(const c of ['w','b']){
  const own=gone.filter(g=>g.piece.color===c);if(under(a.rule?.[c],POTATO)&&(hit(under(a.rule[c],POTATO).square)||burst.includes(under(a.rule[c],POTATO).square)))drop(a,c,POTATO)
  if(!own.length)continue
  a.fallen={...a.fallen,[c]:own[0].square};deed(a,c,'safe')
  if(a.bets?.[c]?.active?.kind==='clean')settle(a,c,false)
 }
}
const RIM=[1,2].map(k=>Array.from({length:64},(_,i)=>'abcdefgh'[i%8]+((i>>3)+1)).filter(s=>rim(s,k)))
const reap=(a,side,type)=>{earn(a,side,BOUNTY[type]);a.boon={n:(a.boon?.n||0)+1,side,coins:BOUNTY[type]}}
// Tells the rules whether the sides of the board are joined right now.
const joinSides=a=>tie(a.mod,a.holes?.some(h=>h.edge)?a.edge:0)
// Joined sides may never hand a king to whoever moves next.
const bare=a=>{const b=at(a),t=b.turn(),k=b.board().flat().find(p=>p?.type==='k'&&p.color!==t);return !!k&&b.isAttacked(k.square,t)}
function settleSides(a){joinSides(a)}
// The wheel: something new for the whole table. If Infinite would hand over a king, it turns again a move later.
function wheel(a){
 const n=Math.min(a.moved.w,a.moved.b),was=a.mod,from=(a.mods||[]).filter(id=>!has(was,id)).sort(()=>Math.random()-.5);if(a.bare||!from.length||a.spun===n||!a.owed&&agenda(n)!=='mod')return
 a.spun=n;a.wheels??=was?.n||0
 for(const id of from){a.mod={n:a.wheels+1,id,all:[...held(was),id]};joinSides(a);if(id!==INFINITE||!bare(a)){a.wheels++;delete a.owed;if(a.due)a.due+=SPINNING;return}}
 a.mod=was;a.owed=true;joinSides(a)
}
// The dead walk after their master's move. What they eat of the enemy gets up as his.
function shamble(a,side){
 for(const z of [...(a.zombies||[])].filter(z=>z.side===side)){
  const board=at(a),foe=foeOf(side),p=board.get(z.square);if(p?.color!==side)continue
  // Three moves long he holds together. Only in front of his own king, where he covers a check, he has to stay a little longer.
  z.left??=ROT
  if(z.left<1){
   const b=edit(board,b=>b.remove(z.square)),k=b.board().flat().find(q=>q?.type==='k'&&q.color===side)?.square
   if(k&&!b.isAttacked(k,foe)){const piece={type:p.type,color:side};a.fen=b.fen();a.bombs=(a.bombs||[]).filter(v=>v.ground||v.square!==z.square);swept(a,[{square:z.square,piece}]);a.dust={n:(a.dust?.n||0)+1,square:z.square,piece};continue}
  }else z.left--
  if(a.ice?.square===z.square)continue
  const from=z.square,shut=[...(a.portals||[]).flatMap(q=>q.squares),...[a.armor?.square,a.armor?.twin].filter(Boolean)],king=b=>b.board().flat().find(q=>q?.type==='k'&&q.color===side)?.square
  const after=o=>edit(board,b=>{
   const last=goal(side),fake=a.decoys?.some(d=>d.square===o.to);b.remove(from);b.remove(o.to);b.put({type:p.type==='p'&&o.to[1]===last?'q':p.type,color:side},o.to)
   if(o.prey&&o.prey.color!==side&&!fake){
    let type=o.prey.type,at=from;if(type==='p'&&from[1]===last)type='q';else if(type==='p'&&from[1]===goal(foe)){at=from[0]+(side==='w'?Number(goal(foe))+1:goal(foe)-1);if(b.get(at)||a.holes?.some(h=>h.square===at))at=null}
    if(at){b.put({type,color:side},at);o.rise={square:at,type}}
   }
  })
  const list=prowl(board,from,shut).map(o=>({...o,board:null})).filter(o=>{o.board=after(o);const k=king(o.board);return k&&!o.board.isAttacked(k,foe)});if(!list.length)continue
  const food=list.filter(o=>o.prey).flatMap(o=>o.prey.color===side?[o]:[o,o,o]),pool=food.length&&Math.random()<.7?food:list,o=pool[Math.floor(Math.random()*pool.length)]
  const duds=(a.decoys||[]).filter(d=>d.square===o.to);a.decoys=(a.decoys||[]).filter(d=>d.square!==o.to).map(d=>d.square===from?{...d,square:o.to}:d)
  if(o.prey&&!duds.length)swept(a,[{square:o.to,piece:{type:o.prey.type,color:o.prey.color}}])
  a.fen=o.board.fen();z.square=o.to;a.bombs=(a.bombs||[]).filter(b=>b.ground||b.square!==o.to)
  for(const v of [a.armor,a.ghost,a.ice,...a.bombs.filter(b=>!b.ground),under(a.rule?.[side],POTATO)])if(v?.square===from)v.square=o.to
  if(a.armor?.twin===from)a.armor.twin=o.to
  for(const d of duds)if(d.trap)a.bombs.push({square:o.to,fuse:0,by:d.side,ground:true})
  if(o.prey&&!duds.length&&o.prey.color!==side&&has(a.mod,MONEY))reap(a,side,o.prey.type)
  a.lurch={n:(a.lurch?.n||0)+1,from,to:o.to,type:p.type,color:side,prey:o.prey&&{type:o.prey.type,color:o.prey.color},rise:o.rise}
 }
}
// The edge of the board falls into nothing. A king who stood there jumps inwards, everything else is lost.
// It waits a turn if it would leave a king to be taken out of turn.
function crumble(a){
 if(a.bare)return
 const k=Math.max(a.edge||0,sinks(Math.min(a.moved?.w||0,a.moved?.b||0)));if(!k)return
 tie(a.mod,k)
 const ring=RIM[k-1];if(ring.every(s=>a.holes?.some(h=>h.square===s&&h.edge))&&!load(a.fen).board().flat().some(p=>p&&ring.includes(p.square)))return
 const duds=(a.decoys||[]).map(d=>d.square).filter(s=>!ring.includes(s)),walls=Object.assign([...new Set([...(a.holes||[]).map(h=>h.square),...ring])],{duds}),old=load(a.fen),turn=old.turn(),men=old.board().flat().filter(Boolean),gone=[],kings=[]
 let b=load(a.fen,walls);for(const p of men)if(p.type!=='k'&&ring.includes(p.square)){b.remove(p.square);gone.push({square:p.square,piece:{type:p.type,color:p.color}})}
 // The one who is waiting first: he has to be safe where he lands.
 for(const c of [turn==='w'?'b':'w',turn]){
  const king=men.find(p=>p.type==='k'&&p.color===c),foe=c==='w'?'b':'w';if(!king||!ring.includes(king.square))continue
  const far=s=>Math.max(Math.abs(s.charCodeAt(0)-king.square.charCodeAt(0)),Math.abs(s[1]-king.square[1])),free=Array.from({length:64},(_,i)=>'abcdefgh'[i%8]+((i>>3)+1)).filter(s=>!walls.includes(s)&&b.get(s)?.type!=='k'&&(!b.get(s)||b.get(s).color===c)).sort((x,y)=>!!b.get(x)-!!b.get(y)||far(x)-far(y))
  const fits=s=>{const t=load(b.fen(),walls);t.remove(king.square);t.remove(s);t.put({type:'k',color:c},s);const other=t.board().flat().find(p=>p?.type==='k'&&p.color===foe);return !t.isAttacked(s,foe)&&!(other&&Math.abs(other.square.charCodeAt(0)-s.charCodeAt(0))<2&&Math.abs(other.square[1]-s[1])<2)}
  const to=free.find(fits);if(!to)return
  const under=b.get(to);if(under){b.remove(to);gone.push({square:to,piece:{type:under.type,color:under.color}})}
  b.remove(king.square);b.put({type:'k',color:c},to);kings.push({from:king.square,to})
 }
 // Whoever already stands on what is now the last row has made it.
 for(const p of b.board().flat())if(p?.type==='p'&&p.square[1]===goal(p.color)){b.remove(p.square);b.put({type:'q',color:p.color},p.square)}
 const f=b.fen().split(' ');f[2]=f[3]='-';b=load(f.join(' '),walls)
 const waiting=b.board().flat().find(p=>p?.type==='k'&&p.color!==turn);if(waiting&&b.isAttacked(waiting.square,turn))return
 const hit=s=>gone.some(g=>g.square===s);a.fen=f.join(' ');a.edge=k;a.fall={n:(a.fall?.n||0)+1,gone,kings}
 a.decoys=(a.decoys||[]).filter(d=>!hit(d.square));a.bombs=(a.bombs||[]).filter(v=>!hit(v.square)&&!ring.includes(v.square));if(a.portals)a.portals=a.portals.filter(p=>!p.squares.some(s=>ring.includes(s)))
 swept(a,gone);a.holes=[...(a.holes||[]).filter(h=>!ring.includes(h.square)),...ring.map(square=>({square,side:'edge',edge:true,left:1}))]
}
// Three of his own pieces, drawn by lot. Only these may move.
function spin(a,side){
 const r=under(a.rule?.[side],WHEEL);if(!r)return
 delete r.picks;const board=at(a),movers=[...new Set(options(board,null,situation(board,[],context(a,side))).map(m=>m.from))]
 for(let i=movers.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[movers[i],movers[j]]=[movers[j],movers[i]]}
 r.picks=movers.slice(0,3)
}
// A bomb that was left alone goes off, unless that would leave a king to be taken out of turn. Then it waits.
function blow(a){
 const due=(a.bombs||[]).filter(b=>b.fuse<=0).map(b=>b.square);if(due.length)explode(a,due)
 for(const c of ['w','b']){
  const r=under(a.rule?.[c],POTATO)
  if(!r||r.fuse>0)continue
  explode(a,[r.square])
 }
}
// Whoever plays with an open card always has one on show.
function expose(a){
 for(const c of ['w','b']){const r=under(a.rule?.[c],OPENED),hand=a.hands[c];if(r&&!hand.includes(r.card))r.card=hand[Math.floor(Math.random()*hand.length)]}
}
// The table as one side may know it. A ghost pawn is simply missing from the enemy's board.
// Who agreed to be blind sees the table as it was before the enemy's last move, until he has made his own.
const dim=(a,side)=>!!under(a.rule?.[side],BLIND)&&!under(a.rule[side],BLIND).fresh&&turnOf(a)===side&&a.prior?.side===foeOf(side)&&!a.clear
export function glimpse(a,side){
 const dark=dim(a,side),fen=dark?passed(load(a.prior.fen)).fen():a.fen,ghost=dark?a.prior.ghost:a.ghost
 if(!ghost||ghost.side===side)return fen
 const board=load(fen);if(board.get(ghost.square)?.type!=='k')board.remove(ghost.square)
 const f=board.fen().split(' ');f[3]='-'
 return f.join(' ')
}
// Copies hide where the insured piece really is.
const shown=(a,v,side)=>a.ghost&&a.ghost.side!==side&&v.square===a.ghost.square?a.decoys?.find(d=>d.feint&&d.side===v.side)?.square:v.square
const aid=(a,side)=>{
 const place=bareFen(a),b=load(a.fen),short=lost(place)[side]
 const policies=(a.policies||[]).map(p=>({square:shown(a,p,side),side:p.side,worth:cover(b.get(p.square)?.type,p.age,p.times)})).filter(p=>p.square)
 return {missing:short,spared:!!a.spare?.[side],healing:!!a.medics?.some(m=>m.side===side),covered:!!a.policies?.some(p=>p.side===side),medics:a.medics?.length?a.medics:undefined,policies:policies.length?policies:undefined}
}
const bareFen=a=>{if(!a.decoys?.length)return a.fen.split(' ')[0];const b=load(a.fen);for(const d of a.decoys)b.remove(d.square);return b.fen().split(' ')[0]}
export const context=(a,side=a.fen.split(' ')[1])=>({rival:a.hands[foeOf(side)].length,open:!!a.open,shield:a.shield,past:rewind(a)?2:0,extra:Number(a.extra)||0,decoys:(a.decoys||[]).filter(d=>d.side===side).map(d=>d.square),lit:(a.bombs||[]).filter(b=>!b.hidden).map(b=>b.square),armor2:a.armor&&a.armor.side!==turnOf(a)?a.armor.twin:undefined,shell2:a.armor?.twin,bonus:!!a.bonus,encore:!!a.encore,timed:!!a.timed,veil:a.veil,
 portal:a.portals?.some(p=>!p.own||p.side===turnOf(a))?a.portals.filter(p=>!p.own||p.side===turnOf(a)).map(p=>p.squares):undefined,linked:!!a.portals?.some(p=>p.side===side),gates:a.portals?.length?a.portals:undefined,pits:a.holes?.length?a.holes.map(h=>h.square):undefined,grave:a.fallen?.[side],dug:!!a.holes?.some(h=>h.side===side&&!h.wall),walled:!!a.holes?.some(h=>h.side===side&&h.wall),bricks:a.holes?.some(h=>h.wall)?a.holes.filter(h=>h.wall).map(h=>h.square):undefined,undead:!!a.zombies?.some(z=>z.side===side),zombies:a.zombies?.some(z=>z.side===turnOf(a))?a.zombies.filter(z=>z.side===turnOf(a)).map(z=>z.square):undefined,armor:a.armor&&a.armor.side!==turnOf(a)?a.armor.square:undefined,shell:a.armor?.square,echo:a.trace?.[foeOf(side)],
 ice:a.ice?.side===a.fen.split(' ')[1]?a.ice.square:undefined,frost:a.ice?.square,chilled:!!a.ice,...aid(a,side),haunts:a.ghost?.side===side,ghost:a.ghost?.side===side?a.ghost:undefined,
 ban:turnOf(a)===side?under(a.rule?.[side],BAN)?.piece:undefined,law:turnOf(a)===side?law(a,side):undefined,bombs:['w','b'].flatMap(c=>{const r=(c===side||a.open)&&under(a.rule?.[c],POTATO);return r?[{square:r.square,fuse:r.fuse,side:c}]:[]}).concat((a.bombs||[]).filter(b=>!(b.hidden&&b.by!==side&&a.ghost?.square===b.square)).map(b=>({square:b.square,fuse:Math.max(0,b.fuse),side:b.by}))),nope:!!a.undo&&a.undo.color!==side,copy:a.played?.[foeOf(side)]})
// Games that were under way when players could not yet have a pair each.
const tidy=a=>{if(a.drawn?.side)a.drawn={[a.drawn.side]:a.drawn.id};if(a.market&&!a.market.ends)delete a.market;if(a.portal){a.portals=[a.portal];delete a.portal}if(a.portals?.some(p=>p.inf))a.portals=a.portals.filter(p=>!p.inf);joinSides(a)}
// What each side is short of, counted from the true board, so a hidden piece is not mistaken for a lost one.
const lost=place=>Object.fromEntries([['w',c=>c.toUpperCase()],['b',c=>c]].map(([side,cased])=>[side,[['q',1],['r',2],['b',2],['n',2],['p',8]].map(([t,n])=>t.repeat(Math.max(0,n-place.split(cased(t)).length+1))).join('')]))
export function publicArc(s,side){
 tidy(s.arc)
 if(s.end)delete s.arc.prior
 const a=s.arc,foe=a.hands[foeOf(side)],dark=dim(a,side),{last,discard}=a,cast=a.cast?.silent&&a.cast.color!==side?a.cast.before:a.cast,hidden=cast&&cast.color!==side&&(secret(cast.id)||cast.quiet)&&!cast.bump&&!cast.fizz
 // The enemy's cards leave the server only when the host chose open hands. Secrets never do.
 const mine=a.rule?.[side],his=a.rule?.[foeOf(side)],bare=under(mine,OPENED),open=a.open?null:under(his,OPENED),plain=r=>r&&{...r,card:undefined}
 return {...context(a,side),lost:lost(bareFen(a)),comeback:a.comeback,duds:((dark?a.prior.decoys:a.decoys)||[]).map(d=>d.square),rev:a.rev||0,marks:a.marks,bare:a.bare,bar:s.evaluation?a.bar?.[side]:undefined,acc:s.end?{w:accuracy(a.acc?.w),b:accuracy(a.acc?.b)}:undefined,mod:a.mod,mods:a.mods,lurch:a.lurch,dust:a.dust,boon:a.boon,rot:a.zombies?.map(z=>z.square).filter(s=>s!==(a.ghost?.side!==side?a.ghost?.square:null)),coins:a.coins?.[side]||0,foeCoins:a.open?a.coins?.[foeOf(side)]||0:undefined,rule:mine&&{...plain(mine),also:plain(mine.also)},bareSlot:bare?a.hands[side].indexOf(bare.card):undefined,leak:open&&foe.includes(open.card)?{slot:foe.indexOf(open.card),id:look(open.card)}:undefined,boom:a.boom,foeRule:a.open?his:undefined,offer:a.fen.split(' ')[1]===side?a.offer?.[side]:undefined,price:rollPrice(a.spins?.[side]),skipPrice:rollPrice(a.skips?.[side]),preget:a.preget,burner:a.burner,rolls:mayRoll(a,side),dueIn:a.due&&(actor(a)===side||a.open)?Math.max(0,a.due-Date.now()):undefined,fen:glimpse(a,side),dim:dark||undefined,clear:a.clear?.side===side?a.clear.n:undefined,slip:a.slip&&{...a.slip,card:a.open||a.slip.side===side?look(a.slip.card):undefined},toll:a.toll&&(a.open||a.toll.side===side)?a.toll:undefined,last:dark||last?.veiled&&a.ghost&&last.color!==side?null:last,open:!!a.open,seen:a.open?foe.map(look):undefined,hand:a.hands[side].map(look),
  sold:a.sold,stir:a.stir,market:a.market&&{...a.market,cards:a.market.cards.map(c=>c.mystery&&c.sold!==side?{...c,id:-1}:c),...(a.market.bids?{times:{w:0,b:0,...a.market.times}}:{}),ends:undefined,endsIn:Math.max(0,a.market.ends-Date.now())},peek:a.peek&&{...a.peek,card:a.peek.side===side?a.peek.card:undefined},bets:a.bets?.[side],foeBet:a.open?a.bets?.[foeOf(side)]?.active:undefined,news:a.news?.[side],drawn:a.market?undefined:a.drawn?.[side],
  round:Math.min(a.moved?.w||0,a.moved?.b||0),edge:a.holes?.some(h=>h.edge)?a.edge:0,fall:a.fall,crack:cracks(Math.min(a.moved?.w||0,a.moved?.b||0)),rival:foe.length,discard,cast:hidden?{n:cast.n,id:-1,color:cast.color,grade:cast.grade}:cast,ply:s.moves.length}
}
const full={w:'White',b:'Black'}
// Every spell and pair of spells somebody could cast now, at everything it could be aimed at.
export function casts(a,side,hand,board,now,skip=[]){
 const list=[]
 hand.forEach((id,i)=>{
  if(!isSpell(id)||skip.includes(id)||hand.indexOf(id)<i&&!hand.some((v,k)=>k!==i&&duo([id,v])))return
  if(id===NOPE){if(a.undo&&a.undo.color!==side)list.push({use:i});return}
  const doubles=hand.flatMap((v,k)=>v===DOUBLE?[k]:[]);for(const more of [[],...hand.map((_,k)=>[k]).filter(([k])=>k!==i),...(id===REINFORCE&&doubles.length>1?[doubles.slice(0,2)]:[])]){
   const ids=[id,...more.map(k=>hand[k])];if(more.length&&duo(ids)?.[0]!==id||!castable(board,ids,now))continue
   const base={use:i,...(more.length?{boost:more}:{})}
   if(id===FEINT){const x=aims(board,id,now),q=x[Math.floor(Math.random()*x.length)],y=aims(board,id,now,q);list.push({...base,squares:[q,y[Math.floor(Math.random()*y.length)]]})}
   else if(id===MEDIC)for(const square of targets(board,ids,now).slice(0,3))list.push({...base,square,piece:now.missing[0]})
   else if(spans(id))for(const x of aims(board,id,now))for(const y of aims(board,id,now,x))list.push({...base,squares:[x,y]})
   else if(aimed(id))for(const square of targets(board,ids,now))list.push({...base,square})
   else list.push(base)
  }
 })
 return list
}
// Does it on a copy of the table and shows what came of it, or nothing if it cannot be done.
export function trial(a,side,body,hand=a.hands[side].map(look)){
 const {undo,...rest}=a,t={probe:true,moves:[],arc:structuredClone(body.use!=null&&hand[body.use]===NOPE?a:rest)};t.arc.hands[side]=[...hand]
 if(under(t.arc.rule?.[side],BLIND))drop(t.arc,side,BLIND)
 return act(t,side,body)?null:t
}
// The first thing in his hand that gets a king out of check: cards for a move, a spell, or two spells in a row.
export function rescue(s,side,deep=2,until=Date.now()+400){
 const a=s.arc,hand=a.hands[side].map(look),board=at(a),now=situation(board,hand,context(a))
 const walk=slots=>{
  for(const i of extensions(hand,slots)){
   if(!slots.length&&isSpell(hand[i]))continue
   const next=[...slots,i],m=options(board,next.map(k=>hand[k]),now)[0],o=m?{slots:next,move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}}:walk(next);if(o)return o
  }
 }
 const moved=walk([]);if(moved)return moved
 const list=casts(a,side,hand,board,now,[COIN,FAKE,PEEK,TIMER,YOINK,SABOTAGE])
 // Each is tried on a copy of the table.
 const later=[]
 for(const body of list){
  if(Date.now()>until)return body
  const t=trial(a,side,body,hand);if(!t)continue
  const b=at(t.arc);if(b.turn()!==side){if(!b.isAttacked(b.board().flat().find(p=>p?.type==='k'&&p.color===side).square,foeOf(side)))return body;continue}
  if(options(b,null,situation(b,t.arc.hands[side],context(t.arc))).length)return body
  if(deep>1&&t.arc.hands[side].length)later.push([body,t])
 }
 for(const [body,t] of later)if(rescue(t,side,deep-1,until))return body
}
// When somebody has nothing but his king left, the cards, the money and the tricks are put away. From here on it is only moves.
const lonely=a=>{if(!house.strip)return false;const men=at(a).board().flat().filter(Boolean),duds=(a.decoys||[]).map(d=>d.square);return ['w','b'].some(c=>men.every(p=>p.color!==c||p.type==='k'||duds.includes(p.square)))}
function strip(s){
 const a=s.arc
 if((a.decoys||[]).length)a.fen=edit(at(a),b=>a.decoys.forEach(d=>b.remove(d.square))).fen()
 for(const k of ['mod','ice','armor','ghost','portals','shield','veil','rule','offer','market','drawn','undo','due','burner','extra','bonus','encore','gift','run','owed','shrunk','clear','prior','spare','medics','policies','dead'])delete a[k]
 a.holes=(a.holes||[]).filter(h=>h.edge);a.decoys=[];a.bombs=[];a.zombies=[];a.hands={w:[],b:[]};a.discard=false;a.bets={};a.bare=true;joinSides(a);finish(s,at(a))
}
function finish(s,board){
 if(s.probe)return
 if(rise(s.arc))board=at(s.arc)
 const side=board.turn(),hand=s.arc.hands[side].map(look)
 if(board.isInsufficientMaterial()||board.isDrawByFiftyMoves()){s.end='Draw';return}
 if(s.arc.discard&&!s.arc.burner)return
 const now=situation(board,hand,context(s.arc)),check=board.inCheck()
 // Blind, and what he remembers leaves him nothing to try: then he sees again.
 if(dim(s.arc,side)&&!s.arc.encore){const seen=at(s.arc,glimpse(s.arc,side));if(!options(seen,null,situation(seen,hand,context(s.arc))).length)s.arc.clear={side,n:(s.arc.stare=(s.arc.stare||0)+1)}}
 if(options(board,null,now).length||(check?rescue(s,side):canPlay(board,hand,[],now,true)))return
 // Ice alone may never end a game: it cracks when nothing else can move.
 for(const block of check?['ice']:['ice','armor','holes'])if(s.arc[block]&&(block!=='holes'||s.arc.holes.some(h=>!h.edge))){if(block==='holes')s.arc.holes=s.arc.holes.filter(h=>h.edge);else delete s.arc[block];return finish(s,at(s.arc))}
 // Nor may a promise not to use a piece. It is forgiven when nothing else can move.
 if(!check&&under(s.arc.rule?.[side],BAN)){drop(s.arc,side,BAN);return finish(s,board)}
 s.end=check?full[side==='w'?'b':'w']+' wins by checkmate':'Stalemate'
}
const value={p:1,n:3,b:3,r:5,q:9,k:0}
function gain(m){return (value[m.captured]||0)+(m.promotion?value[m.promotion]-1:0)}
const earn=(a,side,n)=>{a.coins={w:0,b:0,...a.coins};a.coins[side]+=n}
// A random promise for this player. Only a kind of piece he still owns can be banned, and a bomb must be able to walk.
// One time in five a second one hangs on it.
function propose(a,side){
 const board=load(a.fen,a.holes?.map(h=>h.square)),men=board.board().flat().filter(p=>p?.color===side&&p.type!=='k')
 const kinds=[...new Set(men.map(p=>p.type))],walkers=[...new Set(options(board,null,context(a,side)).map(m=>m.from))].filter(s=>men.some(p=>p.square===s))
 const pick=l=>l[Math.floor(Math.random()*l.length)]
 const make=first=>{
  const clash=id=>id===first?.id||id===BAN&&kinds.length<2||id===OPENED&&a.open||id===POTATO&&!walkers.some(s=>board.get(s).type!==first?.piece)
   ||[[PACIFIST,HUNGRY],[SOLO,GUARDS],[CHESS,OPENED]].some(p=>p.includes(id)&&p.includes(first?.id))
  const id=pick(PAY.map((_,i)=>i).filter(i=>!clash(i)))
  if(id===BAN)return {id,piece:pick(kinds.filter(k=>k!==(first?.id===POTATO&&first.piece)))}
  if(id===POTATO){const square=pick(walkers.filter(s=>board.get(s).type!==(first?.id===BAN&&first.piece)));return {id,square,piece:board.get(square).type}}
  return {id}
 }
 const deal=make()
 return Math.random()<house.trouble?{...deal,also:make(deal)}:deal
}
// Three different cards slide onto the table, each with its own price.
// How often the dealer holds an auction. The checks turn it off.
export const house={draft:true,strip:true,judge:true,shop:true,dark:true,lots:true,trouble:.2,drunk:.2}
export const drafted=a=>house.draft?spread(a,snake(['w','b'],a.preget),dealt(a.timed,a.open)):a
function visit(a){
 if(a.bare)return
 const rounds=Math.min(a.moved.w,a.moved.b)
 const kind=rounds?agenda(rounds,!!a.mods?.length):null
 if(kind!=='shop'&&kind!=='bid'||kind==='bid'&&!house.lots||!house.shop||a.marketed===rounds)return
 const ids=new Set()
 while(ids.size<3)ids.add(draw([],undefined,a.timed,a.open)[0])
 a.marketed=rounds
 // One of the three lies face down, at half its price.
 const dark=house.dark?Math.floor(Math.random()*3):-1
 // Now and then he brings a single card and takes bids for it.
 if(kind==='bid'){a.market={n:rounds,ends:Date.now()+HAGGLE+ARRIVE,out:{},cards:[],lot:[...ids][0],bids:{}};return}
 a.market={n:rounds,ends:Date.now()+HAGGLE+ARRIVE,out:{},cards:[...ids].map((id,i)=>i===dark?{id,price:Math.max(5,Math.round(askPrice(id)/10)*5),mystery:true}:{id,price:askPrice(id)})}
}
// Paid for and put aside: nobody else can have it while its owner makes room.
const aside=(m,side)=>m.cards.find(c=>c.held&&c.sold===side)
// He packs up once both are out, once everything is gone, or when his patience is.
function pack(s){
 const a=s.arc
 // What was paid for stays paid for, so the card played just before can no longer be cancelled.
 if(a.market.cards.some(c=>c.sold))delete a.undo
 for(const c of a.market.cards)if(c.held){if(a.drawn?.[c.sold]!=null)settleDrawn(a,c.sold,-1);a.drawn={...a.drawn,[c.sold]:c.id}}
 delete a.market
 wind(s)
}
// The higher bid pays and takes the card. If nobody bids, the dealer keeps it.
function hammer(s){
 const a=s.arc,{lot:id,n}=a.market,bids={w:a.market.bids.w||0,b:a.market.bids.b||0},winner=bids.w===bids.b?null:bids.w>bids.b?'w':'b'
 if(winner){
  earn(a,winner,-bids[winner]);delete a.undo
  if(a.hands[winner].length<5)a.hands[winner]=[...a.hands[winner],id]
  else{settleDrawn(a,winner,-1);a.drawn={...a.drawn,[winner]:id}}
 }
 a.sold={n:(a.sold?.n||0)+1,round:n,id,bids,winner}
 pack(s)
 if(a.due)a.due+=GAVEL
}
// Out loud: beat the bid on the table or drop out. Every bid buys two more seconds.
function offerBid(s,side,{bid:sum,out,market:n}){
 const a=s.arc,m=a.market,foe=foeOf(side),mine=m.bids[side]||0,top=m.bids[foe]||0
 if(!out&&!Number.isInteger(sum))return 'The dealer is here'
 if(m.n!==n||m.out[side])return 'You are out'
 if(mine>top)return 'Your bid is already the highest'
 if(out){m.out[side]=true;if(m.out[foe]||top)hammer(s);return}
 if(sum>(a.coins?.[side]||0))return 'Not enough bishoops'
 if(under(a.rule?.[side],CHESS))return 'No cards under this rule'
 // The other bid landed first: the table has moved on, so just show it.
 if(sum<=top)return
 m.bids={...m.bids,[side]:sum};m.times={...m.times,[side]:(m.times?.[side]||0)+1}
 const now=Date.now();m.ends=Math.min(Math.max(m.ends,now)+RAISE,now+HAGGLE)
 // Nobody left who could answer.
 if(m.out[foe]||(a.coins?.[foe]||0)<=sum||under(a.rule?.[foe],CHESS))hammer(s)
}
function haggle(s,side,body){
 if(s.arc.market.draft)return draftCard(s.arc,side,body.buy)
 if(s.arc.market.lot!=null)return offerBid(s,side,body)
 const {buy:i,burn,market:n,swap,out}=body,a=s.arc,m=a.market
 if(i==null&&burn==null&&!out&&swap==null)return 'The dealer is here'
 if(m.n!==n||m.out[side])return 'You are out'
 const mine=aside(m,side)
 if(out)m.out[side]=true
 else if(mine&&(i==null&&burn==null||burn!=null&&m.cards[burn]===mine)){
  // What goes for it: one of the five, or the new one after all.
  const hand=a.hands[side],k=burn!=null?hand.length:swap;if(!Number.isInteger(k)||k<0||k>hand.length)return 'Choose a card to swap'
  delete mine.held;earn(a,side,CASH);if(k===hand.length)mine.burned=true;else a.hands[side]=[...hand,mine.id].filter((_,j)=>j!==k)
 }
 else if(i==null&&burn==null)return 'The dealer is here'
 else if(burn!=null){
  // Bought only so that nobody has it.
  const card=m.cards[burn],k=card?.sold===side&&!card.burned?a.hands[side].lastIndexOf(card.id):-1
  if(k<0)return 'Nothing to burn'
  card.burned=true;a.hands[side]=a.hands[side].filter((_,j)=>j!==k);earn(a,side,CASH)
 }else{
  const card=m.cards[i],hand=a.hands[side]
  if(!card||card.sold)return 'Already sold'
  if(under(a.rule?.[side],CHESS))return 'No cards under this rule'
  if(mine||hand.length>=5&&swap!=null&&(!Number.isInteger(swap)||swap<0||swap>hand.length))return 'Choose a card to swap'
  if((a.coins?.[side]||0)<card.price)return 'Not enough bishoops'
  earn(a,side,-card.price);card.sold=side
  // A full hand gives up a card for it, or burns the new one on the spot. Either way the ashes pay.
  if(hand.length>=5&&swap==null)card.held=true
  else{
   if(hand.length>=5){earn(a,side,CASH);if(swap===hand.length)card.burned=true}
   a.hands[side]=[...hand,card.id].filter((_,k)=>hand.length<5||k!==swap)
  }
  if(m.cards.every(c=>c.sold))m.ends=Math.min(m.ends,Date.now()+5000)
 }
 if(m.out.w&&m.out.b||m.cards.every(c=>c.sold&&(c.burned||m.out[c.sold])))pack(s)
}
// Three promises, one of each kind: hard, very hard and crazy. Nothing the very next move could settle.
function promises(a,side){
 const board=at(a),foes=board.board().flat().filter(p=>p&&p.color!==side),has=t=>foes.some(p=>p.type===t)
 const near=board.turn()===side?board.moves({verbose:true}):[],soon=t=>near.some(m=>m.captured===t),checks=near.some(m=>/[+#]/.test(m.san))
 const pawns=board.board().flat().filter(p=>p?.color===side&&p.type==='p'&&(side==='w'?p.square[1]==='6':p.square[1]==='3')),prey=t=>has(t)&&!soon(t)
 const hard=[...['n','b'].filter(prey).map(arg=>({kind:'take',arg}))],tough=[{kind:'twice'}],mad=[{kind:'mate'}]
 if(!checks)hard.push({kind:'check'})
 if(a.hands[side].length>1)hard.push({kind:'cards'})
 if(foes.length>1)hard.push({kind:'clean'})
 if(!hard.length)hard.push({kind:'check'})
 if(foes.length>2)tough.push({kind:'two'},{kind:'snap'})
 if(prey('r'))tough.push({kind:'take',arg:'r'})
 if(pawns.length)tough.push({kind:'promo'})
 if(prey('q'))mad.push({kind:'take',arg:'q'})
 if(foes.length>3)mad.push({kind:'three'})
 return [[hard,2],[tough,3],[mad,5]].map(([pool,pays])=>({...pool[Math.floor(Math.random()*pool.length)],pays}))
}
function wager(a,side,i,stake){
 const mine=a.bets?.[side],pick=mine?.choices?.[i]
 if(!pick||mine.active)return 'No bet to place'
 if(!STAKES.includes(stake))return 'Choose a stake'
 if((a.coins?.[side]||0)<stake)return 'Not enough bishoops'
 earn(a,side,-stake)
 a.bets={...a.bets,[side]:{active:{...pick,stake,left:RUN,done:0}}}
}
function settle(a,side,won){
 const {active}=a.bets[side]
 if(won)earn(a,side,active.stake*betPays(active))
 a.news={...a.news,[side]:{n:(a.news?.[side]?.n||0)+1,won,...active}}
 a.bets={...a.bets,[side]:{}}
}
// Every deed brings the player's bet closer. Losing a piece ends the bet of whoever lost it.
function deed(a,side,kind,arg,by=1){
 const bet=a.bets?.[side]?.active
 if(!bet||bet.kind!==kind||bet.arg!==undefined&&bet.arg!==arg)return
 bet.done+=by
 if(kind!=='clean'&&bet.done>=betGoal(bet))settle(a,side,kind!=='safe')
}
// A bonus card, or its price when the hand has no room for it.
function bonus(a,side){
 const melts=under(a.rule?.[side],CHESS)
 if(melts||a.hands[side].length>=5)earn(a,side,melts?MELT:CASH)
 else a.hands[side]=draw(a.hands[side],undefined,a.timed,a.open)
}
function answer(s,side,yes){
 const a=s.arc,deal=a.offer?.[side]
 if(!deal)return 'No rule to answer'
 a.offer={...a.offer,[side]:undefined}
 if(!yes)return
 a.rule={...a.rule,[side]:{...deal,left:SPAN,seed:Math.floor(Math.random()*1e6)}}
 earn(a,side,payOf(deal,a.hands[side].length))
 if(under(deal,CHESS)){a.hands[side]=[];a.discard=false}
 const bomb=under(a.rule[side],POTATO);if(bomb)bomb.fuse=2
 // Nobody can stay in the dark for long.
 const dark=under(a.rule[side],BLIND);if(dark)Object.assign(dark,{turns:2,fresh:true})
 spin(a,side)
 for(let i=0;i<giftOf(deal);i++)bonus(a,side)
 if(!a.discard)finish(s,at(a))
}
function reroll(a,side,i){
 const hand=a.hands[side],price=rollPrice(a.spins?.[side])
 if(!Number.isInteger(i)||hand[i]===undefined)return 'Choose a card'
 if((a.coins?.[side]||0)<price)return 'Not enough bishoops'
 earn(a,side,-price);a.spins={...a.spins,[side]:(a.spins?.[side]||0)+1}
 let next=hand[i]
 while(next===hand[i])next=draw([],undefined,a.timed,a.open)[0]
 a.hands[side]=hand.map((v,k)=>k===i?next:v)
}
// A bought card is shown first. With room in the hand it joins, with a full one it replaces a card, or it burns for its ashes.
// The other player sees a card come off the deck, and later which of the cards it replaced. Never what they are.
const stir=(a,side,slot,kept)=>{a.stir={n:(a.stir?.n||0)+1,side,slot,kept}}
function lift(a,side){
 const hand=a.hands[side],price=rollPrice(a.spins?.[side])
 if(!hand.length)return 'Choose a card'
 if((a.coins?.[side]||0)<price)return 'Not enough bishoops'
 earn(a,side,-price);a.spins={...a.spins,[side]:(a.spins?.[side]||0)+1}
 let next;do next=draw([],undefined,a.timed,a.open)[0];while(hand.includes(next))
 a.drawn={...a.drawn,[side]:next}
 stir(a,side)
}
function settleDrawn(a,side,i){
 if(a.drawn?.[side]==null)return 'Nothing to place'
 const hand=a.hands[side],kept=i===a.hands[side].length||undefined
 if(i===-1)earn(a,side,CASH)
 else if(Number.isInteger(i)&&i>=0&&i<hand.length)a.hands[side]=hand.map((v,k)=>k===i?a.drawn[side]:v)
 else if(i===hand.length&&hand.length<5)a.hands[side]=[...hand,a.drawn[side]]
 else return 'Choose a card'
 a.drawn={...a.drawn,[side]:undefined}
 stir(a,side,i,kept)
}
// The next card, or the fake someone slipped into the deck.
function take(a,side,discard){
 const hand=a.hands[side]
 // Under the Chess rule a new card is money, not a card.
 if(under(a.rule?.[side],CHESS)){earn(a,side,MELT);return hand}
 if(a.plant?.[side]){
  const next=hand.filter((_,i)=>i!==discard)
  if(next.length>=5)return next
  a.plant={...a.plant,[side]:a.plant[side]-1}
  return [...next,disguise()]
 }
 return draw(hand,discard,a.timed,a.open)
}
const kept=['fen','hands','last','history','shield','ice','ghost','veil','extra','bonus','encore','played','plant','discard','coins','rule','offer','spins','moved','offered','holes','portals','armor','trace','skips','drawn','run','burner','bets','fallen','prior','clear','decoys','bombs','shrunk','gift','zombies','spare','medics','policies','dead']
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
 crumble(a);settleSides(a)
 const board=at(a)
 if((s.moves.length%2?'b':'w')!==board.turn())s.moves.push('--')
 finish(s,board)
}
// Ends a turn: protections run out and the enemy draws.
function handOver(s,side,next){
 const a=s.arc,opponent=side==='w'?'b':'w'
 a.fen=next.fen()
 const bomb=under(a.rule?.[side],POTATO)
 shamble(a,side)
 if(bomb){bomb.fuse=bomb.moved?2:bomb.fuse-1;delete bomb.moved}
 for(const b of a.bombs||[])if(b.by!==side)b.fuse--
 blow(a)
 delete a.run;delete a.shrunk
 if(a.drawn?.[side]!=null)settleDrawn(a,side,-1)
 delete a.extra;delete a.bonus;delete a.encore;delete a.clear
 const fee=Math.min(a.coins?.[side]||0,dues(at(a),side,a.rule?.[side]))
 if(fee){earn(a,side,-fee);a.toll={n:(a.toll?.n||0)+1,side,fee}}
 if(a.shield&&a.shield!==side)delete a.shield
 if(a.veil?.side===side&&--a.veil.left<=0)delete a.veil
 if(a.ice?.side===side&&!(a.ice.hold-->0))delete a.ice
 if(a.armor&&a.armor.side!==side&&!(a.armor.hold-->0))delete a.armor
 if(a.portals)a.portals=a.portals.filter(p=>p.side===side||--p.left>0)
 if(a.holes)a.holes=a.holes.filter(h=>h.edge||h.side===side||--h.left>0)
 // Bets: out of time is lost, unless the promise was to keep everything until now.
 const bet=a.bets?.[side]?.active,rest=a.bets?.[opponent]?.active
 if(bet&&--bet.left<=0&&bet.kind!=='safe'&&!(bet.kind==='clean'&&bet.done))settle(a,side,false)
 if((rest?.kind==='safe'||rest?.kind==='clean')&&rest.left<=0)settle(a,opponent,true)
 if(!a.bare&&!a.bets?.[opponent]?.active)a.bets={...a.bets,[opponent]:{choices:promises(a,opponent)}}
 // Turns are counted per player: promises run out, prices reset, and every fifth turn brings an offer.
 a.spins={...a.spins,[side]:0}
 a.moved={w:0,b:0,...a.moved};a.moved[side]++
 for(const p of a.policies||[])if(p.side===side)p.age++
 crumble(a);heal(a,side)
 settleSides(a);wheel(a)
 visit(a)
 a.offer={...a.offer,[side]:undefined}
 {const b=under(a.rule?.[side],BLIND);if(b?.fresh)delete b.fresh;else if(b&&--b.turns<=0)drop(a,side,BLIND)}
 if(a.rule?.[side]&&--a.rule[side].left<=0)delete a.rule[side]
 const turns=a.moved[opponent]
 if(!a.bare&&turns&&agenda(turns,!!a.mods?.length)==='rule'&&a.offered?.[opponent]!==turns){a.offered={...a.offered,[opponent]:turns};a.offer={...a.offer,[opponent]:propose(a,opponent)}}
 if(a.ghost&&a.ghost.side!==side&&--a.ghost.left<=0)delete a.ghost
 if(a.gift===opponent){delete a.gift;a.extra=1}
 spin(a,opponent)
 const drawer=a.preget?side:opponent
 a.discard=a.hands[drawer].length===5
 if(a.bare);else if(!a.discard)a.hands[drawer]=take(a,drawer)
 else if(a.preget)a.burner=side
 finish(s,at(a))
 if(s.end&&a.burner){delete a.burner;a.discard=false}
 if(s.end)delete a.market
}
const LOST='Something moved'
// Cardsman's opinion of what somebody is about to do: a move, the aim of a card, a deal with the shop, a card to throw away.
export function appraise(s,side,body,time){
 try{
  const a=s.arc,hand=a.hands[side].map(look)
  if(a.market?.draft)return null
  if(a.market){
   const list=deals(a,side),best=Math.max(0,...list.map(d=>d.gain));if(body.buy!=null)return {score:mark(best*2,(list[body.buy]?.gain||0)*2),weight:.5}
   return body.out&&a.market.lot==null&&best>12?{score:mark(best*2,0),weight:.5}:null
  }
  if(side!==actor(a))return null
  if(Number.isInteger(body.discard)&&a.discard&&hand[body.discard]!=null){const worth=hand.map(cardWorth);return {score:mark(worth[body.discard]*1.500,Math.min(...worth)*1.500),weight:.5}}
  const board=at(a),now=situation(board,hand,context(a))
  if(body.use!=null)return judge(a,side,body,s.players?.[side]?.elo,time)
  const {move}=body,slots=body.slots??(body.slot==null?[]:[body.slot]);if(!move||a.discard)return null
  const ids=slots.map(i=>hand[i]),m=options(board,ids.length?ids:null,now).find(x=>x.from===move.from&&x.to===move.to&&x.promotion===move.promotion&&(move.exit===undefined||x.exit===move.exit))
  return m?judge(a,side,{slots,move},s.players?.[side]?.elo,time):null
 }catch(e){console.error('Cardsman stumbled',e?.message);return null}
}
// A blind player's try that was fine as far as he could see, whatever else is going on at the table.
function looksRight(a,side,{slots,move}){
 if(slots?.length)return true
 const b=load(glimpse(a,side),Object.assign((a.holes||[]).map(h=>h.square),{duds:(a.prior?.decoys||[]).map(d=>d.square)}));return typeof move?.from==='string'&&b.get(move.from)?.color===side&&b._moves({legal:false,square:move.from}).some(m=>'abcdefgh'[m.to&15]+(8-(m.to>>4))===move.to)
}
// Whoever thinks beside the page brings the opinion along.
export function playArc(s,side,body,opinion){
 tidy(s.arc)
 const a=s.arc,was=actor(a)+s.moves.length,rules=a.rule
 const verdict=opinion!==undefined?opinion:!house.judge||dim(a,side)?null:appraise(s,side,body),turned=a.last,threw=a.cast?.n||0
 let error=act(s,side,body)
 // What he tried cannot be done any more, and now he sees why.
 if(error&&dim(a,side)&&(error===LOST||error==='Invalid move'&&looksRight(a,side,body)||body.use!=null)){a.clear={side,n:(a.stare=(a.stare||0)+1)};error=undefined}
 if(error)return error
 if(!s.end&&!a.bare&&lonely(a))strip(s)
 if(verdict){
  if(verdict.score!=null&&!verdict.only)a.acc=book(a.acc,side,verdict.score,verdict.weight)
  if(s.ratings&&verdict.grade&&a.last&&a.last!==turned)Object.assign(a.last,{grade:verdict.grade,missed:verdict.missed})
  if(s.ratings&&verdict.grade&&body.use!=null&&(a.cast?.n||0)>threw&&!a.cast.fizz&&!a.cast.bump)a.cast.grade=verdict.grade
 }
 a.rev=(a.rev||0)+1
 expose(a)
 if(was!==actor(a)+s.moves.length||rules!==a.rule)wind(s)
 if(a.due&&body.use!=null&&a.cast?.id===COIN)a.due+=TOSS
 if(body.move||body.use!=null||body.swap!=null||body.buy!=null||body.out||body.rule!=null||body.bid!=null||body.discard!=null||body.place!=null)weigh(s)
}
// Online a move goes out first. What it was worth is worked out afterwards and written into the table as it is by then.
export const opinion=(s,side,body)=>!house.judge||dim(s.arc,side)?null:appraise(s,side,body)
// The same table as before, whatever has been written on its edge since.
export const stamp=s=>JSON.stringify([s.arc.fen,s.moves.length,s.arc.cast?.n,s.arc.hands,s.arc.coins,s.arc.discard,s.arc.market?.n,s.end])
export function adjudge(s,verdict,{side,key,as,bar}){
 const a=s.arc;let shown=false
 if(verdict&&verdict.score!=null&&!verdict.only)a.acc=book(a.acc,side,verdict.score,verdict.weight)
 if(s.ratings&&verdict?.grade&&key!=null){
  a.marks=[...(a.marks||[]),{k:key,g:verdict.grade}].slice(-8);shown=true
  if(key===s.moves.length&&a.last?.color===side)Object.assign(a.last,{grade:verdict.grade,missed:verdict.missed})
  if(key==='s'+a.cast?.n)a.cast.grade=verdict.grade
 }
 if(bar&&stamp(s)===as){a.bar=bar;shown=true}
 if(shown)a.rev=(a.rev||0)+1
 return shown
}
// The bar beside the board. Each player's own cards count on his own screen.
export function weigh(s){
 if(!s.evaluation||!house.judge||s.beside)return
 try{const a=s.arc,over=s.end&&(s.end.startsWith('White')?TOP:s.end.startsWith('Black')?-TOP:0),ms=typeof document==='undefined'?110:50,w=s.end?over:balance(a,'w',ms);a.bar={w,b:s.end||a.open||s.solo?w:balance(a,'b',ms)}}catch(e){console.error('Cardsman stumbled',e?.message)}
}
// The Bullet rule: a fresh fifteen seconds for every move of the player who took it.
function wind(s){
 const a=s.arc
 if(!s.end&&!a.market&&under(a.rule?.[actor(a)],BULLET))a.due=Date.now()+HURRY
 else delete a.due
}
// Called by whoever keeps time. The small grace covers the trip over the network.
export function expire(s,now=Date.now()){
 const a=s.arc;if(a)tidy(a)
 if(!s.end&&a?.market){
  if(a.market.ends&&now<a.market.ends+800)return false
  a.market.draft?hurry(a):a.market.lot!=null?hammer(s):pack(s);a.rev=(a.rev||0)+1;weigh(s)
  return true
 }
 if(s.end||!a?.due||now<a.due+800)return false
 const side=actor(a)
 if(a.burner){
  // The move was made in time, the choice of card was not.
  a.hands[side]=take(a,side,0);earn(a,side,CASH);a.discard=false;delete a.burner
  a.cast={n:(a.cast?.n||0)+1,id:-2,color:side};a.rev=(a.rev||0)+1
  wind(s)
  return true
 }
 if(a.undo&&a.undo.color!==side)delete a.undo
 a.history=[...(a.history||[]),{fen:a.fen,decoys:structuredClone(a.decoys),zombies:structuredClone(a.zombies)}].slice(-16)
 a.last=null;a.cast={n:(a.cast?.n||0)+1,id:-2,color:side}
 s.moves.push('--')
 handOver(s,side,passed(at(a)))
 a.rev=(a.rev||0)+1
 wind(s);weigh(s)
 return true
}
function act(s,side,body){
 if(s.arc.bare&&!body.move)return 'Only moves now'
 const a=s.arc,held=a.hands[side],hand=held.map(look),board=at(a)
 if(a.market)return haggle(s,side,body)
 if(body.place!=null)return settleDrawn(a,side,body.place)
 if(a.drawn?.[side]!=null)return 'Place the card first'
 if(body.use!=null&&held[body.use]===100+NOPE&&a.undo&&a.undo.color!==side){
  held.splice(body.use,1);a.cast={n:(a.cast?.n||0)+1,id:FAKE,color:side,fizz:true,card:NOPE}
  return
 }
 if(body.use!=null&&held[body.use]===NOPE)return nope(s,side,body.use)
 const seal=()=>{if(a.undo&&a.undo.color!==side&&side===board.turn())delete a.undo}
 if(body.reroll!=null){
  if(!mayRoll(a,side))return 'Too late to reroll'
  const error=body.reroll===true?lift(a,side):reroll(a,side,body.reroll);if(!error&&a.undo&&a.undo.color!==side)delete a.undo;return error
 }
 if(body.buy!=null||body.burn!=null||body.out||body.bid!=null)return 'The dealer is gone'
 if(side!==actor(a))return 'Wait for your turn'
 if(body.bet!=null)return a.burner||a.offer?.[side]?'Not now':wager(a,side,body.bet,body.stake)
 if(body.rule!=null){const error=answer(s,side,body.rule===true);if(!error)seal();return error}
 if(a.discard&&body.skip===true){
  // Paying keeps all five cards. Nothing is drawn, and the next time costs more.
  const price=rollPrice(a.skips?.[side])
  if((a.coins?.[side]||0)<price)return 'Not enough bishoops'
  earn(a,side,-price)
  a.skips={...a.skips,[side]:(a.skips?.[side]||0)+1}
  a.discard=false;delete a.burner
  finish(s,board)
  return
 }
 if(a.discard){
  const i=body.discard
  if(!Number.isInteger(i)||i<0||i>=hand.length)return 'Sacrifice a card'
  a.hands[side]=take(a,side,i);earn(a,side,CASH)
  a.discard=false;delete a.burner
  finish(s,board)
  return
 }
 a.history??=[]
 const now=situation(board,hand,context(a))
 const event=(id,more)=>{a.cast={n:(a.cast?.n||0)+1,id,color:side,...more}}
 const fake=[body.use,...[body.boost??[]].flat(),body.slot,...(Array.isArray(body.slots)?body.slots:[])].find(i=>isFake(held[i]))
 if(fake!=null){
  event(FAKE,{fizz:true,card:hand[fake]})
  held.splice(fake,1)
  finish(s,board)
  return
 }
 const spooked=()=>{
  const {square,side:owner}=a.ghost
  delete a.ghost
  event(GHOST,{color:owner,bump:square})
 }
 const acted=()=>{if(a.undo&&a.undo.color!==side)delete a.undo}
 if(body.use!=null){
  const i=body.use,id=hand[i],more=[body.boost??[]].flat(),all=[i,...more],ids=all.map(k=>hand[k]),twin=more.length>0,is=(x,y)=>twin&&ids.length===2&&(ids[0]===x&&ids[1]===y)
  if(new Set(all).size!==all.length||all.some(k=>!Number.isInteger(k)||hand[k]===undefined)||!isSpell(id)||twin&&duo(ids)?.[0]!==id)return twin?'Invalid cards':'Invalid card'
  if(!castable(board,ids,now)){
   // As far as he could see it was fine: somebody unseen stands in between.
   if(a.ghost&&a.ghost.side!==side){const seems=at(a,glimpse(a,side));if(castable(seems,ids,now)&&(!aimed(id)||spans(id)||targets(seems,ids,now).includes(body.square)))return spooked()}
   return twin?'Invalid cards':'Invalid card'
  }
  if(aimed(id)){
   const spots=id===PORTAL?aims(board,HOLE,now):id===FEINT?[...aims(board,FEINT,now),...aims(board,FEINT,now,body.squares?.[0])]:targets(board,ids,now),want=spans(id)?body.squares:[body.square]
   if(!Array.isArray(want)||want.length!==(spans(id)?2:1)||want[0]===want[1])return 'Choose a square'
   if(want.some(q=>!spots.includes(q))){
    // The square only looked empty.
    if(a.ghost&&a.ghost.side!==side&&(want.includes(a.ghost.square)||id===FEINT&&aims(at(a,glimpse(a,side)),FEINT,now,want[0]).includes(want[1])||want.every(q=>targets(at(a,glimpse(a,side)),ids,now).includes(q))))return spooked()
    return 'Choose a square'
   }
   if(id===FEINT&&!aims(board,FEINT,now,want[0]).includes(want[1]))return a.ghost&&a.ghost.side!==side&&aims(at(a,glimpse(a,side)),FEINT,now,want[0]).includes(want[1])?spooked():'Invalid move'
   if(id===MEDIC&&!now.missing.includes(body.piece||'-'))return 'Choose a piece'
   if(id===WALL&&!aims(board,WALL,now,want[0]).includes(want[1]))return 'Choose a square in line'
   if(id===PORTAL){
    const way=between(...want)?.filter(q=>board.get(q))
    if(!way)return 'Choose a square in line'
    // Only a ghost he cannot see is in the way.
    if(a.ghost&&a.ghost.side!==side&&way.length===1&&way[0]===a.ghost.square)return spooked()
    if(way.length)return 'A piece is in the way'
   }
  }
  const foe=a.hands[side==='w'?'b':'w'],pick=!reaches(id)?null:a.open||body.pick!=null?body.pick:Math.floor(Math.random()*foe.length)
  if(reaches(id)&&(!Number.isInteger(pick)||foe[pick]===undefined))return 'Choose a card'
  acted()
  const seenLast=a.cast?.silent?a.cast.color===side?a.cast.before:{...a.cast,before:undefined}:a.cast
  a.undo={color:side,id,quiet:is(YOINK,FAKE)||is(GHOST,BOMB)||undefined,slots:all,arc:snap(a)}
  a.hands[side]=held.filter((_,k)=>!all.includes(k))
  event(id,{with:twin?ids.slice(1):undefined,quiet:a.undo.quiet})
  deed(a,side,'cards',undefined,all.length)
  if(!secret(id)&&!a.undo.quiet&&id!==MIRROR)a.played={...a.played,[side]:id}
  if(id===MIRROR){a.cast.card=now.copy;a.hands[side].push(now.copy)}
  if(id===FAKE){
   const real=foe.flatMap((v,k)=>isFake(v)?[]:[k]),first=real.sort(()=>Math.random()-.5).slice(0,is(FAKE,FAKE)?2:1)
   for(const k of first)foe[k]+=100
  }
  if(id===FROZEN){a.ice={square:body.square,side:foeOf(side)};a.cast.square=body.square}
  if(id===GHOST){a.ghost={square:body.square,side,left:3};a.cast.square=body.square;if(is(GHOST,BOMB))a.bombs=[...(a.bombs||[]),{square:body.square,fuse:3,by:side,hidden:true}]}
  if(id===SHRINK){
   const q=body.square,p=board.get(q),decoy=a.decoys?.some(d=>d.square===q),less={q:'r',r:'b',b:'n',n:'p'}[p.type]
   a.fen=edit(board,b=>{b.remove(q);if(!decoy)b.put({type:less,color:p.color},q)}).fen()
   if(decoy)a.decoys=a.decoys.filter(d=>d.square!==q);else if(less==='p')a.shrunk=true
   Object.assign(a.cast,{square:q,was:p,now:decoy?undefined:less})
   finish(s,at(a))
  }
  if(id===BOMB){
   const q=body.square;a.cast.square=q
   if(is(BOMB,YEET)){if(!explode(a,[q]))a.bombs=[...(a.bombs||[]),{square:q,fuse:0,by:side,ground:true}]}
   else a.bombs=[...(a.bombs||[]),{square:q,fuse:3,by:side}]
   finish(s,at(a))
  }
  if(id===DECOY){
   const q=body.square,queen=queenOf(board),put=(sq,color=side)=>b=>b.put({type:'q',color},sq),fake=square=>({square,side,trap:is(DECOY,BOMB)||undefined})
   if(is(DECOY,GHOST)||is(DECOY,SWAP)){
    // The queen slips away and the fake one takes her place.
    a.fen=edit(board,b=>b.put({type:'q',color:side},q)).fen();a.decoys=[...(a.decoys||[]),fake(queen)]
    for(const k of ['armor','ghost','ice'])if(a[k]?.square===queen)a[k].square=q
    for(const b of a.bombs||[])if(b.square===queen&&!b.ground)b.square=q
    if(is(DECOY,GHOST))a.ghost={square:q,side,left:3}
   }else{
    a.fen=edit(board,put(q)).fen();a.decoys=[...(a.decoys||[]),fake(q)]
    if(is(DECOY,DECOY)){const free=aims(board,DECOY,{...now,decoys:[]}).filter(v=>v!==q),q2=free[Math.floor(Math.random()*free.length)];if(q2){a.fen=edit(at(a),put(q2)).fen();a.decoys.push(fake(q2))}}
   }
   a.cast.square=q;finish(s,at(a))
  }
 if(id===REBORN){
   const q=body.square,p=board.get(q),foe=foeOf(side)
   a.fen=is(REBORN,DOUBLE)?edit(board,b=>{b.remove(q);b.put({type:'r',color:side},q)}).fen():rebirth(board,q).fen();a.decoys=(a.decoys||[]).filter(d=>d.square!==q);a.bombs=(a.bombs||[]).filter(b=>b.square!==q);a.zombies=(a.zombies||[]).filter(z=>z.square!==q);delete a.fallen[side];Object.assign(a.cast,{square:q,felled:p&&!(a.ghost?.square===q)?p:undefined})
   if(p){
    bury(a,q,p)
    a.fallen[foe]=q
    for(const k of ['ghost','ice'])if(a[k]?.square===q)delete a[k]
    if(under(a.rule?.[foe],POTATO)?.square===q)drop(a,foe,POTATO)
    deed(a,side,'take',p.type);for(const kind of ['two','three','clean'])deed(a,side,kind);deed(a,foe,'safe')
    if(a.bets?.[foe]?.active?.kind==='clean')settle(a,foe,false)
   }
   finish(s,at(a))
  }
  if(id===LIGHTNING){
   const q=body.square,p=board.get(q),decoy=a.decoys?.some(d=>d.square===q)
   a.fen=edit(board,b=>b.remove(q)).fen();Object.assign(a.cast,{square:q,was:p})
   if(decoy)a.decoys=a.decoys.filter(d=>d.square!==q);else{bury(a,q,p);swept(a,[{square:q,piece:p}])}
   a.bombs=(a.bombs||[]).filter(b=>b.square!==q||b.ground)
   // Whoever stood in front of the king may be struck too. That is a check, and it ends the turn, so the king can answer it.
   const open=at(a),king=open.board().flat().find(v=>v?.type==='k'&&v.color!==side)
   if(!open.isAttacked(king.square,side)||open.inCheck())finish(s,open)
   else{
    deed(a,side,'check');deed(a,side,'twice')
    if(has(a.mod,CHECKS)){bonus(a,side);bonus(a,side);a.boon={n:(a.boon?.n||0)+1,side,cards:2}}
    a.history=[...a.history,{fen:a.fen,decoys:structuredClone(a.decoys),zombies:structuredClone(a.zombies)}].slice(-16);a.last=null;s.moves.push('--');handOver(s,side,passed(open));return
   }
  }
  if(id===WALL){a.holes=[...(a.holes||[]),...body.squares.map(square=>({square,side,left:3,wall:true}))];Object.assign(a.cast,{square:body.squares[0],squares:[...body.squares]});finish(s,at(a))}
  if(id===ZOMBIE){a.zombies=[...(a.zombies||[]),{square:body.square,side,left:ROT}];a.cast.square=body.square;finish(s,at(a))}
  if(id===FEINT){
   // Everybody sees a move. Only he knows that the piece never left. Nobody is told that a card was played.
   const [from,to]=body.squares,p=board.get(from);delete a.undo;Object.assign(a.cast,{silent:true,before:seenLast,square:from,squares:[from,to]})
   if(!a.bonus||a.prior?.side!==side)a.prior={side,fen:a.fen,decoys:structuredClone(a.decoys),ghost:undefined}
   a.history=[...a.history,{fen:a.fen,from,to,decoys:structuredClone(a.decoys),zombies:structuredClone(a.zombies)}].slice(-16)
   a.fen=edit(board,b=>b.put({type:p.type,color:side},to)).fen();a.decoys=[...(a.decoys||[]),{square:to,side,feint:true}];a.ghost={square:from,side,left:3}
   a.last={from,to,color:side,id:null,ids:[]};a.trace={...a.trace,[side]:p.type};s.moves.push(from+to);handOver(s,side,passed(at(a)));return
  }
  if(id===FEIGN)a.spare={...a.spare,[side]:is(FEIGN,DOUBLE)?2:1}
  if(id===INSURE){a.policies=[...(a.policies||[]),{square:body.square,side,age:0,times:is(INSURE,DOUBLE)?2:1}];a.cast.square=body.square}
  if(id===MEDIC){
   a.cast.square=body.square;a.cast.now=body.piece
   if(is(MEDIC,REINFORCE)){enter(a,body.square,{type:body.piece,color:side},'medic');finish(s,at(a))}
   else a.medics=[...(a.medics||[]),{square:body.square,side,type:body.piece,left:3}]
  }
  if(id===REINFORCE){const type=recruit(ids);a.fen=edit(board,b=>b.put({type,color:side},body.square)).fen();Object.assign(a.cast,{square:body.square,now:type});finish(s,at(a))}
  if(id===ARMOR){a.armor={square:body.square,side};a.cast.square=body.square}
  if(id===HOLE){a.holes=[...(a.holes||[]),...(is(HOLE,HOLE)?quad(body.square):[body.square]).map(square=>({square,side,left:3}))];a.cast.square=body.square;finish(s,at(a))}
  if(id===PORTAL){a.portals=[...(a.portals||[]),{squares:[...body.squares],side,left:3}];Object.assign(a.cast,{square:body.squares[0],squares:[...body.squares]});if(is(PORTAL,BOMB))a.bombs=[...(a.bombs||[]),{square:body.squares[1],fuse:2,by:side,ground:true}]}
  if(grabs(id)){
   const [card]=foe.splice(pick,1)
   if(id===YOINK)a.hands[side].push(card)
   if(is(YOINK,FAKE))foe.splice(pick,0,100+look(card))
   Object.assign(a.cast,{slot:pick,card:look(card)})
  }
  // The other player notices which card was looked at.
  if(id===PEEK){a.cast.slot=pick;a.peek={n:(a.peek?.n||0)+1,side,slot:pick,card:look(foe[pick])}}
  if(id===TIMER)a.veil={side:side==='w'?'b':'w',left:5}
  if(id===GOLDEN)a.shield=side
  if(id===REDO){
   const {list,undone}=rewind(a)
   a.cast.undone=undone.filter(u=>u.from).map(({from,to})=>({from,to}))
   a.fen=undone.at(-1).fen;a.history=list;a.last=null
   delete a.shield;delete a.extra;delete a.ice;delete a.ghost;delete a.holes;delete a.portals;delete a.armor;delete a.bombs;a.decoys=undone.at(-1).decoys;a.zombies=undone.at(-1).zombies;a.policies=(a.policies||[]).filter(p=>at(a).get(p.square)?.color===p.side);settleSides(a);delete a.prior;delete a.fallen
   // The rules go back with their pieces.
   for(const c of ['w','b'])for(const r of parts(a.rule?.[c])){
    delete r.avenge
    if(r.id===TIRED)delete r.square
    if(r.id===POTATO){for(const u of undone)if(u.to===r.square)r.square=u.from;const p=at(a).get(r.square);if(p?.color!==c||p.type==='k')drop(a,c,POTATO)}
   }
   finish(s,at(a))
  }
  // Cards that work together when played in the same turn.
  a.run=[...(a.run||[]),id]
  const both=(x,y)=>[x,y].includes(id)&&a.run.includes(x)&&a.run.includes(y)
  if(both(PORTAL,HOLE)){const gate=a.portals?.find(p=>p.side===side);if(gate)gate.own=true}
  if(both(FROZEN,ARMOR)){if(a.ice)a.ice.hold=1;if(a.armor?.side===side)a.armor.hold=1}
  if(both(TIMER,GHOST)&&a.ghost?.side===side)a.ghost.left=Math.max(a.ghost.left,5)
  if(both(SHRINK,YOINK)&&a.shrunk){bonus(a,side);delete a.shrunk}
  if(id===COIN){
   const flips=ids.filter(v=>v===COIN).map(()=>ids.includes(DOUBLE)||Math.random()<.5),heads=flips.filter(Boolean).length
   a.cast.coin=heads?'heads':'tails';if(flips.length>1)a.cast.coins=heads
   if(heads)a.extra=heads
   else{
    a.history=[...a.history,{fen:a.fen,decoys:structuredClone(a.decoys),zombies:structuredClone(a.zombies)}].slice(-16)
    a.last=null
    s.moves.push('--')
    // Two tails cost the next turn as well.
    if(flips.length>1)a.gift=foeOf(side)
    handOver(s,side,passed(board))
   }
  }
  // The card may have been the last thing he could still do.
  if(!s.end&&turnOf(a)===side)finish(s,at(a))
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
 const same=x=>x.from===move?.from&&x.to===move?.to&&x.promotion===move?.promotion&&(move?.exit===undefined||x.exit===move.exit)
 let m=choices.find(same)
 if(!m){
  // A move that looks fine to the player but runs into a pawn he cannot see gives the ghost away.
  const dark=dim(a,side)
  if(dark||a.ghost&&a.ghost.side!==side){
   const seen=at(a,glimpse(a,side))
   if(options(seen,ids.length?ids:null,situation(seen,hand,context(a))).some(same)){
    return dark?LOST:spooked()
   }
  }
  return 'Invalid move'
 }
 acted()
 if(ids.length){a.undo={color:side,id:ids.at(-1),slots,arc:snap(a)};a.played={...a.played,[side]:ids.at(-1)}}
 if(under(a.rule?.[side],DRUNK)&&Math.random()<house.drunk)m=stumble(board,m,now)||m
 const prey=eats(board,m),lost=prey.map(q=>board.get(q).color),next=resolve(board,m)
 // A trip through a portal can eat at the entrance and again at the exit.
 const through=m.exit&&!m.push?board.get(m.exit)||undefined:undefined,first=m.captured||m.victim||board.get(m.to)
 const bluff=q=>a.decoys?.some(d=>d.square===q)
 a.last={seam:seam(board,m)||undefined,snipe:m.snipe,yeet:m.yeet,decoy:prey.some(bluff)||undefined,from:m.from,to:m.to,drunk:m.drunk,exit:m.exit,gate:m.gate,push:m.push,second:through&&first?through:undefined,mask:m.mask,friendly:m.friendly,victim:m.victim||(through&&!first?m.exit:undefined)||(!m.rook&&!m.swap&&!board.get(m.to)&&board.get(m.from).type==='p'&&!m.drunk&&!m.yeet&&!m.mask&&m.from[0]!==m.to[0]?m.to[0]+m.from[1]:undefined),back:m.bounce,swap:m.swap,defender:m.swap?undefined:board.get(m.victim||m.to)||through||(board.get(m.from).type==='p'&&!m.drunk&&!m.yeet&&!m.mask&&m.from[0]!==m.to[0]?board.get(m.to[0]+m.from[1]):undefined),promotion:m.promotion,rook:m.rook,color:side,id:ids[0]??null,ids}
 a.history=[...a.history,{fen:a.fen,from:m.from,to:m.to,decoys:structuredClone(a.decoys),zombies:structuredClone(a.zombies)}].slice(-16)

 if(!a.bonus||a.prior?.side!==side)a.prior={side,fen:a.fen,decoys:structuredClone(a.decoys),ghost:a.ghost&&{...a.ghost}}
 for(const q of prey)a.fallen={...a.fallen,[board.get(q).color]:q}
 for(const q of prey)if(board.get(q).color!==side&&!bluff(q))bury(a,q,board.get(q))
 a.hands[side]=held.filter((_,i)=>!slots.includes(i))
 if(under(a.rule?.[side],BUTTER)&&lost.includes(foeOf(side))&&a.hands[side].length){
  const slot=Math.floor(Math.random()*a.hands[side].length);a.slip={n:(a.slip?.n||0)+1,side,slot,card:a.hands[side].splice(slot,1)[0]}
 }
 s.moves.push(m.from+m.to)
 a.fen=next.fen()
 const land=m.exit||m.to
 a.trace={...a.trace,[side]:board.get(m.from).type}
 if(m.friendly){bonus(a,side);bonus(a,side)}
 {
  const lost=a.last.defender,mover=board.get(m.from),mark=side==='w'?'b':'w'
  if(ids.length)deed(a,side,'cards',undefined,ids.length)
  if(lost&&lost.color!==side&&!a.last.decoy){deed(a,side,'take',lost.type);for(const kind of ['two','three','clean'])deed(a,side,kind)}
  const also=a.last.second;if(also){deed(a,side,'take',also.type);for(const kind of ['two','three'])deed(a,side,kind);deed(a,also.color,'safe');if(a.bets?.[also.color]?.active?.kind==='clean')settle(a,also.color,false)}
  if(lost){deed(a,lost.color,'safe');if(a.bets?.[lost.color]?.active?.kind==='clean')settle(a,lost.color,false)}
  if(m.promotion)deed(a,side,'promo')
  if(mover.type==='k'&&!m.bounce)deed(a,side,'king')
  if(m.rook||mover.type==='k'&&!ids.length&&!m.swap&&Math.abs(m.from.charCodeAt(0)-m.to.charCodeAt(0))===2)deed(a,side,'castle')
  if(mover.type==='p'&&!m.bounce){const bet=a.bets?.[side]?.active;if(bet?.kind==='march'&&(side==='w'?land[1]>=String(bet.arg):land[1]<=String(bet.arg)))deed(a,side,'march',bet.arg)}
  const king=next.board().flat().find(p=>p?.type==='k'&&p.color===mark)
  if(king&&next.isAttacked(king.square,side)){
   deed(a,side,'check');deed(a,side,'twice');if(lost&&lost.color!==side)deed(a,side,'snap')
   if(!next.moves().length)deed(a,side,'mate')
   if(has(a.mod,CHECKS)){bonus(a,side);bonus(a,side);a.boon={n:(a.boon?.n||0)+1,side,cards:2}}
  }
  if(has(a.mod,MONEY))for(const v of [a.last.decoy?null:lost,a.last.second])if(v&&v.color!==side&&BOUNTY[v.type])reap(a,side,v.type)
 }
 {
  let taken;[a.decoys,taken]=haul(a.decoys,m,land,prey);const caught=taken.filter(d=>d.trap)
  a.bombs=haul(a.bombs,m,land,prey)[0];a.zombies=haul(a.zombies,m,land,prey)[0]
  a.policies=haul(a.policies,m,land,prey)[0]
  {const k=board.get(m.from),hop=m.rook||k.type==='k'&&!m.swap&&!m.bold&&Math.abs(m.from.charCodeAt(0)-m.to.charCodeAt(0))===2&&{from:(m.to[0]==='g'?'h':'a')+m.from[1],to:(m.to[0]==='g'?'f':'d')+m.from[1]};if(hop)for(const p of a.policies)if(p.square===hop.from)p.square=hop.to}
  if(m.bounce)a.zombies=a.zombies.filter(z=>!prey.includes(z.square))
  // The fake queen was a trap: she goes off in the taker's face.
  for(const d of caught)a.bombs.push({square:m.bounce?d.square:land,fuse:0,by:d.side,ground:true})
 }
 // Whoever was pushed back through the portal keeps what was on him.
 if(m.push)for(const k of ['armor','ghost','ice'])if(a[k]?.square===m.exit)a[k].square=m.to
 // Armor belongs to the piece, so it travels along.
 if(a.armor?.side===side){
  if((m.friendly||m.drunk)&&m.to===a.armor.square)delete a.armor
  else if(m.from===a.armor.square&&!m.bounce)a.armor.square=land
  else if(m.swap&&m.to===a.armor.square)a.armor.square=m.from
 }
 // The Golden King puts armor on the piece that steps in for him.
 if(m.swap&&ids.includes(PRESIDENT)&&a.run?.includes(GOLDEN))a.armor={square:m.from,side}
 if(m.swap&&ids.includes(SWAP)&&a.run?.includes(ARMOR))a.armor={square:m.from,side,twin:m.to}
 if(a.ghost?.side===side&&(m.from===a.ghost.square||m.to===a.ghost.square&&!m.push)){
  // A ghost may walk unseen. Anything louder gives it away.
  if(m.swap||m.bounce||a.last.defender||m.promotion)delete a.ghost
  else{a.ghost.square=land;a.last.veiled=true}
 }
 const spook=a.ghost&&next.get(a.ghost.square)
 if(a.ghost&&spook?.color!==a.ghost.side)delete a.ghost
 const cold=a.ice&&next.get(a.ice.square)
 if(a.ice&&cold?.color!==a.ice.side)delete a.ice
 follow(a,side,m,land,lost,next)
 delete a.encore
 if(volley(ids)){
  // One more throw, if there is anything left to hit.
  const again=passed(next),then={...a,fen:again.fen(),bonus:true,encore:true}
  const visible=at(a,glimpse(then,side))
  if([again,visible].every(b=>options(b,null,situation(b,a.hands[side].map(look),context(then))).length)){
   a.bonus=a.encore=true;a.fen=then.fen
   s.moves.push('--')
   return
  }
 }
 if(a.extra){
  // Heads: the same side goes again, if it still has a move to make.
  a.extra=Number(a.extra)-1;if(!(a.extra>0))delete a.extra;a.bonus=true;a.spins={...a.spins,[side]:0}
  const again=passed(next)
  if(options(again,null,situation(again,a.hands[side].map(look),context({...a,fen:again.fen()}))).length){
   a.fen=again.fen();spin(a,side)
   s.moves.push('--')
   return
  }
 }
 handOver(s,side,next)
}
