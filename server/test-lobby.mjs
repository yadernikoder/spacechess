import assert from 'node:assert/strict'
import {handleGame} from './game.mjs'
let row,code
(await import('./arcana.mjs')).house.lots=0
const limits={},bank=[]
const db={batch:async l=>l.map(q=>q.run()),prepare(query){return {bind(...args){return {
 all(){return []},
 first(f){if(query.includes('select expires'))return limits[args[0]]?.[2];return query.includes('lockers')?undefined:query.includes('limits')?limits[args[0]]?.[1]:query.includes('ratings')?1200:row},
 run(){if(query.includes('lockers')){bank.push(args);return {meta:{changes:1}}}if(query.includes('limits')){limits[args[0]]=args;return {meta:{changes:1}}}
 row=query.startsWith('insert')?{state:args[1],rev:0}:{state:args[0],rev:row.rev+1}
 return {meta:{changes:1}}}
}}}}}
async function call(id,action,extra={}){
 const res=await handleGame(db,id,{code,action,...extra}),out=await res.json()
 // Real games deal at random. The checks below need known hands.
 if(action==='create'&&extra.arcana){const s=JSON.parse(row.state);assert.equal(s.arc.hands.w.length,3);assert.equal(s.arc.hands.b.length,extra.preget?3:2);if(!extra.preget)s.arc.hands={w:[0,1,5],b:[0,1]};row.state=JSON.stringify(s)}
 return out
}
for(const evaluation of [false,true])for(const ratings of [false,true]){
 const host=await call('w','create',{evaluation,ratings,seconds:180,cheats:evaluation,casual:ratings&&!evaluation})
 code=host.code
 const guest=await call('b','join')
 assert.equal(guest.evaluation,evaluation)
 assert.equal(guest.ratings,ratings)
 assert.equal(guest.clock.w,180000)
}
const host=await call('w','create',{arcana:true,seconds:300,ratings:true,evaluation:true})
code=host.code
assert.equal(host.arc.hand.length,3)
const guest=await call('b','join')
assert.deepEqual(guest.arc.hand,[0,1])
assert(!guest.arc.hands)
assert((await call('b','move',{ply:0,move:{from:'e7',to:'e5'}})).error)
assert((await call('w','move',{ply:0,slot:0,move:{from:'a1',to:'a3'}})).error)
let ply=0
for(const [from,to] of [['e2','e4'],['e7','e5'],['g1','f3'],['b8','c6'],['f1','c4'],['g8','f6']]){
 const result=await call(ply%2?'b':'w','move',{ply,move:{from,to}})
 assert.equal(result.arc.ply,++ply)
 assert(result.arc.last.grade)
}
// Three moves each: the dealer is here, and nobody wants anything.
const visit=await call('w','poll');assert.equal(visit.arc.market.cards.length,3);await call('w','move',{ply,out:true,market:3});await call('b','move',{ply,out:true,market:3})
const turn=await call('w','poll')
assert(turn.arc.discard)
const drawn=await call('w','move',{ply,discard:3})
assert.equal(drawn.arc.hand.length,5)
assert.equal(drawn.arc.ply,ply)
assert.equal(drawn.clock.start,turn.clock.start)
assert(!drawn.arc.discard)
const result=await call('w','move',{ply,slot:0,move:{from:'h1',to:'g2'}})
assert(result.error)
const end=await call('b','resign',{ply})
assert.equal(end.end,'White wins by resignation')
console.log('Lobby checks passed')
const second=await call('w','create',{arcana:true,ratings:true})
code=second.code
await call('b','join')
await call('w','move',{ply:0,move:{from:'a2',to:'a4'}})
await call('b','move',{ply:1,move:{from:'b7',to:'b5'}})
await call('w','move',{ply:2,move:{from:'a4',to:'a5'}})
await call('b','move',{ply:3,move:{from:'g7',to:'g6'}})
const capture=await call('w','move',{ply:4,slot:1,move:{from:'a5',to:'b6'}})
assert.equal(capture.arc.last.id,1)
assert.equal(capture.arc.last.victim,'b5')
assert.equal(capture.arc.hand.length,4)
assert.equal((await call('b','poll')).arc.fen,capture.arc.fen)
console.log('Online card capture passed')
const combo=await call('w','create',{arcana:true})
code=combo.code
await call('b','join')
const jump={ply:0,move:{from:'a1',to:'b3'}}
for(const slots of [[0,0],[2,0],[0,1],[3],[]]){
 assert((await call('w','move',{...jump,slots})).error)
}
const play=await call('w','move',{...jump,slots:[0,2]})
assert.deepEqual(play.arc.hand,[1])
assert.deepEqual(play.arc.last.ids,[0,5])
assert.match(play.arc.fen,/1R6/)
const third=(await call('b','poll')).arc.hand;assert.deepEqual(third.slice(0,2),[0,1]);assert.equal(third.length,3)
console.log('Combo tests passed')
assert.equal((await call('b','poll')).gaze,-1)
assert((await call('w','peek',{slot:0})).ok)
assert((await call('w','peek',{slot:9})).error)
const across=await call('b','poll')
assert.equal(across.gaze,0)
assert.equal(across.arc.rival,1)
assert.equal((await call('w','poll')).gaze,-1)
assert((await call('stranger','peek',{slot:0})).error)
console.log('Hover sharing passed')
assert.equal((await call('b','poll')).emote,undefined??0)
assert((await call('w','emote',{kind:3})).error,'not owned');assert((await call('w','emote',{kind:1,arg:12})).ok);assert((await call('w','emote',{kind:1,arg:12})).error,'thirty seconds')
assert((await call('w','emote',{kind:8})).error)
assert.equal((await call('b','poll')).emote%1e5,1012)
{
 const h=await call('w','create',{arcana:true,seconds:60});code=h.code;await call('b','join')
 const state=JSON.parse(row.state);state.arc.hands.w=[9];row.state=JSON.stringify(state)
 const cast=await call('w','move',{ply:0,use:0});assert.equal(cast.arc.cast.id,9);assert(cast.clock.w>0)
 const blind=await call('b','poll');assert.equal(blind.clock,null);assert.equal(blind.arc.veil.left,5)
 assert(!JSON.stringify(blind).includes('history'))
}
console.log('Emotes and hidden clock passed')
{
 const h=await call('w','create',{arcana:true,seconds:60});code=h.code;await call('b','join')
 const state=JSON.parse(row.state);state.arc.hands.w=[13];row.state=JSON.stringify(state)
 const cast=await call('w','move',{ply:0,use:0});assert(cast.clock.start>Date.now()+2000,'clock waits for the coin')
 const tails=cast.arc.cast.coin==='tails';assert.equal(cast.arc.ply,tails?1:0)
 const next=await call(tails?'b':'w','move',{ply:cast.arc.ply,move:{from:'e2',to:'e4'}});assert.equal(next.error,'Wait for the countdown')
}
console.log('Coin clock passed')
for(const open of [false,true,undefined,'yes']){
 const h=await call('w','create',{arcana:true,open});code=h.code
 const g=await call('b','join')
 assert.equal(g.arc.open,open===true)
 assert.deepEqual(g.arc.seen,open===true?[0,1,5]:undefined)
 if(open!==true)assert(!JSON.stringify(g).includes('hands'))
 await call('w','move',{ply:0,move:{from:'e2',to:'e4'}})
 const w=await call('w','poll');assert.deepEqual(w.arc.seen?.slice(0,2),open===true?[0,1]:undefined);assert.equal(w.arc.rival,3)
}
console.log('Open hands passed')
{// Nope on the enemy's turn, and secrets, through the real request handler
 const h=await call('w','create',{arcana:true,seconds:60});code=h.code;await call('b','join')
 const deal=(w,b)=>{const s=JSON.parse(row.state);s.arc.hands={w,b};row.state=JSON.stringify(s)}
 deal([15],[24,2]);const y=await call('w','move',{ply:0,use:0});assert.equal(y.arc.hand.length,1)
 const seen=await call('b','poll');assert.equal(seen.arc.nope,true);const slot=seen.arc.hand.indexOf(24)
 if(slot>=0){const r=await call('b','move',{ply:seen.arc.ply,use:slot});assert(!r.error);assert.equal(r.arc.cast.id,24);assert.deepEqual(r.arc.hand,[2]);assert(r.clock.w>59000)}
 deal([23,22],[3]);let p=(await call('w','poll')).arc.ply
 assert((await call('w','move',{ply:p,use:0})).error);assert(!(await call('w','move',{ply:p,use:0,square:'e2'})).error)
 let b=JSON.stringify(await call('b','poll'));assert(!b.includes('"square"')&&b.includes('"id":-1'));assert(!JSON.parse(b).arc.fen.split(' ')[0].endsWith('PPPPPPPP/RNBQKBNR'))
 assert(!(await call('w','move',{ply:p,use:0})).error);b=JSON.stringify(await call('b','poll'));assert(!b.includes('plant'))
 const m=await call('w','move',{ply:p,move:{from:'e2',to:'e4'}});assert.equal(m.arc.last.to,'e4')
 const after=await call('b','poll');assert.equal(after.arc.last,null);assert(after.arc.hand.every(v=>v<100))
}
console.log('Nope and secrets over the server passed')
{// Offers and rerolls over the server, hidden and open
 for(const open of [false,true]){
  const h=await call('w','create',{arcana:true,seconds:60,open});code=h.code;await call('b','join')
  const s=JSON.parse(row.state);s.arc.offer={w:{id:0,piece:'r'}};row.state=JSON.stringify(s)
  assert.equal((await call('b','poll')).arc.offer,undefined);assert((await call('b','move',{ply:0,rule:true})).error)
  const r=await call('w','move',{ply:0,rule:true});assert.equal(r.arc.coins,200);assert.equal(r.arc.hand.length,5);assert.equal(r.arc.rule.piece,'r')
  const f=await call('b','poll');assert.equal(f.arc.foeRule?.piece,open?'r':undefined);assert.equal(f.arc.foeCoins,open?200:undefined);assert(f.arc.rev>h.arc.rev)
  const t=await call('w','move',{ply:0,reroll:1});assert.equal(t.arc.coins,180);assert.equal(t.arc.price,40);assert.equal(t.clock.start,r.clock.start)
 }
}
console.log('Rules over the server passed')

