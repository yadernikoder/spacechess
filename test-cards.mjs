import assert from 'node:assert/strict'
import {Chess} from './chess.js'
import {options,resolve,draw,deck} from './src/cards.mjs'
const find=(board,id,from,to)=>options(board,id).find(m=>m.from===from&&m.to===to)
const start=new Chess()
assert.equal(options(start,null).length,20)
assert.equal(options(start,0).length,0)
const vault=resolve(start,find(start,2,'a1','b3'))
assert.equal(vault.get('b3').type,'r')
assert.equal(vault.turn(),'b')
assert.equal(vault.getCastlingRights('w').q,false)
const open=new Chess('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1')
const next=resolve(open,find(open,0,'a1','d4'))
assert.equal(next.get('d4').type,'r')
assert.equal(next.get('h1').type,'r')
assert.equal(next.inCheck(),false)
const ep=new Chess('4k3/8/8/8/3Pp3/8/8/4K3 w - - 0 1')
assert(!find(ep,null,'d4','e5'))
const moved=resolve(ep,find(ep,1,'d4','e5'))
assert(!moved.get('e4'))
assert.equal(moved.get('e5').type,'p')
assert(!find(new Chess('4k3/8/8/8/r2Pp2K/8/8/8 w - - 0 1'),1,'d4','e5'))
assert.equal(options(new Chess('4k3/8/8/8/8/8/3pP3/7K b - - 0 1'),1).length,4)
const full=[0,1,2,3,4]
assert.deepEqual(draw(full),full)
assert.deepEqual(draw(full,2).slice(0,4),[0,1,3,4])
for(const id of [0,1,2,3,4,5,6]){
 const board=new Chess('4k3/8/8/8/3Pp3/8/8/RNBQK3 w Q - 0 1')
 const moves=options(board,id)
 assert(moves.length)
 for(const m of moves)assert.equal(resolve(board,m).turn(),'b')
}
console.log('Card rules passed')
// Special cards and eating the king.
import {castable,load,situation,canPlay,REDO,PASS,TIMER,FISH,CASTLE,GOLDEN} from './src/cards.mjs'
import {initial,playArc,publicArc,context} from './server/arcana.mjs'
const pairUp=(C,board,id,ctx,a=C.aims(board,id,ctx)[0])=>{return a?[a,C.aims(board,id,ctx,a)[C.spans(id)?0:1]]:[]}
const table=(fen,w=[],b=[],timed)=>{const s={arc:{...initial(timed),hands:{w,b}},moves:[]};if(fen)s.arc.fen=fen;return s}
const {house:HOUSE}=await import('./server/arcana.mjs');HOUSE.judge=HOUSE.strip=false;HOUSE.lots=0;HOUSE.shop=false
;(await import('./server/arcana.mjs')).house.dark=false
const shoo=s=>{const m=s.arc.market;if(m)for(const c of ['w','b'])if(s.arc.market)playArc(s,c,{out:true,market:m.n})}
const go=(s,side,from,to,slots=[])=>playArc(s,side,{slots,move:{from,to}})
{// Redo: back one full move, card spent, same side to play.
 const s=table(null,[REDO],[]),start=s.arc.fen
 assert(playArc(s,'w',{use:0}))
 go(s,'w','e2','e4');const mid=s.arc.fen;go(s,'b','d7','d5')
 assert.equal(playArc(s,'w',{use:0}),undefined)
 assert.equal(s.arc.fen,start);assert.deepEqual(s.arc.cast.undone,[{from:'d7',to:'d5'},{from:'e2',to:'e4'}])
 assert(!s.arc.hands.w.includes(REDO)||s.arc.hands.w.length===1)
 assert.equal(go(s,'w','d2','d4'),undefined);assert.notEqual(mid,s.arc.fen)
}
{// Let me pass
 const s=table(null,[PASS],[])
 const list=options(load(s.arc.fen),PASS)
 assert.deepEqual(list.map(m=>m.to).sort(),['c3','e3','g3'])
 assert.equal(go(s,'w','e1','e3',[0]),undefined)
 assert.equal(load(s.arc.fen).get('e3').type,'k');assert.equal(load(s.arc.fen).getCastlingRights('w').k,false)
 assert(!options(load('4r1k1/8/8/8/8/8/4P3/4K3 w - - 0 1'),PASS).some(m=>m.to==='e3'))
}
{// Castle: moved king, vertical, in check, blocked, unsafe landing
 const c=fen=>options(load(fen),CASTLE)
 assert.deepEqual(c('6k1/8/8/8/3K3R/8/8/8 w - - 0 1').map(m=>[m.to,m.rook.to]),[['f4','e4']])
 assert.deepEqual(c('6k1/8/3R4/8/8/3K4/8/8 w - - 0 1').map(m=>[m.to,m.rook.to]),[['d5','d4']])
 assert.equal(c('6k1/8/8/8/3KN2R/8/8/8 w - - 0 1').length,0)
 assert.equal(c('6k1/8/8/8/3KR3/8/8/8 w - - 0 1').length,0)
 assert.equal(c('5rk1/8/8/8/3K3R/8/8/8 w - - 0 1').length,0)
 assert.equal(c('3r2k1/8/8/8/3K3R/8/8/8 w - - 0 1').length,1)
 const s=table('6k1/8/8/8/3K1R2/8/8/8 w - - 0 1',[CASTLE],[]);assert.equal(go(s,'w','d4','f4',[0]),undefined)
 const b=load(s.arc.fen);assert.equal(b.get('f4').type,'k');assert.equal(b.get('e4').type,'r');assert(!b.get('d4'))
}
{// Timer: five enemy moves, timed games only
 assert(playArc(table(null,[TIMER],[]),'w',{use:0}))
 const s=table(null,[TIMER],[],true);assert.equal(playArc(s,'w',{use:0}),undefined)
 const seq=[['g1','f3'],['g8','f6'],['f3','g1'],['f6','g8']]
 for(let i=0;i<10;i++){const side='wb'[i%2];assert(s.arc.veil,'veiled '+i);if(s.arc.discard)assert(playArc(s,side,{discard:-1})),playArc(s,side,{discard:s.arc.hands[side].length-1});assert.equal(go(s,side,...seq[i%4]),undefined)}
 assert(!s.arc.veil)
}
{// Checkmate is the end, unless a card gets the king out. Nobody ever eats one.
 const {HOLE,WALL,DECOY,SHRINK,LIGHTNING,COIN,NOPE,YOINK,FROZEN,BOMB,MIRROR}=await import('./src/cards.mjs'),{rescue}=await import('./server/arcana.mjs')
 // Nothing is drawn under the no cards rule, so the hand is exactly what it says.
 const mate=(hand,more={})=>{const s=table('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',[],[]);s.arc.rule={b:{id:2,left:9}};Object.assign(s.arc,more);assert.equal(go(s,'w','a1','a8'),undefined);delete s.arc.rule;const now=s.end;delete s.end;s.arc.hands.b=hand;return {s,now,way:rescue(s,'b')}}
 assert.equal(mate([]).now,'White wins by checkmate')
 for(const hand of [[],[COIN],[YOINK],[FROZEN],[0]])assert(!mate(hand).way,'saved by '+hand)
 for(const hand of [[HOLE],[WALL],[DECOY],[LIGHTNING],[SHRINK],[GOLDEN],[PASS]]){
  const {s,way}=mate(hand);if(hand[0]===SHRINK||hand[0]===PASS&&!way)continue
  assert(way,'not saved by '+hand);assert.equal(playArc(s,'b',way),undefined);assert(!s.end)
 }
 // No plain move is left to him, and whatever leaves him in check loses at once.
 const {s}=mate([HOLE]);assert(go(s,'b','h7','h6'));assert(situation(load(s.arc.fen),[HOLE],{}).trapped)
 assert.equal(playArc(s,'b',{use:0,square:'a1'}),undefined);assert.equal(s.end,'White wins by checkmate')
 console.log('Instant mate passed')
}
{// Golden king: any piece may move, no eating next turn, then the danger is real again.
 const s=table('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',[],[GOLDEN]);go(s,'w','a1','a8')
 delete s.end;s.arc.hands.b=[GOLDEN];assert(go(structuredClone(s),'b','h7','h6'))
 assert.equal(playArc(s,'b',{use:0}),undefined);assert.equal(publicArc(s,'w').shield,'b')
 assert.equal(go(s,'b','f7','f6'),undefined)
 s.arc.hands.w=[];assert(go(s,'w','a8','g8'),'protected')
 assert.equal(go(s,'w','g1','f1'),undefined);assert(!s.arc.shield)
 assert(load(s.arc.fen).inCheck())
 assert(playArc(table(null,[GOLDEN],[]),'w',{use:0}),'only in check')
}
{const s=table('7k/5Q2/8/8/8/8/8/K7 b - - 0 1',[],[]);assert(!canPlay(load(s.arc.fen),[]));}
assert(playArc(table(null,[FISH],[]),'w',{use:0}),'retired')
assert(playArc(table(null,[FISH],[]),'w',{slots:[0],move:{from:'e2',to:'e4'}}))
console.log('Special cards passed')
{// Flip a Coin
 const {COIN}=await import('./src/cards.mjs'),luck=Math.random,toss=(s,side,v)=>{Math.random=()=>v;const r=playArc(s,side,{use:s.arc.hands[side].indexOf(COIN)});Math.random=luck;return r}
 let s=table(null,[COIN],[])
 assert.equal(toss(s,'w',.9),undefined);assert.equal(s.arc.cast.coin,'tails');assert.equal(load(s.arc.fen).turn(),'b');assert.equal(s.moves.length,1)
 assert.equal(s.arc.last,null);assert.equal(go(s,'b','e7','e5'),undefined);assert.equal(s.moves.length,2)
 s=table(null,[COIN,COIN],[]);assert.equal(toss(s,'w',.1),undefined);assert.equal(s.arc.cast.coin,'heads');assert.equal(s.moves.length,0)
 assert(toss(s,'w',.1),'one coin at a time')
 go(s,'w','e2','e4');assert.equal(load(s.arc.fen).turn(),'w');assert.equal(s.moves.length,2);assert.equal(s.arc.hands.b.length,0)
 assert.equal(go(s,'w','d2','d4'),undefined);assert.equal(load(s.arc.fen).turn(),'b');assert.equal(s.moves.length,3);assert.equal(s.arc.hands.b.length,1)
 go(s,'b','e7','e5');s.arc.hands.w=[REDO];assert.equal(playArc(s,'w',{use:0}),undefined)
 assert.equal(s.arc.fen.split(' ')[0],load(new Chess().fen()).fen().split(' ')[0]);assert.equal(s.arc.cast.undone.length,3)
 // The second move may give check again but never eats the king.
 s=table('4k3/8/8/8/8/8/8/R3K3 w - - 0 1',[COIN],[]);toss(s,'w',.1);go(s,'w','a1','a8');assert.equal(load(s.arc.fen).turn(),'w')
 assert(go(s,'w','a8','e8'));s.arc.hands.w=[]
 assert.equal(go(s,'w','e1','e2'),undefined);assert(!s.end)
 // Not while in check.
 s=table('4k3/8/8/8/8/8/8/R3K3 b - - 0 1',[],[COIN]);go(s,'b','e8','e7');go(s,'w','a1','a7');s.arc.hands.b=[COIN];delete s.arc.drawn;assert(load(s.arc.fen).inCheck());assert(toss(s,'b',.9))
 let heads=0;for(let i=0;i<4000;i++){const t=table(null,[COIN],[]);playArc(t,'w',{use:0});heads+=t.arc.cast.coin==='heads'}
 assert(Math.abs(heads-2000)<200,'fair coin '+heads)
 for(let g=0;g<20;g++){const t={arc:initial(),moves:[]};let n=0
  while(!t.end&&n++<160){shoo(t);const a=t.arc,board=load(a.fen),side=board.turn(),hand=a.hands[side];if(a.discard){hand[0]=COIN;playArc(t,side,{discard:1});continue}
   assert.equal(t.moves.length%2?'b':'w',side,'turn parity')
   if(Math.random()<.5&&!a.extra&&!a.bonus&&!board.inCheck()){hand.push(COIN);assert.equal(playArc(t,side,{use:hand.length-1}),undefined);continue}
   const list=options(board,null,situation(board,hand,context(a)))
   if(!list.length)break
   assert.equal(playArc(t,side,{slots:[],move:list[Math.random()*list.length|0]}),undefined)}}
}
console.log('Coin passed')
{// Equals, Double, Yoink, Sabotage
 const {EQUALS,YOINK,SABOTAGE,DOUBLE,extensions}=await import('./src/cards.mjs')
 const to=(fen,ids)=>options(load(fen),ids).map(m=>m.from+m.to+(m.promotion||'')).sort()
 const e=to('6k1/8/8/8/3K4/8/8/7r w - - 0 1',[EQUALS]);assert(e.includes('d4a7')&&e.includes('d4d8')&&e.includes('d4a4'));assert(!e.includes('d4h4'));assert(!e.includes('d4d1'))
 let s=table('6k1/7p/8/3p4/8/8/3K4/8 w - - 0 1',[EQUALS],[]);assert.equal(go(s,'w','d2','d5',[0]),undefined);assert.equal(load(s.arc.fen).get('d5').type,'k');assert(!s.end)
 assert(to('6k1/8/8/8/3K4/8/8/8 w - - 0 1',[EQUALS,6]).includes('d4e6'),'king, queen, knight')
 const start=new Chess().fen()
 assert.deepEqual(to(start,[DOUBLE]).length,8);assert(to(start,[DOUBLE,DOUBLE]).includes('e2e6'));assert.equal(to(start,[DOUBLE,DOUBLE,DOUBLE]).length,0)
 assert.deepEqual(to('6k1/8/8/8/P7/8/8/6K1 w - - 0 1',[DOUBLE,DOUBLE]),['a4a8b','a4a8n','a4a8q','a4a8r'])
 assert.equal(to('6k1/8/8/n7/P7/8/8/6K1 w - - 0 1',[DOUBLE]).length,0);assert.equal(to('4r1k1/8/8/8/4P3/8/8/4K3 w - - 0 1',[DOUBLE]).length,1)
 assert.deepEqual(to('6k1/3p4/8/8/8/8/8/6K1 b - - 0 1',[DOUBLE,DOUBLE]),['d7d3'])
 assert.equal(to(start,[DOUBLE,1]).length,0);assert.deepEqual(extensions([DOUBLE,1,DOUBLE,5],[0]),[2])
 s=table(null,[DOUBLE,DOUBLE],[]);assert.equal(go(s,'w','e2','e6',[0,1]),undefined);assert.equal(s.arc.hands.w.length,0)
 s=table(null,[YOINK],[3]);assert.equal(playArc(s,'w',{use:0}),undefined);assert.deepEqual(s.arc.hands,{w:[3],b:[]});assert.equal(s.arc.cast.card,3);assert.equal(load(s.arc.fen).turn(),'w')
 assert(playArc(table(null,[YOINK],[]),'w',{use:0}),'nothing to steal')
 s=table(null,[SABOTAGE,YOINK],[1,2,3]);s.arc.open=true
 assert(playArc(s,'w',{use:0}),'must pick');assert(playArc(s,'w',{use:0,pick:3}));assert.deepEqual(s.arc.hands.w,[SABOTAGE,YOINK])
 assert.equal(playArc(s,'w',{use:0,pick:1}),undefined);assert.deepEqual(s.arc.hands,{w:[YOINK],b:[1,3]})
 assert.equal(playArc(s,'w',{use:0,pick:1}),undefined);assert.deepEqual(s.arc.hands,{w:[3],b:[1]})
 const got=new Set();for(let i=0;i<60;i++){const t=table(null,[SABOTAGE],[1,2,3]);playArc(t,'w',{use:0});got.add(t.arc.cast.slot)};assert.equal(got.size,3,'no pick, any card')
 for(let i=0;i<3000;i++)assert.notEqual(draw([],undefined,true)[0],FISH)
}
console.log('Equals, Yoink, Sabotage and Double passed')
{// Random starting hands
 const seen=new Set(),pairs=new Set()
 for(let i=0;i<4000;i++){const {hands}=initial(i%2>0);assert.equal(hands.w.length,3);assert.equal(hands.b.length,2);for(const id of [...hands.w,...hands.b]){assert(id!==FISH);if(!(i%2))assert(id!==TIMER);seen.add(id)}pairs.add(hands.w.join())}
 assert(!seen.has(40)); assert.equal(seen.size,deck.length-2);assert(pairs.size>500)
}
console.log('Random starts passed')
{// Mirror, Frozen, Boomerang, Swap, Fake, Ghost, Nope
 const C=await import('./src/cards.mjs'),{MIRROR,FROZEN,BOOMERANG,SWAP,FAKE,GHOST,NOPE,YOINK,DOUBLE,COIN,look,isFake}=C,{glimpse}=await import('./server/arcana.mjs')
 const ok=r=>assert.equal(r,undefined),use=(s,side,id,more)=>playArc(s,side,{use:s.arc.hands[side].findIndex(v=>v===id),...more})
 const list=(fen,id)=>options(load(fen),[id]).map(m=>m.from+m.to)
 // Mirror
 let s=table(null,[2],[MIRROR]);assert(use(s,'w',MIRROR));ok(go(s,'w','a1','b3',[0]));s.arc.hands.b=[MIRROR];ok(use(s,'b',MIRROR));assert.deepEqual(s.arc.hands.b,[2]);ok(go(s,'b','a8','b6',[0]))
 s=table(null,[MIRROR],[]);assert(use(s,'w',MIRROR),'nothing to copy')
 // Frozen
 s=table(null,[FROZEN],[]);assert(use(s,'w',FROZEN));assert(use(s,'w',FROZEN,{square:'e8'}),'no king');assert(use(s,'w',FROZEN,{square:'e2'}));ok(use(s,'w',FROZEN,{square:'g8'}))
 ok(go(s,'w','e2','e4'));assert(go(s,'b','g8','f6'));ok(go(s,'b','e7','e5'));assert(!s.arc.ice);ok(go(s,'w','d2','d4'));ok(go(s,'b','g8','f6'))
 s=table('4k2r/8/8/8/8/8/8/4K3 w k - 0 1',[FROZEN],[]);ok(use(s,'w',FROZEN,{square:'h8'}));ok(go(s,'w','e1','d1'));assert(go(s,'b','e8','g8'),'no castling with a frozen rook')
 s=table('7k/8/6K1/8/8/8/p7/5Q2 w - - 0 1',[FROZEN],[]);ok(use(s,'w',FROZEN,{square:'a2'}));ok(go(s,'w','f1','e1'));s.arc.hands.b=[];if(!s.end)assert(!s.arc.ice||options(load(s.arc.fen),null,context(s.arc)).length)
 // Boomerang
 assert.deepEqual(list('4k3/8/8/3p4/8/8/8/3QK3 w - - 0 1',BOOMERANG),['d1d5'])
 s=table('4k3/7p/8/3p4/8/8/8/3QK3 w - - 0 1',[BOOMERANG],[]);ok(go(s,'w','d1','d5',[0]));assert(!load(s.arc.fen).get('d5'));assert.equal(load(s.arc.fen).get('d1').type,'q');assert.equal(s.arc.last.back,true);assert.equal(load(s.arc.fen).turn(),'b')
 assert(!list('4k3/8/8/8/8/8/3r4/3K4 w - - 0 1',BOOMERANG).length===false)
 assert(!list('4k3/8/4q3/8/4R2p/8/8/4K3 w - - 0 1',BOOMERANG).includes('e4e8'))
 assert.deepEqual(list('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',BOOMERANG),['e5d6'])
 s=table('4k3/7p/8/3pP3/8/8/8/4K3 w - d6 0 1',[BOOMERANG],[]);ok(go(s,'w','e5','d6',[0]));assert(!load(s.arc.fen).get('d5'));assert.equal(load(s.arc.fen).get('e5').type,'p')
 // Swap
 const sw=list('4k3/8/8/8/8/8/P7/R3K3 w Q - 0 1',SWAP);assert(!sw.includes('a1a2'));assert(sw.includes('a1e1'))
 s=table('4k3/7p/8/8/3N4/8/8/R3K3 w Q - 0 1',[SWAP],[]);ok(go(s,'w','a1','d4',[0]));assert.equal(load(s.arc.fen).get('d4').type,'r');assert.equal(load(s.arc.fen).get('a1').type,'n');assert.equal(s.arc.last.defender,undefined);assert.equal(load(s.arc.fen).getCastlingRights('w').q,false)
 assert(!list('r3k3/8/8/8/3N4/8/8/N3K3 w - - 0 1',SWAP).includes('zz'));assert(!list('3rk3/8/8/8/3N4/8/8/4K3 w - - 0 1',SWAP).includes('e1d4'))
 // Fake: drawn next, looks real, fizzles, and the owner is never told
 s=table(null,[FAKE],[3]);ok(use(s,'w',FAKE));assert.equal(publicArc(s,'b').cast.id,-1);assert.equal(publicArc(s,'w').cast.id,FAKE);assert(!JSON.stringify(publicArc(s,'b')).includes('plant'))
 ok(go(s,'w','e2','e4'));s.arc.hands.b.length=1;assert(isFake(s.arc.hands.b[0]));const told=publicArc(s,'b').hand;assert(told[0]<100);const shown=told[0]
 ok(deck[shown][1]==='*'?playArc(s,'b',{use:0,pick:0}):go(s,'b','a8','a1',[0]));assert.deepEqual(s.arc.hands.b,[]);assert.equal(s.arc.cast.fizz,true);assert.equal(s.arc.cast.card,shown);assert.equal(load(s.arc.fen).turn(),'b');ok(go(s,'b','e7','e5'))
 s=table(null,[YOINK],[103]);ok(use(s,'w',YOINK));assert.deepEqual(s.arc.hands.w,[103]);assert.equal(s.arc.cast.card,3)
 // Ghost
 s=table(null,[GHOST],[]);assert(use(s,'w',GHOST,{square:'e1'}));ok(use(s,'w',GHOST,{square:'e2'}))
 let b=publicArc(s,'b');assert(!load(b.fen).get('e2'));assert.equal(b.ghost,undefined);assert.equal(b.haunts,false);assert(!JSON.stringify(b).includes('e2'));assert.equal(publicArc(s,'w').ghost.square,'e2')
 ok(go(s,'w','e2','e4'));b=publicArc(s,'b');assert.equal(b.last,null);assert(!load(b.fen).get('e4'));assert(!/e4|e2|e3/.test(JSON.stringify(b)));s.arc.hands.b=[]
 for(const [f,t,g,h] of [['a7','a6','a2','a3'],['a6','a5','a3','a4']]){ok(go(s,'b',f,t));s.arc.hands.w=[];s.arc.discard=false;assert(s.arc.ghost);ok(go(s,'w',g,h));s.arc.hands.b=[];s.arc.discard=false}
 ok(go(s,'b','h7','h6'));assert(!s.arc.ghost);assert.equal(load(publicArc(s,'b').fen).get('e4').type,'p')
 s=table('4k3/8/8/4r3/8/8/4P3/3K4 w - - 0 1',[GHOST],[]);ok(use(s,'w',GHOST,{square:'e2'}));ok(go(s,'w','d1','c2'));s.arc.hands.b=[]
 const held=structuredClone(s);ok(go(s,'b','e5','e1'));assert.equal(s.arc.cast.bump,'e2');assert(!s.arc.ghost);assert.equal(load(s.arc.fen).turn(),'b')
 s=held;ok(go(s,'b','e5','e2'));assert.equal(s.arc.last.defender.type,'p');assert(!s.arc.ghost)
 s=table('4k3/8/8/8/3p4/4P3/8/4K3 w - - 0 1',[GHOST],[]);ok(use(s,'w',GHOST,{square:'e3'}));ok(go(s,'w','e3','d4'));assert(!s.arc.ghost);assert.equal(publicArc(s,'b').last.to,'d4')
 // Nope: a movement card, seen from the next turn
 const first=new Chess().fen()
 s=table(null,[2],[NOPE,3]);assert(use(s,'b',NOPE));ok(go(s,'w','a1','b3',[0]));assert.equal(s.moves.length,1);ok(use(s,'b',NOPE))
 assert.equal(s.arc.fen,first);assert.deepEqual(s.arc.hands,{w:[],b:[3]});assert.equal(s.moves.length%2,0);assert.deepEqual(s.arc.cast.undone,[{from:'a1',to:'b3'}]);ok(go(s,'w','e2','e4'))
 // on his own turn, right after a spell
 s=table(null,[YOINK],[NOPE,3]);Math.random=(r=>()=>.9)(Math.random);const luck=(await import('node:crypto')).randomInt;ok(use(s,'w',YOINK));Math.random=()=>luck(1e9)/1e9
 assert.deepEqual(s.arc.hands,{w:[3],b:[NOPE]});ok(use(s,'b',NOPE));assert.deepEqual(s.arc.hands,{w:[],b:[3]});assert.equal(load(s.arc.fen).turn(),'w');assert.equal(s.moves.length,0)
 // too late once I have moved; and a Nope can be noped
 s=table(null,[2],[NOPE]);ok(go(s,'w','a1','b3',[0]));s.arc.discard=false;ok(go(s,'b','e7','e5'));assert(use(s,'b',NOPE))
 s=table(null,[2,NOPE],[NOPE]);ok(go(s,'w','a1','b3',[0]));s.arc.hands.b=[NOPE];ok(use(s,'b',NOPE));assert.deepEqual(s.arc.hands.w,[NOPE]);ok(use(s,'w',NOPE));assert.equal(load(s.arc.fen).get('b3').type,'r');assert.deepEqual(s.arc.hands,{w:[],b:[]});assert.equal(load(s.arc.fen).turn(),'b');assert.equal(s.moves.length%2,1)
 // after spell plus move the whole turn comes back
 s=table(null,[FROZEN],[NOPE]);ok(use(s,'w',FROZEN,{square:'d8'}));ok(go(s,'w','e2','e4'));assert(s.arc.ice);ok(use(s,'b',NOPE));assert.equal(s.arc.fen,first);assert(!s.arc.ice);assert.deepEqual(s.arc.hands,{w:[],b:[]})
 for(const f of ['undo','plant','history','played'])assert(!(f in publicArc(s,'w')),f)
 // Random storms with every card, both players' views kept honest
 let nopes=0,bumps=0,fizz=0,ends=0
 for(let g=0;g<14;g++){
  const t={arc:initial(true,g%2>0),moves:[]};let n=0
  while(!t.end&&n++<220){shoo(t);
   const a=t.arc,side=load(a.fen).turn(),foe=side==='w'?'b':'w',any=l=>l[Math.random()*l.length|0],me=publicArc(t,side)
   assert.equal(t.moves.length%2?'b':'w',side,'parity')
   assert(a.hands.w.length<6&&a.hands.b.length<6)
   const other=publicArc(t,foe),react=other.hand.indexOf(NOPE)
   if(react>=0&&other.nope&&Math.random()<.5){ok(playArc(t,foe,{use:react}));nopes++;continue}
   if(a.discard){ok(playArc(t,side,{discard:Math.random()*a.hands[side].length|0}));continue}
   const board=load(me.fen,Object.assign([...(me.pits||[])],{duds:me.duds})),hand=me.hand,ctx=situation(board,hand,me)
   const spells=hand.map((id,i)=>i).filter(i=>deck[hand[i]][1]==='*'&&castable(board,[hand[i]],ctx))
   if(spells.length&&Math.random()<.6){const i=any(spells),r=playArc(t,side,{use:i,pick:0,piece:(ctx.missing||'')[0],square:C.aimed(hand[i])?any(C.aims(board,hand[i],ctx)):undefined,squares:pairUp(C,board,hand[i],ctx)});assert.equal(r,undefined,deck[hand[i]][0]+' '+r);if(t.arc.cast.fizz)fizz++;continue}
   const plays=[];if(options(board,null,ctx).length)plays.push([]);hand.forEach((id,i)=>{if(deck[id][1]!=='*'&&options(board,[id],ctx).length)plays.push([i])})
   if(!plays.length){if(spells.length){const i=any(spells);playArc(t,side,{use:i,pick:0,piece:(ctx.missing||'')[0],square:any(C.aims(board,hand[i],ctx)),squares:pairUp(C,board,hand[i],ctx)});continue}break}
   const slots=any(plays),m=any(options(board,slots.length?slots.map(i=>hand[i]):null,ctx)),r=playArc(t,side,{slots,move:m})
   assert.equal(r,undefined,JSON.stringify([a.fen,me.fen,slots.map(i=>hand[i]),m,r]));if(t.arc.cast?.bump)bumps++
  }
  if(t.end)ends++
 }
 console.log('Seven new cards passed',{nopes,bumps,fizz,ends})
}
{// Game rules and bishoops
 const {BAN,MUDDLE,CHESS,guise,rollPrice}=await import('./src/cards.mjs'),ok=r=>assert.equal(r,undefined)
 const shuffle=[['g1','f3','g8','f6'],['f3','g1','f6','g8']]
 const play=(s,n)=>{for(let i=0;i<n;i++){const [a,b,c,d]=shuffle[load(s.arc.fen).get('g1')?0:1];for(const [side,f,t] of [['w',a,b],['b',c,d]]){s.arc.hands={w:[],b:[]};s.arc.discard=false;ok(go(s,side,f,t))}}}
 let s=table(null,[],[]);play(s,10);assert(!s.arc.offer?.w);play(s,1)
 assert(s.arc.offer.w,'white is offered a rule after eleven turns');assert(!s.arc.offer.b);s.arc.discard=false
 assert.equal(publicArc(s,'b').offer,undefined);assert(publicArc(s,'w').offer)
 const at=(deal,hand=[])=>{const t=structuredClone(s);t.arc.offer={w:deal};t.arc.hands.w=hand;return t}
 // Banned piece
 let t=at({id:BAN,piece:'r'},[2]);ok(playArc(t,'w',{rule:true}));assert.equal(t.arc.coins.w,200);assert.equal(t.arc.hands.w.length,3)
 t.arc.hands.w=[2];assert(go(t,'w','a1','b3',[0]),'banned even with a card');assert(playArc(t,'w',{rule:true}),'only once');assert.equal(publicArc(t,'w').ban,'r')
 assert.equal(publicArc(t,'b').ban,undefined);assert.equal(publicArc(t,'b').foeRule,undefined);assert.equal(publicArc(t,'b').foeCoins,undefined);assert(!JSON.stringify(publicArc(t,'b')).includes('200'))
 t.arc.open=true;assert.equal(publicArc(t,'b').foeRule.piece,'r');assert.equal(publicArc(t,'b').foeCoins,200)
 play(t,5);assert(!t.arc.rule.w,'runs out after five turns');play(t,5);assert(t.arc.offer.w,'and the next offer arrives')
 t=at({id:BAN,piece:'q'},[1,2,3,4]);ok(playArc(t,'w',{rule:true}));assert.equal(t.arc.hands.w.length,5);assert.equal(t.arc.coins.w,210)
 const castle=load('4k3/8/8/8/8/8/8/4K2R w K - 0 1');assert(options(castle,null,{}).some(m=>m.to==='g1'));assert(!options(castle,null,{ban:'r'}).some(m=>m.from==='e1'&&m.to==='g1'))
 // Muddle
 t=at({id:MUDDLE});ok(playArc(t,'w',{rule:true}));assert.equal(t.arc.coins.w,35);assert.equal(t.arc.hands.w.length,1);assert.equal(t.arc.rule.w.id,MUDDLE);ok(go(t,'w','b1','c3'))
 for(const type of 'pnbrqk')for(const sq of ['a1','e4','h8']){assert.notEqual(guise(77,sq,type),type);assert.equal(guise(77,sq,type),guise(77,sq,type))}
 // Chess: cards become money, now and while it lasts
 t=at({id:CHESS},[1,2,3,4,5]);t.arc.discard=true;ok(playArc(t,'w',{rule:true}));assert.equal(t.arc.coins.w,225);assert.deepEqual(t.arc.hands.w,[]);assert.equal(t.arc.discard,false)
 ok(go(t,'w','b1','c3'));t.arc.discard=false;ok(go(t,'b','b8','c6'));assert.deepEqual(t.arc.hands.w,[]);assert.equal(t.arc.coins.w,250)
 // Declining, or simply moving on
 t=at({id:CHESS},[1]);ok(playArc(t,'w',{rule:false}));assert.equal(t.arc.coins?.w||0,0);assert.deepEqual(t.arc.hands.w,[1]);assert(!t.arc.rule?.w)
 t=at({id:CHESS},[1]);ok(go(t,'w','b1','c3'));t.arc.discard=false;assert.equal(publicArc(t,'w').offer,undefined);assert(publicArc(t,'b').offer,'black gets his own')
 // Rerolls: 20, 40, 60, and back to 20 after a move
 assert.deepEqual([0,1,2].map(rollPrice),[20,40,60])
 t=table(null,[1,2,3],[]);assert(playArc(t,'w',{reroll:0}),'broke');t.arc.coins={w:125,b:0}
 for(const [i,left] of [[0,105],[1,65],[1,5]]){const was=[...t.arc.hands.w];ok(playArc(t,'w',{reroll:i}));assert.equal(t.arc.coins.w,left);assert.notEqual(t.arc.hands.w[i],was[i]);assert.equal(t.arc.hands.w.length,3)}
 assert(playArc(t,'w',{reroll:0}));assert(playArc(t,'w',{reroll:9}));t.arc.coins.w=50;ok(go(t,'w','e2','e4'));t.arc.discard=false;ok(go(t,'b','e7','e5'));t.arc.discard=false;assert.equal(publicArc(t,'w').price,20);ok(playArc(t,'w',{reroll:0}));assert.equal(t.arc.coins.w,30)
 // A ban alone never ends the game
 t=table('7k/8/8/8/8/p7/P7/K6R w - - 0 1',[],[]);t.arc.rule={w:{id:BAN,piece:'r',left:3}};t.arc.fen='7k/8/8/8/8/1q6/8/K6R b - - 0 1';ok(go(t,'b','h8','g8'));assert(!t.end)
 let taken=0
 for(let g=0;g<10;g++){const t={arc:initial(true,g%2>0),moves:[]};let n=0
  while(!t.end&&n++<200){shoo(t);const a=t.arc,side=load(a.fen).turn(),me=publicArc(t,side),any=l=>l[Math.random()*l.length|0]
   assert(a.coins==null||a.coins.w>=0&&a.coins.b>=0);assert(a.hands.w.length<6&&a.hands.b.length<6)
   if(me.offer&&Math.random()<.8){ok(playArc(t,side,{rule:true}));taken++;continue}
   if(me.hand.length&&me.coins>=me.price&&Math.random()<.4){ok(playArc(t,side,{reroll:me.hand.length-1}));continue}
   if(a.discard){ok(playArc(t,side,{discard:0}));continue}
   const board=load(me.fen,Object.assign([...(me.pits||[])],{duds:me.duds})),ctx=situation(board,me.hand,me),spells=me.hand.map((_,i)=>i).filter(i=>deck[me.hand[i]][1]==='*'&&castable(board,[me.hand[i]],ctx)),l=options(board,null,ctx)
   if(spells.length&&(Math.random()<.4||!l.length)){const i=any(spells);ok(playArc(t,side,{use:i,pick:0,piece:(ctx.missing||'')[0],square:(await import('./src/cards.mjs')).aims(board,me.hand[i],ctx)[0],squares:pairUp(await import('./src/cards.mjs'),board,me.hand[i],ctx)}));continue}
   if(!l.length){const i=me.hand.findIndex(id=>deck[id][1]!=='*'&&options(board,[id],ctx).length);if(i<0)break;ok(playArc(t,side,{slots:[i],move:options(board,[me.hand[i]],ctx)[0]}));continue}
   ok(playArc(t,side,{slots:[],move:any(l)}))}}
 assert(taken>50);console.log('Game rules passed',{taken})
}
{// President, Portal, Friendly Fire, Copycat, Black Hole, Plot Armor, Bullet
 const C=await import('./src/cards.mjs'),{PRESIDENT,PORTAL,FRIENDLY,COPYCAT,HOLE,ARMOR,BULLET,HURRY,NOPE,REDO,GHOST,SWAP,look}=C,{expire}=await import('./server/arcana.mjs')
 const ok=r=>assert.equal(r,undefined),use=(s,side,id,more)=>playArc(s,side,{use:s.arc.hands[side].indexOf(id),...more})
 const lst=(fen,id,ctx={},walls)=>options(load(fen,walls),id==null?null:[id],ctx).map(m=>m.from+m.to+(m.exit?'>'+m.exit:'')+(m.promotion||'')).sort()
 const at=s=>load(s.arc.fen),clear=s=>{s.arc.hands={w:[],b:[]};s.arc.discard=false}
 // President: only in check, only neighbours, only if it helps
 assert.deepEqual(lst('4r1k1/8/8/8/8/8/3B4/4K3 w - - 0 1',PRESIDENT),['e1d2']);assert.deepEqual(lst('6k1/8/8/8/8/8/3B4/4K3 w - - 0 1',PRESIDENT),[])
 assert.deepEqual(lst('4r1k1/8/8/8/8/8/3P4/4K3 w - - 0 1',PRESIDENT),[],'no pawns on the first rank')
 let s=table('4r1k1/7p/8/8/8/8/3B4/4K3 w - - 0 1',[PRESIDENT],[]);ok(go(s,'w','e1','d2',[0]));assert.equal(at(s).get('d2').type,'k');assert.equal(at(s).get('e1').type,'b')
 // Black Hole: blocks slides, landings, checks and castling; knights leap; three enemy turns
 const free=lst('6k1/8/8/8/8/8/8/R3K2R w KQ - 0 1',null),shut=lst('6k1/8/8/8/8/8/8/R3K2R w KQ - 0 1',null,{},['a3','f1'])
 assert(free.includes('a1a5')&&!shut.includes('a1a5')&&shut.includes('a1a2')&&!shut.includes('a1a3'));assert(free.includes('e1g1')&&!shut.includes('e1g1')&&!shut.includes('e1f1'))
 assert(load('4r1k1/8/8/8/8/8/8/4K3 w - - 0 1').inCheck()&&!load('4r1k1/8/8/8/8/8/8/4K3 w - - 0 1',['e4']).inCheck())
 assert(lst(new Chess().fen(),null,{},['b2']).includes('b1c3'));assert(!lst(new Chess().fen(),null,{},['e3']).some(m=>m.startsWith('e2')));assert(lst(new Chess().fen(),null,{},['e4']).includes('e2e3'))
 s=table(null,[HOLE],[]);assert(use(s,'w',HOLE,{square:'e2'}));ok(use(s,'w',HOLE,{square:'e6'}));ok(go(s,'w','a2','a3'));clear(s);assert(go(s,'b','e7','e5'));assert.deepEqual(publicArc(s,'b').pits,['e6'])
 ok(go(s,'b','a7','a6'));for(const [a,b,c,d] of [['a3','a4','a6','a5'],['b2','b3','b7','b6']]){clear(s);assert(s.arc.holes.length);ok(go(s,'w',a,b));clear(s);ok(go(s,'b',c,d))}
 assert(!s.arc.holes.length);clear(s);ok(go(s,'w','h2','h3'));clear(s);ok(go(s,'b','e7','e5'))
 // Portal: both players, safe exits only, blocked when the far end is taken
 s=table(null,[PORTAL],[]);assert(use(s,'w',PORTAL,{squares:['e4','e4']}));assert(use(s,'w',PORTAL,{squares:['e4','e2']}));assert(use(s,'w',PORTAL,{square:'e4'}));assert(use(s,'w',PORTAL,{squares:['e4','c5']}),'not in line');assert(use(s,'w',PORTAL,{squares:['e4','e8']}));assert(!C.aims(load(s.arc.fen),PORTAL,{},'a3').includes('a7'));ok(use(s,'w',PORTAL,{squares:['e4','c6']}));s.arc.portals[0].squares=['e4','c5']
 ok(go(s,'w','e2','e4'));assert(!at(s).get('e4'));assert.equal(at(s).get('c6').type,'p');assert.equal(s.arc.last.exit,'c6');clear(s)
 ok(go(s,'b','d7','c6'));clear(s);ok(go(s,'w','d2','d3'));clear(s);ok(go(s,'b','c6','c5'));assert.equal(at(s).get('e3').type,'p');assert.equal(at(s).get('e3').color,'b');assert(!at(s).get('c5'))
 assert(!lst('3r2k1/8/8/8/8/8/8/4K3 w - - 0 1',null,{portal:[['e2','d5']]}).some(m=>m.startsWith('e1e2')),'never out into check')
 assert(lst('4r1k1/8/8/8/8/8/8/4K3 w - - 0 1',null,{portal:[['e2','a5']]}).includes('e1e2>a6'),'but out of check is fine')
 assert(lst('6k1/8/8/8/8/8/4P3/4K3 w - - 0 1',null,{portal:[['e3','a8']]}).filter(m=>m.startsWith('e2e3')).length===4,'a pawn out on the last row promotes')
 // Friendly Fire
 assert(lst(new Chess().fen(),FRIENDLY).includes('a1a2'));assert(!lst(new Chess().fen(),FRIENDLY).some(m=>m.endsWith('e1')))
 s=table(null,[FRIENDLY],[]);ok(go(s,'w','d1','d2',[0]));assert.equal(s.arc.hands.w.length,2);assert.equal(s.arc.last.defender.color,'w');assert.equal(at(s).get('d2').type,'q');assert.equal(at(s).turn(),'b')
 s=table(null,[FRIENDLY,1,1,1,1],[]);ok(go(s,'w','d1','d2',[0]));assert.equal(s.arc.hands.w.length,5);assert.equal(s.arc.coins.w,10)
 assert(!lst('4r1k1/8/8/8/8/8/4B3/3QK3 w - - 0 1',FRIENDLY).includes('e1e2'),'may not walk into check')
 // Copycat
 s=table(null,[COPYCAT],[]);assert(go(s,'w','a2','b4',[0]),'nothing to copy yet');ok(go(s,'w','e2','e4'));clear(s);ok(go(s,'b','g8','f6'));s.arc.hands.w=[COPYCAT];s.arc.discard=false;ok(go(s,'w','a2','b4',[0]));assert.equal(at(s).get('b4').type,'p');assert.equal(s.arc.last.mask,'n')
 assert(lst('6k1/8/8/8/3N4/8/8/4K3 w - - 0 1',COPYCAT,{echo:'k'}).includes('d4d5'));assert(lst('6k1/8/8/8/8/3P4/8/4K3 w - - 0 1',COPYCAT,{echo:'q'}).includes('d3d8q'));assert(!lst('6k1/8/8/8/8/3P4/8/4K3 w - - 0 1',COPYCAT,{echo:'q'}).some(m=>/d3.1/.test(m)))
 assert(lst('6k1/8/8/8/3R4/8/8/4K3 w - - 0 1',COPYCAT,{echo:'p'}).includes('d4d5'));assert(!lst('3r2k1/8/8/8/8/8/8/4K3 w - - 0 1',COPYCAT,{echo:'n'}).includes('e1d3'))
 // Plot Armor follows its piece and lasts one enemy turn
 s=table('4k3/7p/8/3p4/8/8/8/3QK3 w - - 0 1',[ARMOR],[]);assert(use(s,'w',ARMOR,{square:'e1'}));ok(use(s,'w',ARMOR,{square:'d1'}));ok(go(s,'w','d1','d4'));assert.equal(s.arc.armor.square,'d4');clear(s)
 s.arc.fen=s.arc.fen.replace('3p4','2pp4');assert(go(s,'b','c5','d4'));ok(go(s,'b','h7','h6'));assert(!s.arc.armor);clear(s);ok(go(s,'w','e1','e2'));clear(s);ok(go(s,'b','c5','d4'))
 // A hole on an unseen pawn gives the ghost away and keeps the card
 s=table(null,[GHOST],[]);ok(use(s,'w',GHOST,{square:'e2'}));ok(go(s,'w','d2','d4'));s.arc.hands.b=[HOLE];s.arc.discard=false;ok(use(s,'b',HOLE,{square:'e2'}));assert.equal(s.arc.cast.bump,'e2');assert.deepEqual(s.arc.hands.b,[HOLE])
 // Nope and Redo clear the table
 s=table(null,[HOLE],[NOPE]);ok(use(s,'w',HOLE,{square:'e4'}));ok(use(s,'b',NOPE));assert(!s.arc.holes?.length)
 // Bullet
 s=table(null,[],[]);s.arc.offer={w:{id:BULLET}};ok(playArc(s,'w',{rule:true}));assert.equal(s.arc.coins.w,250);assert.equal(s.arc.hands.w.length,3);assert(s.arc.due>Date.now()+HURRY-500);assert(publicArc(s,'w').dueIn>14000);assert.equal(publicArc(s,'b').dueIn,undefined)
 assert(!expire(s));assert(!expire(s,s.arc.due+500));assert(expire(s,s.arc.due+900));assert.equal(at(s).turn(),'b');assert.equal(s.moves.length,1);assert.equal(s.arc.cast.id,-2);assert(!s.arc.due);assert.equal(s.arc.rule.w.left,4);assert(!expire(s,Date.now()+1e6),'only the player who took it')
 clear(s);ok(go(s,'b','e7','e5'));assert(s.arc.due);clear(s);ok(go(s,'w','e2','e4'));assert(!s.arc.due)
 for(let i=0;i<3;i++){clear(s);ok(go(s,'b',...[['a7','a6'],['a6','a5'],['a5','a4']][i]));clear(s);ok(go(s,'w',...[['h2','h3'],['h3','h4'],['h4','h5']][i]))}
 clear(s);ok(go(s,'b','b7','b6'));assert(!s.arc.due,'over after five moves')
 // Storm with everything
 let warps=0,skips=0
 for(let g=0;g<14;g++){const t={arc:initial(true,g%2>0),moves:[]};let n=0
  while(!t.end&&n++<200){shoo(t);const a=t.arc,side=at(t).turn(),me=publicArc(t,side),any=l=>l[Math.random()*l.length|0]
   assert.equal(t.moves.length%2?'b':'w',side,'parity')
   if(a.due&&Math.random()<.3){assert(expire(t,a.due+1000));skips++;continue}
   if(me.offer){ok(playArc(t,side,{rule:Math.random()<.8}));continue}
   if(a.discard){ok(playArc(t,side,{discard:0}));continue}
   if(Math.random()<.35&&me.hand.length<5){const extra=25+Math.random()*6|0;a.hands[side].push(extra);me.hand.push(extra)}
   const board=load(me.fen,Object.assign([...(me.pits||[])],{duds:me.duds})),ctx=situation(board,me.hand,me),spells=me.hand.map((_,i)=>i).filter(i=>deck[me.hand[i]][1]==='*'&&castable(board,[me.hand[i]],ctx)),plays=[]
   if(options(board,null,ctx).length)plays.push([]);me.hand.forEach((id,i)=>{if(deck[id][1]!=='*'&&options(board,[id],ctx).length)plays.push([i],[i])})
   if(spells.length&&(Math.random()<.5||!plays.length)){const i=any(spells),l=C.aims(board,me.hand[i],ctx).sort(()=>Math.random()-.5),r=playArc(t,side,{use:i,pick:0,piece:(ctx.missing||'')[0],square:l[0],squares:pairUp(C,board,me.hand[i],ctx,l[0])});assert.equal(r,undefined,deck[me.hand[i]][0]+' '+r);continue}
   if(!plays.length)break
   const slots=any(plays),m=any(options(board,slots.length?slots.map(i=>me.hand[i]):null,ctx)),r=playArc(t,side,{slots,move:m});assert.equal(r,undefined,JSON.stringify([a.fen,me.pits,me.portal,slots.map(i=>me.hand[i]),m,r]));if(m.exit)warps++}}
 console.log('Six cards and Bullet passed',{warps,skips})
}

