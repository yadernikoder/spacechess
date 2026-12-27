import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {serve} from './service.mjs'
import {serve as three} from './trio-service.mjs'
import {deeds} from './social.mjs'
import {board,claim,credit,picks,DAILY,HOURLY} from '../src/quests.mjs'
import {film} from './history.mjs'
import {house as NoDraft} from './arcana.mjs'
import {house as NoDraft3} from './trio.mjs'
NoDraft.draft=NoDraft3.draft=false
const lite=new DatabaseSync(':memory:');lite.exec('create table accounts(id text primary key,username text unique,display_name text,salt text,verifier text);create table sessions(digest text,player text,expires int);create table games(code text primary key,state text,rev int);create table limits(bucket text primary key,attempts int,expires int);create table lockers(player text primary key,brooks int default 0,data text default \'{}\');create table ratings(id text primary key,elo int);create table matches(id text primary key,w text,b text,ended int,info text,film text)')
const make=(q,v)=>({first:async f=>{const r=lite.prepare(q).get(...v);return f?r?.[f]:r},all:async()=>lite.prepare(q).all(...v),run:async()=>({meta:{changes:lite.prepare(q).run(...v).changes}})})
const db={prepare:q=>({bind:(...v)=>make(q,v)}),batch:async l=>{const out=[];for(const q of l)out.push(await q.run());return out}}
const real=Date.now;let skew=0;Date.now=()=>real()+skew
const tokens={},ask=f=>async(who,action,more={})=>(await f(db,new Request('http://x',{method:'POST',headers:{'content-type':'application/json','x-game-session':tokens[who]||''},body:JSON.stringify({action,...more})}),'1')).json(),call=ask(serve),trio=ask(three)
for(const u of ['Anna','boris','cleo'])tokens[u]=(await call(u,'register',{username:u,password:'long enough 123'})).token
{// Friends: asked, seen by the other one, accepted, and gone on both sides
 assert.equal((await call('Anna','befriend',{who:'nobody'})).error,'No player with that name');assert((await call('Anna','befriend',{who:'ANNA'})).error);assert((await call('Anna','befriend',{who:"x' or 1=1"})).error)
 assert((await call('Anna','befriend',{who:'Boris'})).sent);await call('Anna','befriend',{who:'boris'})
 let b=await call('boris','home',{full:true});assert.deepEqual(b.asks.map(p=>p.user),['Anna']);assert.equal(b.friends.length,0);assert(!JSON.stringify(b).includes(lite.prepare("select id from accounts where username='anna'").get().id),'account ids stay on the server')
 assert((await call('boris','call',{who:'anna',code:'ABCDEF12'})).error)
 assert((await call('boris','befriend',{who:'anna'})).friends);b=await call('boris','home',{full:true});assert.equal(b.asks.length,0);assert.equal(b.friends[0].user,'Anna');assert.deepEqual(b.on,[0])
 await call('Anna','home');assert.deepEqual((await call('boris','home')).on,[1]);await call('Anna','home',{playing:true});assert.deepEqual((await call('boris','home')).on,[2]);skew+=80000;assert.deepEqual((await call('boris','home')).on,[0])
 // Buying or wearing something keeps the friends
 lite.exec("update lockers set brooks=60");const won=await call('Anna','open',{kind:'mate'});assert(won.won,JSON.stringify(won));assert(!(await call('Anna','wear',{kind:'mate',id:won.won})).error);assert.equal((await call('Anna','home',{full:true})).friends[0].user,'boris')
 assert(!(await call('Anna','edit',{about:{name:'Annie',pic:'3'}})).error);assert.equal((await call('boris','home',{full:true})).friends[0].name,'Annie')
}
{// Calling a friend to a lobby
 const g=await call('Anna','create',{arcana:true});skew+=80000;assert.equal((await call('Anna','call',{who:'boris',code:g.code})).error,'Not online right now');await call('boris','home')
 assert((await call('Anna','call',{who:'cleo',code:g.code})).error);assert((await call('boris','call',{who:'anna',code:g.code})).error);assert((await call('Anna','call',{who:'boris',code:g.code})).ok)
 let c=(await call('boris','home')).calls;assert.deepEqual(c.map(c=>[c.from,c.code]),[[0,g.code]]);assert.equal((await call('cleo','home')).calls.length,0);await call('boris','hangup',{who:'anna'});assert.equal((await call('boris','home')).calls.length,0)
 for(let i=0;i<30;i++){const t=await trio('Anna','create');assert((await call('Anna','call',{who:'boris',code:t.code})).ok);assert.equal((await call('boris','home')).calls[0].code,t.code);const n=await call('Anna','create',{});await call('Anna','call',{who:'boris',code:n.code});assert.deepEqual((await call('boris','home')).calls.map(c=>c.code).sort(),[t.code,n.code].sort());await call('boris','hangup',{who:'anna'})}
 await call('Anna','call',{who:'boris',code:g.code});skew+=95000;assert.equal((await call('boris','home')).calls.length,0)
 await call('boris','home');await call('boris','join',{code:g.code});assert((await call('Anna','call',{who:'boris',code:g.code})).error)
}
{// Quests: the same for everyone, paid once, forgotten when the time is up
 const now=Date.UTC(2026,0,5,10,30);for(let d=0;d<60;d++){const p=picks(now+d*864e5);assert.equal(new Set(p.d).size,3);assert(DAILY[p.d[2]]&&HOURLY[p.h[0]])}
 let q=credit(undefined,{win:9,pawn:9,combo:9,card:99,eat:99,queen:9,play:9,mate:9,rich:9},now);assert(board(q,now).d.every(r=>r.done===r.goal));const c=claim(q,'d',1,now);assert(c.pays>=10);assert.equal(claim(c.q,'d',1,now),null);assert(claim(c.q,'h',0,now));assert.equal(claim(c.q,'h',1,now),null);assert.equal(claim(c.q,'x',0,now),null);assert.equal(claim(c.q,'d','constructor',now),null)
 assert.equal(claim(c.q,'h',0,now+36e5),null);assert(claim(c.q,'d',0,now+36e5));assert.equal(claim(c.q,'d',0,now+864e5),null)
}
{// What counts, from a classic game
 const s={moves:['f3','e5','g4','Qh4#'],ids:{}};assert.deepEqual([deeds(s,'b').win,deeds(s,'b').mate,deeds(s,'b').pawn,deeds(s,'w').win],[1,1,0,0])
 const x={moves:['e4','d5','exd5','Qxd5'],end:'White wins by resignation'};assert.deepEqual([deeds(x,'w').eat,deeds(x,'b').eat,deeds(x,'w').win,deeds(x,'w').play],[1,1,0,0])
 // and from a card game: a pawn with two cards takes the queen and mates
 const a={arc:{fen:'k7/8/1q6/P7/8/8/8/K7 w',coins:{w:120,b:3},last:null},moves:[],end:''};film(a);a.arc.cast={n:1,id:15,color:'w',with:[8]};film(a);a.moves.push('x');a.arc.last={from:'a5',to:'b6',ids:[1,2],color:'w'};a.arc.fen='k7/8/1P6/8/8/8/8/K7 b';a.end='White wins by checkmate';film(a)
 const d=deeds(a,'w');assert.deepEqual([d.card,d.combo,d.eat,d.queen,d.pawn,d.win,d.rich,d.play],[4,2,1,1,1,1,1,0]);assert.equal(deeds(a,'b').card,0)
}
{// A whole game online reaches the quests, the purse and the table
 const g=await call('Anna','create',{}),code=g.code;await call('boris','join',{code});skew+=9000
 const line=[['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']];for(const [i,[from,to]] of line.entries()){const r=await call(i%2?'boris':'Anna','move',{code,ply:i,move:{from,to}});assert(!r.error,r.error)}
 const box=JSON.parse(lite.prepare("select data from lockers where player=(select id from accounts where username='boris')").get().data);assert(box.quests.d&&box.friends.length===1)
 box.quests.d.done=[99,99,99];lite.prepare("update lockers set data=? where player=(select id from accounts where username='boris')").run(JSON.stringify(box))
 const purse=()=>lite.prepare("select brooks from lockers where player=(select id from accounts where username='boris')").get().brooks,was=purse(),r=await call('boris','claim',{kind:'d',n:0});assert(r.pays,r.error);assert.equal(purse(),was+r.pays);assert((await call('boris','claim',{kind:'d',n:0})).error);assert.equal(purse(),was+r.pays);assert((await call('Anna','claim',{kind:'d',n:0})).error)
 const info=r=>JSON.stringify({arcana:true,r});['w','w','b','w'].forEach((r,i)=>lite.prepare("insert into matches select ?,(select id from accounts where username='anna'),(select id from accounts where username='cleo'),?,?,''").run('m'+i,i,info(r)))
 const t=(await call('cleo','leaders')).list;assert.deepEqual(t.map(p=>[p.name,p.wins,p.losses,p.me]),[['Annie',3,1,false],['cleo',1,3,true]]);assert(t[0].elo>1000&&t[0].elo+t[1].elo===2000)
}
{// Parting takes both names off
 await call('boris','unfriend',{who:'anna'});assert.equal((await call('Anna','home',{full:true})).friends.length,0);assert((await call('Anna','home')).quests.h.length===1)
}
console.log('Friends, quests and leaderboard passed')
