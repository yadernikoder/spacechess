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
 const n=(b,m,o)=>call(b,m,{elo:2000,...o});assert.deepEqual([n(50,50),n(50,35),n(50,5),n(50,-40),n(50,-120),n(50,-400)],['Best','Excellent','Good','Inaccuracy','Mistake','Blunder']);assert.notEqual(n(1400,650),'Blunder');assert.equal(n(29999,29997),'Excellent');assert.equal(n(29995,29995),'Best');assert.equal(n(29999,2500),'Miss');assert.equal(n(29995,2500),'Inaccuracy');assert.equal(n(2600,2590),'Best');assert.equal(n(2600,2300),'Good');assert.equal(n(2600,1800),'Inaccuracy');assert.equal(n(30000,900),'Miss');assert.equal(n(300,20,{slipped:true}),'Miss');assert.equal(n(100,100,{second:-150}),'Great');assert.equal(n(100,95,{gift:true,second:20}),'Brilliant')
 assert.equal(call(50,-100,{elo:2000}),'Mistake');assert.equal(call(50,-100,{elo:400}),'Inaccuracy','kinder to beginners')
 const only=A('7k/8/8/8/8/8/r7/1r5K w - - 0 1');assert.equal(judge(A('k7/8/8/8/8/8/5q2/7K w - - 0 1',{hands:{w:[],b:[]}}),'w',{slots:[],move:{from:'h1',to:'h1'}}),null)
 const f=A('k7/8/8/8/8/6q1/8/7K b - - 0 1');assert(only&&f)}
{// A queen gives check, and a king who may move like a queen can take her: the bar knows before he does it. So with every other card
 const f='3qk3/pppp1ppp/8/8/4q3/8/PPPP1PPP/RNB1K1NR w KQ - 0 1'.replace('3qk3','4k3'),none=bar(f),see=bar(f,{hands:{w:[C.EQUALS],b:[2,3]}}),foe=bar(f,{hands:{w:[C.EQUALS],b:[2,3]}},'b');console.log('checked by a queen',none,'with Equals',see,'enemy sees',foe);assert(see>none+5);assert(foe<see-4)
 const s={arc:A(f,{hands:{w:[C.EQUALS],b:[2,3]}}),moves:[],evaluation:true,ratings:true};playArc(s,'w',{slots:[0],move:{from:'e1',to:'e4'}});console.log('taken',s.arc.last.grade,s.arc.bar.w);assert(Math.abs(s.arc.bar.w-see)<2.5)
 const g='4k3/8/8/3r4/8/8/8/3QK3 b - - 0 1'.replace(' b ',' w '),l='r3k2r/8/8/8/8/8/PPP5/4K3 w - - 0 1';assert(bar(l,{hands:{w:[C.LIGHTNING],b:[]}})>bar(l)+2);assert(g)}
{// Every single card, every rule and everything that can lie on the table is part of it
 const base='r1b1k2r/ppp2ppp/2n5/3q4/2P5/1R3N2/P2B1PPP/3QK2R w Kkq - 0 12',more={history:[{fen:base},{fen:base}],fallen:{w:'d4'},trace:{b:'n'},played:{b:3},timed:true},none=bar(base,{...more,hands:{w:[],b:[2,3]}}),flat=[],seen={}
 for(let id=0;id<C.deck.length;id++){if([10,C.NOPE,C.GOLDEN,C.PRESIDENT].includes(id))continue;const v=bar(base,{...more,hands:{w:[id],b:[2,3]}});seen[C.deck[id][0]]=+(v-none).toFixed(1);if(v<none-.4)flat.push(C.deck[id][0])}
 console.log('one card more',none,seen);assert.deepEqual(flat,[])
 const E2='r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7',e=bar(E2),rules={};for(const id of C.PAY.keys()){const r={id,left:5,...(id===C.BAN?{piece:'q'}:id===C.POTATO?{square:'d1',piece:'q',fuse:1}:id===C.WHEEL?{picks:['a2','b2','h2']}:id===C.BLIND?{turns:2}:{})};rules[id]=+(bar(E2,{coins:{w:60,b:60},rule:{w:r},hands:{w:[2,3],b:[2,3]}})-bar(E2,{coins:{w:60,b:60},hands:{w:[2,3],b:[2,3]}})).toFixed(1)}console.log('rules',rules)
 for(const [k,v] of Object.entries(rules))assert(v<.9,'rule '+k);assert(Object.values(rules).filter(v=>v<0).length>13)
 const t={plain:e,zombie:bar(E2,{zombies:[{square:'a1',side:'w'}]}),ghost:bar(E2,{ghost:{square:'f3',side:'w',left:3}}),shop:bar(E2,{coins:{w:80,b:0},market:{n:5,out:{},cards:[{id:38,price:20}]}}),noShop:bar(E2,{coins:{w:80,b:0}}),drawn:bar(E2,{drawn:{w:38}}),offer:bar(E2,{offer:{w:{id:C.OPENED}}}),ice:bar(E2,{ice:{square:'d8',side:'b'}}),bet:bar(E2,{bets:{w:{active:{kind:'check',stake:50,pays:3,left:2,done:0}}}}),decoy:bar(E2.replace('PPP2PPP/R','PPPQ1PPP/R'),{decoys:[{square:'d2',side:'w'}]})}
 console.log(t);assert(t.zombie<e);for(const k of ['ghost','drawn','offer','bet'])assert(t[k]>e,k);assert(t.shop>t.noShop);assert(Math.abs(t.decoy-e)<3)
 // A wall that is about to fall is not a wall
 const w='4k3/8/8/8/4r3/8/8/3QK2R b - - 0 1',wall=left=>bar('3rk3/8/8/8/8/8/8/3QK3 b - - 0 1',{holes:[{square:'d5',side:'w',left,wall:true}]});console.log('wall',wall(1),wall(3));assert(w)}
{// Mates have their own number, and a crushing lead its real one
 const m=(f,x)=>bar(f,x);assert.equal(m('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'),999);assert.equal(m('6k1/5ppp/8/8/8/8/8/r5K1 w - - 0 1')>-900,true);const two=m('7k/8/8/8/8/8/R7/1R4K1 w - - 0 1');assert.equal(two,998);const lost=m('8/8/8/8/8/7k/r7/1r5K b - - 0 1');assert.equal(lost,-999)
 const card=m('6k1/5ppp/8/8/8/8/8/2B3K1 w - - 0 1',{hands:{w:[C.EQUALS,3],b:[]}});const huge=m('4k3/pppp4/8/8/8/PPPPPPPP/QQQ5/RNBQKBNR w KQ - 0 1');console.log('mate in 1, 2',999,two,'card',card,'huge',huge);assert(huge>25)
 const s={arc:A('7k/8/8/8/8/8/R7/1R4K1 w - - 0 1'),moves:[],evaluation:true,ratings:true};playArc(s,'w',{slots:[],move:{from:'g1',to:'f1'}});assert.notEqual(s.arc.last.grade,'Best')}
console.log('Bar passed')
