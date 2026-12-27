import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {serve} from './service.mjs'
import {serve as three} from './trio-service.mjs'
import {house as NoDraft} from './arcana.mjs'
import {house as NoDraft3} from './trio.mjs'
NoDraft.draft=NoDraft3.draft=false
const lite=new DatabaseSync(':memory:');lite.exec('create table accounts(id text primary key,username text unique,display_name text,salt text,verifier text);create table sessions(digest text,player text,expires int);create table games(code text primary key,state text,rev int);create table limits(bucket text primary key,attempts int,expires int);create table lockers(player text primary key,brooks int default 0,data text default \'{}\');create table ratings(id text primary key,elo int);create table matches(id text primary key,w text,b text,ended int,info text,film text)')
const make=(q,v)=>({first:async f=>{const r=lite.prepare(q).get(...v);return f?r?.[f]:r},all:async()=>lite.prepare(q).all(...v),run:async()=>({meta:{changes:lite.prepare(q).run(...v).changes}})})
const db={prepare:q=>({bind:(...v)=>make(q,v)}),batch:async l=>{const out=[];for(const q of l)out.push(await q.run());return out}}
const real=Date.now;let skew=0;Date.now=()=>real()+skew
const tokens={},ask=f=>async(who,action,more={})=>(await f(db,new Request('http://x',{method:'POST',headers:{'content-type':'application/json','x-game-session':tokens[who]||''},body:JSON.stringify({action,...more})}),'1')).json(),call=ask(serve),trio=ask(three)
for(const u of ['Anna','boris','cleo','dora','emil'])tokens[u]=(await call(u,'register',{username:u,password:'long enough 123'})).token

const state=code=>JSON.parse(lite.prepare('select state from games where code=?').get(code).state),games=()=>lite.prepare('select count(*) n from games').get().n,idOf=u=>lite.prepare('select id from accounts where username=?').get(u.toLowerCase()).id
{// Two who look for the same game meet, once, at one table
 for(const kind of ['arcana','chess']){
  const was=games();assert.equal((await call('Anna','seek',{kind})).waiting,1);let codes=[];for(let i=0;i<6&&codes.length<2;i++){const u=['boris','Anna'][i%2];if(codes.some(c=>c[0]===u))continue;const r=await call(u,'seek',{kind});if(r.code)codes.push([u,r.code])}
  assert.equal(new Set(codes.map(c=>c[0])).size,2);assert.equal(codes[0][1],codes[1][1]);assert.equal(games(),was+1);const code=codes[0][1];for(const u of ['Anna','boris']){const r=await call(u,'poll',{code});assert(r.ready,JSON.stringify(r));assert.equal(!!r.arc,kind==='arcana');assert(r.players.w.name&&r.players.b.elo===1200);assert.equal(r.clock.w,600000)}
  assert((await call('cleo','poll',{code})).error)
 }
}
{// Nobody plays himself, meets another game, or is found after he gave up or went away
 await call('Anna','seek',{kind:'arcana'});assert.equal((await call('Anna','seek',{kind:'arcana'})).waiting,1);assert.equal((await call('boris','seek',{kind:'chess'})).waiting,1);await call('Anna','seek',{off:true});assert.equal((await call('cleo','seek',{kind:'arcana'})).waiting,1);skew+=10000;assert.equal((await call('dora','seek',{kind:'arcana'})).waiting,1);skew+=10000;assert((await call('dora','seek',{kind:'constructor'})).error)
}
{// Three and four
 for(const [kind,n] of [['three',3],['duo',4]]){
  const was=games(),us=['Anna','boris','cleo','dora','emil'].slice(0,n),got={};for(let i=0;i<4;i++)for(const u of us)if(!got[u]){const r=await call(u,'seek',{kind});if(r.code)got[u]=r.code}
  assert.equal(Object.keys(got).length,n);assert.equal(new Set(Object.values(got)).size,1);assert.equal(games(),was+1);const code=got.Anna;for(const u of us){const r=await trio(u,'poll',{code});assert(r.ready,r.error);assert.equal(Object.keys(r.players).length,n)}skew+=31000
 }
}
{// Five who want a pair make two pairs, and one keeps waiting
 const was=games(),got={};for(let i=0;i<4;i++)for(const u of ['Anna','boris','cleo','dora','emil'])if(!got[u]){const r=await call(u,'seek',{kind:'arcana'});if(r.code)got[u]=r.code}
 assert.equal(Object.keys(got).length,4);assert.equal(games(),was+2);skew+=31000
}
{// A found game pays, a lobby does not, quests count in both
 const purse=u=>lite.prepare('select brooks from lockers where player=?').get(idOf(u))?.brooks||0,quests=u=>JSON.stringify(JSON.parse(lite.prepare('select data from lockers where player=?').get(idOf(u))?.data||'{}').quests)
 for(const paired of [true,false]){
  let code;if(paired){for(const u of ['Anna','boris','Anna','boris']){const r=await call(u,'seek',{kind:'arcana'});code=r.code||code}}else{code=(await call('Anna','create',{arcana:true})).code;await call('boris','join',{code})}
  const s=state(code),w=s.ids.w===idOf('Anna')?'Anna':'boris',b=w==='Anna'?'boris':'Anna';s.arc.coins={w:100,b:100};s.arc.last={ids:[1],color:'w'};lite.prepare('update games set state=? where code=?').run(JSON.stringify(s),code);skew+=9000
  const was=[purse(w),purse(b)],q=quests(w);const r=await call(b,'resign',{code,ply:s.moves.length});assert(!r.error,r.error);assert.equal(r.end,'White wins by resignation');assert.deepEqual([purse(w)-was[0],purse(b)-was[1]],paired?[10,4]:[0,0]);assert.equal(!!r.paid,paired)
  if(!paired)assert(quests(w)!=='undefined')
 }
 // The same for three, and the boss always pays
 for(const [mode,paired,pay] of [[undefined,false,0],[undefined,true,10],['boss',false,25]]){
  const c=(await trio('Anna','create',{mode})).code;await trio('boris','join',{code:c});if(!mode)await trio('cleo','join',{code:c});const s=state(c);assert(s.a);s.paired=paired;const me=Object.keys(s.ids).find(k=>s.ids[k]===idOf('Anna'));s.a.coins[me]=100;s.a.end=undefined;
  if(mode){s.a.hearts=1;s.a.board={h1:'rk',a7:'bk',n8:'gk',d2:me+'q',e5:me+'b'};s.a.rule={r:{id:2,left:9}};s.a.alive=['r',me];s.a.turn=me;s.a.hands={r:[],b:[],g:[]};s.a.home=[]}else{s.a.board={h1:'rk',a7:'bk',n8:'gk',d11:'rr',b7:'bp',b6:'bp',b8:'bp',a6:'br',m1:'rq'};s.a.rule={b:{id:2,left:9}};s.a.alive=['r','b'];s.a.turn='r';s.a.home=[];s.a.hands={r:[],b:[],g:[]};delete s.a.board.n8;delete s.a.board.m1}
  lite.prepare('update games set state=? where code=?').run(JSON.stringify(s),c);const was=purse('Anna'),r=await trio('Anna','move',{code:c,ply:s.a.ply,slots:[],move:mode?{from:'d2',to:'h2'}:{from:'d11',to:'a11'}});assert(!r.error,r.error);assert(r.v.end);assert.equal(purse('Anna')-was,pay,String(mode)+paired)
 }
}
console.log('Search and payouts passed')
