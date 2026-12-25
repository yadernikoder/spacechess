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
import {load,situation,canPlay,REDO,PASS,TIMER,FISH,CASTLE,GOLDEN} from './src/cards.mjs'
import {initial,playArc,publicArc,context} from './server/arcana.mjs'
const table=(fen,w=[],b=[],timed)=>{const s={arc:{...initial(timed),hands:{w,b}},moves:[]};if(fen)s.arc.fen=fen;return s}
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
{// Checkmate becomes one last move, then the king is eaten.
 const s=table('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',[],[])
 assert.equal(go(s,'w','a1','a8'),undefined);assert(!s.end)
 s.arc.hands.b=[];const view=load(s.arc.fen);assert(situation(view,[],{}).trapped)
 assert.equal(go(s,'b','h7','h6'),undefined);assert(!s.end)
 assert.equal(go(s,'w','a8','g8'),undefined);assert.equal(s.end,'White wins by eating the king')
 assert.equal(load(s.arc.fen).inCheck(),false)
}
{// Golden king: any piece may move, no eating next turn, then the danger is real again.
 const s=table('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',[],[GOLDEN]);go(s,'w','a1','a8')
 s.arc.hands.b=[GOLDEN];assert(go(s,'b','h7','h6'))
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
 // Skipped while in check: the king is there for the taking.
 s=table('4k3/8/8/8/8/8/8/R3K3 b - - 0 1',[],[COIN]);go(s,'b','e8','e7');go(s,'w','a1','a7');s.arc.hands.b=[COIN];toss(s,'b',.9)
 s.arc.hands.w=[];s.arc.discard=false;assert.equal(go(s,'w','a7','e7'),undefined);assert.match(s.end,/White wins by eating/)
 let heads=0;for(let i=0;i<4000;i++){const t=table(null,[COIN],[]);playArc(t,'w',{use:0});heads+=t.arc.cast.coin==='heads'}
 assert(Math.abs(heads-2000)<200,'fair coin '+heads)
 for(let g=0;g<20;g++){const t={arc:initial(),moves:[]};let n=0
  while(!t.end&&n++<160){const a=t.arc,board=load(a.fen),side=board.turn(),hand=a.hands[side];if(a.discard){hand[0]=COIN;playArc(t,side,{discard:1});continue}
   assert.equal(t.moves.length%2?'b':'w',side,'turn parity')
   if(Math.random()<.5&&!a.extra&&!a.bonus){hand.push(COIN);assert.equal(playArc(t,side,{use:hand.length-1}),undefined);continue}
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
 const got=new Set();for(let i=0;i<200;i++){const t=table(null,[SABOTAGE],[1,2,3]);playArc(t,'w',{use:0,pick:0});got.add(t.arc.cast.slot)};assert.equal(got.size,3,'hidden hands ignore a pick')
 for(let i=0;i<3000;i++)assert.notEqual(draw([],undefined,true)[0],FISH)
}
console.log('Equals, Yoink, Sabotage and Double passed')
{// Random starting hands
 const seen=new Set(),pairs=new Set()
 for(let i=0;i<4000;i++){const {hands}=initial(i%2>0);assert.equal(hands.w.length,3);assert.equal(hands.b.length,2);for(const id of [...hands.w,...hands.b]){assert(id!==FISH);if(!(i%2))assert(id!==TIMER);seen.add(id)}pairs.add(hands.w.join())}
 assert.equal(seen.size,deck.length-1);assert(pairs.size>500)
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
 s=table(null,[FAKE],[]);ok(use(s,'w',FAKE));assert.equal(publicArc(s,'b').cast.id,-1);assert.equal(publicArc(s,'w').cast.id,FAKE);assert(!JSON.stringify(publicArc(s,'b')).includes('plant'))
 ok(go(s,'w','e2','e4'));assert(isFake(s.arc.hands.b[0]));const told=publicArc(s,'b').hand;assert(told[0]<100);const shown=told[0]
 ok(deck[shown][1]==='*'?playArc(s,'b',{use:0,pick:0}):go(s,'b','a8','a1',[0]));assert.deepEqual(s.arc.hands.b,[]);assert.equal(s.arc.cast.fizz,true);assert.equal(s.arc.cast.card,shown);assert.equal(load(s.arc.fen).turn(),'b');ok(go(s,'b','e7','e5'))
 s=table(null,[YOINK],[103]);ok(use(s,'w',YOINK));assert.deepEqual(s.arc.hands.w,[103]);assert.equal(s.arc.cast.card,3)
 // Ghost
 s=table(null,[GHOST],[]);assert(use(s,'w',GHOST,{square:'a1'}));ok(use(s,'w',GHOST,{square:'e2'}))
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
  while(!t.end&&n++<220){
   const a=t.arc,side=load(a.fen).turn(),foe=side==='w'?'b':'w',any=l=>l[Math.random()*l.length|0],me=publicArc(t,side)
   assert.equal(t.moves.length%2?'b':'w',side,'parity')
   assert(a.hands.w.length<6&&a.hands.b.length<6)
   const other=publicArc(t,foe),react=other.hand.indexOf(NOPE)
   if(react>=0&&other.nope&&Math.random()<.5){ok(playArc(t,foe,{use:react}));nopes++;continue}
   if(a.discard){ok(playArc(t,side,{discard:Math.random()*a.hands[side].length|0}));continue}
   const board=load(me.fen),hand=me.hand,ctx=situation(board,hand,me)
   const spells=hand.map((id,i)=>i).filter(i=>deck[hand[i]][1]==='*'&&canPlay(board,hand,[i],ctx))
   if(spells.length&&Math.random()<.6){const i=any(spells),r=playArc(t,side,{use:i,pick:0,square:C.aimed(hand[i])?any(C.aims(board,hand[i])):undefined});assert.equal(r,undefined,deck[hand[i]][0]+' '+r);if(t.arc.cast.fizz)fizz++;continue}
   const plays=[];if(options(board,null,ctx).length)plays.push([]);hand.forEach((id,i)=>{if(deck[id][1]!=='*'&&options(board,[id],ctx).length)plays.push([i])})
   if(!plays.length){if(spells.length){const i=any(spells);playArc(t,side,{use:i,pick:0,square:any(C.aims(board,hand[i]))});continue}break}
   const slots=any(plays),m=any(options(board,slots.length?slots.map(i=>hand[i]):null,ctx)),r=playArc(t,side,{slots,move:m})
   assert.equal(r,undefined,JSON.stringify([a.fen,me.fen,slots.map(i=>hand[i]),m,r]));if(t.arc.cast?.bump)bumps++
  }
  if(t.end)ends++
 }
 console.log('Seven new cards passed',{nopes,bumps,fizz,ends})
}