{// Bullet over the server: either player's poll ends a turn that ran out
 const real=Date.now;let ahead=0;Date.now=()=>real()+ahead
 for(const seconds of [undefined,300]){
  const g=await call('w','create',{arcana:true,seconds});code=g.code;await call('b','join')
  const s=JSON.parse(row.state);s.arc.offer={w:{id:3}};row.state=JSON.stringify(s)
  const yes=await call('w','move',{ply:0,rule:true});assert.equal(yes.arc.hand.length,5);assert(yes.arc.dueIn>14000)
  assert.equal((await call('b','poll')).arc.dueIn,undefined)
  ahead+=10000;assert.equal((await call('b','poll')).arc.ply,0)
  ahead+=6500;const late=await call('b','poll');assert.equal(late.arc.ply,1);assert.equal(late.arc.cast.id,-2);assert.equal(late.arc.fen.split(' ')[1],'b')
  if(seconds){assert(late.clock.w<=285000&&late.clock.w>280000);assert.equal(late.clock.b,300000)}
  assert((await call('w','move',{ply:0,move:{from:'e2',to:'e4'}})).error)
  const go=await call('b','move',{ply:1,move:{from:'e7',to:'e5'}});assert(!go.error,go.error);assert.equal(go.arc.ply,2)
  // Late by a hair: the move itself finds out it is too late
  ahead+=20000;const slow=await call('w','move',{ply:2,move:{from:'e2',to:'e4'}});assert(slow.error);assert.equal((await call('w','poll')).arc.ply,3);assert.equal(JSON.parse(row.state).moves[2],'--')
 }
 Date.now=real
 console.log('Bullet over the server passed')
}

