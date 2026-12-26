// The last row that is left is the one to promote on. And with only a king on one side it is nothing but moves.
import assert from 'node:assert/strict'
import {initial,playArc,publicArc,expire} from './server/arcana.mjs'
import * as Big from './server/trio.mjs'
import {plain} from './src/trio.mjs'
import * as C from './src/cards.mjs'
const T=(fen,more)=>({arc:Object.assign(initial(false),{fen,hands:{w:[],b:[]},moved:{w:20,b:20}},more),moves:[]}),go=(s,c,from,to,promotion)=>playArc(s,c,{slots:[],move:{from,to,...(promotion?{promotion}:{})}}),at=(s,q)=>C.load(s.arc.fen).get(q)
const RING=k=>Array.from({length:64},(_,i)=>'abcdefgh'[i%8]+((i>>3)+1)).filter(q=>C.rim(q,k)).map(square=>({square,side:'edge',edge:true,left:1}))
for(const [k,from,to,b,f2,t2] of [[1,'d6','d7','c','c3','c2'],[2,'d5','d6','c','c4','c3']]){
 const s=T((k===1?'8/8/3P2k1/4r3/8/2p1R3/5K2/8':'8/8/5k2/3P4/2p5/4K3/8/8')+' w - - 0 1',{edge:k,holes:RING(k),moved:{w:k===1?42:52,b:k===1?42:52}})
 C.tie(null,k);const l=C.options(C.load(s.arc.fen,s.arc.holes.map(h=>h.square)),null,{}).filter(m=>m.from===from&&m.to===to);assert.deepEqual(l.map(m=>m.promotion).sort(),['b','n','q','r'],'white, edge '+k)
 assert.equal(go(s,'w',from,to,'q'),undefined);assert.equal(at(s,to).type,'q')
 C.tie(null,k);const q=C.load(s.arc.fen.replace(' b ',' b '),s.arc.holes.map(h=>h.square)),m=C.options(q,null,{}).filter(m=>m.from===f2);if(m.length)assert(m.every(x=>x.to!==t2||x.promotion),'black, edge '+k)
 C.tie()
}
{// Whoever stands on it when the edge falls has made it
 const s=T('8/3P4/6k1/4r3/2N5/8/1p4K1/8 w - - 0 1',{moved:{w:39,b:39},offered:{},marketed:40});assert.equal(go(s,'w','c4','d2'),undefined);if(s.arc.market)playArc(s,'w',{out:true,market:s.arc.market.n}),playArc(s,'b',{out:true,market:s.arc.market?.n})
 assert.equal(go(s,'b','e5','f5'),undefined);assert.equal(s.arc.edge,1);assert.equal(at(s,'d7')?.type,'q');assert.equal(at(s,'b2')?.type,'q')
 const a=Big.initial(false);a.hands={r:[],b:[],g:[]};a.board={h5:'rk',e10:'rp',b7:'bk',c6:'br',m8:'gk',l7:'gr'};a.home=[];a.turns={r:40,b:40,g:39};a.turn='g';assert.equal(Big.play(a,'g',{slots:[],move:{from:'l7',to:'l6'}}),undefined);assert.equal(a.edge,1);assert.equal(a.board.e10,'rq')
}
{// Only a king left: everything but moving is put away, for good
 const s=T('6k1/8/8/8/3r4/2B5/4R3/6K1 w - - 0 1',{hands:{w:[13,2,38],b:[5,12,29]},coins:{w:90,b:90},rule:{b:{id:C.HUNGRY,left:4}},portals:[{squares:['a4','a6'],side:'w',left:3}],mod:{n:1,id:2,all:[2]}});assert.equal(go(s,'w','c3','d4'),undefined)
 const v=publicArc(s,'b');assert(v.bare);assert.deepEqual(s.arc.hands,{w:[],b:[]});assert(!s.arc.mod&&!s.arc.rule&&!s.arc.portals&&!s.end);assert.equal(playArc(s,'b',{reroll:true}),'Only moves now');assert.equal(playArc(s,'w',{bet:0,stake:5}),'Only moves now')
 let n=0;while(!s.end&&n++<200){const b=C.load(s.arc.fen),c=b.turn(),l=C.options(b,null,C.situation(b,[],{}));const m=l[Math.floor(Math.random()*l.length)];assert.equal(playArc(s,c,{slots:[],move:m}),undefined);assert(!s.arc.market&&!s.arc.offer?.w&&!s.arc.offer?.b&&!s.arc.mod&&!s.arc.edge&&!s.arc.hands.w.length&&!s.arc.hands.b.length)}
 const a=Big.initial(false);a.board={h1:'rk',e5:'rr',b7:'bk',n8:'gk',e9:'gn'};a.home=[];a.hands={r:[1,2],b:[3],g:[4]};a.mod={n:1,id:1,all:[1]};assert.equal(Big.play(a,'r',{slots:[],move:{from:'e5',to:'e9'}}),undefined);assert(a.bare);assert.deepEqual(a.hands,{r:[],b:[],g:[]});assert(!a.mod);let k=0;while(!a.end&&k++<150){const l=plain(a,a.turn),m=l[Math.floor(Math.random()*l.length)];assert.equal(Big.play(a,a.turn,{slots:[],move:m}),undefined);assert(!a.market&&!a.edge&&!a.hands.r.length)}
}
console.log('Endgame passed')
