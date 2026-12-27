import Tags from './Tags'
import {FEINT,FEIGN,MEDIC,INSURE} from './cards.mjs'
import Draft from './Draft'
import {REINFORCE} from './cards.mjs'
import {FlakePop,Frosted} from './Snow'
import {useDeeper,blend} from './scale'
import {onPace} from './pace'
import {initial,playArc,publicArc,expire,actor,mayRoll} from '../server/arcana.mjs'
import {format,Face as Portrait} from './round'
import {lazy,memo,Suspense,useState,useMemo,useEffect,useLayoutEffect,useRef} from 'react'
import {SlidersHorizontal,Volume2,VolumeX,Box,Grid3x3,BookOpen,ChartColumn,RotateCw,Flame,Eye,Bot as Robot} from 'lucide-react'
import {SQUARES} from '../chess.js'
import {Piece,Ghost,Sky as Scenery} from './art'
import {TRAVEL,GATES,SLASH,ZAP,FIRE,PELT,WINDUP,extra} from './timing'
import {lite} from './lite'
import Wheel,{Bolt,ModTag} from './Wheel'
import {Clock} from './clock'
import Auction,{Sold} from './Auction'
import {LIT,emotesOwned,useWear,GLOVES,Inks,backVars,pieceVars,worn,Brook} from './looks'
import {rim} from './cards.mjs'
import Mates,{SHOW,showFor} from './mates'
import Stunts,{BURN_TIME,EmoteArt,FLAKE,SNOWBALL,LASER,LAST,POINT,REST,SLAM,SNAPS,THINK,emoteName} from './Emotes'
import {EMOTES} from './skins.mjs'
import {say} from './lang'
import {Visit,Volumes} from './Hub'
import {Sword} from './Locker'
import {Face,Back,Reverse,hues,label} from './Card'
import Cast,{FLY,GLIDE} from './Cast'
import Drawn,{pullFrom} from './Drawn'
import Book from './Book'
import Guard from './Guard'
import {Arrows,DrawButton,DrawOffer,Lost,Rematch,Speed,useCall,useKeys} from './comfort'
import {useZoom} from './Zoom'
import Flyers,{pelt,Gift,TINY,dwindle,scope,squeak} from './tricks'
import Stats from './Stats'
import Decree from './Decree'
import {Money,RuleTag,Bomb,Coin as Bishoop} from './Rules'
import {tally,bump} from './tallies'
import Snatch from './Snatch'
import Hands,{Glove} from './Hands'
import Market,{Moves} from './Market'
import Bets,{Slip} from './Bets'
import Memes,{tints,marks} from './Memes'
import {Mark} from './motion'
import Fuse from './Fuse'
import Coin,{LAUNCH,FLIGHT} from './Coin'
import {attach,burst,calm,dust,ring,setTether} from './spells'
import {crunch,thunder,preload,setSound,sfx,hush,shoutOut,voice} from './sfx'
import {pairUp,has,INFINITE,tie,LIGHTNING,WALL,ZOMBIE,SPINNING,spans,SHRINK,DECOY,BOMB,duo,castable,targets,FLIP,REBORN,under,payOf,partners,TWINS,loaded,deck,options,extensions,canPlay,situation,load,isSpell,REDO,GOLDEN,COIN,TOSS,YOINK,SABOTAGE,DOUBLE,MIRROR,FROZEN,BOOMERANG,SWAP,FAKE,GHOST,NOPE,PRESIDENT,PORTAL,FRIENDLY,HOLE,ARMOR,BAN,MUDDLE,guise,PAY,CHESS,CASH,betText,grabs,reaches,PEEK,look,aimed as aimedCard,aims,secret} from './cards.mjs'

// The 3D table is big, so it is fetched only by those who look at it.
const table3=()=>import('./Table'),Table=lazy(()=>table3().then(m=>({default:m.Table})))
// Out over one border and in over the other, for a piece on the flat board.
function overBorder(a,b,way,k,turned){
 const f=q=>q.charCodeAt(0)-97,lo=k-1,hi=8-k,n=hi-lo+1,out=way>0?hi+.6:lo-.6,back=way>0?lo-.6:hi+.6,whole=Math.abs(f(b)+way*n-f(a)),slope=(b[1]-a[1])/(whole||1),row=+a[1]+slope*Math.abs(out-f(a)),t=turned?-100:100
 return {'--ox':t*(out-f(b))+'%','--oy':-t*(row-b[1])+'%','--ix':t*(back-f(b))+'%'}
}
const Sides=({k})=><>{['l','r'].map(c=><u key={c} className={'sideGate '+c} style={{'--k':k}} aria-hidden="true"/>)}</>
// How well everybody played, in Cardsman's eyes.
export const Accuracy=({acc,seats})=>acc&&seats.some(([c])=>acc[c]!=null)?<div className="accRow" aria-label="Accuracy">{seats.filter(([c])=>acc[c]!=null).map(([c,name,tint])=><div key={c} style={tint?{color:tint}:undefined}><b>{acc[c]}%</b><small translate="no">{name}</small></div>)}<i>Accuracy by Cardsman</i></div>:null
export const flatFirst=()=>(localStorage.arcView||(lite()?'flat':''))==='flat'
const Sky=memo(Scenery)
const names={w:'White',b:'Black',r:'rook',n:'knight',p:'pawn',q:'queen',k:'king'}
const pieces={...names,b:'bishop'}
let STAGGER,REACH
onPace(k=>{STAGGER=170*k;REACH=210*k})
const still=()=>{}
const centre=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}

