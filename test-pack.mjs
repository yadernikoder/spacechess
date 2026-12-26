import assert from 'node:assert/strict'
import {initial,playArc,publicArc,context,actor,expire,house} from './server/arcana.mjs'
import * as C from './src/cards.mjs'
import {Chess} from './chess.js'
house.shop=false;house.judge=house.strip=false
const {SNIPER,SHRINK,DECOY,YEET,BOMB,GHOST,FAKE,YOINK,COIN,DOUBLE,REBORN,PORTAL,HOLE,SWAP,FRIENDLY,PRESIDENT,TIMER,ARMOR,BOOMERANG,COPY,WHEEL,POTATO,NOPE,REDO,options,situation,load,look,deck}=C
const ok=(e,w)=>assert.equal(e,undefined,w)
const T=(fen,w=[],b=[],more={})=>({arc:{...initial(true),fen:fen||new Chess().fen(),hands:{w,b},discard:false,...more},moves:(fen||' w ').includes(' b ')?['--']:[]})
const use=(s,c,ids,more)=>{const h=s.arc.hands[c].map(look),slots=[];for(const id of [ids].flat())slots.push(h.findIndex((v,i)=>v===id&&!slots.includes(i)));return playArc(s,c,{use:slots[0],...(slots.length>1?{boost:slots.slice(1)}:{}),...more})}
const go=(s,c,from,to,ids=[],promotion)=>{const h=s.arc.hands[c].map(look),slots=[];for(const id of ids)slots.push(h.findIndex((v,i)=>v===id&&!slots.includes(i)));return playArc(s,c,{slots,move:{from,to,promotion}})}
const at=(s,q)=>{const p=new Chess(s.arc.fen,{skipValidation:true}).get(q);return p?p.color+p.type:null},no=s=>{s.arc.hands.b=[];s.arc.hands.w=[];s.arc.discard=false;delete s.arc.burner}
let s
{// Sniper and Yeet
 s=T('4k3/8/6p1/8/8/3B4/8/4K3 w - - 0 1',[SNIPER]);assert(go(s,'w','d3','e4',[SNIPER]));ok(go(s,'w','d3','g6',[SNIPER]));assert.equal(at(s,'d3'),'wb');assert.equal(at(s,'g6'),null);assert(s.arc.last.snipe)
 s=T('4k3/8/6p1/8/4P3/3B4/8/4K3 w - - 0 1',[SNIPER]);assert(go(s,'w','d3','g6',[SNIPER]),'blocked')
 s=T('4k3/8/8/8/8/8/PP6/R3K3 w - - 0 1',[YEET]);ok(go(s,'w','a1','a4',[YEET]));assert.equal(at(s,'a4'),'wr');s=T(null,[YEET]);assert(go(s,'w','e1','e3',[YEET]),'no king');assert(go(s,'w','a2','a8',[YEET]))
 s=T('4k3/8/8/2p5/8/8/8/R3K3 w - - 0 1',[YEET,BOOMERANG]);assert(go(s,'w','a1','c3',[YEET,BOOMERANG]));s=T('4k3/8/8/8/8/2p5/8/R3K3 w - - 0 1',[YEET,BOOMERANG]);ok(go(s,'w','a1','c3',[YEET,BOOMERANG]));assert.equal(at(s,'a1'),'wr');assert.equal(at(s,'c3'),null)
}
{// Double: three from home, two from anywhere else, four for a pair
 s=T(null,[DOUBLE]);assert(go(s,'w','e2','e4',[DOUBLE]));ok(go(s,'w','e2','e5',[DOUBLE]));s=T('4k3/8/8/8/8/4P3/8/4K3 w - - 0 1',[DOUBLE]);ok(go(s,'w','e3','e5',[DOUBLE]));s=T(null,[DOUBLE,DOUBLE]);ok(go(s,'w','e2','e6',[DOUBLE,DOUBLE]))
}
{// Shrink Ray
 s=T('3qk3/8/8/8/8/8/8/4K3 w - - 0 1',Array(3).fill(SHRINK));for(const t of ['br','bb','bn']){ok(use(s,'w',SHRINK,{square:'d8'}));assert.equal(at(s,'d8'),t)}
 s=T('4k3/8/8/3n4/8/8/8/4K3 w - - 0 1',[SHRINK,YOINK],[1,2]);ok(use(s,'w',SHRINK,{square:'d5'}));assert.equal(at(s,'d5'),'bp');ok(use(s,'w',YOINK,{pick:0}));assert.equal(s.arc.hands.w.length,2)
}
{// Whoever stands behind one of his own is safe from it
 s=T(null,[SHRINK]);for(const q of ['d8','a8','c8','b8'])assert(use(s,'w',SHRINK,{square:q}));s=T('3qk3/8/8/3n4/3P4/8/8/4K3 w - - 0 1',[SHRINK]);assert(use(s,'w',SHRINK,{square:'d8'}));ok(use(s,'w',SHRINK,{square:'d5'}));assert.equal(at(s,'d5'),'bp')
 s=T('4k3/8/8/8/3N4/8/3Q4/4K3 b - - 0 1',[],[SHRINK]);assert(use(s,'b',SHRINK,{square:'d2'}));ok(use(s,'b',SHRINK,{square:'d4'}))
}
{// An unseen piece in front of the only target shows itself, and the card stays
 s=T('4k3/8/8/3r4/3p4/8/8/4K3 w - - 0 1',[SHRINK],[],{ghost:{square:'d4',side:'b',left:2}});ok(use(s,'w',SHRINK,{square:'d5'}));assert(!s.arc.ghost);assert.equal(at(s,'d5'),'br');assert.deepEqual(s.arc.hands.w,[SHRINK])
}
{// The fake queen blocks, walks, but bites nobody and checks nobody
 s=T('4k3/8/8/8/8/8/P7/K7 w - - 0 1',[DECOY]);assert(use(s,'w',DECOY,{square:'e6'}));ok(use(s,'w',DECOY,{square:'e4'}));assert.equal(at(s,'e4'),'wq');const v=publicArc(s,'b');assert.equal(v.cast.id,-1);assert.equal(v.cast.square,undefined)
 ok(go(s,'w','a2','a3'));no(s);assert(!load(s.arc.fen,Object.assign([],{duds:['e4']})).inCheck());ok(go(s,'b','e8','e7'));no(s);ok(go(s,'w','e4','e5'));assert.deepEqual(s.arc.decoys.map(d=>d.square),['e5']);no(s);ok(go(s,'b','e7','d7'));no(s);assert(go(s,'w','e5','d7'))
 s=T('4k3/8/8/3r4/3P4/8/8/K7 w - - 0 1',[DECOY]);ok(use(s,'w',DECOY,{square:'d3'}));ok(go(s,'w','a1','b1'));no(s);ok(go(s,'b','d5','d4'));no(s);ok(go(s,'w','b1','c1'));no(s);ok(go(s,'b','d4','d3'));assert(s.arc.last.decoy);assert.equal(s.arc.decoys.length,0)
 // The trap
 s=T('4k3/8/8/3r4/8/8/2N5/K7 w - - 0 1',[DECOY,BOMB]);ok(use(s,'w',[DECOY,BOMB],{square:'d3'}));ok(go(s,'w','a1','b1'));no(s);ok(go(s,'b','d5','d3'));assert.equal(at(s,'d3'),null);assert.equal(at(s,'c2'),null);assert(s.arc.boom)
 // Hidden queen beside her double
 s=T('4k3/8/8/8/3Q4/8/8/K7 w - - 0 1',[DECOY,GHOST]);ok(use(s,'w',[DECOY,GHOST],{square:'c4'}));const f=publicArc(s,'b').fen;assert(f.includes('3Q4'),f);assert.equal(at(s,'c4'),'wq');assert.equal(s.arc.decoys[0].square,'d4')
 s=T('4k3/8/8/8/3Q4/8/8/K7 w - - 0 1',[DECOY,SWAP]);ok(use(s,'w',[DECOY,SWAP],{square:'h2'}));assert.equal(s.arc.decoys[0].square,'d4');assert.equal(at(s,'h2'),'wq')
 s=T(null,[DECOY,DECOY]);ok(use(s,'w',[DECOY,DECOY],{square:'e4'}));assert.equal(s.arc.decoys.length,2)
 s=T('4k3/8/8/8/8/8/r7/K6r w - - 0 1',[PRESIDENT,DECOY],[],{decoys:[{square:'d3',side:'w'}],fen:'4k3/8/8/8/8/3Q4/8/K6r w - - 0 1'});ok(go(s,'w','a1','d3',[PRESIDENT,DECOY]));assert.equal(at(s,'a1'),'wq');assert.equal(at(s,'d3'),'wk');assert.equal(s.arc.decoys[0].square,'a1')
}
{// Bombs
 s=T('4k3/8/8/3n4/8/8/8/K7 w - - 0 1',[BOMB]);assert(use(s,'w',BOMB,{square:'d5'}),'pawns only');s=T('4k3/8/8/2ppp3/8/8/8/K7 w - - 0 1',[BOMB]);ok(use(s,'w',BOMB,{square:'d5'}));let k=['a1','b1'];for(let i=0;i<3;i++){ok(go(s,'w',...k));k.reverse();no(s);assert.equal(publicArc(s,'b').bombs[0].fuse,3-i);ok(go(s,'b',...(i%2?['e7','e8']:['e8','e7'])));no(s)}
 assert.equal(at(s,'c5'),null);assert.equal(at(s,'e5'),null);assert.equal(at(s,'e7'),'bk')
 s=T('4k3/8/8/3p4/8/8/8/K7 w - - 0 1',[BOMB]);ok(use(s,'w',BOMB,{square:'d5'}));ok(go(s,'w','a1','b1'));no(s);ok(go(s,'b','d5','d4'));assert.equal(s.arc.bombs[0].square,'d4','it rides along')
 s=T('4k3/8/8/1pp5/8/1N6/8/K7 w - - 0 1',[BOMB,YEET]);assert(use(s,'w',[BOMB,YEET],{square:'h8'}));ok(use(s,'w',[BOMB,YEET],{square:'b5'}));assert.equal(at(s,'b5'),null);assert.equal(at(s,'c5'),null);assert.equal(at(s,'b3'),'wn')
 s=T('4k3/8/8/8/3N4/8/8/K7 w - - 0 1',[GHOST,BOMB]);ok(use(s,'w',[GHOST,BOMB],{square:'d4'}));assert.equal(publicArc(s,'b').bombs.length,0);assert.equal(publicArc(s,'w').bombs.length,1);assert.equal(publicArc(s,'b').cast.id,-1)
 s=T(null,[PORTAL,BOMB]);ok(use(s,'w',[PORTAL,BOMB],{squares:['a3','a6']}));ok(go(s,'w','e2','e4'));no(s);ok(go(s,'b','e7','e5'));no(s);ok(go(s,'w','d2','d4'));no(s);ok(go(s,'b','d7','d5'));assert.equal(at(s,'a7'),null);assert.equal(at(s,'b7'),null)
}
{// Hands and coins
 s=T(null,[YOINK,FAKE],[2,3]);ok(use(s,'w',[YOINK,FAKE],{pick:1}));assert.deepEqual(s.arc.hands.b,[2,103]);assert.deepEqual(s.arc.hands.w,[3]);const v=publicArc(s,'b');assert.deepEqual(v.hand,[2,3]);assert.equal(v.cast.id,-1);assert(!JSON.stringify(v).includes('103'))
 s=T(null,[FAKE,FAKE],[2,3,4]);ok(use(s,'w',[FAKE,FAKE]));assert.equal(s.arc.hands.b.filter(x=>x>99).length,2)
 s=T(null,[COIN,COIN,DOUBLE]);ok(use(s,'w',[COIN,COIN,DOUBLE]));assert.equal(publicArc(s,'w').extra,2);for(const m of [['e2','e4'],['d2','d4'],['c2','c4']]){assert.equal(actor(s.arc),'w');ok(go(s,'w',...m))}assert.equal(actor(s.arc),'b')
 let two=0,none=0;for(let i=0;i<60;i++){s=T(null,[COIN,COIN]);ok(use(s,'w',[COIN,COIN]));if(s.arc.cast.coins===2)two++;if(s.arc.cast.coins===0){none++;assert.equal(actor(s.arc),'b');no(s);ok(go(s,'b','e7','e5'));assert.equal(actor(s.arc),'b');no(s);ok(go(s,'b','d7','d5'));assert.equal(actor(s.arc),'w')}}assert(two&&none)
}
{// Holes, graves, armor
 s=T(null,[HOLE,HOLE]);ok(use(s,'w',[HOLE,HOLE],{square:'d4'}));assert.deepEqual(s.arc.holes.map(h=>h.square),['d4','e4','d5','e5'])
 s=T('4k3/8/8/8/8/8/8/K7 w - - 0 1',[REBORN,DOUBLE],[],{fallen:{w:'c3'}});ok(use(s,'w',[REBORN,DOUBLE],{square:'c3'}));assert.equal(at(s,'c3'),'wr')
 s=T('4k3/8/8/8/8/8/8/K7 w - - 0 1',[REBORN,PORTAL],[],{fallen:{w:'c7'}});ok(use(s,'w',[REBORN,PORTAL],{square:'g4'}));assert.equal(at(s,'g4'),'wp')
 s=T('4k3/8/8/8/8/R1N5/8/K7 w - - 0 1',[FRIENDLY,REBORN]);ok(go(s,'w','a3','c3',[FRIENDLY,REBORN]));assert.equal(at(s,'c3'),'wr');assert.equal(at(s,'a3'),'wn');assert.equal(s.arc.hands.w.length,2)
 s=T('4k3/8/8/8/8/R1N5/8/K7 w - - 0 1',[ARMOR,SWAP]);ok(use(s,'w',ARMOR,{square:'a3'}));ok(go(s,'w','a3','c3',[SWAP]));assert.deepEqual([s.arc.armor.square,s.arc.armor.twin],['a3','c3'])
 s=T(null,[TIMER,GHOST]);ok(use(s,'w',TIMER));ok(use(s,'w',GHOST,{square:'b1'}));assert.equal(s.arc.ghost.left,5)
}
{// Rules: homework, the wheel, and a potato that takes the neighbours
 s=T(null,[],[],{rule:{b:{id:COPY,left:5}}});ok(go(s,'w','g1','f3'));no(s);assert(go(s,'b','e7','e5'));ok(go(s,'b','g8','f6'))
 s=T(null,[],[],{rule:{b:{id:WHEEL,left:5}}});ok(go(s,'w','e2','e4'));no(s);const {picks}=s.arc.rule.b;assert.equal(picks.length,3);const now=situation(load(s.arc.fen),[],context(s.arc));assert(options(load(s.arc.fen),null,now).every(m=>picks.includes(m.from)))
 s=T('4k3/8/8/8/8/1P6/P6P/R3K3 w - - 0 1',[],[],{rule:{w:{id:POTATO,left:5,square:'a2',piece:'p',fuse:1}}});ok(go(s,'w','h2','h3'));assert.equal(at(s,'a2'),null);assert.equal(at(s,'a1'),null);assert.equal(at(s,'b3'),null);assert.equal(at(s,'h3'),'wp')
}
{// In the dark for his next two moves, alone or as half of a double
 for(const also of [undefined,{id:COPY}]){
  s=T(null);s.arc.offer={w:{id:C.BLIND,...(also?{also}:{})}};ok(playArc(s,'w',{rule:true}));no(s);const seen=[]
  for(const [w,b] of [[['b1','c3'],['b8','c6']],[['c3','b1'],['c6','b8']],[['b1','c3'],['b8','c6']],[['c3','b1'],['c6','b8']]]){seen.push(!!publicArc(s,'w').dim);ok(go(s,'w',...w));no(s);ok(go(s,'b',...b));no(s)}
  assert.deepEqual(seen,[false,true,true,false]);if(also)assert.equal(s.arc.rule.w.left,1)
 }
}
{// Going back brings the fakes back to where they were
 s=T(null,[DECOY,REDO],[]);ok(use(s,'w',DECOY,{square:'e4'}));ok(go(s,'w','e4','e5'));s.arc.hands.b=[];s.arc.discard=false;ok(go(s,'b','a7','a6'));s.arc.hands.w=[REDO];s.arc.discard=false;ok(use(s,'w',REDO));assert.equal(at(s,'e4'),'wq');assert.deepEqual(s.arc.decoys.map(d=>d.square),['e4'])
}
{// Random games, every new card and pair, played by whatever the client would allow
 const any=l=>l[Math.floor(Math.random()*l.length)],seen={},tell=k=>seen[k]=(seen[k]||0)+1;let ends=0,booms=0;const t0=Date.now()
 for(let g=0;g<(process.env.GAMES||60);g++){
  const s={arc:initial(true,g%3===0,g%6===0),moves:[]};let n=0,trail=[]
  while(!s.end&&n++<160){
   const a=s.arc,c=actor(a);if(a.market){expire(s,a.market.ends+900);continue}
   for(const x of 'wb')if(a.hands[x].length<4&&Math.random()<.5)a.hands[x].push(any([SNIPER,SHRINK,DECOY,YEET,BOMB,BOMB,DECOY,GHOST,FAKE,YOINK,COIN,COIN,DOUBLE,REBORN,PORTAL,HOLE,HOLE,SWAP,FRIENDLY,PRESIDENT,TIMER,ARMOR,BOOMERANG]))
   const v=publicArc(s,c);for(const x of 'wb')publicArc(s,x)
   if(v.drawn!=null){ok(playArc(s,c,{place:-1}));continue}
   if(v.offer){ok(playArc(s,c,{rule:true}));tell('r'+v.offer.id);continue}
   if(a.discard){ok(playArc(s,c,{discard:0}));continue}
   const walls=Object.assign([...(v.pits||[])],{duds:v.duds}),b=load(v.fen,walls),now=situation(b,v.hand,v),kings=b.board().flat().filter(p=>p?.type==='k').length;assert(kings===2&&/k/.test(a.fen.split(' ')[0])&&/K/.test(a.fen.split(' ')[0]),v.fen+' '+trail.slice(-3).join(' | '))
   const sets=[];const walk=l=>{for(const i of C.extensions(v.hand,l)){const k=[...l,i];if(k.length>3)continue;if(C.canPlay(b,v.hand,k,now))sets.push(k);walk(k)}};if(!v.encore)walk([])
   const pick=any(sets),ids=pick?.map(i=>v.hand[i]);let e,label
   if(pick&&Math.random()<.6){
    const d=C.duo(ids),main=d?pick.find(i=>v.hand[i]===d[0]):pick[0],cast=d||ids.length===1&&C.isSpell(ids[0])
    if(cast){
     if(!C.castable(b,ids,now))continue
     const id=v.hand[main],rest=pick.filter(i=>i!==main),order=[id,...rest.map(i=>v.hand[i])],body={use:main,...(rest.length?{boost:rest}:{})};if(id===NOPE)continue;label=order.map(i=>deck[i][0]).join('+')
     if(C.spans(id)){const x=any(C.aims(b,id,now));if(!x)continue;body.squares=[x,any(C.aims(b,id,now,x))]}else if(C.aimed(id)){const l=C.targets(b,order,now);if(!l.length)continue;body.square=any(l)}
     if(C.reaches(id))body.pick=Math.floor(Math.random()*v.rival)
     e=playArc(s,c,body)
    }else{const l=options(b,ids,now);if(!l.length)continue;const m=any(l);label=ids.map(i=>deck[i][0]).join('+');e=playArc(s,c,{slots:pick,move:{from:m.from,to:m.to,promotion:m.promotion}})}
   }else{const l=options(b,null,now);if(!l.length){const x=sets[0];if(!x){assert(v.hand.length||a.ghost,'nothing to do '+v.fen);break}continue}const m=any(l);label='move';e=playArc(s,c,{slots:[],move:{from:m.from,to:m.to,promotion:m.promotion}})}
   trail.push(label+' '+c+' '+JSON.stringify(s.arc.last)+' '+JSON.stringify(a.boom)+s.arc.fen)
   // Only a hidden piece may make a fool of him.
   assert(e===undefined||a.ghost||s.arc.rule?.[c],label+' refused: '+e+' '+v.fen+' '+JSON.stringify([v.duds,ids,a.ghost]));if(e===undefined)tell(label);else tell('refused')
   const real=new Chess(s.arc.fen,{skipValidation:true});for(const d of s.arc.decoys||[])assert.equal(real.get(d.square)?.type,'q','decoy lost '+label+' '+JSON.stringify(s.arc.decoys)+s.arc.fen)
  }
  if(s.end)ends++
 }
 const missing=[...C.DUOS,...C.MOVES,[SNIPER],[SHRINK],[DECOY],[YEET],[BOMB]].map(d=>d.map(i=>deck[i][0]).join('+')).filter(k=>!Object.keys(seen).some(x=>x.split('+').sort().join()===k.split('+').sort().join()))
 console.log('Random games',{ends,refused:seen.refused,rules:[seen.r19,seen.r20],ms:Date.now()-t0,missing})
}
console.log('New pack passed')
