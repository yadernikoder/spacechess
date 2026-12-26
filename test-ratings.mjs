// Cards are rated like moves: on a good target, a poor one, and never a hint for a fake.
import assert from 'node:assert/strict'
import {initial,playArc,publicArc} from './server/arcana.mjs'
import * as Big from './server/trio.mjs'
import {aims,targets,castable} from './src/trio.mjs'
import * as C from './src/cards.mjs'
const T=(fen,w,more)=>({arc:Object.assign(initial(false),{fen,hands:{w,b:[1]},mods:[]},more),moves:[],ratings:true}),use=(s,b)=>{const t=Date.now(),e=playArc(s,'w',b);assert.equal(e,undefined);return [s.arc.cast.grade,Date.now()-t]}
const F='r3k2r/pp3ppp/8/8/8/2N5/PPP2PPP/R3K2R w KQkq - 0 1'
{const good=use(T('3rk3/1p3ppp/8/8/8/2N5/PPP2PPP/R3K2R w KQ - 0 1',[C.LIGHTNING]),{use:0,square:'d8'}),bad=use(T('3rk3/1p3ppp/8/8/8/2N5/PPP2PPP/R3K2R w KQ - 0 1',[C.LIGHTNING]),{use:0,square:'h7'});console.log('rook, pawn',good,bad);assert(['Best','Great','Good','Excellent'].includes(good[0]));assert(!['Best','Great'].includes(bad[0]))}
{const seen={};for(const id of [7,9,13,15,16,18,19,22,23,26,29,30,31,34,35,37,38,39,40]){const s=T(F.replace('r3k2r','r2qk2r'),[id],{hands:{w:[id],b:[1,2]},timed:true,played:{b:3},history:[]}),now=C.situation(C.load(s.arc.fen),[id],{rival:2,timed:true,copy:3,past:0});if(id===7||!C.castable(C.load(s.arc.fen),[id],now))continue;const b={use:0};if(C.spans(id)){const [x]=C.aims(C.load(s.arc.fen),id,now);b.squares=[x,C.aims(C.load(s.arc.fen),id,now,x)[0]]}else if(C.aimed(id))b.square=C.targets(C.load(s.arc.fen),[id],now)[0];if(C.reaches(id))b.pick=0;const [g,ms]=use(s,b);seen[C.deck[id][0]]=g+' '+ms+'ms';assert(g,C.deck[id][0]);assert.equal(publicArc(s,'b').cast.grade,g)}console.log(seen);assert(Object.keys(seen).length>13)}
{const s=T(F,[138]);assert.equal(playArc(s,'w',{use:0,square:'a7'}),undefined);assert(s.arc.cast.fizz&&!s.arc.cast.grade);const q=T(F,[C.LIGHTNING]);q.ratings=false;assert.equal(use(q,{use:0,square:'a7'})[0],undefined)}
{const seen={},make=id=>{const a=Big.initial(true);a.hands={r:[id],b:[1,2],g:[3]};a.board.e5='rn';a.board.f6='bq';return a};for(const id of [9,15,16,19,22,23,29,30,31,34,35,37,38,39,40]){const a=make(id);if(!castable(a,'r',[id]))continue;const b={use:0};if(C.spans(id)){const [x]=aims(a,'r',id);b.squares=[x,aims(a,'r',id,x)[0]]}else if(C.aimed(id))b.square=targets(a,'r',[id])[0];if(C.reaches(id)||id===22)b.pick={side:'b',slot:0};const t=Date.now();assert.equal(Big.play(a,'r',b),undefined,C.deck[id][0]);seen[C.deck[id][0]]=a.cast.grade+' '+(Date.now()-t)+'ms';assert(a.cast.grade,C.deck[id][0])}console.log(seen)}
// A strong card that stays in the hand is not thrown away by an ordinary move.
{let bad=0,awful=0;const O='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',Q='r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',poor=g=>['Mistake','Blunder','Miss'].includes(g),go=(fen,w,from,to)=>{const s=T(fen,w);assert.equal(playArc(s,'w',{slots:[],move:{from,to}}),undefined);return s.arc.last.grade}
 const K='rnb1kbnr/ppp2ppp/8/3qp3/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 4'
 for(const w of [[C.SHRINK],[C.LIGHTNING],[C.SNIPER,2]])for(const [a,b] of [['e2','e4'],['d2','d4']])if(poor(go(O,w,a,b)))bad++
 for(const w of [[C.SHRINK],[C.LIGHTNING],[C.SNIPER]])for(const [a,b] of [['b1','c3'],['g1','f3']]){if(poor(go(K,w,a,b)))bad++;if(poor(go(Q,w,'d1','g4')))awful++;if(poor(go(K,w,'d1','g4')))awful++}
 console.log('kept cards: called bad',bad,'of 12, real mistakes seen',awful,'of 12');assert(bad<5&&awful>9)}
