import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {X} from 'lucide-react'
import {CASE,ODDS,RARITY,REFUND,SKINS,roll} from './skins.mjs'
import {BACKS,BOARDS,SKIES,Brook,GLOVES,Inks,TINTS,backVars,keepOwn,keepWear,pieceVars} from './looks'
import {Back} from './Card'
import {Glove} from './Hands'
import {Piece} from './art'
import {calm} from './spells'
import {EmoteArt} from './Emotes'
import {sfx,voice} from './sfx'
import {MateDemo} from './mates'
export const KINDS=[['board','Boards'],['sky','Backgrounds'],['glove','Gloves'],['piece','Pieces'],['take','Captures'],['mate','Checkmates'],['back','Card backs'],['emote','Emotes']]
// The capture skins act themselves out on two squares.
export const TakeDemo=({id})=><span className={'takeDemo t-'+(id||'slide')} aria-hidden="true"><i/><i/><b className="foe"><Piece p={{type:'p',color:'b'}}/></b>{id==='sword'&&<b className="foe half"><Piece p={{type:'p',color:'b'}}/></b>}<b className="hero"><Piece p={{type:'r',color:'w'}}/></b>{id==='sword'&&<Sword/>}</span>
export const Sword=()=><svg className="blade" viewBox="0 0 40 120" aria-hidden="true"><path d="M20 2L28 16V80H12V16Z" fill="#eaf6ff" stroke="#1c2040" strokeWidth="3" strokeLinejoin="round"/><path d="M20 8V80" stroke="#9fc0e0" strokeWidth="3"/><path d="M4 80H36V88H4Z" fill="#ffcf4a" stroke="#5a2c06" strokeWidth="3" strokeLinejoin="round"/><path d="M16 88H24V108H16Z" fill="#8a2c44" stroke="#2a0c1c" strokeWidth="3"/><circle cx="20" cy="112" r="6" fill="#ffcf4a" stroke="#5a2c06" strokeWidth="3"/></svg>
export const BoardChip=({id,men})=>{const b=BOARDS[id]||['#ecc7a6','#6f465f','','','#2a1833','#6c3544'],set={1:'b',2:'q',11:'n',14:'k'};return <span className="boardChip" style={{background:b[4],borderColor:b[5]}} aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{background:(i+(i>>2))%2?b[1]:b[0]}}>{men&&set[i]&&<Piece p={{type:set[i],color:i>7?'w':'b'}}/>}</i>)}</span>}
export const SkyChip=({id,big})=>{const s=SKIES[id]||SKIES[''];return <svg className={'skyChip'+(big?' big':'')} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id={'sc'+id} x2="0" y2="1">{s.g.map((c,i)=><stop key={i} offset={[0,.57,1][i]} stopColor={c}/>)}</linearGradient></defs><rect width="160" height="100" fill={`url(#sc${id})`}/>
 {[[20,12],[52,24],[74,9],[96,30],[122,14],[146,26],[38,38],[110,42]].map(([x,y],i)=><circle key={x} cx={x} cy={y} r={i%3?.7:1.200} fill="#fff"/>)}
 {s.extra==='aurora'&&<g fill="none" strokeWidth="7" strokeLinecap="round" opacity=".55"><path d="M-5 38Q40 12 84 32T170 24" stroke="#5dffc0"/><path d="M-5 48Q46 26 92 42T170 34" stroke="#8a8aff"/></g>}{s.extra==='nebula'&&<g opacity=".5"><ellipse cx="52" cy="28" rx="40" ry="15" fill="#ff4fb8"/><ellipse cx="102" cy="26" rx="44" ry="17" fill="#6a4aff"/></g>}
 {s.extra==='hole'?<g transform="rotate(-14 100 34)"><ellipse cx="100" cy="34" rx="44" ry="8" fill="#ff9a3c" opacity=".8"/><circle cx="100" cy="34" r="17" fill="#ffd08a"/><circle cx="100" cy="34" r="15" fill="#010103"/><path d="M56 34A44 8 0 0 0 144 34" fill="none" stroke="#fff0c8" strokeWidth="2"/></g>:s.moon&&<path fill={s.moon} d="M27 20A9 9 0 1 0 34 31A8 8 0 0 1 27 20"/>}
 {s.hills.map((c,i)=><path key={i} fill={c} d={`M0 ${58+i*9}Q${30+i*9} ${44+i*9} 70 ${60+i*8}T160 ${54+i*9}V100H0Z`}/>)}</svg>}
