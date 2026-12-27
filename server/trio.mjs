import {lay as setTable,kin,made,mate,shore,ALL,xy,SIDES,FULL,HOME,setup,moves,plain,resolve,eaten,usable,aims,between,rebirth,chooses,mirrored,inCheck,kingOf,attacked,table,dues,stumble,depth,look,targets,blast,quad,queenOf,hollow,castable,homeOf,berth,missing,prowl,tie3,seam3} from '../src/trio.mjs'
import {rounds as snake,lay as spread,take as draftCard,hurry,leave as unseat} from '../src/draft.mjs'
import {judge} from './trio-bot.mjs'
import {accuracy,book,call,stakes,cardWorth,mark} from '../src/cardsman.mjs'
import {ROT} from '../src/cards.mjs'
import {FEINT,FEIGN,MEDIC,INSURE,cover,REINFORCE,recruit,dealt,has,held,sinks,cracks,dayCard,under,parts,payOf,giftOf,rollPrice,askPrice,betGoal,betPays,PAY,SPAN,CASH,MELT,LIGHTNING,WALL,ZOMBIE,agenda,spans,CHECKS,MONEY,INFINITE,SPINNING,BOUNTY,allowed,HAGGLE,ARRIVE,RAISE,GAVEL,HURRY,RUN,STAKES,BAN,CHESS,BULLET,PACIFIST,ONWARD,TINY,HUNGRY,TIRED,DRUNK,PEACE,SOLO,GUARDS,BUTTER,RENT,OPENED,POTATO,BLIND,FLIP,MUDDLE,COPY,WHEEL,SHRINK,DECOY,BOMB,YEET,SWAP,duo,extensions,deck,volley,isSpell,isFake,disguise,secret,aimed,REDO,TIMER,FISH,GOLDEN,COIN,YOINK,SABOTAGE,DOUBLE,MIRROR,FROZEN,FAKE,GHOST,NOPE,PRESIDENT,PORTAL,HOLE,ARMOR,PEEK,REBORN} from '../src/cards.mjs'
const any=l=>l[Math.floor(Math.random()*l.length)]
// The same deck as at the small table: he may well hold two of a kind.
const pool=a=>dealt(a.timed)
const earn=(a,side,n)=>{a.coins={...a.coins,[side]:(a.coins?.[side]||0)+n}}
// Under the Chess rule a card is money, and so is one that finds no room.
const draw=(a,side)=>{if(a.bare)return;const h=a.hands[side];if(under(a.rule?.[side],CHESS))earn(a,side,MELT);else if(h.length<FULL)h.push(any(pool(a)));else earn(a,side,CASH)}
const OFFERS=[BAN,CHESS,BULLET,PACIFIST,ONWARD,TINY,HUNGRY,TIRED,DRUNK,PEACE,SOLO,GUARDS,BUTTER,RENT,OPENED,POTATO,BLIND,FLIP,MUDDLE,COPY,WHEEL]
function propose(a,side){
 const kinds=[...new Set(Object.values(a.board).filter(p=>p[0]===side&&p[1]!=='k').map(p=>p[1]))]
 const walkers=[...new Set(plain(a,side).map(m=>m.from))].filter(s=>a.board[s][1]!=='k')
 const make=first=>{
  const id=any(OFFERS.filter(id=>id!==first?.id&&!(id===BAN&&kinds.length<2)&&![[PACIFIST,HUNGRY],[SOLO,GUARDS],[CHESS,OPENED]].some(p=>p.includes(id)&&p.includes(first?.id))&&!(id===POTATO&&!walkers.length)))
  if(id===POTATO){const square=any(walkers);return {id,square,piece:a.board[square][1]}}
  return id===BAN?{id,piece:any(kinds)}:{id}
 }
 const deal=make();return Math.random()<.2?{...deal,also:make(deal)}:deal
}
// Three promises: hard, very hard and crazy. Nothing the very next move could settle.
function promises(a,side){
 const men=Object.values(a.board).filter(p=>!kin(p[0],side)),near=a.turn===side?plain(a,side):[],soon=t=>near.some(m=>a.board[m.to]?.[1]===t&&!kin(a.board[m.to][0],side)),prey=t=>men.some(p=>p[1]===t)&&!soon(t)
 const hard=[...['n','b'].filter(prey).map(arg=>({kind:'take',arg})),{kind:'check'},{kind:'clean'}],tough=[{kind:'twice'},{kind:'two'},{kind:'snap'}],mad=[{kind:'three'},{kind:'eat'}]
 if(a.hands[side].length>1)hard.push({kind:'cards'})
 if(prey('r'))tough.push({kind:'take',arg:'r'})
 if(prey('q'))mad.push({kind:'take',arg:'q'})
 if(Object.keys(a.board).some(s=>a.board[s]===side+'p'&&depth(side,s)>8))tough.push({kind:'promo'})
 return [[hard,2],[tough,3],[mad,5]].map(([l,pays])=>({...any(l),pays}))
}
function settle(a,side,won){
 const {active}=a.bets[side];if(won)earn(a,side,active.stake*betPays(active))
 a.news={...a.news,[side]:{n:++a.n,won,...active}};a.bets={...a.bets,[side]:{}}
}
function deed(a,side,kind,arg,by=1){
 const bet=a.bets?.[side]?.active;if(!bet||bet.kind!==kind||bet.arg!==undefined&&bet.arg!==arg)return
 bet.done+=by;if(kind!=='clean'&&bet.done>=betGoal(bet))settle(a,side,true)
}
// Three of his own pieces, drawn by lot. Only these may move.
function spin(a,side){
 const rule=under(a.rule?.[side],WHEEL);if(!rule)return
 delete rule.picks;const list=[...new Set(plain(a,side).map(m=>m.from))].sort(()=>Math.random()-.5);rule.picks=list.slice(0,3)
}
// Things that ride on a piece go where it goes, and are lost with it.
function haul(list,m,land,prey){
 const taken=[],left=(list||[]).filter(v=>{
  if(v.ground)return true
  if(m.swap){if(v.square===m.from||m.to===v.square)v.moved=true;v.square=v.square===m.from?m.to:v.square===m.to?m.from:v.square;return true}
  if(v.square===m.from){v.moved=true;if(!m.bounce)v.square=land;return true}
  if(m.rook&&v.square===m.rook.from){v.square=m.rook.to;v.moved=true;return true}
  if(m.push&&v.square===m.exit){v.square=m.to;return true}
  if(prey.includes(v.square)){taken.push(v);return false}
  return true
 })
 return [left,taken]
}
// An explosion, and all that goes with it. Not while it would leave a king open to whoever plays next.
function explode(a,squares,next){
 const r=blast(a,squares),k=a.alive.filter(c=>!kin(c,next)).map(c=>kingOf(r.board,c)),walls=table(a,next).walls
 if(k.some(s=>s&&attacked(r.board,walls,s,[next])))return false
 a.board=r.board;const hit=s=>r.gone.some(g=>g.square===s)
 a.boom={n:++a.n,square:squares[0],gone:r.gone}
 for(const g of r.gone)if(!(a.decoys||[]).some(d=>d.square===g.square))bury(a,g.square,g.piece)
 a.bombs=(a.bombs||[]).filter(b=>!r.burst.includes(b.square)&&!hit(b.square));a.decoys=(a.decoys||[]).filter(d=>!hit(d.square))
 for(const {square,piece} of r.gone){forget(a,square);a.fallen={...a.fallen,[piece[0]]:square};const bet=a.bets?.[piece[0]]?.active;if(bet?.kind==='clean')bet.lost=true}
 return true
}
function answer(a,side,yes){
 const deal=a.offer?.[side];if(!deal)return 'No rule to answer'
 a.offer={...a.offer,[side]:undefined};if(!yes)return
 a.rule={...a.rule,[side]:{...deal,left:SPAN,seed:Math.floor(Math.random()*1e6)}}
 const dark=under(a.rule[side],BLIND);if(dark)Object.assign(dark,{turns:2,fresh:true})
 const show=under(a.rule[side],OPENED);if(show){show.slot=Math.floor(Math.random()*5);a.rule[side].slot=show.slot}
 const hot=under(deal,POTATO);if(hot&&a.board[hot.square]?.[0]===side)a.bombs=[...(a.bombs||[]),{square:hot.square,fuse:2,by:side,potato:true}]
 earn(a,side,payOf(deal,a.hands[side].length));if(under(deal,CHESS)){a.hands[side]=[];delete a.full}
 for(let i=0;i<giftOf(deal);i++)draw(a,side)
 spin(a,side)
 if(under(deal,BULLET)&&a.turn===side)a.due=Date.now()+HURRY
}
// The dealer calls once everybody has moved ten times more. Everything stops while they shop.
function visit(a){
 if(a.bare)return
 const round=Math.min(...a.alive.map(c=>a.turns?.[c]||0));const kind=round?agenda(round,!!a.mods?.length):null;if(a.market||kind!=='shop'&&kind!=='bid'||a.marketed===round)return
 const ids=new Set();while(ids.size<3)ids.add(any(pool(a)));a.marketed=round;const dark=Math.floor(Math.random()*3)
 a.market={n:round,ends:Date.now()+HAGGLE+ARRIVE,out:{},cards:[],...(kind==='bid'?{lot:[...ids][0],bids:{},times:{}}:{cards:[...ids].map((id,i)=>i===dark?{id,price:Math.max(5,Math.round(askPrice(id)/10)*5),mystery:true}:{id,price:askPrice(id)})})}
}
const pack=a=>{for(const c of a.market?.cards||[])if(c.held&&a.alive.includes(c.sold)){if(a.drawn?.[c.sold]!=null)lay(a,c.sold,-1);a.drawn={...a.drawn,[c.sold]:c.id}}
 if(a.market.cards.some(c=>c.sold))delete a.undo;delete a.market;if(a.due)a.due=Date.now()+HURRY}