// A knight given away so that a pawn leaves its column and Lightning finds the rook behind it. Without the card it is just a lost knight.
{const go=(fen,w,from,to)=>{const s=T(fen,w);assert.equal(playArc(s,'w',{slots:[],move:{from,to}}),undefined);return s.arc.last.grade},R=[['4r1k1/ppp1p1pp/8/3N4/8/8/PPP2PPP/R5K1 w - - 0 1','d5','f6'],['3qr1k1/p3pppp/2p5/1p6/4N3/3B4/PPP2PPP/R2Q2K1 w - - 0 1','e4','d6']]
 const lure=R.map(([f,a,b])=>go(f,[C.LIGHTNING],a,b)),bare=R.map(([f,a,b])=>go(f,[2],a,b)),loose=go('rnbqkbnr/ppp1pppp/8/3p4/8/2N5/PPPPPPPP/R1BQKBNR w KQkq - 0 1',[C.LIGHTNING],'c3','e4');console.log('lure',lure,'no card',bare,'loose',loose)
 assert(lure.includes('Brilliant'));assert(bare.every(g=>['Blunder','Mistake'].includes(g)));assert.notEqual(loose,'Brilliant')}
// One winning move and he plays another: a miss. Two winning moves, or a man thrown away on top: not a miss.
{const go=(fen,from,to)=>{const s=T(fen,[]);assert.equal(playArc(s,'w',{slots:[],move:{from,to}}),undefined);return s.arc.last.grade}
 const one=[go('3q2k1/5ppp/8/8/8/8/3R1PPP/6K1 w - - 0 1','g2','g3'),go('6k1/5ppp/3q4/8/4N3/8/5PPP/4R1K1 w - - 0 1','g2','g3')],two=go('6k1/5ppp/3q4/8/4N3/8/3R1PPP/6K1 w - - 0 1','g2','g3'),hung=go('rnbqkbnr/ppp1pppp/8/3p4/8/4P3/PPPP1PPP/RNBQKBNR w KQkq - 0 1','d1','g4');console.log('only move missed',one,'one of two',two,'queen given away',hung)
 assert.deepEqual(one,['Miss','Miss']);assert.notEqual(two,'Miss');assert.equal(hung,'Blunder')}
// The bait may be a man left where he stands, and the answer any card, not only a strike.
{const go=(fen,w,from,to)=>{const s=T(fen,w);assert.equal(playArc(s,'w',{slots:[],move:{from,to}}),undefined);return s.arc.last.grade},B='4r1k1/pp2p1pp/3B4/8/8/8/PPP2PPP/R5K1 w - - 0 1',M='4r1k1/ppp1p2p/8/3N4/8/4B3/PPP2PPP/6K1 w - - 0 1'
 const yes=[go(B,[C.LIGHTNING],'h2','h3'),go(M,[3],'d5','f6')],no=[go(B,[],'h2','h3'),go(M,[2],'d5','f6'),go(M,[],'d5','f6'),go('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',[C.LIGHTNING,C.SHRINK,3],'e2','e4')];console.log('bait',yes,'none',no)
 assert(yes.every(g=>g==='Brilliant'));assert(!no.includes('Brilliant'))}
console.log('Ratings passed')
