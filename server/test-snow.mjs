import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {snowfall,snowy,spent,pay,CHANCE,FLAKES} from '../src/snow.mjs'
import {SKINS,EVENTS,ODDS,CASE,REFUND,eventPool,rollEvent,roll,parse} from '../src/skins.mjs'
import {house as NoDraft} from './arcana.mjs'
import {house as NoDraft3} from './trio.mjs'
NoDraft.draft=NoDraft3.draft=false
const {serve}=await import(process.env.SERVICE||'./service.mjs'),trio=(await import('./trio-service.mjs')).serve
const lite=new DatabaseSync(':memory:');lite.exec('create table accounts(id text primary key,username text unique,display_name text,salt text,verifier text);create table sessions(digest text,player text,expires int);create table games(code text primary key,state text,rev int);create table limits(bucket text primary key,attempts int,expires int);create table lockers(player text primary key,brooks int default 0,data text default \'{}\');create table ratings(id text primary key,elo int);create table matches(id text primary key,w text,b text,ended int,info text,film text)')
const make=(q,v)=>({first:async f=>{const r=lite.prepare(q).get(...v);return f?r?.[f]:r},all:async()=>lite.prepare(q).all(...v),run:async()=>({meta:{changes:lite.prepare(q).run(...v).changes}})})
const db={prepare:q=>({bind:(...v)=>make(q,v)}),batch:async l=>{const out=[];for(const q of l)out.push(await q.run());return out}}
const real=Date.now;let skew=0;Date.now=()=>real()+skew
const P=2 // Vault: a rook that leaps
const tokens={},call=async(who,action,more={},s=serve)=>(await s(db,new Request('http://x',{method:'POST',headers:{'content-type':'application/json','x-game-session':tokens[who]||''},body:JSON.stringify({action,...more})}),'1')).json()
for(const u of ['anna','boris','clara'])tokens[u]=(await call(u,'register',{username:u,password:'long enough 123'})).token
const id=u=>lite.prepare('select id from accounts where username=?').get(u).id,box=u=>JSON.parse(lite.prepare('select data from lockers where player=?').get(id(u))?.data||'{}')
const patch=(code,f)=>{const s=JSON.parse(lite.prepare('select state from games where code=?').get(code).state);f(s);lite.prepare('update games set state=? where code=?').run(JSON.stringify(s),code)}
{// One in five, the rest is not touched
 let n=0;for(let i=0;i<4000;i++){const s={};snowfall(s,{w:[1,2,3,4,5],b:[]},null,'w');n+=s.snow.w.length}assert(Math.abs(n/20000-CHANCE)<.012,n/20000)
 const s={snow:{w:[7],b:[]}};assert.equal(snowfall(s,{w:[7,8],b:[]},{w:[7,7],b:[]},'w',[7],()=>1),FLAKES);assert.deepEqual(s.snow.w,[]);assert.equal(s.flakes.w,5)
 const t={snow:{w:[7],b:[3]}};assert.equal(snowfall(t,{w:[8],b:[]},{w:[7],b:[3]},'w',[],()=>0),0);assert.deepEqual(t.snow,{w:[8],b:[]})
 assert.deepEqual(snowy({snow:{w:[4]}},'w',[1,4,4]),[1]);assert.deepEqual(spent([9,8,7],{use:2,boost:0}),[7,9]);assert.deepEqual(spent([9,8],{slots:[1]}),[8])
}
{// Played online: only the owner sees the snow, only he is paid, and only once
 const {code}=await call('anna','create',{arcana:true,seconds:300});await call('boris','join',{code});skew+=9000
 patch(code,s=>{s.arc.hands={w:[P,P,P],b:[P,P,P]};s.snow={w:[P,P],b:[P]};s.arc.preget=false})
 const a=await call('anna','poll',{code}),b=await call('boris','poll',{code});assert.deepEqual(a.snow,[0,1]);assert.deepEqual(b.snow,[0]);assert(!JSON.stringify(b).includes('"snow":{'))
 const m=await call('anna','move',{code,ply:a.arc.moves?.length||0,slots:[0],move:{from:'a1',to:'b3'}});if(m.error)console.log(m.error,a.arc)
 assert(!m.error,m.error);assert.equal(m.flakes,5);assert.equal(box('anna').flakes,5);assert.equal(box('boris').flakes,undefined);assert.equal((await call('boris','poll',{code})).flakes,undefined)
 assert((await call('anna','move',{code,ply:0,slots:[0],move:{from:'a1',to:'b3'}})).error);assert.equal(box('anna').flakes,5)
 // A plain card pays nothing
 patch(code,s=>{s.snow={w:[],b:[]}});const p=await call('boris','move',{code,ply:1,slots:[0],move:{from:'a8',to:'b6'}});assert(!p.error,p.error);assert.equal(box('boris').flakes,undefined)
}
{// Two payments at the same moment both arrive
 await Promise.all([pay(db,id('clara'),5),pay(db,id('clara'),5)]);assert.equal(box('clara').flakes,10)
}
{// The case
 const all=eventPool('xmas');assert.equal(all.length,20);const tiers=[0,0,0,0,0];for(const p of all)tiers[p.tier]++;console.log('tiers',tiers)
 const got=new Set;for(let i=0;i<30000;i++)got.add(rollEvent('xmas'));assert.equal(got.size,20)
 for(const kind of Object.keys(SKINS))if(Object.values(SKINS[kind]).some(v=>!v[2]))for(let i=0;i<400;i++)assert(!SKINS[kind][roll(kind)][2])
 const look=await call('clara','locker');console.log(Object.keys(look));const poor=await call('clara','open',{kind:'xmas'});assert(poor.error,JSON.stringify(poor));assert.equal(box('clara').flakes,10)
 await pay(db,id('clara'),5000);const brooks=lite.prepare('select brooks from lockers where player=?').get(id('clara')).brooks;let flakes=5010,twice=0
 for(let i=0;i<60;i++){lite.exec('delete from limits');const r=await call('clara','open',{kind:'xmas'});assert(!r.error,r.error);flakes-=CASE;if(r.twice){twice++;flakes+=REFUND}assert.equal(box('clara').flakes,flakes);assert(box('clara').own.includes(r.won))}
 assert(twice>0);assert.equal(lite.prepare('select brooks from lockers where player=?').get(id('clara')).brooks,brooks)
 lite.prepare('update lockers set data=? where player=?').run(JSON.stringify({...box('clara'),own:all.map(p=>p.kind+':'+p.id)}),id('clara'))
 for(const [kind,v] of [['hat','santa'],['glove','festive'],['back','flake'],['piece','santa']]){lite.exec('delete from limits');const r=await call('clara','wear',{kind,id:v});assert(!r.error,r.error);assert.equal(box('clara').wear[kind],v)}
 lite.exec('delete from limits');assert((await call('boris','wear',{kind:'hat',id:'santa'})).error)
 const g=await call('clara','create',{arcana:true});assert.equal(g.players.w.wear.hat,'santa')
 lite.exec('delete from limits');const r=await call('clara','wear',{kind:'hat',id:null});assert(!r.error);assert(!box('clara').wear.hat)
}
{// Three at one board
 lite.exec('delete from limits');const g=await call('anna','create',{},trio),code=g.code;assert(!g.error,g.error);await call('boris','join',{code},trio);await call('clara','join',{code},trio);skew+=9000
 patch(code,s=>{for(const c in s.a.hands)s.a.hands[c]=[P,P,P];s.snow=Object.fromEntries(Object.keys(s.a.hands).map(c=>[c,[P]]))})
 for(const u of ['anna','boris','clara']){const v=await call(u,'poll',{code},trio);assert.deepEqual(v.snow,[0]);assert(!JSON.stringify(v).includes('"snow":{'))}
}
console.log('Snow, snowflakes and the Christmas case passed')
