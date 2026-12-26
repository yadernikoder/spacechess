import {deck,options,extensions,canPlay,situation,resolve,load,isSpell,REDO,TIMER,GOLDEN,COIN,YOINK,SABOTAGE,MIRROR,FROZEN,FAKE,GHOST,NOPE,PORTAL,HOLE,ARMOR,PEEK,REBORN,SHRINK,DECOY,BOMB,LIGHTNING,WALL,ZOMBIE,castable,PEACE,passed,aims,parts,under,PACIFIST,HUNGRY,DRUNK,POTATO,BAN,CHESS,rollPrice,WORTH as keep,isFake,look} from './cards.mjs'
import {tie} from './cards.mjs'
import {think as ponder} from './cardsman.mjs'
import {context,mayRoll,rescue} from '../server/arcana.mjs'
const worth={p:100,n:320,b:330,r:500,q:900,k:20000}
const any=list=>list[Math.floor(Math.random()*list.length)]
export const levels={
 1:{name:'Tadpole',pic:'7',depth:2,ms:80,looks:3,slack:170,daring:.5},
 2:{name:'Wolf',pic:'1',depth:7,ms:260,looks:8,slack:35,daring:.12},
 3:{name:'Dragon',pic:'3',depth:15,ms:900,looks:18,slack:0,daring:0}
}
const count=board=>board.board().flat().reduce((n,p)=>p&&p.type!=='k'?n+worth[p.type]*(p.color===board.turn()?1:-1):n,0)
const gain=(board,m)=>{if(m.swap)return 0;if(m.friendly)return 60-worth[m.captured];const p=board.get(m.victim||m.to)||m.exit&&!m.push&&board.get(m.exit);const q=m.exit&&!m.push&&(m.victim||board.get(m.to))?board.get(m.exit):null;return (p?worth[p.type]:0)+(q?worth[q.type]:0)+(m.promotion?worth[m.promotion]-100:0)}
// Used when Stockfish cannot load or the position is not legal chess: material after the best reply.
function rough(board){
 // Where the sides are joined or something is walled up, only Cardsman knows his way about.
 if(board.wrap||board.walls?.length)return ponder(board,2,null,1800)
 const replies=board.moves({verbose:true}),base=count(board)
 if(!replies.length)return board.inCheck()?-9999:0
 return base+Math.max(0,...replies.map(m=>gain(board,m)-(board.attackers(m.to,board.turn()==='w'?'b':'w').length?worth[m.piece]*.8:0)))
}
// He takes a fake queen off the board before he thinks.
const bare=board=>{if(!board.walls)return board;const b=load(board.fen());for(const s of board.walls.duds||[])b.remove(s);return b}
// Stockfish has never heard of holes, and must not be shown a king that could simply be taken.
function readable(board){
 const b=bare(board),foe=b.turn()==='w'?'b':'w',king=b.board().flat().find(p=>p?.type==='k'&&p.color===foe)
 if(b.board().flat().some(p=>p?.type==='p'&&'18'.includes(p.square[1])))return false
 return !!king&&!b.isAttacked(king.square,b.turn())
}
async function judge(board,fish,depth,ms){
 const foe=board.turn()==='w'?'b':'w',king=board.board().flat().find(p=>p?.type==='k'&&p.color===foe)
 if(!king||board.isAttacked(king.square,board.turn()))return 9999
 if(!board.moves().length)return board.inCheck()?-9500:0
 return (readable(board)?await fish.ask(bare(board).fen(),depth,ms):null)?.score??rough(board)
}
// Trade in the weakest card while it is cheap.
export function barter(arc,side){
 const hand=arc.hands[side],lifted=arc.drawn?.[side]??null,coins=arc.coins?.[side]||0,weak=hand.reduce((low,id,i)=>low<0||keep[id]<keep[hand[low]]?i:low,-1)
 if(lifted!=null)return {place:weak>=0&&keep[lifted]>keep[hand[weak]]?weak:-1}
 return mayRoll(arc,side)&&weak>=0&&keep[hand[weak]]<62&&(arc.spins?.[side]||0)<2&&coins>=rollPrice(arc.spins?.[side])*1.5?{reroll:true}:null
}
// The dealer: worth it for a strong card, or one clearly better than the weakest in a full hand.
export function shop(arc,side){
 const m=arc.market,coins=arc.coins?.[side]||0,hand=arc.hands[side]
 if(!m||under(arc.rule?.[side],CHESS))return null
 const low=hand.reduce((l,id,i)=>l<0||keep[id]<keep[hand[l]]?i:l,-1),full=hand.length>=5,bar=full?keep[hand[low]]+14:58
 const worth=c=>c.mystery?60:keep[c.id],i=m.cards.map((c,i)=>({i,c})).filter(({c})=>!c.sold&&c.price<=coins&&worth(c)>=bar).sort((a,b)=>worth(b.c)-worth(a.c))[0]?.i
 return i==null?null:{buy:i,market:m.n,...(full?{swap:low}:{})}
}
const odds={check:.45,take:.25,cards:.3,clean:.35,two:.2,twice:.15,snap:.2,promo:.4,three:.05,mate:.06}
// Returns the same message a player would send: a sacrifice, a spell or a move.
export async function think(arc,side,level,fish,blind){
 tie(arc.mod,arc.holes?.some(h=>h.edge)?arc.edge:0)
 const skill=levels[level],hand=arc.hands[side],board=load(arc.fen,Object.assign((arc.holes||[]).map(h=>h.square),{duds:(arc.decoys||[]).map(d=>d.square)}))
 if(arc.drawn?.[side]!=null)return barter(arc,side)
 const deal=arc.offer?.[side]
 if(deal)return {rule:parts(deal).every(r=>r.id===BAN?r.piece!=='q'&&Math.random()<.8:r.id===CHESS?hand.length<=(level>1?1:3):[PACIFIST,HUNGRY,DRUNK,PEACE].includes(r.id)?Math.random()<.75:true)}
 const coins=arc.coins?.[side]||0,trade=barter(arc,side)
 if(trade)return trade
 if(arc.discard){
  let low=0
  hand.forEach((id,i)=>{if(keep[id]<keep[hand[low]])low=i})
  if(keep[hand[low]]>=60&&coins>=rollPrice(arc.skips?.[side]))return {skip:true}
  return {discard:low}
 }
 const deals=arc.bets?.[side]?.choices
 if(deals&&coins>=30&&Math.random()<.2){
  const i=deals.map((b,i)=>({i,v:((b.arg==='q'?.1:b.arg==='r'?.18:odds[b.kind])||0)*b.pays+Math.random()*.4})).sort((a,b)=>b.v-a.v)[0].i
  return {bet:i,stake:coins>=200?50:coins>=90?25:10}
 }
 const now=situation(board,hand,context(arc,side)),spell=id=>{const i=hand.indexOf(id);return i>=0&&castable(board,[id],now)?i:-1}
 const depth=Math.max(1,blind?Math.ceil(skill.depth/3):skill.depth),ms=blind?skill.ms/3:skill.ms
 const plain=options(board,null,now),caught=now.trapped
 const send=(slots,m)=>({slots,move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}})
 if(caught){
  // Only a card helps now. The best move with one, or whatever spell does it.
  const ways=[],walk=slots=>{for(const i of extensions(hand,slots)){if(!slots.length&&isSpell(hand[i])||slots.length>2)continue;const next=[...slots,i];for(const m of options(board,next.map(k=>hand[k]),now))ways.push({slots:next,m,v:-rough(resolve(board,m))-next.length*45});walk(next)}}
  walk([]);if(ways.length){const o=ways.sort((x,y)=>y.v-x.v)[0];return send(o.slots,o.m)}
  const o=rescue({arc,moves:[]},side);if(o)return o
 }
 if(now.encore)return send([],plain.map(m=>({m,v:-rough(resolve(board,m))+Math.random()*20})).sort((x,y)=>y.v-x.v)[0].m)
 // The bomb is about to go off: walk it somewhere safe.
 const bomb=under(arc.rule?.[side],POTATO)
 if(bomb?.fuse===1&&Math.random()<(bomb.piece==='p'?.5:.95)){
  const out=plain.filter(m=>m.from===bomb.square).map(m=>({m,v:-rough(resolve(board,m))})).sort((x,y)=>y.v-x.v)[0]
  if(out)return send([],out.m)
 }
 if(spell(TIMER)>=0)return {use:spell(TIMER)}
 if(spell(FAKE)>=0)return {use:spell(FAKE)}
 if(spell(MIRROR)>=0)return {use:spell(MIRROR)}
 for(const id of [FROZEN,GHOST])if(spell(id)>=0&&Math.random()<.7){
  const list=aims(board,id)
  // Freeze the most valuable piece, or hide the pawn that has come furthest.
  const score=s=>id===FROZEN?worth[board.get(s).type]+(board.attackers(s,side).length?250:0):(side==='w'?Number(s[1]):9-Number(s[1]))+Math.random()
  return {use:spell(id),square:list.sort((a,b)=>score(b)-score(a))[0]}
 }
 for(const id of [LIGHTNING,SHRINK,BOMB])if(spell(id)>=0){
  const list=aims(board,id,now).filter(s=>!(arc.decoys||[]).some(d=>d.square===s)||Math.random()<.5).sort((a,b)=>worth[board.get(b).type]-worth[board.get(a).type]);if(list.length)return {use:spell(id),square:list[0]}
 }
 if(spell(DECOY)>=0&&Math.random()<.5){const list=aims(board,DECOY,now);if(list.length)return {use:spell(DECOY),square:any(list)}}
 if(spell(ARMOR)>=0){
  const foe=side==='w'?'b':'w',hit=aims(board,ARMOR,now).filter(s=>board.isAttacked(s,foe)&&worth[board.get(s).type]>=300).sort((a,b)=>worth[board.get(b).type]-worth[board.get(a).type])
  if(hit.length)return {use:spell(ARMOR),square:hit[0]}
 }
 if(spell(REBORN)>=0){const [q]=aims(board,REBORN,now);if(q&&(board.get(q)||Math.random()<.4))return {use:spell(REBORN),square:q}}
 if(spell(HOLE)>=0){
  const spots=aims(board,HOLE,now),dig=s=>load(arc.fen,[...board.walls||[],s])
  const save=board.inCheck()&&spots.find(s=>!dig(s).inCheck())
  if(save)return {use:spell(HOLE),square:save}
  // Otherwise the square the enemy would miss the most.
  if(!board.inCheck()&&Math.random()<.35){const list=spots.map(s=>({s,n:passed(dig(s)).moves().length-dig(s).moves().length})).sort((a,b)=>a.n-b.n);return {use:spell(HOLE),square:list[Math.floor(Math.random()*3)]?.s||spots[0]}}
 }
 if(spell(ZOMBIE)>=0&&Math.random()<.5){const list=aims(board,ZOMBIE,now).sort((a,b)=>Math.abs(worth[board.get(a).type]-320)-Math.abs(worth[board.get(b).type]-320)||Math.random()-.5);if(list.length)return {use:spell(ZOMBIE),square:list[0]}}
 if(spell(WALL)>=0){
  const shut=(a,b)=>load(arc.fen,[...board.walls||[],a,b]),pairs=aims(board,WALL,now).flatMap(a=>aims(board,WALL,now,a).filter(b=>a<b).map(b=>[a,b])),save=board.inCheck()&&pairs.find(p=>!shut(...p).inCheck())
  if(save)return {use:spell(WALL),squares:save}
  if(!board.inCheck()&&pairs.length&&Math.random()<.3)return {use:spell(WALL),squares:any(pairs)}
 }
 if(spell(PORTAL)>=0&&Math.random()<.35){
  // One end within reach of his own pieces, the other deep in the enemy's half.
  const spots=aims(board,PORTAL,now),reach=new Set(plain.map(m=>m.to)),near=spots.filter(s=>reach.has(s)),far=spots.filter(s=>side==='w'?s[1]>'4':s[1]<'5'),a=any(near.length?near:spots),b=a&&any(aims(board,PORTAL,now,a).filter(s=>far.includes(s)))
  if(a&&b)return {use:spell(PORTAL),squares:[a,b]}
 }
 if(spell(PEEK)>=0)return {use:spell(PEEK),pick:Math.floor(Math.random()*arc.hands[side==='w'?'b':'w'].length)}
 for(const id of [YOINK,SABOTAGE])if(spell(id)>=0){
  // With hidden hands he has to guess.
  const foe=arc.hands[side==='w'?'b':'w'];let pick=Math.floor(Math.random()*foe.length)
  if(arc.open)foe.forEach((v,i)=>{if(keep[v]>keep[foe[pick]])pick=i})
  return {use:spell(id),pick}
 }
 const orders=[]
 const chain=slots=>{for(const i of extensions(hand,slots)){
  if(isSpell(hand[i]))continue
  const next=[...slots,i];if(next.length>3)continue
  for(const m of options(board,next.map(k=>hand[k]),now))orders.push({slots:next,m,quick:gain(board,m)-next.length*30+Math.random()*40})
  chain(next)
 }}
 chain([])
 let best=null
 if(now.free||!plain.length){
  // Stockfish refuses a hanging king, so weigh these by hand.
  for(const m of plain){const after=resolve(board,m),king=after.board().flat().find(p=>p?.type==='k'&&p.color===side)
   const safe=!after.isAttacked(king.square,after.turn()),v=gain(board,m)+(safe?600:0)-Math.max(0,...after.moves({verbose:true}).filter(r=>r.captured&&r.captured!=='k').map(r=>gain(after,r)))*.7
   if(!best||v>best.score)best={slots:[],m,score:v}}
 }else{
  const foe=side==='w'?'b':'w',target=board.board().flat().find(p=>p?.type==='k'&&p.color===foe)
  // On the second move of a double turn the enemy may still be in check, which Stockfish cannot read.
  const answer=board.isAttacked(target.square,side)||!readable(board)?null:await fish.ask(bare(board).fen(),depth,ms)
  let m=answer?.move&&plain.find(x=>!x.exit&&x.from+x.to+(x.promotion||'')===answer.move)
  let score=answer?.score
  if(!m){const ranked=plain.map(x=>({x,v:-rough(resolve(board,x))+Math.random()*20})).sort((a,b)=>b.v-a.v);m=ranked[0].x;score=ranked[0].v}
  // Stockfish does not know that the sides are joined, so his advice is weighed by hand first.
  if(board.wrap&&answer){const ranked=plain.map(x=>({x,v:-rough(resolve(board,x))+Math.random()*12})).sort((a,b)=>b.v-a.v),his=ranked.find(r=>r.x===m);if(!his||his.v<ranked[0].v-60){m=ranked[0].x;score=ranked[0].v}}
  if(Math.random()<skill.daring){const pool=plain.filter(x=>-rough(resolve(board,x))>score-260);if(pool.length)m=any(pool)}
  best={slots:[],m,score}
 }
 // Stockfish cannot see portals, so every trip through one is weighed against its choice.
 if(!now.free){
  const trips=plain.filter(m=>m.exit).map(m=>({m,quick:gain(board,m)-rough(resolve(board,m))})).sort((a,b)=>b.quick-a.quick).slice(0,level>1?6:3)
  for(const {m} of trips){
   const v=-(await judge(resolve(board,m),fish,Math.max(1,Math.ceil(depth*.6)),Math.min(ms,220)))
   if(!best||v>best.score-skill.slack*.5)best={slots:[],m,score:v}
  }
 }
 if(best&&spell(REDO)>=0&&!now.free){
  const old=await judge(load((arc.history.at(-2)||arc.history.at(-1)).fen),fish,depth,ms)
  if(old-best.score>=(level>1?260:450))return {use:spell(REDO)}
 }
 const golden=spell(GOLDEN)
 orders.sort((a,b)=>b.quick-a.quick)
 let bestCard=null
 for(const o of orders.slice(0,skill.looks)){
  const after=resolve(board,o.m),v=-(await judge(after,fish,Math.max(1,Math.ceil(depth*.6)),Math.min(ms,220)))-o.slots.length*45
  if(!bestCard||v>bestCard.score)bestCard={...o,score:v}
 }
 const stake=Math.max(best?.score??-99999,bestCard?.score??-99999)
 if(golden>=0&&(now.trapped||!plain.length||stake<-450))return {use:golden}
 if(spell(REDO)>=0&&(!best||now.free&&!arc.shield))return {use:spell(REDO)}
 if(spell(COIN)>=0&&!board.inCheck()&&best&&Math.abs(best.score)<9000&&(best.score<-180||Math.random()<.14))return {use:spell(COIN)}
 if(bestCard&&(!best||bestCard.score>best.score+25-skill.slack))return send(bestCard.slots,bestCard.m)
 return best?send(best.slots,best.m):null
}