{// Paying to skip the burn
 const s=table(null,[1,2,3,4,5],[]);s.arc.discard=true;s.arc.coins={w:70,b:0}
 assert.equal(publicArc(s,'w').skipPrice,20);assert(playArc(s,'b',{skip:true}))
 assert.equal(playArc(s,'w',{skip:true}),undefined);assert.deepEqual(s.arc.hands.w,[1,2,3,4,5]);assert.equal(s.arc.coins.w,50);assert(!s.arc.discard);assert(playArc(s,'w',{skip:true}),'only when the hand is full')
 assert.equal(go(s,'w','a2','a3'),undefined);s.arc.hands.b=[];s.arc.discard=false;assert.equal(go(s,'b','a7','a6'),undefined);assert(s.arc.discard)
 assert.equal(publicArc(s,'w').skipPrice,40);assert.equal(publicArc(s,'b').skipPrice,20)
 assert.equal(playArc(s,'w',{skip:true}),undefined);assert.equal(s.arc.coins.w,10);assert.equal(s.arc.skips.w,2)
 s.arc.discard=true;assert.equal(playArc(s,'w',{skip:true}),'Not enough bishoops');assert(s.arc.discard);const had=s.arc.coins.w;assert.equal(playArc(s,'w',{discard:0}),undefined);assert.equal(s.arc.hands.w.length,5);assert.equal(s.arc.coins.w,had+10,'a burned card pays')
 console.log('Skip passed')
}

