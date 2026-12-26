// A zombie walks with three of its master's moves. With the fourth it falls apart, unless somebody took it before.
import assert from 'node:assert/strict'
import {initial,playArc,publicArc,house} from './server/arcana.mjs'
import {load,ZOMBIE} from './src/cards.mjs'
import * as Big from './server/trio.mjs'
house.judge=house.strip=house.shop=false;house.lots=0
const clean=s=>{const a=s.arc;a.discard=false;delete a.offer;delete a.market;delete a.drawn;delete a.burner;a.hands={w:a.hands.w.filter(id=>id===ZOMBIE).slice(0,1),b:[]}}
let eaten=0,lasted=0,walks=0
for(let g=0;g<60;g++){
 const s={arc:Object.assign(initial(false),{fen:'4k3/p7/8/8/3N4/8/8/4K2R w - - 0 1',hands:{w:[ZOMBIE],b:[]},mods:[]}),moves:[]}
 assert.equal(playArc(s,'w',{use:0,square:'d4'}),undefined);const kings=[['e1','e2'],['e2','e1']],his=[['e8','e7'],['e7','e8']]
 let gone=0
 for(let n=1;n<7&&!s.end&&!gone;n++){
  clean(s);const b=load(s.arc.fen),k=b.board().flat().find(p=>p?.type==='k'&&p.color==='w').square,m=b.get('h1')?['h1','h2']:['h2','h1'],was=s.arc.zombies.length
  if(playArc(s,'w',{slots:[],move:{from:m[0],to:m[1]}}))break
  if(!was){eaten++;break}
  const z=s.arc.zombies[0];if(n<4){if(!z)break;assert.equal(z.left,3-n);assert.equal(load(s.arc.fen).get(z.square)?.type,'n');walks++}
  else{const knight=load(s.arc.fen).board().flat().some(p=>p?.type==='n'&&p.color==='w');if(!z){assert(!knight);assert(s.arc.dust.square);assert.equal(publicArc(s,'b').dust.piece.type,'n');gone=n;lasted++}else assert(n<6,'it stays for ever')}
  clean(s);const c=load(s.arc.fen),l=c.moves({verbose:true}).filter(m=>!m.captured&&m.to[0]!=='h');if(!l.length)break;const h=l.find(m=>m.piece==='k')||l[0];if(playArc(s,'b',{slots:[],move:{from:h.from,to:h.to}}))break
 }
}
console.log({walks,lasted});assert(lasted>20&&walks>90)
// Big tables
{let done=0;for(let g=0;g<30;g++){const a=Big.initial(true);a.mods=[];a.turn='r';a.discard=false;a.zombies=[{square:'d2',side:'r',left:3}];let n=0
 for(let i=0;i<40&&!a.end&&!done0(a);i++){const c=a.turn;a.discard=false;delete a.full;delete a.offer;delete a.market;delete a.drawn;a.hands[c]=[];const l=(await import('./src/trio.mjs')).plain?.(a,c)||[],m=l.filter(m=>!a.board[m.to])[0]||l[0];if(!m)break;if(Big.play(a,c,{slots:[],move:m}))break;if(c==='r')n++}
 if(a.dust){assert.equal(n,4);done++}}
 function done0(a){return a.dust||!a.zombies?.length}
 console.log('big',done);assert(done>10)}
console.log('Rot passed')
