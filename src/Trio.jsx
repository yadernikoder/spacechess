import Tags from './Tags'
import {FEINT,FEIGN,MEDIC,INSURE} from './cards.mjs'
import Draft from './Draft'
import {REINFORCE} from './cards.mjs'
import {FlakePop} from './Snow'
import {pelt} from './tricks'
import {useWire} from './wire'
import {lazy,memo,Suspense,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Volume2,VolumeX,Box,Grid3x3,BookOpen,Flag,Flame,Link2,Bot,X,RotateCw} from 'lucide-react'
import {Piece,Sky as Scenery} from './art'
import {Face as Portrait,format} from './round'
import {Face,Back,hues} from './Card'
import {Accuracy,Held,flick} from './Arcana'
import {marks,tints} from './Memes'
import {Mark} from './motion'
import Cast,{FLY,GLIDE} from './Cast'
import Coin,{LAUNCH,FLIGHT} from './Coin'
import Hands from './Hands'
import Book from './Book'
import {TINT} from './tint'
import {Clock} from './clock'
import {lite} from './lite'
import Wheel,{Bolt,ModTag} from './Wheel'
import {pairUp,INFINITE,LIGHTNING,WALL,ZOMBIE,spans} from './cards.mjs'
import {tie3} from './trio.mjs'
import {backVars,emotesOwned,Brook} from './looks'
import {attach,burst,calm,dust,ring} from './spells'
import {crunch,thunder,preload,setSound,sfx,hush,voice,shoutOut} from './sfx'
import Zoom from './Zoom'
import Flyers,{dwindle,scope,squeak} from './tricks'
import {Bomb} from './Rules'
import {GOLDEN,REBORN,SHRINK,BOMB,MUDDLE,FLIP,WHEEL,guise,duo} from './cards.mjs'
import Wrath,{Hearts} from './Boss'
import {lay,kin,mate as partner,shore,targets,castable} from './trio.mjs'
import {Arrows,DrawButton,DrawOffer,Lost,Rematch,useCall,useKeys,useSeat} from './comfort'
import Drawn,{pullFrom} from './Drawn'
import Decree from './Decree'
import Bets from './Bets'
import Market,{Moves} from './Market'
import Auction,{Sold} from './Auction'
import Fuse from './Fuse'
import {Money,RuleTag,Coin as Bishoop} from './Rules'
import Stunts,{BURN_TIME,EmoteArt,FLAKE,SNOWBALL,LASER,LAST,POINT,REST,SLAM,SNAPS,THINK,emoteName} from './Emotes'
import {EMOTES} from './skins.mjs'
import Mates,{SHOW,showFor} from './mates'
import {deck,extensions,isSpell,loaded,partners,aimed,COIN,NOPE,PORTAL,YOINK,SABOTAGE,CASH,CHESS,under} from './cards.mjs'
import {SIDES,ALL,xy,setup,moves as options,plain,canPlay,aims,usable,chooses,trapped} from './trio.mjs'
const TrioTable=lazy(()=>import('./TrioTable'))
const Sky=memo(Scenery),names={r:'Red',b:'Blue',g:'Green',y:'Gold'},still=()=>{}
const centre=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}
// Where the others sit, seen from each chair.
const SEATS={r:{b:'left',g:'right'},b:{g:'top',r:'right'},g:{b:'top',r:'left'}},seatOf=(me,c)=>SIDES.length===4?['','left','top','right'][(SIDES.indexOf(c)-SIDES.indexOf(me)+4)%4]:SEATS[me][c]
// The table a game is played on decides the colors and the seats.
function dress(mode){lay(mode);const boss=mode==='boss';names.r=boss?'The Boss':'Red';TINT.r=boss?'#c86bff':'#ff6170'}
// From a square to a column and a row on the flat board, turned so that your own men are at the bottom.
const tall=()=>SIDES.length===4?13:10,flatAt={r:(x,y)=>[x,tall()-y],b:(x,y)=>[tall()-y,13-x],g:(x,y)=>[y,x],y:(x,y)=>[13-x,y]}
export const Dyes=()=><svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs>{[SIDES.length===3&&names.r!=='Red'?['r','#d9a8ff','#6a24a8','#1e0838']:['r','#ffb3ae','#e0394a','#8d1530'],['y','#fff0b0','#e0a81c','#8a5a06'],['b','#b5dcff','#3f8fe6','#173f8c'],['g','#c0f5d0','#3bb56c','#12603a']].map(([c,...l])=><linearGradient key={c} id={'dye-'+c} x2=".6" y2="1">{l.map((v,i)=><stop key={i} offset={[0,.5,1][i]} stopColor={v}/>)}</linearGradient>)}</defs></svg>
const Man=({p})=><span className="tMan" style={{'--inkw':`url(#dye-${p[0]})`}}><Piece p={{type:p[1],color:'w'}}/></span>
function Flat({v,side,from,moves,ready,tap,flip,picks}){
 const goals=new Set(from?moves.filter(m=>m.from===from).map(m=>m.to):[]),check=new Set((v.check||[]).map(c=>c+'k')),wide=side==='r'||side==='y',H=tall(),has=(l,s)=>(l||[]).some(h=>h.square===s)
 return <div className="triFlat" style={{'--cols':wide?14:H+1,'--rows':wide?H+1:14}}>{ALL.map(s=>{
  const [x,y]=xy(s),[c0,r0]=flatAt[side](x,y),[c,r]=flip?[(wide?13:H)-c0,(wide?H:13)-r0]:[c0,r0],bomb=v.bombs?.find(b=>b.square===s),p=v.board[s],own=y<3?'r':y>10?'y':x<3?'b':x>10?'g':'',gate=(v.portals||[]).find(g=>g.squares.includes(s))
  return <button key={s} data-sq={s} aria-label={s+(p?' '+names[p[0]]+' '+p[1]:'')} style={{gridColumn:c+1,gridRow:r+1,...(own?{'--own':TINT[own]}:{})}} className={((x+y)%2?'':'dark')+(own?' own':'')+(s===from?' sel':ready.has(s)&&!from?' can':'')+(goals.has(s)?p?' hit':' dot':'')+(v.last&&[v.last.from,v.last.exit||v.last.to].includes(s)?' was':'')+(check.has(p)?' check':'')+(has(v.holes,s)?v.holes.find(h=>h.square===s).edge?' void':v.holes.find(h=>h.square===s).wall?' brick':' pit':v.crack&&shore(s)<=v.crack?' crack':'')+(gate?' gate'+gate.squares.indexOf(s):'')+(has(v.zombies,s)?' rot':'')+(gate?.inf?' inf':'')+(has(v.ice,s)?' iced':'')+(has(v.armor,s)?' armed':'')+(has(v.decoys,s)?' fake':'')+(picks?.includes(s)?' pick':'')} onClick={()=>tap(s)}>{p&&<Man key={v.last?.to===s?v.last.n:p} p={p}/>}{bomb&&<span className={'aBomb'+(bomb.fuse<2?' hot':'')}><Bomb/><b>{bomb.fuse}</b></span>}</button>})}{v.mod?.id===INFINITE&&[0,1].map(w=>{const k=v.edge||0,cell=(x,y)=>{const [c,r]=flatAt[side](x,y);return flip?[(wide?13:H)-c,(wide?H:13)-r]:[c,r]},x=w?13-k:k,ys=ALL.map(q=>xy(q)).filter(q=>q[0]===x&&!has(v.holes?.filter(h=>h.edge),ALL.find(s=>xy(s)[0]===x&&xy(s)[1]===q[1]))).map(q=>q[1]);if(!ys.length)return null;const a=cell(x,Math.min(...ys)),b=cell(x,Math.max(...ys)),n=cell(w?x-1:x+1,ys[0]),e=cell(x,ys[0]),dx=Math.sign(e[0]-n[0]),dy=Math.sign(e[1]-n[1]);return <u key={w} aria-hidden="true" className={'sideGate tSide '+(w?'r':'l')+(dy?' across':'')} style={{gridColumn:(Math.min(a[0],b[0])+1)+'/'+(Math.max(a[0],b[0])+2),gridRow:(Math.min(a[1],b[1])+1)+'/'+(Math.max(a[1],b[1])+2),justifySelf:dx<0?'start':dx>0?'end':'stretch',alignSelf:dy<0?'start':dy>0?'end':'stretch',translate:dx*105+'% '+dy*105+'%'}}/>})}</div>
}
function Foe({veil,ally,hearts,c,at,player,count,turn,out,time,gaze,pick,check,lost,leak}){
 return <div className={'tFoe '+at+(ally?' ally':'')+(hearts?' boss':'')+(turn?' on':'')+(out?' gone':'')+(pick?' choose':'')} data-foe={c} style={{'--team':TINT[c],...backVars(player?.wear?.back)}}>
  <div className="tHead">{player?<Portrait pic={player.pic} hat={player.wear?.hat}/>:<Piece p={{type:'k',color:'w'}}/>}{out&&<b>💀</b>}</div>
  <div className="tName"><strong translate={player?.boss?undefined:'no'}>{player?.name||'…'}</strong>{ally&&<em className="partner">Partner</em>}{hearts>0&&<Hearts n={hearts}/>}<Clock of={time} text={veil}/>{!out&&<Lost men={lost} draw={t=><Man p={c+t}/>}/>}</div>
  <div className="tBacks">{Array.from({length:count},(_,i)=>{const slot=count-1-i;return <button key={slot} data-slot={slot} tabIndex={pick?0:-1} aria-label={'Enemy card '+(slot+1)} className={gaze===slot?'up':''} style={{'--t':((count-1)/2-i)*5+'deg'}} onClick={()=>pick?.(slot)}>{leak?.slot===slot?<Face id={leak.id} color="b"/>:<Back/>}</button>})}</div>
  {!out&&<div className="foeDeck" aria-hidden="true"><Back/><Back/></div>}</div>
}
export default function Trio({party,code,start,send,profile,audio,toggleAudio,leave,again,who}){
 const [room,set]=useState(start||null),[msg,say]=useState(''),[busy,block]=useState(false),[flat,view]=useState(()=>(localStorage.arcView||(lite()?'flat':''))==='flat'),[reads,read]=useState(false),[,beat]=useState(0),veil=room?.hidden?'?:??':''
 const current=useRef(room),work=useRef(false),offset=useRef(0);current.current=room
 useEffect(()=>{preload()},[]);useEffect(()=>setSound(audio),[audio])
 function take(r,sent){
  if(r.error){say(r.error);return false}
  if((r.ver||0)<(current.current?.ver||0))return true
  offset.current=r.now-(sent+Date.now())/2;localStorage['spacechess.trio.'+r.code]='yes'
  const was=current.current;if(!was||was.v?.n!==r.v?.n||was.v?.ply!==r.v?.ply||SIDES.some(c=>r.players[c]?.name!==was.players[c]?.name)||JSON.stringify([was.gaze,was.mood,was.aim,was.draw,was.again,was.next])!==JSON.stringify([r.gaze,r.mood,r.aim,r.draw,r.again,r.next])||was.v?.full!==r.v?.full||was.clock?.start!==r.clock?.start||!!was.v?.end!==!!r.v?.end)set(r)
  return true
 }
 const wired=useWire(room?.wire,m=>{
  const now=current.current;if(!now||!m||m.code!==now.code)return
  if(m.bits){set({...now,...Object.fromEntries(Object.entries(m.bits).map(([k,v])=>[k,{...now[k],...v}]))});return}
  if(m.ver>(now.ver||0))set({...now,...m})
 }),calm3=useRef(false);calm3.current=wired&&!!room?.ready&&!room.v?.market&&room.v?.dueIn==null&&!Object.values(room.players).some(p=>p?.bot)
 async function ask(action,extra){
  if(work.current)return;work.current=true;block(true);say('')
  try{const sent=Date.now();take(await send({action,code,ply:current.current?.v?.ply,...extra}),sent)}catch{say('Connection failed. Try again.')}
  finally{work.current=false;block(false)}
 }
 useEffect(()=>{if(!start)ask('join',{profile})},[])
 useEffect(()=>{
  let live=true,going=false,idle=0,rest=0
  const t=setInterval(async()=>{if(going||work.current||calm3.current&&++rest%3)return;if(current.current?.v?.end&&(document.hidden||++idle%3))return;going=true;try{const sent=Date.now(),r=await send({action:'poll',code});if(live&&!work.current&&!r.error)take(r,sent)}catch{if(live)say('Reconnecting…')}finally{going=false}},650)
  return ()=>{live=false;clearInterval(t)}
 },[])
 dress(room?.mode)
 const side=room?.side||'r',ready=!!room?.ready,v=useMemo(()=>room?.v||{board:setup(),alive:[...SIDES],hands:Object.fromEntries(SIDES.map(c=>[c,0])),hand:[],turn:'r',n:0,ply:0,out:[],check:[]},[room?.v,room?.mode]),hand=v.hand;tie3(v.mod,v.edge)
 const alive=v.alive.includes(side),mine=ready&&alive&&!v.end&&v.turn===side
 // Each card keeps its name while it is in the hand, so only new ones are dealt.
 const kept=useRef({list:[],n:0}),known=useRef(new Set())
 const cards=useMemo(()=>{const old=[...kept.current.list],list=hand.map(id=>{const i=old.findIndex(c=>c.id===id);return i>=0?old.splice(i,1)[0]:{id,uid:'t'+ ++kept.current.n}});kept.current.list=list;return list},[hand])
 const fresh=c=>!known.current.has(c.uid);useEffect(()=>{cards.forEach(c=>known.current.add(c.uid))},[cards])
 const key=v.ply+':'+(v.cast?.n||0)+':'+hand.join(),[picked,raise]=useState({key:'',list:[]}),[at,pick]=useState({key:'',from:''}),[promote,ask2]=useState(null),[door,enter]=useState(null),[marked,mark]=useState(null),[turned,flip]=useState(null),[hover,look]=useState(-1)
 const slots=picked.key===key?picked.list:[],from=at.key===key?at.from:'',inside=door&&door.key===key&&door.from===from&&!!from?door.to:'',arm=list=>raise({key,list}),hold=s=>pick({key,from:s})
 const ids=slots.map(i=>hand[i]),coined=loaded(ids),spell=coined?slots.find(i=>hand[i]===duo(ids)[0]):ids.length===1&&isSpell(ids[0])?slots[0]:null,sid=spell==null?null:hand[spell]
 const aiming=sid!=null&&aimed(sid),choosing=sid!=null&&chooses(sid)
 const pairIds=coined?[sid,...slots.filter(i=>i!==spell).map(i=>hand[i])]:ids,sure=sid!=null&&castable(v,side,pairIds)
 const list=useMemo(()=>!mine||aiming&&!sure?[]:aiming?(spans(sid)&&from?aims(v,side,sid,from).map(to=>({from,to})):targets(v,side,pairIds).map(s=>({from:s,to:null}))):spell!=null?[]:options(v,side,ids),[v,mine,ids.join(),from,sid])
 const can=useMemo(()=>!mine||v.encore?[]:extensions(hand,slots).filter(i=>canPlay(v,side,hand,[...slots,i])),[v,mine,slots.join(),hand])
 const nopeReady=ready&&alive&&!v.end&&usable(v,side,NOPE)
 const spots=useMemo(()=>new Set(slots.length||v.encore?list.map(m=>m.from):[]),[list]),hue=ids.length?hues[ids.at(-1)]:'#ffd58a'
 const mates=slots.length||hover>=0?partners(hand,slots.length?slots:hover<hand.length?[hover]:[]):[]
 const [queue,line]=useState(null),waits=queue&&queue.key===key&&slots.length===1&&cards[slots[0]]?.uid===queue.first?cards.findIndex(c=>c.uid===queue.uid):-1,joined=i=>mine&&!v.encore&&i!==waits?pairUp(hand,slots,i,s=>canPlay(v,side,hand,s)):null,queued=useRef(null),castN=v.cast?.n||0
 if(waits>=0)queued.current={uid:queue.uid,ply:v.ply,castN}
 useEffect(()=>{
  const q=queued.current;if(!q||q.castN===castN&&q.ply===v.ply)return;queued.current=null
  const i=q.ply===v.ply&&mine?cards.findIndex(c=>c.uid===q.uid):-1;if(i>=0)arm([i])
 },[castN,v.ply,key])
 const glance=useRef({sent:-1,want:-1,t:0}),peek=slot=>{const g=glance.current;g.want=slot;if(g.t||!ready)return;g.t=setTimeout(()=>{g.t=0;if(g.want!==g.sent){g.sent=g.want;send({action:'peek',code,slot:g.want}).catch(still)}},260)}
 // Five in the hand: one has to go, or he pays to keep them all.
 const burning=mine&&!!v.full&&!v.market&&!v.offer&&v.drawn==null,chosen=burning&&marked?.key===key?marked.i:-1
 const burnOne=i=>{mark(null);sfx('burn',FLY);sfx('coins',calm()?200:FLY+300,1.15);gone(hand[i],i);ask('move',{discard:i})}
 function choose(i){
  if(performance.now()-dragged.current<350)return
  if(burning&&hand[i]!==NOPE||burning&&!nopeReady){if(chosen===i)burnOne(i);else{sfx('flip',0,1.1);mark({key,i})}return}
  if(hand[i]===NOPE&&nopeReady&&!slots.includes(i)){launch.current=held(i);ask('move',{use:i,late:true});return}
  sfx('flip',0,1.1);hold('')
  if(i===waits){line(null);queued.current=null;return}
  if(slots.includes(i)){queued.current=null;arm(slots.slice(0,slots.indexOf(i)));return}
  if(can.includes(i)){arm([...slots,i]);return}
  const pair=joined(i);if(pair){line(pair.then!=null?{key,first:cards[pair.slots[0]].uid,uid:cards[pair.then].uid}:null);arm(pair.slots)}
 }
 const held=i=>{const el=document.querySelector(`.aFan [data-card="${i}"]`);return el?{...centre(el),scale:1}:null},launch=useRef(null),stack=useRef(null)
 const [patient,treat]=useState(null),sick=patient?.key===key&&spell!=null?patient:null
 function release(more){
  if(!sure)return
  if(slots.some(i=>hand[i]===MEDIC)&&more?.square&&!more.piece){const l=[...new Set(v.lost?.[side])];if(l.length>1){treat({key,square:more.square,list:l});return}more={...more,piece:l[0]}}
  treat(null)
 launch.current=held(spell);ask('move',{use:spell,...(coined?{boost:slots.filter(i=>i!==spell)}:{}),...more});arm([]);hold('')}
 function commit(m){stack.current=slots.map(held);ask('move',{slots,move:{from:m.from,to:m.to,exit:m.exit,promotion:m.promotion}});arm([]);hold('')}
 // A move thought of in advance, played as soon as the turn comes round.
 const [plan,think]=useState(null),dreaming=ready&&alive&&!v.end&&!v.market&&v.turn!==side&&!busy
 useEffect(()=>{
  if(!plan||dreaming||busy)return
  if(!mine||v.offer||v.drawn!=null||v.market){think(null);return}
  const l=plan.to?options(v,side,[]).filter(m=>m.from===plan.from&&(m.to===plan.to||m.castle&&m.rook.from===plan.to)):[],go=l.find(m=>m.promotion==='q')||l[0]
  if(!go){think(null);return}
  const t=setTimeout(()=>{think(null);commit(go)},calm()?0:260);return ()=>clearTimeout(t)
 },[plan,dreaming,busy,v])
 useCall(ready&&alive&&!v.end&&!busy&&(v.turn===side||!!v.market));useSeat(who,code,ready&&!v.end&&alive)
 useEffect(()=>{if(room?.next)again(room.next)},[room?.next])
 useEffect(()=>{const k=e=>{if(e.key==='Escape'){document.activeElement?.closest?.('.card')?.blur();flip(null);think(null);arm([]);hold('');mark(null)}};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 function tap(s){
  if(dreaming&&!pointing){if(v.board[s]?.[0]===side&&plan?.from!==s&&!(plan&&!plan.to&&v.board[plan.from]===side+'k'&&v.board[s]===side+'r')){sfx('flip',0,1.2);think({from:s})}else if(plan&&!plan.to&&s!==plan.from){sfx('tick',0,1.3);think({...plan,to:s})}else think(null);return}
  if(pointing){aimAt(false);perform(aimKind.current,ALL.indexOf(s));return}
  if(!mine||busy||promote||burning||v.market)return
  if(aiming){if(spans(sid)){if(from)return s===from?hold(''):list.some(m=>m.to===s)&&release({squares:[from,s]});return list.some(m=>m.from===s)&&hold(s)}return list.some(m=>m.from===s)&&release({square:s})}
  if(choosing)return
  if(spell!=null)return release()
  // The king, then the rook he castles with, works as well as the square itself.
  const pair=!ids.length&&list.find(m=>m.castle&&m.from===from&&m.rook.from===s);if(pair)return commit(pair)
  const hit=list.filter(m=>m.from===from&&m.to===(inside||s)&&(!inside||(m.exit||m.to)===s))
  if(inside&&!hit.length)return enter(null)
  // In at one end. How far he comes out behind the other is up to the player.
  if(!inside&&new Set(hit.map(m=>m.exit||m.to)).size>1){voice(11);enter({key,from,to:s});return}
  enter(null)
  if(hit.length>1)return ask2(hit)
  if(hit.length)return commit(hit[0])
  hold(s!==from&&list.some(m=>m.from===s)?s:'')
 }
 // A card can be dragged onto a square or onto an enemy's card. Holding it on a touch screen turns it over.
 const latest=useRef({}),dragged=useRef(0);latest.current={slots,choose,choosing,aiming,spell,list,tap,release,hold,pickFoe:c=>pickFoe(c)}
 function drag(e,i,uid,off){
  if(e.button)return
  const x=e.clientX,y=e.clientY,far=v=>Math.hypot(v.clientX-x,v.clientY-y);let on=false,over=false
  const held=e.pointerType!=='mouse'&&setTimeout(()=>{over=true;flip(u=>u===uid?null:uid)},430)
  const move=v=>{if(far(v)>12)clearTimeout(held);if(!off&&!over&&!burning&&mine&&!on&&far(v)>14){on=true;if(!latest.current.slots.includes(i))latest.current.choose(i)}}
  const stop=v=>{
   clearTimeout(held);removeEventListener('pointermove',move);removeEventListener('pointerup',stop);removeEventListener('pointercancel',stop)
   if(over||on)dragged.current=performance.now()
   if(!on||v.type!=='pointerup')return
   const now=latest.current,el=document.elementFromPoint(v.clientX,v.clientY),foe=el?.closest('[data-foe]')?.dataset.foe
   if(now.choosing){const slot=el?.closest('[data-slot]')?.dataset.slot;if(foe&&slot!=null)now.pickFoe(foe)?.(Number(slot));return}
   const s=squareAt(v.clientX,v.clientY);if(!s)return
   if(now.aiming||now.spell!=null)now.tap(s);else if(now.list.some(m=>m.from===s))now.hold(s)
  }
  addEventListener('pointermove',move);addEventListener('pointerup',stop);addEventListener('pointercancel',stop)
 }
 // What just happened, shown once.
 const [casts,conjure]=useState([]),[coin,toss]=useState(null),[flying,hush2]=useState(false),[shout,yell]=useState(null),[log,note]=useState([]),flyers=useRef(),counter=useRef(0),table=useRef(),lens=useRef(),stage=useRef(),layer=useRef(),hands=useRef()
 useEffect(()=>{const off=attach(layer.current);return ()=>{off();hush()}},[]);useEffect(()=>{if(!shout)return;const t=setTimeout(()=>yell(null),1500);return ()=>clearTimeout(t)},[shout])
 const spot=(s,h)=>{const el=document.querySelector(`.triFlat [data-sq="${s}"]`);return el?{...centre(el),size:el.getBoundingClientRect().width}:table.current?.locate(s,h)||{x:innerWidth/2,y:innerHeight/2,size:60}}
 const chair=(c,slot)=>{const f=document.querySelector(`[data-foe="${c}"] ${slot==null?'.tBacks':`[data-slot="${slot}"]`}`)||document.querySelector(`[data-foe="${c}"]`);return f?{...centre(f),tilt:180,scale:.5}:{x:innerWidth/2,y:-100,tilt:180}}
 const throwCard=(id,color,more)=>{if(!calm())conjure(l=>[...l,{key:++counter.current,id,color:'w',skin:backVars(room?.players?.[color]?.wear?.back),...more}])}
 const gone=(id,i)=>{const p=held(i);if(p)throwCard(id,side,{from:p})}
 const [bolt,storm]=useState(null);useEffect(()=>{if(!bolt)return;const t=setTimeout(()=>storm(null),900);return ()=>clearTimeout(t)},[bolt])
 // The dead walk once their master's own move is done.
 const decayed=v.dust,gone3=useRef(decayed?.n||0)
 useEffect(()=>{if(!decayed||decayed.n<=gone3.current)return;gone3.current=decayed.n;const p=spot(decayed.square,.3);sfx('poof',0,.6);if(calm())return;burst(p.x,p.y,'#9be04f',70,340);dust(p.x,p.y,'#4f6a2c',46)},[decayed?.n])
 const lurch=v.lurch,walked=useRef(lurch?.n||0)
 useLayoutEffect(()=>{
  if(!lurch||lurch.n<=walked.current)return;walked.current=lurch.n;if(calm())return
  const wait=lead+720,a=spot(lurch.from,.2),b=spot(lurch.to,.2),timers=[]
  if(flat){
   const el=document.querySelector(`.triFlat [data-sq="${lurch.to}"]>:not(.aBomb)`),up=lurch.rise&&document.querySelector(`.triFlat [data-sq="${lurch.rise.square}"]>:not(.aBomb)`)
   el?.animate([{translate:`${a.x-b.x}px ${a.y-b.y}px`,rotate:'0deg'},{translate:`${(a.x-b.x)*.5}px ${(a.y-b.y)*.5}px`,rotate:'-14deg'},{translate:'0 0',rotate:'0deg'}],{duration:720,delay:wait,fill:'backwards',easing:'ease-in-out'})
   up?.animate([{opacity:0,translate:'0 60%',scale:'.3'},{opacity:1,translate:'0 0',scale:'1'}],{duration:520,delay:wait+820,fill:'backwards'})
  }else table.current?.lurch?.(lurch,wait)
  timers.push(setTimeout(()=>{sfx(lurch.prey?'capture':'move',0,.8);if(lurch.prey){crunch(1);burst(b.x,b.y,'#9be04f',60,380)}},wait+690))
  if(lurch.rise){const r=spot(lurch.rise.square,.2);timers.push(setTimeout(()=>{sfx('poof',0,.8);burst(r.x,r.y,'#c8ff8a',60,320)},wait+840))}
  return ()=>timers.forEach(clearTimeout)
 },[lurch?.n])
 const back=v.comeback,greeted=useRef(back?.n||0);useEffect(()=>{if(!back||back.n<=greeted.current)return;greeted.current=back.n;const t=setTimeout(()=>{const p=spot(back.square,.5),c=back.why==='medic'?'#ff8a94':'#c8b2ff';sfx(back.why==='medic'?'shine':'reborn');ring(p.x,p.y,c,p.size*2.200,0,.6);burst(p.x,p.y,c,60,360)},900);return ()=>clearTimeout(t)},[back?.n])
 const boon=v.boon,given=useRef(boon?.n||0);useEffect(()=>{if(!boon||boon.n<=given.current)return;given.current=boon.n;const t=setTimeout(()=>{if(boon.coins)sfx('coins');else{sfx('draw');sfx('draw',140,1.1)}},900);return ()=>clearTimeout(t)},[boon?.n])
 // Everybody reaches in from his own side of the table.
 const reach=(c,moments)=>hands.current?.(c===side?'near':'far',c===side?moments:moments.map(m=>({...m,side:seatOf(side,c)})))
 const snap=(c,p)=>{const w=document.querySelector('.aDeck')?.offsetWidth/.72||150,far=c!==side,spotted=()=>({x:p.x+(far?-1:1)*w*.62,y:p.y+(far?-.5:.12)*w}),t=GLIDE;if(calm())return sfx('snap');reach(c,[{t:t-170,at:spotted,pose:'squeeze',rot:far?undefined:-.06},{t:t-25,at:spotted,pose:'tense',rot:far?undefined:-.16},{t:t+45,at:spotted,pose:'snapped',rot:far?undefined:.1,sharp:true,act:()=>{sfx('snap');burst(p.x,p.y,'#fff3b8',14,190)}},{t:t+470,at:spotted,pose:'snap',rot:far?undefined:-.01}])}
 // Emotes: the same six as everywhere, seen by both of the others.
 const aimKind=useRef(POINT),stunts=useRef(),cursor=useRef(null),aims3=useRef({}),heard=useRef(null),[menu,openMenu]=useState(false),[pointing,aimAt]=useState(false),[used,use]=useState(0),cool=Math.max(0,used+REST-Date.now())
 aims3.current=room?.aim||{}
 useEffect(()=>{const f=e=>{cursor.current={x:e.clientX,y:e.clientY}};addEventListener('pointermove',f,{passive:true});addEventListener('pointerdown',f,{passive:true});return ()=>{removeEventListener('pointermove',f);removeEventListener('pointerdown',f)}},[])
 useEffect(()=>{if(!pointing)return;const k=e=>{if(e.key==='Escape')aimAt(false)};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)},[pointing])
 function react(c,kind,arg=0){
  const far=c!==side,p=room.players[c],base={hat:p?.wear?.hat,kind,near:!far,color:'w',pic:p?.pic??'0',skin:p?.wear?.glove,back:p?.wear?.back,...(far?{seat:`[data-foe="${c}"] .tHead`,pile:`[data-foe="${c}"] .foeDeck`}:{})}
  if(kind===POINT){
   const q=ALL[arg]||'h6',at=()=>spot(q,.12),back=()=>{const p=at();return {x:p.x+(far?-1:1)*p.size*.42,y:p.y+(far?-1:1)*p.size*.8}},rot=far?-.3:-.34,hit=()=>{const p=at();voice(18);ring(p.x,p.y,TINT[c],p.size*1.7,0,.55)}
   reach(c,[{t:280,at:back,pose:'point',rot},{t:440,at,pose:'point',rot,act:hit},{t:610,at:back,pose:'point',rot},{t:770,at,pose:'point',rot,act:hit},{t:2100,at,pose:'point',rot}])
  }else if(kind===SLAM){
   const at=y=>()=>({x:innerWidth*.5,y:far?innerHeight*(.9-y):innerHeight*y}),hit=()=>{const p=at(.6)();sfx('slam');table.current?.wave?.();ring(p.x,p.y,'#ffc27a',innerWidth*.5,0,.7);burst(p.x,p.y,'#ffb45e',60,520);if(!calm())document.querySelectorAll('[data-card] .cTilt,.tBacks>*,.triFlat .piece').forEach((e,i)=>e.animate([{translate:'0 0'},{translate:'0 -26px'},{translate:'0 0'}],{duration:420,delay:60+i*14,easing:'ease-out'}))}
   if(calm())return sfx('slam')
   reach(c,[{t:260,at:at(.38),pose:'fist',rot:-.1},{t:560,at:at(.32),pose:'fist',rot:-.24},{t:660,at:at(.6),pose:'fist',rot:0,sharp:true,act:hit},{t:1250,at:at(.6),pose:'fist',rot:0}])
  }else if(kind===SNOWBALL){
   const q=ALL[arg]||'h6',at=()=>spot(q,.15),own=()=>far?chair(c):{x:innerWidth*.56,y:innerHeight*.8}
   reach(c,[{t:220,at:own,pose:'fist',rot:-.5},{t:420,at:own,pose:'fist',rot:-.7},{t:520,at:()=>{const a=own(),b=at();return {x:a.x+(b.x-a.x)*.2,y:a.y+(b.y-a.y)*.2}},pose:'open',rot:.2,sharp:true},{t:900,at:own,pose:'open',rot:0}])
   setTimeout(()=>pelt(own,at,{ms:520,size:Math.max(34,at().size*.7),done:()=>{stunts.current?.splat({at,size:at().size});if(!flat)table.current?.wave?.()}}),calm()?0:500)
  }else if(kind===SNAPS||kind===FLAKE){
   const ice=kind===FLAKE,q=v.last&&(v.last.exit||v.last.to),at=()=>q?spot(q,.6):middle();snap(c,at())
   setTimeout(()=>{const b=at();if(ice)sfx('freeze');else shoutOut('great');stunts.current?.badge({x:b.x,y:b.y-b.size*.2,size:b.size,ice});ring(b.x,b.y,ice?'#a8dcff':'#38e0d0',b.size*3.2,0,.7);burst(b.x,b.y,ice?'#ffffff':'#7ff5ea',70,460)},calm()?0:FLY)
  }else if(kind===LASER){
   stunts.current?.play({...base,aim:far?()=>{const n=aims3.current[c];return n!=null?spot(ALL[n],.2):{x:innerWidth/2+Math.sin(performance.now()/420)*180,y:innerHeight*.45+Math.cos(performance.now()/610)*110}}:()=>cursor.current||middle()})
   if(!far){let sent=-1;const t=setInterval(()=>{const p=cursor.current;if(!p)return;let best=0,near=1e9;ALL.forEach((q,i)=>{const c=spot(q,.2),d=Math.hypot(c.x-p.x,c.y-p.y);if(d<near){near=d;best=i}});if(best!==sent){sent=best;send({action:'emote',code,aim:best}).catch(still)}},300);setTimeout(()=>clearInterval(t),BURN_TIME)}
  }else{stunts.current?.play(base);if(kind===THINK){voice(6);sfx('leaf',900);sfx('leaf',1900,.9)}}
 }
 function perform(kind,arg){if(cool)return;use(Date.now());setTimeout(()=>beat(n=>n+1),REST+40);react(side,kind,arg);send({action:'emote',code,kind,arg}).catch(still)}
 useEffect(()=>{
  const now=room?.mood;if(!now)return
  const was=heard.current;heard.current={...now};if(!was)return
  for(const c in now)if(now[c]&&now[c]!==was[c])react(c,Math.floor(now[c]%1e5/1000),now[c]%1000)
 },[room?.mood])
 // Coins: the deck, the bookie and the dealer.
 const seats=[side,...SIDES.filter(c=>c!==side&&v.alive.includes(c))].map(c=>({color:c,name:room?.players?.[c]?.name,coins:c===side?v.coins:null,mine:c===side,hand:c===side?hand:null,banned:c===side&&!!under(v.rule?.[side],CHESS)})),wares=useRef([])
 const ends=useMemo(()=>v.market?Date.now()+v.market.endsIn:0,[v]),due=useMemo(()=>v.dueIn!=null?Date.now()+v.dueIn:null,[v])
 const [stall,pitch]=useState(false);useEffect(()=>{if(!v.market){pitch(false);return}arm([]);hold('');mark(null);const t=setTimeout(()=>pitch(true),calm()?0:falling?3400:900);return ()=>clearTimeout(t)},[v.market?.n])
 const [gavel,strike]=useState(null),sold=useRef(null);useEffect(()=>{const n=v.sold?.n||0;if(sold.current==null){sold.current=n;return}if(n<=sold.current)return;sold.current=n;strike(v.sold);const t=setTimeout(()=>strike(null),calm()?1800:3600);return ()=>clearTimeout(t)},[v.sold?.n])
 const trade=b=>ask('move',{...b,market:v.market.n})
 const [decree,present]=useState(null),deal=v.offer,answered=useRef(null),dealKey=deal&&mine?v.ply+':'+deal.id:null
 useEffect(()=>{if(!dealKey||answered.current===dealKey)return;const t=setTimeout(()=>present({key:dealKey,offer:deal,hand:hand.length}),calm()?0:900);return ()=>clearTimeout(t)},[dealKey])
 const news=useRef(null);useEffect(()=>{const n=v.news?.n||0;if(news.current==null){news.current=n;return}if(n<=news.current)return;news.current=n;const {won,stake,pays=2}=v.news,at={x:innerWidth/2,y:innerHeight*.3};if(won){sfx('coins');sfx('coin',120,1.3);burst(at.x,at.y,'#ffcf4a',90,520);yell({key:++counter.current,text:'BET WON +'+stake*pays,at,tone:'cash small'})}else{voice(22);yell({key:++counter.current,text:'BET LOST',at,tone:'nope small'})}},[v.news?.n])
 const poor=ready&&(v.coins||0)<v.price,canRoll=ready&&alive&&!v.end&&!v.market&&v.drawn==null&&hand.length>0&&!poor&&!under(v.rule?.[side],CHESS)
 useKeys({card:i=>{if(i<hand.length&&!decree&&!reads&&!busy&&!v.market&&v.drawn==null&&(burning||hand[i]===NOPE&&nopeReady||mine&&(slots.includes(i)||can.includes(i))))choose(i)},roll:()=>{if(canRoll&&!busy&&!reads)roll()}})
 function roll(){arm([]);hold('');sfx('coins');const el=document.querySelector('.aDeck');if(el){const p=centre(el);burst(p.x,p.y,'#ffcf4a',40,320)}ask('move',{reroll:true})}
 function putDown(i,from,to){
  if(i<0){sfx('burn',calm()?0:FLY);sfx('coins',calm()?200:FLY+300,1.15);if(!calm())snap(side,{x:from.x,y:from.y})}else sfx(to?'burn':'draw',to&&!calm()?FLY:120)
  if(to)throwCard(i<0?v.drawn:hand[i],side,{from:to});ask('move',{place:i})
 }
 const squareAt=(x,y)=>flat?document.elementFromPoint(x,y)?.closest('[data-sq]')?.dataset.sq:table.current?.at(x,y),shownFrom=plan?plan.from:from,shownMoves=plan?plan.to?[plan]:[]:inside?list.filter(m=>m.from===from&&m.to===inside).map(m=>({from,to:m.exit||m.to})):list,mess=under(v.rule?.[side],MUDDLE)&&!v.end?v.rule[side].seed:null,flipped=!!under(v.rule?.[side],FLIP)&&!v.end,picks=mine?under(v.rule?.[side],WHEEL)?.picks:null
 // The victim of a sniper, and whoever a bomb took, stay until it happens.
 const lateKey=v.last?.snipe?'s'+v.last.n:null,boomN=v.boom?.n||0,[late,shoot]=useState(lateKey),[boomed,bang]=useState(boomN),aimedAt=lateKey&&lateKey!==late,blown=boomN>boomed,fallN=v.fall?.n||0,[fell,land]=useState(fallN),falling=fallN>fell?v.fall:null
 const shown=useMemo(()=>{
  if(mess==null&&!aimedAt&&!blown&&!falling)return v
  const board={...v.board};if(aimedAt)board[v.last.victim||v.last.to]=v.last.defender;if(falling){for(const k of [...falling.kings].reverse()){const p=board[k.to];if(p){delete board[k.to];board[k.from]=p}}for(const g of falling.gone)board[g.square]??=g.piece}if(blown)for(const g of v.boom.gone)board[g.square]??=g.piece
  if(mess!=null)for(const s in board)if(s!==shownFrom)board[s]=board[s][0]+guise(mess,s,board[s][1])
  return {...v,board,...(falling?{holes:(v.holes||[]).filter(h=>!h.edge||shore(h.square)<v.edge)}:{}),last:v.last?.snipe?null:v.last}
 },[v,mess,aimedAt,blown,!!falling,shownFrom])
 useEffect(()=>{if(!aimedAt)return;const q=v.last.victim||v.last.to,t=setTimeout(()=>scope(()=>spot(q,.55),()=>shoot(lateKey)),lead);return ()=>clearTimeout(t)},[lateKey])
 useEffect(()=>{
  if(!falling)return
  const t=setTimeout(()=>{land(fallN);sfx('blast',0,.7);sfx('slam',80,.6);sfx('slam',330,.75);table.current?.wave?.();if(flat&&!calm())stage.current?.animate([0,-12,10,-9,7,-4,2,0].map(x=>({translate:x+'px '+-x/2+'px'})),{duration:900});yell({key:++counter.current,text:'SUDDEN DEATH!',at:{x:innerWidth/2,y:innerHeight*.42},tone:'nope'});for(const g of falling.gone){const p=spot(g.square,.2);dust(p.x,p.y,'#cbb8dc')}for(const k of falling.kings){const p=spot(k.to,.2);ring(p.x,p.y,'#ffd866',p.size*2)}},calm()?60:lead+(blown?2000:900));return ()=>clearTimeout(t)
 },[fallN])
 useEffect(()=>{
  if(!blown)return
  const t=setTimeout(()=>{const p=spot(v.boom.square,.4);bang(boomN);sfx('blast');table.current?.wave?.();burst(p.x,p.y,'#ff8a3d',110,620);burst(p.x,p.y,'#ffe08a',60,420);ring(p.x,p.y,'#ff5a2c',p.size*4.2);yell({key:++counter.current,text:'BOOM!',at:p,tone:'nope'})},calm()?100:lead+760);return ()=>clearTimeout(t)
 },[boomN])
 const [fury,rouse]=useState(null),furyN=useRef(null)
 useEffect(()=>{
  const w=v.wrath,n=w?.n||0;if(furyN.current==null||!room?.v){furyN.current=room?.v?n:null;return}if(n<=furyN.current)return;furyN.current=n
  const wait=(v.last?.n>n-3?lead:0)+(calm()?0:w.kind==='revive'?900:300),t=setTimeout(()=>{rouse({key:n,kind:w.kind});sfx('slam',0,.7);sfx('blast',60,.75);table.current?.wave?.();voice(14)
   setTimeout(()=>w.squares.forEach((q,i)=>{const p=spot(q,.3);ring(p.x,p.y,'#c86bff',p.size*2.6,i*120);burst(p.x,p.y,w.kind==='meteor'?'#ff8a2c':'#c86bff',46,360,i*120)}),calm()?0:1300)},wait);return ()=>clearTimeout(t)
 },[v.wrath?.n,!!room?.v])
 useEffect(()=>{if(v.clear){voice(10);yell({key:++counter.current,text:'WAIT, WHAT?!',at:{x:innerWidth/2,y:innerHeight*.4},tone:'fake'})}},[v.clear])
 // Whoever gives mate finishes the king in his own style.
 const mater=useRef(),finale=c=>{const o=v.out.find(o=>o.side===c),w=o?.by&&!calm()?room?.players?.[o.by]?.wear?.mate:null;return SHOW[w]?w:null}
 const crown=(style,c,when)=>{const {by:w,at:q}=v.out.find(o=>o.side===c);setTimeout(()=>mater.current?.play({style,piece:{type:'k',color:'w'},ink:`url(#dye-${c})`,at:()=>spot(q,.55),near:w===side,pic:room.players[w]?.pic??'0',hat:room.players[w]?.wear?.hat,head:`[data-foe="${w}"] .tHead`,gesture:g=>reach(w,g),hide:()=>{},quake:()=>flat?stage.current?.animate([0,-9,8,-6,4,0].map(x=>({translate:x+'px '+-x/2+'px'})),{duration:380}):table.current?.wave?.(),shout:(text,at,tone)=>yell({key:++counter.current,text,at,tone})}),when)}
 const lead=v.last?.ids?.length&&!calm()?FLY+500:0,seen=useRef(null),endWait=v.end?.winner&&v.out.at(-1)?.by?showFor(finale(v.out.at(-1).side)):0,middle=()=>({x:innerWidth/2,y:innerHeight*.44,size:70})
 useLayoutEffect(()=>{
  if(!room?.v)return
  const was=seen.current;seen.current={last:v.last?.n||0,cast:v.cast?.n||0,out:v.out.length,end:!!v.end,turn:v.turn,stir:v.stir?.n||0}
  if(!was)return
  const {last,cast}=v
  if(last&&last.n>was.last){
   note(l=>[...l.slice(-20),{key:'m'+last.n,...last}])
   if(last.ids.length){
    const to=spot(last.from,.6),own=stack.current;stack.current=null
    last.ids.forEach((id,i)=>throwCard(id,last.color,{to,delay:i*170,shift:(i-(last.ids.length-1)/2)*.62,down:last.color!==side,from:own?.[i]||(last.color===side?{x:innerWidth/2,y:innerHeight}:chair(last.color))}))
    snap(last.color,{x:to.x,y:Math.max(150,to.y-60)});sfx('burn',calm()?0:FLY)
   }
  }
  if(cast&&cast.n!==was.cast){
   if(cast.id===-2){voice(14);yell({key:++counter.current,text:'TOO SLOW!',at:middle(),tone:'nope'});return}
   const {id,color}=cast,p=cast.square||cast.bump?spot(cast.square||cast.bump,.4):cast.foe?{...(cast.foe===side?{x:innerWidth/2,y:innerHeight*.8}:chair(cast.foe)),size:60}:middle(),own=launch.current;launch.current=null
   if(cast.bump){ring(p.x,p.y,'#dfe6ff',p.size*2.2);voice(9);yell({key:++counter.current,text:'BOO!',at:p,tone:'ghost'})}
   else if(id===-1&&cast.slot!=null){if(color!==side)throwCard(-1,color,{from:chair(color,cast.slot)});sfx('burn',FLY)}
   else{
    throwCard(cast.fizz?cast.card:id,color,{to:p,down:color!==side,from:color===side?own||{x:innerWidth/2,y:innerHeight}:chair(color)});snap(color,{x:p.x,y:Math.max(150,p.y-40)});sfx('burn',calm()?0:FLY)
    const late=calm()?0:FLY+300
    if(id===NOPE){setTimeout(()=>sfx('clang'),late-200);yell({key:++counter.current,text:'NOPE!',at:middle(),tone:'nope'})}
    if(cast.fizz)setTimeout(()=>{voice(10);yell({key:++counter.current,text:'FAKE!',at:middle(),tone:'fake'})},late)
    if(id===YOINK)setTimeout(()=>sfx('yoink'),late);if(id===SABOTAGE)sfx('burn',late+150,.9)
    cast.with?.forEach((w,k)=>throwCard(w,color,{to:p,delay:(k+1)*90,shift:(k+1)*.62,down:color!==side,from:color===side?own||{x:innerWidth/2,y:innerHeight}:chair(color)}))
    if(id===LIGHTNING)setTimeout(()=>{thunder();storm({key:++counter.current,x:p.x,y:p.y,size:p.size});table.current?.wave?.();burst(p.x,p.y,'#bfe4ff',90,620);dust(p.x,p.y,'#3a3348',50)},late)
    if(id===MEDIC||id===INSURE)setTimeout(()=>sfx(id===MEDIC?'bell':'coins'),late);if(id===FEINT||id===FEIGN)setTimeout(()=>sfx('poof',0,1.2),late)
    if(id===REINFORCE)setTimeout(()=>{sfx('slam',0,1.3);sfx('promotion',120);burst(p.x,p.y,'#ffe08a',60,360)},late)
    if(id===GOLDEN||id===REBORN)setTimeout(()=>sfx(id===GOLDEN?'shine':'reborn'),late)
    if(id===WALL)setTimeout(()=>{sfx('bricks');for(const q of cast.squares||[]){const w=spot(q,.1);dust(w.x,w.y,'#c98a68',34)}},late)
    if(id===ZOMBIE)setTimeout(()=>{burst(p.x,p.y,'#9be04f',70,300);dust(p.x,p.y,'#4d7f28',40)},late)
    if(id===SHRINK)setTimeout(()=>{squeak();if(cast.now)flat?dwindle(document.querySelector(`.triFlat [data-sq="${cast.square}"]>*`)):table.current?.shrink?.(cast.square);else{voice(10);yell({key:++counter.current,text:'FAKE!',at:p,tone:'fake'})}},late)
    if(id===BOMB&&!cast.with)setTimeout(()=>{sfx('tick');sfx('tick',220,1.2);sfx('tick',440,1.5)},late)
    if(id===COIN&&(cast.coins===2||cast.coins===0))setTimeout(()=>yell({key:++counter.current,text:cast.coins?'3 MOVES!':'DOUBLE TAILS!',at:middle(),tone:cast.coins?'cash':'nope'}),calm()?0:LAUNCH+FLIGHT)
    if(id===COIN){
     const m=middle(),at=(dy=12)=>()=>({x:m.x,y:m.y+dy});if(!calm())reach(color,[{t:LAUNCH-110,at:at(),pose:'coin',prop:'coin'},{t:LAUNCH-15,at:at(24),pose:'coin',prop:'coin'},{t:LAUNCH+45,at:at(2),pose:'flick',sharp:true,act:()=>voice(17)},{t:LAUNCH+260,at:at(),pose:'flick'}])
     toss({key:++counter.current,at:m,side:cast.coin,two:cast.coins!=null||cast.with?.includes(COIN)?cast.coins===2?'heads':'tails':null})
    }
    if(cast.square)setTimeout(()=>{ring(p.x,p.y,hues[id]||'#cdb7ff',p.size*2);burst(p.x,p.y,hues[id]||'#cdb7ff',36,300)},late)
    if(cast.squares)setTimeout(()=>voice(11),late)
   }
   if(!cast.bump){const put=()=>{};cast.coin&&!calm()?(hush2(true),setTimeout(()=>{hush2(false);put()},LAUNCH+FLIGHT)):put()}
  }
  if(v.out.length>was.out)v.out.slice(was.out).forEach(o=>{const style=finale(o.side),when=o.why==='mate'?lead+560:0,wait=when+showFor(style);if(style)crown(style,o.side,when);setTimeout(()=>{sfx('blast');yell({key:++counter.current,text:names[o.side].toUpperCase()+' IS OUT!',at:middle(),tone:'small cash'});ring(innerWidth/2,innerHeight*.44,TINT[o.side],innerWidth*.4)},wait);note(l=>[...l.slice(-20),{key:'o'+o.n,color:o.side,ids:[],spell:o.why==='time'?'Out of time':o.why==='resign'?'Resigned':'Checkmate'}])})
  if(v.end&&!was.end)sfx('end',lead+1300+endWait)
  if(v.turn===side&&was.turn!==side&&!v.end)sfx('tick',lead+600,1.3)
  if(v.stir&&v.stir.n>(was.stir||0)&&v.stir.side!==side){const c=v.stir.side,from=document.querySelector(`[data-foe="${c}"] .foeDeck`),el=document.querySelector(`[data-foe="${c}"] .tBacks`);sfx(v.stir.slot==null?'coins':v.stir.slot===-1?'burn':'draw');if(from&&el&&!calm()&&v.stir.slot==null){const a=centre(from);reach(c,[{t:0,at:()=>a,pose:'pinch',prop:'card'},{t:460,at:()=>centre(el),pose:'pinch',prop:'card'},{t:600,at:()=>centre(el),pose:'open'}])}}
  if(v.last?.decoy&&v.last.n!==was.last)setTimeout(()=>{const p=spot(v.last.victim||v.last.to,.6);voice(10);yell({key:++counter.current,text:'FAKE!',at:p,tone:'fake'});burst(p.x,p.y,'#ffcf5a',50,320)},lead+(v.last.snipe?1150:560))
  if(v.last?.yeet&&v.last.n!==was.last){sfx('whoosh',lead);setTimeout(()=>yell({key:++counter.current,text:'YEET!',at:spot(v.last.from,1),tone:'duck'}),lead)}
  if(v.last?.drunk&&v.last.n!==was.last)setTimeout(()=>{sfx('slide',0,1.2);yell({key:++counter.current,text:'HIC!',at:spot(v.last.to,.6),tone:'ghost'})},lead+560)
 },[room?.v])
 const landed=last=>{const p=spot(last.to,.1),hit=!!last.defender;sfx(hit?'capture':'move');if(hit){burst(p.x,p.y,last.ids.length?hues[last.ids.at(-1)]:'#ffd58a',46,430)}else dust(p.x,p.y,'#e7cfae');if(last.promotion)sfx('promotion',140);else if(current.current?.v?.check?.length)sfx('check',120);if(last.exit){voice(11);const b=spot(last.exit,.1);ring(b.x,b.y,'#ffa03c',b.size*1.7)}}
 // The flat board has no pieces in flight, so it announces the landing itself.
 useEffect(()=>{if(flat&&v.last&&seen.current)landed(v.last)},[flat&&v.last?.n])
 const clock=room?.clock,left=c=>()=>clock?Math.max(0,clock[c]-(clock.start&&c===v.turn&&!v.end?Math.max(0,Date.now()+offset.current-clock.start):0)):null
 const title=flying?names[v.cast?.color]+' flips a coin':v.end?(v.end.draw?'Draw':v.end.team?.length>1?v.end.team.map(c=>names[c]).join(' & ')+' win':names[v.end.winner]+' wins'):!ready?'Lobby '+code:!alive?'You are out':names[v.turn]+(v.turn===side&&trapped(v,side)?' is trapped':v.check?.includes(v.turn)?' in check':' to move')
 const link=()=>{const url=location.origin+location.pathname+'#'+code;navigator.clipboard.writeText(url).then(()=>say('Invite link copied'),()=>prompt('Copy invitation',url))}
 const pickFoe=c=>mine&&choosing&&!busy&&v.alive.includes(c)&&!kin(c,side)&&v.hands[c]?slot=>release({pick:{side:c,slot}}):null
 return <div className={'arc trio'+(flat?' flat':'')+(v.bare?' bareKing':'')+(choosing?' choosing':'')+(pointing?' pointing':'')} style={{...backVars(room?.players?.[side]?.wear?.back),'--glow':hue,'--lead':lead+'ms','--team':TINT[side],'--inkw':`url(#dye-${side})`,'--inkb':`url(#dye-${side})`}}><Sky/><Dyes/>
  <div className="arcTop"><a href={location.pathname} onClick={e=>{e.preventDefault();leave()}}>← SpaceChess</a><span className="aTools">
   <button aria-label="Sound" aria-pressed={audio} onClick={toggleAudio}>{audio?<Volume2/>:<VolumeX/>}</button>
   <button aria-label={flat?'3D view':'2D view'} onClick={()=>{localStorage.arcView=flat?'3d':'flat';view(!flat)}}>{flat?<Box/>:<Grid3x3/>}{flat?'3D':'2D'}</button>
   <button aria-label="Books" onClick={()=>read(true)}><BookOpen/></button>
   {ready&&alive&&!v.end&&<DrawButton offered={!!room.draw?.includes(side)} busy={busy} ask={()=>ask('draw',{yes:true})}/>}{ready&&alive&&!v.end&&<button disabled={busy} onClick={()=>confirm('Resign this game?')&&ask('resign')}><Flag/>Resign</button>}</span></div>
  {ready&&alive&&!v.end&&room.draw?.length>0&&!room.draw.includes(side)&&<DrawOffer name={room.players[room.draw[0]]?.name} busy={busy} answer={yes=>ask('draw',{yes})}/>}
  {ready&&SIDES.filter(c=>c!==side).map(c=><Foe key={c} c={c} at={seatOf(side,c)} ally={kin(side,c)} hearts={c==='r'?v.hearts:0} player={room.players[c]} count={v.hands[c]} turn={!v.end&&(flying?v.cast?.color:v.turn)===c} out={!v.alive.includes(c)} time={left(c)} veil={veil} gaze={room.gaze?.[c]??-1} pick={pickFoe(c)} lost={c==='r'&&v.hearts!=null?undefined:v.lost?.[c]} leak={v.leak?.[c]}/>)}
  <div className="tStage" ref={stage}>{ready&&<Zoom key={flat?'flat':'deep'} apply={(p,el)=>{if(flat)el.firstElementChild.style.transform=`translate(${p.x}px,${p.y}px) scale(${p.z})`;else{lens.current=p;table.current?.lens(p)}}}>{flat?<div className="tFlat"><Flat {...{v:shown,flip:flipped,picks,side,from:shownFrom,moves:shownMoves,ready:spots,tap}}/></div>:<Suspense fallback={null}><TrioTable {...{v:shown,flip:flipped,picks,side,from:shownFrom,moves:shownMoves,ready:spots,lead,tap,hue,landed}} api={table} lens={lens} fallback={()=>view(true)}/></Suspense>}</Zoom>}{ready&&<Arrows stage={stage} at={squareAt} spot={spot} wipe={v.ply+(v.end?1:0)} cancel={()=>{if(!plan)return false;think(null);return true}}/>}
   {!ready&&<div className="tWait">{SIDES.map(c=>{const p=room?.players?.[c];return <div key={c} style={{'--team':TINT[c]}} className={p?'in':''}><span>{p?<Portrait pic={p.pic} hat={p.wear?.hat}/>:<Man p={c+'k'}/>}</span><strong translate={p?'no':undefined}>{p?p.name:'Waiting…'}</strong>{room?.mode==='duo'&&<i className="teamTag" style={{background:'ry'.includes(c)?'#ffb35c':'#6fd0e8'}}/>}{p?.bot?!p.boss&&<button disabled={busy} onClick={()=>ask('bot',{on:false,seat:c})}><X/>Remove</button>:!p&&room&&<>{(room.mode==='duo'||!SIDES.some(k=>room.players[k]?.bot&&!room.players[k].boss))&&<button disabled={busy} onClick={()=>ask('bot',{on:true,seat:c})}><Bot/>Add bot</button>}{room.mode==='duo'&&<button disabled={busy} onClick={()=>ask('sit',{seat:c})}>Sit here</button>}</>}</div>})}</div>}
   {sick&&!promote&&<div className="aPromote" onClick={()=>treat(null)}>{sick.list.map(t=><button key={t} aria-label={t} onClick={e=>{e.stopPropagation();release({square:sick.square,piece:t})}}><Man p={side+t}/></button>)}</div>}
   {ready&&!v.end&&(v.medics?.length||v.policies?.length)&&<Tags spot={spot} tags={[...(v.policies||[]).map(p=>({kind:'coin',...p})),...(v.medics||[]).map(m=>({kind:'medic',...m,color:'w',dye:`url(#dye-${m.side})`}))]}/>}
   {promote&&<div className="aPromote" onClick={()=>ask2(null)}>{promote.map(m=><button key={m.promotion} onClick={()=>{ask2(null);commit(m)}} aria-label={m.promotion}><Man p={side+m.promotion}/></button>)}</div>}
   {v.end&&<div className="aEnd" role="status" style={endWait?{animationDelay:lead+1100+endWait+'ms'}:null}><strong style={v.end.winner?{color:TINT[v.end.winner]}:undefined}>{title}</strong>{room.paid>0&&<em className="earned">+<Brook n={room.paid}/></em>}<Accuracy acc={v.acc} seats={SIDES.map(c=>[c,room.players[c]?.name,TINT[c]])}/><Rematch mine={!!room.again?.includes(side)} theirs={room.again?.filter(c=>c!==side).length||0} busy={busy} ask={()=>ask('rematch')}/><button className="primary" onClick={leave}>Leave</button></div>}</div>
  <div className="tTale">{ready&&<><Moves n={v.round} hot={!!(v.crack||v.edge)}/><ModTag mod={v.mod}/></>}<h2 aria-live="polite" style={{color:flying?TINT[v.cast?.color]:v.end||!ready?undefined:TINT[v.turn]}}>{title}</h2>{msg&&<p role="status">{msg}</p>}
   {!ready&&room&&<button className="primary" onClick={link}><Link2/>Copy invite link</button>}{!ready&&room&&party}
   <ol>{log.slice(-5).reverse().map(m=><li key={m.key}><i className="tPip" style={{background:TINT[m.color]}}/><div><span>{m.from?m.from+' → '+(m.exit||m.to):m.spell}</span></div>{room.ratings&&m.grade&&<em className="graded" style={{color:tints[m.grade]}}><Mark grade={m.grade} marks={marks}/>{m.grade}</em>}</li>)}</ol></div>
  {ready&&<div className={'tSelf'+(mine?' on':'')}><button className="tHead" aria-label="Emotes" aria-expanded={menu} disabled={!!v.end} onClick={()=>openMenu(!menu)}><Portrait pic={room.players[side]?.pic??'0'} hat={room.players[side]?.wear?.hat}/>{cool>0&&<svg className="cooling" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" pathLength="1" style={{animationDuration:REST+'ms',animationDelay:used-Date.now()+'ms'}} key={used}/></svg>}</button>
   {menu&&<div className="aMoods">{emotesOwned().map(id=><button key={id} aria-label={emoteName[id]} disabled={cool>0} onClick={()=>{openMenu(false);const k=EMOTES.indexOf(id);if(k===POINT||k===SNOWBALL){arm([]);hold('');aimKind.current=k;aimAt(true)}else perform(k)}}><EmoteArt id={id}/></button>)}</div>}
   <div className="tName"><strong translate="no">{room.players[side]?.name}</strong><Clock of={left(side)} text={veil}/><Money n={v.coins||0}/><Lost men={v.lost?.[side]} draw={t=><Man p={side+t}/>}/></div>{(v.extra||v.bonus)&&mine&&!flying&&<span className="aTwice">{Array.from({length:v.extra?Number(v.extra)+1:1},(_,i)=><i key={i}/>)}</span>}
   {v.rule?.[side]&&<div className="tRules"><RuleTag rule={v.rule[side]}/></div>}{!v.end&&alive&&<Bets bets={v.bets} coins={v.coins||0} ready={mine&&!busy&&!v.offer&&!v.market} place={(i,stake)=>{sfx('coins');ask('move',{bet:i,stake})}}/>}</div>}
  <div className={'aHand'+(mine?'':' resting')}><div className="aFan">{ready&&!v.end&&cards.map((c,i)=>{
    const order=i===waits?1:slots.indexOf(i);return <Held snowy={room?.snow?.includes(i)} key={c.uid} card={c} index={i} count={cards.length} color="w" order={order} mate={mates.includes(i)&&order<0} discard={burning} marked={i===chosen} alert={c.id===NOPE&&nopeReady} wait={250} fresh={fresh(c)} carry={still} disabled={busy||!burning&&!(c.id===NOPE&&nopeReady)&&(!mine||order<0&&!can.includes(i)&&!joined(i))} choose={choose} drag={drag} turn={u=>{sfx('flip',0,.85);flip(x=>x===u?null:u)}} read={turned===c.uid} look={n=>{look(n);peek(n)}}/>})}</div>
   {ready&&<div className="aDeck" onPointerEnter={()=>flick(2)}><Back/><Back/><Back/>{!v.end&&alive&&<button className="reroll" aria-label={'Reroll a card for '+v.price+' bishoops'} disabled={!canRoll||busy} onClick={roll}><RotateCw/><Bishoop/>{v.price}</button>}</div>}
   {burning&&<div className="aFull tFull" role="status"><strong>Hand full</strong><div className="fullModes"><button className="burnMode" disabled={busy} onClick={()=>{if(chosen>=0)burnOne(chosen)}}><Flame/><em>{chosen>=0?'Burn '+deck[hand[chosen]][0]:'Burn 1 card'}</em><span className="gain">+{CASH}<Bishoop/></span></button>
    <button className="skipBurn" aria-label={'Skip for '+v.skipPrice+' bishoops'} disabled={busy||(v.coins||0)<v.skipPrice} onClick={()=>{mark(null);sfx('coins');ask('move',{skip:true})}}>Skip<Bishoop/>{v.skipPrice}</button></div></div>}
   {due&&v.turn===side&&!v.end&&!v.market&&<Fuse due={due}/>}</div>
  {decree&&<Decree key={decree.key} offer={decree.offer} hand={decree.hand} home={()=>{const el=document.querySelector('.tSelf .tHead');return el?centre(el):{x:80,y:innerHeight}}} effect={(kind,at)=>{if(kind==='land')sfx('whoosh');if(kind==='open')sfx('page');if(kind==='stamp')sfx('stamp');if(kind==='home'){sfx('coins');if(at)burst(at.x,at.y,'#ffcf4a',50,320)}}} answer={yes=>{answered.current=decree.key;if(!yes)sfx('tear');ask('move',{rule:yes})}} done={()=>present(null)}/>}
  {v.drawn!=null&&!v.end&&<Drawn key={'d'+v.stir?.n} id={v.drawn} color="w" hand={hand} busy={busy} place={putDown} pull={el=>pullFrom(el,m=>hands.current?.('near',m))}/>}
  {stall&&v.market&&(v.market.draft?<Draft market={v.market} ends={ends} busy={busy||!alive} buyer={side} seats={seats.map(p=>({...p,tint:TINT[p.color]}))} spots={wares} pick={i=>{sfx('draw');trade({buy:i})}}/>:v.market.lot!=null?<Auction key={'a'+v.market.n} market={v.market} ends={ends} busy={busy||!alive} buyer={side} choose={still} seats={seats} bid={n=>trade({bid:n})} leave={()=>trade({out:true})}/>
   :<Market key={v.market.n} market={v.market} ends={ends} busy={busy||!alive} buyer={side} choose={still} seats={seats} spots={wares} buy={i=>{sfx('coins');trade({buy:i})}} swap={(_,k)=>{sfx('burn');sfx('coins',300,1.15);trade({swap:k})}} burn={i=>{sfx('burn');sfx('coins',300,1.15);trade({burn:i})}} leave={()=>trade({out:true})}/>)}
  {bolt&&<Bolt key={bolt.key} x={bolt.x} y={bolt.y} size={bolt.size} seed={bolt.key}/>}{ready&&<Wheel mod={v.mod} mods={v.mods}/>}
  {gavel&&<Sold sold={gavel} seats={SIDES.map(c=>({color:c,name:room.players[c]?.name}))}/>}
  {casts.map(({key,...c})=><Cast key={key} {...c} done={()=>conjure(l=>l.filter(x=>x.key!==key))}/>)}
  {coin&&<Coin key={coin.key} at={coin.two?{...coin.at,x:coin.at.x-Math.max(96,coin.at.size*.9)}:coin.at} side={coin.side} done={()=>toss(null)}/>}{coin?.two&&<Coin key={coin.key+'b'} at={{...coin.at,x:coin.at.x+Math.max(96,coin.at.size*.9)}} side={coin.two} twin done={still}/>}
  {v.peek?.card!=null&&v.peek.n===v.cast?.n&&<div className="tPeek" key={v.peek.n} aria-label={deck[v.peek.card][0]}><Face id={v.peek.card} color="w"/></div>}
  {shout&&<div className={'shout '+shout.tone} key={shout.key} style={{left:shout.at.x,top:shout.at.y}} aria-hidden="true">{shout.text}</div>}
  {reads&&<Book close={()=>read(false)}/>}
  <FlakePop n={room?room.flakes||0:null}/><Stunts api={stunts}/><Mates api={mater}/>{fury&&<Wrath key={fury.key} kind={fury.kind} done={()=>rouse(null)}/>}<Flyers api={flyers}/><Hands api={hands} skins={{near:room?.players?.[side]?.wear?.glove,far:room?.players?.[v.last?.color]?.wear?.glove}} backs={{near:room?.players?.[side]?.wear?.back,far:room?.players?.[v.last?.color]?.wear?.back}}/><canvas className="spells" ref={layer} aria-hidden="true"/></div>
}