{// Preget: the card comes right after one's own move, in the open
 const {REDO,NOPE,BULLET,COIN}=await import('./src/cards.mjs'),{expire,actor}=await import('./server/arcana.mjs'),ok=r=>assert.equal(r,undefined)
 const fresh=(w,b)=>{const s={arc:{...initial(false,false,true),hands:{w,b}},moves:[]};return s}
 let s={arc:initial(false,false,true),moves:[]};assert.equal(s.arc.hands.b.length,3);assert(publicArc(s,'b').seen.length===3)
 ok(go(s,'w','e2','e4'));assert.equal(s.arc.hands.w.length,4);assert.equal(s.arc.hands.b.length,3);assert.deepEqual(publicArc(s,'b').seen,s.arc.hands.w)
 // Reroll while the enemy thinks, never on one's own turn
 s.arc.coins={w:100,b:100};assert(publicArc(s,'w').rolls&&!publicArc(s,'b').rolls);assert(playArc(s,'b',{reroll:0}));const held=[...s.arc.hands.w],fen=s.arc.fen;ok(playArc(s,'w',{reroll:0}));assert.notEqual(s.arc.hands.w[0],held[0]);assert.equal(s.arc.coins.w,80);assert.equal(s.arc.fen,fen);assert.equal(s.moves.length,1)
 ok(go(s,'b','e7','e5'));assert.equal(s.arc.hands.b.length,4);assert(playArc(s,'w',{reroll:0}),'locked once he has moved');ok(playArc(s,'b',{reroll:0}))
 // A full hand is settled before the enemy may answer
 s=fresh([1,2,3,4,5],[1,2]);ok(go(s,'w','e2','e4'));assert.equal(s.arc.burner,'w');assert.equal(actor(s.arc),'w');assert.equal(go(s,'b','e7','e5'),'Wait for your turn');assert(playArc(s,'b',{discard:0}));assert(go(s,'w','d2','d4'))
 ok(playArc(s,'w',{discard:0}));assert.equal(s.arc.hands.w.length,5);assert(!s.arc.burner);ok(go(s,'b','e7','e5'));assert.equal(s.arc.hands.b.length,3);assert(!s.arc.discard,'nothing to burn at the start of a turn')
 s.arc.coins={w:20,b:0};ok(go(s,'w','d2','d4'));ok(playArc(s,'w',{skip:true}));assert.equal(s.arc.hands.w.length,5);assert.equal(actor(s.arc),'b')
 // Nope while he is still choosing
 s=fresh([1,2,3,4,5],[NOPE]);s.arc.hands.w=[1,2,3,4,5];s.arc.undo={color:'w',id:1,slots:[0],arc:structuredClone({...s.arc})};ok(go(s,'w','e2','e4'));ok(playArc(s,'b',{use:0}));assert.equal(actor(s.arc),'w');assert(!s.arc.burner);assert.equal(s.arc.hands.w.length,4)
 // Bullet also covers the choice
 s=fresh([1,2,3,4,5],[1]);s.arc.rule={w:{id:BULLET,left:5}};ok(go(s,'w','e2','e4'));assert(s.arc.due);assert(expire(s,s.arc.due+900));assert.equal(s.arc.hands.w.length,5);assert.equal(actor(s.arc),'b');assert(!s.arc.due);assert.equal(s.moves.length,1)
 // Random games with everything
 let burns=0,rolls=0,skips=0,ends=0
 for(let g=0;g<14;g++){const t={arc:initial(true,false,true),moves:[]};let n=0
  while(!t.end&&n++<220){shoo(t);const a=t.arc,side=actor(a),foe=side==='w'?'b':'w',me=publicArc(t,side),any=l=>l[Math.random()*l.length|0]
   assert.equal(t.moves.length%2?'b':'w',load(a.fen).turn(),'parity');assert(a.hands.w.length<6&&a.hands.b.length<6);assert.equal(!!a.discard,!!a.burner)
   if(a.due&&Math.random()<.2){assert(expire(t,a.due+1000));continue}
   if(!a.burner&&publicArc(t,foe).rolls&&a.coins?.[foe]>=publicArc(t,foe).price&&a.hands[foe].length&&Math.random()<.3){ok(playArc(t,foe,{reroll:0}));rolls++;continue}
   if(me.offer&&!a.burner){ok(playArc(t,side,{rule:Math.random()<.8}));continue}
   if(a.burner){burns++;if(me.coins>=me.skipPrice&&Math.random()<.5){skips++;ok(playArc(t,side,{skip:true}))}else ok(playArc(t,side,{discard:0}));continue}
   const board=load(me.fen,Object.assign([...(me.pits||[])],{duds:me.duds})),ctx=situation(board,me.hand,me),spells=me.hand.map((_,i)=>i).filter(i=>deck[me.hand[i]][1]==='*'&&castable(board,[me.hand[i]],ctx)),plays=[]
   if(options(board,null,ctx).length)plays.push([]);me.hand.forEach((id,i)=>{if(deck[id][1]!=='*'&&options(board,[id],ctx).length)plays.push([i])})
   if(spells.length&&(Math.random()<.3||!plays.length)){const C=await import('./src/cards.mjs'),i=any(spells),l=C.aims(board,me.hand[i],ctx).sort(()=>Math.random()-.5);ok(playArc(t,side,{use:i,pick:0,piece:(ctx.missing||'')[0],square:l[0],squares:pairUp(C,board,me.hand[i],ctx,l[0])}));continue}
   if(!plays.length)break
   const slots=any(plays),m=any(options(board,slots.length?slots.map(i=>me.hand[i]):null,ctx));ok(playArc(t,side,{slots,move:m}))}
  if(t.end)ends++}
 assert(burns&&rolls)
 console.log('Preget passed',{burns,rolls,skips,ends})
}

