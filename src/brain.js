import {options,situation,resolve,load,PEEK,PEACE,parts,under,PACIFIST,HUNGRY,DRUNK,POTATO,BAN,CHESS,rollPrice,WORTH as keep,reaches} from './cards.mjs'
import {tie} from './cards.mjs'
import {think as ponder} from './cardsman.mjs'
import {balance,plan} from './plan.mjs'
import {appraise,context,mayRoll,rescue} from '../server/arcana.mjs'
const worth={p:100,n:320,b:330,r:500,q:900,k:20000}
const any=list=>list[Math.floor(Math.random()*list.length)]
export const levels={
 1:{name:'Tadpole',pic:'7',ms:140,deepest:1,noise:90,slip:.68,drop:[120,620]},
 2:{name:'Wolf',pic:'1',ms:450,deepest:7,noise:24,slip:.24,drop:[50,260]},
 3:{name:'Dragon',pic:'3',ms:1700,deepest:40,noise:0,slip:0}
}
// The thinking happens beside the page, so nothing on it stutters. Where that is impossible he thinks here, a little shorter.
let mind,asked=0
const waiting=new Map()
export const rateBeside=(table,side,body)=>muse(null,side,{table,body,ms:170},'rate').then(v=>v||null)
export const barBeside=(arc,side)=>muse(arc,side,{ms:170},'bar')
function muse(arc,side,want,kind='plan'){
 const here=()=>kind==='rate'?Promise.resolve(appraise(want.table,side,want.body,50)):kind==='bar'?Promise.resolve(balance(arc,side,40)):plan(arc,side,{...want,ms:Math.min(want.ms,260)})
 if(typeof document==='undefined')return kind==='plan'?plan(arc,side,want):here()
 if(mind===null||typeof Worker==='undefined')return here()
 const lost=()=>{mind=null;for(const [,w] of waiting)w();waiting.clear()}
 try{
  if(!mind){mind=new Worker('./plan-worker.js?v='+(globalThis.__MIND__||0));mind.onerror=lost;mind.onmessage=({data})=>{const w=waiting.get(data.n);waiting.delete(data.n);w?.(data.r)}}
  return new Promise(done=>{const n=++asked,t=setTimeout(()=>{waiting.delete(n);done(here())},want.ms+4000);waiting.set(n,r=>{clearTimeout(t);done(r??here())});mind.postMessage({n,kind,arc,side,want})})
 }catch{mind=null;return here()}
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
 const now=situation(board,hand,context(arc,side)),plain=options(board,null,now)
 const send=(slots,m)=>({slots,move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}})
 // The bomb is about to go off: walk it somewhere safe.
 const bomb=under(arc.rule?.[side],POTATO)
 if(bomb?.fuse===1&&Math.random()<(bomb.piece==='p'?.5:.95)){
  const out=plain.filter(m=>m.from===bomb.square).map(m=>({m,v:-rough(resolve(board,m))})).sort((x,y)=>y.v-x.v)[0]
  if(out)return send([],out.m)
 }
 const ms=blind?skill.ms/3:skill.ms
 // On an ordinary board the big engine may suggest a move. Cardsman weighs it against every card.
 const usual=level>2&&!now.free&&!now.trapped&&!now.encore&&!now.law&&plain.length&&!board.wrap&&!board.walls?.length&&!arc.portals?.length&&!arc.zombies?.length&&!arc.mod&&readable(board)
 // Now and then he overlooks something, like anybody. The weaker he is, the more often and the worse.
 const slip=Math.random()<skill.slip
 const [r,tip]=await Promise.all([muse(arc,side,{ms,deepest:skill.deepest,margin:slip?skill.drop[1]:skill.noise*2}),usual?fish.ask(bare(board).fen(),14,Math.min(ms,900)):null])
 const list=r.list;if(!list.length)return rescue({arc,moves:[]},side)||null
 // A little human, but only among moves whose worth is really known.
 let best=skill.noise&&list[0].v<25000?list.slice(0,24).map(p=>({p,v:p.v+(Math.random()-.5)*2*skill.noise})).sort((x,y)=>y.v-x.v)[0].p:list[0]
 if(slip&&Math.abs(list[0].v)<20000){const [near,far]=skill.drop,pool=list.filter(p=>p.v<list[0].v-near&&p.v>list[0].v-far&&p.body.move);if(pool.length)best=pool[Math.floor(Math.random()*pool.length)]}
 if(tip?.move&&best.plain){const p=list.find(p=>p.plain&&!p.body.move.exit&&p.body.move.from+p.body.move.to+(p.body.move.promotion||'')===tip.move);if(p&&p.v>best.v-45)best=p}
 // Nothing he has saves him by force.
 if(now.trapped&&best.v<-20000){const o=rescue({arc,moves:[]},side);if(o)return o}
 const body=best.body
 if(body.use!=null&&reaches(hand[body.use])){
  const foe=arc.hands[side==='w'?'b':'w'];let pick=Math.floor(Math.random()*foe.length)
  if(arc.open&&hand[body.use]!==PEEK)foe.forEach((v,i)=>{if(keep[v]>keep[foe[pick]])pick=i})
  return {...body,pick}
 }
 return body
}
