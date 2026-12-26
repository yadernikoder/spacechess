// What the computer could do with his turn: every move, every card, every spell on every target. Each is played out on a copy of the
// table, and Cardsman follows what comes of it move by move. The cards both sides can still use are part of the calculation.
import {has,cracks,rim,deck,options,extensions,situation,resolve,load,isSpell,look,under,volley,tie,eats,BOUNTY,MONEY,CHECKS,BOMB,COIN,YOINK,SABOTAGE,PEEK,FAKE,TIMER,MIRROR,GHOST,ZOMBIE,NOPE,DECOY,FRIENDLY,DOUBLE,FROZEN,ARMOR,LIGHTNING,SHRINK,SNIPER,REBORN,BOOMERANG,GOLDEN} from './cards.mjs'
import {casts,context,trial} from '../server/arcana.mjs'
import {call,cardWorth,mark} from './cardsman.mjs'
import {compare,dangers,index,spot,TYPE,VALUE} from './deep.mjs'
const STEPS=[[4,3],[4,2],[3,4],[2,3],[3,2],[5,2]]
const T={p:1,n:2,b:3,r:4,q:5,k:6},other=c=>c==='w'?'b':'w'
const board=a=>{tie(a.mod,a.holes?.some(h=>h.edge)?a.edge:0);return load(a.fen,Object.assign((a.holes||[]).map(h=>h.square),{duds:(a.decoys||[]).map(d=>d.square)}))}
// A card kept is worth something too, but in a full hand less: the next one has no room.
// The strong ones wait for something better than a pawn.
const POWER={[LIGHTNING]:250,[SHRINK]:170,[SNIPER]:130,[REBORN]:110,[COIN]:120,[BOOMERANG]:100,[GOLDEN]:90}
const hold=(id,n)=>(POWER[id]||cardWorth(id)*.6)*(n>4?.35:n>3?.65:.85)
// The cards that lend a piece another step are played inside the calculation, up to four moves deep.
const loans=(hand,used=[])=>hand.flatMap((id,i)=>used.includes(i)||!T[deck[id]?.[1]]||!T[deck[id][2]]||id===DOUBLE||deck[id][1]==='k'?[]:[{a:T[deck[id][1]],b:T[deck[id][2]],cost:Math.round(hold(id,hand.length))}])
function sketch(b,arc,side,hand,used,foes){
 const at=spot();for(const p of b.board().flat())if(p)at.b[index(p.square)]=TYPE[p.type]*(p.color==='w'?1:-1)
 for(const h of arc.holes||[])at.shut[index(h.square)]=1
 for(const d of arc.decoys||[])if(at.b[index(d.square)])at.dud[index(d.square)]|=1
 for(const z of arc.zombies||[])if(at.b[index(z.square)])at.dud[index(z.square)]|=2
 for(const p of arc.portals||[]){at.gate??=new Int8Array(64).fill(-1);const [x,y]=p.squares.map(index);at.gate[x]=y;at.gate[y]=x}
 at.wrap=b.wrap||0;at.sunk=b.sunk||0;at.pay=has(arc.mod,MONEY)?1:0;at.zap=has(arc.mod,CHECKS)?1:0;const me=side==='w'?0:1;at.lend[me]=loans(hand,used);at.lend[1-me]=foes
 return at
}
const value=(b,s)=>{const p=b.get(s);return p&&!(b.walls?.duds||[]).includes(s)?VALUE[TYPE[p.type]]:0}
// Where things that ride on a piece are after it has moved.
const ride=(arc,m)=>{const land=m.bounce?m.from:m.exit||m.to,gone=new Set([m.victim||m.to,m.exit].filter(Boolean)),go=l=>(l||[]).filter(v=>v.square===m.from||m.swap||!gone.has(v.square)).map(v=>v.square===m.from?{...v,square:land}:m.swap&&v.square===m.to?{...v,square:m.from}:v);return {...arc,decoys:go(arc.decoys),zombies:go(arc.zombies),bombs:[...(arc.bombs||[]).filter(v=>v.ground),...go((arc.bombs||[]).filter(v=>!v.ground))]}}
// Who stands next to a bomb, and how soon it goes off. The enemy may still walk away from it, he himself may too.
const dread=(b,arc,foe)=>(arc.bombs||[]).reduce((n,v)=>{let sum=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const q=String.fromCharCode(v.square.charCodeAt(0)+x)+(Number(v.square[1])+y),p=/^[a-h][1-8]$/.test(q)&&b.get(q);if(p&&p.type!=='k')sum+=value(b,q)*(p.color===foe?1:-1)}return n+sum*(v.fuse<2?.8:v.fuse<3?.4:.2)},0)
export function plan(arc,side,{ms=500,deepest=30,spells=true,margin=0,must}={}){
 const began=performance.now(),hand=arc.hands[side].map(look),b=board(arc),now=situation(b,hand,context(arc,side)),me=side==='w'?1:-1,foe=other(side),n=hand.length,list=[],brink=arc.bare?0:cracks(Math.min(arc.moved?.w||0,arc.moved?.b||0)),shaky=x=>x.board().flat().reduce((v,p)=>v+(p&&p.type!=='k'&&rim(p.square,brink)?value(x,p.square)*(p.color===foe?.35:-.35):0),0),odds=arc.open?0:Math.min(.4,arc.hands[foe].length/34)
 // His cards count when they lie open.
 const foes=arc.open?loans(arc.hands[foe].map(look)):[],mod=arc.mod,his=b.board().flat().find(p=>p?.type==='k'&&p.color===foe)?.square
 const send=(slots,m)=>({slots,move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}})
 const addMove=(slots,m)=>{
  const after=resolve(b,m),ids=slots.map(i=>hand[i]);let base=-ids.reduce((v,id)=>v+hold(id,n),0)
  const prey=eats(b,m).filter(s=>b.get(s)?.color===foe);if(has(mod,MONEY))for(const s of prey)if(value(b,s)>50)base+=(BOUNTY[b.get(s).type]||0)*1.25
  if(has(mod,CHECKS)&&his&&after.isAttacked(his,side))base+=80
  const riding=ride(arc,m);if(arc.bombs?.length)base+=dread(after,riding,foe)
  if(brink)base+=shaky(after)
  if(m.friendly)base+=75;if(volley(ids))base+=120
  const seen=(arc.history||[]).filter(h=>h.fen?.split(' ')[0]===after.fen().split(' ')[0]).length
  const p={body:send(slots,m),next:-me,base,seen,at:sketch(after,riding,side,hand,slots,foes),stay:!slots.length,plain:!slots.length};list.push(p)
 }
 const plain=options(b,null,now);for(const m of plain)addMove([],m)
 if(spells){const walk=slots=>{for(const i of extensions(hand,slots)){if(!slots.length&&isSpell(hand[i])||slots.length>2||hand.indexOf(hand[i])<i&&!slots.length)continue;const next=[...slots,i];for(const m of options(b,next.map(k=>hand[k]),now))addMove(next,m);walk(next)}};walk([])}
 const extras=[]
 if(spells&&!now.encore){
  const all=casts(arc,side,hand,b,now,[NOPE]),limit=began+ms*.45,most=all.length>150?150/all.length:1
  const same=x=>must&&x.use===must.use&&[x.boost??[]].flat().join()===[must.boost??[]].flat().join()&&x.square===must.square&&[...(x.squares||[])].sort().join()===[...(must.squares||[])].sort().join()
  if(must)all.sort((x,y)=>same(y)-same(x))
  for(const body of all){
   const chosen=same(body)||undefined,id=hand[body.use],ids=[id,...(body.boost||[])].map((v,i)=>i?hand[v]:v),pay=ids.reduce((v,x)=>v+hold(x,n),0)
   if(!chosen&&body.squares&&most<1&&Math.random()>most||!chosen&&performance.now()>limit)continue
   // Some things cannot be calculated, only judged.
   if(id===COIN){list.push({body,must:chosen,coin:true,next:me,base:-pay+(arc.bombs?.length?dread(b,arc,foe)*.5:0),sure:ids.includes(DOUBLE),at:sketch(b,arc,side,hand,[body.use,...(body.boost||[])],foes)});continue}
   if([YOINK,SABOTAGE,PEEK,FAKE,TIMER].includes(id)){extras.push({body,must:chosen,base:id===YOINK?70-pay*.3:id===SABOTAGE?34-pay*.3:id===FAKE?26-pay*.3:id===PEEK?4:8});continue}
   const t=trial(arc,side,body,hand);if(!t)continue
   const c=t.arc,nb=board(c),turn=nb.turn()===side;let base=-pay
   if(id===MIRROR){extras.push({body,must:chosen,base:hold(c.hands[side].at(-1),n)-pay});continue}
   if(id===BOMB&&ids.length<2){const s=body.square;let sum=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const q=String.fromCharCode(s.charCodeAt(0)+x)+(Number(s[1])+y),p=/^[a-h][1-8]$/.test(q)&&b.get(q);if(p&&p.type!=='k')sum+=value(b,q)*(p.color===foe?1:-1)}extras.push({body,must:chosen,base:sum*.3-pay});continue}
   if(id===GHOST&&ids.length<2){extras.push({body,must:chosen,base:14+value(b,body.square)*.03-pay*.4});continue}
   if(id===ZOMBIE){extras.push({body,must:chosen,base:45-Math.abs(value(b,body.square)-320)*.2-pay*.5});continue}
   if(id===DECOY)base+=18
   if(c.bombs?.length)base+=dread(nb,c,foe)
   if(brink)base+=shaky(nb)
   list.push({body,must:chosen,next:turn?me:-me,base,at:Object.assign(sketch(nb,c,side,c.hands[side],[],foes),{ice:c.ice?.side===foe&&id===FROZEN?index(c.ice.square):-1,safe:c.armor?.side===side&&id===ARMOR?index(c.armor.square):-1}),spell:id})
  }
 }
 board(arc)
 // A hidden hand may hold a step nobody expects. What stands where it could be hit is worth a little less.
 if(odds)for(const p of list)p.base-=dangers(p.at,me,STEPS)*odds*(p.next===me?.5:1)
 if(!list.length)return {list:extras.sort((x,y)=>y.base-x.base),depth:0,nodes:0}
 // Nobody who stands better walks in circles.
 for(const p of list)if(p.seen)p.base-=14*p.seen
 const left=Math.max(40,ms-(performance.now()-began)),r=compare(list,me,{ms:left,deepest,margin})
 const still=r.list.find(p=>p.plain)?.v??r.list[0].v
 // What only helps on the side is free: the move comes after it.
 const free=extras.filter(e=>e.base>0||e.must).map(e=>({...e,v:still+e.base}))
 return {list:[...r.list,...free].sort((x,y)=>y.v-x.v),depth:r.depth,nodes:r.nodes,plans:list.length}
}
// Was it a good idea to play this card, on this target, now? Judged before anybody knows how the coin lands.
export function rateCast(arc,side,body){
 const r=plan(arc,side,{ms:typeof document==='undefined'?120:45,deepest:4,must:body}),mine=r.list.find(p=>p.must);if(!mine)return null
 // The only way out of a mate is the best one there is.
 const plain=r.list.filter(p=>p.plain),best=Math.max(mine.v,r.list[0].v);if(!plain.length)return {score:100,grade:mine.v>-20000||mine.v>=best?'Best':'Terrible',weight:.7}
 return {score:mark(best,mine.v),grade:call(best,mine.v,Math.max(...plain.map(p=>p.v))),weight:.7}
}
