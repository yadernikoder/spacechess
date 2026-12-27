import assert from 'node:assert/strict'
import * as A from './arcana.mjs'
import * as T from './trio.mjs'
import {load,castable,situation,aims,targets,look,cover,FEINT,FEIGN,MEDIC,INSURE,REINFORCE,DOUBLE,NOPE,REDO} from '../src/cards.mjs'
import {aims as aims3,seatsOf} from '../src/trio.mjs'
A.house.draft=T.house.draft=false
const ok=e=>assert.equal(e,undefined,e),t=(fen,w=[],b=[],more={})=>({arc:Object.assign(A.initial(false),{fen,hands:{w,b},mods:[],bets:{}},more),moves:fen.includes(' b ')?['--']:[]})
const tidy=s=>{const a=s.arc;a.hands.w=a.hands.w.filter(c=>[FEINT,FEIGN,MEDIC,INSURE,REINFORCE,DOUBLE].includes(c)).slice(0,3);a.hands.b=[];a.discard=false;delete a.offer;delete a.market},go=(s,side,from,to,promotion)=>{tidy(s);const e=A.playArc(s,side,{slots:[],move:{from,to,promotion}});assert(!e,e+' '+s.arc.fen);tidy(s)}
const at=(s,q)=>{const p=load(s.arc.fen).get(q);return p?p.color+p.type:null},ctx=(s,c)=>A.context(s.arc,c)
{// Fake Move: the enemy sees a plain move and nothing else
 const s=t('4k3/p7/8/8/8/2N5/PPPP4/4K2R w - - 0 1',[FEINT]),was=A.publicArc(s,'b').cast
 const from=aims(load(s.arc.fen),FEINT,ctx(s,'w'));assert(from.includes('c3')&&!from.includes('e1'));const to=aims(load(s.arc.fen),FEINT,ctx(s,'w'),'c3');assert(to.includes('e4'));assert(!aims(load(s.arc.fen),FEINT,ctx(s,'w'),'h1').includes('h8'),'no check')
 assert(A.playArc(s,'w',{use:0,squares:['c3','c4']}));ok(A.playArc(s,'w',{use:0,squares:['c3','e4']}));assert.equal(s.arc.fen.split(' ')[1],'b')
 const b=A.publicArc(s,'b'),w=A.publicArc(s,'w'),pb=load(b.fen),pw=load(w.fen);assert(!pb.get('c3'));assert.equal(pb.get('e4').type,'n');assert.equal(pw.get('c3').type,'n');assert.deepEqual([b.last.from,b.last.to],['c3','e4']);assert.deepEqual(b.cast,was);assert(!b.nope);assert(!b.ghost);assert(!JSON.stringify({...b,duds:0}).includes('feint'))
 assert.equal(w.cast.id,FEINT);assert.equal(b.lost.w.includes('nn'),false);assert.equal(b.lost.w,w.lost.w)
 go(s,'b','a7','a6');go(s,'w','c3','b5');assert.equal(at(s,'e4'),'wn');assert(!load(A.publicArc(s,'b').fen).get('b5'))
 go(s,'b','a6','a5');go(s,'w','h1','h2');go(s,'b','a5','a4');assert.equal(at(s,'e4'),null,'the copy fades with the secret');assert.equal(at(s,'b5'),'wn');assert(load(A.publicArc(s,'b').fen).get('b5'))
 // Taken: he learns the truth, the real one is still hidden
 const q=t('4k3/8/8/3p4/8/2N5/PPPP4/4K3 w - - 0 1',[FEINT]);ok(A.playArc(q,'w',{use:0,squares:['c3','e4']}));go(q,'b','d5','e4');assert.equal(at(q,'c3'),'wn');assert(q.arc.last.decoy);assert(!load(A.publicArc(q,'b').fen).get('c3'))
}
{// Fake Death: a rook comes home, once, and nobody was told
 const s=t('r3k3/7p/8/8/8/8/P7/R3K3 w - - 0 1',[FEIGN]);ok(A.playArc(s,'w',{use:0}));assert.equal(A.publicArc(s,'b').cast.id,-1);assert.equal(ctx(s,'b').spared,false);assert(!JSON.stringify(A.publicArc(s,'b')).includes('spare"'));tidy(s)
 go(s,'w','a2','a3');go(s,'b','a8','a3');assert.equal(at(s,'a2'),'wp','pawn at home');assert.equal(at(s,'a3'),'br');assert(!s.arc.spare.w);go(s,'w','a1','b1');go(s,'b','a3','a2');assert.equal(at(s,'a2'),'br')
 const d=t('4k3/8/8/8/8/1b6/P2P4/R2QK3 b - - 0 1',[],[],{spare:{w:2}});go(d,'b','b3','d1');assert.equal(at(d,'d1'),'bb');assert(['b1','c1','f1','g1','h1'].some(q=>at(d,q)==='wq'),d.arc.fen);assert.equal(d.arc.spare.w,1)
 // Never where she could take the king at once
 const k=t('3k4/3r4/8/8/8/8/3Q4/7K b - - 0 1',[],[],{spare:{w:1}});go(k,'b','d7','d2');const f=load(k.arc.fen);assert(!f.isAttacked('d8','w'),k.arc.fen)
}
{// Medic: seen by both, three moves, then there. The square is taken: next to it
 const F='4k3/p7/8/8/8/8/P7/4K3 w - - 0 1',s=t(F,[MEDIC]);assert(aims(load(F),MEDIC,ctx(s,'w')).every(q=>q[1]==='1'));assert(A.playArc(s,'w',{use:0,square:'d1'}));assert(A.playArc(s,'w',{use:0,square:'d1',piece:'k'}));ok(A.playArc(s,'w',{use:0,square:'d1',piece:'q'}));assert.equal(A.publicArc(s,'b').medics[0].left,3)
 go(s,'w','e1','f1');go(s,'b','a7','a6');go(s,'w','f1','e1');assert.equal(A.publicArc(s,'b').medics[0].left,1);go(s,'b','a6','a5');go(s,'w','e1','d1');assert(at(s,'c1')==='wq'||at(s,'e1')==='wq',s.arc.fen);assert(!s.arc.medics.length)
 const r=t(F,[MEDIC,REINFORCE]);ok(A.playArc(r,'w',{use:0,boost:[1],square:targets(load(F),[MEDIC,REINFORCE],ctx(r,'w'))[0],piece:'r'}));assert(r.arc.fen.split(' ')[0].includes('R'))
 const full=t('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',[MEDIC]);assert(!castable(load(full.arc.fen),[MEDIC],situation(load(full.arc.fen),[MEDIC],ctx(full,'w'))))
}
{// Insurance grows and pays once, also through a castle
 const s=t('4k3/1r6/8/8/8/8/P7/R3K3 w Q - 0 1',[INSURE]);ok(A.playArc(s,'w',{use:0,square:'a1'}));assert.equal(A.publicArc(s,'b').policies[0].worth,30);go(s,'w','e1','c1');assert.equal(A.publicArc(s,'w').policies[0].square,'d1');assert.equal(A.publicArc(s,'w').policies[0].worth,35)
 go(s,'b','b7','d7');go(s,'w','a2','a3');s.arc.coins={w:0,b:0};go(s,'b','d7','d1');assert.equal(s.arc.coins.w,cover('r',2));assert(!s.arc.policies.length);assert.equal(cover('p',100),70);assert.equal(cover('q',1,2),110)
}
{// Somebody unseen gives check or stands in the way: he shows himself, the card stays, and his copy is gone
 const m=t('4k3/3p4/8/8/8/2N5/PPPP4/R3K3 w Q - 0 1',[FEINT],[FEINT]);ok(A.playArc(m,'w',{use:0,squares:['c3','e4']}));tidy(m);m.arc.hands.b=[FEINT];
 const f=t('r3k3/8/8/8/8/8/P7/4K3 b q - 0 1',[],[FEINT]);ok(A.playArc(f,'b',{use:0,squares:['a8','a5']}));assert.equal(at(f,'a5'),'br');tidy(f)
 go(f,'w','a2','a3');go(f,'b','a8','c8');go(f,'w','e1','d1');f.arc.ghost&&go(f,'b','c8','c1');
 const g=t('3rk3/8/8/8/8/8/N7/3K4 w - - 0 1',[FEINT],[]);g.arc.ghost={side:'b',square:'d8',left:3};g.arc.decoys=[{side:'b',square:'b8',type:'r',feint:true}]
 const seen=ctx(g,'w');ok(A.playArc(g,'w',{use:0,squares:['a2','c3']}));assert(!g.arc.ghost,'shows');assert.deepEqual(g.arc.hands.w,[FEINT])
}
{// Big tables
 for(const mode of [undefined,'duo','boss']){
  const S=seatsOf(mode),me=mode==='boss'?'b':'r',foe=S.find(c=>c!==me&&!(mode==='duo'&&c==='y')&&!(mode==='boss'&&c==='g')),T0=()=>{const a=T.initial(false,mode);a.mods=[];a.turn=me;for(const c of S)a.hands[c]=[];return a}
  let a=T0();a.hands[me]=[FEINT];const x=aims3(a,me,FEINT)[0],y=aims3(a,me,FEINT,x)[0];ok(T.play(a,me,{use:0,squares:[x,y],ply:a.ply}));let v=T.view(a,foe);assert(!v.board[x]&&v.board[y]===a.board[x]);assert.equal(v.last.to,y);assert(!v.cast||v.cast.id!==FEINT);assert(!v.nope);assert(T.view(a,me).board[x]);assert(!JSON.stringify(v).includes('spare":{"'+me))
  a=T0();a.hands[me]=[MEDIC];const back=Object.keys(a.board).filter(s=>a.board[s]===me+'q')[0];delete a.board[back];ok(T.play(a,me,{use:0,square:back,piece:'q',ply:a.ply}));for(let i=0;i<3;i++){T.pass?.(a,me);}
  assert.equal(T.view(a,foe).medics[0].type,'q')
 }
}
console.log('Fake Move, Fake Death, Medic and Insurance passed')
