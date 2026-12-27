// What the computer could do with his turn: every move, every card, every spell on every target. Each is played out on a copy of the
// table, and Cardsman follows what comes of it move by move. The cards both sides can still use are part of the calculation.
import {FEIGN,MEDIC,INSURE,has,parts,payOf,dues,cracks,rim,deck,options,extensions,situation,resolve,load,isSpell,look,under,volley,tie,eats,BOUNTY,MONEY,CHECKS,BOMB,COIN,YOINK,SABOTAGE,PEEK,FAKE,TIMER,MIRROR,GHOST,ZOMBIE,NOPE,DECOY,FRIENDLY,DOUBLE,FROZEN,ARMOR,LIGHTNING,SHRINK,SNIPER,REBORN,BOOMERANG,GOLDEN,BAN,PACIFIST,ONWARD,TINY,HUNGRY,TIRED,DRUNK,POTATO,BLIND,PEACE,SOLO,GUARDS,BUTTER,RENT,COPY,WHEEL,CHESS,OPENED,MUDDLE,BULLET,CASH} from './cards.mjs'
import {casts,context,trial} from '../server/arcana.mjs'
import {call,cardWorth,deals,mark,stakes,moneyWorth} from './cardsman.mjs'
import {compare,dangers,index,spot,worth,TYPE,VALUE} from './deep.mjs'
const STEPS=[[4,3],[4,2],[3,4],[2,3],[3,2],[5,2]]
const T={p:1,n:2,b:3,r:4,q:5,k:6},other=c=>c==='w'?'b':'w'
const board=a=>{tie(a.mod,a.holes?.some(h=>h.edge)?a.edge:0);return load(a.fen,Object.assign((a.holes||[]).map(h=>h.square),{duds:(a.decoys||[]).map(d=>d.square)}))}
// A card kept is worth something too, but in a full hand less: the next one has no room.
// The strong ones wait for something better than a pawn.
const POWER={[LIGHTNING]:250,[SHRINK]:130,[SNIPER]:130,[REBORN]:110,[COIN]:120,[BOOMERANG]:100,[GOLDEN]:90}
const hold=(id,n)=>(POWER[id]||cardWorth(id)*.6)*(n>4?.35:n>3?.65:.85)
// The cards that lend a piece another step are played inside the calculation, up to four moves deep.
const loans=(hand,used=[])=>hand.flatMap((id,i)=>used.includes(i)||!T[deck[id]?.[1]]||!T[deck[id][2]]||id===DOUBLE?[]:[{a:T[deck[id][1]],b:T[deck[id][2]],cost:Math.round(hold(id,hand.length))}])
// What a side has agreed to, for as many of its moves as it lasts. `m` is the move it has just made, if it has.
const pledge=(arc,c,b,m,land)=>{
 const all=parts(arc.rule?.[c]);if(!all.length)return null
 const is=id=>all.find(r=>r.id===id),left=(arc.rule[c].left??5)-(m?1:0);if(left<1)return null
 const tired=is(TIRED),ban=is(BAN)?.piece
 return {left,bare:!!is(CHESS),ban:ban&&T[ban],calm:!!is(PACIFIST),onward:!!is(ONWARD),tiny:!!is(TINY),hungry:!!is(HUNGRY),peace:!!is(PEACE),same:!!is(COPY),tired:!!tired,at:m?index(land):tired?.square?index(tired.square):-1,picks:!m&&is(WHEEL)?.picks?.map(index),wrap:b.wrap?10-2*b.wrap:0,kind:0}
}
// What cannot be followed move by move still has a price: what a rule costs its owner for as long as it lasts.
const toll=(arc,c,b)=>{
 const all=parts(arc.rule?.[c]);if(!all.length)return 0
 const left=arc.rule[c].left??5,each={[DRUNK]:26,[BLIND]:40,[WHEEL]:30,[BUTTER]:12,[OPENED]:6,[MUDDLE]:6,[BULLET]:7,[POTATO]:14,[BAN]:11,[PACIFIST]:15,[ONWARD]:9,[TINY]:11,[HUNGRY]:13,[TIRED]:10,[PEACE]:10,[COPY]:12,[RENT]:9,[SOLO]:7,[GUARDS]:7};let n=all.reduce((v,r)=>v+(each[r.id]||0)*(r.id===BLIND?Math.min(left,r.turns??2):left),0)
 const rent=dues(b,c,arc.rule[c]);if(rent){const coins=arc.coins?.[c]||0;n+=moneyWorth(coins)-moneyWorth(Math.max(0,coins-rent*left))}
 return n
}
function sketch(b,arc,side,hand,used,foes,m){
 const at=spot();for(const p of b.board().flat())if(p)at.b[index(p.square)]=TYPE[p.type]*(p.color==='w'?1:-1)
 for(const h of arc.holes||[])at.shut[index(h.square)]=1
 for(const d of arc.decoys||[])if(at.b[index(d.square)])at.dud[index(d.square)]|=1
 for(const z of arc.zombies||[])if(at.b[index(z.square)])at.dud[index(z.square)]|=2
 for(const p of arc.portals||[]){at.gate??=new Int8Array(64).fill(-1);const [x,y]=p.squares.map(index);at.gate[x]=y;at.gate[y]=x}
 at.wrap=b.wrap||0;at.sunk=b.sunk||0;at.pay=has(arc.mod,MONEY)?1:0;at.zap=has(arc.mod,CHECKS)?1:0;const me=side==='w'?0:1;at.lend[me]=loans(hand,used);at.lend[1-me]=foes
 // Ice, armour and a golden king hold for one more turn, rules for a few.
 if(arc.ice){at.ice=index(arc.ice.square);at.iceSide=arc.ice.side==='w'?1:-1}
 if(arc.armor){at.safe=index(arc.armor.square);at.safeSide=arc.armor.side==='w'?1:-1}
 const own2=v=>v.side==='w'?1:-1;at.fading=[...(arc.holes||[]).filter(h=>!h.edge&&h.left).map(h=>[index(h.square),-1,own2(h),h.left]),...(arc.portals||[]).filter(p=>p.left).map(p=>[index(p.squares[0]),index(p.squares[1]),own2(p),p.left])]
 const land=m&&(m.bounce?m.from:m.exit||m.to);at.rules=['w','b'].map(c=>pledge(arc,c,b,c===side&&m,land));const type=m?T[b.get(land)?.type]:T[arc.trace?.[other(side)]];const own=at.rules[me],his=at.rules[1-me];if(m){if(his)his.kind=type||0}else if(own)own.kind=type||0
 if(!m){at.free=arc.shield===side;at.extra=!!arc.extra}
 return at
}
const value=(b,s)=>{const p=b.get(s);return p&&!(b.walls?.duds||[]).includes(s)?VALUE[TYPE[p.type]]:0}
// Where things that ride on a piece are after it has moved.
const ride=(arc,m)=>{const land=m.bounce?m.from:m.exit||m.to,gone=new Set([m.victim||m.to,m.exit].filter(Boolean)),go=l=>(l||[]).filter(v=>v.square===m.from||m.swap||!gone.has(v.square)).map(v=>v.square===m.from?{...v,square:land}:m.swap&&v.square===m.to?{...v,square:m.from}:v);return {...arc,decoys:go(arc.decoys),zombies:go(arc.zombies),ice:go(arc.ice?[arc.ice]:[]).filter(v=>v.side!==arc.fen.split(' ')[1])[0],armor:go(arc.armor?[arc.armor]:[]).filter(v=>v.side===arc.fen.split(' ')[1])[0],bombs:[...(arc.bombs||[]).filter(v=>v.ground),...go((arc.bombs||[]).filter(v=>!v.ground))]}}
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
  const p={body:send(slots,m),next:arc.extra?me:-me,base,seen,at:sketch(after,riding,side,hand,slots,foes,m),stay:!slots.length,plain:!slots.length,m,after,must:must?.move&&must.slots.join()===slots.join()&&must.move.from===m.from&&must.move.to===m.to&&must.move.promotion===m.promotion&&(must.move.exit===undefined||must.move.exit===m.exit)||undefined};if(p.must&&list.some(q=>q.must))p.must=undefined;list.push(p)
 }
 const plain=options(b,null,now);for(const m of plain)addMove([],m)
 if(spells){const walk=slots=>{for(const i of extensions(hand,slots)){if(!slots.length&&isSpell(hand[i])||slots.length>2||hand.indexOf(hand[i])<i&&!slots.length)continue;const next=[...slots,i];for(const m of options(b,next.map(k=>hand[k]),now))addMove(next,m);walk(next)}};walk([])}
 const extras=[]
 if(spells&&!now.encore){
  const all=casts(arc,side,hand,b,now,[NOPE]),limit=began+ms*.45,most=all.length>150?150/all.length:1
  const same=x=>must?.use!=null&&x.use===must.use&&[x.boost??[]].flat().join()===[must.boost??[]].flat().join()&&x.square===must.square&&[...(x.squares||[])].sort().join()===[...(must.squares||[])].sort().join()
  if(must)all.sort((x,y)=>same(y)-same(x))
  for(const body of all){
   const chosen=same(body)||undefined,id=hand[body.use],ids=[id,...(body.boost||[])].map((v,i)=>i?hand[v]:v),pay=ids.reduce((v,x)=>v+hold(x,n),0)
   if(!chosen&&body.squares&&most<1&&Math.random()>most||!chosen&&performance.now()>limit)continue
   // Some things cannot be calculated, only judged.
   if(id===COIN){list.push({body,must:chosen,coin:true,next:me,base:-pay+(arc.bombs?.length?dread(b,arc,foe)*.5:0),sure:ids.includes(DOUBLE),at:sketch(b,arc,side,hand,[body.use,...(body.boost||[])],foes)});continue}
   if([YOINK,SABOTAGE,PEEK,FAKE,TIMER].includes(id)){extras.push({body,must:chosen,base:id===YOINK?70-pay*.3:id===SABOTAGE?34-pay*.3:id===FAKE?26-pay*.3:id===PEEK?4:8});continue}
   const t=trial(arc,side,body,hand);if(!t)continue
   const c=t.arc,nb=board(c),turn=nb.turn()===side;let base=-pay
   if(id===FEIGN||id===MEDIC||id===INSURE){extras.push({body,must:chosen,base:(id===FEIGN?55:id===MEDIC?({q:300,r:180,b:110,n:110,p:40})[body.piece]||0:25)-pay*.5});continue}
   if(id===MIRROR){extras.push({body,must:chosen,base:hold(c.hands[side].at(-1),n)-pay});continue}
   if(id===BOMB&&ids.length<2){const s=body.square;let sum=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const q=String.fromCharCode(s.charCodeAt(0)+x)+(Number(s[1])+y),p=/^[a-h][1-8]$/.test(q)&&b.get(q);if(p&&p.type!=='k')sum+=value(b,q)*(p.color===foe?1:-1)}extras.push({body,must:chosen,base:sum*.3-pay});continue}
   if(id===GHOST&&ids.length<2){extras.push({body,must:chosen,base:14+value(b,body.square)*.03-pay*.4});continue}
   if(id===ZOMBIE){extras.push({body,must:chosen,base:115-value(b,body.square)*.55-pay*.5});continue}
   if(id===DECOY)base+=18
   if(c.bombs?.length)base+=dread(nb,c,foe)
   if(brink)base+=shaky(nb)
   list.push({body,must:chosen,next:turn?me:-me,base,at:sketch(nb,c,side,c.hands[side],[],foes),spell:id})
  }
 }
 board(arc)
 // A hidden hand may hold a step nobody expects. What stands where it could be hit is worth a little less.
 if(odds)for(const p of list)p.base-=dangers(p.at,me,STEPS)*odds*(p.next===me?.5:1)
 if(!list.length)return {list:extras.sort((x,y)=>y.base-x.base),depth:0,nodes:0}
 // Nobody who stands better walks in circles.
 for(const p of list)if(p.seen)p.base-=14*p.seen
 const left=Math.max(40,ms-(performance.now()-began)),r=compare(list,me,{ms:left,deepest,margin})
 // Next to a strong card the plain moves are only known not to be better. What the best of them is really worth has to be measured.
 if(!r.list[0].plain){
  const few=r.list.filter(p=>p.plain).slice(0,3)
  if(few.length){const kept=r.list.find(p=>p.must&&!few.includes(p));compare(few,me,{ms:Math.max(12,ms*.15),deepest:Math.max(1,r.depth)});const top=Math.max(...few.map(p=>p.v));for(const p of r.list)if(p.plain&&!few.includes(p)&&p!==kept)p.v=Math.min(p.v,top);r.list.sort((x,y)=>y.v-x.v)}
 }
 const still=r.list.find(p=>p.plain)?.v??r.list[0].v
 // What only helps on the side is free: the move comes after it.
 const free=extras.filter(e=>e.base>0||e.must).map(e=>({...e,v:still+e.base}))
 return {list:[...r.list,...free].sort((x,y)=>y.v-x.v),depth:r.depth,nodes:r.nodes,plans:list.length}
}
// A card that stays in the hand can still be played next turn. Here is what it will bring then, once the other side has answered:
// a strike that waits loses nothing, one that has to happen now does.
function later(arc,side,ms){
 const foe=other(side);if(arc.bare||!arc.hands[side].some(id=>isSpell(look(id))))return 0
 // He does not know what is coming, so any of his good answers may be the one. With open hands he picks the best against it.
 const all=plan({...arc,hands:{...arc.hands,[foe]:[]}},foe,{ms:Math.max(25,ms*.3),deepest:6,spells:false,margin:30}).list.filter(p=>p.m&&Math.abs(p.v)<20000),replies=all.filter(p=>p.v>=all[0].v-30).slice(0,3);if(!replies.length)return 0
 const gains=replies.map(({m,after})=>{
  const list=plan({...ride(arc,m),fen:after.fen(),extra:false},side,{ms:Math.max(60,ms*.7/replies.length),deepest:5}).list,still=list.find(p=>p.plain),best=list.find(p=>p.spell!=null)
  return still&&best&&Math.abs(best.v)<20000&&Math.abs(still.v)<20000?Math.max(0,best.v-still.v):0
 })
 return arc.open?Math.min(...gains):gains.reduce((n,v)=>n+v,0)/gains.length
}
const LIMIT=()=>typeof document==='undefined'?150:60
// Was it a good idea to do this now, next to everything else he could have done? A coin is judged before anybody knows how it lands.
export function judge(arc,side,body,elo,all=LIMIT()){
 const r=plan(arc,side,{ms:all*.6,deepest:12,must:body}),mine=r.list.find(p=>p.must);if(!mine)return null
 // The best few and his own are looked at once more, each alone and deeper, just like the bar will do.
 const me=side==='w'?1:-1,close=[mine,...r.list.filter(p=>p!==mine&&p.at&&!p.coin).slice(0,2)].filter(p=>p.at&&!p.coin),before=mine.v
 for(const p of close)p.v=sum((p.next===me?1:-1)*worth(p.at,p.next,30,Infinity,all*.4/close.length),p.base,p.next===me?0:1)
 if(!close.includes(mine))mine.v=before
 // Whoever moves and keeps a strong spell still has it.
 const calm=Math.max(-30000,...r.list.filter(p=>p.plain).map(p=>p.v)),burst=Math.max(-30000,...r.list.filter(p=>p.spell!=null).map(p=>p.v))
 if(burst>calm+40&&burst<20000&&mine.m&&mine.next!==me&&Math.abs(mine.v)<20000){const used=mine.body.slots,p=mine;p.v+=Math.min(burst-calm,later({...ride(arc,p.m),fen:p.after.fen(),extra:false,hands:{...arc.hands,[side]:arc.hands[side].filter((_,i)=>!used.includes(i))}},side,all*.45))}
 board(arc)
 for(const p of r.list)if(!close.includes(p)&&p!==mine)p.v=Math.min(p.v,Math.max(...close.filter(q=>q!==mine).map(q=>q.v),mine.v))
 // A man who can be taken, whether he was put there or left there: what do the cards do once somebody has taken him and left his post?
 let bait=0
 if(mine.m&&mine.next!==me&&Math.abs(mine.v)<20000&&!arc.bare){
  const {m,after}=mine,foe=other(side),land=m.bounce?m.from:m.exit||m.to,used=mine.body.slots,hands={...arc.hands,[side]:arc.hands[side].filter((_,i)=>!used.includes(i))},paid=board(arc).get(m.victim||m.to)?.color===foe?value(board(arc),m.victim||m.to):0
  const offered=after.board().flat().filter(p=>p?.color===side&&!'pk'.includes(p.type)&&VALUE[T[p.type]]-paid>=200).map(p=>({s:p.square,takers:after.attackers(p.square,foe),v:VALUE[T[p.type]]})).filter(p=>p.takers.length&&(!after.attackers(p.s,side).length||p.takers.some(q=>(VALUE[T[after.get(q).type]]||9000)<p.v-150))).map(p=>p.s)
  if(offered.length&&hands[side].length){
   const t={...ride(arc,m),fen:after.fen(),extra:false,hands},answers=plan({...t,hands:{...hands,[foe]:[]}},foe,{ms:Math.max(30,all*.25),deepest:6,spells:false,margin:30}).list.filter(p=>p.m),bite=answers.find(p=>!p.m.exit&&offered.includes(p.m.to)&&(p.m.to===land||p.v>=answers[0].v-60)),refuse=answers.find(p=>!offered.includes(p.m.to))
   if(bite&&bite.v<20000){
    const list=plan({...ride(t,bite.m),fen:bite.after.fen(),extra:false},side,{ms:Math.max(90,all*.6),deepest:6}).list,still=list.find(p=>p.plain),blow=list.find(p=>p.spell!=null||p.body.slots?.length)
    // Whoever set it up on purpose has found the very use the card was kept for, so its price hardly counts.
    const back=blow?(blow.body.slots||[blow.body.use,...(blow.body.boost||[])]).reduce((n,i)=>n+hold(look(hands[side][i]),hands[side].length),0)*.8:0
    if(still&&blow&&Math.abs(blow.v)<20000)blow.v+=back
    if(still&&blow&&blow.v>still.v+200){
     // He cannot see the card, so he may well take. With open hands he will do what is best for him.
     const calmly=refuse&&Math.abs(refuse.v)<20000?-refuse.v:blow.v,won=Math.min(blow.v,3000),sound=arc.open?Math.min(won,calmly):(won+calmly)/2
     if(sound>mine.v){mine.v=sound;bait=won-still.v}
    }
   }
  }
  board(arc)
 }
 // Cards can cost him a man of his own outright.
 const army=b=>b.reduce((n,x)=>n+(x*me>1&&x*me<6?VALUE[x*me]:0),0),given=mine.at&&!mine.coin?army(sketch(board(arc),arc,side,[],[],[]).b)-army(mine.at.b):0
 const plain=r.list.filter(p=>p.plain),top=r.list.reduce((x,p)=>p.v>x.v?p:x,mine),best=top.v,weight=body.move?1:.7
 if(!body.move&&!plain.length)return {score:100,grade:mine.v>-20000||mine.v>=best?'Best':'Blunder',weight}
 const only=r.list.length<2,foe=other(side),second=Math.max(-30000,...r.list.filter(p=>p!==mine&&(body.move||p.plain)).map(p=>p.v)),slip=['Mistake','Blunder','Miss'],slipped=arc.last?.color===foe&&slip.includes(arc.last.grade)||arc.cast?.color===foe&&slip.includes(arc.cast.grade),out={score:mark(best,mine.v),weight:weight*stakes(best),only}
 let gift=false,trap=false,taken=false
 if(body.move){
  // A piece on offer: may he take it, and what happens to him if he does?
  const b=board(arc),{m,after}=mine,man=b.get(m.from),land=m.bounce?m.from:m.exit||m.to,prey=b.get(m.victim||m.to),paid=prey?.color===foe?VALUE[T[prey.type]]:0,price=VALUE[T[man.type]],takers=after.attackers(land,foe).map(s=>({s,v:VALUE[T[after.get(s).type]]||9000})).sort((x,y)=>x.v-y.v);taken=paid>0
  gift=!'pk'.includes(man.type)&&takers.length>0&&price-paid>=200&&(takers[0].v<price-150||!after.attackers(land,side).length)
  if(bait)gift=true
  if(gift&&!bait){const bite=options(after,null,{}).find(x=>x.from===takers[0].s&&x.to===land);if(bite){const next=resolve(after,bite);trap=worth(sketch(next,ride(arc,m),side,arc.hands[side].map(look),body.slots,[]),me,20,Infinity,all*.12)>mine.v+250}}
 }
 if(given>=300&&(mine.spell!=null||mine.body.slots?.length))gift=true
 // Was there one way only? The others are measured on their own, for next to a favourite they are just known to be no better.
 let next=best
 if(!only&&top!==mine&&best>=300&&best<20000&&best-mine.v>=200){
  const rest=r.list.filter(p=>p!==top&&p!==mine&&p.at&&!p.coin).slice(0,5),t=Math.max(12,all*.4/Math.max(1,rest.length));next=mine.v
  for(const p of rest)next=Math.max(next,sum((p.next===me?1:-1)*worth(p.at,p.next,30,Infinity,t),p.base,p.next===me?0:1))
  for(const p of r.list)if(!p.at&&p!==top&&p!==mine)next=Math.max(next,p.v)
  board(arc)
 }
 out.grade=only?'Forced':call(best,mine.v,{second,next,elo,slack:bait?11:2,gift,taken,slipped})
 if(out.grade==='Brilliant')out.score=Math.max(out.score,98)
 if(trap&&['Excellent','Good','Inaccuracy'].includes(out.grade))out.grade='Tricky'
 if(out.grade==='Miss'&&top.body.move)out.missed=top.body.move.from+' → '+(top.body.move.exit||top.body.move.to)
 return out
}
// The bar: what the whole table is worth to White, in pawns, as far as somebody can know. The men many moves ahead with the cards he
// holds, the bishoops, the rules, the bombs, the bets and what is about to fall. Hidden cards count as average ones.
export function balance(arc,viewer,ms=LIMIT()){
 const b=board(arc),side=b.turn(),me=side==='w'?1:-1,known=c=>arc.open||c===viewer,hands={w:arc.hands.w.map(look),b:arc.hands.b.map(look)},mute=c=>parts(arc.rule?.[c]).some(r=>r.id===CHESS)
 const cards=c=>mute(c)?0:known(c)?hands[c].reduce((n,id)=>n+hold(id,hands[c].length),0):arc.hands[c].length*45
 const at=sketch(b,arc,side,known(side)?hands[side]:[],[],known(other(side))?loans(hands[other(side)]):[]),mine=known(side)&&hands[side].length>0&&!mute(side)&&!arc.bare,scare=c=>known(c)||mute(c)?0:dangers(at,c==='w'?-1:1,STEPS)*Math.min(.4,arc.hands[c].length/34)*(c===side?1:.5)
 let v=worth(at,me,30,Infinity,mine?ms*.4:ms)*me;v=sum(v,(scare(side)-scare(other(side)))*me)
 // It is his turn and we know his hand: every card he could play this very moment counts, not only the ones that lend a step.
 if(mine){
  const all=plan(arc,side,{ms:ms*.4,deepest:ms>300?30:8}).list,best=all.filter(p=>p.at&&!p.coin).slice(0,2),still=all.find(p=>p.plain)?.v??all[0]?.v??0;board(arc)
  // Spells that cost no move come on top, and a coin is worth trying when it promises more.
  const gifts=new Map();for(const p of all)if(!p.at)gifts.set(p.body.use,Math.max(gifts.get(p.body.use)||0,p.v-still));const coin=all.find(p=>p.coin),free=[...gifts.values()].reduce((n,x)=>n+Math.max(0,x),0)*.7+(coin&&all.indexOf(coin)<all.findIndex(p=>p.plain)?Math.max(0,coin.v-still)*.8:0)
  if(free)v=sum(v,free*me)
  for(const p of best){const w=sum((p.next===me?1:-1)*worth(p.at,p.next,30,Infinity,ms*.1),p.base,p.next===me?0:1)*me;if((w-v)*me>0)v=w}
 }
 // It is the other one's turn: what we hold will be there when he has moved.
 else if(known(other(side))&&hands[other(side)].length&&!mute(other(side))&&Math.abs(v)<20000){const n=later(arc,other(side),ms*.6);board(arc);v-=n*me}
 if(Math.abs(v)>20000){board(arc);return forced(v)}
 for(const c of ['w','b']){
  const bet=arc.bets?.[c]?.active;let own=cards(c)+moneyWorth(arc.coins?.[c]||0)-toll(arc,c,b);if(bet&&known(c))own+=moneyWorth(bet.stake*(bet.pays||2))*.3
  const p=parts(arc.rule?.[c]).find(r=>r.id===POTATO);if(p?.square&&p.fuse<2)own-=value(b,p.square)*.4
  if(known(c)){
   // What lies in front of him: a card just drawn, the best thing in the shop, money for a promise.
   if(arc.drawn?.[c]!=null)own+=hold(look(arc.drawn[c]),4)*.8
   if(arc.market?.cards?.length)own+=Math.max(0,...deals(arc,c).map(d=>d.gain))*.6
   const offer=arc.offer?.[c];if(offer)own+=Math.max(0,moneyWorth((arc.coins?.[c]||0)+payOf(offer,hands[c].length))-moneyWorth(arc.coins?.[c]||0)-toll({...arc,rule:{[c]:{...offer,left:5}}},c,b)-40)
  }
  // The dead walk on their own, the unseen are hard to answer, and a stopped clock helps nobody.
  own+=(arc.zombies||[]).filter(z=>z.side===c).reduce((n,z)=>n+[25,60,85,115][Math.min(3,z.left??3)]-value(b,z.square)*[1,.9,.75,.55][Math.min(3,z.left??3)],0)+(arc.ghost?.side===c?14:0)+(arc.veil&&arc.veil.side!==c?6:0)+(arc.gift===c?170:0)
  v+=c==='w'?own:-own
 }
 if(arc.bombs?.length)v+=dread(b,arc,'b')
 const brink=arc.bare?0:cracks(Math.min(arc.moved?.w||0,arc.moved?.b||0));if(brink)for(const p of b.board().flat())if(p&&p.type!=='k'&&rim(p.square,brink))v-=(p.color==='w'?1:-1)*value(b,p.square)*.35
 board(arc);return Math.round(Math.max(-MOST,Math.min(MOST,v/100))*10)/10
}
// Above 900 the bar means a mate: 997 is mate in three. 1000 is a game that is over.
export const TOP=1000,MOST=99
const forced=v=>Math.sign(v)*(TOP-Math.max(1,Math.ceil((30000-Math.abs(v))/2)))
// What a card costs does not make a mate any longer. One more half move does.
const sum=(v,base,plies=0)=>Math.abs(v)>20000?v-Math.sign(v)*plies:v+base