{// Preget over the server: the clock belongs to whoever is being waited for
 const real=Date.now;let ahead=0;Date.now=()=>real()+ahead
 const g=await call('w','create',{arcana:true,seconds:300,preget:true});assert(g.arc.open);assert(g.arc.preget);code=g.code;const j=await call('b','join');assert.equal(j.arc.seen.length,3)
 const s=JSON.parse(row.state);s.arc.hands.w=[0,1,2,3,4];s.arc.coins={w:100,b:0};row.state=JSON.stringify(s)
 ahead+=10000;const m=await call('w','move',{ply:0,move:{from:'e2',to:'e4'}});assert.equal(m.arc.burner,'w');assert(m.clock.w<=290000)
 assert((await call('b','move',{ply:1,move:{from:'e7',to:'e5'}})).error)
 ahead+=20000;const d=await call('w','move',{ply:1,discard:0});assert(!d.error,d.error);assert(!d.arc.burner);assert(d.clock.w<=270000&&d.clock.w>265000);assert.equal(d.clock.b,300000)
 ahead+=5000;const r=await call('w','move',{ply:1,reroll:0});assert(!r.error,r.error);assert.equal(r.clock.b,300000);assert.equal(r.clock.start,d.clock.start);assert.equal(r.arc.coins,90)
 const k=await call('b','move',{ply:1,move:{from:'e7',to:'e5'}});assert(!k.error,k.error);assert(k.clock.b<=295000);assert((await call('w','move',{ply:2,reroll:0})).error)
 Date.now=real
 console.log('Preget over the server passed')
}

