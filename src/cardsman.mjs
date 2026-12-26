// Cardsman, our own engine. It plays by the rules of this table: joined sides, walls, fakes, zombies. And it knows what cards, bishoops and the shop are worth.
import {TYPE,index,spot,worth} from './deep.mjs'
import {has,WORTH,BOUNTY,MONEY,CHECKS,INFINITE,CHESS,LIGHTNING,SHRINK,BOMB,FROZEN,ARMOR,GHOST,ZOMBIE,REBORN,under,askPrice,options,resolve,look,isFake} from './cards.mjs'
const CP={p:100,n:320,b:335,r:500,q:950,k:0}
// The worth of a position for whoever is to move, in hundredths of a pawn.
export function think(board,depth=2,stuck,nodes=6000){
 const at=spot();for(const p of board.board().flat())if(p)at.b[index(p.square)]=TYPE[p.type]*(p.color==='w'?1:-1)
 for(const s of board.walls||[])at.shut[index(s)]=1;for(const s of board.walls?.duds||[])at.dud[index(s)]=1;for(const s of stuck||[])at.dud[index(s)]|=2
 at.wrap=board.wrap||0;at.sunk=board.sunk||0;return worth(at,board.turn()==='w'?1:-1,depth,nodes)
}
// A card in the hand. The fifth good one is worth less than the first.
export const cardWorth=id=>isFake(id)?-20:Math.max(10,((WORTH[look(id)]??60)-20)*1.6)
export const handWorth=hand=>[...hand].map(cardWorth).sort((a,b)=>b-a).reduce((n,v,i)=>n+v*(1-i*.14),0)
export const moneyWorth=n=>1.4*Math.min(n,60)+.9*Math.max(0,Math.min(n,150)-60)+.3*Math.max(0,n-150)
// What the shop could do for somebody with this hand and this much money.
export function deals(arc,side){
 const m=arc.market,hand=arc.hands[side],money=arc.coins?.[side]||0;if(!m||under(arc.rule?.[side],CHESS))return []
 const gain=(id,price)=>{const base=handWorth(hand)+moneyWorth(money),next=hand.length<5?handWorth([...hand,id]):Math.max(handWorth(hand),...hand.map((_,i)=>handWorth(hand.map((v,k)=>k===i?id:v)))+0);return next+moneyWorth(money-price)-base}
 return m.cards.map((c,i)=>({i,gain:c.sold||c.price>money?-Infinity:gain(c.id,c.price)}))
}
// Everything a side owns: men, cards, bishoops and the best offer on the table.
export function estate(arc,side){return handWorth(arc.hands[side])+moneyWorth(arc.coins?.[side]||0)+Math.max(0,...deals(arc,side).map(d=>d.gain))*.5}
const chance=cp=>50+50*(2/(1+Math.exp(-.00368208*Math.max(-1500,Math.min(1500,cp))))-1)
// What a decision is called, by the winning chances it gave away.
export const call=(best,mine,second=mine)=>{const lost=chance(best)-chance(mine);return best>=15000&&mine<15000?'Missed Chance':lost<.700?chance(mine)-chance(second)>13?'Great':'Best':lost<5?'Good':lost<10?'Slight Inaccuracy':lost<20?'Bad':lost<36?'Blunder':'Terrible'}
export const mark=(best,mine)=>Math.max(0,Math.min(100,103.1668*Math.exp(-.04354*Math.max(0,chance(best)-chance(mine)))-3.1669))
// Adds one decision to somebody's account, and reads the account.
export const book=(acc,side,score,weight=1)=>{const a=acc?.[side]?.every?.(Number.isFinite)?acc[side]:[0,0,0];return !Number.isFinite(score)?acc:{...acc,[side]:[a[0]+score*weight,a[1]+weight,a[2]+weight/Math.max(8,score)]}}
export const accuracy=a=>a&&a.every(Number.isFinite)&&a[1]>=1?Math.round((a[0]/a[1]+a[1]/a[2])/2):null
const LIMIT=()=>typeof document==='undefined'?110:28
// How good was this move among everything he could have done, cards included?
export function rate(board,arc,side,now,hand,played){
 const began=Date.now(),foe=side==='w'?'b':'w',stuck=arc.zombies?.map(z=>z.square),rest=[],mod=arc.mod
 const extra=(m,after,ids)=>{let n=-ids.reduce((v,id)=>v+cardWorth(id)*.6,0);const prey=board.get(m.victim||m.to);if(has(mod,MONEY)&&prey&&prey.color===foe)n+=BOUNTY[prey.type]*1.2||0;if(has(mod,CHECKS)){const k=after.board().flat().find(p=>p?.type==='k'&&p.color===foe);if(k&&after.isAttacked(k.square,side))n+=95}if(m.friendly)n+=120;return n}
 const add=(m,ids)=>{const after=resolve(board,m);rest.push({m,ids,after,extra:after?extra(m,after,ids):0,v:after?0:20000})}
 for(const m of options(board,null,now))add(m,[])
 for(const [i,id] of hand.entries())if(hand.indexOf(id)===i&&Date.now()-began<LIMIT()*.4)for(const m of options(board,[id],now))add(m,[id])
 const same=o=>o.ids.join()===played.ids.join()&&o.m.from===played.m.from&&o.m.to===played.m.to&&o.m.promotion===played.m.promotion&&o.m.exit===played.m.exit
 let mine=rest.find(same);if(!mine){add(played.m,played.ids);mine=rest.at(-1)}
 for(const o of rest)if(o.after)o.v=-think(o.after,0,stuck,400)+o.extra
 const deep=o=>{if(o.after&&!o.deep){o.deep=true;o.v=-think(o.after,2,stuck,2600)+o.extra}}
 deep(mine);rest.sort((a,b)=>b.v-a.v);for(const o of rest.slice(0,14)){if(Date.now()-began>LIMIT())break;deep(o)}
 const known=rest.filter(o=>o.deep||!o.after),best=Math.max(mine.v,...known.map(o=>o.v)),second=Math.max(-30000,...known.filter(o=>o!==mine).map(o=>o.v)),out={best,mine:mine.v,score:mark(best,mine.v),only:rest.length<2}
 // What to call it.
 const lost=chance(best)-chance(mine.v),man=board.get(mine.m.from),land=mine.m.bounce?mine.m.from:mine.m.exit||mine.m.to,after=mine.after,paid=CP[board.get(mine.m.victim||mine.m.to)?.color===foe?board.get(mine.m.victim||mine.m.to).type:'k'],takers=after&&man?after.attackers(land,foe).map(s=>CP[after.get(s).type]||9000):[]
 const gift=man&&man.type!=='p'&&man.type!=='k'&&takers.length>0&&CP[man.type]-paid>=200&&(Math.min(...takers)<CP[man.type]-150||!after.attackers(land,side).length)
 out.grade=out.only?undefined:best>=15000&&mine.v<15000?'Missed Chance':gift&&lost<2.500&&mine.v>-120?'Brilliant':lost<.700?mine.v>=15000?'Best':chance(mine.v)-chance(second)>13&&!paid?'Great':'Best':lost<5?'Good':lost<10?'Slight Inaccuracy':lost<20?'Bad':lost<36?'Blunder':'Terrible'
 if(out.grade==='Missed Chance'){const o=known.find(o=>o.v===best);out.missed=o.m.from+' → '+(o.m.exit||o.m.to)}
 return out
}
// A spell is judged by what it was aimed at.
export function aim(board,id,spots,square){
 const worth=s=>{const p=board.get(s);if(!p||board.walls?.duds?.includes(s))return 0;const v=CP[p.type];return id===LIGHTNING?v:id===SHRINK?v-{q:500,r:335,b:320,n:100}[p.type]:id===BOMB?v*.6:id===FROZEN||id===ARMOR?v*.25*(id===FROZEN||board.isAttacked(s,p.color==='w'?'b':'w')?1:.2):id===GHOST?20:id===ZOMBIE?-Math.abs(v-320)*.25:id===REBORN?v:0}
 if(![LIGHTNING,SHRINK,BOMB,FROZEN,ARMOR,ZOMBIE].includes(id)||!spots.length)return null
 return mark(Math.max(...spots.map(worth)),worth(square))
}
// The bar beside the board: what a player can know himself. Hidden cards count as average ones.
export function gauge(board,p,side,stuck){
 const turn=board.turn(),men=think(board,1,stuck,3000)*(turn==='w'?1:-1),way=side==='w'?1:-1,mine=handWorth(p.hand||[])+moneyWorth(p.coins||0),his=p.seen?handWorth(p.seen)+moneyWorth(p.foeCoins||0):handWorth(Array(p.rival||0).fill(18))+moneyWorth(Math.min(60,p.coins||0))
 const all=Math.round((men+way*(mine-his))/10)/10;return Number.isFinite(all)?all:0
}
export {INFINITE}
