// A move travels first and its rating follows. Nobody ever hears the other one's cards.
import assert from 'node:assert/strict'
import {handleGame} from './game.mjs'
import {wire} from './wire.mjs'
import {house} from './arcana.mjs'
import {house as NoDraft} from './arcana.mjs'
import {house as NoDraft3} from './trio.mjs'
NoDraft.draft=NoDraft3.draft=false
house.lots=0
let row;const db={lock:'',batch:async l=>Promise.all(l.map(q=>q.run())),prepare(q){return {bind(...args){return {all:async()=>[],first:async()=>q.includes('from games')?row&&{...row}:q.includes('ratings')?1200:undefined,run:async()=>{if(q.startsWith('insert into games'))row={state:args[1],rev:0};else if(q.startsWith('update games')){if(args.at(-1)!==row.rev)return {meta:{changes:0}};row={state:args[0],rev:row.rev+1}}return {meta:{changes:1}}}}}}}}
let code;const call=async(id,action,extra={},secret='s')=>{const after={secret,news:[]},out=await (await handleGame(db,id,{code,action,...extra},after)).json();return {out,after}}
const inside=f=>f(db)
code=(await call('w','create',{arcana:true,ratings:true,evaluation:true})).out.code
const joined=await call('b','join');assert.equal(joined.after.news.length,1);assert.equal(joined.after.news[0].payload.ready,true);assert(joined.after.news[0].payload.players)
const w=(await call('w','poll')).out,b=(await call('b','poll')).out
assert(w.wire&&b.wire&&w.wire!==b.wire);assert.notEqual(await wire({secret:'other'},code,'w','w'),w.wire);assert.equal((await call('w','poll',{},undefined&&'')).out.code,code)
const set=(hands)=>{const s=JSON.parse(row.state);s.arc.hands=hands;row.state=JSON.stringify(s)};set({w:[33,38,34],b:[7,7]})
const t=performance.now(),m=await call('w','move',{ply:0,slots:[],move:{from:'e2',to:'e4'}}),took=performance.now()-t
assert(!m.out.error,m.out.error);assert.equal(m.out.arc.last.grade,undefined);assert.equal(m.after.news.length,1);const told=m.after.news[0]
assert.equal(told.topic,b.wire);assert.equal(told.payload.arc.last.to,'e4');assert.equal(told.payload.ver,m.out.ver);assert.equal(told.payload.wire,undefined);assert.deepEqual(told.payload.arc.hand,JSON.parse(row.state).arc.hands.b);assert.deepEqual(told.payload.arc.hand.slice(0,2),[7,7]);assert.equal(told.payload.arc.seen,undefined);assert(!JSON.stringify(told.payload).includes('"hands"'))
// The answer comes before the rating has been worked out, and it lands even in the right place.
const ply=JSON.parse(row.state).moves.length,quick=await call('b','move',{ply,slots:[],move:{from:'e7',to:'e5'}});assert(!quick.out.error,quick.out.error)
let news=[];await m.after.late(inside,news);await quick.after.late(inside,news)
const s=JSON.parse(row.state);assert.deepEqual(s.arc.marks.map(x=>x.k),[ply,s.moves.length]);assert(s.arc.last.grade);assert(s.arc.acc.w&&s.arc.acc.b);assert.equal(typeof s.arc.bar.w,'number');assert.equal(s.beside,undefined)
assert.equal(news.length,4);assert(news.every(n=>n.payload.ver<=row.rev));for(const n of news)assert.deepEqual(n.payload.arc.hand.slice(0,2),n.topic===w.wire?[33,38]:[7,7])
const p=await call('w','peek',{slot:1});assert.deepEqual(p.after.news[0].payload,{code,gaze:1})
console.log('The open line passed',Math.round(took)+'ms for a move')
