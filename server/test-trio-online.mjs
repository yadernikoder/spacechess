import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {serve} from './trio-service.mjs'
import {plain} from '../src/trio.mjs'
import {rescue} from './trio.mjs'
import {house as NoDraft} from './arcana.mjs'
import {house as NoDraft3} from './trio.mjs'
NoDraft.draft=NoDraft3.draft=false
const lite=new DatabaseSync(':memory:');lite.exec('create table accounts(id text primary key);create table sessions(digest text,player text,expires int);create table games(code text primary key,state text,rev int);create table limits(bucket text primary key,attempts int,expires int);create table matches(id text primary key,w text,b text,ended int,info text,film text);create table lockers(player text primary key,brooks int default 0,data text)')
const db={prepare:q=>({bind:(...v)=>({first:async f=>{const r=lite.prepare(q).get(...v);return f?r?.[f]:r},all:async()=>lite.prepare(q).all(...v),run:async()=>({meta:{changes:lite.prepare(q).run(...v).changes}})})})}
const real=Date.now;let skew=0;Date.now=()=>real()+skew
for(const p of ['r','b','g']){lite.prepare('insert into accounts values(?)').run(p);const d=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p))),n=>n.toString(16).padStart(2,'0')).join('');lite.prepare('insert into sessions values(?,?,?)').run(d,p,9e15)}
let code;const call=async(p,action,more={})=>(await serve(db,new Request('http://x',{method:'POST',headers:{'content-type':'application/json','x-game-session':p},body:JSON.stringify({action,code,profile:{name:p},...more})}))).json()
const state=()=>JSON.parse(lite.prepare('select state from games where code=?').get(code).state),change=f=>{const s=state();f(s);lite.prepare('update games set state=? where code=?').run(JSON.stringify(s),code)}
{// Two people and the computer, all the way to the end
 code=(await call('r','create',{seconds:600})).code;assert((await call('b','join')).side==='b');const go=await call('r','bot',{on:true});assert(go.ready);skew+=4000
 let n=0,moves=0,shops=0;const mood=await call('r','emote',{kind:1,arg:40});assert(mood.ok);assert.equal((await call('b','poll')).mood.r%1000,40);assert((await call('r','emote',{kind:1})).error);assert((await call('r','emote',{kind:2})).error);assert.equal((await call('b','peek',{slot:1})).ok,true);assert.equal((await call('r','poll')).gaze.b,1)
 while(!state().a.end&&n++<6000){
  skew+=900;const s=state(),a=s.a,p=['r','b'].find(c=>a.alive.includes(c));if(!p)break
  if(a.market){const start=s.clock.start;assert.equal(start,0,'clock stops');shops++;for(const c of ['r','b'])if(a.alive.includes(c)&&state().a.market)await call(c,'move',{market:state().a.market.n,out:true});await call(p,'poll');continue}
  if(['r','b'].includes(a.turn)){const c=a.turn;let r;if(a.offer?.[c])r=await call(c,'move',{ply:a.ply,rule:true});else{const l=plain(a,c),k=l[Math.floor(Math.random()*l.length)],o=a.full?{discard:0}:k?{slots:[],move:{from:k.from,to:k.to,promotion:k.promotion}}:rescue(a,c)||{discard:0};r=await call(c,'move',{ply:a.ply,...o})}if(r.error)assert.match(r.error,/Game (changed|finished)/);else moves++}
  else{const r=await call(p,'poll');assert(!r.error,r.error)}
 }
 const s=state();console.log('Online game',{n,moves,shops,end:s.a.end,coins:s.a.coins,paid:s.paid,out:s.a.out});assert(s.a.end||!s.a.alive.some(c=>c!=='g'))
}
{// Resigning ends it, the last one standing is paid one brook for ten bishoops, the others one for twenty five. Once.
 lite.exec('delete from lockers;delete from limits');code=(await call('r','create',{seconds:0})).code;await call('b','join');await call('g','join')
 change(s=>{s.a.coins={r:100,b:50,g:74};s.paired=true});await call('b','resign');assert(!state().paid);const r=await call('g','resign');assert.equal(r.v.end.winner,'r')
 for(let i=0;i<3;i++)await call('r','poll');assert.equal((await call('r','poll')).paid,10);assert.deepEqual(lite.prepare('select player,brooks from lockers order by player').all().map(x=>[x.player,x.brooks]),[['b',2],['g',2],['r',10]])
}
{// Time runs out for one player only, and a Bullet turn just passes
 code=(await call('r','create',{seconds:10})).code;await call('b','join');await call('g','join');skew+=14000;let r=await call('b','poll');assert.deepEqual(r.v.alive,['b','g']);assert.equal(r.v.turn,'b')
 code=(await call('r','create',{seconds:0})).code;await call('b','join');await call('g','join');change(s=>{s.a.due=Date.now()-2000});r=await call('g','poll');assert.equal(r.v.turn,'b');assert.equal(r.v.cast.id,-2);assert.equal(r.v.alive.length,3)
}
{// Nobody learns what the others hold or own
 change(s=>{s.a.coins={r:77,b:66,g:55};s.a.offer={b:{id:1}}});const r=await call('g','poll'),t=JSON.stringify(r.v);assert.equal(r.v.coins,55);assert(!t.includes('77')&&!t.includes('66'));assert(!r.v.offer);assert(Object.values(r.v.hands).every(Number.isInteger))
}
console.log('Three player server passed')
{// Draws and rematches for three
 code=(await call('r','create',{seconds:300})).code;await call('b','join');await call('r','bot',{on:true});assert((await call('r','rematch')).error)
 assert.deepEqual((await call('r','draw',{yes:true})).draw,['r']);assert((await call('b','draw',{yes:true})).v.end.draw);assert.deepEqual((await call('r','rematch')).again,['r']);const n=(await call('b','rematch')).next;assert(n)
 const old=code;code=n;const r=await call('r','poll'),b=await call('b','poll');assert.equal(r.side,'b');assert.equal(b.side,'g');assert(r.ready&&r.players.r.bot);assert.deepEqual(r.v.lost,{r:'',b:'',g:''});assert.notEqual(old,n)
 console.log('Three player draws and rematches passed')
}
