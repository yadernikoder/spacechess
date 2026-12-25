import {useEffect,useState} from 'react'
import {Piece} from './art'
import {calm} from './spells'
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
  {Array.from({length:25},(_,i)=>{const x=i%5,y=i/5|0;return <i key={i} className={((x+y)%2?'dim':'')+(has(f.marks,x,y)?' hit':'')+(has(f.gates,x,y)?' gate'+(f.gates[1][0]===x&&f.gates[1][1]===y?' far':'')+(f.own?' own':''):'')+(has(f.hole,x,y)?' pit':'')}/>})}
  {Object.entries(men).map(([id,[type,color]])=>{const p=f.at[id];return <b key={id} className={(p?'':'gone')+(f.warp===id?' warp':'')+(f.shake===id?' shake':'')+(f.ice===id?' iced':'')+(f.armor===id?' armed':'')} style={p&&{transform:`translate(${p[0]*100}%,${p[1]*100}%)`}}><Piece p={{type,color}}/></b>})}
  {f.no&&<em style={{left:f.no[0]*20+'%',top:f.no[1]*20+'%'}}>✕</em>}
 </span>
}
export const Coins=({f})=><span className="demo coinsDemo" aria-hidden="true">{[0,1,2,3].map(i=><u key={i} className={(f.toss?'up ':'')+(i===3?'tails':'heads')+(f.done?' done':'')} style={{animationDelay:i*.09+'s'}}/>)}</span>
// Two cards are picked, one after the other. Then the scene itself.
const pick=at=>[{at,lift:0,ms:900},{at,lift:1,ms:750},{at,lift:2,ms:800}]
const leaps=[[1,0],[3,0],[0,1],[4,1],[0,3],[4,3],[1,4],[3,4]],lines=[[2,0],[2,1],[2,3],[2,4],[0,2],[1,2],[3,2],[4,2]],slants=[[0,0],[1,1],[3,3],[4,4],[4,0],[3,1],[1,3],[0,4]]
const walk=(from,marks,to)=>({men:{a:[null,'w']},frames:[...pick({a:from}),{at:{a:from},lift:2,used:true,marks,ms:1300},{at:{a:to},used:true,marks,ms:900},{at:{a:to},used:true,ms:1300}]})
const hero=(type,film)=>({...film,men:{a:[type,'w']}})
export const films={
 rookLeap:hero('r',walk([2,2],leaps,[3,0])),rookSlant:hero('r',walk([2,2],slants,[4,0])),bishopLeap:hero('b',walk([2,2],leaps,[4,1])),
 knightLine:hero('n',walk([2,2],lines,[2,0])),kingLeap:hero('k',walk([2,2],leaps,[1,0])),pawnRush:hero('p',walk([2,4],[[2,0]],[2,0])),
 private:(()=>{const G=[[0,1],[4,3]],s={a:[0,4],b:[4,0]},x={gates:G,own:true,hole:[[2,2]],used:true};return {men:{a:['r','w'],b:['r','b']},frames:[...pick(s),{at:s,...x,ms:1000},{at:{a:[0,1],b:[4,0]},...x},{at:{a:[4,3],b:[4,0]},...x,warp:'a',ms:900},{at:{a:[4,3],b:[0,0]},...x},{at:{a:[4,3],b:[0,1]},...x,no:[0,1],shake:'b',ms:1700}]}})(),
 guard:(()=>{const s={k:[2,4],q:[1,4],r:[2,0]},t={k:[1,4],q:[2,4],r:[2,0]};return {men:{k:['k','w'],q:['q','w'],r:['r','b']},frames:[...pick(s),{at:s,used:true,marks:[[2,1],[2,2],[2,3],[2,4]],ms:900},{at:t,used:true,ms:900},{at:t,used:true,armor:'q',ms:900},{at:{...t,r:[2,3]},used:true,armor:'q'},{at:{...t,r:[2,3]},used:true,armor:'q',shake:'r',no:[2,3],ms:1500}]}})(),
 fortress:(()=>{const s={r:[1,3],n:[3,1]},x={ice:'n',armor:'r',used:true};return {men:{r:['r','w'],n:['q','b']},frames:[...pick(s),{at:s,...x,ms:900},{at:s,...x,turn:1,shake:'n',ms:1200},{at:s,...x,turn:2,shake:'n',ms:1500},{at:s,used:true,ms:1000}]}})(),
 coin:{coins:true,frames:[...pick({}),{at:{},used:true,toss:true,ms:1000},{at:{},used:true,done:true,ms:2400}]}
}
