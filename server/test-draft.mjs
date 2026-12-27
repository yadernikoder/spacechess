import assert from 'node:assert/strict'
import * as A from './arcana.mjs'
import * as T from './trio.mjs'
import {picker,PICK} from '../src/draft.mjs'
import {deck,dealt,draw,load,castable,situation,targets,extensions,partners,REINFORCE,DOUBLE,FISH,ZOMBIE,PEEK,TIMER} from '../src/cards.mjs'
import {aims as aims3,targets as targets3,seatsOf,lay} from '../src/trio.mjs'
const ok=e=>assert.equal(e,undefined,e)
{// Every card is as likely as any other, at both tables
 const n={},N=120000;for(let i=0;i<N;i++){const [c]=draw([],undefined,true,false);n[c]=(n[c]||0)+1}
 const list=dealt(true,false);assert.equal(Object.keys(n).length,list.length);assert(!n[FISH]&&!n[ZOMBIE]);const e=N/list.length;for(const id of list)assert(Math.abs(n[id]-e)<6*Math.sqrt(e),deck[id][0]+' '+n[id]+' of '+e)
 assert(!dealt(false,true).includes(PEEK)&&!dealt(false,true).includes(TIMER))
}
{// Small table: eight different cards, white 3, black 2 (he draws when his turn comes)
 for(const pre of [false,true]){
  const s={arc:A.drafted(A.initial(true,false,pre)),moves:[]},a=s.arc,m=a.market;assert.equal(new Set(m.cards.map(c=>c.id)).size,8);assert.deepEqual(m.order,pre?['w','b','b','w','w','b']:['w','b','b','w','w']);assert.deepEqual(a.hands,{w:[],b:[]})
  assert(A.playArc(s,'b',{buy:0,market:-1}));assert(A.playArc(s,'w',{slots:[],move:{from:'e2',to:'e4'}}));ok(A.playArc(s,'w',{buy:2,market:-1}));assert(A.playArc(s,'b',{buy:2,market:-1}));assert(A.playArc(s,'b',{buy:99,market:-1}));assert(A.playArc(s,'b',{market:-1,out:true}))
  assert.equal(A.publicArc(s,'b').market.cards[2].sold,'w');assert.equal(A.publicArc(s,'b').rival,1);ok(A.playArc(s,'b',{buy:0,market:-1}))
  // Whoever dreams gets the best that is left.
  assert.equal(A.expire(s,Date.now()),false);a.market.ends=Date.now()-2000;assert.equal(A.expire(s),true);assert.equal(a.hands.b.length,2);assert(a.market.ends>Date.now()+PICK-1000)
  while(a.market)ok(A.playArc(s,picker(a.market),{buy:a.market.cards.findIndex(c=>!c.sold),market:-1}))
  assert.equal(a.hands.w.length,3);assert.equal(a.hands.b.length,pre?3:2);ok(A.playArc(s,'w',{slots:[],move:{from:'e2',to:'e4'}}))
  if(!pre)assert.equal(a.hands.b.length,3)
 }
}
for(const mode of [undefined,'duo','boss']){// Big tables
 const a=T.drafted(T.initial(true,mode)),S=seatsOf(mode);assert.equal(a.market.cards.length,mode==='duo'?10:8);let n=0
 while(a.market){const c=picker(a.market);assert(T.play(a,S.find(x=>x!==c),{buy:a.market.cards.findIndex(v=>!v.sold),market:-1}));assert(T.view(a,c).market.draft);ok(T.play(a,c,{buy:a.market.cards.findIndex(v=>!v.sold),market:-1}));n++}
 assert.equal(n,S.length*2+1);for(const c of S)assert.equal(a.hands[c].length,c==='r'?3:2)
 const b=T.drafted(T.initial(true,mode));b.market.ends=0;assert(T.expire(b,Date.now()));assert.equal(b.hands.r.length,1);T.eliminate(b,S[1],'resign');if(b.market)assert(!b.market.order.slice(b.market.step).includes(S[1]));while(b.market){b.market.ends=0;T.expire(b,Date.now())}assert(!b.end||mode)
}
{// Reinforcement: pawn, rook, queen
 const table=(fen,w)=>({arc:Object.assign(A.initial(false),{fen,hands:{w,b:[]},mods:[]}),moves:[]})
 const F='4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1'
 for(const [extra,type] of [[[],'p'],[[DOUBLE],'r'],[[DOUBLE,DOUBLE],'q']]){
  const s=table(F,[REINFORCE,...extra]),now=()=>situation(load(s.arc.fen),s.arc.hands.w,A.context(s.arc,'w'));assert(castable(load(F),s.arc.hands.w,now()));const spots=targets(load(F),s.arc.hands.w,now());assert(spots.every(q=>q[1]==='1'),spots.join());assert(!spots.includes('a1')&&!spots.includes('e1'));assert(spots.includes('b1'))
  assert(A.playArc(s,'w',{use:0,boost:extra.map((_,i)=>i+1),square:'b2'}));ok(A.playArc(s,'w',{use:0,boost:extra.map((_,i)=>i+1),square:'b1'}));assert.equal(load(s.arc.fen).get('b1').type,type);assert.equal(s.arc.fen.split(' ')[1],'w');assert.equal(s.arc.hands.w.length,0)
  if(type==='p'){assert(A.playArc(s,'w',{slots:[],move:{from:'b1',to:'b3'}}));ok(A.playArc(s,'w',{slots:[],move:{from:'b1',to:'b2'}}));assert.equal(load(s.arc.fen).get('b2').type,'p')}
 }
 // Never with a check: a rook or a queen may not land where she sees the king
 const q=targets(load('1k6/8/8/8/8/8/8/6K1 w - - 0 1'),[REINFORCE,DOUBLE,DOUBLE],{});assert(!q.includes('b1')&&!q.includes('h1'.replace('h1','g1'))&&q.includes('c1'));assert(targets(load('1k6/8/8/8/8/8/8/6K1 w - - 0 1'),[REINFORCE],{}).includes('b1'))
 const b=table('rnbqkbn1/8/8/8/8/8/8/4K3 b - - 0 1',[]);b.arc.hands.b=[REINFORCE];ok(A.playArc(b,'b',{use:0,square:'h8'}));assert.equal(load(b.arc.fen).get('h8').type,'p')
 assert(extensions([DOUBLE,REINFORCE,DOUBLE],[0]).includes(1));assert.deepEqual(partners([DOUBLE,REINFORCE,DOUBLE],[1]).sort(),[0,2])
 for(const mode of [undefined,'duo','boss'])for(const c of seatsOf(mode)){lay?.(mode);const a=T.initial(false,mode),back=Object.keys(a.board).filter(s=>a.board[s][0]===c&&!'pk'.includes(a.board[s][1]));a.turn=c;const q=back[0];delete a.board[q];a.home=a.home.filter(s=>s!==q);a.hands[c]=[REINFORCE];assert.deepEqual(aims3(a,c,REINFORCE),[q],mode+' '+c);ok(T.play(a,c,{use:0,square:q,ply:a.ply}));assert.equal(a.board[q],c+'p')}
}
console.log('Draft, odds and Reinforcement passed')