{// A portal pair each, open to everyone
 const {PORTAL,HOLE}=await import('./src/cards.mjs'),ok=r=>assert.equal(r,undefined),s=table(null,[PORTAL,PORTAL],[])
 const step=(side,a,b,hand=[])=>{ok(go(s,side,a,b));s.arc.hands={w:[],b:[]};s.arc.hands[side==='w'?'b':'w']=hand;s.arc.discard=false}
 const exits=side=>{const v=publicArc(s,side),b=load(v.fen,Object.assign([...(v.pits||[])],{duds:v.duds}));return options(b,null,situation(b,v.hand,v)).filter(m=>m.exit).map(m=>m.to+'>'+m.exit).sort()}
 ok(playArc(s,'w',{use:0,squares:['d4','d5']}));assert(playArc(s,'w',{use:0,squares:['a4','a5']}),'only one of your own');step('w','h2','h3',[PORTAL])
 assert(playArc(s,'b',{use:0,squares:['d4','e5']}),'not on top of another');ok(playArc(s,'b',{use:0,squares:['e4','e5']}));assert.deepEqual(exits('b'),['d5>d3','e5>e3']);assert.equal(publicArc(s,'w').gates.length,2)
 step('b','h7','h6');assert.deepEqual(exits('w'),['d4>d6','e4>e6']);step('w','e2','e4');assert.equal(load(s.arc.fen).get('e6').color,'w')
 step('b','g7','g6');step('w','h3','h4');step('b','f7','f6');assert.equal(s.arc.portals.length,1,'his closes on its own time');assert.equal(s.arc.portals[0].side,'b');step('w','h4','h5');assert(!s.arc.portals.length)
 // A game saved before the change
 s.arc.portal={squares:['a4','a5'],side:'w',left:2};assert.deepEqual(publicArc(s,'b').portal,[['a4','a5']]);assert(!s.arc.portal)
 console.log('Portals for both passed')
}

