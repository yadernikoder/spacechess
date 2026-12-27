// The computer at a table of three. It is shown only what a player in its chair would see.
import {cardWorth} from '../src/cardsman.mjs'
import {view,play,wrath,WRATH,rescue} from './trio.mjs'
import {kin,plain,moves,resolve,eaten,attacked,table,castable,usable,aims,trapped,inCheck,kingOf,depth,xy,missing} from '../src/trio.mjs'
import {askPrice,deck,extensions,isSpell,GOLDEN,COIN,YOINK,SABOTAGE,PEEK,FAKE,MIRROR,FROZEN,GHOST,ARMOR,REBORN,HOLE,PORTAL,TIMER,NOPE,SHRINK,DECOY,BOMB,LIGHTNING,WALL,ZOMBIE,REINFORCE,FEIGN,MEDIC,INSURE} from '../src/cards.mjs'
const worth={p:1,n:3,b:3.2,r:5,q:9,k:40},any=l=>l[Math.floor(Math.random()*l.length)]
// What he stands to win with a move, and what he leaves hanging.
export function judge(v,side,m,c,sure){
 const bd=v.board,lost=eaten(bd,m),after=resolve(bd,m),land=m.bounce?m.from:m.exit||m.to,king=kingOf(after,side)
 let score=0
 for(const s of lost)score+=worth[bd[s][1]]*(bd[s][0]===side?-1:1)
 if(m.promotion)score+=worth[m.promotion]-1
 let worst=0
 for(const s in after)if(after[s][0]===side&&after[s][1]!=='k'&&attacked(after,c.walls,s,c.foes)){
  const kept=attacked(after,c.walls,s,[side]),price=worth[after[s][1]]*(kept?.55:.95);if(price>worst)worst=price
 }
 score-=worst
 if(king&&attacked(after,c.walls,king,c.foes))score-=60
 for(const f of c.foes){const k=kingOf(after,f);if(k&&attacked(after,c.walls,k,[side]))score+=.45}
 if(bd[m.from][1]==='p')score+=depth(side,land)*.05+(depth(side,m.from)===2?.1:0);else if(bd[m.from][1]!=='k'&&depth(side,m.from)===1)score+=.25
 return sure?score:score+Math.random()*(v.mode==='boss'&&side==='r'?.05:.35)
}
function spell(v,side,hand){
 const has=id=>{const i=hand.indexOf(id);return i>=0&&castable(v,side,[id])?i:-1},c=table(v,side),foes=v.alive.filter(f=>c.foes.includes(f)&&v.hands[f]>0),mark=()=>{const f=any(foes);return {side:f,slot:Math.floor(Math.random()*v.hands[f])}},price=s=>worth[v.board[s][1]]
 if(has(ARMOR)>=0){const s=aims(v,side,ARMOR).filter(s=>price(s)>=3&&attacked(v.board,c.walls,s,c.foes)).sort((x,y)=>price(y)-price(x))[0];if(s)return {use:has(ARMOR),square:s}}
 if(Math.random()>.4)return null
 for(const id of [MIRROR,TIMER])if(has(id)>=0)return {use:has(id)}
 for(const id of [LIGHTNING,SHRINK,BOMB])if(has(id)>=0)return {use:has(id),square:aims(v,side,id).sort((x,y)=>price(y)-price(x))[0]}
 if(has(DECOY)>=0)return {use:has(DECOY),square:any(aims(v,side,DECOY))}
 for(const id of [YOINK,SABOTAGE,PEEK,FAKE])if(has(id)>=0)return {use:has(id),pick:mark()}
 if(has(FROZEN)>=0)return {use:has(FROZEN),square:aims(v,side,FROZEN).sort((x,y)=>price(y)-price(x))[0]}
 if(has(GHOST)>=0)return {use:has(GHOST),square:aims(v,side,GHOST).sort((x,y)=>depth(side,y)-depth(side,x))[0]}
 if(has(MEDIC)>=0){const l=missing(v,side);return {use:has(MEDIC),square:any(aims(v,side,MEDIC)),piece:l[0]}}
 if(has(FEIGN)>=0)return {use:has(FEIGN)}
 if(has(INSURE)>=0)return {use:has(INSURE),square:aims(v,side,INSURE).sort((x,y)=>price(y)-price(x))[0]}
 if(has(REINFORCE)>=0)return {use:has(REINFORCE),square:any(aims(v,side,REINFORCE))}
 if(has(REBORN)>=0)return {use:has(REBORN),square:aims(v,side,REBORN)[0]}
 if(has(ZOMBIE)>=0&&Math.random()<.6)return {use:has(ZOMBIE),square:aims(v,side,ZOMBIE).sort((x,y)=>price(x)-price(y)||Math.random()-.5)[0]}
 if(has(WALL)>=0&&Math.random()<.5){const x=any(aims(v,side,WALL)),y=any(aims(v,side,WALL,x));if(y)return {use:has(WALL),squares:[x,y]}}
 if(has(HOLE)>=0&&Math.random()<.5)return {use:has(HOLE),square:any(aims(v,side,HOLE))}
 if(has(PORTAL)>=0&&Math.random()<.5){const x=any(aims(v,side,PORTAL)),y=any(aims(v,side,PORTAL,x));if(y)return {use:has(PORTAL),squares:[x,y]}}
 if(has(COIN)>=0&&!v.check.includes(side)&&Math.random()<.4)return {use:has(COIN)}
 return null
}
// At the dealer's he buys what he can afford, and bids up to what a card is worth to him.
export function shop(a,side){
 const m=a.market,cash=a.coins?.[side]||0,out={out:true,market:m.n}
 if(m.lot!=null){const high=Math.max(0,...Object.values(m.bids)),limit=Math.min(cash,askPrice(m.lot)*(.7+m.lot%5*.15)),bid=Math.min(Math.floor(limit),high+1+Math.floor(Math.random()*6));return play(a,side,bid>high?{bid,market:m.n}:out)}
 const best=m.cards.map((c,i)=>({c,i})).filter(({c})=>!c.sold&&c.price<=cash).sort((x,y)=>y.c.price-x.c.price)[0]
 if(!best||a.hands[side].length>=5||play(a,side,{buy:best.i,market:m.n}))play(a,side,out)
}
// The boss thinks one step further: what the answer will be, and whether it leaves somebody without a way out.
function ponder(v,side,o,c){
 const after=resolve(v.board,o.m),table2={...v,board:after,encore:undefined,bonus:undefined,rule:undefined};let score=o.score
 for(const f of c.foes){
  if(inCheck(table2,f)&&trapped(table2,f))score+=22
  // Few men left: take room away from his king, and bring the own one closer.
  const men=Object.values(after).filter(p=>p[0]===f).length;if(men<6){const k=kingOf(after,f),own=kingOf(after,side),[x,y]=xy(k),[u,w]=xy(own);score-=plain({...table2,turn:f},f).filter(m=>m.from===k).length*.22+Math.max(Math.abs(x-u),Math.abs(y-w))*.05}
  let worst=0;for(const m of plain(table2,f)){const prey=eaten(after,m).filter(s=>!kin(after[s][0],f)),gain=prey.reduce((n,s)=>n+worth[after[s][1]],0);if(!gain)continue;const next=resolve(after,m),land=m.exit||m.to,back=attacked(next,c.walls,land,[side])?worth[after[m.from][1]]*.8:0;worst=Math.max(worst,gain-back)}
  score-=worst*.55
 }
 return score
}
export function boss(a){
 const turn=a.turns?.r||0
 if(turn>1&&turn%4===2&&a.wrathAt!==turn){a.wrathAt=turn;for(const kind of [...WRATH].sort(()=>Math.random()-.5))if(wrath(a,kind))return}
 act(a,'r')
}
// One step of his turn: a card, a trade or a move.
export function act(a,side){
 if(a.offer?.[side])play(a,side,{rule:Math.random()<.65})
 if(a.drawn?.[side]!=null)play(a,side,{place:a.hands[side].length<5?a.hands[side].length:Math.random()<.5?0:-1})
 const v=view(a,side),hand=v.hand,c=table(v,side)
 const nope=hand.indexOf(NOPE);if(nope>=0&&usable(v,side,NOPE)&&Math.random()<.45&&!play(a,side,{use:nope}))return
 if(v.full){const worth=hand.map(cardWorth);play(a,side,{discard:worth.indexOf(Math.min(...worth))});return}
 // Only a card helps now.
 if(trapped(v,side)){const o=rescue(a,side);if(o&&!play(a,side,o))return}
 if(!v.encore){const s=spell(v,side,hand);if(s&&!play(a,side,s))return}
 const list=plain(v,side,c).map(m=>({slots:[],m,score:judge(v,side,m,c)}))
 if(!v.encore){
  const walk=slots=>{for(const i of extensions(hand,slots)){if(isSpell(hand[i]))continue;const next=[...slots,i];for(const m of moves(v,side,next.map(k=>hand[k])))list.push({slots:next,m,score:judge(v,side,m,c)-next.length*.6});if(next.length<2)walk(next)}}
  walk([])
 }
 list.sort((x,y)=>y.score-x.score)
 if(!v.encore){for(const o of list.slice(0,14))o.score=ponder(v,side,o,c);const top=list.slice(0,14).sort((x,y)=>y.score-x.score);list.splice(0,14,...top)}
 for(const o of list.slice(0,6))if(!play(a,side,{slots:o.slots,move:{from:o.m.from,to:o.m.to,exit:o.m.exit,promotion:o.m.promotion}}))return
 for(const m of plain(a,side))if(!play(a,side,{slots:[],move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}}))return
 // Nothing to move: a card may still open a way.
 const way=rescue(a,side);if(way&&!play(a,side,way))return
}
