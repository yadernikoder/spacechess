import {drafted} from '../server/arcana.mjs'
import {picker,favourite} from './draft.mjs'
import {useEffect,useRef,useState} from 'react'
import Arcana from './Arcana'
import Guard from './Guard'
import {initial,publicArc,playArc,glimpse,expire,actor,context} from '../server/arcana.mjs'
import {under,BLIND,askPrice,CHESS,GAVEL,SPINNING,load,options,situation,look as real,COIN,TOSS,NOPE,YOINK,GOLDEN,REDO} from './cards.mjs'
import {worn} from './looks'
import {openFish} from './fish'
import {levels,think,barter,shop,rateBeside,barBeside} from './brain'
const rand=(a,b)=>a+Math.random()*(b-a)
const rest=ms=>new Promise(r=>setTimeout(r,ms))
// Plays the part of the game server on this device, with the computer in the other chair.
const whole=a=>load(a.fen,Object.assign((a.holes||[]).map(h=>h.square),{duds:(a.decoys||[]).map(d=>d.square)}))
export default function Bot({open,stage}){
 const params=new URLSearchParams(location.search),level=levels[params.get('bot')]?Number(params.get('bot')):2
 const limit=useRef({}),sales=useRef(0),wheels=useRef(0),turned=useRef(0),watched=useRef(0),look0=useRef(worn()),tossed=useRef(0),brisk=useRef(false),table=useRef(null),fish=useRef(null),look=useRef(-1),mood=useRef(0)
 if(!table.current){
  const seconds=Number(params.get('seconds')),ms=[10,30,60,180,300,600].includes(seconds)?seconds*1000:0
  table.current={arc:initial(ms>0,open||params.get('open')==='1',params.get('preget')==='1',params.has('mods')?params.get('mods').split('').map(Number):undefined),moves:[],solo:true,beside:true,ratings:params.get('ratings')==='1',evaluation:params.get('evaluation')==='1',clock:ms?{w:ms,b:ms,start:Date.now()}:null}
  // A prepared table starts as it is. Otherwise the cards are picked first.
  if(stage)stage(table.current);else{drafted(table.current.arc);if(table.current.clock)table.current.clock.start=0}
 }
 const me=useRef({name:'You',pic:'0'})
 useState(()=>{try{const p=JSON.parse(sessionStorage.getItem('spacechess.me'));if(p?.name)me.current=p}catch{}})
 const view=()=>{
  const s=table.current
  return {code:'BOT',side:'w',ready:true,solo:true,gaze:look.current,emote:mood.current,ratings:s.ratings,evaluation:s.evaluation,end:s.end,moves:[],
   players:{w:{...me.current,wear:look0.current},b:levels[level]},arc:structuredClone(publicArc(s,'w'))}
 }
 const [room,show]=useState(view)
 const refresh=()=>show(view())
 const felt=useRef(0),feel=(kind,arg=0)=>{if(Date.now()-felt.current<30000)return;felt.current=Date.now();mood.current=(Math.floor(mood.current/1e5)+1)*1e5+kind*1000+arg;show(r=>({...r,emote:mood.current}))}
 const turn=()=>actor(table.current.arc)
 const left=c=>{const k=table.current.clock;return k?Math.max(0,k[c]-(k.start&&turn()===c&&!table.current.end?Math.max(0,Date.now()-k.start):0)):null}
 // No clock runs while the dealer is at the table.
 const freeze=()=>{const s=table.current;if(s.clock&&!s.end)s.clock.start=s.arc.market?0:s.clock.start||Date.now()+((s.arc.sold?.n||0)>sales.current?GAVEL:0);sales.current=s.arc.sold?.n||0;if((s.arc.mod?.n||0)>wheels.current){wheels.current=s.arc.mod.n;if(s.clock?.start&&!s.end)s.clock.start+=SPINNING}}
 function act(side,body,opinion=null){
  const s=table.current,before=s.moves.length,was=turn(),spent=left(was)
  if(s.end)return 'Game finished'
  const error=playArc(s,side,body,opinion)
  if(error)return error
  if(s.clock&&(s.moves.length!==before||was!==turn()||s.end)){s.clock[was]=spent;s.clock.start=s.end?0:Date.now()}
  freeze()
  if(s.clock?.start&&body.use!=null&&s.arc.cast.id===COIN)s.clock.start+=TOSS
  refresh()
  if(s.evaluation){const rev=s.arc.rev;if(s.end){s.arc.bar={w:s.end.startsWith('White')?1000:s.end.startsWith('Black')?-1000:0};refresh()}else barBeside(structuredClone({...s.arc,undo:undefined}),'w').then(w=>{if(s.arc.rev===rev&&!s.end){s.arc.bar={w};refresh()}})}
 }
 // Cardsman says what he thinks before it happens, off the page, so nothing stutters.
 const opinion=(side,body)=>body?.move||body?.use!=null||body?.discard!=null||body?.buy!=null||body?.out?rateBeside(structuredClone({...table.current,arc:{...table.current.arc,undo:undefined},film:undefined,players:{w:{elo:me.current.elo},b:{}}}),side,body):Promise.resolve(null)
 const pending=useRef(false)
 async function send(action,body){
  if(action==='resign'){table.current.end='Black wins by resignation';refresh();return}
  if(pending.current)return;pending.current=true
  const said=await opinion('w',body).catch(()=>null);pending.current=false;if(table.current.end)return;act('w',body,said)
  const last=table.current.arc.last
  if(body?.move&&last?.color==='w'&&!table.current.end){
   if(last.defender?.type==='q'||last.defender?.type==='r'&&Math.random()<.5)setTimeout(()=>feel(2),1500)
   else if(load(table.current.arc.fen).inCheck()&&Math.random()<.5)setTimeout(()=>feel(6),1500)
  }
 }
 useEffect(()=>{fish.current=openFish();return ()=>fish.current.close()},[])
 useEffect(()=>{
  if(!table.current.clock)return
  const t=setInterval(()=>{
   const s=table.current
   if(!s.end&&left(turn())<=0){s.end=(turn()==='w'?'Black':'White')+' wins on time';refresh()}
  },100)
  return ()=>clearInterval(t)
 },[])
 useEffect(()=>{
  const t=setInterval(()=>{
   const s=table.current,late=turn(),spent=left(late)
   if(!expire(s))return
   if(s.clock){s.clock[late]=spent;s.clock.start=s.end?0:Date.now()}
   freeze();refresh()
  },200)
  return ()=>clearInterval(t)
 },[])
 const key=room.arc.fen+room.arc.discard+(room.arc.cast?.n||0)+':'+room.arc.rev
 useEffect(()=>{
  let live=true
  const s=table.current
  const glance=slot=>{if(live&&look.current!==slot){look.current=slot;show(r=>({...r,gaze:slot}))}}
  async function run(){
   if(s.end)return
   const cast=s.arc.cast
   if(cast?.id===COIN&&tossed.current!==cast.n){tossed.current=cast.n;await rest(TOSS+250);if(!live||s.end)return}
   if(s.arc.market){
    if(s.arc.market.draft){
     const m=s.arc.market,step=m.step;if(picker(m)!=='b')return
     await rest(rand(1100,2300));if(live&&s.arc.market===m&&m.step===step&&picker(m)==='b')act('b',{buy:favourite(m,25),market:-1})
     return
    }
    if(s.arc.market.out.b)return
    if(s.arc.market.lot!=null){
     // He knows what the card is worth to him, starts lower and answers raises until he gets there.
     const m=s.arc.market
     if(limit.current.n!==m.n)limit.current={n:m.n,most:under(s.arc.rule?.b,CHESS)?0:Math.min(s.arc.coins?.b||0,Math.round(askPrice(m.lot)*rand(.55,1.5)))}
     const l=limit.current,top=m.bids.w||0
     if((m.bids.b||0)>top)return
     await rest(top?rand(800,1700):rand(2600,5200));if(!live||s.arc.market!==m||m.out.b)return
     const least=(m.bids.w||0)+1
     if(least>l.most){act('b',{out:true,market:m.n});return}
     act('b',{bid:Math.min(l.most,least+Math.floor(rand(0,Math.random()<.3?9:3))),market:m.n})
     return
    }
    await rest(rand(3200,6500));if(!live||!s.arc.market||s.arc.market.out.b)return
    const m=s.arc.market;act('b',shop({...s.arc,hands:{...s.arc.hands,b:s.arc.hands.b.map(real)}},'b')||{out:true,market:m.n})
    return
   }
   const shown=s.arc.sold?.n||0;if(shown>watched.current){watched.current=shown;await rest(GAVEL);if(!live||s.end)return}
   if((s.arc.mod?.n||0)>turned.current){turned.current=s.arc.mod.n;await rest(SPINNING);if(!live||s.end)return}
   if(turn()==='w'){
    const trade=barter({...s.arc,hands:{...s.arc.hands,b:s.arc.hands.b.map(real)}},'b')
    if(trade&&s.arc.preget){await rest(rand(500,1100));glance(30);await rest(rand(500,800));if(live&&!s.end&&turn()==='w')act('b',trade);glance(-1);return}
    const tired=Date.now()+rand(14000,26000);let bored=false
    while(live){
     // Sometimes he looks something up.
     if(Math.random()<.09){glance(Math.random()<.5?20:21);await rest(rand(4200,7800));glance(-1)}
     if(!live)return
     await rest(rand(900,2600));const n=s.arc.hands.b.length
     if(live&&!bored&&Date.now()>tired){bored=true;feel(Math.random()<.5?4:3)}
     glance(Math.random()<.12?30:n&&Math.random()<.45?Math.floor(rand(0,n)):-1)
    }
    return
   }
   const hurry=s.clock&&s.clock.b<20000||s.arc.due&&s.arc.due-Date.now()<8000,blind=s.arc.veil?.side==='b'||!!under(s.arc.rule?.b,BLIND)
   // He knows only what a player in his chair would know.
   const sight={...structuredClone(s.arc),fen:glimpse(s.arc,'b')}
   sight.hands={w:sight.hands.w.map(real),b:sight.hands.b.map(real)}
   const mine=sight.hands.b.indexOf(NOPE),his=s.arc.undo
   if(mine>=0&&his?.color==='w'&&Math.random()<([YOINK,GOLDEN,REDO].includes(his.id)?.85:.45)){
    await rest(s.arc.last?2100:1500)
    if(live&&!s.end&&!act('b',{use:mine}))setTimeout(()=>feel(5),1500)
    return
   }
   const answer=think(sight,'b',level,fish.current,blind)
   if(!hurry){
    const again=brisk.current
    await rest(again?800:s.arc.last||s.arc.cast?1700:600)
    brisk.current=false
    for(let i=again?1:1+Math.floor(rand(0,3));i>0&&live;i--){const n=s.arc.hands.b.length;glance(Math.random()<.12?30:n?Math.floor(rand(0,n)):-1);await rest(rand(300,650))}
    // Now and then he picks up a card only to put it back.
    if(live&&!again&&s.arc.hands.b.length&&Math.random()<.3){glance(10+Math.floor(rand(0,s.arc.hands.b.length)));await rest(rand(900,1500));glance(-1);await rest(350)}
   }
   const body=await answer
   if(!live||s.end)return
   if(!body){
    // Nothing left but to take back what put him here.
    const last=s.arc.hands.b.map(real).indexOf(NOPE);if(last<0||act('b',{use:last}))rescue()
    return
   }
   glance(-1)
   brisk.current=!body.move
   const said=await opinion('b',body).catch(()=>null);if(!live||s.end)return
   if(act('b',body,said)){rescue();return}
   const taken=s.arc.last
   if(body.move&&taken?.defender&&'qr'.includes(taken.defender.type)&&Math.random()<.75)setTimeout(()=>feel(Math.random()<.4?5:2),1700)
  }
  // Whatever goes wrong in his head, the game must go on.
  function rescue(){
   if(!live||s.end||turn()!=='b')return
   const a=s.arc
   if(picker(a.market)==='b')return act('b',{buy:favourite(a.market),market:-1})
   if(a.market)return act('b',{out:true,market:a.market.n})
   if(a.drawn?.b!=null)act('b',{place:a.hands.b.length<5?a.hands.b.length:-1})
   if(a.offer?.b)return act('b',{rule:false})
   if(a.discard)return act('b',{discard:0})
   const list=options(whole(a),null,situation(whole(a),a.hands.b.map(real),context(a,'b'))).sort(()=>Math.random()-.5)
   for(const m of list)if(!act('b',{slots:[],move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}}))return
  }
  run().catch(e=>{console.warn(e);rescue()})
  return ()=>{live=false}
 },[key,room.end])
 function emote({kind}){if(kind&&Math.random()<.45)setTimeout(()=>feel(2+Math.floor(Math.random()*5)),kind===5?5600:2400)}
 const k=table.current.clock
 return <Guard><Arcana room={room} busy={false} message="" send={send} emote={emote} invite={()=>{}} clocks={k?left:null}/></Guard>
}