{// Black market, bets and bribes
 const {BULLET,CHESS,askPrice,VISIT,STAKES,deck:D,look:face}=await import('./src/cards.mjs'),ok=r=>assert.equal(r,undefined),V=publicArc
 const shuffle=(s,n)=>{for(let i=0;i<n;i++){const side=load(s.arc.fen).turn(),r=side==='w'?'g':'g',home=side==='w'?'1':'8';s.arc.hands={w:[],b:[]};s.arc.discard=false;s.arc.offer={};const at=load(s.arc.fen).get('g'+home)?.type==='n';ok(go(s,side,at?'g'+home:'f'+(side==='w'?'3':'6'),at?'f'+(side==='w'?'3':'6'):'g'+home))}}
 for(let id=0;id<D.length;id++)assert(askPrice(id)>=10&&askPrice(id)<=75,D[id][0])
 HOUSE.shop=true;let s=table(null,[],[]);shuffle(s,VISIT*2-1);assert(!s.arc.market);s.arc.rule={w:{id:BULLET,left:9}};shuffle(s,1);const m=V(s,'w').market;assert.equal(m.cards.length,3);assert.equal(new Set(m.cards.map(c=>c.id)).size,3);assert(m.endsIn>30000&&m.ends===undefined);assert(!s.arc.due,'the fuse waits too')
 s.arc.hands={w:[],b:[]};s.arc.coins={w:200,b:200};const n=m.n,rich=()=>{s.arc.coins={w:200,b:200}}
 // Everything else waits
 assert.equal(go(s,'w','e2','e4'),'The dealer is here');assert(playArc(s,'w',{reroll:0}));assert(playArc(s,'w',{bet:0,stake:5}))
 assert(playArc(s,'b',{buy:0,market:99}));ok(playArc(s,'b',{buy:0,market:n}));assert.deepEqual(s.arc.hands.b,[m.cards[0].id]);assert.equal(s.arc.coins.b,200-m.cards[0].price);assert.equal(playArc(s,'w',{buy:0,market:n}),'Already sold')
 s.arc.hands.w=[1,2,3,4,5];{// The first click takes it off the table, then he picks what goes. Nobody can snatch it meanwhile, and closing time keeps it for him
  const t=structuredClone(s);ok(playArc(t,'w',{buy:1,market:n}));assert.deepEqual(t.arc.hands.w,[1,2,3,4,5]);assert.equal(t.arc.coins.w,200-m.cards[1].price);assert.equal(playArc(t,'b',{buy:1,market:n}),'Already sold');assert(playArc(t,'w',{buy:2,market:n}));assert(playArc(t,'w',{swap:6,market:n}))
  const u=structuredClone(t),x=structuredClone(t);ok(playArc(t,'w',{swap:2,market:n}));assert.deepEqual(t.arc.hands.w,[1,2,4,5,m.cards[1].id]);assert.equal(t.arc.coins.w,210-m.cards[1].price);assert(playArc(t,'w',{swap:2,market:n}))
  ok(playArc(u,'w',{swap:5,market:n}));assert.deepEqual(u.arc.hands.w,[1,2,3,4,5]);assert(u.arc.market.cards[1].burned)
  ok(playArc(x,'w',{out:true,market:n}));ok(playArc(x,'b',{out:true,market:n}));assert(!x.arc.market);assert.equal(V(x,'w').drawn,m.cards[1].id);ok(playArc(x,'w',{place:0}));assert.equal(x.arc.hands.w[0],m.cards[1].id)
 }
 assert(playArc(s,'w',{buy:1,market:n,swap:7}));ok(playArc(s,'w',{buy:1,market:n,swap:2}));assert.deepEqual(s.arc.hands.w,[1,2,4,5,m.cards[1].id]);assert.equal(s.arc.coins.w,200-m.cards[1].price+10,'the swapped card pays');assert.equal(V(s,'b').market.cards[1].sold,'w')
 s.arc.coins.w=0;s.arc.hands.w=[];assert.equal(playArc(s,'w',{buy:2,market:n}),'Not enough bishoops');ok(playArc(s,'w',{out:true,market:n}));rich();assert.equal(playArc(s,'w',{buy:2,market:n}),'You are out');assert(s.arc.market)
 s.arc.undo={color:'b',id:1,slots:[0],arc:{}};ok(playArc(s,'b',{out:true,market:n}));assert(!s.arc.market);assert(!s.arc.undo,'sales are final');assert(s.arc.due,'and the fuse burns again');assert.equal(playArc(s,'b',{buy:2,market:n}),'The dealer is gone')
 s.arc.rule={};delete s.arc.due;ok(go(s,'w','e2','e4'))
 // Bought only to be burned
 // Sold out, and out of time
 const visitNow=()=>{const s=table(null,[],[]);shuffle(s,VISIT*2);s.arc.coins={w:300,b:300};s.arc.hands={w:[],b:[]};return s},{expire}=await import('./server/arcana.mjs')
 s=visitNow();for(const k of [0,1,2])ok(playArc(s,k%2?'w':'b',{buy:k,market:n}));assert(s.arc.market.ends<Date.now()+5100,'a moment to burn, then he goes');assert(expire(s,Date.now()+6000));assert(!s.arc.market)
 s=visitNow();const m2=V(s,'w').market;assert(playArc(s,'w',{burn:0,market:n}));ok(playArc(s,'w',{buy:0,market:n}));assert(playArc(s,'b',{burn:0,market:n}),'not his to burn');ok(playArc(s,'w',{burn:0,market:n}));assert.deepEqual(s.arc.hands.w,[]);assert.equal(s.arc.coins.w,310-m2.cards[0].price);assert(playArc(s,'w',{burn:0,market:n}),'only once');assert(V(s,'b').market.cards[0].burned)
 s.arc.hands.w=[1,2,3,4,5];const had=s.arc.coins.w;ok(playArc(s,'w',{buy:1,market:n,swap:5}));assert.deepEqual(s.arc.hands.w,[1,2,3,4,5]);assert.equal(s.arc.coins.w,had+10-m2.cards[1].price);assert(playArc(s,'w',{buy:2,market:n,swap:6}));ok(playArc(s,'w',{buy:2,market:n,swap:5}));assert(!s.arc.market,'nothing left at all')
 s=visitNow();assert(!expire(s));assert(!expire(s,s.arc.market.ends+500));assert(expire(s,s.arc.market.ends+900));assert(!s.arc.market);assert.equal(s.moves.length%2,0,'nobody loses a turn');assert(!expire(s,Date.now()+1e6))
 HOUSE.shop=false
 // Bribe
 s=table(null,[31,15,16],[2,122,4,5]);assert(playArc(s,'w',{use:0,pick:9}));ok(playArc(s,'w',{use:0,pick:1}));assert.equal(V(s,'w').peek.card,22);assert.equal(V(s,'b').peek.card,undefined);assert.equal(V(s,'b').peek.slot,1);assert.equal(s.arc.hands.b.length,4);assert(!JSON.stringify(V(s,'b')).includes('122'))
 ok(playArc(s,'w',{use:0,pick:2}));assert.deepEqual(s.arc.hands.w,[16,4]);ok(playArc(s,'w',{use:0,pick:0}));assert.deepEqual(s.arc.hands.b,[122,5]);s=table(null,[31],[2]);s.arc.open=true;assert(playArc(s,'w',{use:0,pick:0}),'nothing is hidden')
 // Bets
 const bet=(fen,choice,stake=25)=>{const s=table(fen,[],[]);s.arc.coins={w:100,b:100};s.arc.bets={w:{choices:[choice]}};ok(playArc(s,'w',{bet:0,stake}));assert.equal(s.arc.coins.w,100-stake);return s}
 const free=s=>{s.arc.hands={w:[],b:[]};s.arc.discard=false;s.arc.offer={}},step=(s,side,a,b)=>{free(s);ok(go(s,side,a,b))}
 s=table(null,[],[]);s.arc.coins={w:100,b:0};s.arc.bets={w:{choices:[{kind:'check'}]}};assert(playArc(s,'w',{bet:0,stake:7}));assert(playArc(s,'w',{bet:3,stake:5}));assert(playArc(s,'b',{bet:0,stake:5}));ok(playArc(s,'w',{bet:0,stake:100}));assert(playArc(s,'w',{bet:0,stake:5}),'one at a time')
 const seq=(s,...m)=>m.forEach(([a,b],i)=>step(s,i%2?'b':'w',a,b)),B=(kind,pays,arg)=>({kind,pays,...(arg?{arg}:{})}),news=s=>s.arc.news?.w?.won
 s=bet(null,B('check',2));seq(s,['e2','e4'],['f7','f6'],['d1','h5']);assert.equal(s.arc.coins.w,125);assert(news(s));assert.equal(V(s,'b').news,undefined)
 s=bet(null,B('check',2));seq(s,['a2','a3'],['a7','a6'],['b2','b3']);assert.equal(news(s),false,'two turns only');assert.equal(s.arc.coins.w,75)
 s=bet(null,B('take',5,'q'),50);seq(s,['e2','e4'],['d8','d8']&&['e7','e5']);assert(!s.arc.news);s=bet('rnb1kbnr/pppp1ppp/8/4p1q1/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 3',B('take',5,'q'),50);seq(s,['c1','g5']);assert.equal(s.arc.coins.w,300)
 s=bet('4k3/8/8/8/8/8/8/R3K2R w - - 0 1',B('twice',3));seq(s,['a1','a8'],['e8','e7'],['h1','h7']);assert.equal(s.arc.coins.w,150)
 const F='4k3/8/8/8/8/1p6/p7/1R2K2R w - - 0 1';s=bet(F,B('two',3));seq(s,['b1','b3'],['e8','e7'],['h1','h7']);assert.equal(news(s),false)
 s=bet('3k4/p6p/8/8/8/8/8/R3K2R w - - 0 1',B('two',3));seq(s,['a1','a7'],['d8','c8'],['h1','h7']);assert(news(s));assert.equal(s.arc.coins.w,150)
 s=bet('p3k3/8/8/8/8/8/8/R3K3 w - - 0 1',B('snap',3));seq(s,['a1','a8']);assert(news(s))
 s=bet('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',B('mate',5));seq(s,['a1','a8']);assert.equal(s.arc.coins.w,200)
 s=bet('4k3/8/P7/8/8/8/8/4K3 w - - 0 1',B('promo',3));seq(s,['a6','a7'],['e8','e7']);free(s);ok(playArc(s,'w',{slots:[],move:{from:'a7',to:'a8',promotion:'q'}}));assert(news(s))
 s=bet('3k4/p6p/8/8/8/8/8/R3K2R w - - 0 1',B('clean',2));seq(s,['a1','a7'],['d8','c8'],['e1','e2']);assert(!s.arc.news,'not before the last answer');step(s,'b','c8','d8');assert(news(s));assert.equal(s.arc.coins.w,125)
 s=bet('1k6/p6p/8/8/8/8/8/R3K2R w - - 0 1',B('clean',2));seq(s,['a1','a7'],['b8','a7']);assert.equal(news(s),false)
 s=bet(null,B('clean',2));seq(s,['a2','a3'],['a7','a6'],['b2','b3']);assert.equal(news(s),false)
 // One of each kind, and never something within reach already
 for(let i=0;i<300;i++){s=table('rnb1kbnr/pppp1ppp/8/4p1q1/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 3',[],[1,2]);ok(go(s,'b','a7','a6'));const c=V(s,'w').bets.choices;assert.deepEqual(c.map(b=>b.pays),[2,3,5]);assert(!c.some(b=>b.arg==='q'),'the queen is already hanging')}
 // Storm: nobody goes into debt, hands stay legal, both sides grab at any time
 HOUSE.shop=true;let bought=0,won=0,lost=0
 for(let g=0;g<14;g++){const {actor}=await import('./server/arcana.mjs'),t={arc:initial(true,false,g%3===0),moves:[]};if(g%2)t.arc.open=false;let n=0
  while(!t.end&&n++<260){const a=t.arc;a.coins??={w:60,b:60};const side=actor(a),me=V(t,side),any=l=>l[Math.random()*l.length|0]
   assert(a.coins.w>=0&&a.coins.b>=0,'debt');assert(a.hands.w.length<6&&a.hands.b.length<6)
   if(a.market){const c=any(['w','b']),v=V(t,c),i=v.market.cards.findIndex(k=>!k.sold&&k.price<=v.coins);if(v.market.out[c])continue;if(i>=0&&v.rule?.id!==CHESS&&v.rule?.also?.id!==CHESS&&Math.random()<.7){ok(playArc(t,c,{buy:i,market:v.market.n,swap:0}));bought++}else if(v.market.cards.some(k=>k.sold===c&&!k.burned)&&Math.random()<.5){const b=v.market.cards.findIndex(k=>k.sold===c&&!k.burned),r=playArc(t,c,{burn:b,market:v.market.n});assert(!r||!a.hands[c].includes(v.market.cards[b].id),r)}else ok(playArc(t,c,{out:true,market:v.market.n}));continue}
   for(const c of ['w','b']){const v=V(t,c)}
   if(a.due&&Math.random()<.2){const {expire}=await import('./server/arcana.mjs');expire(t,a.due+1000);continue}
   if(me.offer&&!a.burner){ok(playArc(t,side,{rule:Math.random()<.8}));continue}
   if(a.discard){ok(playArc(t,side,{discard:0}));continue}
   if(me.bets?.choices&&a.coins[side]>=5&&Math.random()<.4){ok(playArc(t,side,{bet:any([0,1,2]),stake:any(STAKES.filter(v=>v<=a.coins[side]))}));continue}
   const now=V(t,side),board=load(now.fen,Object.assign([...(now.pits||[])],{duds:now.duds})),ctx=situation(board,now.hand,now),plays=[]
   if(options(board,null,ctx).length)plays.push([]);now.hand.forEach((id,i)=>{if(deck[id][1]!=='*'&&options(board,[id],ctx).length)plays.push([i])})
   const spells=now.hand.map((_,i)=>i).filter(i=>deck[now.hand[i]][1]==='*'&&castable(board,[now.hand[i]],ctx)),C=await import('./src/cards.mjs')
   if(spells.length&&(Math.random()<.4||!plays.length)){const i=any(spells),l=C.aims(board,now.hand[i],ctx).sort(()=>Math.random()-.5);ok(playArc(t,side,{use:i,pick:0,piece:(ctx.missing||'')[0],square:l[0],squares:pairUp(C,board,now.hand[i],ctx,l[0])}));continue}
   if(!plays.length)break
   const slots=any(plays),m=any(options(board,slots.length?slots.map(i=>now.hand[i]):null,ctx));ok(playArc(t,side,{slots,move:m}))
   for(const c of ['w','b'])if(a.news?.[c]&&!a.news[c].seen){a.news[c].seen=1;a.news[c].won?won++:lost++}}}
 HOUSE.shop=false;assert(bought&&won&&lost);console.log('Market, bets and bribes passed',{bought,won,lost})
}