export const Look=({kind,id})=>kind==='emote'?<EmoteArt id={id}/>:kind==='board'?<BoardChip id={id}/>:kind==='sky'?<SkyChip id={id}/>:kind==='glove'?<Glove name="open" skin={id}/>:kind==='piece'?<span className="lookPieces" style={pieceVars(['w',id],['b',id])}><Piece p={{type:'n',color:'w'}}/><Piece p={{type:'q',color:'b'}}/></span>:kind==='take'?<TakeDemo id={id}/>:kind==='mate'?<MateDemo id={id}/>:<span className="lookBack" style={backVars(id)}><Back/></span>
const Box=({kind})=><svg className="crate" viewBox="0 0 160 120" aria-hidden="true"><path d="M10 44L30 16H130L150 44V108H10Z" fill="#2a2148" stroke="#0c0718" strokeWidth="6" strokeLinejoin="round"/><path d="M10 44H150V60H10Z" fill="#46387a"/><path d="M10 44L30 16H130L150 44Z" fill="#5a489a"/><path d="M34 60V108M126 60V108" stroke="#0c0718" strokeWidth="5"/><rect x="66" y="42" width="28" height="30" rx="4" fill="#ffcf4a" stroke="#5a2c06" strokeWidth="4"/><circle cx="80" cy="54" r="4" fill="#5a2c06"/><path d="M80 56V64" stroke="#5a2c06" strokeWidth="4" strokeLinecap="round"/></svg>
const LONG=46,STOP=40
// The strip rolls past the pointer, clicks at every card and stops on what the server already drew.
function Reel({kind,id,done}){
 const [strip]=useState(()=>Array.from({length:LONG},(_,i)=>i===STOP?id:roll(kind))),row=useRef(),view=useRef()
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
 return <div className="reel" ref={view}><div className="reelRow" ref={row}>{strip.map((v,i)=><div key={i} className="chipCard" style={{'--tint':TINTS[SKINS[kind][v][0]]}}><Look kind={kind} id={v}/><small>{SKINS[kind][v][1]}</small></div>)}</div><u/></div>
}
// bank talks to whoever keeps the brooks: the game server, or the preview's own purse.
export default function Locker({bank,close,start:first='board'}){
 const [box,fill]=useState(null),[tab,turn]=useState(first),[spin,start]=useState(null),[prize,show]=useState(null),[busy,wait]=useState(false),[error,warn]=useState(''),ref=useRef()
 const take=b=>{fill(b);keepWear(b.wear);keepOwn(b.own)}
 useEffect(()=>{ref.current.focus();sfx('whoosh');bank.load().then(take).catch(e=>warn(e.message))},[])
 useEffect(()=>{const k=e=>{if(e.key==='Escape'&&!spin)prize?show(null):close()};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 const call=async job=>{if(busy)return;wait(true);warn('');try{const r=await job();if(r.error)throw Error(r.error);return r}catch(e){warn(e.message)}finally{wait(false)}}
 const open=async()=>{show(null);sfx('coins');const r=await call(()=>bank.open(tab));if(r){fill(b=>({...b,brooks:b.brooks-CASE}));start({kind:tab,id:r.won,twice:r.twice,after:r,key:Math.random()})}}
 const land=()=>{const {kind,id,twice,after}=spin,tier=SKINS[kind][id][0];take(after);start(null);show({kind,id,twice,tier});sfx('coin',0,1+tier*.12);voice(tier>1?5:20);if(tier===3)sfx('great',120)}
 const wear=async id=>{sfx('flip');const r=await call(()=>bank.wear(tab,id));if(r)take(r)}
 const items=Object.entries(SKINS[tab]).sort((a,b)=>a[1][0]-b[1][0]),own=id=>box?.own.includes(tab+':'+id)
 return createPortal(<div className="locker" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Locker"><Inks/><div className="lockerIn">
  <header><h2>Locker</h2>{box&&<Brook n={box.brooks}/>}<button className="tomeClose" aria-label="Close" disabled={!!spin} onClick={close}><X/></button></header>
  <nav>{KINDS.map(([k,name])=><button key={k} aria-pressed={tab===k} disabled={!!spin} onClick={()=>{sfx('leaf');show(null);turn(k)}}>{name}</button>)}</nav>
  <section className="caseStage">{spin?<Reel key={spin.key} {...spin} done={land}/>:prize?<div className={'prize tier'+prize.tier} style={{'--tint':TINTS[prize.tier]}}><Look kind={prize.kind} id={prize.id}/><div><small>{RARITY[prize.tier]}</small><strong>{SKINS[prize.kind][prize.id][1]}</strong>{prize.twice&&<em>Double · +<Brook n={REFUND}/></em>}
    <span>{prize.kind!=='emote'&&box?.wear[prize.kind]!==prize.id&&<button className="primary" disabled={busy} onClick={()=>wear(prize.id)}>Wear it</button>}<button disabled={busy||box?.brooks<CASE} onClick={open}>Again <Brook n={CASE}/></button></span></div></div>
   :<div className="caseIdle"><Box/><div><button className="primary" disabled={!box||busy||box.brooks<CASE} onClick={open}>Open <Brook n={CASE}/></button><div className="odds">{ODDS.map((n,i)=><i key={i} style={{'--tint':TINTS[i]}}>{RARITY[i]} {n}%</i>)}</div></div></div>}</section>
  {error&&<p role="alert">{error}</p>}
  <div className="shelfGrid">{[[null,[0,tab==='emote'?'Point':'Default']],...items].map(([id,[tier,name]])=>{const have=id==null||own(id),on=tab!=='emote'&&(box?.wear[tab]??null)===id
   return <button key={id||'none'} className={'chipCard'+(have?'':' locked')+(on?' on':'')} style={{'--tint':id?TINTS[tier]:'#8a80a8'}} disabled={!have||busy||!!spin||!box} aria-pressed={on} aria-label={name+(have?'':', locked')} onClick={()=>tab!=='emote'&&wear(id)}><Look kind={tab} id={id||''}/><small>{name}</small></button>})}</div>
 </div></div>,document.body)
}
