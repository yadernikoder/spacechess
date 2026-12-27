import {useEffect,useState} from 'react'
import {Piece} from './art'
import {calm} from './spells'
import {Back,Face} from './Card'
import {Bomb} from './Rules'
import {Mark} from './motion'
import {marks as signs,tints} from './Memes'
// A tiny silent film on a 5 by 5 board. Each frame says where everybody stands and what lies on the squares.
export const useFilm=(frames,live)=>{
 const last=frames.length-1,[k,roll]=useState(calm()?last:0)
 useEffect(()=>{
  if(calm())return
  if(!live){roll(0);return}
  const t=setTimeout(()=>roll(k===last?0:k+1),frames[k].ms||850);return ()=>clearTimeout(t)
 },[k,live])
 return frames[k]
}
const has=(list,x,y)=>list?.some(([a,b])=>a===x&&b===y)
export function Board({men,f}){
 return <span className="demo" aria-hidden="true">
  {Array.from({length:25},(_,i)=>{const x=i%5,y=i/5|0;return <i key={i} className={((x+y)%2?'dim':'')+(has(f.marks,x,y)?' hit':'')+(has(f.gates,x,y)?' gate'+(f.gates[1][0]===x&&f.gates[1][1]===y?' far':'')+(f.own?' own':''):'')+(has(f.hole,x,y)?' pit':'')+(has(f.wall,x,y)?' brick':'')+(has(f.boom,x,y)?' boom':'')}>{has(f.bomb,x,y)&&<Bomb/>}</i>})}
  {Object.entries(men).map(([id,[type,color]])=>{const p=f.at[id];return <b key={id} className={(p?'':'gone')+(f.warp===id?' warp':'')+(f.shake===id?' shake':'')+(f.ice===id?' iced':'')+(f.armor===id?' armed':'')+(f.gold===id?' gold':'')+(f.ghost===id||f.fake?.includes(id)?' faded':'')+(f.tiny===id?' tiny':'')+(f.rot?.includes(id)?' rot':'')} style={p&&{transform:`translate(${p[0]*100}%,${p[1]*100}%)`}}><Piece p={{type,color}}/></b>})}
  {f.tag&&<strong>{f.tag}</strong>}
  {f.badge&&<u className="demoBadge" style={{left:(f.badge[0]>3?f.badge[0]*20-7:f.badge[0]*20+13)+'%',top:Math.max(1,f.badge[1]*20-6)+'%',color:tints[f.badge[2]]}}><Mark grade={f.badge[2]} marks={signs}/></u>}
  {f.no&&<em style={{left:f.no[0]*20+'%',top:f.no[1]*20+'%'}}>✕</em>}
 </span>
}
export const Coins=({f,one})=><span className={'demo coinsDemo'+(one?' one':'')} aria-hidden="true">{(one?[f.side||'heads']:['heads','heads','heads','tails']).map((v,i)=><u key={i+v} className={(f.toss?'up ':'')+v+(f.done?' done':'')} style={{animationDelay:i*.09+'s'}}/>)}{f.tag&&<strong key={f.tag}>{f.tag}</strong>}</span>
// Cards changing hands: his on top, yours below, whatever is played in the middle.
export const Hands=({cards,f})=><span className="demo handsDemo" aria-hidden="true">{Object.entries(cards).map(([k,id])=>{const c=f.at[k];return <b key={k} className={(c?c[2]||'':'gone')} style={c&&{transform:`translate(${c[0]*100}%,${c[1]*100}%)`}}><span className="cTurn"><Face id={id} color={k[0]==='m'?'w':'b'}/><Back/></span></b>})}{f.no&&<em style={{left:'40%',top:'38%'}}>✕</em>}</span>
export const Clocks=({f})=><span className="demo clocksDemo" aria-hidden="true">{['1:24','0:51'].map((t,i)=><strong key={i} className={f.used?'veiled':''}>{f.used?'?:??':t}</strong>)}</span>
export const Stage=({film,f})=>film.coins?<Coins f={f} one={film.one}/>:film.cards?<Hands cards={film.cards} f={f}/>:film.clocks?<Clocks f={f}/>:<Board men={film.men} f={f}/>
// Two cards are picked, one after the other. Then the scene itself.
const pick=(at,n=2)=>Array.from({length:n+1},(_,i)=>({at,lift:i,ms:i?750:900}))
const leaps=[[1,0],[3,0],[0,1],[4,1],[0,3],[4,3],[1,4],[3,4]],lines=[[2,0],[2,1],[2,3],[2,4],[0,2],[1,2],[3,2],[4,2]],slants=[[0,0],[1,1],[3,3],[4,4],[4,0],[3,1],[1,3],[0,4]]
const marks={n:leaps,r:lines,b:slants},goal={n:[3,0],r:[2,0],b:[4,0]}
const show=(n,type,from,lit,to)=>({men:{a:[type,'w']},frames:[...pick({a:from},n),{at:{a:from},lift:n,used:true,marks:lit,ms:1300},{at:{a:to},used:true,marks:lit,ms:900},{at:{a:to},used:true,ms:1300}]})
// One piece borrowing the steps of another, after n cards.
export const borrow=(n,type,like)=>show(n,type,[2,2],marks[like],goal[like])
// The same, thrown with a Boomerang: it takes and comes home.
export const thrown=(type,like)=>{const to=goal[like]||[4,0],at={a:[2,2],e:to};return {men:{a:[type,'w'],e:['p','b']},frames:[...pick(at),{at,used:true,marks:[to],ms:900},{at:{a:to},used:true,ms:700},{at:{a:[2,2]},used:true,ms:1500}]}}
const pair={q:['q','w'],n:['n','b'],r:['r','b']},stand={q:[2,4],n:[0,2],r:[4,2]}
export const volleyFilm={men:pair,frames:[...pick(stand),{at:stand,used:true,marks:[[0,2]],ms:800},{at:{q:[0,2],r:[4,2]},used:true,ms:650},{at:{q:[2,4],r:[4,2]},used:true,marks:[[4,2]],ms:900},{at:{q:[4,2]},used:true,ms:650},{at:{q:[2,4]},used:true,ms:1500}]}
// A single card and what it does.
const solo=(men,at,...rest)=>({men,frames:[...pick(at,1),...rest.map(f=>({used:true,ms:1000,...f}))]})
const swapCards=(cards,at,...rest)=>({cards,frames:[...pick(at,1),...rest.map(f=>({used:true,ms:1000,...f}))]})
const hers={h1:[.5,.1,'back'],h2:[2.5,.1,'back']}
export const films={
 pawnRush:show(2,'p',[2,4],[[2,0]],[2,0]),
 private:(()=>{const G=[[0,1],[4,1]],s={a:[0,4],b:[4,0]},x={gates:G,own:true,hole:[[2,2]],used:true};return {men:{a:['r','w'],b:['r','b']},frames:[...pick(s),{at:s,...x,ms:1000},{at:{a:[0,1],b:[4,0]},...x},{at:{a:[4,1],b:[4,0]},...x,warp:'a',ms:900},{at:{a:[4,1],b:[0,0]},...x},{at:{a:[4,1],b:[0,1]},...x,no:[0,1],shake:'b',ms:1700}]}})(),
 guard:(()=>{const s={k:[2,4],q:[1,4],r:[2,0]},t={k:[1,4],q:[2,4],r:[2,0]};return {men:{k:['k','w'],q:['q','w'],r:['r','b']},frames:[...pick(s),{at:s,used:true,marks:[[2,1],[2,2],[2,3],[2,4]],ms:900},{at:t,used:true,ms:900},{at:t,used:true,armor:'q',ms:900},{at:{...t,r:[2,3]},used:true,armor:'q'},{at:{...t,r:[2,3]},used:true,armor:'q',shake:'r',no:[2,3],ms:1500}]}})(),
 fortress:(()=>{const s={r:[1,3],n:[3,1]},x={ice:'n',armor:'r',used:true};return {men:{r:['r','w'],n:['q','b']},frames:[...pick(s),{at:s,...x,ms:900},{at:s,...x,turn:1,shake:'n',ms:1200},{at:s,...x,turn:2,shake:'n',ms:1500},{at:s,used:true,ms:1000}]}})(),
 coins2:{coins:true,frames:[...pick({}),{at:{},used:true,toss:true,ms:1000},{at:{},used:true,done:true,tag:'3×',ms:2200}]},
 coins3:{coins:true,frames:[...pick({},3),{at:{},used:true,toss:true,ms:1000},{at:{},used:true,done:true,tag:'3×',ms:2200}]},
 swindle:{cards:{h1:3,h2:5,h3:5,m1:2},frames:[...pick({...hers,m1:[.5,1.8]}),{at:{h1:hers.h1,h2:[2.5,1.8],h3:[2.5,.1,'back cursed'],m1:[.5,1.8]},used:true,ms:1800}]},
 fakes2:{cards:{h1:3,h2:5},frames:[...pick(hers),{at:{h1:[.5,.1,'back cursed'],h2:[2.5,.1,'back cursed']},used:true,ms:1900}]},
 trap:(()=>{const s={q:[2,3],r:[2,0],p:[1,2]};return {men:{q:['q','w'],r:['r','b'],p:['p','b']},frames:[...pick({r:s.r,p:s.p}),{at:s,used:true,fake:['q'],bomb:[[2,3]]},{at:{r:[2,3],p:s.p},used:true,bomb:[[2,3]],ms:600},{at:{},used:true,boom:[[1,2],[2,2],[3,2],[1,3],[2,3],[3,3],[1,4],[2,4],[3,4]],ms:900},{at:{},used:true,ms:900}]}})(),
 slip:{men:{a:['q','w'],b:['q','w']},frames:[...pick({a:[2,2]}),{at:{a:[3,2],b:[2,2]},used:true,ghost:'a',ms:2200}]},
 switcheroo:{men:{a:['q','w'],b:['q','w']},frames:[...pick({a:[1,3]}),{at:{a:[3,2],b:[1,3]},used:true,fake:['b'],ms:2200}]},
 twins:{men:{a:['q','w'],b:['q','w']},frames:[...pick({}),{at:{a:[1,3],b:[3,2]},used:true,fake:['a','b'],ms:2200}]},
 bodydouble:(()=>{const s={k:[0,4],q:[3,2],r:[4,4]};return {men:{k:['k','w'],q:['q','w'],r:['r','b']},frames:[...pick(s),{at:s,used:true,fake:['q'],marks:[[1,4],[2,4],[3,4]]},{at:{k:[3,2],q:[0,4],r:[4,4]},used:true,fake:['q'],ms:1700}]}})(),
 grenade:(()=>{const s={r:[0,4],n:[2,1],p:[3,1]};return {men:{r:['r','w'],n:['n','b'],p:['p','b']},frames:[...pick(s),{at:s,used:true,bomb:[[2,1]],ms:700},{at:{r:s.r},used:true,boom:[[1,0],[2,0],[3,0],[1,1],[2,1],[3,1],[1,2],[2,2],[3,2]],ms:900},{at:{r:s.r},used:true,ms:1000}]}})(),
 parcel:(()=>{const G=[[0,3],[4,3]],s={a:[4,2],b:[3,3]};return {men:{a:['n','b'],b:['p','b']},frames:[...pick(s),{at:s,used:true,gates:G,bomb:[[4,3]],tag:'2'},{at:s,used:true,gates:G,bomb:[[4,3]],tag:'1'},{at:{},used:true,gates:G,boom:[[3,2],[4,2],[3,3],[4,3],[3,4],[4,4]],ms:900},{at:{},used:true,ms:900}]}})(),
 sneak:(()=>{const s={n:[1,3],r:[3,1]};return {men:{n:['n','w'],r:['r','b']},frames:[...pick(s),{at:s,used:true,ghost:'n',bomb:[[1,3]]},{at:{...s,n:[2,1]},used:true,ghost:'n',bomb:[[2,1]]},{at:{},used:true,boom:[[1,0],[2,0],[3,0],[1,1],[2,1],[3,1],[1,2],[2,2],[3,2]],ms:1000}]}})(),
 yeetback:(()=>{const s={r:[1,4],p:[1,3],n:[1,1]};return {men:{r:['r','w'],p:['p','w'],n:['n','b']},frames:[...pick(s),{at:s,used:true,marks:[[1,1]]},{at:{r:[1,1],p:s.p},used:true,ms:700},{at:{r:s.r,p:s.p},used:true,ms:1500}]}})(),
 pocket:{men:{n:['n','b'],p:['p','b']},frames:[...pick({n:[2,2]}),{at:{p:[2,2]},used:true,tiny:'p'},{at:{p:[2,2]},used:true,tag:'+1',ms:1500}]},
 bigHole:{men:{r:['r','b']},frames:[...pick({r:[1,0]}),{at:{r:[1,0]},used:true,hole:[[1,2],[2,2],[1,3],[2,3]],ms:900},{at:{r:[1,1]},used:true,hole:[[1,2],[2,2],[1,3],[2,3]],no:[1,2],ms:1500}]},
 plates:{men:{r:['r','w'],n:['n','w']},frames:[...pick({r:[1,4],n:[3,1]}),{at:{r:[1,4],n:[3,1]},used:true,armor:'r'},{at:{r:[3,1],n:[1,4]},used:true,armor:'r',ms:900},{at:{r:[3,1],n:[1,4]},used:true,armor:'n',ms:1300}]},
 rookBack:{men:{r:['r','w']},frames:[...pick({}),{at:{r:[2,2]},used:true,ms:1900}]},
 rush:{men:{q:['q','w'],r:['r','w']},frames:[...pick({r:[0,4]}),{at:{r:[0,4]},used:true,marks:[[2,4]],ms:800},{at:{r:[0,4],q:[2,4]},used:true,ms:1800}]},
 lives:{men:{n:['n','w'],r:['r','b']},frames:[...pick({n:[1,4],r:[2,0]}),{at:{n:[1,4],r:[2,0]},used:true,tag:'2×',ms:1700}]},
 policy2:{men:{n:['n','w'],r:['r','b']},frames:[...pick({n:[2,3],r:[2,0]}),{at:{n:[2,3],r:[2,0]},used:true,tag:'50',ms:900},{at:{r:[2,3]},used:true,tag:'+50',ms:1700}]},
 rookHelp:{men:{r:['r','w'],n:['n','w']},frames:[...pick({n:[3,4]}),{at:{n:[3,4]},used:true,marks:[[1,4],[2,4],[4,4]],ms:900},{at:{n:[3,4],r:[1,4]},used:true,ms:1900}]},
 queenHelp:{men:{q:['q','w'],n:['n','w']},frames:[...pick({n:[3,4]},3),{at:{n:[3,4]},used:true,marks:[[1,4],[2,4],[4,4]],ms:900},{at:{n:[3,4],q:[2,4]},used:true,ms:1900}]},
 elsewhere:{men:{p:['p','w']},frames:[...pick({}),{at:{},used:true,marks:[[2,1]]},{at:{p:[1,3]},used:true,ms:1700}]},
 recycle:{men:{r:['r','w'],n:['n','w']},frames:[...pick({r:[1,4],n:[1,1]}),{at:{r:[1,4],n:[1,1]},used:true,marks:[[1,1]]},{at:{r:[1,1],n:[1,4]},used:true,tag:'+2',ms:1700}]},
 longGhost:{men:{n:['n','w']},frames:[...pick({n:[1,4]}),{at:{n:[1,4]},used:true,ghost:'n'},{at:{n:[2,2]},used:true,ghost:'n'},{at:{n:[3,0]},used:true,ghost:'n',ms:1400}]},
 coin:{coins:true,frames:[...pick({}),{at:{},used:true,toss:true,ms:1000},{at:{},used:true,done:true,ms:2400}]},
 0:borrow(1,'r','b'),2:borrow(1,'r','n'),3:borrow(1,'b','r'),4:borrow(1,'n','b'),5:borrow(1,'b','n'),6:borrow(1,'q','n'),17:show(1,'p',[2,4],[[2,1]],[2,1]),
 33:(()=>{const s={b:[0,4],n:[3,1]};return solo({b:['b','w'],n:['n','b']},s,{at:s,marks:[[3,1]]},{at:{b:[0,4]},boom:[[3,1]],ms:700},{at:{b:[0,4]},ms:1500})})(),
 34:solo({q:['q','b'],r:['r','b'],b:['b','b'],n:['n','b'],p:['p','b']},{q:[2,2]},{at:{r:[2,2]},tiny:'r'},{at:{b:[2,2]},tiny:'b'},{at:{n:[2,2]},tiny:'n'},{at:{p:[2,2]},tiny:'p',ms:1500}),
 35:(()=>{const s={q:[2,3],r:[2,0]};return solo({q:['q','w'],r:['r','b']},{r:[2,0]},{at:s,fake:['q']},{at:{r:[2,3]},tag:'?!',ms:1600})})(),
 36:(()=>{const s={r:[1,4],p:[1,3],n:[1,2]};return solo({r:['r','w'],p:['p','w'],n:['n','b']},s,{at:s,marks:[[1,1]]},{at:{...s,r:[1,1]},ms:1600})})(),
 37:(()=>{const s={n:[2,2],p:[1,1],r:[3,2]},b={bomb:[[2,2]]};return solo({n:['n','b'],p:['p','b'],r:['r','b']},s,{at:s,...b,tag:'3'},{at:s,...b,tag:'2',ms:700},{at:s,...b,tag:'1',ms:700},{at:{},boom:[[1,1],[2,1],[3,1],[1,2],[2,2],[3,2],[1,3],[2,3],[3,3]],ms:800},{at:{},ms:900})})(),
 38:(()=>{const s={r:[2,1],p:[1,3]};return solo({r:['r','b'],p:['p','w']},s,{at:s,marks:[[2,1]],ms:700},{at:{p:[1,3]},boom:[[2,1]],ms:700},{at:{p:[1,3]},ms:1300})})(),
 39:(()=>{const s={r:[0,2],n:[3,3]},x={wall:[[2,1],[2,2]]};return solo({r:['r','b'],n:['n','b']},s,{at:s,...x},{at:{...s,r:[1,2]},...x,shake:'r',no:[2,2],ms:1100},{at:{r:[1,2],n:[1,4]},...x,ms:1500})})(),
 40:(()=>{const s={z:[1,3],n:[3,2],k:[0,4]},x={rot:['z','v']};return {men:{z:['b','w'],n:['n','b'],k:['k','w'],v:['n','w']},frames:[...pick(s,1),{at:s,used:true,rot:['z'],ms:900},{at:{z:[2,2],n:[3,2],k:[0,4]},used:true,rot:['z'],ms:900},{at:{z:[3,1],n:[3,2],k:[0,4]},used:true,rot:['z'],ms:800},{at:{z:[3,2],k:[0,4]},used:true,rot:['z'],ms:600},{at:{z:[3,2],k:[0,4],v:[3,1]},used:true,rot:['z'],ms:1600}]}})(),
 14:show(1,'k',[2,2],[...lines,...slants],[4,0]),
 1:solo({a:['p','w'],b:['p','b']},{a:[2,2],b:[3,2]},{at:{a:[2,2],b:[3,2]},marks:[[3,1]]},{at:{a:[3,1]},ms:1500}),
 7:(()=>{const s={a:[1,3],b:[3,1]},m={a:[1,1],b:[3,3]};return {men:{a:['r','w'],b:['q','b']},frames:[{at:s,lift:0},{at:{...s,a:m.a},lift:0},{at:m,lift:0},{at:m,lift:1},{at:s,used:true,tag:'↺',ms:1700}]}})(),
 8:solo({k:['k','w'],n:['n','w'],b:['b','w']},{k:[0,3],n:[1,3],b:[2,3]},{at:{k:[0,3],n:[1,3],b:[2,3]},marks:[[3,3]]},{at:{k:[3,3],n:[1,3],b:[2,3]},ms:1600}),
 9:{clocks:true,frames:[...pick({},1),{at:{},used:true,ms:2400}]},
 11:solo({k:['k','w'],r:['r','w']},{k:[0,3],r:[4,3]},{at:{k:[0,3],r:[4,3]},marks:[[2,3]]},{at:{k:[2,3],r:[1,3]},ms:1700}),
 12:(()=>{const s={k:[2,4],p:[0,3],r:[2,0]},t={...s,p:[0,2]};return solo({k:['k','w'],p:['p','w'],r:['r','b']},s,{at:s,gold:'k'},{at:t,gold:'k'},{at:{...t,r:[2,3]},gold:'k'},{at:{...t,r:[2,3]},gold:'k',shake:'r',no:[2,3],ms:1500})})(),
 13:{coins:true,one:true,frames:[...pick({},1),{at:{},used:true,toss:true,side:'heads',ms:1000},{at:{},used:true,done:true,side:'heads',tag:'2×',ms:1500},{at:{},lift:0,ms:700},{at:{},lift:1,ms:600},{at:{},used:true,toss:true,side:'tails',ms:1000},{at:{},used:true,done:true,side:'tails',tag:'✕',ms:1500}]},
 15:swapCards({h1:3,h2:5,m1:2},{...hers,m1:[.5,1.8]},{at:{...hers,h2:[1.5,.95,'back'],m1:[.5,1.8]},ms:800},{at:{h1:hers.h1,h2:[2.5,1.8],m1:[.5,1.8]},ms:1700}),
 16:swapCards({h1:3,h2:5},hers,{at:{h1:hers.h1,h2:[1.5,.95]}},{at:{h1:hers.h1,h2:[1.5,.95,'ash']},ms:1300}),
 18:swapCards({h1:2,h2:5,m1:18,m2:2},{h1:[1.5,.95],h2:hers.h2,m1:[1.5,1.8]},{at:{h1:[1.5,.95],h2:hers.h2,m1:[1.5,1.8,'ash']}},{at:{h2:hers.h2,m2:[1.5,1.8]},ms:1700}),
 22:swapCards({h1:3,h2:5},hers,{at:{h1:hers.h1,h2:[2.5,.1,'back cursed']}},{at:{h1:hers.h1,h2:[1.5,.95]}},{at:{h1:hers.h1,h2:[1.5,.95]},no:true},{at:{h1:hers.h1,h2:[1.5,.95,'ash']},no:true,ms:1300}),
 24:{cards:{h1:3,h2:5,m1:24},frames:[{at:{...hers,m1:[1.5,1.8]},lift:0},{at:{h1:hers.h1,h2:[1.5,.75],m1:[1.5,1.8]},lift:0},{at:{h1:hers.h1,h2:[1.5,.75],m1:[1.5,1.8]},lift:1},{at:{h1:hers.h1,h2:[1.3,.75],m1:[1.8,1.1]},used:true,no:true},{at:{h1:hers.h1,h2:[1.3,.75,'ash'],m1:[1.8,1.1,'ash']},used:true,ms:1300}]},
 19:(()=>{const s={n:[3,1],r:[1,3]};return solo({n:['q','b'],r:['r','w']},s,{at:s,ice:'n'},{at:s,ice:'n',shake:'n',ms:1300},{at:s})})(),
 20:solo({r:['r','w'],n:['n','b']},{r:[1,4],n:[1,1]},{at:{r:[1,4],n:[1,1]},marks:[[1,1]]},{at:{r:[1,1]},ms:700},{at:{r:[1,4]},ms:1500}),
 21:solo({r:['r','w'],n:['n','w']},{r:[0,4],n:[3,1]},{at:{r:[0,4],n:[3,1]},marks:[[0,4],[3,1]]},{at:{r:[3,1],n:[0,4]},ms:1600}),
 23:solo({p:['p','w'],r:['r','b']},{p:[1,3],r:[4,0]},{at:{p:[1,3],r:[4,0]},ghost:'p'},{at:{p:[1,2],r:[4,0]},ghost:'p'},{at:{p:[1,1],r:[4,0]},ghost:'p',ms:1400}),
 25:(()=>{const s={k:[2,4],q:[1,4],r:[2,0]};return solo({k:['k','w'],q:['q','w'],r:['r','b']},s,{at:s,marks:[[2,1],[2,2],[2,3],[2,4]]},{at:{k:[1,4],q:[2,4],r:[2,0]},ms:1600})})(),
 26:(()=>{const G=[[0,1],[4,1]],s={a:[0,4],b:[2,3]},x={gates:G};return solo({a:['r','w'],b:['b','b']},s,{at:s,...x},{at:{...s,a:G[0]},...x,ms:800},{at:{...s,a:G[1]},...x,warp:'a'},{at:{a:[4,4],b:[2,3]},...x},{at:{a:[4,4],b:G[1]},...x,ms:800},{at:{a:[4,4],b:G[0]},...x,warp:'b',ms:1500})})(),
 27:solo({r:['r','w'],n:['n','w']},{r:[1,4],n:[1,1]},{at:{r:[1,4],n:[1,1]},marks:[[1,1]]},{at:{r:[1,1]},ms:800},{at:{r:[1,1]},tag:'+2',ms:1600}),
 28:{men:{n:['n','b'],r:['r','w']},frames:[{at:{n:[3,1],r:[2,4]},lift:0},{at:{n:[1,0],r:[2,4]},lift:0},{at:{n:[1,0],r:[2,4]},lift:1},{at:{n:[1,0],r:[2,4]},lift:1,used:true,marks:[[1,2],[3,2],[0,3],[4,3]],ms:1300},{at:{n:[1,0],r:[3,2]},used:true,ms:1600}]},
 29:solo({r:['r','b']},{r:[2,0]},{at:{r:[2,0]},hole:[[2,2]]},{at:{r:[2,1]},hole:[[2,2]],ms:700},{at:{r:[2,1]},hole:[[2,2]],shake:'r',no:[2,2],ms:1600}),
 30:(()=>{const s={n:[2,4],r:[2,0]};return solo({n:['n','w'],r:['r','b']},s,{at:s,armor:'n'},{at:{n:[2,4],r:[2,3]},armor:'n'},{at:{n:[2,4],r:[2,3]},armor:'n',shake:'r',no:[2,3],ms:1600})})(),
 31:swapCards({h1:3,h2:5},hers,{at:{h1:hers.h1,h2:[2.5,.45]},ms:2000},{at:hers,ms:900}),
 42:(()=>{const s={n:[1,4]};return solo({n:['n','w'],c:['n','w']},s,{at:{n:[1,4],c:[2,2]},fake:['c'],ghost:'n',ms:1500},{at:{n:[1,4],c:[2,2]},fake:['c'],ghost:'n',turn:1,ms:1100},{at:s,ms:1300})})(),
 43:solo({n:['n','w'],r:['r','b'],b:['n','w']},{n:[2,2],r:[2,0]},{at:{n:[2,2],r:[2,0]},ms:800},{at:{r:[2,2]},ms:900},{at:{r:[2,2],b:[1,4]},marks:[[1,4]],ms:1700}),
 44:solo({q:['q','w'],r:['r','w']},{r:[0,4]},{at:{r:[0,4]},marks:[[2,4]],tag:'3',ms:750},{at:{r:[0,4]},marks:[[2,4]],tag:'2',ms:750},{at:{r:[0,4]},marks:[[2,4]],tag:'1',ms:750},{at:{r:[0,4],q:[2,4]},ms:1600}),
 45:solo({n:['n','w'],r:['r','b']},{n:[2,3],r:[2,0]},{at:{n:[2,3],r:[2,0]},tag:'25',ms:800},{at:{n:[2,3],r:[2,0]},tag:'30',ms:800},{at:{r:[2,3]},tag:'+30',ms:1700}),
 41:solo({r:['r','w'],n:['n','w'],p:['p','w']},{r:[0,4],n:[3,4]},{at:{r:[0,4],n:[3,4]},marks:[[1,4],[2,4],[4,4]],ms:1000},{at:{r:[0,4],n:[3,4],p:[2,4]},ms:900},{at:{r:[0,4],n:[3,4],p:[2,3]},ms:1500}),
 32:solo({n:['n','w'],r:['r','b'],p:['p','w']},{n:[2,2],r:[2,0]},{at:{r:[2,2]},ms:900},{at:{r:[2,2]},marks:[[2,2]]},{at:{p:[2,2]},ms:1800})
}