{// A bought card is shown first, then replaces one or burns
 const ok=e=>assert.equal(e,undefined)
 const t=table(null,[1,2,3],[4]);t.arc.coins={w:125,b:40}
 ok(playArc(t,'w',{reroll:true}));const id=publicArc(t,'w').drawn;assert(id!=null&&![1,2,3].includes(id));assert.equal(publicArc(t,'b').drawn,undefined);assert.equal(t.arc.coins.w,105)
 assert(go(t,'w','e2','e4'));assert(playArc(t,'w',{reroll:true}));assert(playArc(t,'w',{place:9}));assert(playArc(t,'b',{place:0}));assert.deepEqual(t.arc.hands.w,[1,2,3])
 ok(playArc(t,'w',{place:1}));assert.deepEqual(t.arc.hands.w,[1,id,3]);assert.equal(t.arc.coins.w,105);assert(playArc(t,'w',{place:0}))
 ok(playArc(t,'w',{reroll:true}));assert.equal(t.arc.coins.w,65);ok(playArc(t,'w',{place:-1}));assert.deepEqual(t.arc.hands.w,[1,id,3]);assert.equal(t.arc.coins.w,75)
 ok(go(t,'w','e2','e4'))
 // With preget the enemy may move while the card is still in the air
 const s={arc:initial(false,false,true),moves:[]};s.arc.coins={w:100,b:100};s.arc.hands={w:[1,2],b:[3]};ok(go(s,'w','e2','e4'));ok(playArc(s,'w',{reroll:true}));ok(go(s,'b','e7','e5'));assert(publicArc(s,'w').drawn!=null);assert(go(s,'w','d2','d4'));ok(playArc(s,'w',{place:-1}));ok(go(s,'w','d2','d4'))
 for(const side of 'wb'){const p=publicArc({arc:initial(true),moves:[]},side);assert.equal(p.bets.choices.length,3,'bets from the first turn')}
 console.log('Bought cards passed')
}

{// Portals: an enemy in the doorway is eaten, your own piece or a king blocks it
 const ok=e=>assert.equal(e,undefined),{options}=await import('./src/cards.mjs'),exits=(fen,portal)=>options(load(fen),null,{portal:[portal]}).filter(m=>m.exit).map(m=>m.from+m.to+'>'+m.exit)
 const trip=(fen,from,to,portal,more={})=>{const s=table(fen);s.arc.portals=[{squares:portal,side:'b',left:3}];Object.assign(s.arc,more);const side=load(fen).turn();ok(go(s,side,from,to));return Object.assign(s,{p:load(s.arc.fen)})},on=(x,q)=>{const v=x.p.get(q);return v?v.color+v.type:''}
 assert(exits('6k1/8/8/2n5/8/8/8/R5K1 w - - 0 1',['a4','c5']).includes('a1a4>c5'))
 let x=trip('6k1/8/8/2N5/8/8/8/R5K1 w - - 0 1','a1','a4',['a4','c5']);assert.equal(on(x,'c5'),'wr');assert.equal(on(x,'a4'),'wn','own pieces trade places');assert(!x.arc.last.defender)
 x=trip('8/8/8/2k5/8/8/8/R5K1 w - - 0 1','a1','a4',['a4','c5']);assert.equal(on(x,'c5'),'wr');assert.equal(on(x,'a4'),'bk','a king is pushed, never eaten');assert(!x.end)
 x=trip('6k1/8/8/2n5/b7/8/8/R5K1 w - - 0 1','a1','a4',['a4','c5']);assert.equal(on(x,'c5'),'wr');assert.equal(on(x,'a4'),'');assert.equal(x.arc.last.defender.type,'b');assert.equal(x.arc.last.second.type,'n')
 x=trip('6k1/8/8/2n5/8/8/8/R5K1 w - - 0 1','a1','a4',['a4','c5'],{armor:{square:'c5',side:'b'}});assert.equal(on(x,'c5'),'wr');assert.equal(on(x,'a4'),'bn','armor is pushed')
 x=trip('6k1/8/8/8/8/8/4P3/4K3 w - - 0 1','e2','e4',['e4','b1']);assert.equal(on(x,'b2'),'wp');assert.equal(x.arc.fen.split(' ')[3],'-')
 const up=options(load('6k1/8/8/8/8/8/4P3/4K3 w - - 0 1'),null,{portal:[['e3','a8']]}).filter(m=>m.to==='e3');assert.deepEqual(up.map(m=>m.promotion).sort(),['b','n','q','r'])
 x=table('6k1/8/8/8/8/8/4P3/4K3 w - - 0 1');x.arc.portals=[{squares:['e3','a7'],side:'w',left:3}];x.arc.portals[0].squares=['e3','b8'];ok(playArc(x,'w',{slots:[],move:{from:'e2',to:'e3',promotion:'n'}}));assert.equal(load(x.arc.fen).get('b8').type,'n')
 x=table('6k1/P7/8/8/8/8/8/4K3 w - - 0 1');x.arc.portals=[{squares:['a8','d4'],side:'w',left:3}];ok(playArc(x,'w',{slots:[],move:{from:'a7',to:'a8',promotion:'q'}}));assert.equal(load(x.arc.fen).get('d5').type,'q')
 assert(!exits('2r3k1/8/8/2K5/8/8/8/R7 w - - 0 1',['a4','c3']).some(m=>m.startsWith('a1')),'still never into check')
 const s=table('6k1/8/8/2n5/8/8/8/R5K1 w - - 0 1');s.arc.portals=[{squares:['a4','c5'],side:'b',left:3}];ok(go(s,'w','a1','a4'))
 const p=load(s.arc.fen);assert.equal(p.get('c5').type,'r');assert(!p.get('a4'));assert.equal(s.arc.last.defender.type,'n');assert.equal(s.arc.last.victim,'c5');assert.equal(s.arc.last.exit,'c5')
 const r=table('r3k3/8/8/8/8/8/8/R3K3 w Qq - 0 1');r.arc.portals=[{squares:['a4','a8'],side:'w',left:3}];ok(go(r,'w','a1','a4'));assert(!load(r.arc.fen).getCastlingRights('b').q)
 console.log('Portal captures passed')
}

