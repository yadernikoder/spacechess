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
for(const id of deck.keys()){
 const board=new Chess('4k3/8/8/8/3Pp3/8/8/RNBQK3 w Q - 0 1')
 const moves=options(board,id)
 assert(moves.length)
 for(const m of moves)assert.equal(resolve(board,m).turn(),'b')
}
console.log('Card rules passed')