const leads=m=>SIDES.reduce((best,c)=>(m.bids[c]||0)>(best?m.bids[best]:0)?c:best,null)
function hammer(a){
 const m=a.market,winner=leads(m)
 if(winner){earn(a,winner,-m.bids[winner]);delete a.undo;if(a.hands[winner].length<FULL)a.hands[winner].push(m.lot);else{lay(a,winner,-1);a.drawn={...a.drawn,[winner]:m.lot}}}
 a.sold={n:++a.n,id:m.lot,bids:{...Object.fromEntries(SIDES.map(c=>[c,0])),...m.bids},winner};pack(a);if(a.due)a.due+=GAVEL
}
export function haggle(a,side,body){
 if(a.market.draft)return draftCard(a,side,body.buy)
 const m=a.market,rest=a.alive.filter(c=>c!==side),cash=c=>a.coins?.[c]||0
 if(body.market==null)return 'The dealer is here'
 if(m.n!==body.market||m.out[side]||!a.alive.includes(side))return 'You are out'
 if(m.lot!=null){
  const top=leads(m),high=top?m.bids[top]:0
  if(top===side)return 'Your bid is already the highest'
  if(body.out)m.out={...m.out,[side]:true}
  else{
   if(!Number.isInteger(body.bid))return 'The dealer is here'
   if(body.bid>cash(side))return 'Not enough bishoops'
   if(under(a.rule?.[side],CHESS))return 'No cards under this rule'
   if(body.bid<=high)return
   m.bids={...m.bids,[side]:body.bid};m.times={...m.times,[side]:(m.times?.[side]||0)+1};const now=Date.now();m.ends=Math.min(Math.max(m.ends,now)+RAISE,now+HAGGLE)
  }
  const first=leads(m);if(a.alive.every(c=>c===first||m.out[c]||first&&(cash(c)<=m.bids[first]||under(a.rule?.[c],CHESS))))hammer(a)
  return
 }
 const hand=a.hands[side],mine=m.cards.find(c=>c.held&&c.sold===side)
 if(body.out)m.out={...m.out,[side]:true}
 else if(mine&&(body.buy==null&&body.burn==null||body.burn!=null&&m.cards[body.burn]===mine)){
  // Paid for and put aside. Now something goes for it: one of the hand, or the new one after all.
  const k=body.burn!=null?hand.length:body.swap;if(!Number.isInteger(k)||k<0||k>hand.length)return 'Choose a card to swap'
  delete mine.held;earn(a,side,CASH);if(k===hand.length)mine.burned=true;else{hand.splice(k,1);hand.push(mine.id)}
 }
 else if(body.burn!=null){
  const card=m.cards[body.burn],k=card?.sold===side&&!card.burned?hand.lastIndexOf(card.id):-1;if(k<0)return 'Nothing to burn'
  card.burned=true;hand.splice(k,1);earn(a,side,CASH)
 }else{
  const card=m.cards[body.buy],{swap}=body
  if(!card)return 'The dealer is here'
  if(card.sold)return 'Already sold'
  if(under(a.rule?.[side],CHESS))return 'No cards under this rule'
  if(mine||hand.length>=FULL&&swap!=null&&(!Number.isInteger(swap)||swap<0||swap>hand.length))return 'Choose a card to swap'
  if(cash(side)<card.price)return 'Not enough bishoops'
  earn(a,side,-card.price);card.sold=side
  if(hand.length>=FULL&&swap==null)card.held=true
  else{if(hand.length>=FULL){earn(a,side,CASH);if(swap===hand.length)card.burned=true;else hand.splice(swap,1)}
  if(!card.burned)hand.push(card.id)}
  if(m.cards.every(c=>c.sold))m.ends=Math.min(m.ends,Date.now()+5000)
 }
 if(a.alive.every(c=>m.out[c])||m.cards.every(c=>c.sold&&(c.burned||m.out[c.sold])))pack(a)
}
// A card bought off the deck is looked at first: keep it, swap it in, or burn it.
function lift(a,side){
 const hand=a.hands[side],price=rollPrice(a.spins?.[side])
 if(a.drawn?.[side]!=null)return 'Place the card first'
 if(!hand.length||under(a.rule?.[side],CHESS))return 'Choose a card'
 if((a.coins?.[side]||0)<price)return 'Not enough bishoops'
 earn(a,side,-price);a.spins={...a.spins,[side]:(a.spins?.[side]||0)+1};a.drawn={...a.drawn,[side]:any(pool(a).filter(id=>!hand.map(look).includes(id)))};a.stir={n:++a.n,side}
}
function lay(a,side,i){
 const id=a.drawn?.[side],hand=a.hands[side];if(id==null)return 'Nothing to place'
 if(i===-1)earn(a,side,CASH);else if(Number.isInteger(i)&&i>=0&&i<hand.length)hand[i]=id;else if(i===hand.length&&i<FULL)hand.push(id);else return 'Choose a card'
 a.drawn={...a.drawn,[side]:undefined};a.stir={n:++a.n,side,slot:i}
}
// Whoever lets a Bullet turn run out is passed over, and nobody waits for the dealer for ever.
export function expire(a,now){
 setTable(a.mode);if(a.portals?.some(p=>p.inf))a.portals=a.portals.filter(p=>!p.inf);joinSides(a)
 if(a.end)return false
 if(a.market){if(now<a.market.ends+800)return false;if(a.market.draft){hurry(a);return true}a.market.lot!=null?hammer(a):pack(a);rouse(a);return true}
 if(!a.due||now<a.due+800)return false
 const side=a.turn;if(a.undo&&a.undo.color!==side)delete a.undo
 a.last=null;event(a,-2,side);pass(a,side);return true
}
export function initial(timed,mode,mods){
 setTable(mode);tie3()
 const a={mods:allowed(mods),...(mode&&mode!=='three'?{mode}:{}),board:setup(),home:[...HOME],turn:'r',alive:[...SIDES],hands:Object.fromEntries(SIDES.map(c=>[c,[]])),ply:0,n:0,still:0,timed:!!timed,out:[],...(mode==='boss'?{hearts:2}:{})}
 for(const c of SIDES)for(let i=c==='r'?0:1;i<3;i++)draw(a,c)
 a.coins=Object.fromEntries(SIDES.map(c=>[c,0]));a.turns=Object.fromEntries(SIDES.map(c=>[c,0]));a.bets={r:{choices:promises(a,'r')}}
 return a
}
// What only the boss can do. Never so that a king could be taken on the spot.
export const WRATH=['meteor','summon','betray','rage']
const calmly=(a,bd)=>!a.alive.some(c=>{const k=!kin(c,'r')&&kingOf(bd,c);return k&&attacked(bd,table(a,'r').walls,k,['r'])})
export function wrath(a,kind){
 if(a.bare)return false
 const bd=a.board,walls=table(a,'r').walls,mix=l=>[...l].sort(()=>Math.random()-.5),worth={p:1,n:3,b:3,r:5,q:9,k:0},theirs=Object.keys(bd).filter(s=>!kin(bd[s][0],'r'));let squares=[]
 if(kind==='meteor'){
  // Where it hurts most. It takes a round to come down.
  const near=s=>ALL.filter(q=>{const [x,y]=xy(q),[u,v]=xy(s);return Math.max(Math.abs(x-u),Math.abs(y-v))<2}),best=ALL.filter(s=>!walls.has(s)&&!(a.bombs||[]).some(b=>b.square===s)).map(s=>({s,n:near(s).reduce((n,q)=>n+(bd[q]?worth[bd[q][1]]*(kin(bd[q][0],'r')?-1:1):0),Math.random())})).sort((p,q)=>q.n-p.n)[0]
  if(!best||best.n<3)return false;a.bombs=[...(a.bombs||[]),{square:best.s,fuse:2,by:'r',ground:true}];squares=[best.s]
 }
 if(kind==='summon'){
  const next={...bd};for(const t of ['n','p','p']){const s=mix(ALL.filter(s=>depth('r',s)>1&&depth('r',s)<6&&!next[s]&&!walls.has(s))).find(s=>calmly(a,{...next,[s]:'r'+t}));if(s){next[s]='r'+t;squares.push(s)}}
  if(!squares.length)return false;a.board=next
 }
 if(kind==='betray'){
  const s=mix(theirs.filter(s=>'nbr'.includes(bd[s][1])&&!(a.armor||[]).some(v=>v.square===s)&&!(a.decoys||[]).some(d=>d.square===s))).sort((x,y)=>worth[bd[y][1]]-worth[bd[x][1]]).find(s=>calmly(a,{...bd,[s]:'r'+bd[s][1]}))
  if(!s)return false;forget(a,s);a.board={...bd,[s]:'r'+bd[s][1]};squares=[s]
 }
 if(kind==='rage'){if(a.extra||a.bonus)return false;a.extra=1}
 a.wrath={n:++a.n,kind,squares};delete a.undo;return true
}
// Back on his feet, somewhere nobody can reach him at once.
function revive(a,by){
 a.hearts--;const walls=table(a,'r').walls,foes=a.alive.filter(c=>!kin(c,'r')),free=ALL.filter(s=>!a.board[s]&&!walls.has(s)).sort((x,y)=>depth('r',x)-depth('r',y)||Math.random()-.5),s=free.find(s=>!attacked({...a.board,[s]:'rk'},walls,s,foes))||free[0]
 a.board={...a.board,[s]:'rk'};a.wrath={n:++a.n,kind:'revive',squares:[s]}
}
const event=(a,id,color,more)=>{a.cast={n:++a.n,id,color,...more}}
const keep=a=>{const {undo,...rest}=a;return structuredClone(rest)}
// Somebody was captured. His insurance pays, and whoever only pretends to be dead gets up later.
function bury(a,square,p){
 const [side,type]=p,v=(a.policies||[]).find(v=>v.square===square&&v.side===side)
 if(v){const coins=cover(type,v.age,v.times);a.policies=a.policies.filter(x=>x!==v);earn(a,side,coins);a.boon={n:++a.n,side,coins}}
 if(a.spare?.[side]&&type!=='k')a.dead=[...(a.dead||[]),{square,p}]
}
const enter=(a,square,p,why)=>{a.board={...a.board,[square]:p};a.comeback={n:++a.n,square,piece:p,why}}
// The dead who were not dead get up, and a copy fades once the real one is seen again.
function rise(a,next){
 for(const {square,p} of a.dead||[])if(a.spare?.[p[0]]>0&&a.alive.includes(p[0])){const s=homeOf(a,p,square,next);if(s){a.spare={...a.spare,[p[0]]:a.spare[p[0]]-1};enter(a,s,p,'death')}}
 delete a.dead
 for(const d of (a.decoys||[]).filter(d=>d.feint&&!(a.ghosts||[]).some(g=>g.side===d.side))){const bd={...a.board};delete bd[d.square];if(a.alive.some(f=>{const k=!kin(f,next)&&kingOf(bd,f);return k&&attacked(bd,table(a,next).walls,k,[next])}))continue;a.board=bd;a.decoys=a.decoys.filter(v=>v!==d)}
}
// After three of his own moves the medic is there.
function heal(a,side,next){
 for(const m of (a.medics||[]).filter(m=>m.side===side)){if(m.left>0)m.left--;if(m.left>0)continue;const s=berth(a,side+m.type,m.square,next);if(!s)continue;enter(a,s,side+m.type,'medic');a.medics=a.medics.filter(v=>v!==m)}
}
const drop=(list,s)=>list?.filter(v=>v.square!==s)
function forget(a,s){for(const k of ['ice','armor','ghosts','zombies'])if(a[k])a[k]=drop(a[k],s)}
// Armor, ice and ghosts belong to the piece, so they travel along.
function follow(a,m,lost){
 if(m.bounce){lost.forEach(s=>forget(a,s));return}
 lost.forEach(s=>forget(a,s))
 const land=m.exit||m.to
 for(const k of ['ice','armor','ghosts','zombies'])for(const v of a[k]||[])v.square=m.swap?v.square===m.from?m.to:v.square===m.to?m.from:v.square:v.square===m.from?land:m.push&&v.square===m.exit?m.to:v.square
}
export function eliminate(a,side,why,more){
 setTable(a.mode);if(a.portals?.some(p=>p.inf))a.portals=a.portals.filter(p=>!p.inf);joinSides(a)
 if(!a.alive.includes(side))return
 for(const s in a.board)if(a.board[s][0]===side)delete a.board[s]
 a.alive=a.alive.filter(c=>c!==side);a.hands[side]=[];a.out=[...a.out,{side,why,n:++a.n,...more}]
 for(const k of ['holes','portals','armor','ghosts','ice','decoys','zombies','medics','policies'])if(a[k])a[k]=a[k].filter(v=>v.side!==side)
 a.bombs=(a.bombs||[]).filter(b=>b.ground||a.board[b.square])
 a.shield=(a.shield||[]).filter(c=>c!==side)
 if(a.veil?.side===side)delete a.veil
 delete a.undo
 for(const k of ['rule','offer','bets','drawn'])if(a[k])a[k]={...a[k],[side]:undefined}
 if(a.alive.every(c=>kin(c,a.alive[0]))){a.end={winner:a.alive[0],...(a.mode?{team:SIDES.filter(c=>kin(c,a.alive[0]))}:{})};delete a.market;delete a.due;return}
 if(a.market?.draft)unseat(a,side)
 else if(a.market){if(a.market.bids)delete a.market.bids[side];if(a.alive.every(c=>a.market.out[c]))a.market.lot!=null?hammer(a):pack(a)}
 if(a.turn===side)pass(a,side)
}
const perish=(a,s,p)=>{forget(a,s);a.fallen={...a.fallen,[p[0]]:s};const bet=a.bets?.[p[0]]?.active;if(bet?.kind==='clean')bet.lost=true}
const reap=(a,side,type)=>{earn(a,side,BOUNTY[type]);a.boon={n:++a.n,side,coins:BOUNTY[type]}}
const joinSides=a=>tie3(a.mod,a.holes?.some(h=>h.edge)?a.edge:0)
// Joined sides may never hand a king to whoever plays next.
const bare=(a,next)=>a.alive.some(c=>{const k=!kin(c,next)&&kingOf(a.board,c);return k&&attacked(a.board,table(a,next).walls,k,[next])})
function settleSides(a){joinSides(a)}
// The wheel: something new for the whole table. If Infinite would hand over a king, it turns again a move later.
function wheel(a,next){
 const n=rounds(a),was=a.mod,from=(a.mods||[]).filter(id=>!has(was,id)).sort(()=>Math.random()-.5);if(a.bare||!from.length||a.spun===n||!a.owed&&agenda(n)!=='mod')return
 a.spun=n
 for(const id of from){a.mod={n:a.n+1,id,all:[...held(was),id]};joinSides(a);if(id!==INFINITE||!bare(a,next)){a.n++;delete a.owed;return}}
 a.mod=was;a.owed=true;joinSides(a)
}
// The dead walk after their master's move. What they eat of the others gets up as his.
function shamble(a,side){
 if(a.alive.includes(side))for(const z of (a.zombies||[]).filter(z=>z.side===side)){
  const from=z.square,p=a.board[from];if(p?.[0]!==side)continue
  // Three moves long he holds together. Only where he covers a check on his own king he has to stay a little longer.
  z.left??=ROT
  if(z.left<1){
   const bd={...a.board};delete bd[from];const k=kingOf(bd,side)
   if(k&&!attacked(bd,table(a,side).walls,k,a.alive.filter(c=>!kin(c,side)))){a.board=bd;perish(a,from,p);a.home=a.home.filter(s=>s!==from);a.bombs=(a.bombs||[]).filter(b=>b.ground||b.square!==from);a.dust={n:++a.n,square:from,piece:p};continue}
  }else z.left--
  if((a.ice||[]).some(v=>v.square===from))continue
  const foes=a.alive.filter(c=>!kin(c,side)),list=prowl(a,from).map(to=>{
   const bd={...a.board},prey=bd[to],fake=(a.decoys||[]).some(d=>d.square===to),o={to,prey,fake};delete bd[from];bd[to]=side+(p[1]==='p'&&made(side,to)?'q':p[1])
   if(prey&&!kin(prey[0],side)&&!fake){let t=prey[1],s=from;if(t==='p'&&made(side,s))t='q';if(t==='p'&&depth(side,s)<2)s=ALL.find(q=>!bd[q]&&!(a.holes||[]).some(h=>h.square===q)&&depth(side,q)===2&&(side==='r'||side==='y'?q[0]===from[0]:xy(q)[1]===xy(from)[1]));if(s){bd[s]=side+t;o.rise={square:s,type:t}}}
   return {...o,bd}
  }).filter(o=>{const k=kingOf(o.bd,side);return k&&!attacked(o.bd,table(a,side).walls,k,foes)})
  if(!list.length)continue
  const food=list.filter(o=>o.prey).flatMap(o=>kin(o.prey[0],side)?[o]:[o,o,o]),o=any(food.length&&Math.random()<.7?food:list),trap=(a.decoys||[]).some(d=>d.square===o.to&&d.trap&&!kin(d.side,side))
  if(o.prey&&!o.fake)perish(a,o.to,o.prey);a.decoys=(a.decoys||[]).filter(d=>d.square!==o.to).map(d=>d.square===from?{...d,square:o.to}:d);a.bombs=(a.bombs||[]).filter(b=>b.ground||b.square!==o.to)
  a.board=o.bd;a.home=a.home.filter(s=>s!==from&&s!==o.to);z.square=o.to
  for(const v of [...(a.armor||[]),...(a.ghosts||[]),...a.bombs.filter(b=>!b.ground)])if(v.square===from)v.square=o.to
  if(trap)a.bombs.push({square:o.to,fuse:0,by:side,ground:true})
  if(o.prey){a.still=0;if(!o.fake&&!kin(o.prey[0],side)&&has(a.mod,MONEY))reap(a,side,o.prey[1])}
  a.lurch={n:++a.n,from,to:o.to,piece:p,color:side,prey:o.prey,rise:o.rise}
 }
}
// The edge of the board falls away. Kings jump inwards, everything else on it is lost. Not while that would leave a king open to whoever plays next.
export const rounds=a=>Math.min(...a.alive.map(c=>a.turns?.[c]||0))
function crumble(a,next){
 if(a.bare)return
 const k=Math.max(a.edge||0,sinks(rounds(a)));if(!k)return
 tie3(a.mod,k);const ring=ALL.filter(s=>shore(s)<=k);if(ring.every(s=>a.holes?.some(h=>h.square===s&&h.edge))&&!ring.some(s=>a.board[s]))return
 const walls=new Set([...(a.holes||[]).map(h=>h.square),...ring]),bd={...a.board},gone=[],kings=[];walls.duds=new Set((a.decoys||[]).map(d=>d.square))
 for(const s of ring)if(bd[s]&&bd[s][1]!=='k'){gone.push({square:s,piece:bd[s]});delete bd[s]}
 for(const c of [...a.alive.filter(c=>c!==next),next]){
  const from=kingOf(bd,c);if(!from||!ring.includes(from))continue
  const [x,y]=xy(from),far=s=>{const [u,v]=xy(s);return Math.max(Math.abs(u-x),Math.abs(v-y))},foes=a.alive.filter(f=>!kin(f,c)),bare={...bd};delete bare[from]
  const free=ALL.filter(s=>!walls.has(s)&&(!bd[s]||bd[s][0]===c)).sort((p,q)=>!!bd[p]-!!bd[q]||far(p)-far(q)),fits=l=>free.find(s=>{const t={...bare,[s]:c+'k'};return !attacked(t,walls,s,l)}),to=fits(foes)||fits(kin(c,next)?[]:[next]);if(!to)return
  if(bd[to])gone.push({square:to,piece:bd[to]});delete bd[from];bd[to]=c+'k';kings.push({from,to})
 }
 if(a.alive.some(c=>{const q=!kin(c,next)&&kingOf(bd,c);return q&&attacked(bd,walls,q,[next])}))return
 // Whoever already stands on what is now the last row has made it.
 for(const s in bd)if(bd[s][1]==='p'&&bd[s][0]==='r'&&made('r',s))bd[s]='rq'
 a.board=bd;a.edge=k;a.fall={n:++a.n,gone,kings};const lost=s=>ring.includes(s)||gone.some(g=>g.square===s)
 for(const g of gone){forget(a,g.square);a.fallen={...a.fallen,[g.piece[0]]:g.square};const bet=a.bets?.[g.piece[0]]?.active;if(bet?.kind==='clean')bet.lost=true}
 for(const {from} of kings)forget(a,from)
 a.decoys=(a.decoys||[]).filter(d=>!lost(d.square));a.bombs=(a.bombs||[]).filter(b=>!lost(b.square));a.portals=(a.portals||[]).filter(p=>!p.squares.some(s=>ring.includes(s)));a.home=(a.home||[]).filter(s=>!ring.includes(s));a.ep={}
 a.holes=[...(a.holes||[]).filter(h=>!ring.includes(h.square)),...ring.map(square=>({square,side:'edge',edge:true,left:1}))]
}
// When only one side still has men and everybody else is down to his king, the cards, the money and the tricks are put away.
export const house={strip:true,draft:true}
// The same table with the cards still on it, waiting to be picked.
export const drafted=a=>house.draft?spread(a,snake(SIDES),pool(a)):a
const lonely=a=>{if(!house.strip)return false;const armed=a.alive.filter(c=>Object.keys(a.board).some(s=>a.board[s][0]===c&&a.board[s][1]!=='k'&&!(a.decoys||[]).some(d=>d.square===s)));return !armed.length||armed.every(c=>kin(c,armed[0]))&&a.alive.some(c=>!kin(c,armed[0]))}
function strip(a){
 a.board={...a.board};for(const d of a.decoys||[])delete a.board[d.square]
 for(const k of ['mod','ice','armor','ghosts','portals','shield','veil','rule','offer','market','drawn','undo','due','full','extra','bonus','encore','sleep','run','owed','shrunk','clear','prior','past','spare','medics','policies','dead'])delete a[k]
 a.holes=(a.holes||[]).filter(h=>h.edge);a.decoys=[];a.bombs=[];a.zombies=[];for(const c of SIDES)a.hands[c]=[];a.bets={};a.bare=true;joinSides(a)
}
// Whether he has anything to play. Ice alone may never end a game: it cracks when nothing else can move.
function able(a,c){
 // Blind, and what he remembers leaves him nothing to try: then he sees again.
 if(dim(a,c)&&!plain(glimpse(a,c),c).length)a.clear={...a.clear,[c]:++a.n}
 if(plain(a,c).length||rescue(a,c))return true
 if(!(a.ice||[]).some(v=>v.side===c))return false
 a.ice=a.ice.filter(v=>v.side!==c);return plain(a,c).length>0
}
// Checkmate. The boss gets up again as long as he has a heart left. Answers whether somebody left the table.
function doom(a,c){
 const at=kingOf(a.board,c),walls=table(a,c).walls,foes=a.alive.filter(f=>!kin(f,c)&&attacked(a.board,walls,at,[f])),by=foes.includes(a.last?.color)?a.last.color:foes[0]
 deed(a,by,'eat')
 if(c==='r'&&a.hearts>1){a.board={...a.board};delete a.board[at];forget(a,at);revive(a,by);return false}
 a.fallen={...a.fallen,[c]:at};eliminate(a,c,'mate',{by,at});return true
}
// The turn never rests with somebody who has nothing left to play.
function rouse(a){
 if(!a.end&&!a.bare&&lonely(a))strip(a)
 if(a.end||a.market||a.full||a.encore||a.drawn?.[a.turn]!=null)return
 const c=a.turn;if(!able(a,c)&&!(inCheck(a,c)&&(doom(a,c)||able(a,c))))pass(a,c)
}
// The first thing in his hand that gets a king out of check: cards for a move, a spell, or two spells in a row.
export function rescue(a,side,deep=2,until=Date.now()+400){
 const hand=a.hands[side].map(look)
 const walk=slots=>{
  for(const i of extensions(hand,slots)){
   if(!slots.length&&isSpell(hand[i]))continue
   const next=[...slots,i],m=moves(a,side,next.map(k=>hand[k]))[0],o=m?{slots:next,move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}}:walk(next);if(o)return o
  }
 }
 const moved=walk([]);if(moved)return moved
 const casts=[],hopeless=[FEINT,FEIGN,MEDIC,INSURE,COIN,FAKE,PEEK,TIMER,YOINK,SABOTAGE]
 hand.forEach((id,i)=>{
  if(!isSpell(id)||hopeless.includes(id)||hand.indexOf(id)<i&&!hand.some((v,k)=>k!==i&&duo([id,v])))return
  if(id===NOPE){if(a.undo&&!kin(a.undo.color,side))casts.push({use:i});return}
  for(const more of [[],...hand.map((_,k)=>[k]).filter(([k])=>k!==i)]){
   const ids=[id,...more.map(k=>hand[k])];if(more.length&&duo(ids)?.[0]!==id||!castable(a,side,ids))continue
   const base={use:i,...(more.length?{boost:more}:{})}
   if(spans(id))for(const x of aims(a,side,id))for(const y of aims(a,side,id,x))casts.push({...base,squares:[x,y]})
   else if(aimed(id))for(const square of targets(a,side,ids))casts.push({...base,square})
   else casts.push(base)
  }
 })
 // Each is tried on a copy of the table.
 const {undo,...rest}=a,later=[]
 for(const body of casts){
  if(Date.now()>until)return body
  const t=structuredClone(hand[body.use]===NOPE?a:rest);t.probe=true;t.hands[side]=[...hand]
  if(under(t.rule?.[side],BLIND))t.clear={...t.clear,[side]:1}
  if(attempt(t,side,body))continue
  if(t.passed||t.turn!==side){if(!inCheck(t,side))return body;continue}
  if(plain(t,side).length)return body
  if(deep>1&&t.hands[side].length)later.push([body,t])
 }
 for(const [body,t] of later)if(rescue(t,side,deep-1,until))return body
}
// The turn goes round to the next player who is still in.
function pass(a,side){
 if(a.probe){a.passed=true;return}
 delete a.extra;delete a.bonus;delete a.encore;delete a.run;delete a.full;delete a.due
 shamble(a,side)
 if(a.alive.includes(side))for(const p of a.policies||[])if(p.side===side)p.age++
 let healed=false
 delete a.shrunk;if(a.clear)a.clear={...a.clear,[side]:undefined}
 if(a.alive.includes(side)){
  if(a.drawn?.[side]!=null)lay(a,side,-1)
  a.prior={...a.prior,[side]:{board:a.board,decoys:structuredClone(a.decoys),ghosts:structuredClone(a.ghosts)}}
  const fee=Math.min(a.coins?.[side]||0,dues(a,side));if(fee){earn(a,side,-fee);a.toll={n:++a.n,side,fee}}
  const bet=a.bets?.[side]?.active;if(bet&&--bet.left<=0){if(bet.kind==='clean'&&bet.done)settle(a,side,!bet.lost);else settle(a,side,false)}
  a.turns={...a.turns,[side]:(a.turns?.[side]||0)+1};a.spins={...a.spins,[side]:0};a.offer={...a.offer,[side]:undefined}
  {const b=under(a.rule?.[side],BLIND);if(b?.fresh)delete b.fresh;else if(b&&--b.turns<=0){const {also,...first}=a.rule[side];a.rule={...a.rule,[side]:first.id!==BLIND?first:also?{...also,left:first.left,seed:first.seed}:undefined}}}
  if(a.rule?.[side]&&--a.rule[side].left<=0)a.rule={...a.rule,[side]:undefined}
 }
 for(const b of a.bombs||[]){if(b.potato){if(b.by===side)b.fuse=b.moved?2:b.fuse-1}else if((b.of&&a.alive.includes(b.of)?b.of:a.alive.includes(b.by)?b.by:side)===side)b.fuse--;delete b.moved}
 a.bombs=(a.bombs||[]).filter(b=>!b.potato||under(a.rule?.[b.by],POTATO))
 a.ice=(a.ice||[]).filter(v=>v.side!==side||v.hold&&v.hold--)
 if(a.still>=200||a.alive.every(c=>Object.values(a.board).filter(p=>p[0]===c).length===1)){a.end={draw:true};return}
 for(let i=0,at=SIDES.indexOf(side);i<SIDES.length;i++){
  at=(at+1)%SIDES.length;const c=SIDES[at];if(!a.alive.includes(c))continue
  // Two tails cost him this turn as well.
  if(a.sleep===c){delete a.sleep;if(!inCheck(a,c))continue}
  crumble(a,c);settleSides(a);wheel(a,c)
  {const due=(a.bombs||[]).filter(b=>b.fuse<=0).map(b=>b.square);if(due.length)explode(a,due,c)}
  if(!healed&&a.alive.includes(side)){healed=true;heal(a,side,c)}
  a.turn=c;a.ply++
  a.shield=(a.shield||[]).filter(v=>v!==c)
  a.armor=(a.armor||[]).filter(v=>v.side!==c||v.hold&&v.hold--)
  for(const k of ['holes','portals','ghosts'])a[k]=(a[k]||[]).filter(v=>v.side!==c||--v.left>0)
  if(a.veil?.side===c&&--a.veil.left<=0)delete a.veil
  if(a.ep)delete a.ep[c]
  rise(a,c)
  if(a.hands[c].length>=FULL)a.full=true;else draw(a,c)
  ready(a,c);spin(a,c)
  if(a.full)return
  // Mated, or passed over because he cannot move at all.
  if(able(a,c)||inCheck(a,c)&&(doom(a,c)||able(a,c)))return
  delete a.full
 }
 a.end={draw:true}
}
// What waits for a player at the start of his turn: new bets, every fifth time a rule, and a fuse if he asked for one.
function ready(a,c){
 if(a.bare)return
 if(!a.bets?.[c]?.active)a.bets={...a.bets,[c]:{choices:promises(a,c)}}
 const n=a.turns?.[c]||0;if(n&&agenda(n,!!a.mods?.length)==='rule'&&a.offered?.[c]!==n&&!a.rule?.[c]){a.offered={...a.offered,[c]:n};a.offer={...a.offer,[c]:propose(a,c)}}
 if(under(a.rule?.[c],BULLET))a.due=Date.now()+HURRY
 visit(a)
}
function nope(a,side){
 const {color,slots,was}=a.undo,mine=a.hands[side].findIndex(v=>look(v)===NOPE),now={n:a.n,ply:a.ply}
 const before=keep(a),hand=was.hands[color].filter((_,i)=>!slots.includes(i))
 for(const k of Object.keys(a))delete a[k]
 Object.assign(a,structuredClone(was),{n:now.n,ply:now.ply+1})
 a.hands[color]=hand;if(a.due)a.due=Date.now()+HURRY
 settleSides(a)
 const i=a.hands[side].findIndex(v=>look(v)===NOPE);if(i>=0)a.hands[side].splice(i,1)
 event(a,NOPE,side,{victim:color})
 a.undo={color:side,slots:[mine],was:before}
}
const spooked=(a,g)=>{a.ghosts=a.ghosts.filter(v=>v!==g);event(a,GHOST,g.side,{bump:g.square})}
// What a player sees: no hidden pawns of the others.
// Whoever agreed to be blind sees the table as he left it, until he has made his own move.
const dim=(a,side)=>a.turn===side&&!!under(a.rule?.[side],BLIND)&&!under(a.rule[side],BLIND).fresh&&!!a.prior?.[side]&&!a.clear?.[side]
const glimpse=(a,side)=>{if(dim(a,side)){const old=a.prior[side],board={...old.board};for(const g of old.ghosts||[])if(!kin(g.side,side))delete board[g.square];return {...a,board,decoys:old.decoys,duds:undefined}}const hidden=(a.ghosts||[]).filter(g=>!kin(g.side,side));if(!hidden.length)return a;const board={...a.board};hidden.forEach(g=>delete board[g.square]);return {...a,board}}
export function play(a,side,body){
 setTable(a.mode);if(a.portals?.some(p=>p.inf))a.portals=a.portals.filter(p=>!p.inf);joinSides(a)
 const dark=!a.end&&dim(a,side),verdict=dark||a.end||a.market||a.turn!==side?null:body.move?appraise(a,side,body):body.use!=null&&!isFake(a.hands[side][body.use])?rateCast(a,side,body):null,was=a.last,threw=a.cast?.n,error=attempt(a,side,body)
 if(!error&&verdict){a.acc=book(a.acc,side,verdict.score,verdict.weight);if(body.move){if(a.last&&a.last!==was)a.last.grade=verdict.grade}else if(a.cast&&a.cast.n!==threw&&!a.cast.bump&&!a.cast.fizz)a.cast.grade=verdict.grade}
 // A spell or a burnt card may have been the last thing he could still do.
 if(!error)rouse(a)
 // What he tried cannot be done any more, and now he sees why.
 if(error&&dark&&(error==='Invalid move'||body.use!=null)){a.clear={...a.clear,[side]:++a.n};return}
 return error
}
// Cardsman's opinion of a card at a big table: what his best move is worth after it, next to the same card on other targets and to keeping it.
function rateCast(a,side,body){
 try{
  const hand=a.hands[side].map(look),more=[body.boost??[]].flat(),ids=[body.use,...more].map(i=>hand[i]),id=ids[0];if(id===NOPE||id===COIN)return null
  const top=t=>{const c=table(t,side),l=plain(t,side).slice(0,60);return l.length?Math.max(...l.map(m=>judge(t,side,m,c,true)))*100:-3000},men=t=>Object.entries(t.board).reduce((n,[s,p])=>n+((t.decoys||[]).some(d=>d.square===s)?0:({p:100,n:320,b:335,r:500,q:950,k:0}[p[1]])*(kin(p[0],side)?1:-1)),0)
  const now=men(a),keepIt=top(a),price=ids.reduce((n,v)=>n+cardWorth(v)*.45,0),{undo,...rest}=a,began=Date.now()
  if(!plain(a,side).length)return {score:100,grade:'Best'}
  // These are judged, not calculated.
  const side2={[YOINK]:90,[SABOTAGE]:60,[FAKE]:45,[PEEK]:35,[TIMER]:35,[GHOST]:45,[MIRROR]:60,[ZOMBIE]:55,[FEINT]:30,[FEIGN]:55,[MEDIC]:120,[INSURE]:25,[BOMB]:0}
  const worth=b=>{
   const t=structuredClone(rest);t.probe=true;t.hands[side]=[...hand];if(attempt(t,side,b))return null;if(t.passed)return men(t)-now+60-price
   if(id===BOMB&&!more.length){const [x,y]=xy(b.square);return keepIt+Object.entries(a.board).reduce((n,[s,p])=>{const [u,v]=xy(s);return Math.max(Math.abs(u-x),Math.abs(v-y))<2&&p[1]!=='k'?n+({p:100,n:320,b:335,r:500,q:950}[p[1]])*(kin(p[0],side)?-.3:.3):n},0)-price}
   return id in side2?keepIt+side2[id]-price*.4:men(t)-now+top(t)-price
  }
  const mine=worth(body);if(mine==null)return null;let best=Math.max(mine,keepIt)
  if(aimed(id)&&!spans(id))for(const square of targets(a,side,ids).sort(()=>Math.random()-.5)){if(Date.now()-began>110)break;if(square!==body.square)best=Math.max(best,worth({...body,square})??best)}
  return {score:mark(best,mine),weight:.7*stakes(best),grade:call(best,mine,{second:keepIt})}
 }catch(e){console.error('Cardsman stumbled',e?.message);return null}
}
// Cardsman's opinion of a move at a big table.
function appraise(a,side,body){
 try{
  const c=table(a,side),hand=a.hands[side].map(look),ids=(body.slots||[]).map(i=>hand[i]),fits=m=>m.from===body.move.from&&m.to===body.move.to&&m.promotion===body.move.promotion&&(body.move.exit===undefined||m.exit===body.move.exit),price=l=>l.reduce((n,id)=>n+cardWorth(id)*.6,0)
  const value=(m,l)=>judge(a,side,m,c,true)*100-price(l)+(has(a.mod,MONEY)?eaten(a.board,m).reduce((n,s)=>n+(kin(a.board[s][0],side)?0:BOUNTY[a.board[s][1]]||0),0):0),list=plain(a,side).map(m=>value(m,[])),mine=moves(a,side,ids).find(fits);if(!mine)return null;if(list.length<2)return {score:100,weight:0,grade:'Forced'}
  const own=value(mine,ids),best=Math.max(own,...list),score=mark(best,own);const two=Math.max(-30000,...list.filter(v=>v<own-1e-6||list.filter(x=>x===own).length>1&&v===own));return {score,weight:stakes(best),grade:call(best,own,{second:two,taken:eaten(a.board,mine).length>0})}
 }catch(e){console.error('Cardsman stumbled',e?.message);return null}
}
function attempt(a,side,body){
 if(a.end)return 'Game finished'
 if(!a.alive.includes(side))return 'You are out'
 if(a.bare&&!body.move)return 'Only moves now'
 if(a.market)return haggle(a,side,body)
 const held=a.hands[side],hand=held.map(look)
 if(body.use!=null&&hand[body.use]===NOPE){
  if(isFake(held[body.use]))return fizz(a,side,[body.use])
  if(!usable(a,side,NOPE))return 'Nothing to cancel'
  nope(a,side);return
 }
 if(body.place!=null)return lay(a,side,body.place)
 if(body.reroll){const e=lift(a,side);if(!e&&a.undo&&a.undo.color!==side)delete a.undo;return e}
 if(a.turn!==side)return 'Wait for your turn'
 if(a.drawn?.[side]!=null)return 'Place the card first'
 if(body.rule!=null)return answer(a,side,body.rule===true)
 if(body.bet!=null){
  const pick=a.bets?.[side]?.choices?.[body.bet];if(!pick||a.bets[side].active)return 'No bet to place'
  if(!STAKES.includes(body.stake))return 'Choose a stake'
  if((a.coins?.[side]||0)<body.stake)return 'Not enough bishoops'
  earn(a,side,-body.stake);a.bets={...a.bets,[side]:{active:{...pick,stake:body.stake,left:RUN,done:0}}};return
 }
 if(body.discard!=null){
  if(!a.full||!Number.isInteger(body.discard)||hand[body.discard]===undefined)return 'Invalid card'
  held.splice(body.discard,1);draw(a,side);earn(a,side,CASH);delete a.full;event(a,-1,side,{slot:body.discard});return
 }
 if(body.skip===true){
  // Paying keeps all five cards. Nothing is drawn, and the next time costs more.
  const price=rollPrice(a.skips?.[side]);if(!a.full)return 'Invalid card'
  if((a.coins?.[side]||0)<price)return 'Not enough bishoops'
  earn(a,side,-price);a.skips={...a.skips,[side]:(a.skips?.[side]||0)+1};delete a.full;return
 }
 if(a.full)return 'Sacrifice a card'
 const acted=()=>{if(a.undo&&a.undo.color!==side)delete a.undo}
 if(body.use!=null)return cast(a,side,body,held,hand,acted)
 const slots=body.slots??[],{move}=body
 if(!Array.isArray(slots)||slots.length>hand.length||new Set(slots).size!==slots.length||slots.some(i=>!Number.isInteger(i)||hand[i]===undefined))return 'Invalid cards'
 if(slots.some(i=>isFake(held[i])))return fizz(a,side,slots.filter(i=>isFake(held[i])).slice(0,1))
 const ids=slots.map(i=>hand[i]),same=x=>x.from===move?.from&&x.to===move?.to&&x.promotion===move?.promotion&&(move?.exit===undefined||x.exit===move.exit)
 let m=moves(a,side,ids).find(same)
 if(!m){
  // It looked fine to him, but somebody he cannot see is in the way.
  const seen=glimpse(a,side)
  if(!dim(a,side)&&seen!==a&&moves(seen,side,ids).some(same)){spooked(a,a.ghosts.find(g=>!kin(g.side,side)));return}
  return 'Invalid move'
 }
 acted()
 if(under(a.rule?.[side],DRUNK)&&Math.random()<.2)m=stumble(a,side,m)||m
 if(ids.length){a.undo={color:side,slots,was:keep(a)};a.played={...a.played,[side]:{id:ids.at(-1),n:++a.n}}}
 if(!a.bonus)a.past={...a.past,[side]:{zombies:structuredClone(a.zombies),decoys:structuredClone(a.decoys),board:a.board,home:a.home,alive:a.alive.length}}
 const bd=a.board,p=bd[m.from],lost=eaten(bd,m),prey=lost.map(s=>bd[s]),land=m.exit||m.to
 for(const s of lost)a.fallen={...a.fallen,[bd[s][0]]:s}
 for(const s of lost)if(!kin(bd[s][0],side)&&!(a.decoys||[]).some(d=>d.square===s))bury(a,s,bd[s])
 a.last={seam:seam3(bd,table(a,side).walls,m)||undefined,n:++a.n,from:m.from,to:m.to,exit:m.exit,gate:m.gate,push:m.push,victim:m.victim,back:m.bounce,snipe:m.snipe,yeet:m.yeet,decoy:lost.some(q=>a.decoys?.some(d=>d.square===q))||undefined,drunk:m.drunk,swap:m.swap,rook:m.rook,mask:m.mask,promotion:m.promotion,defender:prey[0],second:prey[1],piece:p,color:side,ids}
 a.board=resolve(bd,m);a.home=a.home.filter(s=>s!==m.from&&s!==m.to&&s!==m.rook?.from||m.bounce&&s===m.from)
 follow(a,m,lost)
 {
  let caught;[a.decoys,caught]=haul(a.decoys,m,land,lost);a.bombs=haul(a.bombs,m,land,lost)[0];a.policies=haul(a.policies,m,land,lost)[0]
  // The fake queen was a trap: she goes off in the taker's face.
  for(const d of caught)if(d.trap)a.bombs.push({square:m.bounce?d.square:land,fuse:0,by:d.side,ground:true})
 }
 if(m.swap&&ids.includes(SWAP)&&a.run?.includes(ARMOR))for(const square of [m.from,m.to])if(!(a.armor||[]).some(v=>v.square===square))a.armor=[...(a.armor||[]),{square,side}]
 if(m.rush)a.ep={...a.ep,[side]:{at:m.rush,pawn:m.to}}
 a.still=lost.length||p[1]==='p'?0:a.still+1
 a.trace={...a.trace,[side]:{t:p[1],n:a.n}}
 a.hands[side]=held.filter((_,i)=>!slots.includes(i))
 // A ghost may walk unseen. Anything louder gives it away.
 const ghost=(a.ghosts||[]).find(g=>g.side===side&&(g.square===land||m.swap&&g.square===m.from))
 if(ghost){if(m.swap||m.bounce||lost.length||m.promotion)a.ghosts=a.ghosts.filter(g=>g!==ghost);else if(ghost.square===land)a.last.veiled=true}
 if(m.friendly){draw(a,side);draw(a,side)}
 if(m.swap&&ids.includes(PRESIDENT)&&a.run?.includes(GOLDEN))a.armor=[...(a.armor||[]),{square:m.from,side}]
 const taken=a.last.decoy?[]:prey.filter(v=>!kin(v[0],side)),tired=under(a.rule?.[side],TIRED);if(tired)tired.square=m.bounce?m.from:land
 if(ids.length)deed(a,side,'cards',undefined,ids.length)
 for(const v of taken){
  deed(a,side,'take',v[1]);for(const k of ['two','three','clean'])deed(a,side,k);
  const his=a.bets?.[v[0]]?.active;if(his?.kind==='clean')his.lost=true
  const grudge=under(a.rule?.[v[0]],PACIFIST);if(grudge)grudge.avenge=land
 }
 if(m.promotion)deed(a,side,'promo')
 if(a.alive.some(f=>{const k=!kin(f,side)&&kingOf(a.board,f);return k&&attacked(a.board,table(a,side).walls,k,[side])})){deed(a,side,'check');deed(a,side,'twice');if(taken.length)deed(a,side,'snap');if(has(a.mod,CHECKS)){draw(a,side);draw(a,side);a.boon={n:++a.n,side,cards:2}}}
 if(has(a.mod,MONEY))for(const v of taken)if(BOUNTY[v[1]])reap(a,side,v[1])
 if(taken.length&&under(a.rule?.[side],BUTTER)&&a.hands[side].length){const slot=Math.floor(Math.random()*a.hands[side].length);a.slip={n:++a.n,side,slot};a.hands[side].splice(slot,1)}
 const again=a.encore;delete a.encore
 if(volley(ids)){a.encore=a.bonus=true;if(plain(a,side).length&&plain(glimpse(a,side),side).length){a.ply++;if(a.due)a.due=Date.now()+HURRY;return}delete a.encore;delete a.bonus}
 if(a.extra){a.extra=Number(a.extra)-1;if(!(a.extra>0))delete a.extra;a.bonus=true;if(plain(a,side).length){a.ply++;spin(a,side);return}}
 pass(a,side)
}
function fizz(a,side,slots){const id=look(a.hands[side][slots[0]]);a.hands[side]=a.hands[side].filter((_,i)=>!slots.includes(i));event(a,FAKE,side,{fizz:true,card:id})}
function cast(a,side,body,held,hand,acted){
 const i=body.use,id=hand[i],{square,squares}=body,more=[body.boost??[]].flat(),all=[i,...more],ids=all.map(k=>hand[k]),twin=more.length>0,is=(x,y)=>twin&&ids.length===2&&ids[0]===x&&ids[1]===y
 if(!Number.isInteger(i)||id===undefined||!isSpell(id)||a.encore)return 'Invalid card'
 if(isFake(held[i]))return fizz(a,side,[i])
 if(twin&&(new Set(all).size!==all.length||all.some(k=>!Number.isInteger(k)||hand[k]===undefined)||duo(ids)?.[0]!==id))return 'Invalid cards'
 if(twin&&more.some(k=>isFake(held[k])))return fizz(a,side,[more.find(k=>isFake(held[k]))])
 const fits=t=>castable(t,side,ids)
 if(!fits(a)){
  // Fine as far as he can see: somebody hidden is in the way, and now he shows.
  const seen=glimpse(a,side);if(seen!==a&&!dim(a,side)&&fits(seen)){spooked(a,a.ghosts.find(g=>!kin(g.side,side)));return}
  return 'Invalid card'
 }
 if(aimed(id)){
  const want=spans(id)?squares:[square],spots=id===PORTAL?aims(a,side,HOLE):id===FEINT?[...aims(a,side,FEINT),...aims(a,side,FEINT,want?.[0])]:targets(a,side,ids)
  if(!Array.isArray(want)||want.length!==(spans(id)?2:1)||want[0]===want[1])return 'Choose a square'
  const ghost=(a.ghosts||[]).find(g=>!kin(g.side,side)&&(want.includes(g.square)||id===PORTAL&&between(...want)?.includes(g.square)))
  if(ghost&&(id===PORTAL||id===HOLE||id===WALL)){spooked(a,ghost);return}
  if(want.some(q=>!spots.includes(q))){
   // It looked fine to him: somebody he cannot see is in the way.
   const seen=glimpse(a,side),hid=(a.ghosts||[]).find(g=>!kin(g.side,side))
   if(hid&&!dim(a,side)&&(id===FEINT?aims(seen,side,FEINT,want[0]).includes(want[1]):want.every(q=>(id===PORTAL?aims(seen,side,HOLE):targets(seen,side,ids)).includes(q)))){spooked(a,hid);return}
   return 'Choose a square'
  }
  if(id===FEINT&&!aims(a,side,FEINT,want[0]).includes(want[1]))return 'Invalid move'
  if(id===MEDIC&&!missing(a,side).includes(body.piece||'-'))return 'Choose a piece'
  if(id===WALL&&!aims(a,side,WALL,want[0]).includes(want[1]))return 'Choose a square in line'
  if(id===PORTAL&&!between(...want)?.every(q=>!a.board[q]))return 'Choose a square in line'
 }
 const pick=body.pick,foe=pick?.side
 if(chooses(id)&&(!a.alive.includes(foe)||kin(foe,side)||!Number.isInteger(pick.slot)||a.hands[foe][pick.slot]===undefined))return 'Choose a card'
 acted()
 const seenLast=a.cast?.silent?a.cast.color===side?a.cast.before:{...a.cast,before:undefined}:a.cast
 a.undo={color:side,slots:all,was:keep(a)}
 const copy=mirrored(a,side)
 a.hands[side]=held.filter((_,k)=>!all.includes(k))
 const quiet=is(YOINK,FAKE)||is(GHOST,BOMB)||undefined
 event(a,id,side,{with:twin?ids.slice(1):undefined,quiet})
 deed(a,side,'cards',undefined,all.length)
 if(!secret(id)&&!quiet&&id!==MIRROR)a.played={...a.played,[side]:{id,n:a.n}}
 const theirs=foe&&a.hands[foe],put=(k,v)=>{a[k]=[...(a[k]||[]),v]}
 if(id===MIRROR){a.cast.card=copy;a.hands[side].push(copy)}
 if(id===FAKE){a.cast.foe=foe;const real=theirs.flatMap((v,k)=>isFake(v)?[]:[k]).sort(()=>Math.random()-.5);for(const k of real.slice(0,is(FAKE,FAKE)?2:1))theirs[k]+=100}
 if(id===FROZEN){put('ice',{square,side:a.board[square][0],by:side});a.cast.square=square}
 if(id===GHOST){put('ghosts',{square,side,left:3});a.cast.square=square;if(is(GHOST,BOMB))put('bombs',{square,fuse:3,by:side,hidden:true})}
 if(id===ARMOR){put('armor',{square,side});a.cast.square=square}
 if(id===HOLE){for(const q of is(HOLE,HOLE)?quad(square):[square])put('holes',{square:q,side,left:3});a.cast.square=square}
 if(id===PORTAL){put('portals',{squares:[...squares],side,left:3});a.cast.squares=[...squares];a.cast.square=squares[0];if(is(PORTAL,BOMB))put('bombs',{square:squares[1],fuse:2,by:side,ground:true})}
 if(id===WALL){for(const q of squares)put('holes',{square:q,side,left:3,wall:true});a.cast.squares=[...squares];a.cast.square=squares[0]}
 if(id===ZOMBIE){put('zombies',{square,side,left:ROT});a.cast.square=square}
 if(id===LIGHTNING){
  const p=a.board[square],decoy=(a.decoys||[]).some(d=>d.square===square);a.board={...a.board};delete a.board[square];Object.assign(a.cast,{square,was:p});a.home=a.home.filter(s=>s!==square)
  if(decoy)a.decoys=a.decoys.filter(d=>d.square!==square);else{bury(a,square,p);perish(a,square,p)}
  a.bombs=(a.bombs||[]).filter(b=>b.ground||b.square!==square)
  // Whoever stood in front of a king may be struck too. That is a check, and it ends the turn, so the king can answer it.
  const was={...a.board,[square]:p},open=bd=>a.alive.some(f=>{const k=!kin(f,side)&&kingOf(bd,f);return k&&attacked(bd,table(a,side).walls,k,[side])})
  if(open(a.board)&&!open(was)&&!inCheck(a,side)){
   deed(a,side,'check');deed(a,side,'twice');if(has(a.mod,CHECKS)){draw(a,side);draw(a,side);a.boon={n:++a.n,side,cards:2}}
   a.last=null;pass(a,side);return
  }
 }
 if(id===SHRINK){
  const p=a.board[square],decoy=(a.decoys||[]).some(d=>d.square===square),less={q:'r',r:'b',b:'n',n:'p'}[p[1]];a.board={...a.board,[square]:p[0]+less}
  if(decoy){delete a.board[square];a.decoys=a.decoys.filter(d=>d.square!==square)}else if(less==='p')a.shrunk=true
  a.home=a.home.filter(s=>s!==square);Object.assign(a.cast,{square,was:p,now:decoy?undefined:less})
 }
 if(id===BOMB){a.cast.square=square;if(is(BOMB,YEET)){if(!explode(a,[square],side))put('bombs',{square,fuse:0,by:side,ground:true})}else put('bombs',{square,fuse:3,by:side,of:a.board[square][0]})}
 if(id===DECOY){
  const queen=queenOf(a,side),fake=q=>put('decoys',{square:q,side,trap:is(DECOY,BOMB)||undefined});a.cast.square=square;a.board={...a.board,[square]:side+'q'}
  if(is(DECOY,GHOST)||is(DECOY,SWAP)){
   // The queen slips away and the fake one takes her place.
   for(const k of ['armor','ghosts','ice','bombs'])for(const v of a[k]||[])if(v.square===queen&&!v.ground)v.square=square
   fake(queen);if(is(DECOY,GHOST))put('ghosts',{square,side,left:3})
  }else{fake(square);if(is(DECOY,DECOY)){const q=any(aims({...a,decoys:[]},side,DECOY));if(q){a.board={...a.board,[q]:side+'q'};fake(q)}}}
 }
 if(id===FEINT){
  // Everybody sees a move. Only he knows that the piece never left. Nobody is told that a card was played.
  const [from,to]=squares,p=a.board[from];delete a.undo;Object.assign(a.cast,{silent:true,before:seenLast,square:from,squares:[from,to]})
  a.past={...a.past,[side]:{zombies:structuredClone(a.zombies),decoys:structuredClone(a.decoys),board:a.board,home:a.home,alive:a.alive.length}}
  a.board={...a.board,[to]:p};put('decoys',{square:to,side,feint:true});put('ghosts',{square:from,side,left:3})
  a.last={n:++a.n,from,to,piece:p,color:side,ids:[]};a.still=p[1]==='p'?0:a.still+1;a.trace={...a.trace,[side]:{t:p[1],n:a.n}};pass(a,side);return
 }
 if(id===FEIGN)a.spare={...a.spare,[side]:is(FEIGN,DOUBLE)?2:1}
 if(id===INSURE){put('policies',{square,side,age:0,times:is(INSURE,DOUBLE)?2:1});a.cast.square=square}
 if(id===MEDIC){Object.assign(a.cast,{square,now:body.piece});if(is(MEDIC,REINFORCE))enter(a,square,side+body.piece,'medic');else put('medics',{square,side,type:body.piece,left:3})}
 if(id===REINFORCE){a.board={...a.board,[square]:side+recruit(ids)};Object.assign(a.cast,{square,now:recruit(ids)})}
 if(id===REBORN){
  const p=a.board[square];a.cast.square=square;a.cast.felled=p
  if(p)bury(a,square,p)
  forget(a,square);if(p)a.fallen={...a.fallen,[p[0]]:square}
  a.decoys=(a.decoys||[]).filter(d=>d.square!==square);a.bombs=(a.bombs||[]).filter(b=>b.square!==square)
  a.board=is(REBORN,DOUBLE)?{...a.board,[square]:side+'r'}:rebirth(a.board,square,side);delete a.fallen[side]
 }
 if(id===YOINK||id===SABOTAGE){const [card]=theirs.splice(pick.slot,1);if(id===YOINK)a.hands[side].push(card);if(is(YOINK,FAKE))theirs.splice(pick.slot,0,100+look(card));Object.assign(a.cast,{foe,slot:pick.slot,card:look(card)})}
 if(id===PEEK){Object.assign(a.cast,{foe,slot:pick.slot});a.peek={n:a.n,side,foe,slot:pick.slot,card:look(theirs[pick.slot])}}
 if(id===TIMER)a.veil={side,left:5}
 if(id===GOLDEN)a.shield=[...(a.shield||[]),side]
 if(id===REDO){
  const {board,home}=a.past[side];a.board=board;a.home=home;a.last=null
  for(const k of ['extra','ice','ghosts','holes','portals','armor','ep','fallen','bonus','bombs'])delete a[k]
  a.decoys=structuredClone(a.past[side].decoys);a.zombies=structuredClone(a.past[side].zombies);a.policies=(a.policies||[]).filter(p=>a.board[p.square]?.[0]===p.side);settleSides(a)
  a.shield=[];delete a.past[side]
 }
 a.run=[...(a.run||[]),id]
 const both=(x,y)=>[x,y].includes(id)&&a.run.includes(x)&&a.run.includes(y),own=k=>(a[k]||[]).filter(v=>v.side===side)
 if(both(PORTAL,HOLE))own('portals').forEach(v=>v.own=true)
 if(both(FROZEN,ARMOR)){(a.ice||[]).forEach(v=>v.hold=1);own('armor').forEach(v=>v.hold=1)}
 if(both(TIMER,GHOST))own('ghosts').forEach(v=>v.left=Math.max(v.left,5))
 if(both(SHRINK,YOINK)&&a.shrunk){draw(a,side);delete a.shrunk}
 if(id===COIN){
  const flips=ids.filter(v=>v===COIN).map(()=>ids.includes(DOUBLE)||Math.random()<.5),heads=flips.filter(Boolean).length
  a.cast.coin=heads?'heads':'tails';if(flips.length>1)a.cast.coins=heads
  if(heads)a.extra=heads;else{if(flips.length>1)a.sleep=side;a.last=null;pass(a,side)}
 }
}
// What each side is short of. A hidden piece is not a lost one.
const lost=a=>Object.fromEntries(SIDES.map(c=>[c,missing(a,c)]))
export function view(a,side){
 setTable(a.mode);if(a.portals?.some(p=>p.inf))a.portals=a.portals.filter(p=>!p.inf);joinSides(a)
 const {acc,zombies,spun,owed,hands,undo,past,ghosts,peek,cast,coins,rule,offer,bets,drawn,news,skips,spins,market,due,decoys,bombs,prior,sleep,shrunk,clear,offered,spare,policies,dead,...rest}={...a,cast:a.cast?.silent&&a.cast.color!==side?a.cast.before:a.cast},seen=glimpse(a,side),dark=dim(a,side),mine=dark||a.last?.veiled&&a.last.color!==side
 const hush=cast&&cast.color!==side&&(secret(cast.id)||cast.quiet)&&!cast.fizz&&!cast.bump
 return {...rest,acc:a.end?Object.fromEntries(SIDES.map(c=>[c,accuracy(acc?.[c])])):undefined,zombies:(zombies||[]).filter(z=>!(ghosts||[]).some(g=>g.square===z.square&&!kin(g.side,side))),edge:a.holes?.some(h=>h.edge)?a.edge:0,round:rounds(a),crack:cracks(rounds(a)),board:seen.board,lost:lost(a),you:side,hand:hands[side].map(look),hands:Object.fromEntries(SIDES.map(c=>[c,hands[c].length])),last:mine?null:a.last,unseen:!!mine,
  cast:cast&&(hush?{n:cast.n,color:cast.color,id:-1,grade:cast.grade}:{...cast,card:cast.id!==YOINK||[cast.color,cast.foe].includes(side)?cast.card:undefined}),
  coins:coins?.[side]||0,rule:{[side]:rule?.[side]},offer:a.turn===side?offer?.[side]:undefined,bets:bets?.[side],drawn:drawn?.[side],news:news?.[side],price:rollPrice(spins?.[side]),skipPrice:rollPrice(skips?.[side]),dueIn:due?Math.max(0,due-Date.now()):undefined,
  market:market&&{...market,cards:market.cards.map(c=>c.mystery&&c.sold!==side?{...c,id:-1}:c),...(market.lot!=null?{bids:{...Object.fromEntries(SIDES.map(c=>[c,0])),...market.bids},times:{...Object.fromEntries(SIDES.map(c=>[c,0])),...market.times}}:{}),ends:undefined,endsIn:Math.max(0,market.ends-Date.now())},
  duds:hollow({decoys:seen.decoys}),decoys:(decoys||[]).filter(d=>d.side===side).map(d=>({square:d.square})),bombs:(bombs||[]).filter(b=>b.by===side||!b.potato&&!(b.hidden&&(ghosts||[]).some(g=>g.square===b.square))).map(b=>({square:b.square,fuse:Math.max(0,b.fuse),side:b.by})),clear:clear?.[side],leak:Object.fromEntries(SIDES.filter(c=>c!==side&&under(rule?.[c],OPENED)&&hands[c].length).map(c=>[c,{slot:rule[c].slot%hands[c].length,id:look(hands[c][rule[c].slot%hands[c].length])}])),
  spare:{[side]:spare?.[side]},policies:(policies||[]).map(p=>{const g=(ghosts||[]).find(g=>g.square===p.square&&!kin(g.side,side));return {square:g?(decoys||[]).find(d=>d.feint&&d.side===p.side)?.square:p.square,side:p.side,worth:cover(a.board[p.square]?.[1],p.age,p.times)}}).filter(p=>p.square),
  ghosts:(ghosts||[]).filter(g=>g.side===side),peek:peek&&{...peek,card:peek.side===side?peek.card:undefined},nope:!!undo&&!kin(undo.color,side),past:past?.[side]?{[side]:{alive:past[side].alive}}:undefined,check:a.alive.filter(c=>inCheck(seen,c))}
}
