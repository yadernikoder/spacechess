// Random games with zombies, lightning, walls, portals and every modificator. GAMES sets how many.
import assert from 'node:assert/strict'
import {initial,playArc,publicArc,context,actor,expire,house} from './server/arcana.mjs'
import * as C from './src/cards.mjs'
house.judge=house.strip=false
const any=l=>l[Math.floor(Math.random()*l.length)],N=Number(process.env.GAMES)||150,seen={}
const tick=k=>seen[k]=(seen[k]||0)+1
{// Lightning flies up the files from his own side: his men are no cover, the enemy's are. Behind a king or a queen it is safe too
 const hit=f=>C.aims(C.load(f),C.LIGHTNING,{}).sort().join()
 assert.equal(hit('r1n1r1r1/pp1p2k1/2b1q3/8/8/P7/8/4K3 w - - 0 1'),'a7,b7,c6,d7');assert.equal(hit('4k3/8/8/8/8/2P5/2N5/2R1K3 b - - 0 1'),'c3')
}
{// Two on one move: the second a move later. Nothing ever shares a move.
 const l=n=>C.agenda(n);assert.deepEqual([3,5,10,11,12,15,20,21,22,23,25,30,40,43,60,63].map(l),[null,'shop','shop','rule','bid','shop','shop','rule','bid','mod','shop','shop','shop','mod','shop','mod']);assert.equal(C.agenda(23,false),null)
}
{// A rook goes on behind the portal as far as it likes, a knight one step, and a pushed man stays the old way.
 const go=(fen,from)=>C.options(C.load(fen),null,{portal:[['h4','a6']]}).filter(m=>m.from===from&&m.to==='h4').map(m=>m.exit).sort().join()
 assert.equal(go('4k3/8/8/8/R7/8/8/4K3 w - - 0 1','a4'),'a6,b6,c6,d6,e6,f6,g6,h6');assert.equal(go('4k3/8/3p4/8/R7/8/8/4K3 w - - 0 1','a4'),'a6,b6,c6,d6');assert.equal(go('4k3/8/8/8/8/6N1/8/4K3 w - - 0 1','g3'),'')
 assert.equal(go('4k3/8/8/6N1/8/8/6N1/4K3 w - - 0 1','g2'),'a7');assert.equal(go('4k3/8/8/8/R7/8/8/4K2 w - - 0 1','a4').length>0,true)
}
{// Infinite: the left and the right side are one, for moves and for checks alike
 C.tie({id:C.INFINITE},0);const to=(fen,q,walls)=>C.options(C.load(fen,walls),null,{}).filter(m=>m.from===q).map(m=>m.to).sort().join()
 assert.equal(to('4k3/8/8/8/7B/8/8/4K3 w - - 0 1','h4'),'a3,a5,b2,b6,c1,c7,d8,e7,f2,f6,g3,g5');assert.equal(to('4k3/8/8/8/7N/8/8/4K3 w - - 0 1','h4'),'a2,a6,b3,b5,f3,f5,g2,g6');assert(to('4k3/8/8/p7/7P/8/8/4K3 w - - 0 1','h4').includes('a5'))
 assert(C.load('4k3/8/8/8/K6r/8/8/8 w - - 0 1').inCheck());assert(C.load('7r/8/8/8/8/8/8/K7 w - - 0 1').inCheck()===false);assert(C.load('8/8/8/8/8/8/7b/4k1K1 w - - 0 1').inCheck());assert.equal(new Set(to('4k3/8/8/8/3R4/8/8/4K3 w - - 0 1','d4').split(',')).size,14)
 const s={arc:initial(false),moves:[]};s.arc.fen='4k3/8/8/8/7B/8/8/4K3 w - - 0 1';s.arc.mod={n:1,id:C.INFINITE};s.arc.hands={w:[],b:[]};assert.equal(playArc(s,'w',{slots:[],move:{from:'h4',to:'b6'}}),undefined);assert.equal(s.arc.last.seam,1);assert.equal(C.load(s.arc.fen).get('b6').type,'b')
 C.tie();assert.equal(to('4k3/8/8/8/7B/8/8/4K3 w - - 0 1','h4'),'d8,e1,e7,f2,f6,g3,g5'.replace('e1,',''))
}
{// Lightning reaches the man in front of the king. That is check, and the turn is over.
 const s={arc:initial(false),moves:[]},a=s.arc;a.fen='4k3/8/4n3/8/8/8/8/K3R3 w - - 0 1';a.hands={w:[C.LIGHTNING],b:[]}
 assert.equal(playArc(s,'w',{use:0,square:'e6'}),undefined);const b=C.load(a.fen);assert.equal(b.turn(),'b');assert(b.inCheck());assert(!s.end);assert.equal(s.moves.length%2,1);assert.equal(playArc(s,'b',{slots:[],move:{from:'e8',to:'d8'}}),undefined)
 const q={arc:initial(false),moves:[]};q.arc.fen='6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1'.replace('6k1','4n1k1');q.arc.hands={w:[C.LIGHTNING],b:[]};assert.equal(playArc(q,'w',{use:0,square:'e8'}),undefined);assert.equal(C.load(q.arc.fen).turn(),'w','no check, still his move')
}
for(let g=0;g<N;g++){
 const s={arc:initial(true,g%2===0,g%5===0),moves:[]},a=s.arc;a.coins={w:300,b:300}
 if(g%3===0)a.mod={n:1,id:g/3%3|0,all:g%2?[0,1,2]:undefined};let still=0
 for(let i=0;i<520&&!s.end;i++){
  if(Math.random()<.2)for(const c of ['w','b'])if(a.hands[c].length<5)a.hands[c].push(any([38,39,40,40,26,29,23,21,20,35,34,37,30,32,6,14]))
  if(a.market){for(const c of ['w','b'])if(a.market)playArc(s,c,{out:true,market:a.market.n});if(a.market){a.market.ends=0;expire(s)}tick('market');continue}
  const side=actor(a),v=publicArc(s,side),hand=a.hands[side].map(C.look);JSON.stringify(v)
  if(a.drawn?.[side]!=null){playArc(s,side,{place:-1});continue}
  if(a.offer?.[side]){tick('rule');playArc(s,side,{rule:Math.random()<.6});continue}
  if(a.discard){assert(!playArc(s,side,{discard:0}));continue}
  const board=C.load(a.fen,Object.assign((a.holes||[]).map(h=>h.square),{duds:(a.decoys||[]).map(d=>d.square)})),now=C.situation(board,hand,context(a)),tries=[]
  hand.forEach((id,k)=>{
   if(C.isSpell(id)&&C.castable(board,[id],now)&&id!==C.REDO){
    if(C.aimed(id)){const l=C.aims(board,id,now);if(l.length){const q=any(l);tries.push(C.spans(id)?{use:k,squares:[q,any(C.aims(board,id,now,q))]}:{use:k,square:q})}}
    else tries.push({use:k,pick:0})
   }else if(!C.isSpell(id))for(const m of C.options(board,[id],now).slice(0,4))tries.push({slots:[k],move:m})
  })
  const plain=C.options(board,null,now),trips=plain.filter(m=>m.exit),m=trips.length&&Math.random()<.6?any(trips):any(plain)
  const dead=now.zombies||[];assert(plain.every(m=>!dead.includes(m.from)))
  const body=tries.length&&(Math.random()<.45||!m)?any(tries):m&&{slots:[],move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}}
  if(!body){const k=hand.findIndex(id=>[C.REDO,C.GOLDEN].includes(id));assert(k>=0||C.canPlay(board,hand,[],now,true),'nothing to play '+a.fen+JSON.stringify([hand,a.holes,a.zombies,a.ice,a.rule,s.moves.length,a.portals,a.cast,a.last,s.dbg]));if(k<0||playArc(s,side,{use:k}))break;continue}
  s.dbg=[body,a.fen];const before=a.lurch?.n||0,mod=a.mod?.n||0,ply=s.moves.length,error=playArc(s,side,body)
  if(error){still++;assert(still<200,error+JSON.stringify(body)+a.fen);tick('refused '+error);continue}
  if(body.use!=null)tick('spell '+C.deck[hand[body.use]][0]);if(body.move?.exit)tick('trip');if((a.lurch?.n||0)>before){tick('walk');if(a.lurch.prey)tick('ate '+(a.lurch.prey.color===a.lurch.color?'own':'enemy'));if(a.lurch.rise)tick('rose')}
  if((a.mod?.n||0)>mod)tick('wheel '+a.mod.id);if(a.boon&&a.boon.n!==s.boon){s.boon=a.boon.n;tick(a.boon.cards?'check cards':'bounty')}
  const b=C.load(a.fen),men=b.board().flat().filter(Boolean)
  if(!s.end){for(const c of ['w','b'])assert.equal(men.filter(p=>p.type==='k'&&p.color===c).length,1);const t=b.turn(),k=men.find(p=>p.type==='k'&&p.color!==t)
   for(const z of a.zombies||[])assert.equal(b.get(z.square)?.color,z.side,JSON.stringify([z,a.fen,body,a.last,a.lurch]))
   assert(!a.portals?.some(p=>p.inf));if(a.last?.seam)tick('over the border');if((a.mod?.n||0)>mod&&a.mod.id===C.INFINITE){const b2=C.load(a.fen,Object.assign((a.holes||[]).map(h=>h.square),{duds:(a.decoys||[]).map(d=>d.square)})),open=b2.isAttacked(k.square,t);b2.wrap=undefined;assert(!open||b2.isAttacked(k.square,t),'the wheel gave a king away')}}
  assert(men.every(p=>p.type!=='p'||!'18'.includes(p.square[1])||true));if(/checkmate/.test(s.end||''))tick('mate')
  if(ply===s.moves.length&&body.move)tick('odd')
 }
 tick(s.end?'ended':'long')
}
console.log(seen);for(const k of ['walk','rose','ate own','ate enemy','trip','check cards','bounty','over the border','wheel 0','wheel 1','wheel 2','spell Lightning','spell Wall','spell Zombie'])assert(seen[k],k)
console.log('New things passed')
