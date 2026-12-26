import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {X} from 'lucide-react'
import {CASE,EVENTS,ODDS,RARITY,REFUND,SKINS,eventPool,roll,rollEvent} from './skins.mjs'
import {Snowflake} from 'lucide-react'
import {Ball,Gift} from './tricks'
import {Face} from './round'
import {BACKS,BOARDS,SKIES,Brook,FlakeArt,Flakes,GLOVES,Inks,TINTS,backVars,keepOwn,keepWear,pieceVars} from './looks'
import {Back} from './Card'
import {Glove} from './Hands'
import {Piece} from './art'
import {calm} from './spells'
import {EmoteArt} from './Emotes'
import {sfx,voice} from './sfx'
import {MateDemo} from './mates'
export const KINDS=[['board','Boards'],['sky','Backgrounds'],['glove','Gloves'],['piece','Pieces'],['take','Captures'],['mate','Checkmates'],['back','Card backs'],['emote','Emotes'],['hat','Decorations']]
const split=key=>{const i=key.indexOf(':');return {kind:key.slice(0,i),id:key.slice(i+1)}}
// The capture skins act themselves out on two squares.
export const TakeDemo=({id})=><span className={'takeDemo t-'+(id||'slide')} aria-hidden="true"><i/><i/><b className="foe"><Piece p={{type:'p',color:'b'}}/></b>{id==='sword'&&<b className="foe half"><Piece p={{type:'p',color:'b'}}/></b>}<b className="hero"><Piece p={{type:'r',color:'w'}}/></b>{id==='sword'&&<Sword/>}{id==='snowball'&&<em className="tdBall"><Ball/></em>}{id==='gift'&&<em className="tdGift"><Gift/></em>}</span>
export const Sword=()=><svg className="blade" viewBox="0 0 40 120" aria-hidden="true"><path d="M20 2L28 16V80H12V16Z" fill="#eaf6ff" stroke="#1c2040" strokeWidth="3" strokeLinejoin="round"/><path d="M20 8V80" stroke="#9fc0e0" strokeWidth="3"/><path d="M4 80H36V88H4Z" fill="#ffcf4a" stroke="#5a2c06" strokeWidth="3" strokeLinejoin="round"/><path d="M16 88H24V108H16Z" fill="#8a2c44" stroke="#2a0c1c" strokeWidth="3"/><circle cx="20" cy="112" r="6" fill="#ffcf4a" stroke="#5a2c06" strokeWidth="3"/></svg>
export const BoardChip=({id,men})=>{const b=BOARDS[id]||['#ecc7a6','#6f465f','','','#2a1833','#6c3544'],set={1:'b',2:'q',11:'n',14:'k'};return <span className="boardChip" style={{background:b[4],borderColor:b[5]}} aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{background:(i+(i>>2))%2?b[1]:b[0]}}>{men&&set[i]&&<Piece p={{type:set[i],color:i>7?'w':'b'}}/>}</i>)}</span>}
export const SkyChip=({id,big})=>{const s=SKIES[id]||SKIES[''];return <svg className={'skyChip'+(big?' big':'')} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id={'sc'+id} x2="0" y2="1">{s.g.map((c,i)=><stop key={i} offset={[0,.57,1][i]} stopColor={c}/>)}</linearGradient></defs><rect width="160" height="100" fill={`url(#sc${id})`}/>
 {[[20,12],[52,24],[74,9],[96,30],[122,14],[146,26],[38,38],[110,42]].map(([x,y],i)=><circle key={x} cx={x} cy={y} r={i%3?.7:1.200} fill="#fff"/>)}
 {s.extra==='aurora'&&<g fill="none" strokeWidth="7" strokeLinecap="round" opacity=".55"><path d="M-5 38Q40 12 84 32T170 24" stroke="#5dffc0"/><path d="M-5 48Q46 26 92 42T170 34" stroke="#8a8aff"/></g>}{s.extra==='nebula'&&<g opacity=".5"><ellipse cx="52" cy="28" rx="40" ry="15" fill="#ff4fb8"/><ellipse cx="102" cy="26" rx="44" ry="17" fill="#6a4aff"/></g>}
 {s.extra==='hole'?<g transform="rotate(-14 100 34)"><ellipse cx="100" cy="34" rx="44" ry="8" fill="#ff9a3c" opacity=".8"/><circle cx="100" cy="34" r="17" fill="#ffd08a"/><circle cx="100" cy="34" r="15" fill="#010103"/><path d="M56 34A44 8 0 0 0 144 34" fill="none" stroke="#fff0c8" strokeWidth="2"/></g>:s.moon&&<path fill={s.moon} d="M27 20A9 9 0 1 0 34 31A8 8 0 0 1 27 20"/>}
 {s.extra==='peaks'&&[[36,18,40],[92,10,46],[140,22,38]].map(([x,y,w])=><g key={x}><path d={`M${x-w} 90L${x} ${y}L${x+w} 90Z`} fill="#7f9fc8"/><path d={`M${x} ${y}L${x-w*.3} ${y+(90-y)*.3}L${x-w*.1} ${y+(90-y)*.24}L${x+w*.04} ${y+(90-y)*.36}L${x+w*.14} ${y+(90-y)*.24}L${x+w*.3} ${y+(90-y)*.3}Z`} fill="#fff"/></g>)}
 {s.hills.map((c,i)=><path key={i} fill={c} d={`M0 ${58+i*9}Q${30+i*9} ${44+i*9} 70 ${60+i*8}T160 ${54+i*9}V100H0Z`}/>)}
 {s.front==='tree'&&<g transform="translate(112 92)"><path d="M0 -62L20 -32H12L27 -12H-27L-12 -32H-20Z" fill="#247342"/><path d="M-27 -12H27M-20 -32H20" stroke="#fff" strokeWidth="3" strokeLinecap="round"/><path d="M-4 -11H4V0H-4Z" fill="#5a3420"/><circle cy="-63" r="5" fill="#ffe27a"/>{[[-12,-18,'#ff4d4d'],[2,-22,'#ffd34d'],[13,-17,'#5ab4ff'],[-5,-38,'#ff8ad0'],[7,-42,'#ff4d4d']].map(([x,y,c])=><circle key={x} cx={x} cy={y} r="2.600" fill={c}/>)}</g>}
 {s.front==='village'&&[[40,86,1,'#a8483c'],[84,92,.8,'#4a6a9a'],[126,88,1.100,'#4a8a6a']].map(([x,y,k,c])=><g key={x} transform={`translate(${x} ${y}) scale(${k})`}><path d="M-13 -14H13V2H-13Z" fill={c}/><path d="M-18 -13L0 -29L18 -13Z" fill="#fff"/><path d="M-8 -10H-2V-4H-8ZM3 -10H9V-4H3Z" fill="#ffe08a"/></g>)}
 {s.snow&&[[14,40],[34,22],[60,50],[80,30],[104,46],[132,26],[150,52],[46,70],[118,72]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.300" fill="#fff"/>)}</svg>}
export const Look=({kind,id})=>kind==='hat'?<span className="avatar lookHat"><Face pic="0" hat={id}/></span>:kind==='emote'?<EmoteArt id={id}/>:kind==='board'?<BoardChip id={id}/>:kind==='sky'?<SkyChip id={id}/>:kind==='glove'?<Glove name="open" skin={id}/>:kind==='piece'?<span className="lookPieces" style={pieceVars(['w',id],['b',id])}><Piece p={{type:'n',color:'w'}}/><Piece p={{type:'q',color:'b'}}/></span>:kind==='take'?<TakeDemo id={id}/>:kind==='mate'?<MateDemo id={id}/>:<span className="lookBack" style={backVars(id)}><Back/></span>
const Box=({kind})=><svg className="crate" viewBox="0 0 160 120" aria-hidden="true"><path d="M10 44L30 16H130L150 44V108H10Z" fill="#2a2148" stroke="#0c0718" strokeWidth="6" strokeLinejoin="round"/><path d="M10 44H150V60H10Z" fill="#46387a"/><path d="M10 44L30 16H130L150 44Z" fill="#5a489a"/><path d="M34 60V108M126 60V108" stroke="#0c0718" strokeWidth="5"/><rect x="66" y="42" width="28" height="30" rx="4" fill="#ffcf4a" stroke="#5a2c06" strokeWidth="4"/><circle cx="80" cy="54" r="4" fill="#5a2c06"/><path d="M80 56V64" stroke="#5a2c06" strokeWidth="4" strokeLinecap="round"/></svg>
const Present=()=><svg className="crate" viewBox="0 0 160 120" aria-hidden="true"><path d="M18 50H142V112H18Z" fill="#c8202c" stroke="#2a0508" strokeWidth="5" strokeLinejoin="round"/><path d="M10 32H150V54H10Z" fill="#e63a46" stroke="#2a0508" strokeWidth="5" strokeLinejoin="round"/><path d="M70 32H90V112H70Z" fill="#fff3d2"/><path d="M80 32C52 -6 22 6 34 20C42 32 62 32 80 32C98 32 118 32 126 20C138 6 108 -6 80 32Z" fill="#fff3d2" stroke="#2a0508" strokeWidth="5" strokeLinejoin="round"/>{[[42,82],[116,74],[46,104],[112,102]].map(([x,y])=><path key={x} d={`M${x-7} ${y}H${x+7}M${x-3.5} ${y-6}L${x+3.5} ${y+6}M${x+3.5} ${y-6}L${x-3.5} ${y+6}`} stroke="#ffd8d8" strokeWidth="2.500" strokeLinecap="round"/>)}</svg>
const LONG=46,STOP=40
// The strip rolls past the pointer, clicks at every card and stops on what the server already drew.
function Reel({kind,id,done}){
 const [strip]=useState(()=>Array.from({length:LONG},(_,i)=>i===STOP?id:EVENTS[kind]?rollEvent(kind):roll(kind)).map(v=>EVENTS[kind]?split(v):{kind,id:v})),row=useRef(),view=useRef()
 useLayoutEffect(()=>{
  const wide=row.current.children[1].offsetLeft-row.current.children[0].offsetLeft,half=view.current.offsetWidth/2,end=STOP*wide+wide*(.5+(Math.random()-.5)*.62)-half
  if(calm()){row.current.style.transform=`translateX(${-end}px)`;const t=setTimeout(done,400);return ()=>clearTimeout(t)}
  let frame,seen=-1;const start=performance.now(),LAST=6400
  const tick=now=>{
   const t=Math.min(1,(now-start)/LAST),x=end*(1-(1-t)**4),at=Math.floor((x+half)/wide)
   row.current.style.transform=`translateX(${-x}px)`
   if(at!==seen){seen=at;voice(15)}
   if(t<1)frame=requestAnimationFrame(tick);else frame=setTimeout(done,520)
  }
  frame=requestAnimationFrame(tick)
  return ()=>{cancelAnimationFrame(frame);clearTimeout(frame)}
 },[])
 return <div className="reel" ref={view}><div className="reelRow" ref={row}>{strip.map(({kind,id},i)=><div key={i} className="chipCard" style={{'--tint':TINTS[SKINS[kind][id][0]]}}><Look kind={kind} id={id}/><small>{SKINS[kind][id][1]}</small></div>)}</div><u/></div>
}
// bank talks to whoever keeps the brooks: the game server, or the preview's own purse.
export default function Locker({bank,close,start:first='board'}){
 const [box,fill]=useState(null),[tab,turn]=useState(first),[spin,start]=useState(null),[prize,show]=useState(null),[busy,wait]=useState(false),[error,warn]=useState(''),ref=useRef(),party=!!EVENTS[tab]
 const take=b=>{fill(b);keepWear(b.wear);keepOwn(b.own)}
 useEffect(()=>{ref.current.focus();sfx(EVENTS[tab]?'sleigh':'whoosh');bank.load().then(take).catch(e=>warn(e.message))},[])
 useEffect(()=>{const k=e=>{if(e.key==='Escape'&&!spin)prize?show(null):close()};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 const call=async job=>{if(busy)return;wait(true);warn('');try{const r=await job();if(r.error)throw Error(r.error);return r}catch(e){warn(e.message)}finally{wait(false)}}
 const open=async()=>{show(null);sfx(party?'sleigh':'coins');const r=await call(()=>bank.open(tab));if(r){fill(b=>party?{...b,flakes:(b.flakes||0)-CASE}:{...b,brooks:b.brooks-CASE});start({kind:tab,id:r.won,twice:r.twice,after:r,key:Math.random()})}}
 const land=()=>{const {id:won,twice,after}=spin,{kind,id}=EVENTS[spin.kind]?split(won):{kind:spin.kind,id:won},tier=SKINS[kind][id][0];take(after);start(null);show({kind,id,twice,tier});sfx('coin',0,1+tier*.12);voice(tier>1?5:20);if(tier===3)sfx('great',120)}
 const wear=async(id,kind=tab)=>{sfx('flip');const r=await call(()=>bank.wear(kind,id));if(r)take(r)}
 // What belongs to an event shows up on the other shelves once it is his.
 const own=(id,kind=tab)=>box?.own.includes(kind+':'+id),items=party?eventPool(tab).map(p=>({...p,name:SKINS[p.kind][p.id][1]})):[{kind:tab,id:null,tier:0,name:tab==='emote'?'Point':tab==='hat'?'None':'Default'},...Object.entries(SKINS[tab]).filter(([id,v])=>!v[2]||own(id)).sort((a,b)=>a[1][0]-b[1][0]).map(([id,[tier,name]])=>({kind:tab,id,tier,name}))]
 const purse=party?box?.flakes||0:box?.brooks||0,Money=party?Flakes:Brook,cased=party||Object.values(SKINS[tab]).some(v=>!v[2])
 return createPortal(<div className={'locker'+(party?' xmas':'')} ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Locker"><Inks/>{party&&!calm()&&<div className="snowfall" aria-hidden="true">{Array.from({length:26},(_,i)=><i key={i} style={{left:i*37.300%100+'%',width:3+i%4*2,height:3+i%4*2,animationDuration:8+i*7%9+'s',animationDelay:-(i*5.300%16)+'s',opacity:.35+i%5*.12}}/>)}</div>}<div className="lockerIn">
  <header><h2>Locker</h2>{box&&<Brook n={box.brooks}/>}{box&&<Flakes n={box.flakes||0}/>}<button className="tomeClose" aria-label="Close" disabled={!!spin} onClick={close}><X/></button></header>
  <nav>{Object.entries(EVENTS).map(([k,name])=><button key={k} className="eventTab" aria-pressed={tab===k} disabled={!!spin} onClick={()=>{sfx('sleigh');show(null);turn(k)}}><Snowflake/>{name}</button>)}{KINDS.map(([k,name])=><button key={k} aria-pressed={tab===k} disabled={!!spin} onClick={()=>{sfx('leaf');show(null);turn(k)}}>{name}</button>)}</nav>
  {(cased||spin||prize)&&<section className="caseStage">{spin?<Reel key={spin.key} {...spin} done={land}/>:prize?<div className={'prize tier'+prize.tier} style={{'--tint':TINTS[prize.tier]}}><Look kind={prize.kind} id={prize.id}/><div><small>{RARITY[prize.tier]}</small><strong>{SKINS[prize.kind][prize.id][1]}</strong>{prize.twice&&<em>Double · +<Money n={REFUND}/></em>}
    <span>{prize.kind!=='emote'&&box?.wear[prize.kind]!==prize.id&&<button className="primary" disabled={busy} onClick={()=>wear(prize.id,prize.kind)}>Wear it</button>}<button disabled={busy||purse<CASE} onClick={open}>Again <Money n={CASE}/></button></span></div></div>
   :<div className="caseIdle">{party?<Present/>:<Box/>}<div><button className="primary" disabled={!box||busy||purse<CASE} onClick={open}>Open <Money n={CASE}/></button><div className="odds">{ODDS.map((n,i)=><i key={i} style={{'--tint':TINTS[i]}}>{RARITY[i]} {n}%</i>)}</div></div></div>}</section>}
  {error&&<p role="alert">{error}</p>}
  <div className="shelfGrid">{items.map(({kind,id,tier,name})=>{const have=id==null||own(id,kind),wears=kind!=='emote',on=wears&&(box?.wear[kind]??null)===id
   // At the event a second click takes it off again.
   return <button key={kind+(id||'none')} className={'chipCard'+(have?'':' locked')+(on?' on':'')} style={{'--tint':id?TINTS[tier]:'#8a80a8'}} disabled={!have||busy||!!spin||!box} aria-pressed={on} aria-label={name+(have?'':', locked')} onClick={()=>wears&&wear(party&&on?null:id,kind)}><Look kind={kind} id={id||''}/><small>{name}</small></button>})}</div>
 </div></div>,document.body)
}