{// The dealer stops both clocks, serves whoever pays first, and leaves when both are out or time is up
 const real=Date.now;let ahead=0;Date.now=()=>real()+ahead
 const g=await call('w','create',{arcana:true,seconds:300});code=g.code;await call('b','join')
 const s=JSON.parse(row.state);s.arc.moved={w:8,b:8};s.arc.coins={w:100,b:100};row.state=JSON.stringify(s)
 await call('w','move',{ply:0,move:{from:'e2',to:'e4'}});ahead+=5000;const o=await call('b','move',{ply:1,move:{from:'e7',to:'e5'}});assert(o.arc.market,o.error);assert.equal(o.clock.start,0);assert(o.clock.b<=295000)
 ahead+=9000;const q=await call('w','poll');assert(q.arc.market.endsIn<23000);assert.equal(q.clock.start,0);assert((await call('w','move',{ply:2,move:{from:'d2',to:'d4'}})).error)
 const pickN=q.arc.market.cards.findIndex(c=>!c.mystery),card=q.arc.market.cards[pickN],b=await call('b','move',{ply:7,buy:pickN,market:9,swap:0});assert(!b.error,b.error);assert.equal(b.arc.coins,100-card.price);assert(b.arc.hand.includes(card.id))
 assert.equal((await call('w','move',{ply:2,buy:pickN,market:9})).error,'Already sold');assert(!(await call('w','move',{ply:2,out:true,market:9})).error);assert((await call('b','poll')).arc.market.out.w)
 ahead+=25000;const z=await call('b','poll');assert(!z.arc.market);assert(z.clock.start>0);assert.equal(z.clock.w,q.clock.w,'no time was lost');assert.equal(z.arc.ply,2)
 ahead+=4000;const y=await call('w','move',{ply:2,move:{from:'d2',to:'d4'}});assert(!y.error,y.error);assert(y.clock.w<=q.clock.w-4000&&y.clock.w>q.clock.w-6000)
 Date.now=real
}
{const g=await call('w','create',{arcana:true,seconds:300});code=g.code;await call('b','join')
 const s=JSON.parse(row.state);s.arc.coins={w:100,b:100};row.state=JSON.stringify(s)
 assert.equal((await call('b','peek',{slot:11})).ok,true);assert.equal((await call('w','poll')).gaze,11);assert((await call('b','peek',{slot:7})).error);assert.equal((await call('b','peek',{slot:30})).ok,true);assert.equal((await call('w','poll')).gaze,30);assert((await call('b','peek',{slot:29})).error)
 const m=await call('w','move',{ply:0,move:{from:'e2',to:'e4'}});assert(!m.error,m.error);assert(m.clock.w<=300000)
 console.log('Dealer and bribe over the server passed')
}

{// Open bids, frozen clocks, and brooks for the winner
 const h=await call('w','create',{arcana:true,seconds:300});code=h.code;await call('b','join')
 const s=JSON.parse(row.state);s.paired=true;s.arc.coins={w:80,b:60};s.arc.market={n:10,ends:Date.now()+30000,out:{},cards:[],lot:3,bids:{}};s.clock.start=0;row.state=JSON.stringify(s)
 const w=await call('w','move',{ply:0,bid:30,market:10});assert(!w.error,w.error);assert.equal(w.arc.market.bids.w,30)
 const b=await call('b','poll');assert.equal(b.arc.market.bids.w,30);assert.equal(b.clock.start,0)
 assert((await call('b','move',{ply:0,bid:61,market:10})).error);assert(!(await call('b','move',{ply:0,bid:31,market:10})).error);assert(!(await call('w','move',{ply:0,bid:35,market:10})).error)
 const d=await call('b','move',{ply:0,out:true,market:10});assert.deepEqual(d.arc.sold.bids,{w:35,b:31});assert.equal(d.arc.sold.winner,'w');assert.equal(d.arc.coins,60);assert(d.clock.start>Date.now()+3000)
 const was=bank.length,e=await call('b','resign',{ply:0});assert.deepEqual(e.paid,{side:'b',n:2});assert.deepEqual(bank.slice(was).map(r=>r.slice(0,2)),[['w',4],['b',2]]);assert.deepEqual((await call('w','poll')).paid,{side:'w',n:4});assert.equal(bank.length,was+2)
 console.log('Auction and brooks passed')
}

{// Classic game: every move is replayed from its short name
 const h=await call('w','create',{ratings:true});code=h.code;await call('b','join')
 const line=[['e2','e4'],['e7','e5'],['g1','f3'],['b8','c6'],['f1','c4'],['g8','f6'],['e1','g1'],['f6','e4'],['d1','e2'],['e4','f2'],['f3','e5'],['f2','h1'],['e5','c6'],['d8','e7'],['c6','e7']]
 let r;for(const [i,[from,to]] of line.entries()){r=await call(i%2?'b':'w','move',{ply:i,move:{from,to}});assert(!r.error,r.error+' '+from+to)}
 assert.equal(r.moves[6],'O-O');assert.equal(r.moves.length,line.length)
 const m=await call('w','create',{});code=m.code;await call('b','join')
 for(const [i,[from,to]] of [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']].entries())r=await call(i%2?'b':'w','move',{ply:i,move:{from,to}})
 assert((await call('w','move',{ply:4,move:{from:'a2',to:'a3'}})).error,'mate is the end');console.log('Classic game passed')
}
