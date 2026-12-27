import assert from 'node:assert/strict'
import {house,rescue,wrath,WRATH,initial,play,view,eliminate,expire} from './server/trio.mjs'
import {act,shop} from './server/trio-bot.mjs'
house.strip=false
import {SIDES,ALL,moves,plain,aims,usable,canPlay,depth,chooses,kingOf,inCheck,attacked,table,between} from './src/trio.mjs'
import {deck,extensions,isSpell,aimed,loaded,GOLDEN,COIN,YOINK,SABOTAGE,DOUBLE,MIRROR,FROZEN,BOOMERANG,SWAP,FAKE,GHOST,NOPE,PRESIDENT,PORTAL,FRIENDLY,COPYCAT,HOLE,ARMOR,PEEK,REBORN,REDO,EQUALS,PASS,CASTLE} from './src/cards.mjs'
const TRI=await import('./src/trio.mjs'),single=TRI.castable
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
{// Checkmate takes the army with it. Last one standing wins.
 const no={id:2,left:9},net={d11:'rr',b7:'bp',b6:'bp',b8:'bp',a6:'br'},set=(hand,more)=>{const a=T(net,{b:hand},'r',more);a.rule={b:{...no}};return a}
 const a=set([]);ok(go(a,'d11','a11'));assert.deepEqual(a.alive,['r','g']);assert.deepEqual({side:a.out[0].side,why:a.out[0].why,by:a.out[0].by,at:a.out[0].at},{side:'b',why:'mate',by:'r',at:'a7'});assert(!Object.values(a.board).some(p=>p[0]==='b'));assert.equal(a.turn,'g');assert(!a.end)
 eliminate(a,'g','resign');assert.deepEqual(a.end,{winner:'r'})
 // A hole in the way saves him, and nothing else is allowed. Digging it elsewhere is the end.
 for(const save of [true,false]){const c=set([HOLE]);ok(go(c,'d11','a11'));assert.equal(c.turn,'b');assert(inCheck(c,'b')&&!plain(c,'b').length&&rescue(c,'b'));assert(go(c,'b8','c8'));ok(use(c,HOLE,{square:save?'a9':'e5'}));assert.equal(c.alive.includes('b'),save);assert.equal(c.turn,save?'b':'g')}
 // A king in check is never taken, not even by the third at the table.
 const c=T({a11:'rq',c9:'gb'},{},'g');assert(inCheck(c,'b'));assert(!to(c).some(m=>m.endsWith('a7')));assert(!to({...c,turn:'r'}).some(m=>m.endsWith('a7')))
}
{// Cards that lend steps, stacks and Boomerangs
 assert(to(T({f5:'rr'}),[0]).includes('f5h7'));assert(to(T({f5:'rr'}),[2]).includes('f5g7'));assert(to(T({f5:'rb'}),[3]).includes('f5f9'));assert(to(T({}),[EQUALS]).includes('h1h9'))
 assert(to(T({f5:'rn'}),[4,3]).includes('f5f9'));assert(!to(T({f5:'rr',g7:'bk'}),[2]).includes('f5g7'))
 let a=T({f5:'rr',g7:'bn'},{r:[2,BOOMERANG]});ok(go(a,'f5','g7',[0,1]));assert.equal(a.board.f5,'rr');assert(!a.board.g7)
 a=T({f5:'rr',f9:'bn',j5:'gn'},{r:[DOUBLE,BOOMERANG]});ok(go(a,'f5','f9',[0,1]));assert.equal(a.turn,'r');assert(a.encore);assert(go(a,'h1','h2'));ok(go(a,'f5','j5'));assert.equal(a.board.f5,'rr');assert.equal(a.turn,'b');assert(!a.board.f9&&!a.board.j5)
 assert.deepEqual(to(T({d2:'rp'}),[DOUBLE,DOUBLE]),['d2d6']);assert.deepEqual(to(T({b5:'bp'},{},'b'),[DOUBLE]),['b5e5'])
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
{// Lightning: up the column for red, along the row for the two at the sides, never past the first enemy
 const hit=(b,t)=>aims(T(b,{},t),t,38).sort().join();assert.equal(hit({d5:'bn',d8:'gr',e4:'rp',e9:'gb'},'r'),'d5,e9');assert.equal(hit({d5:'rn',g5:'gr',i6:'gn'},'b'),'d5,i6,k2');assert.equal(hit({d5:'rn',g5:'br',i6:'bn'},'g'),'g5,i6,k2')
}
{// A full hand at the dealer: bought at once, swapped after
 const m=()=>({n:5,ends:Date.now()+9000,out:{},cards:[{id:6,price:30},{id:5,price:20}]}),make=()=>{const a=T({},{r:[1,2,3,4,0]});a.coins={r:90,b:90,g:90};a.market=m();return a},say=(a,c,b)=>play(a,c,{...b,market:5})
 let a=make();ok(say(a,'r',{buy:0}));assert(say(a,'b',{buy:0}));assert.equal(a.hands.r.length,5);ok(say(a,'r',{swap:1}));assert.deepEqual(a.hands.r,[1,3,4,0,6]);assert.equal(a.coins.r,70)
 a=make();ok(say(a,'r',{buy:0}));for(const c of SIDES)ok(say(a,c,{out:true}));assert(!a.market);assert.equal(view(a,'r').drawn,6)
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
{// A full hand may trade a card. A trapped king with a full hand gets that one chance, and is mated if it brings nothing
 let a=T({},{r:[1,2,3,4,5]});a.full=true;ok(play(a,'r',{discard:2}));assert.equal(a.hands.r.length,5);assert(play(a,'r',{discard:0}))
 let out=0;for(let i=0;i<60;i++){a=T({h11:'br',g11:'gr',i11:'gr'},{r:[COIN,COIN,COIN,COIN,COIN]});assert(inCheck(a,'r'));assert.equal(plain(a,'r').length,0);a.full=true;ok(play(a,'r',{discard:2}));if(!a.alive.includes('r'))out++;else assert(rescue(a,'r'))}assert(out>5&&out<58,out)
}
{// The same rules as at the small table: burn or pay, one frozen piece at a time, no coin out of a check, and two of a kind in one hand
 let a=T({},{r:[1,2,3,4,5]});a.full=true;assert.equal(play(a,'r',{skip:true}),'Not enough bishoops');a.coins={r:70,b:0,g:0};assert.equal(play(a,'r',{slots:[],move:{from:'h1',to:'h2'}}),'Sacrifice a card');ok(play(a,'r',{skip:true}));assert.equal(a.coins.r,50);assert.equal(a.hands.r.length,5);assert.equal(view(a,'r').skipPrice,40);assert(play(a,'r',{skip:true}));ok(go(a,'h1','h2'))
 a=T({c7:'br',l7:'gr'},{r:[FROZEN,FROZEN]});ok(play(a,'r',{use:0,square:'c7'}));assert(!usable(a,'r',FROZEN));assert(play(a,'r',{use:0,square:'l7'}))
 a=T({h5:'gr'},{r:[COIN]});assert(inCheck(a,'r'));assert(!usable(a,'r',COIN))
 let twice=0;for(let i=0;i<300;i++){const h=initial(false).hands.r;if(h.some((c,k)=>c>7&&c!==DOUBLE&&h.indexOf(c)<k))twice++}assert(twice>0)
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
   if(v.full){assert(play(a,side,{slots:[],move:{}}));if(a.coins[side]>=v.skipPrice&&Math.random()<.5){ok(play(a,side,{skip:true}));count('kept')}else ok(play(a,side,{discard:0}));continue}
   const spells=h.flatMap((id,i)=>isSpell(id)&&id!==NOPE&&canPlay(v,side,h,[i])?[i]:[])
   if(spells.length&&Math.random()<.35){
    const i=any(spells),id=h[i],b={use:i};seen[id]=(seen[id]||0)+1
    if([PORTAL,39,42].includes(id)){const x=any(aims(v,side,id));b.squares=[x,any(aims(v,side,id,x))]}else if(aimed(id))b.square=any(aims(v,side,id));if(id===44)b.piece=(v.lost?.[side]||"")[0]
    if(chooses(id)){const f=any(a.alive.filter(c=>c!==side&&a.hands[c].length));b.pick={side:f,slot:0}}
    // Some cards are only good as one half of a pair right now.
    if(!single(v,side,[id])||aimed(id)&&!b.square&&!b.squares?.[0])continue
    ok(play(a,side,b),deck[id][0]);continue
   }
   let slots=[],l=plain(v,side);const chains=[];const walk=s=>{for(const i of extensions(h,s)){if(isSpell(h[i]))continue;const k=[...s,i],m=moves(v,side,k.map(j=>h[j]));if(m.length)chains.push([k,m]);if(k.length<3)walk(k)}};if(Math.random()<.3&&!a.encore)walk([])
   if(chains.length){[slots,l]=any(chains);for(const i of slots)seen[h[i]]=(seen[h[i]]||0)+1}
   if(!l.length){const o=rescue(a,side);if(o){seen.saved=(seen.saved||0)+1;ok(play(a,side,o));continue}assert(v.full,'stuck '+JSON.stringify(v));ok(play(a,side,{discard:0}));continue}
   const near=l.map(m=>({m,n:Math.random()<.5?0:plain({...a,board:TRI.resolve(v.board,m),rule:undefined,encore:undefined},a.alive.find(c=>c!==side)).length})).sort((x,y)=>x.n-y.n),m=near[0].m
   const was=a.alive.length;ok(play(a,side,{slots,move:{from:m.from,to:m.to,promotion:m.promotion}}),JSON.stringify([m,slots.map(i=>deck[h[i]][0]),v.board]));if(a.alive.length<was)outs++
  }
  if(a.end)a.end.winner?ends++:draws++
 }
 for(const [i,c] of deck.entries())if(![10,40,NOPE].includes(i))assert(seen[i],'never played '+c[0]);console.log('Random games passed',{ends,draws,outs,longest,...tally,ms:Date.now()-at})
}
{// The new pack: cards, pairs and rules
 const C=await import('./src/cards.mjs'),TR=await import('./src/trio.mjs'),{SNIPER,SHRINK,DECOY,YEET,BOMB,GHOST,COPY,WHEEL,POTATO,BLIND,OPENED,TIMER}=C
 const cast=(a,ids,more,side=a.turn)=>{const h=a.hands[side].map(C.look),sl=[];for(const id of [ids].flat())sl.push(h.findIndex((v,i)=>v===id&&!sl.includes(i)));return play(a,side,{use:sl[0],...(sl.length>1?{boost:sl.slice(1)}:{}),...more})}
 const calm=a=>{for(const c of SIDES)a.hands[c]=[];delete a.full}
 let a=T({f5:'rb',h7:'gn'},{r:[SNIPER]});ok(go(a,'f5','h7',[0]));assert.equal(a.board.f5,'rb');assert(!a.board.h7);assert(a.last.snipe)
 a=T({f5:'rr'},{r:[YEET]});ok(go(a,'f5','i8',[0]));assert.equal(a.board.i8,'rr');a=T({f5:'rr',g6:'bp',h7:'gn'},{r:[YEET,BOOMERANG]});ok(go(a,'f5','h7',[0,1]));assert.equal(a.board.f5,'rr');assert(!a.board.h7)
 a=T({d2:'rp'},{r:[DOUBLE]});assert.deepEqual(to(a,[DOUBLE]),['d2d5']);a=T({d3:'rp'},{r:[DOUBLE]});assert.deepEqual(to(a,[DOUBLE]),['d3d5'])
 a=T({e9:'bq'},{r:[SHRINK]});ok(cast(a,SHRINK,{square:'e9'}));assert.equal(a.board.e9,'br')
 a=T({e9:'br',e2:'rp'},{r:[DECOY]});ok(cast(a,DECOY,{square:'e4'}));assert.equal(view(a,'b').cast.id,-1);assert(!to(a).includes('e4e9'));ok(go(a,'h1','h2'));calm(a);assert.deepEqual(view(a,'b').duds,['e4']);ok(go(a,'e9','e4'));assert(a.last.decoy);assert.equal(a.decoys.length,0)
 a=T({e9:'br',e2:'rp'},{r:[DECOY,BOMB]});ok(cast(a,[DECOY,BOMB],{square:'e4'}));ok(go(a,'h1','h2'));calm(a);ok(go(a,'e9','e4'));assert(!a.board.e4,'trap')
 a=T({e6:'rq'},{r:[DECOY,GHOST]});ok(cast(a,[DECOY,GHOST],{square:'e5'}));for(const c of ['b','g']){assert.equal(view(a,c).board.e6,'rq');assert(!view(a,c).board.e5)}
 a=T({e9:'bn'},{r:[BOMB]});assert(cast(a,BOMB,{square:'e9'}),'pawns only');a=T({e9:'bp',f9:'gn',f8:'rp'},{r:[BOMB]});ok(cast(a,BOMB,{square:'e9'}));for(let i=0;i<3;i++){assert.equal(a.bombs[0].fuse,3-i);ok(go(a,...(i%2?['h2','h1']:['h1','h2'])));calm(a);ok(go(a,...(i%2?['a8','a7']:['a7','a8'])));calm(a);if(i<2){ok(go(a,...(i%2?['n9','n8']:['n8','n9'])));calm(a)}}assert(!a.board.e9&&!a.board.f9&&!a.board.f8)
 a=T({e5:'rp',e7:'bp',f7:'gp'},{r:[BOMB,YEET]});ok(cast(a,[BOMB,YEET],{square:'e7'}));assert(!a.board.e7&&!a.board.f7);assert.equal(a.board.e5,'rp')
 a=T({},{r:[YOINK,FAKE],b:[1,2]});ok(cast(a,[YOINK,FAKE],{pick:{side:'b',slot:0}}));assert.deepEqual(a.hands.b,[101,2]);assert.equal(view(a,'b').cast.id,-1);assert.equal(view(a,'g').cast.foe,undefined)
 a=T({},{r:[COIN,COIN,DOUBLE]});ok(cast(a,[COIN,COIN,DOUBLE]));for(const m of [['h1','h2'],['h2','h3'],['h3','h2']]){assert.equal(a.turn,'r');ok(go(a,...m))}assert.equal(a.turn,'b')
 for(let k=0,n=0;k<80&&n<3;k++){a=T({},{r:[COIN,COIN]});ok(cast(a,[COIN,COIN]));if(a.cast.coins)continue;n++;calm(a);ok(go(a,'a7','a8'));calm(a);ok(go(a,'n8','n9'));assert.equal(a.turn,'b','red sleeps')}
 a=T({f8:'rn'},{r:[HOLE,HOLE]});ok(cast(a,[HOLE,HOLE],{square:'e5'}));assert.equal(a.holes.length,4)
 a=T({d2:'rr',d4:'rn'},{r:[FRIENDLY,REBORN]});ok(go(a,'d2','d4',[0,1]));assert.equal(a.board.d4,'rr');assert.equal(a.board.d2,'rn')
 a=T({c7:'bn'},{},'r',{rule:{b:{id:COPY,left:5}}});ok(go(a,'h1','h2'));assert(moves(a,'b').every(m=>a.board[m.from]==='bk'))
 a=T({f5:'rr'},{},'g',{rule:{r:{id:WHEEL,left:5}},hands:{r:[],b:[],g:[]}});ok(go(a,'n8','n9'));assert(a.rule.r.picks.length);assert(moves(a,'r').every(m=>a.rule.r.picks.includes(m.from)))
 // Blind: he sees the table as he left it, and stumbles into the truth
 a=initial();a.rule={r:{id:BLIND,left:5,turns:2}};ok(go(a,'h2','h4'));a.rule.r.turns=2;ok(go(a,'b7','d7'));ok(go(a,'m8','k8'));assert.equal(view(a,'r').board.b7,'bp');assert(!view(a,'r').board.d7);assert.equal(view(a,'r').last,null);ok(go(a,'h4','h5'));assert.equal(view(a,'r').board.d7,'bp')
 a=initial();a.offer={r:{id:OPENED}};ok(play(a,'r',{rule:true}));assert(view(a,'b').leak.r.id!=null);assert(!view(a,'r').leak.r)
 a=initial();a.offer={r:{id:POTATO,square:'d1',piece:'r'}};ok(play(a,'r',{rule:true}));assert.equal(view(a,'r').bombs.length,1);assert.equal(view(a,'b').bombs.length,0)
 // Whatever a client would allow, the server takes
 const any=l=>l[Math.floor(Math.random()*l.length)],seen={};let ends=0;const pack=[SNIPER,SHRINK,DECOY,YEET,BOMB,BOMB,DECOY,GHOST,FAKE,YOINK,COIN,COIN,DOUBLE,REBORN,PORTAL,HOLE,HOLE,SWAP,FRIENDLY,PRESIDENT,TIMER,ARMOR,BOOMERANG]
 for(let g=0;g<Number(process.env.PACK||40);g++){
  const a=initial(true,[undefined,'duo','boss'][g%3]);let n=0
  while(!a.end&&n++<260){
   const c=a.turn;if(a.market){expire(a,a.market.ends+900);continue}
   for(const x of a.alive)if(a.hands[x].length<4&&Math.random()<.5)a.hands[x].push(any(pack))
   if(a.drawn?.[c]!=null){ok(play(a,c,{place:-1}));continue}
   if(a.offer?.[c]){seen['r'+a.offer[c].id]=1;ok(play(a,c,{rule:true}));continue}
   if(a.full){ok(play(a,c,{discard:0}));continue}
   const v=JSON.parse(JSON.stringify(view(a,c)));for(const x of SIDES)view(a,x);assert(a.alive.every(x=>kingOf(a.board,x)))
   const sets=[],walk=l=>{for(const i of extensions(v.hand,l)){const k=[...l,i];if(k.length>3)continue;if(canPlay(v,c,v.hand,k))sets.push(k);walk(k)}};if(!v.encore)walk([])
   const pick=any(sets),ids=pick?.map(i=>v.hand[i]);let e,label='move'
   if(pick&&Math.random()<.6){
    const d=C.duo(ids),main=d?pick.find(i=>v.hand[i]===d[0]):pick[0];label=ids.map(i=>deck[i][0]).sort().join('+')
    if(d||ids.length===1&&isSpell(ids[0])){
     if(!TR.castable(v,c,ids))continue
     const id=v.hand[main],rest=pick.filter(i=>i!==main),order=[id,...rest.map(i=>v.hand[i])],b={use:main,...(rest.length?{boost:rest}:{})};if(id===NOPE)continue
     if(ids.includes(44))b.piece=(v.lost[c]||'')[0]
     if([PORTAL,39,42].includes(id)){const x=any(aims(v,c,id));if(!x)continue;b.squares=[x,any(aims(v,c,id,x))]}else if(aimed(id)){const l=TR.targets(v,c,order);if(!l.length)continue;b.square=any(l)}
     if(chooses(id)){const f=any(a.alive.filter(x=>!TR.kin(x,c)&&a.hands[x].length>(label==='Fake Card+Fake Card'?1:0)));if(!f)continue;b.pick={side:f,slot:0}}
     e=play(a,c,b)
    }else{const l=moves(v,c,ids);if(!l.length)continue;const m=any(l);e=play(a,c,{slots:pick,move:{from:m.from,to:m.to,promotion:m.promotion}})}
   }else{const l=plain(v,c);if(!l.length)break;const m=any(l);e=play(a,c,{slots:[],move:{from:m.from,to:m.to,promotion:m.promotion}})}
   if(a.mode==='boss'&&c==='r'&&n%9===0&&!a.end&&!a.market&&a.turn==='r'&&!a.bonus)wrath(a,any(WRATH))
   assert(e===undefined||(a.ghosts||[]).length,label+' refused: '+e+' '+JSON.stringify([ids,v.board,v.duds,a.rule?.[c]]));seen[label]=(seen[label]||0)+1
   for(const d of a.decoys||[])assert.equal(a.board[d.square]?.[0],d.side,label+' lost a decoy')
  }
  if(a.end)ends++
 }
 console.log('New pack passed',{ends,rules:Object.keys(seen).filter(k=>/^r\d/.test(k)).length,missing:[...C.DUOS,...C.MOVES].map(d=>d.map(i=>deck[i][0]).sort().join('+')).filter(k=>!seen[k])})
}
{// Three computers play each other to the end
 let ends=0,shops=0
 for(let g=0;g<12;g++){const a=initial(true);let n=0;while(!a.end&&n++<1500){if(a.market){shops++;for(const c of SIDES)if(a.market&&a.alive.includes(c)&&!a.market.out[c])shop(a,c);if(a.market&&expire(a,a.market.ends+900));continue}const was=JSON.stringify([a.ply,a.n,a.hands]);act(a,a.turn);assert(a.end||a.market||JSON.stringify([a.ply,a.n,a.hands])!==was,'bot stuck')}if(a.end?.winner)ends++}
 console.log('Bots passed',{ends,shops});assert(ends)
}
console.log('Three player rules passed')