{// Pairs played in the same turn
 const ok=e=>assert.equal(e,undefined),{options}=await import('./src/cards.mjs'),F='6k1/pppppppp/8/8/8/8/8/R1BQK1N1 w - - 0 1',step=(t,s,a,b)=>{t.arc.discard=false;return go(t,s,a,b)}
 let t=table(F,[26,29],[]);ok(playArc(t,'w',{use:0,squares:['a4','a5']}));assert.deepEqual(publicArc(t,'w').portal,[['a4','a5']]);ok(playArc(t,'w',{use:0,square:'d4'}));ok(step(t,'w','g1','h3'));assert(!publicArc(t,'b').portal);ok(step(t,'b','b7','b6'));ok(step(t,'w','a1','a4'));assert.equal(load(t.arc.fen).get('a5').type,'r')
 t=table(F,[30,19],[]);ok(playArc(t,'w',{use:0,square:'d1'}));ok(playArc(t,'w',{use:0,square:'a7'}));ok(step(t,'w','g1','h3'));assert(step(t,'b','a7','a6'));ok(step(t,'b','b7','b6'));assert(t.arc.armor);ok(step(t,'w','h3','g1'));assert(step(t,'b','a7','a6'));ok(step(t,'b','b6','b5'));assert(!t.arc.armor);ok(step(t,'w','g1','h3'));ok(step(t,'b','a7','a6'))
 t=table('4r1k1/8/8/8/8/8/8/3QK3 w - - 0 1',[12,25],[]);ok(playArc(t,'w',{use:0}));ok(playArc(t,'w',{slots:[0],move:{from:'e1',to:'d1'}}));assert.equal(t.arc.armor.square,'e1');assert.equal(load(t.arc.fen).get('e1').type,'q')
 let heads=0;for(let i=0;i<400;i++){t=table(null,[17,3,13],[]);ok(playArc(t,'w',{use:2,boost:0}));assert.equal(t.arc.hands.w[0],3);heads+=t.arc.cast.coin==='heads'}assert.equal(heads,400);t=table(null,[13,3],[]);assert(playArc(t,'w',{use:0,boost:1}))
 t=table(null,[22],[3]);ok(playArc(t,'w',{use:0}));assert.deepEqual(t.arc.hands.b,[103]);assert.deepEqual(publicArc(t,'b').hand,[3]);assert(playArc(table(null,[22],[]),'w',{use:0}))
 t=table(null,[22,6],[24]);ok(playArc(t,'w',{use:0}));ok(playArc(t,'b',{use:0}));assert(t.arc.cast.fizz);assert(!t.arc.hands.b.length)
 console.log('Pairs passed')
}

{// Hidden cards: reroll whenever you like, both at once, each at his own price
 const ok=e=>assert.equal(e,undefined),t=table(null,[1,2],[3,4]);t.arc.open=false;t.arc.coins={w:100,b:100}
 ok(playArc(t,'b',{reroll:true}));assert.equal(publicArc(t,'b').price,40);assert.equal(publicArc(t,'w').price,20);ok(playArc(t,'w',{reroll:true}));assert(publicArc(t,'w').drawn!=null&&publicArc(t,'b').drawn!=null)
 ok(playArc(t,'b',{place:0}));ok(playArc(t,'w',{place:-1}));ok(go(t,'w','e2','e4'));ok(playArc(t,'w',{reroll:true}));assert.equal(t.arc.coins.w,70);ok(playArc(t,'w',{place:1}))
 const o=table(null,[1],[3]);o.arc.open=true;o.arc.coins={w:50,b:50};assert(playArc(o,'b',{reroll:true}),'open hands wait for their turn')
 const r=table(null,[1,2,3],[3]);r.arc.coins={w:50,b:50};ok(playArc(r,'w',{reroll:true}));const got=publicArc(r,'w').drawn;assert(playArc(r,'w',{place:4}));ok(playArc(r,'w',{place:3}));assert.deepEqual(r.arc.hands.w,[1,2,3,got])
 const f=table(null,[1,2,3,4,5],[3]);f.arc.coins={w:50,b:50};ok(playArc(f,'w',{reroll:true}));assert(playArc(f,'w',{place:5}),'a full hand swaps');ok(playArc(f,'w',{place:-1}))
 console.log('Reroll any time passed')
}

{// Open bidding: each bid beats the last, or you are out
 const ok=e=>assert.equal(e,undefined),lot=coins=>{const t=table(null,[1],[3]);t.arc.coins=coins;t.arc.market={n:10,ends:Date.now()+9000,out:{},cards:[],lot:5,bids:{}};return t}
 let t=lot({w:50,b:36});const e0=t.arc.market.ends
 ok(playArc(t,'w',{bid:1,market:10}));assert.equal(t.arc.market.ends-e0,2000,'two more seconds');assert(playArc(t,'w',{bid:5,market:10}),'not against yourself');assert(playArc(t,'w',{out:true,market:10}),'no backing out of the top bid');assert.equal(publicArc(t,'b').market.bids.w,1)
 ok(playArc(t,'b',{bid:1,market:10}));assert.equal(t.arc.market.bids.b,undefined);ok(playArc(t,'b',{bid:2,market:10}));ok(playArc(t,'w',{bid:3,market:10}));ok(playArc(t,'b',{out:true,market:10}));assert.equal(t.arc.sold.winner,'w');assert.equal(t.arc.coins.w,47);assert.deepEqual(t.arc.hands.w,[1,5])
 t=lot({w:50,b:36});ok(playArc(t,'w',{bid:36,market:10}));assert.equal(t.arc.sold.winner,'w','nobody can answer')
 t=lot({w:50,b:36});ok(playArc(t,'w',{out:true,market:10}));ok(playArc(t,'b',{bid:1,market:10}));assert.equal(t.arc.sold.winner,'b')
 t=lot({w:50,b:36});ok(playArc(t,'w',{out:true,market:10}));ok(playArc(t,'b',{out:true,market:10}));assert.equal(t.arc.sold.winner,null)
 const s=t.arc.stir?.n||0;t.arc.open=false;ok(playArc(t,'w',{reroll:true}));assert.equal(publicArc(t,'b').stir.slot,undefined);ok(playArc(t,'w',{place:0}));assert.equal(publicArc(t,'b').stir.slot,0);assert.equal(t.arc.stir.n,s+2)
 console.log('Open bids and rerolls seen passed')
}

{// The second batch of rules, and two at once
 const C=await import('./src/cards.mjs'),{PACIFIST,ONWARD,OPENED,TINY,HUNGRY,TIRED,DRUNK,POTATO,under,payOf,options,situation}=C,ok=(e,why)=>assert.equal(e,undefined,why),{house}=await import('./server/arcana.mjs')
 const lots=house.lots;house.lots=0;house.trouble=0;house.drunk=0
 const T=(fen,deal,w=[],b=[])=>{const s=table(fen,w,b);s.arc.offer={w:deal};ok(playArc(s,'w',{rule:true}));s.arc.hands.w=w;s.arc.hands.b=b;return s}
 const list=(s,side='w')=>{const b=load(s.arc.fen);return options(b,null,situation(b,s.arc.hands[side],context(s.arc,side))).map(m=>m.from+m.to)}
 let s=T('4k3/8/8/3p4/4P3/8/6q1/R3K3 w - - 0 1',{id:PACIFIST});assert.equal(s.arc.coins.w,110);assert(!list(s).includes('e4d5'));assert(go(s,'w','e4','d5'))
 ok(go(s,'w','a1','a2'));ok(go(s,'b','d5','e4'));assert(!list(s).includes('a2g2'));s=T('4k3/8/8/3p4/4P3/3P4/8/R3K3 w - - 0 1',{id:PACIFIST});ok(go(s,'w','a1','a2'));ok(go(s,'b','d5','e4'));assert(list(s).includes('d3e4'),'take it back');ok(go(s,'w','d3','e4'));assert(!s.arc.rule.w.avenge)
 s=T('4k3/8/8/8/3R4/8/8/4K3 w - - 0 1',{id:ONWARD});assert(!list(s).includes('d4d3')&&list(s).includes('d4a4')&&list(s).includes('d4d7'))
 s=T('4k3/8/8/8/3R4/8/8/4K3 w - - 0 1',{id:TINY});assert(!list(s).includes('d4d7')&&list(s).includes('d4d6'))
 s=T('4k3/8/8/3p4/4P3/8/8/R3K3 w - - 0 1',{id:HUNGRY});assert.deepEqual(list(s),['e4d5'])
 s=T('4k3/7p/8/8/3R4/8/P7/4K3 w - - 0 1',{id:TIRED});ok(go(s,'w','d4','d5'));ok(go(s,'b','h7','h6'));assert(!list(s).some(m=>m.startsWith('d5')));ok(go(s,'w','a2','a3'));ok(go(s,'b','h6','h5'));assert(list(s).some(m=>m.startsWith('d5')))
 s=T('4k3/7p/8/8/3R4/8/P7/4K3 w - - 0 1',{id:TIRED,also:{id:TINY}});assert.equal(s.arc.coins.w,360)
 house.drunk=1;s=T('4k3/8/8/8/3R4/8/P7/4K3 w - - 0 1',{id:DRUNK});ok(go(s,'w','d4','d6'));assert.equal(s.arc.last.drunk,'d6');assert.notEqual(s.arc.last.to,'d6');assert.equal(load(s.arc.fen).get(s.arc.last.to).type,'r');house.drunk=0
 s=T('4k3/7p/8/8/3R4/8/P7/4K3 w - - 0 1',{id:POTATO,square:'d4',piece:'r'});assert.equal(s.arc.rule.w.fuse,2)
 ok(go(s,'w','a2','a3'));assert.equal(publicArc(s,'w').bombs[0].fuse,1);ok(go(s,'b','h7','h6'));ok(go(s,'w','d4','d5'));assert.deepEqual([s.arc.rule.w.square,s.arc.rule.w.fuse],['d5',2]);ok(go(s,'b','h6','h5'));ok(go(s,'w','a3','a4'));ok(go(s,'b','h5','h4'));ok(go(s,'w','a4','a5'));assert(!load(s.arc.fen).get('d5'));assert.equal(s.arc.boom.square,'d5');assert(!s.arc.rule.w)
 s=T('4rk2/7p/8/8/4R3/8/P7/4K3 w - - 0 1',{id:POTATO,square:'e4',piece:'r'});ok(go(s,'w','a2','a3'));ok(go(s,'b','h7','h6'));ok(go(s,'w','a3','a4'));assert(load(s.arc.fen).get('e4'),'waits while it covers the king');ok(go(s,'b','h6','h5'));assert(!load(s.arc.fen).get('e4')&&s.arc.boom)
 s=table(null,[1,2],[3]);s.arc.open=false;s.arc.offer={w:{id:OPENED}};ok(playArc(s,'w',{rule:true}));const leak=publicArc(s,'b').leak;assert.equal(publicArc(s,'w').hand[leak.slot],leak.id);assert.equal(publicArc(s,'w').bareSlot,leak.slot);assert.equal(publicArc(s,'w').rule.card,undefined);assert.equal(publicArc(s,'b').foeRule,undefined)
 // Plenty of random games with every rule, often two at once.
 house.trouble=.6;house.drunk=.4;let booms=0,trips=0,doubles=0;const seen={},any=l=>l[Math.floor(Math.random()*l.length)]
 for(let g=0;g<60;g++){
  const t=table(null,[],[]);t.arc.open=g%2===0
  for(let n=0;n<170&&!t.end;n++){
   const side=t.arc.discard&&t.arc.burner||t.arc.fen.split(' ')[1],a=t.arc,me=publicArc(t,side)
   if(a.market){shoo(t);continue}
   if(a.drawn?.[side]!=null){ok(playArc(t,side,{place:-1}));continue}
   if(me.offer){for(const r of [me.offer,me.offer.also])if(r)seen[r.id]=(seen[r.id]||0)+1;doubles+=!!me.offer.also;ok(playArc(t,side,{rule:true}));continue}
   if(a.discard){ok(playArc(t,side,{discard:0}));continue}
   const board=load(a.fen,Object.assign((a.holes||[]).map(h=>h.square),{duds:(a.decoys||[]).map(d=>d.square)})),ctx=situation(board,me.hand,context(a,side)),spells=me.hand.flatMap((id,i)=>C.isSpell(id)&&C.castable(board,[me.hand[i]],ctx)?[i]:[])
   if(spells.length&&Math.random()<.4){const i=any(spells),id=me.hand[i];if((C.grabs(id)||C.reaches(id))&&!a.hands[side==='w'?'b':'w'].length)continue;ok(playArc(t,side,{use:i,pick:0,piece:(ctx.missing||'')[0],square:any(C.aims(board,id,ctx)),squares:pairUp(C,board,id,ctx)}),deck[id][0]);continue}
   let slots=[],l=options(board,null,ctx);const cards=me.hand.map((_,i)=>i).filter(i=>!C.isSpell(me.hand[i])),i=any(cards);if(i!=null&&Math.random()<.4){const k=options(board,[me.hand[i]],ctx);if(k.length){l=k;slots=[i]}}
   if(!l.length)for(const i of cards){const k=options(board,[me.hand[i]],ctx);if(k.length){l=k;slots=[i]}}
   if(!l.length){assert(C.canPlay(board,me.hand,[],ctx),'nothing to play '+a.fen+' '+JSON.stringify(a.rule)+me.hand);break}
   const m=any(l),b0=a.boom?.n||0;ok(playArc(t,side,{slots,move:{from:m.from,to:m.to,promotion:m.promotion}}),a.fen+JSON.stringify(m))
   trips+=!!t.arc.last?.drunk;booms+=(t.arc.boom?.n||0)-b0
   for(const c of ['w','b']){const r=under(t.arc.rule?.[c],POTATO);if(r&&!t.end)assert.equal(load(t.arc.fen).get(r.square)?.color,c,'bomb sits on his piece')}
  }
 }
 assert(booms&&trips&&doubles&&Object.keys(seen).length===C.PAY.length);house.lots=lots;house.trouble=.2;house.drunk=.2
 console.log('New rules passed',{booms,trips,doubles})
}

