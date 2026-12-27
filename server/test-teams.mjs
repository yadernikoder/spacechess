import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {serve} from './trio-service.mjs'
import {initial,play,rescue,view,wrath,WRATH} from './trio.mjs'
import {plain,moves,kin,kingOf,lay} from '../src/trio.mjs'
import {house as NoDraft} from './arcana.mjs'
import {house as NoDraft3} from './trio.mjs'
NoDraft.draft=NoDraft3.draft=false
const lite=new DatabaseSync(':memory:');lite.exec('create table accounts(id text primary key);create table sessions(digest text,player text,expires int);create table games(code text primary key,state text,rev int);create table limits(bucket text primary key,attempts int,expires int);create table matches(id text primary key,w text,b text,ended int,info text,film text);create table lockers(player text primary key,brooks int default 0,data text)')
const db={prepare:q=>({bind:(...v)=>({first:async f=>{const r=lite.prepare(q).get(...v);return f?r?.[f]:r},all:async()=>lite.prepare(q).all(...v),run:async()=>({meta:{changes:lite.prepare(q).run(...v).changes}})})})}
const real=Date.now;let skew=0;Date.now=()=>real()+skew
for(const p of ['a','b','c','d']){lite.prepare('insert into accounts values(?)').run(p);const d=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p))),n=>n.toString(16).padStart(2,'0')).join('');lite.prepare('insert into sessions values(?,?,?)').run(d,p,9e15)}
let code;const call=async(p,action,more={})=>(await serve(db,new Request('http://x',{method:'POST',headers:{'content-type':'application/json','x-game-session':p},body:JSON.stringify({action,code,profile:{name:p},...more})}))).json()
const state=()=>JSON.parse(lite.prepare('select state from games where code=?').get(code).state),change=f=>{const s=state();f(s);lite.prepare('update games set state=? where code=?').run(JSON.stringify(s),code)}
async function play2(end){// whoever is a person plays anything at all, the computers think
 let n=0;while(!state().a.end&&n++<5000){
  skew+=1100;const s=state(),a=s.a,people=Object.keys(s.ids).filter(c=>s.ids[c]!=='bot'&&a.alive.includes(c));if(!people.length){change(s=>{s.ids[a.alive[0]]=s.ids[a.alive[0]]});await call(end,'poll');continue}
  if(a.market){for(const c of people)if(state().a.market)await call(s.ids[c],'move',{market:state().a.market.n,out:true});await call(end,'poll');continue}
  if(!people.includes(a.turn)){const r=await call(end,'poll');assert(!r.error,r.error);continue}
  const c=a.turn,l=plain(a,c),k=l[Math.floor(Math.random()*l.length)],o=a.full?{discard:0}:k?{slots:[],move:{from:k.from,to:k.to,promotion:k.promotion}}:rescue(a,c)||{discard:0};lay(a.mode);const r=a.offer?.[c]?await call(s.ids[c],'move',{ply:a.ply,rule:false}):await call(s.ids[c],'move',{ply:a.ply,...o});if(r.error)assert.match(r.error,/Game (changed|finished)/)
 }return n}
{// Two against two: the first guest sits down as the partner, may change chairs, and computers fill the rest
 let r=await call('a','create',{mode:'duo',seconds:600});code=r.code;assert.equal(r.mode,'duo');assert.equal(r.side,'r');assert.equal((await call('b','join')).side,'y');assert.equal((await call('b','sit',{seat:'g'})).side,'g');assert((await call('b','sit',{seat:'r'})).error);assert.equal((await call('b','sit',{seat:'y'})).side,'y')
 await call('a','bot',{on:true,seat:'b'});assert.equal((await call('a','poll')).players.b.bot,true);await call('a','bot',{on:false,seat:'b'});assert(!(await call('a','poll')).players.b);await call('a','bot',{on:true,seat:'b'});assert.equal((await call('c','join')).side,'g');r=await call('a','poll');assert(r.ready);assert.equal(Object.keys(r.v.hands).length,4);assert.equal(r.clock.y,600000);assert((await call('d','join')).error)
 assert((await call('b','peek',{slot:0})).ok);assert.equal((await call('a','poll')).gaze.y,0)
 const n=await play2('a'),s=state();console.log('2v2 online',n,s.a.end,s.paid);if(s.a.end?.winner)assert.equal(s.a.end.team.length,2)
 change(s=>{s.a.end={winner:'b',team:['b','g']}});for(const p of ['a','b','c'])r=await call(p,'rematch');assert(r.next);const next=JSON.parse(lite.prepare('select state from games where code=?').get(r.next).state),who=p=>Object.keys(next.ids).find(c=>next.ids[c]===p);assert(kin(who('a'),who('b'))||(lay('duo'),kin(who('a'),who('b'))),'partners stay together');assert.equal(next.a.mode,'duo')
}
{// The boss is there from the start and moves first
 let r=await call('a','create',{mode:'boss'});code=r.code;assert.equal(r.side,'b');assert(r.players.r.boss);assert((await call('a','bot',{on:false,seat:'r'})).players.r,'nobody sends him away');r=await call('b','join');assert.equal(r.side,'g');assert(r.ready);assert.equal(r.v.hearts,2)
 for(let i=0;i<8&&state().a.turn==='r';i++){skew+=2500;r=await call('a','poll');assert(!r.error,r.error)}assert.notEqual(state().a.turn,'r');const n=await play2('b'),s=state();if(!s.a.end)console.log(JSON.stringify({t:s.a.turn,alive:s.a.alive,b:s.a.board,h:s.a.hands,m:s.a.market,full:s.a.full,offer:s.a.offer,ply:s.a.ply,still:s.a.still,drawn:s.a.drawn}));console.log('Boss online',n,s.a.end,s.a.wrath,s.paid)
 // A win pays extra, for both
 change(s=>{delete s.a.end;delete s.a.market;s.a.alive=['r','b','g'];s.a.out=[];s.a.hearts=1;s.a.turn='g';s.a.board={h1:'rk',a7:'bk',n8:'gk',d2:'gq',e5:'gb'};s.a.holes=[];s.a.edge=0;s.a.coins={r:0,b:100,g:50};s.a.hands={r:[],b:[],g:[]};s.a.rule={r:{id:2,left:9}};s.a.offer={};s.a.encore=s.a.bonus=s.a.extra=undefined;s.a.ghosts=[];s.a.ice=[];s.a.decoys=[];s.paid=undefined;s.a.turns={r:3,b:3,g:3}})
 const p=await call('b','move',{ply:state().a.ply,slots:[],move:{from:'d2',to:'h2'}});assert(!p.error,p.error);assert.deepEqual(p.v.end,{winner:'b',team:['b','g']});assert.deepEqual(state().paid,{b:25,g:20})
}
{// Friends do not take each other, do not give check, and shield nobody from a real enemy
 const T=(board,turn='r',more={})=>({...initial(false,'duo'),board:{h1:'rk',a7:'bk',g14:'yk',n8:'gk',...board},home:[],hands:{r:[],b:[],y:[],g:[]},turn,...more})
 let a=T({h5:'rq',h9:'yr',c5:'bn'});const to=moves(a,'r').filter(m=>m.from==='h5').map(m=>m.to);assert(!to.includes('h9')&&to.includes('h8')&&to.includes('c5'));assert.deepEqual(view(a,'r').check,[])
 assert.equal(play(a,'r',{slots:[],move:{from:'h5',to:'c5'}}),undefined);assert.equal(a.turn,'b')
 // One partner falls, the other plays on; when both are gone it is over
 const no={id:2,left:9};a=T({d11:'rr',b7:'bp',b6:'bp',b8:'bp',a6:'br'},'r',{rule:{b:no,g:no}});assert.equal(play(a,'r',{slots:[],move:{from:'d11',to:'a11'}}),undefined);assert(!a.end);assert.deepEqual(a.alive,['r','y','g']);Object.assign(a.board,{k11:'yr',m7:'gp',m8:'gp',m9:'gp',n7:'gr'});a.turn='y';assert.equal(play(a,'y',{slots:[],move:{from:'k11',to:'n11'}}),undefined);assert.deepEqual(a.end,{winner:'r',team:['r','y']})
}
{// He gets up once, and his own cards never take a king on the spot
 for(let i=0;i<60;i++){const a=initial(false,'boss');a.board={h1:'rk',a7:'bk',n8:'gk',d2:'gq',e5:'gb',c4:'bn',l9:'gr',k2:'rp'};a.rule={r:{id:2,left:9}};a.turn='b';a.home=[];a.hands={r:[],b:[],g:[]};a.turn='g';assert.equal(play(a,'g',{slots:[],move:{from:'d2',to:'h2'}}),undefined);assert.equal(a.hearts,1);assert(!a.end&&a.alive.includes('r')&&kingOf(a.board,'r')&&a.board.k2==='rp');assert.equal(a.wrath.kind,'revive')
  for(const k of ['meteor','summon','betray','rage']){const b=structuredClone(a);b.turn='r';wrath(b,k);assert(kingOf(b.board,'b')&&kingOf(b.board,'g'));assert(WRATH.includes(k),k)}}
}
console.log('Teams and the boss passed')
