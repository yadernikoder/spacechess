// Cardsman, our own engine. It plays by the rules of this table: joined sides, walls, fakes, zombies. And it knows what cards, bishoops and the shop are worth.
import {has,WORTH,BOUNTY,MONEY,CHECKS,INFINITE,CHESS,LIGHTNING,SHRINK,BOMB,FROZEN,ARMOR,GHOST,ZOMBIE,REBORN,under,askPrice,options,resolve,look,isFake} from './cards.mjs'
const VALUE=[0,100,320,335,500,950,20000],TYPE={p:1,n:2,b:3,r:4,q:5,k:6},CP={p:100,n:320,b:335,r:500,q:950,k:0}
const index=s=>(8-s[1])*8+s.charCodeAt(0)-97
// Where every piece may step from every square, once for each width of a joined board. Width 0 is an ordinary one.
const maps=[]
function map(wrap){
 if(maps[wrap])return maps[wrap]
 const low=wrap-1,wide=10-2*wrap,go=(s,dx,dy)=>{let x=s%8+dx;const y=(s>>3)+dy;if(y<0||y>7)return -1;if(wrap){if(x<low)x+=wide;else if(x>=low+wide)x-=wide}return x<0||x>7?-1:y*8+x}
 const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],hops=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]
 const all=Array.from({length:64},(_,s)=>s),ray=dirs.map(([x,y])=>all.map(s=>{const l=[];let t=s;for(let i=0;i<8;i++){t=go(t,x,y);if(t<0||t===s)break;l.push(t)}return l}))
 return maps[wrap]={ray,hop:all.map(s=>hops.map(([x,y])=>go(s,x,y)).filter(t=>t>=0)),bite:[1,-1].map(c=>all.map(s=>[1,-1].map(x=>go(s,x,-c)).filter(t=>t>=0)))}
}
// A little more for the middle, for pawns on their way, and for men who have left home.
const PLACE=Array.from({length:7},(_,t)=>Array.from({length:64},(_,s)=>{const x=s%8,y=s>>3,mid=3.5-Math.max(Math.abs(x-3.5),Math.abs(y-3.5)),up=6-y;return t===1?up*up*3+(x>1&&x<6&&up>1?9:0):t===2||t===3?mid*13-(y===7?14:0):t===4?(y===1?18:0)+(x>2&&x<5?6:0):t===5?mid*3:t===6?-mid*14+(y===7?10:0):0}))
const table=(board,stuck)=>{
 const b=new Int8Array(64),shut=new Uint8Array(64),dud=new Uint8Array(64);for(const p of board.board().flat())if(p)b[index(p.square)]=TYPE[p.type]*(p.color==='w'?1:-1)
 for(const s of board.walls||[])shut[index(s)]=1;for(const s of board.walls?.duds||[])dud[index(s)]=1;for(const s of stuck||[])dud[index(s)]|=2
 return {b,shut,dud,m:map(board.wrap||0)}
}
const still=({b,dud})=>{let n=0;for(let s=0;s<64;s++){const p=b[s];if(!p)continue;const t=p<0?-p:p,v=dud[s]&1?15:VALUE[t]+PLACE[t][p>0?s:s^56];n+=p>0?v:-v}return n}
function steps({b,shut,dud,m},side,prey){
 const list=[]
 for(let s=0;s<64;s++){
  const p=b[s]*side;if(p<=0||dud[s]&2)continue
  const land=t=>{const q=b[t]*side;if(q<0?!(dud[s]&1):q===0&&!prey)list.push((q<0?VALUE[-q]*8-VALUE[p]/16:0)*4096+4096*4096+s*64+t);return q===0}
  if(p===1){
   for(const t of m.bite[side>0?0:1][s])if(b[t]*side<0&&!shut[t])land(t)
   const one=s-8*side;if(one>=0&&one<64&&!b[one]&&!shut[one]){const last=one<8||one>55;if(!prey||last)list.push((last?6400:0)*4096+4096*4096+s*64+one);const two=one-8*side;if(!prey&&(s>>3)===(side>0?6:1)&&!b[two]&&!shut[two])list.push(4096*4096+s*64+two)}
  }else if(p===2){for(const t of m.hop[s])if(!shut[t])land(t)}
  else for(let d=p===3?4:0;d<(p===4?4:8);d++)for(const t of m.ray[d][s]){if(shut[t]||!land(t)||p===6)break}
 }
 return list.sort((x,y)=>y-x)
}
// What the side to move can count on. A king that can be taken is lost, so nobody has to be asked about check.
function search(at,side,depth,low,high,score,clock){
 const quiet=depth<=0;if(quiet){if(score>=high)return score;if(score>low)low=score;if(depth<-5||clock.left<=0)return low}
 clock.left--;const {b,dud}=at
 for(const code of steps(at,side,quiet)){
  const s=code%4096>>6,t=code%64,p=b[s],q=b[t],kind=p<0?-p:p,row=side>0?t:t^56,home=side>0?s:s^56,fake=dud[t]&1
  if(q&&(q===6||q===-6))return 20000+depth
  const made=kind===1&&(t<8||t>55),won=(q?fake?15:VALUE[q<0?-q:q]+PLACE[q<0?-q:q][side>0?t^56:t]:0)+(made?VALUE[5]+PLACE[5][row]:VALUE[kind]+PLACE[kind][row])-VALUE[kind]-PLACE[kind][home]
  const d1=dud[s],d2=dud[t];b[s]=0;b[t]=made?5*side:p;dud[t]=d1;dud[s]=0
  const v=-search(at,-side,depth-1,-high,-low,-(score+won),clock)
  b[s]=p;b[t]=q;dud[s]=d1;dud[t]=d2
  if(v>low){low=v;if(v>=high)return v}
 }
 return low
}
// The worth of a position for whoever is to move, in hundredths of a pawn.
export function think(board,depth=2,stuck,nodes=6000){
 const at=table(board,stuck),side=board.turn()==='w'?1:-1;return search(at,side,depth,-30000,30000,still(at)*side,{left:nodes})
}
// A card in the hand. The fifth good one is worth less than the first.
export const cardWorth=id=>isFake(id)?-20:Math.max(10,(WORTH[look(id)]-20)*1.6)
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
export const mark=(best,mine)=>Math.max(0,Math.min(100,103.1668*Math.exp(-.04354*Math.max(0,chance(best)-chance(mine)))-3.1669))
// Adds one decision to somebody's account, and reads the account.
export const book=(acc,side,score,weight=1)=>{const a=acc?.[side]||[0,0,0];return {...acc,[side]:[a[0]+score*weight,a[1]+weight,a[2]+weight/Math.max(8,score)]}}
export const accuracy=a=>a&&a[1]>=1?Math.round((a[0]/a[1]+a[1]/a[2])/2):null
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
 return Math.round((men+way*(mine-his))/10)/10
}
export {INFINITE}
