// The bar never stops thinking. While the table stands still a helper beside the page looks further and further ahead.
import {useEffect,useMemo,useRef,useState} from 'react'
import {rim} from './cards.mjs'
import {lite} from './lite'
const STEPS=[170,400,900,1500],LONG=45000
// The table as far as this player can see it, put back into the shape Cardsman reads.
export function sight(p,side){
 const foe=side==='w'?'b':'w',men={};let y=8;for(const row of p.fen.split(' ')[0].split('/')){let x=0;for(const c of row)if(c>='1'&&c<='8')x+=+c;else men['abcdefgh'[x++]+y]=c<'a'?'w':'b';y--}
 const on=s=>s&&men[s]?{square:s,side:men[s]}:undefined
 return {fen:p.fen,open:p.open,hands:{[side]:p.hand,[foe]:p.open&&p.seen||Array(p.rival||0).fill(1)},mod:p.mod,bare:p.bare,coins:{[side]:p.coins||0,[foe]:p.foeCoins||0},moved:{w:p.round,b:p.round},edge:p.edge,extra:p.extra,shield:p.shield,
  holes:(p.pits||[]).map(s=>({square:s,edge:p.edge&&rim(s,p.edge)?true:undefined,wall:p.bricks?.includes(s)||undefined})),portals:p.gates||[],decoys:(p.duds||[]).map(on).filter(Boolean),zombies:(p.rot||[]).map(on).filter(Boolean),ice:on(p.frost),armor:p.shell?{...on(p.shell),twin:p.shell2}:undefined,
  bombs:(p.bombs||[]).map(b=>({...b,by:b.side})),rule:{[side]:p.rule||undefined,[foe]:p.foeRule||undefined},bets:{},trace:{[foe]:p.echo},veil:p.veil,history:[],played:{}}
}
export const blend=(bar,more)=>bar==null||!more?bar:Math.abs(more.now)>=900?more.now:Math.abs(bar)>=900||Math.abs(more.first)>=900?bar:Math.round(Math.max(-99,Math.min(99,bar+more.now-more.first))*10)/10
export function useDeeper(on,p,side){
 const key=p?[p.fen,p.hand,p.rival,p.extra,p.discard,p.cast?.n,p.edge,p.mod?.n,p.rule?.id,p.rule?.left,!!p.market].join('|'):'',[more,say]=useState(null),mind=useRef(null),busy=useRef(false),table=useRef(null);table.current=p
 useEffect(()=>()=>{mind.current?.terminate();mind.current=null},[])
 useEffect(()=>{
  if(!on||!key||table.current.market||table.current.discard||typeof Worker==='undefined')return
  let live=true,round=0,spent=0,first=null,timer
  // Whatever it was brooding over is history.
  if(busy.current){mind.current?.terminate();mind.current=null;busy.current=false}
  const next=()=>{
   if(!live)return;if(document.hidden){timer=setTimeout(next,700);return}
   const ms=STEPS[Math.min(round++,STEPS.length-1)];spent+=ms
   try{
    if(!mind.current){mind.current=new Worker('./plan-worker.js?v='+(globalThis.__MIND__||0));mind.current.onerror=()=>{live=false}}
    mind.current.onmessage=({data:{r}})=>{
     busy.current=false;if(!live||!Number.isFinite(r))return
     first??=r;say({key,first,now:r})
     if(Math.abs(r)<900&&spent<(lite()?3000:LONG))timer=setTimeout(next,lite()?250:40)
    }
    busy.current=true;mind.current.postMessage({n:round,kind:'bar',arc:sight(table.current,side),side,want:{ms}})
   }catch{live=false}
  }
  timer=setTimeout(next,350)
  return ()=>{live=false;clearTimeout(timer)}
 },[on,key,side])
 return more?.key===key?more:null
}
