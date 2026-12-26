// Whatever glows as a partner can be clicked, in any order.
import assert from 'node:assert/strict'
import {DUOS,MOVES,TWINS,partners,extensions,pairUp,deck} from './src/cards.mjs'
let n=0;const every=[...Array(deck.length).keys()]
for(const a of every)for(const b of every){const hand=[a,b];if(!partners(hand,[0]).includes(1))continue;n++;const p=extensions(hand,[0]).includes(1)?{slots:[0,1]}:pairUp(hand,[0],1,()=>true);assert(p,deck[a][0]+' + '+deck[b][0])}
for(const [a,b] of [...DUOS,...MOVES].filter(d=>d.length===2))for(const h of [[a,b],[b,a]])assert(partners(h,[0]).includes(1),deck[h[0]][0]+' + '+deck[h[1]][0])
for(const [a,b] of TWINS){assert.deepEqual(pairUp([b,a],[0],1,()=>true),{slots:[1],then:0});assert.deepEqual(pairUp([a,b],[0],1,()=>true),{slots:[0],then:1})}
console.log('Pairs in any order passed',n)
