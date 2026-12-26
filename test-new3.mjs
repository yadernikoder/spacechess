// Bots at tables of three and four, with the new cards and every modificator.
import assert from 'node:assert/strict'
import {house,initial,play,expire,view} from './server/trio.mjs'
import {act,boss,shop} from './server/trio-bot.mjs'
house.strip=Math.random()<.5
import * as T from './src/trio.mjs'
import * as C from './src/cards.mjs'
const seen={},tick=k=>seen[k]=(seen[k]||0)+1,any=l=>l[Math.floor(Math.random()*l.length)]
{T.lay('three');const a=initial(false);a.board={h1:'rk',a7:'bk',n8:'gk',e5:'rr'};a.portals=[{squares:['e9','c8'],side:'x',left:9}];const go=T.moves(a,'r').filter(m=>m.to==='e9').map(m=>m.exit).sort().join();assert.equal(go,'c10,c11,c8,c9')}
{T.lay('three');T.tie3({id:2});assert.equal(T.moves({board:{h1:'rk',a7:'bk',n8:'gk',n5:'rb'},alive:['r','b','g'],hands:{r:[],b:[],g:[]}},'r').filter(m=>m.from==='n5').map(m=>m.to).filter(q=>'abc'.includes(q[0])).sort().join(),'a4,a6,b7,c8');T.tie3({id:2});const st=initial(false).board;assert(!T.attacked(st,Object.assign(new Set(),{duds:new Set()}),T.kingOf(st,'b'),['g']),'back to back, and at peace');T.tie3()}
for(const mode of [undefined,'duo','boss'])for(let g=0;g<(Number(process.env.GAMES)||14);g++){
 const a=initial(false,mode),n0=0;if(g%3<3)a.mod={n:++a.n,id:g%3,all:g%2?[0,1,2]:undefined};let last=0
 for(let i=0;i<700&&!a.end;i++){
  if(a.market){for(const c of [...a.alive])if(a.market)shop(a,c);if(a.market){a.market.ends=0;expire(a,Date.now())}tick('market');continue}
  const s=a.turn,ply=a.ply;if(Math.random()<.25&&a.hands[s].length<4)a.hands[s].push(any([38,39,40,40,26]))
  const mod=a.mod?.n,walk=a.lurch?.n,boon=a.boon?.n
  JSON.stringify(view(a,s));const trips=T.moves(a,s).filter(m=>m.exit)
  if(a.offer?.[s]){tick('rule');play(a,s,{rule:true})}
  if(trips.length&&Math.random()<.5&&!a.drawn?.[s]){const m=any(trips),r=play(a,s,{slots:[],move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}});if(!r)tick('trip');else act(a,s)}
  else mode==='boss'&&s==='r'?boss(a):act(a,s)
  if(a.last?.seam)tick('over the border');if(a.end){tick('end');break}
  if(a.mod?.n!==mod)tick('wheel '+a.mod?.id);if(a.lurch&&a.lurch.n!==walk){tick('walk');if(a.lurch.rise)tick('rose');if(a.lurch.prey)tick('ate')};if(a.boon&&a.boon.n!==boon)tick(a.boon.cards?'check cards':'bounty');if(a.cast&&a.cast.n>last){last=a.cast.n;if(a.cast.id>37)tick('spell '+C.deck[a.cast.id][0])}
  for(const c of a.alive)assert(T.kingOf(a.board,c),c+' has no king');for(const z of a.zombies||[])assert.equal(a.board[z.square]?.[0],z.side,JSON.stringify([z,a.lurch,a.last,a.cast]))
 }
 tick(a.end?'ended '+(mode||'three'):'long '+(mode||'three'))
}
console.log(seen);for(const k of ['walk','rose','ate','trip','check cards','bounty','over the border','wheel 0','wheel 1','wheel 2','spell Lightning','spell Wall','spell Zombie'])assert(seen[k],k);console.log('New things at big tables passed')
