import {WORTH,ARRIVE} from './cards.mjs'
// Before the first move the cards lie face up and everybody takes one in turn. It uses the dealer's table, so clocks and moves wait for it.
export const PICK=15000,TABLE=8
// There and back again, so that whoever picks last picks twice. The first to move holds one card more, the others draw theirs when their turn comes.
export function rounds(sides,even){
 const first=sides[0],all=[...sides,...[...sides].reverse(),...sides]
 return even?all:[...all.slice(0,sides.length*2),first]
}
export function lay(a,order,pool,from=Date.now()){
 const left=[...pool],cards=[];while(cards.length<Math.max(TABLE,order.length+1))cards.push({id:left.splice(Math.floor(Math.random()*left.length),1)[0]})
 for(const c in a.hands)a.hands[c]=[]
 a.market={n:-1,draft:true,order,step:0,out:{},cards,ends:from+PICK+ARRIVE};return a
}
export const picker=m=>m?.draft?m.order[m.step]:undefined
export function take(a,side,i){
 const m=a.market,card=m.cards[i]
 if(picker(m)!==side)return 'Wait for your turn'
 if(!card)return 'Choose a card'
 if(card.sold)return 'Already taken'
 card.sold=side;a.hands[side].push(card.id);next(a)
}
function next(a){const m=a.market;m.step++;m.ends=Date.now()+PICK;if(m.step>=m.order.length)delete a.market}
// Somebody took too long, or is a computer.
export const favourite=(m,noise=0)=>m.cards.map((c,i)=>({i,v:c.sold?-1:(WORTH[c.id]??60)+Math.random()*noise})).sort((x,y)=>y.v-x.v)[0].i
export const hurry=a=>take(a,picker(a.market),favourite(a.market))
// Whoever left the table does not pick any more.
export function leave(a,side){const m=a.market;m.order=m.order.filter((c,i)=>i<m.step||c!==side);if(m.step>=m.order.length)delete a.market}
