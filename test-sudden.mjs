import assert from 'node:assert/strict'
import {initial,playArc,publicArc,actor,expire} from './server/arcana.mjs'
import * as T from './server/trio.mjs'
import {act,shop} from './server/trio-bot.mjs'
import {ALL,SIDES,shore,kingOf,moves} from './src/trio.mjs'
import {load,options,situation,rim,dayCard,draw,deck} from './src/cards.mjs'
{// The card of the day is the same all day and comes twice as often
 const t=Date.UTC(2026,5,1);assert.equal(dayCard(t),dayCard(t+86399e3));assert(new Set(Array.from({length:60},(_,i)=>dayCard(t+i*864e5))).size>15)
 const n={};for(let i=0;i<60000;i++){const [c]=draw([],undefined,true,false);n[c]=(n[c]||0)+1}const hot=dayCard(),base=hot<7||hot===15?n[hot]/2:n[hot];const odd=[...deck.keys()].filter(i=>i>16&&i!==hot&&n[i]).map(i=>n[i]).sort((a,b)=>a-b),mid=odd[odd.length>>1];assert(base/mid>1.6&&base/mid<2.5,base+' '+mid)
}
const any=l=>l[Math.floor(Math.random()*l.length)];let falls=0,second=0,dark=0,ends=0
for(let g=0;g<(process.env.GAMES||40);g++){
 const s={arc:initial(false),moves:[]};s.arc.moved={w:37+g%4,b:37+g%4};let n=0
 while(!s.end&&n++<90){
  const a=s.arc,c=actor(a)
  if(a.market){const v=publicArc(s,c),i=v.market.cards.findIndex(x=>x.mystery);if(i>=0&&!a.market.cards[i].sold){dark++;assert.equal(v.market.cards[i].id,-1);a.coins={w:500,b:500};if(a.hands[c].length<5){const id=a.market.cards[i].id;assert.equal(playArc(s,c,{buy:i,market:a.market.n}),undefined);if(a.market){assert.equal(publicArc(s,c).market.cards[i].id,id);assert.equal(publicArc(s,c==='w'?'b':'w').market.cards[i].id,-1)}continue}}expire(s,a.market.ends+900);continue}
  const v=publicArc(s,c);if(v.offer){playArc(s,c,{rule:false});continue}if(a.discard){playArc(s,c,{discard:0});continue}if(v.drawn!=null){playArc(s,c,{place:-1});continue}
  const b=load(v.fen,Object.assign([...(v.pits||[])],{duds:v.duds})),l=options(b,null,situation(b,v.hand,v));if(!l.length){assert(v.hand.length,'stuck without cards '+v.fen);break}
  const pre=[s.arc.fen,s.arc.edge,s.arc.fall?.n,s.arc.decoys,s.arc.rule],m=any(l),e=playArc(s,c,{slots:[],move:{from:m.from,to:m.to,promotion:m.promotion}});assert(!e||a.ghost,e+' '+v.fen)
  if(s.end)break
  const real=load(s.arc.fen),men=real.board().flat().filter(Boolean);assert.equal(men.filter(p=>p.type==='k').length,2,s.arc.fen)
  if(s.arc.edge){assert(men.every(p=>!rim(p.square,s.arc.edge)||false),'someone stands on nothing '+s.arc.fen+s.arc.edge);falls++;if(s.arc.edge===2)second++}
  const w=men.find(p=>p.type==='k'&&p.color!==real.turn());assert(!load(s.arc.fen,(s.arc.holes||[]).map(h=>h.square)).isAttacked(w.square,real.turn())||s.end||s.arc.extra||s.arc.decoys?.length||m.bold,'king left open '+s.arc.fen+JSON.stringify([pre,m,s.arc.edge,s.arc.fall,s.arc.boom,s.arc.last]))
 }
 if(s.end)ends++
}
assert(falls>100&&second&&dark)
{// Three players
 assert.equal(shore('d1'),1);assert.equal(shore('c4'),1);assert.equal(shore('d4'),1);assert.equal(shore('e5'),2);assert.equal(shore('h6'),4)
 let sunk=0;for(let g=0;g<(process.env.GAMES||40)/2;g++){const a=T.initial(false);for(const c of SIDES)a.turns[c]=38+g%3;let n=0;while(!a.end&&n++<70){if(a.market){for(const c of a.alive)if(a.market&&!a.market.out[c])try{shop(a,c)}catch{T.play(a,c,{out:true,market:a.market.n})}continue}act(a,a.turn);for(const c of a.alive){assert(kingOf(a.board,c),'king lost');T.view(a,c)}if(a.edge){sunk++;assert(Object.keys(a.board).every(s=>shore(s)>a.edge),JSON.stringify(a.board))}}}
 assert(sunk>50,sunk)
}
console.log('Sudden death, mystery card and card of the day passed',{falls,second,dark,ends})
