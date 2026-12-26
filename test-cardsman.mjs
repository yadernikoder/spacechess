// Cardsman: he finds mates, counts cards, money and the shop, and never holds up a game.
import assert from 'node:assert/strict'
import {initial,playArc,publicArc} from './server/arcana.mjs'
import * as K from './src/cardsman.mjs'
import * as C from './src/cards.mjs'
const T=(fen,w=[],b=[],more)=>({arc:Object.assign(initial(false),{fen,hands:{w,b},coins:{w:50,b:50},mods:[]},more),moves:[],ratings:true}),go=(s,c,from,to,slots=[])=>{assert.equal(playArc(s,c,{slots,move:{from,to}}),undefined);return s.arc.last.grade}
const M='r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1'
assert.equal(go(T(M),'w','f3','f7'),'Best');assert.equal(go(T(M),'w','b1','c3'),'Missed Chance');assert(['Blunder','Terrible','Missed Chance'].includes(go(T('4k3/8/3p4/8/8/8/8/4K1Q1 w - - 0 1'),'w','g1','c5')))
{// A mate through the side of the board counts as one
 C.tie({id:2},0);const b=C.load('6k1/5ppp/8/8/8/8/8/K7 w - - 0 1');assert(b.wrap);C.tie()}
{// Money for a strong card is a good deal, the weak one is not, and a man with no money misses nothing
 const s=T(M);s.arc.coins={w:100,b:0};s.arc.market={n:3,cards:[{id:12,price:30},{id:1,price:90}],out:{}};const d=K.deals(s.arc,'w');assert(d[0].gain>40&&d[1].gain<0,JSON.stringify(d));assert(K.deals(s.arc,'b').every(x=>x.gain===-Infinity));assert(K.estate(s.arc,'w')>K.estate(s.arc,'b'))}
{// The rook is the thing to strike, not the pawn
 const f='r3k3/1p6/8/8/8/8/8/4K3 w - - 0 1',a=T(f,[38]),b=T(f,[38]);assert.equal(playArc(a,'w',{use:0,square:'a8'}),undefined);assert.equal(playArc(b,'w',{use:0,square:'b7'}),undefined);assert(a.arc.acc.w[0]>b.arc.acc.w[0]*1.5)}
{// A random player is no master, whoever follows Cardsman is
 const any=l=>l[Math.floor(Math.random()*l.length)],got=[];let slow=0
 for(const wise of [false,true]){let sum=0,n=0;for(let g=0;g<3;g++){const s=T('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');s.arc.bets={};for(let i=0;i<40&&!s.end;i++){const a=s.arc;a.hands={w:[],b:[]};a.discard=false;delete a.market;delete a.offer;delete a.drawn;const b=C.load(a.fen),side=b.turn(),l=C.options(b,null,C.situation(b,[],{}));if(!l.length)break;const m=wise?l.map(m=>({m,v:m.crown?1e5:-K.think(C.resolve(b,m),2,null,3000)})).sort((x,y)=>y.v-x.v)[0].m:any(l),t=Date.now();assert.equal(playArc(s,side,{slots:[],move:m}),undefined);slow=Math.max(slow,Date.now()-t)}for(const c of ['w','b']){const v=K.accuracy(s.arc.acc?.[c]);if(v!=null){sum+=v;n++}}}got.push(Math.round(sum/n))}
 console.log('random, wise:',got,'slowest move',slow,'ms');assert(got[1]>90&&got[0]<80);assert(slow<400)}
{const s=T(M);go(s,'w','f3','f7');s.end='White wins by checkmate';const v=publicArc(s,'b');assert.equal(v.acc.w,100);assert.equal(v.acc.b,null)}
console.log('Cardsman passed')