export function Held({snowy,mate,card,index,count,color,order,disabled,discard,marked,alert,trade,wait,fresh,origin,carry,spied,choose,drag,read,turn,look}){
 const ref=useRef(),turned=useRef(false)
 if(read)turned.current=true
 const offset=index-(count-1)/2
 useLayoutEffect(()=>{
  if(calm())return
  const el=ref.current,pile=document.querySelector('.aDeck'),delay=wait+index*(fresh?130:55)
  if(fresh&&(origin||pile)){
   const a=origin||centre(pile),b=centre(el)
   el.animate([
    {transform:`translate(${a.x-b.x}px,${a.y-b.y}px) rotate(14deg) rotateY(180deg) scale(.8)`},
    {transform:`translate(${(a.x-b.x)*.4}px,${(a.y-b.y)*.4-90}px) rotate(-6deg) rotateY(95deg) scale(1.12)`,offset:.55},
    {transform:'none'}],{duration:620,delay,fill:'backwards',easing:'cubic-bezier(.3,.7,.3,1)'})
   // Fading the card itself would flatten its two sides, so its holder hides it until it is dealt.
   el.parentElement.animate([{opacity:0},{opacity:0}],{duration:1,delay,fill:'backwards'})
   sfx('draw',delay+40,.94+index*.05)
   carry(el,delay)
  }else el.animate([{transform:'translateY(130%) rotate(8deg)'},{transform:'translateY(-7%)',offset:.72},{transform:'none'}],{duration:400,delay,fill:'backwards',easing:'ease-out'})
 },[])
 function lean(e){
  const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,s=e.currentTarget.style
  s.setProperty('--ry',(x-.5)*26+'deg');s.setProperty('--rx',(.5-y)*20+'deg');s.setProperty('--mx',x*100+'%');s.setProperty('--my',y*100+'%')
 }
 return <div className={'slot'+(mate?' mate':'')+(read?' read':'')+(spied?' spied':'')+(snowy?' snowy':'')} onPointerEnter={e=>{if(e.pointerType==='mouse'){flick(index);look(index)}}} onPointerLeave={e=>{look(-1);if(read&&e.pointerType==='mouse')turn(card.uid)}} onContextMenu={e=>{e.preventDefault();if(order>=0&&!disabled)choose(index);else turn(card.uid)}} style={{'--t':offset*5.5+'deg','--d':`calc(var(--card)*${(offset*offset*.028).toFixed(3)})`,'--hue':hues[card.id],zIndex:order>=0?20+order:undefined}}>
 <button ref={ref} className={'card'+(alert?' alert':trade?' trade':discard?' doom'+(marked?' marked':''):'')} data-card={index} aria-label={label(card.id)+(read?'. '+deck[card.id][3]:'')} aria-pressed={order>=0||!!marked} aria-disabled={disabled}
  onKeyDown={e=>{if(e.key==='f'||e.key==='F')turn(card.uid)}} onFocus={()=>look(index)} onBlur={()=>look(-1)}
  onPointerMove={lean} onPointerDown={e=>drag(e,index,card.uid,disabled)} onClick={()=>{if(!disabled)choose(index)}}>
  <div className="cTilt"><div className="cFlip"><Face id={card.id} color={color}/>{turned.current?<Reverse id={card.id} color={color}/>:<Back/>}{snowy&&<Frosted/>}</div>{marked&&<b className="cFlame" aria-hidden="true"><Flame/></b>}{spied&&<b className="cEye" aria-hidden="true"><Eye/></b>}{order>=0&&<b className="cOrder">{order+1}</b>}</div></button></div>
}
// Sweeping across the hand riffles the cards, each a touch higher than the last.
let flicked=0
export function flick(i){
 const now=performance.now()
 if(now-flicked<45)return
 flicked=now;sfx('click',0,1+i*.05)
}
// What flies off a face: laughter, sweat, or the bang of a fist.
// The book he is holding, seen from across the table: its covers face you, the pages turn on his side.
function Reading({combos,glove}){
 const [light,dark,shade]=GLOVES[glove]||GLOVES[''],[a,b,c]=combos?['#2b4f90','#14284f','#a9ccf2']:['#a12b4a','#561329','#ecc98f']
 const hand=side=><g transform={side<0?undefined:'matrix(-1 0 0 1 240 0)'}>{[0,1,2,3].map(i=><g key={i}><rect x={-2+[4,0,1,6][i]} y={56+i*19} width={[34,40,38,30][i]} height="18" rx="9" fill={light} stroke="#0a0418" strokeWidth="4"/><path d={`M${8+[4,0,1,6][i]} ${70+i*19}h${[16,22,20,12][i]}`} stroke={shade} strokeWidth="3.500" strokeLinecap="round" opacity=".7"/></g>)}<path d="M-6 50Q-26 60 -26 96Q-26 134 -4 142L6 136V56Z" fill={dark} stroke="#0a0418" strokeWidth="4" strokeLinejoin="round"/></g>
 return <div className="aReads" aria-hidden="true"><svg viewBox="-30 -26 300 190">
  <path d="M16 28L118 14V130L16 140Z" fill="#e3cd9c" stroke="#0a0418" strokeWidth="4" strokeLinejoin="round"/><path d="M224 28L122 14V130L224 140Z" fill="#d4bb86" stroke="#0a0418" strokeWidth="4" strokeLinejoin="round"/>
  <g className="readLeaf"><path d="M120 12Q166 -14 216 2V120H120Z" fill="#fff4d8" stroke="#0a0418" strokeWidth="3.500" strokeLinejoin="round"/></g>
  {[-1,1].map(k=><g key={k} transform={k<0?undefined:'matrix(-1 0 0 1 240 0)'}><path d="M8 40L114 26V146L8 152Z" fill={k<0?a:b} stroke="#0a0418" strokeWidth="5" strokeLinejoin="round"/><path d="M20 51L104 40V135L20 141Z" fill="none" stroke={c} strokeWidth="3"/></g>)}
  <path d="M111 24H129V148H111Z" fill={b} stroke="#0a0418" strokeWidth="4"/><path d="M113 44H127M113 128H127" stroke={c} strokeWidth="4"/>
  {combos?<g transform="translate(66 92)">{[-16,0,16].map((r,i)=><rect key={r} x="-10" y="-20" width="20" height="30" rx="3" transform={`rotate(${r} 0 26)`} fill={['#5a86c8','#8fb6ea','#e4f0ff'][i]} stroke="#0a1430" strokeWidth="3"/>)}</g>:<path d="M74 72A24 24 0 1 0 90 108A20 20 0 0 1 74 72" fill={c}/>}
  {hand(-1)}{hand(1)}</svg></div>
}
// What the server is told when the pointer is over the deck instead of a card.
const DECK=30
function Rival({hat,glove,reading,count,gaze,pic,color,thinking,mood,hand,grab,tint,due,held,shown,skin}){
 const [turned,flip]=useState(null),[near,approach]=useState(null)
 const digs=gaze===DECK,at=!reading&&!digs&&gaze>=0&&gaze%10<count?count-1-gaze%10:-1,middle=(count-1)/2
 return <div className={'aRival'+(reading?' reading':'')+(at>=0||digs?' peering':'')+(held?' holding':'')+(thinking?' thinking':'')} aria-hidden={hand?undefined:true} style={{...skin,'--look':digs?-1:at<0?0:(at-middle)/Math.max(1,middle||1)}}>
 <div className="aHead"><div key={mood?.n} className={'aPic'+(mood?' feel'+mood.kind:'')}>{pic!=null?<Portrait pic={pic} hat={hat}/>:<Piece p={{type:'k',color}}/>}</div>{due&&<Fuse due={due} foe/>}</div>{reading>0&&<Reading key={reading} combos={reading===21} glove={glove}/>}
 <div className={'aBacks'+(hand?' open':'')+(grab?' grab':'')} style={{'--hue':tint}} data-grab={grab?'':undefined} onClick={()=>{if(grab&&!hand&&!grab.each)grab()}}>{hand?hand.map((_,k)=>{
  // He holds his cards facing the other way, so his first card is on your right.
  const i=k,slot=hand.length-1-k,id=hand[slot]
  return <button key={slot+'-'+id} data-slot={slot} className={(i===at?'up ':'')+(near===slot?'near ':'')+(turned===slot?'read':'')} aria-label={'Enemy card: '+label(id)+(turned===slot?'. '+deck[id][3]:'')}
   style={{'--t':(middle-i)*4+'deg','--d':-((i-middle)**2)*2+'px','--o':(middle?i/(middle*2)*100:50)+'%'}}
   onPointerEnter={e=>{if(e.pointerType==='mouse'){flick(k);approach(slot)}}} onPointerLeave={e=>{if(e.pointerType==='mouse'){approach(null);flip(null)}}}
   onClick={()=>{if(grab){grab(slot);approach(null);flip(null)}else if(near!==slot){approach(slot);flip(null)}else if(turned!==slot){sfx('flip',0,.85);flip(slot)}else{approach(null);flip(null)}}} onBlur={()=>{approach(null);flip(null)}}
   onKeyDown={e=>{if(e.key==='f'||e.key==='F')flip(v=>v===slot?null:slot)}}
   onContextMenu={e=>{e.preventDefault();sfx('flip',0,.85);approach(slot);flip(v=>v===slot?null:slot)}}><div className="cFlip"><Face id={id} color={color}/><Reverse id={id} color={color}/></div></button>
 }):Array.from({length:count||0},(_,i)=>{const slot=count-1-i,known=shown?.slot===slot,bare=known&&shown.stay;return <div key={slot} data-slot={slot} onClick={()=>grab?.(slot)} className={(i===at?'up':'')+(bare?' bare':known?' known':'')} style={{'--t':(middle-i)*4+'deg','--d':-((i-middle)**2)*2+'px'}}>{known?<div className="cFlip"><Face id={shown.id} color={color}/><Reverse id={shown.id} color={color}/></div>:<Back/>}</div>})}</div><div className={'foeDeck'+(digs?' up':'')} onPointerEnter={e=>{if(e.pointerType==='mouse')flick(2)}}><Back/><Back/><Back/></div></div>
}
function Player({hat,visit,name,color,ms,active,pic,mood,feel,emotes,cool,blind,hush,twice,coins,rule,lost,children}){
 const [open,toggle]=useState(false),face=pic!=null?<Portrait pic={pic} hat={hat}/>:<Piece p={{type:'k',color}}/>
 const look='aSeal'+(mood?' feel'+mood.kind:'')
 return <div className={'aPlayer'+(active?' on':'')}><div className="sealBox">{feel?<button key={mood?.n} className={look} aria-label="Emotes" aria-expanded={open} onClick={()=>toggle(!open)}>{face}{cool>0&&<svg className="cooling" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" pathLength="1" style={{animationDuration:REST+'ms',animationDelay:cool-REST+'ms'}} key={mood?.n}/></svg>}</button>:<div className={look}>{face}</div>}</div>
 {open&&<div className="aMoods">{(emotes||['point']).map(id=><button key={id} aria-label={emoteName[id]} disabled={cool>0} onClick={()=>{toggle(false);feel(EMOTES.indexOf(id))}}><EmoteArt id={id}/></button>)}</div>}
 <div className="aName">{visit?<button className="aWho" translate="no" onClick={visit}>{name}</button>:<strong>{name}</strong>}{coins!=null&&<Money n={coins}/>}{rule&&<RuleTag rule={rule}/>}{twice>0&&<span className="aTwice" aria-label={twice+' moves left'}>{Array.from({length:twice},(_,i)=><i key={i}/>)}</span>}{hush>0&&<span className="aHush" aria-label={'Clock hidden for '+hush+' moves'}>⏳ {hush}</span>}<Lost men={lost} color={color}/></div>
 {blind?<span className="veil" aria-label="Clock hidden">?:??</span>:<Clock of={ms}/>}{children}</div>
}
export default function Arcana({party,addBot,profileOf,room,busy,message,send,invite,clocks,audio,toggleAudio,peek,emote}){
 const arc=room?.arc,plank=useWear().board,[guest,meet]=useState(null),[mixer,mix]=useState(false),visiting=c=>profileOf&&room?.players?.[c]?()=>meet(c):undefined
 const [game,set]=useState(()=>{
  if(arc)return null
  const params=new URLSearchParams(location.search)
  const seconds=Number(params.get('seconds'))
  const ms=[10,30,60,180,300,600].includes(seconds)?seconds*1000:0
  return {arc:initial(ms>0,params.get('open')==='1',params.get('preget')==='1'),moves:[],ratings:params.get('ratings')==='1',evaluation:params.get('evaluation')==='1',w:ms,b:ms,timed:ms>0,start:ms?Date.now():0,phase:'play'}
 })
 const [ownAudio,mute]=useState(()=>localStorage.sound!=='off'),loud=audio??ownAudio
 useEffect(()=>setSound(loud),[loud])
 const raw=arc||game.arc,cast=raw.cast,castN=cast?.n||0
 // Nobody learns the result, or moves, while the coin is in the air.
 const [settled,settle]=useState(castN),tossing=cast?.id===COIN&&castN!==settled
 const mover=raw.burner||raw.fen.split(' ')[1],acting=tossing?cast.color:mover,owner=arc?room.side:acting
 // On a shared device the table is shown the way the acting player may see it.
 const position=useMemo(()=>arc||publicArc(game,owner),[arc,game,owner])
 const sides=has(position.mod,INFINITE)&&(!arc||room.ready)?(position.edge||0)+1:0;tie(position.mod,position.edge)
 const pits=position.pits?.join(),dudKey=position.duds?.join()
 // The rules see the holes. The table is drawn from the pieces alone, so a new hole does not replay the last move.
 const takeOf=m=>m?.defender&&!m.back?skins[m.color]?.take:null,flyBy=(m,turned)=>{const k=turned?-1:1;return {'--fx':k*Math.sign(m.to.charCodeAt(0)-m.from.charCodeAt(0)),'--fy':k*-Math.sign(m.to[1]-m.from[1])}}
 const board=useMemo(()=>load(position.fen,Object.assign([...(position.pits||[])],{duds:position.duds||[]})),[position.fen,pits,dudKey,sides]),sniped=position.last?.snipe?'s'+(arc?arc.ply:game.moves.length):null,[shotAt,shoot]=useState(sniped),aimed=!!sniped&&sniped!==shotAt,[boomN,boomed]=useState(raw.boom?.n||0),blast=raw.boom?.n>boomN?raw.boom:null,[fell2,land2]=useState(raw.fall?.n||0),falling=(raw.fall?.n||0)>fell2?raw.fall:null,sunk=falling?Math.max(0,(position.edge||0)-1):position.edge||0,scene=useMemo(()=>{const b=load(position.fen);if(falling){for(const k of [...falling.kings].reverse()){const p=b.get(k.to);if(p){b.remove(k.to);b.put(p,k.from)}}for(const g of falling.gone)if(!b.get(g.square))b.put(g.piece,g.square)}for(const g of blast?[...(blast.piece?[blast]:[]),...(blast.more||[])]:[])if(!b.get(g.square))b.put(g.piece,g.square);const l=position.last;if(aimed&&l?.defender)b.put({type:l.defender.type,color:l.defender.color},l.victim||l.to);return b},[position.fen,!!blast,!!aimed,!!falling])
 // Online everyone brings his own look. On this device it is whatever was put on last.
 const [mineWear]=useState(worn),skins=useMemo(()=>arc?{w:room.players?.w?.wear||{},b:room.players?.b?.wear||{}}:{w:mineWear,b:mineWear},[!!arc,JSON.stringify(room?.players?.w?.wear),JSON.stringify(room?.players?.b?.wear)])
 const side=board.turn(),last=position.last,ply=arc?arc.ply:game.moves.length
 useEffect(()=>{
  if(!tossing)return
  const t=setTimeout(()=>settle(castN),calm()?700:TOSS)
  return ()=>clearTimeout(t)
 },[tossing,castN])
 const phase=tossing||raw.market?'wait':!arc?game.phase:!room.ready||room.side!==mover?'wait':arc.discard?'discard':'play'
 const [,tick]=useState(0)
 const left=color=>game[color]-(game.start&&mover===color?Math.max(0,Date.now()-game.start):0)
 const timedOut=game?.start&&left(mover)<=0
 useEffect(()=>{
  if(!game?.start||timedOut)return
  const timer=setTimeout(()=>tick(n=>n+1),Math.max(0,left(mover))+20)
  return ()=>clearTimeout(timer)
 },[game,timedOut])
 if(game)clocks=game.w||game.b?c=>Math.max(0,left(c)):null
 const measured=!!(room||game)?.evaluation,further=useDeeper(!!(measured&&room&&arc&&!room.end&&room.ready),arc,room?.side||'w'),balance=measured?blend(position.bar,further)||0:0
 const before=useRef({}),dealtHand=position.hand
 const hand=tossing&&owner!==cast.color?before.current.hand||dealtHand:dealtHand
 const rivals=position.rival,rivalCount=tossing&&owner===cast.color?before.current.rivals??rivals:rivals
 const shown=position.seen,enemyHand=tossing&&owner===cast.color?before.current.enemyHand||shown:shown
 if(!tossing)before.current={hand:dealtHand,rivals,enemyHand:shown}
 const other=mover==='w'?'b':'w'
 const turnKey=ply+':'+!!position.discard+':'+(position.cast?.n||0)+':'+hand.join(),[raised,raise]=useState({key:'',list:[]}),[from,pick]=useState(''),[choice,ask]=useState(null),[door,enter]=useState(null),inside=door&&door.key===turnKey&&door.from===from&&!!from?door.to:'',promote=choice?.key===turnKey?choice.list:null
 // Raised cards belong to one turn, so a new hand never reads old slots.
 const slots=useMemo(()=>raised.key===turnKey?raised.list:[],[raised,turnKey]),arm=list=>raise({key:turnKey,list})
 const [flat,view]=useState(flatFirst)
 const state=position,veil=state.veil
 // While the enemy thinks, his moves are his business: only the mover's options are worked out.
 const mine=phase==='play'
 const ctx=useMemo(()=>situation(board,mine?hand:[],state),[board,hand,mine,state.shield,state.past,!!veil,state.extra,state.bonus,state.encore,state.rival,state.ice,state.chilled,state.haunts,state.nope,state.copy,state.ban,state.portal?.join(),state.linked,state.armor,state.shell,state.echo,state.dug,JSON.stringify(state.law),state.grave,state.dim,state.decoys?.join(),state.armor2,state.lit?.join()])
 const raisedIds=slots.map(i=>hand[i]),coined=loaded(raisedIds),spell=coined?slots.find(i=>hand[i]===duo(raisedIds)[0]):slots.length===1&&isSpell(hand[slots[0]])?slots[0]:null
 const reach=spell!=null&&reaches(hand[spell])
 // An aimed spell lights up the pieces it can be cast on.
 const pairIds=coined?[hand[spell],...slots.filter(i=>i!==spell).map(i=>hand[i])]:raisedIds,ready2=spell!=null&&castable(board,pairIds,ctx)
 const aiming=spell!=null&&aimedCard(hand[spell])
 const linking=aiming&&spans(hand[spell])
 const moves=useMemo(()=>aiming&&!ready2?[]:aiming?linking&&from?aims(board,hand[spell],ctx,from).map(to=>({from,to})):targets(board,pairIds,ctx).map(from=>({from,to:null})):spell!=null?[]:options(board,slots.length?slots.map(i=>hand[i]):null,ctx),[board,slots,hand,ctx,spell,aiming,linking&&from])
 const available=useMemo(()=>extensions(hand,slots).filter(i=>canPlay(board,hand,[...slots,i],ctx)),[board,slots,hand,ctx,spell])
 const played=last?.ids??(last?.id!=null?[last.id]:[])
 const end=arc?room.end:timedOut?names[other]+' wins on time':game.end
 // Pieces may only look wrong to the player who agreed to it, and never the one he has picked up.
 const fog=under(position.rule,MUDDLE)&&!end?position.rule.seed:null
 const figure=(s,type)=>fog!=null&&s!==from?guise(fog,s,type):type
 const banned=!end&&under(position.rule,BAN)?.piece||null
 const undone=!last&&cast?.undone?.length?cast.undone:null
 // An auction that just ended is shown before anything else goes on.
 const soldN=raw.sold?.n||0,[soldHeard,hearSold]=useState(soldN),unveiling=soldN>soldHeard&&!end
 useEffect(()=>{if(soldN<=soldHeard)return;const t=setTimeout(()=>hearSold(soldN),calm()?1800:3700);return ()=>clearTimeout(t)},[soldN])
 const risen=end||raw.market||unveiling?null:arc?raw.drawn!=null?{color:owner,id:raw.drawn}:null:(()=>{const c=[owner,owner==='w'?'b':'w'].find(c=>raw.drawn?.[c]!=null);return c?{color:c,id:raw.drawn[c]}:null})()
 const nopeReady=!!state.nope&&!risen&&!raw.market&&!end&&!busy&&!tossing&&(!arc||room.ready)
 const lead=(played.length||undone)&&!calm()?FLY+Math.max(0,played.length-1)*STAGGER+540:last&&!calm()?REACH:0
 const hue=slots.length?hues[hand[slots.at(-1)]]:null

 // A portal that closes behind a piece stays open until the piece is through.
 const open=Array.isArray(state.gates)?state.gates:[],[gates,keepGates]=useState(open),gateKey=open.map(g=>g.squares.join()+','+g.side+(g.own?'!':'')).join('|'),shownGates=gates.map(g=>g.squares.join()+','+g.side).join('|')
 const gateAt=s=>{const g=gates.find(g=>g.squares.includes(s));return g?'aGate'+(g.squares[1]===s?' far':'')+(g.side==='b'?' dark':'')+(g.own?' own':'')+(g.side==='x'?' inf':''):''}
 useEffect(()=>{
  if(gates.every(g=>gateKey.includes(g.squares.join()))){keepGates(open);return}
  const t=setTimeout(()=>keepGates(open),calm()?0:lead+TRAVEL+500)
  return ()=>clearTimeout(t)
 },[gateKey])
 const launch=useRef({}),castSeen=useRef(castN)
 // Hands arrive as bare numbers, so give each card an identity to know which one is new.
 const memory=useRef({w:[],b:[],next:1}),dealt=useRef(new Set()),dropped=useRef(null)
 const cards=useMemo(()=>{
  const m=memory.current,old=[...m[owner]]
  if(launch.current?.spent!=null&&castN!==castSeen.current)old.splice(launch.current.spent,1)
  if(arc&&dropped.current&&!position.discard)old.splice(dropped.current.slot,1)
  return m[owner]=hand.map(id=>{const i=old.findIndex(c=>c.id===id);return i<0?{uid:m.next++,id}:old.splice(i,1)[0]})
 },[hand.join(),owner,position.discard,castN])
 useEffect(()=>{for(const c of cards)dealt.current.add(c.uid)},[cards])

 const layer=useRef(),table=useRef(),stage=useRef(),pointer=useRef(null),latest=useRef({})
 const [graded,grade]=useState({}),[reading,flipTo]=useState(null),turnedAt=useRef(0)
 const [marked,mark]=useState(null)
 const [stats,openStats]=useState(false),[reads,read]=useState(false)
 const [casts,conjure]=useState([]),[coin,toss]=useState(null),[snatched,grabbed]=useState(null),[log,note]=useState([])
 const spot=(s,h=0)=>{
  const el=document.querySelector(`.flatBoard [data-sq=${s}]`)
  if(!el)return table.current?.locate(s,h)||{x:innerWidth/2,y:innerHeight/2,size:60}
  return {...centre(el),size:el.getBoundingClientRect().width}
 }
 const theirs=i=>{
  const c=document.querySelectorAll('.aBacks>*'),el=c[Math.min(c.length-1,i+(c.length>>1))]
  return el?{...centre(el),tilt:180,scale:el.offsetWidth/(document.querySelector('.aDeck')?.offsetWidth/.72||150)}:{x:innerWidth/2+(i-(played.length-1)/2)*90,y:-170,tilt:180}
 }
 useEffect(()=>{preload();const off=attach(layer.current);return ()=>{off();hush()}},[])
 // Whose hands do the work. On one shared device it is always the pair at the bottom.
 const flyers=useRef(),hands=useRef(),seat=color=>arc&&color!==room.side?'far':'near'
 const gesture=(color,moments)=>hands.current?.(seat(color),moments)
 const snapAt=(color,p,t=GLIDE)=>{
  const w=document.querySelector('.aDeck')?.offsetWidth/.72||150,far=seat(color)==='far',at=()=>({x:p.x+(far?-1:1)*w*.62,y:p.y+(far?-.5:.12)*w})
  const lean=(far?0:-.06),up=()=>{const q=at();return {x:q.x+(far?-1:1)*w*.03,y:q.y+(far?1:-1)*w*.09}}
  return [{t:t-170,at,pose:'squeeze',rot:lean},{t:t-25,at,pose:'tense',rot:lean-.1},{t:t+45,at:up,pose:'snapped',rot:lean+.16,sharp:true,act:()=>{sfx('snap');const q=at();burst(q.x,q.y,'#fff3b8',14,190)}},{t:t+150,at,pose:'snap',rot:lean+.05},{t:t+470,at,pose:'snap',rot:lean+.05}]
 }
 const lifted=()=>{
  const el=document.querySelector('.flatBoard :is(.aWarp,.aFling)')||document.querySelector(`.flatBoard [data-sq=${last?.to}]>.aLand`)
  if(el){const r=el.getBoundingClientRect();return {x:r.left+r.width*(seat(last.color)==='far'?.5:.95),y:r.top+r.height*.45}}
  return table.current?.grip?.()
 }
 const carrying=useRef(null)
 // Several cards dealt at once are one gesture: the hand goes with the last of them.
 function carry(el,delay){
  const c=carrying.current
  if(c){c.end=Math.max(c.end,delay);if(delay>=c.end)c.el=el;c.start=Math.min(c.start,delay);return}
  carrying.current={el,start:delay,end:delay}
  queueMicrotask(()=>{
   const {el,start,end}=carrying.current,at=()=>{if(!el.isConnected)return null;const r=el.getBoundingClientRect();return {x:r.left+r.width*.7,y:r.top+r.height*.34}}
   carrying.current=null
   gesture(owner,[{t:start-20,at,pose:'pinch'},{t:end+590,at,pose:'pinch'},{t:end+730,at,pose:'open'}])
  })
 }
 // What a move was worth may arrive a moment after the move itself.
 useEffect(()=>{if(position.marks?.length)grade(v=>({...v,...Object.fromEntries(position.marks.map(m=>[m.k,m.g]))}))},[JSON.stringify(position.marks)])
 const seenCast=useRef(castN),[shout,yell]=useState(null)
 const seen=useRef(ply),counter=useRef(0)
 useLayoutEffect(()=>{
  if(seen.current===ply)return
  const jump=ply>seen.current&&ply<=seen.current+2
  seen.current=ply
  pick('');arm([]);ask(null)
  if(jump&&!last&&seenCast.current===castN&&cast?.id!==COIN)note(l=>[...l.slice(-40),{color:board.turn()==='w'?'b':'w',ids:[],ply,unseen:true}])
  seenCast.current=castN
  if(!jump||!last)return
  const lift=calm()?0:lead,down=lift+(flat?430:TRAVEL)*(last.back?2:1)
  if(arc&&last.color===room.side&&played.length)tally(played)
  note(l=>[...l.slice(-40),{...last,ids:played,ply,man:last.promotion?'p':board.get(last.back?last.from:last.exit||last.to)?.type}])
  const own=launch.current.cards;launch.current={}
  if(played.length&&!calm()){
   const to=spot(last.from,.6)
   conjure(played.map((id,i)=>({key:++counter.current,id,color:last.color,to,down:!own&&!enemyHand,delay:i*STAGGER,shift:(i-(played.length-1)/2)*.62,
    from:own?.[i]||theirs(i)})))
  }
  if(played.length){const p=spot(last.from,.6),h=(document.querySelector('.aDeck')?.offsetWidth/.72||150)*1.4;gesture(last.color,snapAt(last.color,{x:p.x,y:Math.max(h*.62,p.y-h*.36)}))}
  if(last.decoy){const p=spot(last.victim||last.to,.6);setTimeout(()=>{voice(10);yell({key:++counter.current,text:'FAKE!',at:p,tone:'fake'});burst(p.x,p.y,'#ffcf5a',50,320)},calm()?0:last.snipe?lift+1150*(calm()?0:1):down)}
  if(last.yeet){sfx('whoosh',lift);setTimeout(()=>yell({key:++counter.current,text:'YEET!',at:spot(last.from,1),tone:'duck'}),lift)}
  if(last.snipe){played.forEach((_,i)=>sfx('burn',lead?FLY+i*STAGGER:0,1+i*.08));return}
  if(last.defender&&!last.back&&!last.seam&&skins[last.color].take){
   // A trained piece needs only a tap.
   const p=spot(last.from,.6),at=()=>p;gesture(last.color,[{t:lift-90,at,pose:'press'},{t:lift+30,at,pose:'press'},{t:lift+110,at,pose:'open'}])
  }else  gesture(last.color,[{t:lift-40,at:lifted,pose:'pinch'},{t:down,at:lifted,pose:'pinch'},{t:down+130,at:lifted,pose:'open'}])
  played.forEach((_,i)=>sfx('burn',lead?FLY+i*STAGGER:0,1+i*.08))
  const style=last.defender&&!last.back&&!last.seam?skins[last.color].take:null,land=calm()?0:lead+(flat?430:TRAVEL)+(style==='sword'?SLASH*.45:style==='laser'?ZAP:style==='snowball'?WINDUP:0),hit=!!last.defender,shot=style==='laser'&&!calm(),balled=style==='snowball'&&!calm(),gonner=shot?lead+FIRE:balled?lead+PELT:land
  if(balled)setTimeout(()=>pelt(spot(last.from,.8),()=>spot(last.victim||last.to,.55),{ms:PELT,size:Math.max(26,spot(last.to).size*.42)}),lead)
  if(style==='gift')setTimeout(()=>{const p=spot(last.victim||last.to,.5);sfx('gift');burst(p.x,p.y,'#ffe08a',40,300);burst(p.x,p.y,'#ee4650',30,260)},land+40)
  if(shot)setTimeout(()=>{
   // A red beam across the board, gone again in a blink.
   const a=spot(last.from,.75),b=spot(last.victim||last.to,.45),d=document.createElement('div');sfx('laser')
   d.className='zapBeam';d.style.cssText=`left:${a.x}px;top:${a.y}px;width:${Math.hypot(b.x-a.x,b.y-a.y)}px;rotate:${Math.atan2(b.y-a.y,b.x-a.x)}rad`;document.body.append(d);setTimeout(()=>d.remove(),320)
  },lead+FIRE)
  if(style==='teleport'){voice(11)}
  if(style==='backflip')sfx('whoosh',lead+60,.9)
  if(style==='fling')setTimeout(()=>voice(25),land)
  // Straight into the picture of whoever owned the piece. It only looks that way.
  if(style==='dropkick'&&!calm())setTimeout(()=>{sfx('slam',0,1.5);const v=last.victim||last.to;flyers.current?.kick({piece:last.defender,from:spot(v,.6),target:seat(last.defender.color)==='far'?'.aRival .aHead':'.aPlayer .aSeal'})},lead+(flat?300:TRAVEL*.72))
  if(style==='sword')setTimeout(()=>voice(24),Math.max(0,land-60))
  sfx(hit&&!shot&&!balled?'capture':'move',Math.max(0,land-20))
  if(last.promotion)sfx('promotion',land+160)
  else if(board.inCheck()&&!end)sfx('check',land+120)
  if(played.includes(PRESIDENT)){const at=spot(last.to,.6);setTimeout(()=>{voice(3);yell({key:++counter.current,text:'GET DOWN!',at:{x:innerWidth/2,y:at.y},tone:'duck'})},Math.max(0,land-TRAVEL*.7))}
  if(last.seam)setTimeout(()=>voice(11),lead+160)
  if(last.exit){
   const tone=q=>{const g=gates.find(g=>g.squares.includes(q));return GATES[g?.side||'w'][g?.squares[1]===q?1:0]}
   const a=spot(last.to,.2),b=spot(last.exit,.2),when=land+(calm()||flat?0:180)
   setTimeout(()=>voice(11),when);ring(a.x,a.y,tone(last.to),a.size*1.7,when);burst(b.x,b.y,tone(last.exit),40,300,when+160);ring(b.x,b.y,tone(last.exit),b.size*1.7,when+160)
  }
  if(last.back)sfx('move',land+TRAVEL-20)
  const target=spot(last.to,.1),tint=played.length?hues[played.at(-1)]:'#ffd58a'
  if(hit){burst(target.x,target.y,shot?'#ff3048':tint,46,430,gonner);burst(target.x,target.y,'#ffdf9e',22,250,gonner)}
  else dust(target.x,target.y,'#e7cfae',land)
  if(played.length){ring(target.x,target.y,tint,target.size*2.4,land,.55);burst(target.x,target.y,tint,38,340,land)}
  if(flat&&(hit||played.length)&&!calm())stage.current.animate([0,-7,6,-4,3,0].map(x=>({translate:x+'px '+-x/2+'px'})),{duration:300,delay:land})
 },[ply])
 useLayoutEffect(()=>{
  const d=dropped.current
  if(!d||position.discard)return
  dropped.current=null
  sfx('burn',calm()?0:FLY)
  if(d.at)gesture(d.color,snapAt(d.color,{x:d.at.x,y:Math.max(120,d.at.y-innerHeight*.16)}))
  if(!calm())conjure(c=>[...c,{key:++counter.current,id:d.id,color:d.color,from:d.at}])
 },[position.discard])
 // Where every card on the table was a moment ago, so a stolen one can start from its old place.
 const places=useRef({mine:[],theirs:[]})
 useEffect(()=>{if(!shout)return;const t=setTimeout(()=>yell(null),1500);return ()=>clearTimeout(t)},[shout])
 // Spells act without a move, so they have their own entrance.
 useLayoutEffect(()=>{
  if(castSeen.current===castN)return
  castSeen.current=seenCast.current=castN
  pick('');arm([])
  if(!cast)return
  if(cast.id===-2){
   note(l=>[...l.slice(-40),{color:cast.color,ids:[],ply:'s'+castN,late:true}])
   launch.current={};voice(14);table.current?.quake?.(.5)
   yell({key:++counter.current,text:'TOO SLOW!',at:{x:innerWidth/2,y:innerHeight*.45},tone:'nope'})
   return
  }
  const foreign=cast.color!==owner,taken=grabs(cast.id)?(foreign?places.current.mine:places.current.theirs)[cast.slot]:null
  const flip=cast.id===COIN,write=()=>note(l=>[...l.slice(-40),{color:cast.color,ids:masked?[]:cast.id<0?[]:[cast.id],hidden:masked||cast.id<0,ply:'s'+castN,spell:true,grade:cast.grade,coin:cast.coin,card:cast.card,place:cast.bump||cast.squares?.join(' ↔ ')||cast.square}])
  if(!flip&&!taken)write()
  const me=arc&&cast.color===room.side,them=arc&&!me
  if(me&&cast.id>=0&&!cast.fizz&&!cast.bump)tally([cast.id])
  if(cast.id===YOINK)arc&&bump(me?'stolen':'robbed')
  if(me&&cast.id===SABOTAGE)bump('burned')
  if(me&&cast.id===NOPE)bump('noped')
  if(me&&cast.fizz)bump('fooled')
  if(me&&cast.coin)bump(cast.coin)
  const own=launch.current.at,king=cast.id===GOLDEN&&board.board().flat().find(p=>p?.type==='k'&&p.color===cast.color)
  launch.current={}
  const a=spot('d4',.3),b=spot('e5',.3),eyed=cast.id===PEEK?(foreign?places.current.mine:places.current.theirs)[cast.slot]:null,to=eyed?{x:eyed.x,y:eyed.y,size:a.size*.7}:taken?{x:taken.x,y:taken.y,size:a.size*.7}:cast.bump||cast.square?spot(cast.bump||cast.square,.4):king?spot(king.square,.6):{x:(a.x+b.x)/2,y:(a.y+b.y)/2,size:a.size*1.6}
  const wait=calm()?0:FLY+540,tint=hues[cast.id]||'#cdb7ff',masked=!arc&&secret(cast.id)&&!cast.fizz&&!cast.bump
  if(cast.bump){
   ring(to.x,to.y,'#dfe6ff',to.size*2.2,0,.6);burst(to.x,to.y,'#b9c7ff',46,320);voice(9)
   yell({key:++counter.current,text:'BOO!',at:to,tone:'ghost'})
   return
  }
  if(cast.fizz){
   const from=own||theirs(0),spotted={x:innerWidth/2,y:innerHeight*.42,size:a.size}
   if(!calm())conjure(c=>[...c,{key:++counter.current,id:cast.card,color:cast.color,to:spotted,down:!own,from}])
   gesture(cast.color,snapAt(cast.color,spotted))
   sfx('burn',calm()?0:FLY)
   const t=setTimeout(()=>{voice(10);yell({key:++counter.current,text:'FAKE!',at:spotted,tone:'fake'});burst(spotted.x,spotted.y,'#ffd0a0',40,300)},calm()?0:FLY+260)
   return ()=>clearTimeout(t)
  }
  if(!calm())conjure(c=>[...c,{key:++counter.current,id:cast.id,color:cast.color,to,down:!own&&!enemyHand,from:own||theirs(0)}])
  gesture(cast.color,snapAt(cast.color,to))
  sfx('burn',calm()?0:FLY)
  if(cast.with)for(const [k,id] of cast.with.entries())if(!calm()&&!masked)conjure(c=>[...c,{key:++counter.current,id,color:cast.color,to,shift:(k+1)*.62,delay:(k+1)*90,down:!own&&!enemyHand,from:own||theirs(k+1)}])
  if(taken){
   const steal=cast.id===YOINK,when=calm()?0:FLY+430,victim=cast.color==='w'?'b':'w'
   ring(to.x,to.y,tint,130,wait,.8);burst(to.x,to.y,tint,34,300,wait)
   if(!calm()){
    if(!steal)conjure(c=>[...c,{key:++counter.current,id:cast.card,color:victim,from:{...taken},small:taken.scale,delay:when+120-FLY}])
    else if(foreign){const back=document.querySelector('.aPic');grabbed({key:++counter.current,id:cast.card,color:victim,from:taken,to:{...(back?centre(back):{x:innerWidth/2,y:40}),scale:.3},delay:when,shown:true})}
   }
   if(!steal)sfx('burn',when+120,.9)
   else if(foreign){const at=()=>{const el=document.querySelector('.snatch');return el?centre(el):{x:taken.x,y:taken.y}};gesture(cast.color,[{t:when-60,at,pose:'pinch'},{t:when+620,at,pose:'pinch'},{t:when+760,at,pose:'open'}])}
   write()
   const t=setTimeout(()=>{if(steal){sfx('yoink');sfx('draw')}},when)
   return ()=>clearTimeout(t)
  }
  if(flip){
   const quiet=calm(),middle={x:to.x,y:to.y,size:a.size}
   const thumb=()=>({x:middle.x,y:middle.y+12})
   gesture(cast.color,[{t:LAUNCH-110,at:thumb,pose:'coin',prop:'coin'},{t:LAUNCH-15,at:()=>({x:middle.x,y:middle.y+24}),pose:'coin',prop:'coin'},{t:LAUNCH+45,at:()=>({x:middle.x,y:middle.y+2}),pose:'flick',sharp:true,act:()=>voice(17)},{t:LAUNCH+260,at:thumb,pose:'flick'}])
   toss({key:++counter.current,at:middle,side:cast.coin,two:cast.coins!=null||cast.with?.filter(v=>v===COIN).length?cast.coins===2?'heads':'tails':null})
   const t=setTimeout(()=>{write();voice(cast.coin==='heads'?5:2);if(cast.coins===2||cast.coins===0)yell({key:++counter.current,text:cast.coins?'3 MOVES!':'DOUBLE TAILS!',at:middle,tone:cast.coins?'cash':'nope'});if(!quiet)table.current?.quake?.(.35)},quiet?0:LAUNCH+FLIGHT)
   return ()=>clearTimeout(t)
  }
  const tight=aimedCard(cast.id)||cast.id===PEEK||cast.id<0
  if(cast.squares&&cast.id===PORTAL){const far=spot(cast.squares[1],.2),c=GATES[cast.color][1];ring(far.x,far.y,c,far.size*2,wait+160,.55);burst(far.x,far.y,c,40,300,wait+160)}
  ring(to.x,to.y,tint,tight?to.size*2:innerWidth*.34,wait,.55);burst(to.x,to.y,tint,tight?40:70,tight?300:560,wait)
  const t=setTimeout(()=>{
   if(cast.id===GOLDEN)sfx('shine')
   else if(cast.id===REBORN)sfx('reborn')
   else if(cast.id===MEDIC||cast.id===INSURE)sfx(cast.id===MEDIC?'bell':'coins')
   else if(cast.id===FEINT||cast.id===FEIGN)sfx('poof',0,1.2)
   else if(cast.id===REINFORCE){sfx('slam',0,1.3);sfx('promotion',120);burst(to.x,to.y,'#ffe08a',60,360);dust(to.x,to.y,'#e8d9b0',30)}
   else if(cast.id!==WALL&&cast.id!==SHRINK&&cast.id!==LIGHTNING)voice({[REDO]:4,[FROZEN]:7,[NOPE]:8,[GHOST]:9,[FAKE]:9,[-1]:9,[PORTAL]:11,[HOLE]:12,[ARMOR]:13}[cast.id]||5)
   if(cast.id===REBORN){table.current?.quake?.(.3);burst(to.x,to.y,'#8dffb0',60,360);if(cast.felled)sfx('capture')}
   if(cast.id===LIGHTNING){thunder();storm({key:++counter.current,x:to.x,y:to.y,size:to.size});table.current?.quake?.(1);burst(to.x,to.y,'#bfe4ff',90,620);burst(to.x,to.y,'#ffffff',40,380);dust(to.x,to.y,'#3a3348',50)}
   if(cast.id===WALL){sfx('bricks');table.current?.quake?.(.5);for(const q of cast.squares||[]){const p=spot(q,.1);dust(p.x,p.y,'#c98a68',34)}}
   if(cast.id===ZOMBIE){burst(to.x,to.y,'#9be04f',70,300);dust(to.x,to.y,'#4d7f28',40)}
   if(cast.id===HOLE)table.current?.quake?.(.4)
   if(cast.id===SHRINK){squeak();if(cast.now)flat?dwindle(document.querySelector(`.flatBoard [data-sq=${cast.square}]>span`)):table.current?.shrink?.(cast.square);else{voice(10);yell({key:++counter.current,text:'FAKE!',at:to,tone:'fake'})}}
   if(cast.id===BOMB&&!cast.with){sfx('tick');sfx('tick',220,1.2);sfx('tick',440,1.5)}
   if(cast.id===NOPE){yell({key:++counter.current,text:'NOPE!',at:to,tone:'nope'});table.current?.quake?.(.8)}
  },wait)
  return ()=>clearTimeout(t)
 },[castN])
 // The dead walk once their master's own move is done.
 const [bolt,storm]=useState(null);useEffect(()=>{if(!bolt)return;const t=setTimeout(()=>storm(null),900);return ()=>clearTimeout(t)},[bolt])
 const decayed=raw.dust,gone3=useRef(decayed?.n||0)
 useEffect(()=>{if(!decayed||decayed.n<=gone3.current)return;gone3.current=decayed.n;const p=spot(decayed.square,.3);sfx('poof',0,.6);if(calm())return;burst(p.x,p.y,'#9be04f',70,340);dust(p.x,p.y,'#4f6a2c',46)},[decayed?.n])
 const lurch=raw.lurch,walked=useRef(lurch?.n||0)
 useLayoutEffect(()=>{
  if(!lurch||lurch.n<=walked.current)return;walked.current=lurch.n;if(calm())return
  const wait=lead+TRAVEL+160,a=spot(lurch.from,.2),b=spot(lurch.to,.2),timers=[]
  if(flat){
   const el=document.querySelector(`.flatBoard [data-sq=${lurch.to}]>span:not(.aFallen)`),up=lurch.rise&&document.querySelector(`.flatBoard [data-sq=${lurch.rise.square}]>span:not(.aFallen)`)
   el?.animate([{translate:`${a.x-b.x}px ${a.y-b.y}px`,rotate:'0deg'},{translate:`${(a.x-b.x)*.66}px ${(a.y-b.y)*.66}px`,rotate:'-14deg'},{translate:`${(a.x-b.x)*.33}px ${(a.y-b.y)*.33}px`,rotate:'14deg'},{translate:'0 0',rotate:'0deg'}],{duration:720,delay:wait,fill:'backwards',easing:'ease-in-out'})
   up?.animate([{opacity:0,translate:'0 60%',scale:'.3'},{opacity:1,translate:'0 0',scale:'1'}],{duration:520,delay:wait+820,fill:'backwards'})
  }else table.current?.lurch?.(lurch,wait)
  timers.push(setTimeout(()=>sfx('slide',0,.55),wait),setTimeout(()=>{sfx(lurch.prey?'capture':'move',0,.8);if(lurch.prey){crunch(1);burst(b.x,b.y,'#9be04f',60,380)}},wait+690))
  if(lurch.rise){const r=spot(lurch.rise.square,.2);timers.push(setTimeout(()=>{sfx('poof',0,.8);burst(r.x,r.y,'#c8ff8a',60,320);ring(r.x,r.y,'#9be04f',r.size*1.6)},wait+840))}
  return ()=>timers.forEach(clearTimeout)
 },[lurch?.n])
 // What the wheel's rule just gave somebody.
 const back=raw.comeback,greeted=useRef(back?.n||0)
 useEffect(()=>{
  if(!back||back.n<=greeted.current)return;greeted.current=back.n;const t=setTimeout(()=>{const p=spot(back.square,.5),c=back.why==='medic'?'#ff8a94':'#c8b2ff';sfx(back.why==='medic'?'shine':'reborn');ring(p.x,p.y,c,p.size*2.200,0,.6);burst(p.x,p.y,c,60,360)},lead+TRAVEL+80);return ()=>clearTimeout(t)
 },[back?.n])
 const boon=raw.boon,given=useRef(boon?.n||0)
 useEffect(()=>{
  if(!boon||boon.n<=given.current)return;given.current=boon.n;const q=last?.exit||last?.to,p=q&&spot(q,.6),wait=lead+TRAVEL+120
  const t=setTimeout(()=>{if(boon.coins){sfx('coins');if(p){burst(p.x,p.y,'#ffd45c',40,330);yell({key:++counter.current,text:'+'+boon.coins,at:p,tone:'cash'})}}else{sfx('draw');sfx('draw',140,1.1)}},wait);return ()=>clearTimeout(t)
 },[boon?.n])
 // The enemy draws too: a card back pinched between his fingers, tucked into his fan.
 const theirsCount=useRef(rivals),theirsPly=useRef(ply)
 useLayoutEffect(()=>{
  const more=rivals>theirsCount.current,moved=ply!==theirsPly.current
  theirsCount.current=rivals;theirsPly.current=ply
  if(!arc||!more||calm())return
  const all=document.querySelectorAll('.aBacks>*'),el=all[enemyHand?0:all.length-1],start=moved&&last?lead+TRAVEL:120
  if(!el)return
  const at=()=>el.isConnected?centre(el):null
  el.animate([{opacity:0},{opacity:0}],{duration:start+240,fill:'backwards'})
  hands.current?.('far',[{t:start,at:()=>{const p=at();return p&&{x:p.x+innerWidth*.16,y:p.y-30}},pose:'pinch',prop:'card'},{t:start+240,at,pose:'pinch',prop:'card'},{t:start+350,at,pose:'open'}])
 },[rivals,ply])
 // He takes his new cards from his own deck, with his own hand.
 const heldBefore=useRef(null),seated=!!arc&&!!room.ready
 useLayoutEffect(()=>{
  const had=heldBefore.current;heldBefore.current={ply,n:rivalCount,seated}
  if(!seated||calm()||end)return
  let n=0
  if(!had?.seated)n=ply||castN?0:rivalCount
  else if(ply>had.ply&&ply<=had.ply+2)n=rivalCount-had.n+(last&&last.color!==owner?played.length:0)
  if(n<=0)return
  const pile=document.querySelector('.foeDeck'),first=ply?lead+(last?.color===owner?380:TRAVEL+160):250,els=[]
  for(let k=rivalCount-Math.min(n,rivalCount);k<rivalCount;k++){const el=document.querySelector(`.aBacks>[data-slot="${k}"]`);if(el)els.push(el)}
  if(!pile||!els.length)return
  const a=centre(pile),scale=pile.offsetWidth/els[0].offsetWidth
  els.forEach((el,i)=>{
   const b=centre(el),x=a.x-b.x,y=a.y-b.y
   el.animate([{transform:`translate(${x}px,${y}px) rotate(-9deg) scale(${scale})`,opacity:1,translate:'0 0'},{transform:`translate(${x*.5}px,${y*.5+46}px) rotate(7deg) scale(1.15)`,offset:.55,translate:'0 0'},{translate:'0 0',opacity:1}],{duration:600,delay:first+i*130,fill:'backwards',easing:'cubic-bezier(.3,.7,.3,1)'})
   sfx('draw',first+i*130+30,.88)
  })
  const el=els.at(-1),to=first+(els.length-1)*130,at=()=>{if(!el.isConnected)return null;const r=el.getBoundingClientRect();return {x:r.left+r.width*.4,y:r.top+r.height*.6}}
  gesture(owner==='w'?'b':'w',[{t:first-20,at,pose:'pinch'},{t:to+570,at,pose:'pinch'},{t:to+700,at,pose:'open'}])
 },[ply,rivalCount,seated])
 // My reroll: the hand reaches for the deck and pulls the top card into the middle, where it turns over.
 const pull=el=>pullFrom(el,m=>gesture(owner,m))
 // He rerolls: a card comes off his deck, then one in his fan burns and the new one takes its place.
 const stirN=useRef(raw.stir?.n||0)
 useLayoutEffect(()=>{
  const v=raw.stir;if(!v||v.n===stirN.current)return
  stirN.current=v.n
  if(!arc||v.side===owner)return
  const backs=[...document.querySelectorAll('.aBacks>[data-slot]')],size=document.querySelector('.aDeck')?.offsetWidth/.72||150,pile=document.querySelector('.foeDeck'),head=centre(document.querySelector('.aHead')),above={x:head.x+size*1.15,y:head.y+size*.35}
  if(v.slot==null){sfx('coins');sfx('draw',160);
   if(calm())return
   const from={...centre(pile),scale:pile.offsetWidth/size},at=()=>{const el=document.querySelector('.snatch');return el?centre(el):null}
   grabbed({key:++counter.current,id:0,color:v.side,from,to:{...above,scale:.62},delay:260,shown:false,skin:backVars(skins[v.side].back)})
   gesture(v.side,[{t:240,at,pose:'pinch'},{t:1000,at,pose:'pinch'},{t:1130,at,pose:'open'}]);return
  }
  const el=backs.find(b=>Number(b.dataset.slot)===v.slot),p=el?centre(el):above
  sfx(v.kept?'draw':'burn',140);if(calm())return
  if(!v.kept)conjure(l=>[...l,{key:++counter.current,id:-1,color:v.side,from:{...p,scale:.6,tilt:180},to:{x:p.x,y:p.y+size*.9,size:size*.5}}])
  if(el){el.animate([{transform:'translateY(-90%) scale(.7) rotate(-14deg)',opacity:0},{transform:'translateY(6%) scale(1.12)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:520,delay:330,fill:'backwards',easing:'ease-out'});ring(p.x,p.y,'#ffd866',size*.8,330,.6)}
 },[raw.stir?.n])
 // Emotes arrive as a number that changes each time; its last digit says which one.
 const [feelings,feel]=useState({}),heard=useRef(room?.emote??0),moodAt=useRef(0)
 // Emotes that need a hand rather than a face.
 const stunts=useRef(),cursorAt=useRef(null),aimSeen=useRef(null)
 // Every cursorAt position as a place on the board, in squares from the corner a1, and back again.
 const toBoard=p=>{
  let best=null;for(const q of SQUARES){const c=spot(q),d=Math.hypot(c.x-p.x,c.y-p.y);if(!best||d<best.d)best={q,c,d}}
  const f=best.q.charCodeAt(0)-97,k=Number(best.q[1])-1,fx=f<7?1:-1,ky=k<7?1:-1,a=spot(String.fromCharCode(97+f+fx)+(k+1)),b=spot(best.q[0]+(k+1+ky)),ux=(a.x-best.c.x)*fx,uy=(a.y-best.c.y)*fx,vx=(b.x-best.c.x)*ky,vy=(b.y-best.c.y)*ky,det=ux*vy-uy*vx||1,dx=p.x-best.c.x,dy=p.y-best.c.y,clip=v=>Math.max(-1.500,Math.min(1.500,v))
  return [f+clip((dx*vy-dy*vx)/det),k+clip((ux*dy-uy*dx)/det)]
 }
 const toScreen=([f,k])=>{const f0=Math.max(0,Math.min(6,Math.floor(f))),k0=Math.max(0,Math.min(6,Math.floor(k))),at=(x,y)=>spot(String.fromCharCode(97+x)+(y+1)),a=at(f0,k0),b=at(f0+1,k0),c=at(f0,k0+1),d=at(f0+1,k0+1),u=f-f0,v=k-k0,m=n=>(a[n]*(1-u)+b[n]*u)*(1-v)+(c[n]*(1-u)+d[n]*u)*v;return {x:m('x'),y:m('y')}}
 const pack=([f,k])=>{const n=v=>Math.max(0,Math.min(63,Math.round((v+1.500)/10*63)));return n(k)*64+n(f)},unpack=n=>[n%64/63*10-1.500,Math.floor(n/64)/63*10-1.500]
 useEffect(()=>{const f=e=>{cursorAt.current={x:e.clientX,y:e.clientY}};addEventListener('pointermove',f,{passive:true});addEventListener('pointerdown',f,{passive:true});return ()=>{removeEventListener('pointermove',f);removeEventListener('pointerdown',f)}},[])
 useEffect(()=>{if(room?.aim!=null)aimSeen.current=room.aim},[room?.aim])
 const react=(color,kind,arg=0)=>{
  const n=++moodAt.current,far=seat(color)==='far',pic=room?.players?.[color]?.pic,base={hat:room?.players?.[color]?.wear?.hat,kind,near:!far,color,pic,skin:skins[color].glove,back:skins[color].back}
  feel(f=>({...f,[color]:{kind,n}}))
  setTimeout(()=>feel(f=>f[color]?.n===n?{...f,[color]:null}:f),LAST[kind]||2300)
  if(kind===POINT){
   const q=SQUARES[arg]||'e4',at=()=>spot(q,.12),back=()=>{const p=at();return {x:p.x+(far?-1:1)*p.size*.42,y:p.y+(far?-1:1)*p.size*.8}},rot=far?-.3:-.34,tap=()=>{const p=at();voice(18);ring(p.x,p.y,'#ffe08a',p.size*1.700,0,.55)}
   hands.current?.(seat(color),[{t:280,at:back,pose:'point',rot},{t:440,at,pose:'point',rot,act:tap},{t:610,at:back,pose:'point',rot},{t:770,at,pose:'point',rot,act:tap},{t:2100,at,pose:'point',rot}])
  }else if(kind===SLAM){
   const at=y=>()=>({x:innerWidth*.5,y:far?innerHeight*(.98-y):innerHeight*y}),hit=()=>{
    const p=at(.66)();sfx('slam');sfx('blast',0,1.500);table.current?.wave?.(far)
    ring(p.x,p.y,'#ffc27a',innerWidth*.5,0,.7);ring(p.x,p.y,'#fff3b8',innerWidth*.3,70,.5);burst(p.x,p.y,'#ffb45e',60,520)
    if(calm())return
    if(flat){const c=[...document.querySelectorAll('[data-sq]')],all=c.map(e=>{const r=e.getBoundingClientRect();return [e,Math.hypot(r.left+r.width/2-p.x,r.top+r.height/2-p.y)]});for(const [e,d] of all)e.querySelector('span')?.animate([{transform:'none'},{transform:'translateY(-85%) rotate(9deg) scale(1.15)',easing:'ease-in'},{transform:'none'}],{duration:480,delay:d*1.100,easing:'ease-out'})
     stage.current.animate([0,16,-10,7,-3,0].map(y=>({translate:'0 '+y+'px'})),{duration:420})}
    document.querySelectorAll('[data-card] .cTilt,.aBacks>*').forEach((e,i)=>e.animate([{translate:'0 0'},{translate:'0 -34px'},{translate:'0 0'}],{duration:420,delay:90+i*45,easing:'ease-out'}))
   }
   hands.current?.(seat(color),[{t:260,at:at(.4),pose:'fist',rot:-.1},{t:560,at:at(.34),pose:'fist',rot:-.24},{t:660,at:at(.66),pose:'fist',rot:0,sharp:true,act:hit},{t:1250,at:at(.66),pose:'fist',rot:0}])
   if(calm())sfx('slam')
  }else if(kind===SNOWBALL){
   const q=SQUARES[arg]||'e4',at=()=>spot(q,.15),own=()=>far?{x:innerWidth/2,y:innerHeight*.12}:{x:innerWidth*.56,y:innerHeight*.8}
   hands.current?.(seat(color),[{t:220,at:own,pose:'fist',rot:-.5},{t:420,at:own,pose:'fist',rot:-.7},{t:520,at:()=>{const a=own(),b=at();return {x:a.x+(b.x-a.x)*.2,y:a.y+(b.y-a.y)*.2}},pose:'open',rot:.2,sharp:true},{t:900,at:own,pose:'open',rot:0}])
   setTimeout(()=>pelt(own,at,{ms:520,size:Math.max(40,at().size*.7),done:()=>{stunts.current?.splat({at,size:at().size});if(flat)document.querySelector(`.flatBoard [data-sq=${q}]>span`)?.animate([{translate:'0 0'},{translate:'0 -22%',rotate:'10deg'},{translate:'0 0'}],{duration:360,easing:'ease-out'});else table.current?.wave?.(far)}}),calm()?0:500)
  }else if(kind===SNAPS||kind===FLAKE){
   const ice=kind===FLAKE,q=last&&(last.exit||last.to),at=()=>q?spot(q,.6):{x:innerWidth/2,y:innerHeight*.42,size:80},p=at()
   gesture(color,snapAt(color,p));if(calm())sfx('snap')
   setTimeout(()=>{const b=at();if(ice)sfx('freeze');else shoutOut('great');stunts.current?.badge({x:b.x,y:b.y-b.size*.2,size:b.size,ice});ring(b.x,b.y,ice?'#a8dcff':'#38e0d0',b.size*3.200,0,.7);burst(b.x,b.y,ice?'#ffffff':'#7ff5ea',70,460)},calm()?0:FLY)
  }else if(kind===LASER){
   aimSeen.current=null
   stunts.current?.play({...base,aim:far?()=>aimSeen.current!=null?toScreen(unpack(aimSeen.current)):toScreen([3.500+Math.sin(performance.now()/420)*2.500,3+Math.cos(performance.now()/610)*2]):()=>cursorAt.current||{x:innerWidth/2,y:innerHeight/2}})
   if(!far&&emote){let sent=-1;const send=()=>{const p=cursorAt.current;if(!p)return;const v=pack(toBoard(p));if(v!==sent){sent=v;emote({aim:v})}};send();const t=setInterval(send,280);setTimeout(()=>clearInterval(t),BURN_TIME)}
  }else{stunts.current?.play(base);if(kind===THINK){voice(6);sfx('leaf',900);sfx('leaf',1900,.9)}}
 }
 useEffect(()=>{
  if(!room||room.emote===heard.current)return
  heard.current=room.emote
  if(room.emote)react(room.side==='w'?'b':'w',Math.floor(room.emote%1e5/1000),room.emote%1000)
 },[room?.emote])
 // One emote every thirty seconds. Pointing first asks for a square.
 const [usedAt,use]=useState({}),[,warm]=useState(0),[pointing,aimAt]=useState(null),coolOf=c=>Math.max(0,(usedAt[c]||0)+REST-Date.now())
 const perform=(color,kind,arg)=>{
  if(coolOf(color))return
  use(u=>({...u,[color]:Date.now()}));setTimeout(()=>warm(n=>n+1),REST+40)
  react(color,kind,arg);emote?.({kind,arg})
 }
 const aimKind=useRef(POINT)
 const express=color=>kind=>{if(coolOf(color))return;if(kind===POINT||kind===SNOWBALL){arm([]);pick('');aimKind.current=kind;aimAt(color)}else perform(color,kind)}
 useEffect(()=>{if(!pointing)return;const k=e=>{if(e.key==='Escape')aimAt(null)};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)},[pointing])
 useEffect(()=>{if(end)aimAt(null)},[end])
 const finished=useRef(!!end),late=useRef(!!end),endWait=useRef(0)
 useEffect(()=>{
  if(!end||finished.current)return
  finished.current=true
  if(!arc||room.solo)sfx('end',lead+900+endWait.current)
  if(arc){bump('games');if(end.startsWith(names[room.side]+' wins'))bump('wins')}
 },[end])
 useEffect(()=>{
  const key=e=>{if(e.key==='Escape'){document.activeElement?.closest?.('.card')?.blur();flipTo(null);latest.current.think?.(null);arm([]);pick('');ask(null);mark(null)}}
  addEventListener('keydown',key)
  return ()=>removeEventListener('keydown',key)
 },[])

 function localMove(body,side=mover){
  const stamp=Date.now()
  const next=structuredClone(game),before=game.moves.length
  if(game.start&&game[mover]<=stamp-game.start){tick(stamp);return}
  if(playArc(next,side,body)){dropped.current=null;return}
  if(next.moves.length!==before||next.end||actor(next.arc)!==mover){
   if(game.start)next[mover]-=Math.max(0,stamp-game.start)
   next.start=game.timed&&!next.end?Date.now():0
  }
  if(next.start&&body.use!=null&&next.arc.cast.id===COIN)next.start+=TOSS
  if(next.start&&(next.arc.mod?.n||0)>(game.arc.mod?.n||0))next.start+=SPINNING
  if(game.timed)next.start=next.end||next.arc.market?0:next.start||Date.now()
  next.phase=next.arc.discard?'discard':'play'
  if(body.swap!=null&&body.buy!=null&&body.swap<game.arc.hands[side].length)memory.current[side]=memory.current[side].filter((_,i)=>i!==body.swap)
  if(body.discard!=null)memory.current[side]=memory.current[side].filter((_,i)=>i!==body.discard)
  if(body.use!=null)memory.current[side]=memory.current[side].filter((_,i)=>i!==body.use)
  if(body.slots?.length)memory.current[side]=memory.current[side].filter((_,i)=>!body.slots.includes(i))
  set(next)
 }
 const held=i=>{const el=document.querySelector(`[data-card="${i}"] .cTilt`);return el?centre(el):{x:innerWidth/2,y:innerHeight}}
 function begin(discard){
  sfx('coins',420,1.15)
  dropped.current={slot:discard,id:hand[discard],color:owner,at:held(discard)}
  if(arc)return send('move',{discard})
  localMove({discard})
 }
 function commit(m){
  launch.current={cards:slots.map(held)}
  const body={slots,move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}}
  if(arc)return send('move',body)
  localMove(body)
 }
 useLayoutEffect(()=>{
  const size=document.querySelector('.aDeck')?.offsetWidth/.72||150,read=(q,by)=>{const out=[];document.querySelectorAll(q).forEach((el,i,all)=>{const r=el.getBoundingClientRect();out[by?all.length-1-i:i]={x:r.left+r.width/2,y:r.top+r.height/2,scale:el.offsetWidth/size}});return out}
  places.current={mine:read('.aFan .cTilt'),theirs:read('.aBacks>*',true)}
 })
 const [patient,treat]=useState(null),sick=patient?.key===turnKey&&spell!=null?patient:null
 function release(chosen,piece){
  if(!piece&&aiming&&chosen&&ready2&&pairIds.includes(MEDIC)){const list=[...new Set(ctx.missing)];if(list.length>1){treat({key:turnKey,square:chosen,list});return}piece=list[0]}
  treat(null)
  if(reach&&!Number.isInteger(chosen)||aiming&&!chosen||!ready2)return
  launch.current={at:held(spell),spent:arc?spell:null}
  const body={use:spell,...(coined?{boost:slots.filter(i=>i!==spell)}:{}),...(reach?{pick:chosen}:{}),...(linking?{squares:chosen}:aiming?{square:chosen}:{}),...(piece?{piece}:{})}
  pick('')
  if(arc)return send('move',body)
  localMove(body)
 }
 function select(s){
  pick(s)
  if(!s||!slots.length)return
  sfx('flip',0,1.35)
  const p=spot(s,.3)
  ring(p.x,p.y,hue,p.size*1.2,0,.6);burst(p.x,p.y,hue,14,170)
 }
 function tap(s){
  if(dreaming&&!pointing)return dream(s)
  if(pointing){const c=pointing;aimAt(null);perform(c,aimKind.current,SQUARES.indexOf(s));return}
  if(linking)return from?s===from?pick(''):moves.some(m=>m.to===s)&&release([from,s]):moves.some(m=>m.from===s)&&select(s)
  if(aiming)return moves.some(m=>m.from===s)&&release(s)
  if(spell!=null)return release()
  const outs=l=>new Set(l.map(m=>m.exit||m.to)).size
  let targets=moves.filter(m=>m.from===from&&m.to===(inside||s)&&(!inside||(m.exit||m.to)===s))
  if(inside&&!targets.length)return enter(null)
  // In at one end. How far he comes out behind the other is up to the player.
  if(!inside&&outs(targets)>1){voice(11);const p=spot(s,.3);ring(p.x,p.y,'#ffd45c',p.size*1.6,0,.6);enter({key:turnKey,from,to:s});return}
  enter(null)
  if(targets.length>1)ask({key:turnKey,list:targets})
  else if(targets.length)commit(targets[0])
  else select(from!==s&&moves.some(m=>m.from===s)?s:'')
 }
 const deal=position.offer&&!end&&!tossing&&!risen&&phase!=='wait'?position.offer:null
 // On one shared device the seats have already turned, so the player who just moved rerolls from the far side.
 const rival=owner==='w'?'b':'w',across=!arc&&!!raw.preget&&!raw.burner
 // A move thought of while the enemy is still thinking. It is played the moment his turn is over, if it still can be.
 const [plan,think]=useState(null),dreaming=!!arc&&room.ready&&!end&&!tossing&&!raw.market&&!risen&&mover!==room.side&&!busy
 useEffect(()=>{
  if(!plan||dreaming||busy)return
  if(end||deal||risen||raw.market||phase!=='play'){if(!tossing)think(null);return}
  const m=plan.to&&options(board,null,ctx).filter(m=>m.from===plan.from&&m.to===plan.to),go=m&&(m.find(m=>m.promotion==='q')||m[0])
  if(!go){think(null);return}
  const t=setTimeout(()=>{think(null);commit(go)},calm()?0:260);return ()=>clearTimeout(t)
 },[plan,dreaming,phase,ply,castN,!!deal])
 function dream(s){
  const p=board.get(s)
  if(p?.color===room.side&&plan?.from!==s){sfx('flip',0,1.2);think({from:s});return}
  if(plan&&!plan.to&&s!==plan.from){sfx('tick',0,1.3);think({...plan,to:s})}else think(null)
 }
 const shownFrom=plan?plan.from:from,shownMoves=plan?plan.to?[plan]:[]:inside?moves.filter(m=>m.from===from&&m.to===inside).map(m=>({from,to:m.exit||m.to})):moves
 useCall(!!arc&&room.ready&&!end&&!busy&&(mover===room.side||!!raw.market)&&!room.solo)
 const canTrade=!deal&&!risen&&!raw.market&&!end&&!tossing&&!busy&&(across?mayRoll(raw,rival)&&enemyHand?.length>0&&position.foeCoins>=position.price:(!arc||room.ready)&&position.rolls&&hand.length>0&&position.coins>=position.price)
 function answer(yes){
  if(yes){
   const gain=payOf(deal,hand.length),at={x:innerWidth/2,y:innerHeight*.36,size:60}
   sfx('coins',560);sfx('coin',650,1.2)
   yell({key:++counter.current,text:'+'+gain,at:{...at,y:innerHeight*.13+30},tone:'cash'})
   if(under(deal,CHESS))hand.forEach((id,i)=>{const p=places.current.mine[i];if(p&&!calm())conjure(c=>[...c,{key:++counter.current,id,color:owner,from:p,delay:i*90}])})
  }else sfx('tear')
  if(arc)send('move',{rule:yes});else localMove({rule:yes})
 }
 function payRoll(){
  const side=across?rival:owner,pile=document.querySelector('.aDeck')
  arm([]);pick('');sfx('coins')
  if(pile){const p=centre(pile);burst(p.x,p.y,'#ffcf4a',40,320)}
  if(arc)send('move',{reroll:true});else localMove({reroll:true},side)
 }
 function placeCard(i,from,spot){
  const {id,color}=risen,mine=color===owner?hand:raw.hands[color].map(look)
  if(i<0){
   sfx('burn',calm()?0:FLY);sfx('coins',calm()?200:FLY+300,1.15)
   if(!calm())gesture(color,snapAt(color,from))
  }else{sfx(spot?'burn':'draw',spot&&!calm()?FLY:120);if(color===owner)bought.current={id,...from}}
  if(!calm()&&spot)conjure(l=>[...l,{key:++counter.current,id:i<0?id:mine[i],color,from:spot}])
  if(arc)send('move',{place:i});else localMove({place:i},color)
 }
 function keepAll(){
  mark(null);sfx('coins')
  if(arc)send('move',{skip:true});else localMove({skip:true})
 }
 // The dealer, the bookie and the informer
 const wares=useRef([]),bought=useRef(null),[known,reveal]=useState(null),[spied,suspect]=useState(null)
 const lively=!end&&!tossing&&!raw.market&&(!arc||room.ready)
 // He waits for the last move to land, takes the middle of the screen, and is gone when the game says so.
 const visitor=end||arc&&!room.ready?null:position.market||null,[stall,pitch]=useState(null),stock=useRef(visitor),[customer,serve]=useState(null)
 if(visitor)stock.current=visitor
 const patience=useMemo(()=>visitor?Date.now()+visitor.endsIn:null,[position]),lastEnds=useRef(patience)
 if(patience)lastEnds.current=patience
 useEffect(()=>{
  if(visitor){const t=setTimeout(()=>{arm([]);pick('');serve(null);pitch({n:visitor.n})},calm()||!ply?0:lead+TRAVEL+350+(falling?2300:0));return ()=>clearTimeout(t)}
  if(!stall)return
  pitch(v=>v&&{...v,leaving:true});sfx('page',0,1.3)
  const t=setTimeout(()=>pitch(null),calm()?0:430);return ()=>clearTimeout(t)
 },[visitor?.n])
 const buyer=arc?owner:customer||owner
 const stockHand=()=>arc||buyer===owner?hand:raw.hands[buyer].map(look)
 // The first click pays and takes it off the table. With a full hand the second one says what goes for it.
 function deal3(i){
  const c=stock.current.cards[i],body={buy:i,market:stock.current.n},p=wares.current[i];sfx(stock.current.draft?'draw':'coins')
  if(p){burst(p.x,p.y,'#ffcf4a',34,280);if(stockHand().length<5)bought.current={id:c.id,x:p.x,y:p.y}}
  if(arc)send('move',body);else localMove(body,buyer)
 }
 function makeRoom(i,swap){
  const c=stock.current.cards[i]
  const p=wares.current[i],gone=swap===stockHand().length
  if(p&&!gone)bought.current={id:c.id,x:p.x,y:p.y}
  {sfx('burn',calm()?0:FLY);sfx('coins',calm()?200:FLY+300,1.15);if(!calm()&&p)conjure(l=>[...l,{key:++counter.current,id:gone?c.id:stockHand()[swap],color:buyer,from:gone?p:{x:p.x,y:Math.min(innerHeight*.72,p.y+230)}}])}
  const body={swap,market:stock.current.n}
  if(arc)send('move',body);else localMove(body,buyer)
 }
 const burnWare=i=>{
  const c=stock.current.cards[i],p=wares.current[i],body={burn:i,market:stock.current.n}
  sfx('burn',calm()?0:FLY);sfx('coins',calm()?200:FLY+300,1.15)
  if(!calm()&&p){gesture(buyer,snapAt(buyer,{x:p.x,y:p.y}));conjure(l=>[...l,{key:++counter.current,id:c.id,color:buyer,from:p}])}
  if(arc)send('move',body);else localMove(body,buyer)
 }
 // On one device each player bids from his own side of the table.
 const placeBid=n=>{const body={bid:n,market:stock.current.n};if(arc)send('move',body);else{localMove(body,buyer);serve(buyer==='w'?'b':'w')}}
 const seating=me=>[me,me==='w'?'b':'w'].map(c=>({color:c,name:who(c),coins:c===owner?position.coins:arc?position.foeCoins:c===me?raw.coins?.[c]||0:undefined,mine:!arc||c===owner,banned:!!under(c===owner?position.rule:arc?null:raw.rule?.[c],CHESS)}))
 const leaveShop=c=>{const body={out:true,market:stock.current.n};if(arc)send('move',body);else{localMove(body,c);serve(c==='w'?'b':'w')}}
 const sales=useRef(position.market)
 useLayoutEffect(()=>{
  const was=sales.current;sales.current=position.market
  if(!was||!position.market||was.n!==position.market.n)return
  position.market.cards.forEach((c,i)=>{
   if(!c.sold||was.cards[i].sold||c.sold===owner)return
   // He got there first.
   const p=wares.current[i];sfx(position.market.draft?'draw':'coins');if(!p||position.market.draft)return
   burst(p.x,p.y,'#ffcf4a',34,280);sfx('yoink')
   const home=document.querySelector('.aBacks'),to=()=>home?centre(home):{x:innerWidth/2,y:80}
   hands.current?.('far',[{t:0,at:()=>p,pose:'pinch',prop:'card'},{t:420,at:to,pose:'pinch',prop:'card'},{t:540,at:to,pose:'open'}])
  })
 },[position.market])
 function wager(i,stake){sfx('coins');if(arc)send('move',{bet:i,stake});else localMove({bet:i,stake})}
 const newsN=position.news?.n||0,heardNews=useRef(newsN),newsOwner=useRef(owner)
 useEffect(()=>{
  const fresh=newsOwner.current===owner&&newsN>heardNews.current
  heardNews.current=newsN;newsOwner.current=owner
  if(!fresh)return
  const {won,stake,pays=2}=position.news,t=setTimeout(()=>{
   const at={x:innerWidth/2,y:innerHeight*.3}
   if(won){sfx('coins');sfx('coin',120,1.3);burst(at.x,at.y,'#ffcf4a',90,520);yell({key:++counter.current,text:'BET WON +'+stake*pays,at,tone:'cash small'})}
   else{voice(22);yell({key:++counter.current,text:'BET LOST',at,tone:'nope small'})}
  },calm()?0:lead+TRAVEL+250)
  return ()=>clearTimeout(t)
 },[newsN,owner])
 // The victim of a sniper stays where he is until the shot falls.
 useEffect(()=>{
  if(!aimed)return
  const q=last.victim||last.to,t=setTimeout(()=>scope(()=>spot(q,.55),()=>shoot(sniped)),calm()?0:lead)
  return ()=>clearTimeout(t)
 },[sniped])
 // The bomb goes off once the move that forgot about it has landed.
 useEffect(()=>{
  if(!blast)return
  const t=setTimeout(()=>{
   const p=spot(blast.square,.4);boomed(blast.n)
   sfx('blast');table.current?.quake?.(1.1);burst(p.x,p.y,'#ff8a3d',110,620);burst(p.x,p.y,'#ffe08a',60,420);ring(p.x,p.y,'#ff5a2c',p.size*4.2);ring(p.x,p.y,'#fff3b8',p.size*2.4,90)
   yell({key:++counter.current,text:'BOOM!',at:p,tone:'nope'})
  },calm()?100:lead+TRAVEL+260)
  return ()=>clearTimeout(t)
 },[blast?.n])
 // Then the edge gives way.
 useEffect(()=>{
  if(!falling)return
  const t=setTimeout(()=>{
   land2(falling.n);sfx('blast',0,.7);sfx('slam',80,.6);sfx('slam',330,.75);sfx('slam',560,.65);if(flat&&!calm())stage.current?.animate([0,-12,10,-9,7,-4,2,0].map(x=>({translate:x+'px '+-x/2+'px'})),{duration:900})
   yell({key:++counter.current,text:'SUDDEN DEATH!',at:{x:innerWidth/2,y:innerHeight*.42},tone:'nope'})
   for(const g of falling.gone){const p=spot(g.square,.2);dust(p.x,p.y,'#cbb8dc')}for(const k of falling.kings){const p=spot(k.to,.2);ring(p.x,p.y,'#ffd866',p.size*2)}
  },calm()?60:lead+TRAVEL+(blast?1300:300))
  return ()=>clearTimeout(t)
 },[falling?.n])
 // One too many: the piece slides past the square it was meant for.
 useEffect(()=>{
  if(!last?.drunk||!ply)return
  const t=setTimeout(()=>{const p=spot(last.to,.6);sfx('slide',0,1.2);yell({key:++counter.current,text:'HIC!',at:p,tone:'ghost'})},calm()?0:lead+TRAVEL)
  return ()=>clearTimeout(t)
 },[ply])
 // A card slips out of his hand, money leaves his purse, and what was hidden comes to light.
 const slipN=useRef(raw.slip?.n||0),tollN=useRef(raw.toll?.n||0),clearN=useRef(0)
 useLayoutEffect(()=>{
  const v=position.slip;if(!v||v.n===slipN.current)return
  slipN.current=v.n
  const el=v.side===owner?document.querySelector('.aHand'):document.querySelector('.aBacks'),p=el?centre(el):{x:innerWidth/2,y:innerHeight*.5},wait=calm()?0:lead+TRAVEL+120
  const t=setTimeout(()=>{
   sfx('leaf');sfx('burn',calm()?0:FLY);yell({key:++counter.current,text:'OOPS!',at:{x:p.x,y:v.side===owner?p.y-150:p.y+90},tone:'ghost'})
   if(!calm())conjure(l=>[...l,{key:++counter.current,id:v.card??-1,color:v.side,from:{x:p.x,y:p.y}}])
  },wait)
  return ()=>clearTimeout(t)
 },[position.slip?.n])
 useEffect(()=>{
  const v=position.toll;if(!v||v.n===tollN.current)return
  tollN.current=v.n
  const t=setTimeout(()=>{sfx('coins',0,.8);yell({key:++counter.current,text:'-'+v.fee,at:{x:innerWidth*(v.side===(arc&&room.side==='b'?'b':'w')?.72:.28),y:innerHeight*.36},tone:'nope small'})},calm()?0:lead+TRAVEL+200)
  return ()=>clearTimeout(t)
 },[position.toll?.n])
 useEffect(()=>{
  const n=position.clear||0;if(!n||n===clearN.current)return
  clearN.current=n;arm([]);pick('');voice(10)
  yell({key:++counter.current,text:'WAIT, WHAT?!',at:{x:innerWidth/2,y:innerHeight*.4},tone:'fake'})
 },[position.clear])
 const peekN=useRef(position.peek?.n||0)
 useEffect(()=>{
  const p=position.peek;if(!p||p.n===peekN.current)return
  peekN.current=p.n
  if(p.side===owner){
   const wait=calm()?0:FLY+560,a=setTimeout(()=>{voice(20);sfx('flip',60);reveal({slot:p.slot,id:p.card})},wait),b=setTimeout(()=>reveal(null),wait+4200)
   return ()=>{clearTimeout(a);clearTimeout(b)}
  }
  // Caught him looking: his hand lifts the corner of your card.
  voice(20);suspect(p.slot)
  const at=()=>{const el=document.querySelector(`[data-card="${p.slot}"] .cTilt`);if(!el)return null;const r=el.getBoundingClientRect();return {x:r.left+r.width*.4,y:r.top+r.height*.2}}
  hands.current?.('far',[{t:120,at,pose:'pinch'},{t:420,at:()=>{const q=at();return q&&{x:q.x+6,y:q.y-22}},pose:'pinch'},{t:1100,at:()=>{const q=at();return q&&{x:q.x+6,y:q.y-22}},pose:'pinch'},{t:1300,at,pose:'open'}])
  const t=setTimeout(()=>suspect(null),3600);return ()=>clearTimeout(t)
 },[position.peek?.n])
 useEffect(()=>{reveal(null)},[ply,castN,rivals])
 // Bluffing: a raised card is held in plain sight, and putting it back is seen too.
 const raisedAt=useRef(-1)
 // The other player sees that you are in a book, and which one. The server forgets after a while, so say it again.
 const [browsing,browse]=useState(-1)
 useEffect(()=>{
  if(browsing<0)return
  peek?.(browsing,true);const t=setInterval(()=>peek?.(browsing,true),8000)
  return ()=>{clearInterval(t);peek?.(-1,true)}
 },[browsing])
 // Combo partners light up: of the picked cards, of the one under the pointer, or of the one just played this turn.
 const [hovered,hover]=useState(-1),justPlayed=useRef({n:castN,ply:-1})
 if(justPlayed.current.n!==castN)justPlayed.current={n:castN,ply}
 const fresh=justPlayed.current.ply===ply&&cast?.color===owner&&!cast.fizz&&!cast.bump?TWINS.find(t=>t.includes(cast.id))?.find(id=>id!==cast.id):null
 const mates=end?[]:[...partners(hand,slots.length?slots:hovered>=0&&hovered<hand.length?[hovered]:[]),...(fresh!=null?hand.flatMap((id,i)=>id===fresh?[i]:[]):[])]
 // The second of two that follow each other waits, already picked, and comes up as soon as the first is played.
 const [queue,line]=useState(null),waits=queue&&queue.key===turnKey&&slots.length===1&&cards[slots[0]]?.uid===queue.first?cards.findIndex(c=>c.uid===queue.uid):-1,joined=i=>phase==='play'&&i!==waits?pairUp(hand,slots,i,s=>canPlay(board,hand,s,ctx)):null,queued=useRef(null)
 if(waits>=0)queued.current={uid:queue.uid,ply,castN}
 useEffect(()=>{
  const q=queued.current;if(!q||q.castN===castN&&q.ply===ply)return;queued.current=null
  const i=q.ply===ply&&cast?.color===owner&&phase!=='discard'?cards.findIndex(c=>c.uid===q.uid):-1;if(i>=0)arm([i])
 },[castN,ply,turnKey])
 const glanceAt=i=>{if(!reads&&raisedAt.current<0)peek?.(i)}
 useEffect(()=>{
  if(!arc)return
  const top=slots.length?10+slots.at(-1):-1
  if(top===raisedAt.current)return
  raisedAt.current=top;peek?.(top)
 },[slots])
 const gaze=room?.gaze??-1,holding=useRef(null)
 useEffect(()=>{
  if(!arc||end)return
  const was=holding.current,at=slot=>()=>{const el=document.querySelector(`.aBacks>[data-slot="${slot}"]`);return el?centre(el):null}
  if(gaze>=20&&gaze<DECK)sfx('leaf')
  if(gaze>=10&&gaze<20){
   holding.current={slot:gaze%10,ply,castN}
   if(was?.slot!==gaze%10){sfx('flip',0,.8);hands.current?.('far',[{t:0,at:at(gaze%10),pose:'pinch'},{t:9000,at:at(gaze%10),pose:'pinch'}],true)}
  }else if(was){
   holding.current=null
   if(was.ply===ply&&was.castN===castN){sfx('flip',0,1.15);hands.current?.('far',[{t:40,at:at(was.slot),pose:'pinch'},{t:190,at:at(was.slot),pose:'open'}])}
  }
 },[gaze])
 // The decree waits for the enemy's move to land, then takes the middle of the screen until it is answered.
 const [decree,present]=useState(null),dealKey=deal?ply+':'+deal.id+(deal.piece||'')+(deal.also?.id??''):null,answered=useRef(null)
 useEffect(()=>{
  if(!dealKey||decree||busy)return
  const t=setTimeout(()=>{arm([]);pick('');present({key:++counter.current,offer:deal,hand:hand.length,dealKey})},calm()||!ply?0:lead+TRAVEL+350)
  return ()=>clearTimeout(t)
 },[dealKey,!!decree,busy])
 useEffect(()=>{if(decree&&!dealKey&&answered.current!==decree.key)present(null)},[dealKey,decree])
 function herald(kind,at){
  const x=innerWidth/2,y=innerHeight*.45
  if(kind==='open')sfx('page')
  if(kind==='land'){table.current?.quake?.(.45);dust(x,y+30,'#ffe2b0');dust(x,y+30,'#e6b877',40);ring(x,y,'#ffe2b0',240,0,.4)}
  if(kind==='stamp'){sfx('stamp');table.current?.quake?.(.6);burst(x,y+20,'#ffcf4a',90,620);ring(x,y,'#ffd866',300)}
  if(kind==='home'){burst(at.x,at.y,'#ffcf4a',30,220);ring(at.x,at.y,'#ffd866',60)}
 }
 const chair=()=>{const el=document.querySelectorAll('.aSide:not(.aTale) .aPlayer')[owner===top?0:1];return el?centre(el):{x:innerWidth/2,y:innerHeight}}
 useEffect(()=>{mark(null)},[ply,castN,hand.join(),phase])
 const full=phase==='discard'&&!risen&&!end&&!deal&&!decree
 function choose(i){
  if(performance.now()-(latest.current.dragged||0)<350)return
  if(hand[i]===NOPE&&nopeReady){
   // A reaction has to be quick: one click is enough.
   launch.current={at:held(i),spent:arc?i:null}
   return arc?send('move',{use:i}):localMove({use:i})
  }
  if(deal)return
  if(phase==='discard'){
   // Burning a card takes two clicks: the first only picks it.
   if(marked!==i){sfx('flip');mark(i);return}
   mark(null)
   return begin(i)
  }
  if(phase!=='play')return
  if(i===waits){sfx('flip',0,.85);line(null);queued.current=null;return}
  const order=slots.indexOf(i),pair=order<0&&!available.includes(i)?joined(i):null
  if(order>=0)queued.current=null
  sfx('flip',0,order>=0?.85:1.1+slots.length*.1)
  pick('')
  if(order<0){const p=held(i);burst(p.x,p.y-30,hues[hand[i]],18,230)}
  if(pair)line(pair.then!=null?{key:turnKey,first:cards[pair.slots[0]].uid,uid:cards[pair.then].uid}:null)
  arm(pair?pair.slots:order>=0?slots.slice(0,order):[...slots,i])
 }
 const usable=i=>i<hand.length&&!end&&!reads&&!stats&&!mixer&&!decree&&!risen&&(hand[i]===NOPE&&nopeReady||!(busy||deal||phase==='wait'||phase==='play'&&slots.indexOf(i)<0&&!available.includes(i)&&i!==waits&&!joined(i)))
 useKeys({card:i=>{if(usable(i))choose(i)},roll:()=>{if(canTrade&&!reads&&!stats)payRoll()}})
 const lens=useRef()
 useZoom(stage,(p,el)=>{lens.current=p;const b=el.querySelector('.flatBoard');if(b){b.style.transformOrigin='0 0';b.style.transform=p.z===1?'':`translate(${p.x+(p.z-1)*b.offsetLeft}px,${p.y+(p.z-1)*b.offsetTop}px) scale(${p.z})`}else table.current?.lens(p)},flat)
 const squareAt=(x,y)=>flat?document.elementFromPoint(x,y)?.closest('[data-sq]')?.dataset.sq:table.current?.at(x,y)
 Object.assign(latest.current,{think,moves,choose,select,tap,slots,release,spell,reach,aiming})
 // A card can also be dragged straight onto a piece.
 function turn(uid){
  const stamp=performance.now()
  if(stamp-turnedAt.current<400)return
  turnedAt.current=stamp
  sfx('flip',0,.85);flipTo(v=>v===uid?null:uid)
 }
 function drag(e,i,uid,off){
  if(e.button)return
  if(e.pointerType!=='mouse'){
   // Holding a card on a touch screen turns it over, like a right click.
   const sx=e.clientX,sy=e.clientY,held=setTimeout(()=>{turn(uid);latest.current.dragged=performance.now()+4000;off=true},430)
   const drop=v=>{
    if(v.type==='pointermove'&&Math.hypot(v.clientX-sx,v.clientY-sy)<12)return
    clearTimeout(held)
    for(const t of ['pointermove','pointerup','pointercancel'])removeEventListener(t,drop)
    if(v.type!=='pointermove'&&latest.current.dragged>performance.now())latest.current.dragged=performance.now()
   }
   for(const t of ['pointermove','pointerup','pointercancel'])addEventListener(t,drop)
  }
  if(phase!=='play'||off)return
  const x=e.clientX,y=e.clientY
  let on=false
  const move=v=>{
   if(off)return
   if(!on&&Math.hypot(v.clientX-x,v.clientY-y)>14){on=true;if(!latest.current.slots.includes(i))latest.current.choose(i)}
   if(on)pointer.current=[v.clientX,v.clientY]
  }
  const stop=v=>{
   removeEventListener('pointermove',move);removeEventListener('pointerup',stop);removeEventListener('pointercancel',stop)
   if(!on)return
   latest.current.dragged=performance.now()
   if(v.pointerType!=='mouse')pointer.current=null
   const under=latest.current.reach&&document.elementFromPoint(v.clientX,v.clientY)?.closest('[data-grab]')
   if(under&&v.type==='pointerup'){const card=document.elementFromPoint(v.clientX,v.clientY).closest('[data-slot]');latest.current.release(card?Number(card.dataset.slot):undefined);return}
   const s=flat?document.elementFromPoint(v.clientX,v.clientY)?.closest('[data-sq]')?.dataset.sq:table.current?.at(v.clientX,v.clientY)
   if(v.type==='pointerup'&&s){
    if(latest.current.aiming)latest.current.tap(s)
    else if(latest.current.spell!=null)latest.current.release()
    else if(latest.current.moves.some(m=>m.from===s))latest.current.select(s)
   }
  }
  addEventListener('pointermove',move);addEventListener('pointerup',stop);addEventListener('pointercancel',stop)
 }
 useEffect(()=>{
  const move=e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches)pointer.current=[e.clientX,e.clientY]}
  addEventListener('pointermove',move)
  return ()=>removeEventListener('pointermove',move)
 },[])
 useEffect(()=>{
  if(!slots.length||calm())return setTether(null)
  const i=slots.at(-1)
  setTether(()=>{
   const el=document.querySelector(`[data-card="${i}"] .cTilt`)
   if(!el)return null
   const r=el.getBoundingClientRect(),a=[r.left+r.width/2,r.top+8]
   if(from){const p=spot(from,.7);return {a,b:[p.x,p.y],color:hue}}
   const p=pointer.current
   return p&&p[1]<r.top-24?{a,b:p,color:hue}:null
  })
  return ()=>setTether(null)
 },[slots,from,flat,hue])

 // The clock of the Bullet rule. The number that arrives is time left, so clocks need not agree.
 const due=useMemo(()=>position.dueIn!=null?Date.now()+position.dueIn:null,[position])
 useEffect(()=>{
  if(!game?.arc.due&&!game?.arc.market||game.end)return
  const t=setInterval(()=>{
   const next=structuredClone(game),late=actor(game.arc),stamp=Date.now()
   if(!expire(next,stamp))return
   if(game.start){next[late]-=Math.max(0,stamp-game.start);next.start=next.end?0:stamp}
   if(game.timed)next.start=next.end||next.arc.market?0:next.start||stamp
   next.phase=next.arc.discard?'discard':'play'
   set(next)
  },200)
  return ()=>clearInterval(t)
 },[game])
 const veneer=played.length?last?.mask||deck[played.at(-1)][2]:null,mark2=last&&[last.from,last.to,last.exit]
 const locked=!dreaming&&(busy||!!deal||phase!=='play'||!!end||!!promote||!!risen||unveiling)
 const flipped=arc?room.side==='b':false,turned=flipped!==(!end&&!!under(position.rule,FLIP))
 const title=end||(raw.market&&(!arc||room.ready)?raw.market.draft?'Card draft':raw.market.lot!=null?'Auction':'Black market':null)||(arc&&!room.ready?'Lobby '+room.code:names[acting]+(tossing?' flips a coin':raw.burner?' has a full hand':mine&&ctx.trapped?' is trapped':board.inCheck()?' in check':' to move'))
 const picks=!end&&phase==='play'?position.law?.picks:null
 const loser=end&&/^(White|Black) wins/.test(end)?end.startsWith('White')?'b':'w':null
 const who=c=>room?.players?.[c]?.name||names[c]
 // A checkmate ends the way the winner likes it.
 const victor=loser?loser==='w'?'b':'w':null,finale=victor&&/checkmate/.test(end)&&!late.current&&!calm()&&SHOW[skins[victor].mate]?skins[victor].mate:null,after=finale?showFor(finale):0,mater=useRef(),[felled,fell]=useState(null);endWait.current=after
 useEffect(()=>{
  if(!end){late.current=false;fell(null);return}
  if(!finale)return
  const q=board.board().flat().find(p=>p?.type==='k'&&p.color===loser)?.square,far=seat(victor)==='far'
  if(!q)return
  const t=setTimeout(()=>mater.current?.play({style:finale,piece:{type:'k',color:loser},at:()=>spot(q,.55),near:!far,pic:room?.players?.[victor]?.pic,hat:room?.players?.[victor]?.wear?.hat,head:'.aRival .aHead',gesture:m=>gesture(victor,m),hide:()=>fell(q),quake:n=>flat?stage.current?.animate([0,-9,8,-6,4,0].map(x=>({translate:x*n+'px '+-x*n/2+'px'})),{duration:380}):table.current?.quake?.(n),shout:(text,at,tone)=>yell({key:++counter.current,text,at,tone})}),lead+TRAVEL+(last?.snipe?1150:320))
  return ()=>clearTimeout(t)
 },[finale,!end])
 const top=flipped?'w':'b',low=flipped?'b':'w'
 const hidden=veil&&(arc?veil.side===room.side:veil.side===side)&&!end
 const hush=c=>veil&&!hidden&&veil.side===c?veil.left:0
 const stolen=cast?.id===YOINK&&cast.color===owner&&castN!==castSeen.current&&!calm()
 const copied=cast?.id===MIRROR&&cast.color===owner&&castN!==castSeen.current&&!calm()
 // Coins left to spend on this turn: two after heads, one for the bonus move.
 const pair=c=>end||tossing||side!==c?0:state.extra?2:state.bonus?1:0
 const purse=c=>c===owner?{coins:position.coins,rule:position.rule}:{coins:position.foeCoins,rule:position.foeRule}
 const canBet=phase==='play'&&!risen&&!unveiling&&!deal&&!decree&&!end&&!busy
 const canFeel=c=>arc?c===room.side&&room.ready:true
 const wait=arc&&raw.preget&&ply&&last?.color===owner?lead+TRAVEL:ply&&!arc?Math.min(lead,650):250
 const waiting=arc&&!room.ready&&!end
 return <div className={'arc'+(pointing?' pointing':'')+(flat?' flat':'')+(waiting?' waiting':'')+(position.bare?' bareKing':'')+(deal?' deciding':full?' full':'')} style={{...backVars(skins[owner].back),...pieceVars(['w',skins.w.piece],['b',skins.b.piece]),'--glow':hue||'#d9a764','--lead':lead+'ms'}}><Sky/><Inks/>
 {waiting&&<div className="tWait duelWait">{['w','b'].map(c=>{const p=room.players?.[c];return <div key={c} className={p?'in':''} style={{'--team':c==='w'?'#efe6ff':'#a78bfa'}}><span>{p?<Portrait pic={p.pic} hat={p.wear?.hat}/>:<Piece p={{type:'k',color:c}}/>}</span><strong translate={p?'no':undefined}>{p?p.name:'Waiting…'}</strong>{!p&&addBot&&<><em><Robot/>Add bot</em><div className="botLevels" role="group" aria-label="Add bot">{['Easy','Medium','Hard'].map((n,i)=><button key={n} disabled={busy} onClick={()=>addBot(i+1)}>{n}</button>)}</div></>}</div>})}</div>}
 <div className="arcTop"><a href={location.pathname}>← SpaceChess</a><span className="aTools">
 <button aria-label="Sound" aria-pressed={loud} onClick={()=>{if(toggleAudio)return toggleAudio();localStorage.sound=loud?'off':'on';mute(!loud)}}>{loud?<Volume2/>:<VolumeX/>}</button>
 <button aria-label="Volume" aria-expanded={mixer} onClick={()=>mix(!mixer)}><SlidersHorizontal/></button>
 <button aria-label={flat?'3D view':'2D view'} onClick={()=>{localStorage.arcView=flat?'3d':'flat';view(!flat)}}>{flat?<Box/>:<Grid3x3/>}{flat?'3D':'2D'}</button>
 <button aria-label="Books" onClick={()=>read(true)}><BookOpen/></button>
 <button aria-label="Card stats" onClick={()=>openStats(true)}><ChartColumn/></button>
 {arc?room.ready&&!end&&<>{!room.solo&&<DrawButton offered={room.draw===room.side} busy={busy} ask={()=>send('draw',{yes:true})}/>}<button disabled={busy} onClick={()=>confirm('Resign this game?')&&send('resign')}>Resign</button></>:<button onClick={()=>{if(confirm('Restart this match?'))location.reload()}}>Restart</button>}</span>{mixer&&<div className="mixer"><Volumes/><Speed/></div>}</div>{arc&&!end&&room.draw&&room.draw!==room.side&&<DrawOffer name={who(room.draw)} busy={busy} answer={yes=>send('draw',{yes})}/>}{guest&&<Visit load={()=>profileOf(guest)} close={()=>meet(null)}/>}
 {(!arc||room.ready)&&<Rival hat={room?.players?.[top]?.wear?.hat} glove={skins[arc?top:owner==='w'?'b':'w'].glove} skin={backVars(skins[arc?top:owner==='w'?'b':'w'].back)} due={due&&!end&&mover!==owner?due:null} held={gaze>=10&&gaze<20} reading={gaze>=20&&gaze<DECK&&!end?gaze:0} shown={known||position.leak&&{...position.leak,stay:true}} grab={reach&&!locked?release:null} tint={hue} hand={enemyHand} count={rivalCount} gaze={gaze} pic={room?.players?.[top]?.pic} color={arc?top:owner==='w'?'b':'w'} thinking={arc&&!end&&acting===top} mood={feelings[arc?top:owner==='w'?'b':'w']}/>}
 <div className="arcLayout">
 <div className="aSide"><Player hat={room?.players?.[top]?.wear?.hat} visit={visiting(top)} name={who(top)} color={top} ms={()=>clocks?.(top)} active={!end&&acting===top} twice={pair(top)} pic={room?.players?.[top]?.pic} blind={hidden} hush={hush(top)} mood={feelings[top]} feel={canFeel(top)?express(top):null} emotes={emotesOwned()} cool={coolOf(top)} {...purse(top)} lost={position.lost?.[top]}>{top===owner?<Bets bets={position.bets} coins={position.coins} ready={canBet} place={wager}/>:position.foeBet&&!end?<Slip bet={position.foeBet}/>:null}</Player>
 {(room||game).evaluation&&<div className="arcMeter" aria-label={'Cardsman '+balance}><div style={{width:(50+45*Math.tanh(balance/6))+'%'}}/>{balance!==0&&<b>{Math.abs(balance)>900?Math.abs(balance)>999?balance>0?'1–0':'0–1':(balance<0?'−':'')+'M'+(1000-Math.abs(balance)):(balance>0?'+':'')+balance}</b>}</div>}
 <Player hat={room?.players?.[low]?.wear?.hat} visit={visiting(low)} name={who(low)} color={low} ms={()=>clocks?.(low)} active={!end&&acting===low} twice={pair(low)} pic={room?.players?.[low]?.pic} blind={hidden} hush={hush(low)} mood={feelings[low]} feel={canFeel(low)?express(low):null} emotes={emotesOwned()} cool={coolOf(low)} {...purse(low)} lost={position.lost?.[low]}>{low===owner?<Bets bets={end?null:position.bets} coins={position.coins} ready={canBet} place={wager}/>:position.foeBet&&!end?<Slip bet={position.foeBet}/>:null}</Player></div>
 <div className="aStage" ref={stage}>
 {!flat&&<Suspense fallback={null}><Table sides={sides} pointing={!!pointing} plank={plank} {...{board:scene,check:board.inCheck(),bricks:position.bricks?.join(),rot:position.rot?.join(),pits:position.pits?.filter(q=>!rim(q,position.edge||0)&&!position.bricks?.includes(q)).join()||undefined,edge:sunk,crack:falling?0:position.crack,gates:shownGates||undefined,armor:state.shell,bombs:end?undefined:state.bombs,flipped:turned,from:shownFrom,moves:shownMoves,last:last?.snipe?null:last,fakes:state.decoys?.join(),picks:picks?.join(),armor2:state.shell2,tap,hue,lead,loser,gone:finale?felled||'':null,undone,fog,banned,owner,skins}} golden={state.shield} ice={state.frost} ghost={state.ghost?.square} api={table} lens={lens} glow={played.length?hues[played.at(-1)]:null} mask={veneer} active={!!slots.length||!!state.encore} disabled={locked&&!pointing} fallback={()=>view(true)}/></Suspense>}
 <div className={'aBoard '+(flat?'flatBoard':'srBoard')+(spell!=null&&!aiming&&!reach?' spellBoard':'')}>{flat&&LIT[plank]&&<div className="bulbs" aria-hidden="true">{Array.from({length:44},(_,i)=>{const k=i%11/10*100,e=i/11|0;return <i key={i} style={{left:[k,100,100-k,0][e]+'%',top:[0,k,100,100-k][e]+'%',background:LIT[plank][i%LIT[plank].length],color:LIT[plank][i%LIT[plank].length],animationDelay:-i%4*.4+'s'}}/>})}</div>}
 {(turned?[...SQUARES].reverse():SQUARES).map((s,i)=>{
 const swapped=last?.swap&&last.from===s,flung=last?.back&&last.from===s,warped=last?.exit===s&&log.length>0,landing=(last?.to===s&&!last.back&&!last.exit||swapped||flung)&&log.length>0,direction=turned?-100:100,start=landing?s===last.from?last.to:last.from:''
 const travel=landing?{'--dx':direction*(start.charCodeAt(0)-s.charCodeAt(0))+'%','--dy':direction*(s[1]-start[1])+'%','--sx':Math.sign(direction*(start.charCodeAt(0)-s.charCodeAt(0))),'--sy':Math.sign(direction*(s[1]-start[1])),...(last.seam&&!swapped&&!flung?overBorder(start,s,last.seam,sides||1,turned):{})}:{}
 const real=scene.get(s),bomb=!end&&state.bombs?.find(b=>b.square===s),p=real&&s!==felled&&{...real,type:figure(s,real.type)},target=shownMoves.some(m=>m.from===shownFrom&&m.to===s)
 const ready=!locked&&!dreaming&&(slots.length>0||state.encore)&&!from&&moves.some(m=>m.from===s)
 return <button key={s} data-sq={s} tabIndex={flat||!locked?0:-1} aria-label={s+(p?' '+names[p.color]+' '+pieces[p.type]:'')} disabled={locked&&!pointing} onClick={()=>tap(s)}
 className={[(i+(i>>3))%2?'aDark':'',mark2?.includes(s)?'aLast':'',position.bricks?.includes(s)?'aBrick':position.pits?.includes(s)&&!rim(s,position.edge||0)?'aHole':'',position.rot?.includes(s)?'aRot':'',s===inside?'aDoor':'',rim(s,sunk)?'aVoid':position.crack&&!falling&&rim(s,position.crack)?'aCrack':'',gateAt(s),s===state.shell||s===state.shell2?'aArmor':'',state.decoys?.includes(s)?'aFake':'',picks?.includes(s)?'aPick':'',ready?'aReady':'',s===shownFrom?'aFrom'+(plan?' aPlan':''):'',plan?.to===s?'aPlan':'',target?'aTarget':'',real?.type==='k'&&real.color===state.shield?'aGold':'',s===state.frost?'aIced':'',s===state.ghost?.square?'aGhost':'',banned&&real?.type===banned&&real.color===owner?'aBanned':'',real?.type==='k'&&real.color===side&&board.inCheck()?'aCheck':''].join(' ')}>
 {flat&&log.length>0&&last?.defender&&!last.snipe&&(last.victim||last.to)===s&&<span className={'aFallen'+(takeOf(last)&&!last.seam?' f-'+takeOf(last):'')} style={flyBy(last,turned)} key={'x'+ply}><Piece p={last.defender}/>{takeOf(last)==='sword'&&!last.seam&&<><Piece p={last.defender}/><Sword/></>}{takeOf(last)==='gift'&&!last.seam&&<Gift/>}</span>}{flat&&log.length>0&&last?.second&&last.exit===s&&<span className="aFallen" key={'z'+ply}><Piece p={last.second}/></span>}
 {flat&&p&&<span className={warped?'aWarp':landing?flung?last.snipe?'':'aFling':'aLand'+(last.yeet?' yeeted':'')+(last.seam?' overSide':'')+(takeOf(last)&&!last.seam&&s===last.to?' t-'+takeOf(last):''):''} style={travel} key={s+(landing||warped?ply:'')}><Piece p={p}/>{landing&&veneer&&<i style={{color:hues[played.at(-1)]}}><Ghost type={veneer}/></i>}</span>}{flat&&bomb&&<span className={'aBomb'+(bomb.fuse<2?' hot':'')} key={'b'+bomb.fuse}><Bomb/><b>{bomb.fuse}</b></span>}
 <small>{i%8===0?s[1]:''}{i>=56?s[0]:''}</small></button>
 })}{sides>0&&flat&&<Sides k={sides-1}/>}</div>
 <Arrows stage={stage} at={squareAt} spot={spot} wipe={ply+!!end} cancel={()=>{if(!plan)return false;think(null);return true}}/>
 {sick&&!promote&&<div className="aPromote" onClick={()=>treat(null)}>{sick.list.map(t=><button key={t} aria-label={pieces[t]} onClick={e=>{e.stopPropagation();release(sick.square,t)}}><Piece p={{type:t,color:side}}/></button>)}</div>}
 {!end&&(state.medics||state.policies)&&<Tags spot={spot} tags={[...(state.policies||[]).map(p=>({kind:'coin',...p})),...(state.medics||[]).map(m=>({kind:'medic',...m,color:m.side}))]}/>}
 {promote&&<div className="aPromote" onClick={()=>ask(null)}>{promote.map(m=><button key={m.promotion} aria-label={pieces[m.promotion]} onClick={()=>{ask(null);commit(m)}}><Piece p={{type:m.promotion,color:side}}/></button>)}</div>}
 {end&&<div className="aEnd" role="status" style={after?{animationDelay:lead+TRAVEL+500+after+'ms'}:null}><strong>{end.split(' by ')[0]}</strong>{room?.paid?.side===room?.side&&room?.paid?.n>0&&<em className="earned">+<Brook n={room.paid.n}/></em>}{end.includes(' by ')&&<span>{end.split(' by ')[1]}</span>}<Accuracy acc={position.acc} seats={['w','b'].map(c=>[c,who(c)])}/>{arc?<>{!room.solo&&<Rematch mine={!!room.again?.includes(room.side)} theirs={room.again?.replace(room.side,'').length||0} busy={busy} ask={()=>send('rematch')}/>}{room.solo&&<button className="primary" onClick={()=>location.reload()}>Play again</button>}<a className="primary" href={location.pathname}>Leave</a></>:<button className="primary" onClick={()=>location.reload()}>Play again</button>}</div>}
 </div>
 <div className="aSide aTale">{(!arc||room.ready)&&<Moves n={position.round} hot={!!(position.crack||position.edge)}/>}{(!arc||room.ready)&&<ModTag mod={position.mod}/>}<h2 aria-live="polite">{title}</h2>
 {message&&<p role="status">{message}</p>}
 {arc&&!room.ready&&<button className="primary" onClick={invite}>Copy invite link</button>}{arc&&!room.ready&&party}
 <ol>{log.filter(m=>!m.spell).slice(-6).reverse().map(m=><li key={m.ply} className={m.color}><Piece p={{type:m.man||'p',color:m.color}}/><div><span>{m.say||m.late?m.say||'Too slow':m.unseen?'Moved unseen':m.hidden?'Hidden card':m.place?m.place:m.spell?m.coin?(m.coin==='heads'?'Two moves':'Turn skipped'):m.card!=null?deck[m.card][0]:names[m.color]:m.from+' → '+(m.exit||m.to)}{m.promotion?' = '+pieces[m.promotion]:''}</span></div>{(graded[m.ply]||m.grade&&(room||game).ratings)?<em className="graded" style={{color:tints[graded[m.ply]||m.grade]}}><Mark grade={graded[m.ply]||m.grade} marks={marks}/>{graded[m.ply]||m.grade}</em>:m.grade&&!(room||game).ratings&&<em>{m.grade}</em>}</li>)}</ol></div>
 </div>
 <div className={'aHand'+(phase==='wait'||end?' resting':'')}>
 <div className="aFan" key={owner}>{!end&&cards.map((c,i)=>{
 const order=i===waits?1:slots.indexOf(i)
 return <Held snowy={room?.snow?.includes(i)} mate={mates.includes(i)&&order<0} key={c.uid} card={c} index={i} count={cards.length} color={owner} order={order} discard={phase==='discard'} marked={full&&marked===i} alert={c.id===NOPE&&nopeReady} wait={stolen||copied?FLY+430-i*130:wait} fresh={!dealt.current.has(c.uid)} carry={carry} spied={spied===i||position.bareSlot===i} origin={bought.current?.id===c.id&&!dealt.current.has(c.uid)?bought.current:stolen&&i===cards.length-1?places.current.theirs[cast.slot]:copied&&i===cards.length-1?{x:innerWidth/2,y:innerHeight*.4}:null}
  disabled={!(c.id===NOPE&&nopeReady)&&(busy||!!deal||phase==='wait'||phase==='play'&&order<0&&!available.includes(i)&&!joined(i))} choose={choose} drag={drag} turn={turn} read={reading===c.uid} look={n=>{hover(n);(arc?glanceAt:still)(n)}}/>})}</div>
 <div className="aDeck" onPointerEnter={e=>{if(e.pointerType==='mouse'){flick(2);if(arc)glanceAt(DECK)}}} onPointerLeave={()=>{if(arc)glanceAt(-1)}}><Back/><Back/><Back/>{!end&&<button className="reroll" aria-label={'Reroll a card for '+position.price+' bishoops'} disabled={!canTrade} onClick={payRoll}><RotateCw/><Bishoop/>{position.price}</button>}</div>
 {due&&!end&&mover===owner&&<Fuse due={due}/>}
 {full&&<div className="aFull" role="status"><strong>Hand full</strong><div className="fullModes">
 <button className="burnMode" onClick={()=>{if(marked!=null)choose(marked)}}><Flame/><em>{marked!=null?'Burn '+deck[hand[marked]][0]:'Burn 1 card'}</em><span className="gain">+{CASH}<Bishoop/></span></button>
 <button className="skipBurn" aria-label={'Skip for '+position.skipPrice+' bishoops'} disabled={busy||position.coins<position.skipPrice} onClick={keepAll}>Skip<Bishoop/>{position.skipPrice}</button></div></div>}
 </div>
 {casts.map(({key,...c})=><Cast key={key} {...c} skin={backVars(skins[c.color]?.back)} done={()=>conjure(list=>list.filter(v=>v.key!==key))}/>)}
 {snatched&&<Snatch {...snatched} key={snatched.key} done={()=>grabbed(null)}/>}
 {shout&&<div className={'shout '+shout.tone} key={shout.key} style={{left:shout.at.x,top:shout.at.y}} aria-hidden="true">{shout.text}</div>}
 {reads&&<Book seen={k=>browse(k==='combos'?21:20)} close={()=>{browse(-1);read(false)}}/>}
 {stats&&<Stats close={()=>openStats(false)}/>}
 {decree&&<Decree key={decree.key} offer={decree.offer} hand={decree.hand} home={chair} effect={herald} answer={yes=>{answered.current=decree.key;answer(yes)}} done={()=>present(null)}/>}
 {coin&&<Coin key={coin.key} at={coin.two?{...coin.at,x:coin.at.x-Math.max(96,coin.at.size*.9)}:coin.at} side={coin.side} done={()=>toss(null)}/>}{coin?.two&&<Coin key={coin.key+'b'} at={{...coin.at,x:coin.at.x+Math.max(96,coin.at.size*.9)}} side={coin.two} twin done={still}/>}<Flyers api={flyers}/>
 {risen&&<Drawn key={risen.id+':'+position.price+':'+ply} id={risen.id} color={risen.color} hand={arc||risen.color===owner?hand:raw.hands[risen.color].map(look)} busy={busy} place={placeCard} pull={pull}/>}
 {stall&&stock.current?.lot!=null&&!stall.leaving&&<Auction key={'a'+stall.n} market={arc?position.market||stock.current:publicArc(game,buyer).market||stock.current} ends={lastEnds.current} busy={busy} buyer={buyer} choose={serve} leave={leaveShop} bid={placeBid} seats={seating(buyer)}/>}
 {unveiling&&<Sold sold={raw.sold} seats={seating(owner)}/>}
 {stall&&stock.current?.draft&&<Draft market={stock.current} ends={lastEnds.current} leaving={stall.leaving} busy={busy} buyer={buyer} pick={deal3} seats={seating(buyer)} spots={wares}/>}
 {stall&&stock.current&&!stock.current.draft&&stock.current.lot==null&&<Market key={stall.n} market={stock.current} ends={lastEnds.current} leaving={stall.leaving} busy={busy} buyer={buyer} choose={serve} buy={deal3} swap={makeRoom} burn={burnWare} leave={leaveShop} spots={wares}
  seats={[owner,rival].map(c=>({color:c,name:who(c),mine:!arc||c===owner,coins:c===owner?position.coins:arc?position.foeCoins:raw.coins?.[c]||0,hand:c===owner?hand:arc?null:raw.hands[c].map(look),banned:!!under(c===owner?position.rule:arc?null:raw.rule?.[c],CHESS)}))}/>}
 <Guard quiet><Memes on={!!(room||game).ratings} last={last} ply={ply} fen={position.fen} end={end} hold={after} lead={lead+(last?.ids?.length?250:0)} spot={spot} stage={stage} report={(n,g)=>grade(v=>({...v,[n]:g}))}/></Guard>
 {bolt&&<Bolt key={bolt.key} x={bolt.x} y={bolt.y} size={bolt.size} seed={bolt.key}/>}{(!arc||room.ready)&&<Wheel mod={position.mod} mods={position.mods}/>}
 <FlakePop n={room?room.flakes||0:null}/><Stunts api={stunts}/><Mates api={mater}/><Hands api={hands} skins={{near:skins[arc?room.side:owner].glove,far:skins[arc?(room.side==='w'?'b':'w'):owner].glove}} backs={{near:skins[arc?room.side:owner].back,far:skins[arc?(room.side==='w'?'b':'w'):owner].back}}/>
 <canvas className="spells" ref={layer} aria-hidden="true"/>
 </div>
}
