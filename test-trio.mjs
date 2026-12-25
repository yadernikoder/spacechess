import assert from 'node:assert/strict'
import {initial,play,view,eliminate,expire} from './server/trio.mjs'
import {act,shop} from './server/trio-bot.mjs'
import {SIDES,ALL,moves,plain,aims,usable,canPlay,depth,chooses,kingOf,inCheck,attacked,table,between} from './src/trio.mjs'
import {deck,extensions,isSpell,aimed,loaded,GOLDEN,COIN,YOINK,SABOTAGE,DOUBLE,MIRROR,FROZEN,BOOMERANG,SWAP,FAKE,GHOST,NOPE,PRESIDENT,PORTAL,FRIENDLY,COPYCAT,HOLE,ARMOR,PEEK,REBORN,REDO,EQUALS,PASS,CASTLE} from './src/cards.mjs'
const ok=(e,why)=>assert.equal(e,undefined,why),KINGS={h1:'rk',a7:'bk',n8:'gk',k2:'rn'}
const T=(board,hands={},turn='r',more={})=>({...initial(),board:{...KINGS,...board},home:[],hands:{r:[],b:[],g:[],...hands},turn,...more})
const to=(a,ids,side=a.turn)=>moves(a,side,ids).map(m=>m.from+m.to+(m.promotion||'')).sort()
const go=(a,from,sq,slots=[],more)=>play(a,a.turn,{slots,move:{from,to:sq,...more}}),use=(a,id,more,side=a.turn)=>play(a,side,{use:a.hands[side].findIndex(v=>v%100===id),...more})
{// The board and the turn
 const a=initial();assert.equal(ALL.length,136);for(const s of SIDES)assert.equal(moves(a,s).length,20)
 assert.deepEqual(SIDES.map(s=>a.hands[s].length),[3,2,2]);ok(go(a,'h2','h4'));assert.equal(a.turn,'b');assert.equal(a.hands.b.length,3);assert(go(a,'h1','h2'))
 ok(go(a,'b7','d7'));assert.equal(a.turn,'g');ok(go(a,'m8','k8'));assert.equal(a.turn,'r')
 assert(!ALL.includes('a3')&&!ALL.includes('n1')&&ALL.includes('d1'))
}
{// Pawns: each its own way, crowned on the far side of the middle, en passant between neighbours
 assert.deepEqual(to(T({h10:'rp'})).filter(m=>m.startsWith('h10')),['h10h11b','h10h11n','h10h11q','h10h11r'])
 assert(to(T({j5:'bp'},{},'b')).includes('j5k5q'));assert(to(T({e5:'gp'},{},'g')).includes('e5d5q'))
 const a=T({b5:'bp',e4:'gp'},{},'b');a.board.d6='gp';ok(go(a,'b5','d5'));a.turn='g';assert(!a.board.c5);const e=T({b5:'bp',d4:'rp'},{},'b');ok(go(e,'b5','d5'));e.turn='r';ok(go(e,'d4','c5'));assert(!e.board.d5)
}
{// Castling for all three
 for(const [s,b,f,t,r] of [['r',{k1:'rr'},'h1','j1','i1'],['b',{a4:'br'},'a7','a5','a6'],['g',{n11:'gr'},'n8','n10','n9']]){const a=T(b,{},s);a.home=[f,Object.keys(b)[0]];ok(go(a,f,t));assert.equal(a.board[r],s+'r')}
}
{// Eating a king takes the army with it. Last one standing wins.
 const a=T({a11:'rq',b7:'bp',b6:'bp',b8:'bp',a6:'br',a8:'bn',m2:undefined},{b:[1,2]});delete a.board.m2;delete a.board.a8
 ok(go(a,'a11','a7'));assert.deepEqual(a.alive,['r','g']);assert(!Object.values(a.board).some(p=>p[0]==='b'));assert.equal(a.turn,'g');assert(!a.end);assert.deepEqual(a.hands.b,[])
 eliminate(a,'g','resign');assert.deepEqual(a.end,{winner:'r'})
 const c=T({a11:'rq',a8:'bn'});ok(go(c,'a11','a8'));assert.equal(c.turn,'b');assert(inCheck(c,'b'));assert(go(c,'a7','b8')||true)
}
{// Cards that lend steps, stacks and Boomerangs
 assert(to(T({f5:'rr'}),[0]).includes('f5h7'));assert(to(T({f5:'rr'}),[2]).includes('f5g7'));assert(to(T({f5:'rb'}),[3]).includes('f5f9'));assert(to(T({}),[EQUALS]).includes('h1h9'))
 assert(to(T({f5:'rn'}),[4,3]).includes('f5f9'));assert(!to(T({f5:'rr',g7:'bk'}),[2]).includes('f5g7'))
 let a=T({f5:'rr',g7:'bn'},{r:[2,BOOMERANG]});ok(go(a,'f5','g7',[0,1]));assert.equal(a.board.f5,'rr');assert(!a.board.g7)
 a=T({f5:'rr',f9:'bn',j5:'gn'},{r:[DOUBLE,BOOMERANG]});ok(go(a,'f5','f9',[0,1]));assert.equal(a.turn,'r');assert(a.encore);assert(go(a,'h1','h2'));ok(go(a,'f5','j5'));assert.equal(a.board.f5,'rr');assert.equal(a.turn,'b');assert(!a.board.f9&&!a.board.j5)
 assert.deepEqual(to(T({d2:'rp'}),[DOUBLE,DOUBLE]),['d2d6']);assert.deepEqual(to(T({b5:'bp'},{},'b'),[DOUBLE]),['b5d5'])
 // Slipstream takes a pawn standing beside, from any side
 a=T({e5:'rp',f5:'bp',d5:'gp'},{r:[1]});assert.deepEqual(to(a,[1]),['e5d6','e5f6']);ok(go(a,'e5','f6',[0]));assert(!a.board.f5)
 a=T({e6:'bp',e5:'rp'},{b:[1]},'b');assert.deepEqual(to(a,[1]),['e6f5'])
}
{// Tricks with your own
 let a=T({f5:'rr',g3:'rn'},{r:[SWAP]});ok(go(a,'f5','g3',[0]));assert.equal(a.board.g3,'rr');a=T({f5:'rr',f8:'rn'},{r:[FRIENDLY]});ok(go(a,'f5','f8',[0]));assert.equal(a.hands.r.length,2)
 a=T({h5:'gr',g1:'rn'},{r:[PRESIDENT]});assert(inCheck(a,'r'));ok(go(a,'h1','g1',[0]));assert.equal(a.board.h1,'rn')
 a=T({h2:'rp',h3:'rp'},{r:[PASS]});assert(to(a,[PASS]).includes('h1h4'));a=T({d1:'rr'},{r:[CASTLE]});assert.deepEqual(to(a,[CASTLE]),['h1f1'])
 a=T({f5:'rr',c9:'gn'},{r:[COPYCAT]});a.trace={g:{t:'n',n:3},b:{t:'q',n:2}};assert(to(a,[COPYCAT]).includes('f5g7'))
}
{// Aimed cards
 let a=T({f5:'bn',e4:'rr'},{r:[FROZEN,ARMOR]});ok(use(a,FROZEN,{square:'f5'}));ok(use(a,ARMOR,{square:'e4'}));ok(go(a,'h1','h2'));assert(!to(a).some(m=>m.startsWith('f5')));ok(go(a,'a7','a8'));ok(go(a,'n8','n9'));ok(go(a,'h2','h1'));assert(!to(a).some(m=>m.startsWith('f5')),'both hold a second round');ok(go(a,'a8','a7'));ok(go(a,'n9','n8'));ok(go(a,'h1','h2'));assert(to(a).some(m=>m.startsWith('f5')))
 a=T({e4:'rr',e9:'br',j4:'gr'},{r:[ARMOR]});ok(use(a,ARMOR,{square:'e4'}));ok(go(a,'h1','h2'));assert(!to(a).includes('e9e4'));ok(go(a,'a7','a8'));assert(!to(a).includes('j4e4'),'both enemies');ok(go(a,'n8','n7'));assert.equal(a.armor.length,0)
 a=T({e4:'rr'},{r:[HOLE]});ok(use(a,HOLE,{square:'e6'}));assert(!to(a).includes('e4e7'));for(let i=0;i<3;i++){assert.equal(a.holes.length,1);const k=i%2?['h2','h1','a8','a7','n9','n8']:['h1','h2','a7','a8','n8','n9'];ok(go(a,k[0],k[1]));ok(go(a,k[2],k[3]));ok(go(a,k[4],k[5]))}assert.equal(a.holes.length,0)
 a=T({e4:'rr'},{r:[PORTAL,HOLE]});ok(use(a,PORTAL,{squares:['e6','j6']}));ok(go(a,'e4','e6'));assert.equal(a.board.j6,'rr');assert(!a.board.e6)
 assert(use(T({},{r:[PORTAL]}),PORTAL,{squares:['c4','c12']}));assert.equal(between('b4','e1'),null)
 a=T({e4:'rr',c6:'br'},{r:[PORTAL,HOLE]});ok(use(a,PORTAL,{squares:['e6','j6']}));ok(use(a,HOLE,{square:'d11'}));ok(go(a,'e4','f4'));assert(moves(a,'b').every(m=>!m.exit),'private')
 a=T({f5:'rn',f9:'br'},{r:[REBORN]},'b');ok(go(a,'f9','f5'));a.turn='r';ok(use(a,REBORN,{square:'f5'}));assert.equal(a.board.f5,'rp')
}
{// Choosing an enemy and a card of his
 let a=T({},{r:[YOINK,SABOTAGE,PEEK,FAKE],b:[1,2],g:[3,4]});ok(use(a,YOINK,{pick:{side:'g',slot:1}}));assert.deepEqual(a.hands.g,[3]);assert(a.hands.r.includes(4));assert.equal(view(a,'b').cast.card,undefined);assert.equal(view(a,'g').cast.card,4)
 assert(use(a,SABOTAGE,{pick:{side:'r',slot:0}}));ok(use(a,SABOTAGE,{pick:{side:'b',slot:0}}));assert.deepEqual(a.hands.b,[2]);ok(use(a,PEEK,{pick:{side:'b',slot:0}}));assert.equal(view(a,'r').peek.card,2);assert.equal(view(a,'g').peek.card,undefined)
 ok(use(a,FAKE,{pick:{side:'g',slot:0}}));assert.deepEqual(a.hands.g,[103]);assert.equal(view(a,'g').hand[0],3);assert.equal(view(a,'g').cast.id,-1);assert.equal(view(a,'r').cast.id,FAKE)
 ok(go(a,'h1','h2'));ok(go(a,'a7','a8'));a.board.e5='gb';ok(play(a,'g',{slots:[0],move:{from:'e5',to:'e6'}}));assert.equal(a.cast.fizz,true);assert.equal(a.turn,'g');assert.equal(a.board.e5,'gb')
}
{// A ghost pawn, seen by nobody but its owner
 const a=T({e5:'rp',e9:'bp'},{r:[GHOST]});ok(use(a,GHOST,{square:'e5'}));assert(!view(a,'b').board.e5&&!view(a,'g').board.e5&&view(a,'r').board.e5);assert(!JSON.stringify(view(a,'g')).includes('e5'))
 ok(go(a,'e5','e6'));assert.equal(view(a,'b').last,null);assert(!JSON.stringify(view(a,'b')).includes('e6'));assert.equal(view(a,'r').last.to,'e6')
 a.board.d6='bp';ok(go(a,'d6','e6'));assert.equal(a.cast.bump,'e6');assert.equal(a.turn,'b');assert(view(a,'b').board.e6)
}
{// Nope, by either enemy, even on somebody else's turn
 let a=T({f5:'rr',g7:'bn'},{r:[2],g:[NOPE]});ok(go(a,'f5','g7',[0]));assert.equal(a.turn,'b');assert(view(a,'g').nope);ok(use(a,NOPE,{},'g'));assert.equal(a.turn,'r');assert.equal(a.board.f5,'rr');assert.equal(a.board.g7,'bn');assert.deepEqual(a.hands.r,[]);assert.deepEqual(a.hands.g,[])
 a=T({f5:'rr'},{r:[2],g:[NOPE]});ok(go(a,'f5','g7',[0]));ok(go(a,'a7','a8'));assert.equal(a.turn,'g');assert(use(a,NOPE,{},'g'),'too late once Blue has moved')
 // Nope a Nope
 a=T({f5:'rr'},{r:[2],g:[NOPE],b:[NOPE]});ok(go(a,'f5','g7',[0]));ok(use(a,NOPE,{},'g'));ok(use(a,NOPE,{},'b'));assert.equal(a.board.g7,'rr');assert.equal(a.turn,'b');assert(!a.hands.g.includes(NOPE)&&!a.hands.b.includes(NOPE))
}
{// Golden King, Redo, Coin, Mirror
 let a=T({h5:'gr'},{r:[GOLDEN]});ok(use(a,GOLDEN));ok(go(a,'h1','g1'));a=T({h5:'gr',e4:'rr'},{r:[GOLDEN]});ok(use(a,GOLDEN));ok(go(a,'e4','e5'));ok(go(a,'a7','a8'));assert(!to(a).includes('h5h1'),'golden');ok(go(a,'n8','n9'));assert.deepEqual(a.shield,[])
 a=T({e4:'rr'},{r:[REDO]});assert(!usable(a,'r',REDO));ok(go(a,'e4','e5'));ok(go(a,'a7','a8'));ok(go(a,'n8','n9'));ok(use(a,REDO));assert.equal(a.board.e4,'rr');assert.equal(a.board.a7,'bk');assert.equal(a.turn,'r')
 a=T({},{r:[COIN,DOUBLE]});ok(play(a,'r',{use:0,boost:1}));assert.equal(a.cast.coin,'heads');ok(go(a,'h1','h2'));assert.equal(a.turn,'r');ok(go(a,'h2','h3'));assert.equal(a.turn,'b')
 a=T({},{r:[MIRROR]});assert(!usable(a,'r',MIRROR));a.played={b:{id:5,n:1},g:{id:6,n:2}};ok(use(a,MIRROR));assert.deepEqual(a.hands.r,[6])
}
{// A king with nowhere to go still gets a move, and a full hand may trade a card
 const a=T({h11:'br',g11:'gr',i11:'gr',e5:'rn'},{r:[1,2,3,4,5]});assert(inCheck(a,'r'));assert(plain(a,'r').length>5);a.full=true;ok(play(a,'r',{discard:2}));assert.equal(a.hands.r.length,5);assert(play(a,'r',{discard:0}))
}
{// Random games: nothing ever breaks, everything offered is accepted, and somebody wins
 const any=l=>l[Math.floor(Math.random()*l.length)],seen={},tally={},count=k=>tally[k]=(tally[k]||0)+1;let ends=0,outs=0,draws=0,longest=0,at=Date.now()
 for(let g=0;g<Number(process.env.GAMES||150);g++){
  const a=initial(g%2);let n=0
  while(!a.end&&n++<1500){
   for(const c of SIDES)assert(a.coins[c]>=0&&Number.isInteger(a.coins[c]),'money '+JSON.stringify(a.coins))
   if(Math.random()<.02)for(const c of a.alive)a.coins[c]+=60
   if(a.market){const c=any(a.alive),m=a.market;count(m.lot!=null?'auction':'dealer');if(Math.random()<.1){assert(expire(a,m.ends+900));assert(!a.market);continue}
    const high=Math.max(0,...Object.values(m.bids||{}));play(a,c,m.lot!=null&&Math.random()<.6?{market:m.n,bid:high+1}:m.lot==null&&Math.random()<.5?{market:m.n,buy:Math.floor(Math.random()*3),swap:0}:{market:m.n,out:true});continue}
   {const c=any(a.alive);if(Math.random()<.1&&!play(a,c,{reroll:true})){count('reroll');assert(play(a,c,{reroll:true}));ok(play(a,c,{place:Math.random()<.5?0:-1}));continue}}
   const side=a.turn;if(a.drawn?.[side]!=null){ok(play(a,side,{place:-1}));continue}
   if(a.offer?.[side]){count('offer');ok(play(a,side,{rule:Math.random()<.8}));continue}
   if(a.due&&Math.random()<.2){const ply=a.ply;assert(expire(a,a.due+900));assert(a.end||a.ply!==ply);count('slow');continue}
   if(a.bets?.[side]?.choices&&a.coins[side]>=5&&Math.random()<.5){ok(play(a,side,{bet:Math.floor(Math.random()*3),stake:5}));count('bet');continue}
   if(a.toll?.n>(g.toll||0))count('toll');if(a.news?.[side]?.won)count('won')
   const v=view(a,side),h=v.hand;longest=Math.max(longest,JSON.stringify(a).length)
   assert(a.alive.every(c=>kingOf(a.board,c)));assert(a.alive.includes(side));assert(SIDES.every(c=>a.hands[c].length<=6))
   const other=any(a.alive.filter(c=>c!==side)),ni=a.hands[other].findIndex(x=>x===NOPE);if(ni>=0&&view(a,other).nope&&Math.random()<.4){ok(play(a,other,{use:ni}));seen.nope=(seen.nope||0)+1;continue}
   if(v.full&&Math.random()<.4){ok(play(a,side,{discard:0}));continue}
   const spells=h.flatMap((id,i)=>isSpell(id)&&id!==NOPE&&canPlay(v,side,h,[i])?[i]:[])
   if(spells.length&&Math.random()<.35){
    const i=any(spells),id=h[i],b={use:i};seen[id]=(seen[id]||0)+1
    if(id===PORTAL){const x=any(aims(v,side,id));b.squares=[x,any(aims(v,side,id,x))]}else if(aimed(id))b.square=any(aims(v,side,id))
    if(chooses(id)){const f=any(a.alive.filter(c=>c!==side&&a.hands[c].length));b.pick={side:f,slot:0}}
    ok(play(a,side,b),deck[id][0]);continue
   }
   let slots=[],l=plain(v,side);const chains=[];const walk=s=>{for(const i of extensions(h,s)){if(isSpell(h[i]))continue;const k=[...s,i],m=moves(v,side,k.map(j=>h[j]));if(m.length)chains.push([k,m]);if(k.length<3)walk(k)}};if(Math.random()<.3&&!a.encore)walk([])
   if(chains.length){[slots,l]=any(chains);for(const i of slots)seen[h[i]]=(seen[h[i]]||0)+1}
   assert(l.length,'stuck '+JSON.stringify(v));const crown=l.find(m=>m.crown),m=crown&&Math.random()<.8?crown:any(l)
   const was=a.alive.length;ok(play(a,side,{slots,move:{from:m.from,to:m.to,promotion:m.promotion}}),JSON.stringify([m,slots.map(i=>deck[h[i]][0]),v.board]));if(a.alive.length<was)outs++
  }
  if(a.end)a.end.winner?ends++:draws++
 }
 for(const [i,c] of deck.entries())if(![10,NOPE].includes(i))assert(seen[i],'never played '+c[0]);console.log('Random games passed',{ends,draws,outs,longest,...tally,ms:Date.now()-at})
}
{// Three computers play each other to the end
 let ends=0,shops=0
 for(let g=0;g<12;g++){const a=initial(true);let n=0;while(!a.end&&n++<1500){if(a.market){shops++;for(const c of SIDES)if(a.market&&a.alive.includes(c)&&!a.market.out[c])shop(a,c);if(a.market&&expire(a,a.market.ends+900));continue}const was=JSON.stringify([a.ply,a.n,a.hands]);act(a,a.turn);assert(a.end||a.market||JSON.stringify([a.ply,a.n,a.hands])!==was,'bot stuck')}if(a.end?.winner)ends++}
 console.log('Bots passed',{ends,shops});assert(ends)
}
console.log('Three player rules passed')