{// Third batch: what is hidden, what it costs, and a pawn out of the grave
 const C=await import('./src/cards.mjs'),{BLIND,PEACE,SOLO,GUARDS,BUTTER,RENT,REBORN,options,situation,under}=C,ok=(e,why)=>assert.equal(e,undefined,why),{house}=await import('./server/arcana.mjs');house.lots=0;house.trouble=0;house.drunk=0
 const turn=s=>s.arc.fen.split(' ')[1],T=(fen,deal,w=[],b=[])=>{const s=table(fen,w,b);if(deal){s.arc.offer={w:deal};ok(playArc(s,'w',{rule:true}))}s.arc.hands.w=[...w];s.arc.hands.b=[...b];s.arc.open=false;return s}
 const list=(s,side='w')=>{const b=load(publicArc(s,side).fen);return options(b,null,situation(b,s.arc.hands[side],context(s.arc,side))).map(m=>m.from+m.to)}
 let s=T('4k3/r6p/8/8/8/8/R6P/4K3 w - - 0 1',{id:BLIND});ok(go(s,'w','h2','h3'));assert(!publicArc(s,'b').dim);ok(go(s,'b','a7','a2'))
 let v=publicArc(s,'w');assert(v.dim&&!v.last&&load(v.fen).get('a2').color==='w'&&load(v.fen).get('a7'));assert(list(s).includes('a2a7'))
 ok(go(s,'w','a2','a7'));v=publicArc(s,'w');assert(!v.dim&&v.clear===1&&load(v.fen).get('a2').color==='b');assert.equal(turn(s),'w');ok(go(s,'w','h3','h4'));ok(go(s,'b','h7','h6'));assert(publicArc(s,'w').dim);assert(playArc(s,'w',{slots:[],move:{from:'e1',to:'e8'}}),'nonsense shows nothing');assert(publicArc(s,'w').dim);ok(go(s,'w','h4','h5'));assert(!publicArc(s,'w').dim)
 s=T('4k3/8/8/8/8/8/R6P/4K3 w - - 0 1',{id:PEACE});assert(!list(s).includes('a2a8')&&!list(s).includes('a2e2')&&list(s).includes('a2a7'))
 s=T('4k3/8/8/8/8/8/R6P/4K3 w - - 0 1',{id:GUARDS});ok(go(s,'w','h2','h3'));assert.equal(s.arc.coins.w,80);s=T('4k3/8/8/8/8/8/R3P3/4K3 w - - 0 1',{id:GUARDS});ok(go(s,'w','a2','a3'));assert.equal(s.arc.coins.w,100)
 s=T('4k3/8/8/8/8/8/R3P3/4K3 w - - 0 1',{id:SOLO});ok(go(s,'w','a2','a3'));assert.equal(s.arc.coins.w,80);s=T('4k3/8/8/PP6/8/8/8/4K3 w - - 0 1',{id:RENT});ok(go(s,'w','e1','e2'));assert.equal(s.arc.coins.w,140);assert.equal(publicArc(s,'w').toll.fee,20)
 s=T('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1',{id:BUTTER},[1,2],[3]);ok(go(s,'w','e4','d5'));assert.equal(s.arc.hands.w.length,1);assert.equal(publicArc(s,'b').slip.card,undefined)
 s=T('4k3/p7/8/3p4/4N3/8/7P/4K3 w - - 0 1',null,[REBORN],[]);assert(playArc(s,'w',{use:0,square:'e4'}));ok(go(s,'w','h2','h3'));ok(go(s,'b','d5','e4'));assert.equal(publicArc(s,'w').grave,'e4');ok(playArc(s,'w',{use:s.arc.hands.w.indexOf(REBORN),square:'e4'}));const p=load(s.arc.fen).get('e4');assert(p.type==='p'&&p.color==='w');assert.equal(turn(s),'w');assert.equal(s.arc.fallen.b,'e4');ok(go(s,'w','e4','e5'))
 house.trouble=.5;house.drunk=.2;let blind=0,born=0,slips=0,tolls=0;const any=l=>l[Math.floor(Math.random()*l.length)]
 for(let g=0;g<70;g++){
  const t=table(null,[],[]);t.arc.open=g%2===0
  for(let n=0;n<170&&!t.end;n++){
   const a=t.arc,side=a.discard&&a.burner||a.fen.split(' ')[1],me=publicArc(t,side)
   if(a.market){shoo(t);continue}
   if(a.drawn?.[side]!=null){ok(playArc(t,side,{place:-1}));continue}
   if(me.offer){ok(playArc(t,side,{rule:true}));continue}
   if(a.discard){ok(playArc(t,side,{discard:0}));continue}
   const board=load(me.fen,Object.assign((a.holes||[]).map(h=>h.square),{duds:me.duds})),ctx=situation(board,me.hand,context(a,side)),spells=me.hand.flatMap((id,i)=>C.isSpell(id)&&C.castable(board,[me.hand[i]],ctx)?[i]:[]);blind+=!!me.dim
   if(spells.length&&Math.random()<.4){const i=any(spells),id=me.hand[i];if(C.reaches(id)&&!a.hands[side==='w'?'b':'w'].length)continue;born+=id===REBORN;ok(playArc(t,side,{use:i,pick:0,piece:(ctx.missing||'')[0],square:any(C.aims(board,id,ctx)),squares:pairUp(C,board,id,ctx)}),deck[id][0]);continue}
   let slots=[],l=options(board,null,ctx);const cards=me.hand.map((_,i)=>i).filter(i=>!C.isSpell(me.hand[i]))
   for(const i of cards)if(!l.length||Math.random()<.2){const k=options(board,[me.hand[i]],ctx);if(k.length){l=k;slots=[i]}}
   if(!l.length){if(me.dim){a.clear={side,n:0};continue}assert(C.canPlay(board,me.hand,[],ctx),'stuck '+a.fen+JSON.stringify(a.rule)+me.hand);break}
   const m=any(l);ok(playArc(t,side,{slots,move:{from:m.from,to:m.to,promotion:m.promotion}}),me.fen+' '+a.fen+JSON.stringify([m,a.rule]))
  }
  slips+=t.arc.slip?.n||0;tolls+=t.arc.toll?.n||0
 }
 assert(blind&&born&&slips&&tolls);house.trouble=.2;console.log('Third batch passed',{blind,born,slips,tolls})
}
{// Boomerang goes with borrowed steps, and twice with Double
 const C=await import('./src/cards.mjs'),{BOOMERANG:B,DOUBLE,EQUALS,COIN,NOPE,extensions,partners,canPlay}=C,ok=e=>assert.equal(e,undefined)
 const to=(fen,ids)=>options(load(fen),ids).map(m=>m.from+m.to).sort()
 // Vault: the rook takes like a knight and comes home, whichever card was picked first.
 const F='4k3/7p/8/8/8/1p6/8/R3K3 w - - 0 1'
 for(const ids of [[2,B],[B,2]]){assert.deepEqual(to(F,ids),['a1b3']);const s=table(F,ids,[]);ok(go(s,'w','a1','b3',[0,1]));const b=load(s.arc.fen);assert.equal(b.get('a1').type,'r');assert(!b.get('b3'));assert.equal(b.turn(),'b');assert.equal(s.arc.hands.w.length,0);assert(!s.arc.encore)}
 assert.deepEqual(to('4k3/8/8/8/1p6/8/3B4/4K3 w - - 0 1',[3,B]),[]);assert.deepEqual(to('4k3/8/3p4/8/8/8/3B4/4K3 w - - 0 1',[3,B]),['d2d6'])
 assert.deepEqual(to('4k3/8/8/8/7p/8/8/4K3 w - - 0 1',[EQUALS,B]),['e1h4'])
 // Chains too: knight as bishop as rook.
 assert.deepEqual(to('4k3/8/3p4/8/8/8/3N4/4K3 w - - 0 1',[4,3,B]),['d2d6']);assert.deepEqual(to(F,[2,B,2]),[]);assert.deepEqual(to(F,[B,1]),[]);assert.deepEqual(to(F,[2,DOUBLE]),[])
 // A pinned rook may not uncover its king, but it never really leaves.
 assert.deepEqual(to('4r1k1/8/8/3p4/8/4R3/8/4K3 w - - 0 1',[2,B]),['e3d5'])
 assert.deepEqual(extensions([2,B,DOUBLE,1,5],[1]),[0,2,4]);assert.deepEqual(extensions([2,B,4],[0]),[1,2]);assert.deepEqual(extensions([B,DOUBLE,DOUBLE],[0,1]),[]);assert.deepEqual(extensions([DOUBLE,B,DOUBLE],[0]),[1,2]);assert.deepEqual(partners([B,DOUBLE,2,1],[0]),[1,2])
 // Two throws in one turn.
 const G='4k3/7p/8/3p4/8/8/8/3QK2R w - - 0 1',s=table(G,[DOUBLE,B,COIN],[NOPE])
 ok(go(s,'w','d1','d5',[0,1]));assert.equal(load(s.arc.fen).turn(),'w');assert.equal(s.arc.encore,true);assert(publicArc(s,'w').encore)
 assert(go(s,'w','e1','e2'));assert(playArc(s,'w',{use:0}));ok(go(s,'w','h1','h7'))
 let b=load(s.arc.fen);assert(!b.get('d5')&&!b.get('h7'));assert.equal(b.get('h1').type,'r');assert.equal(b.turn(),'b');assert(!s.arc.encore&&!s.arc.bonus)
 // Nope takes both back.
 ok(playArc(s,'b',{use:s.arc.hands.b.indexOf(NOPE)}));b=load(s.arc.fen);assert(b.get('d5')&&b.get('h7'));assert(!s.arc.encore)
 // Nothing left to hit: the turn simply passes.
 const one=table('4k3/8/8/3p4/8/8/8/3QK3 w - - 0 1',[B,DOUBLE],[]);ok(go(one,'w','d1','d5',[0,1]));assert.equal(load(one.arc.fen).turn(),'b');assert(!one.arc.encore)
 // After heads the second move is still owed.
 const h=table(G,[DOUBLE,B],[]);h.arc.extra=true;ok(go(h,'w','d1','d5',[0,1]));ok(go(h,'w','h1','h7'));assert.equal(load(h.arc.fen).turn(),'w');assert(!h.arc.encore);ok(go(h,'w','e1','e2'));assert.equal(load(h.arc.fen).turn(),'b')
 // The computer knows what to do with it.
 const {think}=await import('./src/brain.js').catch(()=>({}))
 if(think){const t=table(G.replace(' w ',' w '),[DOUBLE,B],[]);ok(go(t,'w','d1','d5',[0,1]));const m=await think(t.arc,'w',1,null,false);assert(m.move);ok(playArc(t,'w',m))}
 // Random stacks never break anything.
 const any=l=>l[Math.floor(Math.random()*l.length)];let two=0
 for(let g=0;g<60;g++){const t=table(null,[],[]);for(let n=0;n<60&&!t.end;n++){const a=t.arc,side=load(a.fen).turn();a.discard=false;delete a.offer;delete a.market;delete a.drawn;delete a.burner;if(!a.encore)a.hands={w:[],b:[],[side]:any([[DOUBLE,B],[any([0,2,3,4,5,6,EQUALS]),B]])};const bd=load(a.fen),c=situation(bd,a.hands[side],context(a,side));two+=!!a.encore;let l=a.encore?[]:options(bd,a.hands[side],c),slots=[0,1];if(!l.length){l=options(bd,null,c);slots=[]}if(!l.length)break;const m=any(l);ok(playArc(t,side,{slots,move:{from:m.from,to:m.to,promotion:m.promotion}}))}}
 assert(two);console.log('Boomerang combos passed',{two,think:!!think})
}
{// Mated with a card that could save him: only that card will do, Hungry or not
 const {HUNGRY}=await import('./src/cards.mjs'),ok=e=>assert.equal(e,undefined),F='R3kn2/2R5/8/5P2/1n2P3/2N2N2/1PP2PP1/2B1K3 b - - 2 18'
 for(const rule of [{id:HUNGRY,left:3},null]){
  const make=()=>{const s=table(F,[],[3,6,4,20,1]);s.moves=['--'];if(rule)s.arc.rule={b:{...rule}};return s},s=make(),b=load(F),c=situation(b,s.arc.hands.b,context(s.arc,'b')),l=options(b,null,c).map(m=>m.from+m.to)
  assert(c.trapped);assert.equal(l.length,0,l.join())
  assert(go(make(),'b','f8','e6'));const t=make();ok(go(t,'b','b4','b8',[2,0]));assert.equal(load(t.arc.fen).get('b8').type,'n')
 }
 console.log('Trapped with a way out passed')
}
