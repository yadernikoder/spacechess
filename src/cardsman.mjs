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
 const m=arc.market,hand=arc.hands[side],money=arc.coins?.[side]||0;if(!m||m.draft||under(arc.rule?.[side],CHESS))return []
 const gain=(id,price)=>{const base=handWorth(hand)+moneyWorth(money),next=hand.length<5?handWorth([...hand,id]):Math.max(handWorth(hand),...hand.map((_,i)=>handWorth(hand.map((v,k)=>k===i?id:v)))+0);return next+moneyWorth(money-price)-base}
 return m.cards.map((c,i)=>({i,gain:c.sold||c.price>money?-Infinity:gain(c.id,c.price)}))
}
// Everything a side owns: men, cards, bishoops and the best offer on the table.
export function estate(arc,side){return handWorth(arc.hands[side])+moneyWorth(arc.coins?.[side]||0)+Math.max(0,...deals(arc,side).map(d=>d.gain))*.5}
// Winning chances from 0 to 100. A pawn matters less to somebody who is still learning.
export const chance=(cp,elo=2000)=>50+50*(2/(1+Math.exp(-.00368208*(.68+.32*Math.max(0,Math.min(1,(elo-400)/1600)))*Math.max(-1500,Math.min(1500,cp))))-1)
// What a decision is called, by the share of the winning chances it gave away.
export function call(best,mine,{second=mine,next=best,elo,slack=2,gift=false,taken=false,slipped=false}={}){
 const p=v=>chance(v,elo),lost=p(best)-p(mine),mate=v=>v>=20000
 // A mate that was there: found, found the long way, or let go.
 const steps=v=>Math.ceil((30000-v)/2)
 if(mate(best)){
  if(!mate(mine))return steps(best)<2||mine<600?'Miss':steps(best)<5?'Inaccuracy':'Good'
  const late=steps(mine)-steps(best);if(late>0)return late<3?'Excellent':late<6?'Good':'Inaccuracy'
 }
 // Lost anyway: holding out longest is the best there is.
 if(best<-20000&&mine<best-1)return mine<best-5?'Inaccuracy':'Good'
 if(gift&&lost<=slack&&second<700&&mine>-50)return 'Brilliant'
 // Far ahead or far behind the chances hardly change any more, so there the points themselves count.
 const wide=mate(best)||best<-20000?0:best-mine
 if(lost<.4&&wide<45)return p(best)-p(second)>=12&&p(second)<70&&!taken?'Great':'Best'
 if(slipped&&lost>10&&p(best)>=62&&p(mine)>=30)return 'Miss'
 // One single decision was winning, and it was not this one. Whoever now stands badly has done something worse than miss it.
 if(best>=300&&best-next>=200&&best-mine>=200&&mine>-150&&p(next)<=p(best)-7)return 'Miss'
 // Whoever still wins easily has not blundered.
 const fair=Math.max(mine>=600?Math.min(lost,5):lost,Math.abs(best)>700?Math.min(9,wide/75):0)
 return fair<=2?'Excellent':fair<=5?'Good':fair<=10?'Inaccuracy':fair<=20?'Mistake':'Blunder'
}
// In a game that is already decided nearly everything is fine, so it says little about anybody.
export const stakes=v=>.12+.88*(1-Math.abs(chance(v)-50)/50)
export const mark=(best,mine)=>Math.max(0,Math.min(100,103.1668*Math.exp(-.04354*Math.max(0,chance(best)-chance(mine)))-3.1669))
// Adds one decision to somebody's account, and reads the account.
export const book=(acc,side,score,weight=1)=>{const a=acc?.[side]?.every?.(Number.isFinite)?acc[side]:[0,0,0];return !Number.isFinite(score)?acc:{...acc,[side]:[a[0]+score*weight,a[1]+weight,a[2]+weight/Math.max(8,score)]}}
export const accuracy=a=>a&&a.every(Number.isFinite)&&a[1]>=.1?Math.round((a[0]/a[1]+a[1]/a[2])/2):null
export {INFINITE}
