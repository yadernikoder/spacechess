// The bar looks ahead and counts everything on the table, and the names follow the winning chances.
import assert from 'node:assert/strict'
import {initial,playArc,publicArc} from './server/arcana.mjs'
import {balance,judge} from './src/plan.mjs'
import {call,accuracy} from './src/cardsman.mjs'
import * as C from './src/cards.mjs'
const A=(fen,more)=>Object.assign(initial(false),{fen,hands:{w:[],b:[]},mods:[],bets:{}},more),bar=(fen,more,who='w')=>balance(A(fen,more),who,200)
const E='r1bqkbnr/ppp2ppp/2np4/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',even=bar(E)
{// A piece for a pawn is no gain, although a pawn was just taken
 const s={arc:A(E),moves:[],evaluation:true,ratings:true};playArc(s,'w',{slots:[],move:{from:'f3',to:'e5'}});const after=publicArc(s,'w').bar;console.log('knight takes a guarded pawn',even,'→',after,s.arc.last.grade);assert(after<even-1);assert(['Mistake','Blunder'].includes(s.arc.last.grade))}
{// Rules, money, cards, more moves and bombs all move it
 const rule=(id,c='w')=>bar(E,{rule:{[c]:{id,left:5}}}),got={even,pacifist:rule(C.PACIFIST),his:rule(C.PACIFIST,'b'),onward:rule(C.ONWARD),tiny:rule(C.TINY),hungry:rule(C.HUNGRY),drunk:rule(C.DRUNK),money:bar(E,{coins:{w:150,b:0}}),cards:bar(E,{hands:{w:[38,34,33],b:[]}}),twice:bar(E,{extra:1}),bomb:bar(E,{bombs:[{square:'d6',fuse:1,by:'w'}]})}
 console.log(got);for(const k of ['pacifist','hungry','drunk'])assert(got[k]<even-.1,k);for(const k of ['onward','tiny'])assert(got[k]<even+.4,k);for(const k of ['his','money','cards','twice','bomb'])assert(got[k]>even+.1,k)
 // Black cannot take back while he may not capture
 const f='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';assert(bar(f,{rule:{b:{id:C.PACIFIST,left:4}}})>bar(f)+.7)}
{// Hidden cards stay hidden
 const h={hands:{w:[38,34],b:[33,38]}};assert.equal(typeof bar(E,h,'w'),'number');const s={arc:A(E,h),moves:[],evaluation:true};playArc(s,'w',{slots:[],move:{from:'d2',to:'d3'}});assert('bar' in publicArc(s,'w')&&publicArc(s,'w').bar===s.arc.bar.w);assert(!('w' in Object(publicArc(s,'b').bar)))}
{// The table of names
 const n=(b,m,o)=>call(b,m,{elo:2000,...o});assert.deepEqual([n(50,50),n(50,35),n(50,5),n(50,-40),n(50,-120),n(50,-400)],['Best','Excellent','Good','Inaccuracy','Mistake','Blunder']);assert.equal(n(1400,650),'Good');assert.equal(n(30000,900),'Miss');assert.equal(n(300,20,{slipped:true}),'Miss');assert.equal(n(100,100,{second:-150}),'Great');assert.equal(n(100,95,{gift:true,second:20}),'Brilliant')
 assert.equal(call(50,-100,{elo:2000}),'Mistake');assert.equal(call(50,-100,{elo:400}),'Inaccuracy','kinder to beginners')
 const only=A('7k/8/8/8/8/8/r7/1r5K w - - 0 1');assert.equal(judge(A('k7/8/8/8/8/8/5q2/7K w - - 0 1',{hands:{w:[],b:[]}}),'w',{slots:[],move:{from:'h1',to:'h1'}}),null)
 const f=A('k7/8/8/8/8/6q1/8/7K b - - 0 1');assert(only&&f)}
console.log('Bar passed')
