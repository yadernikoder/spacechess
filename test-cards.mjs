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
for(let g=0;g<25;g++){// Random full games stay legal and always finish or keep going.
 const s={arc:initial(true),moves:[]};let n=0
 while(!s.end&&n++<260){
  const a=s.arc,board=load(a.fen),side=board.turn(),hand=a.hands[side],any=l=>l[Math.random()*l.length|0]
  if(a.discard){assert.equal(playArc(s,side,{discard:Math.random()*5|0}),undefined);continue}
  const ctx=situation(board,hand,context(a))
  const spell=hand.findIndex((id,i)=>deck[id][1]==='*'&&canPlay(board,hand,[i],ctx))
  if(spell>=0&&Math.random()<.6){assert.equal(playArc(s,side,{use:spell}),undefined);continue}
  let slots=[],list=options(board,null,ctx)
  hand.forEach((id,i)=>{if(deck[id][1]!=='*'&&id!==17&&(Math.random()<.4||!list.length)){const l=options(board,[id],ctx);if(l.length){slots=[i];list=l}}})
  if(!list.length){if(spell>=0){playArc(s,side,{use:spell});continue}break}
  const m=any(list);assert.equal(playArc(s,side,{slots,move:m}),undefined,JSON.stringify([a.fen,slots.map(i=>hand[i]),m]))
 }
}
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
