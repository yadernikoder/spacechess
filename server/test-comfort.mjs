import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {house as NoDraft} from './arcana.mjs'
import {house as NoDraft3} from './trio.mjs'
NoDraft.draft=NoDraft3.draft=false
const {serve}=await import(process.env.SERVICE||'./service.mjs')
const lite=new DatabaseSync(':memory:');lite.exec('create table accounts(id text primary key,username text unique,display_name text,salt text,verifier text);create table sessions(digest text,player text,expires int);create table games(code text primary key,state text,rev int);create table limits(bucket text primary key,attempts int,expires int);create table lockers(player text primary key,brooks int default 0,data text default \'{}\');create table ratings(id text primary key,elo int);create table matches(id text primary key,w text,b text,ended int,info text,film text)')
const make=(q,v)=>({first:async f=>{const r=lite.prepare(q).get(...v);return f?r?.[f]:r},all:async()=>lite.prepare(q).all(...v),run:async()=>({meta:{changes:lite.prepare(q).run(...v).changes}})})
const db={prepare:q=>({bind:(...v)=>make(q,v)}),batch:async l=>{const out=[];for(const q of l)out.push(await q.run());return out}}
const real=Date.now;let skew=0;Date.now=()=>real()+skew
const tokens={},call=async(who,action,more={})=>(await serve(db,new Request('http://x',{method:'POST',headers:{'content-type':'application/json','x-game-session':tokens[who]||''},body:JSON.stringify({action,...more})}),'1')).json()
for(const u of ['anna','boris'])tokens[u]=(await call(u,'register',{username:u,password:'long enough 123'})).token
{// Coming back now and then keeps him logged in, staying away for long does not
 skew=80*864e5;assert.equal((await call('anna','me')).username,'anna');skew=160*864e5;assert.equal((await call('anna','me')).username,'anna');assert((await call('boris','me')).error)
 tokens.boris=(await call('boris','login',{username:'boris',password:'long enough 123'})).token
}
for(const arcana of [true,false]){
 const g=await call('anna','create',{arcana,preget:arcana,seconds:300}),code=g.code;await call('boris','join',{code});skew+=9000
 assert((await call('anna','rematch',{code})).error)
 if(arcana)assert.deepEqual((await call('anna','poll',{code})).arc.lost,{w:'',b:''})
 // Offered, declined, not again on the same move, gone after a move, then agreed
 assert.equal((await call('anna','draw',{code,yes:true})).draw,'w');assert.equal((await call('boris','poll',{code})).draw,'w');assert.equal((await call('boris','draw',{code,yes:false})).draw,undefined);assert((await call('anna','draw',{code,yes:true})).error)
 await call('boris','draw',{code,yes:true});const m=await call('anna','move',{code,ply:0,slots:[],move:{from:'e2',to:'e4'}});assert(!m.error,m.error);assert.equal(m.draw,undefined)
 await call('anna','draw',{code,yes:true});const end=await call('boris','draw',{code,yes:true});assert.equal(end.end,'Draw by agreement');assert.equal(end.clock.start,0);assert(!end.paid)
 assert.equal(JSON.parse(lite.prepare('select info from matches where id=?').get(code).info).r,'d')
 const one=await call('anna','rematch',{code});assert.equal(one.again,'w');assert(!one.next);const two=await call('boris','rematch',{code});assert(two.next);assert.equal((await call('anna','poll',{code})).next,two.next)
 const a=await call('anna','poll',{code:two.next}),b=await call('boris','poll',{code:two.next});assert.equal(a.side,'b');assert.equal(b.side,'w');assert(a.ready&&!a.end&&a.clock.w===300000);assert.equal(!!a.arc,arcana);if(arcana)assert.equal(b.arc.preget,true)
}
assert.equal(lite.prepare('select sum(elo) s from ratings').get()?.s??2400,2400)
console.log('Draws, rematches and long logins passed')