// One move each, and what it is called.
const rated=(name,men,at,to,...rest)=>({men,frames:[{at,ms:1000},{at:{...at,...to},badge:[...Object.values(to)[0],name],ms:rest.length?1300:1900},...rest.map(f=>({ms:1000,...f}))]})
export const gradeFilms={
 Brilliant:rated('Brilliant',{n:['n','w'],r:['r','w'],p:['p','b'],q:['q','b']},{n:[3,4],r:[1,4],p:[1,1],q:[1,0]},{n:[2,2]},{at:{r:[1,4],p:[2,2],q:[1,0]}},{at:{r:[1,0],p:[2,2]},ms:1700}),
 Great:rated('Great',{k:['k','w'],b:['b','w'],r:['r','b']},{k:[2,4],b:[4,3],r:[2,0]},{b:[2,1]}),
 Best:(()=>{const s={r:[1,4],p:[3,2]};return {men:{r:['r','w'],q:['q','b'],p:['p','b']},frames:[{at:{...s,q:[1,1]},ms:1000},{at:{...s,r:[1,1]},badge:[1,1,'Best'],ms:1900}]}})(),
 Excellent:rated('Excellent',{b:['b','w'],k:['k','w'],p:['p','b']},{b:[0,4],k:[3,4],p:[3,0]},{b:[2,2]}),
 Good:rated('Good',{p:['p','w'],k:['k','w'],n:['n','b']},{p:[2,3],k:[3,4],n:[1,0]},{p:[2,2]}),
 Forced:rated('Forced',{k:['k','w'],r:['r','b'],q:['p','b']},{k:[0,4],r:[1,0],q:[3,1]},{k:[0,3]}),
 Tricky:rated('Tricky',{p:['p','w'],r:['r','w'],q:['q','b']},{p:[3,3],r:[0,2],q:[3,0]},{p:[3,2]},{at:{q:[3,2],r:[0,2]}},{at:{r:[3,2]},ms:1700}),
 Miss:rated('Miss',{p:['p','w'],r:['r','w'],q:['q','b']},{p:[4,3],r:[1,4],q:[1,1]},{p:[4,2]},{at:{p:[4,2],r:[1,4],q:[2,2]},ms:1500}),
 Inaccuracy:rated('Inaccuracy',{n:['n','w'],k:['k','w'],p:['p','b']},{n:[2,2],k:[2,4],p:[2,0]},{n:[0,3]}),
 Mistake:rated('Mistake',{b:['b','w'],p:['p','w'],r:['r','b']},{b:[2,4],p:[3,3],r:[3,0]},{b:[0,2]},{at:{b:[0,2],r:[3,3]},ms:1500}),
 Blunder:rated('Blunder',{q:['q','w'],p:['p','b'],k:['k','b']},{q:[2,4],p:[1,0],k:[4,0]},{q:[2,1]},{at:{p:[2,1],k:[4,0]},ms:1700})
}
