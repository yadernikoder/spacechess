// Shop every 5 moves, rules and bids every 10, a modificator every 20 that stays until the end and is joined by the next.
import assert from 'node:assert/strict'
import {initial,playArc,publicArc} from './server/arcana.mjs'
import * as Big from './server/trio.mjs'
import {plain} from './src/trio.mjs'
import {held} from './src/cards.mjs'
const names=[]
for(const mods of [[0,1,2],[2],[]]){
 const s={arc:initial(false,false,false,mods),moves:[]},log={},shuffle=[['g1','f3','g8','f6'],['f3','g1','f6','g8']];let rounds=0,seen=[]
 while(rounds<64&&!s.end){
  const [a,b,c,d]=shuffle[rounds%2];rounds++
  for(const [side,from,to] of [['w',a,b],['b',c,d]]){
   s.arc.hands={w:[],b:[]};s.arc.discard=false;s.arc.holes=[];const f=s.arc.fen.split(' ');f[4]='0';s.arc.fen=f.join(' ')
   if(s.arc.offer?.[side]){(log.rule??=new Set()).add(rounds-1);assert.equal(playArc(s,side,{rule:false}),undefined)}
   const before=s.arc.mod?.n||0,e=playArc(s,side,{slots:[],move:{from,to}});assert.equal(e,undefined,rounds+' '+e+' '+s.arc.fen)
   const m=s.arc.market;if(m){(log[m.lot!=null?'bid':'shop']??=new Set()).add(rounds);for(const c of 'wb')if(s.arc.market)playArc(s,c,{out:true,market:m.n})}
   if((s.arc.mod?.n||0)>before){(log.mod??=new Set()).add(rounds);const now=held(publicArc(s,'w').mod);assert.equal(now.length,seen.length+1);assert(seen.every(id=>now.includes(id)),'one was lost');seen=now}
  }
  if(rounds>28)break
 }
 names.push(Object.fromEntries(Object.entries(log).map(([k,v])=>[k,[...v]])));assert.deepEqual([...log.shop],[5,10,15,20,25]);assert.deepEqual([...log.bid],[12,22]);assert.deepEqual([...log.rule],[11,21]);assert.deepEqual([...(log.mod||[])],mods.length?[23]:[])
}
Big.house.strip=false
// The wheel three times over, for two and for three
for(let g=0;g<30;g++){
 const a=Big.initial(false);a.hands={r:[],b:[],g:[]};let got=[]
 for(const n of [23,43,63,83]){a.turns={r:n,b:n,g:n-1};a.turn='g';a.edge=0;a.holes=[];a.offer={};a.market=undefined;a.spun=0;a.hands={r:[],b:[],g:[]};a.full=undefined;const m=plain(a,'g')[0];assert.equal(Big.play(a,'g',{slots:[],move:{from:m.from,to:m.to}}),undefined);const now=held(a.mod);assert(got.every(id=>now.includes(id)));got=now;if(a.end)break}
 if(!a.end)assert.deepEqual([...got].sort(),[0,1,2])
}
console.log('Schedule passed',names[0])
