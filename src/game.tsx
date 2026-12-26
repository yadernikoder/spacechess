// @ts-nocheck
"use client"
import {useWire} from './wire'
import Trio from './Trio'
import Lobby from './Lobby'
import Home from './Home'
import Locker from './Locker'
import Hub,{Visit} from './Hub'
import {loudness} from './volume'
import {lang,setLang} from './lang'
import {useWear,keepOwn,keepWear} from './looks'
import {Snowflake,Package} from 'lucide-react'
import Guard from './Guard'
import {Face as CardFace} from './Card'
import {dayCard,deck} from './cards.mjs'
import Social,{Calls,Doors,Party,useSocial} from './Social'
import {DrawButton,DrawOffer,Rematch,Speed,lastSeat,leaveSeat,useCall,useSeat} from './comfort'
import Arcana from './Arcana'
import Stats from './Stats'
import {Aurora} from './particles'
import {memo,useState as state,useEffect as effect,useMemo,useRef} from 'react'
import {MoonStar,Settings,Volume2,VolumeX,History,RotateCw,Copy,Flag,ChevronLeft,ChevronRight,ChevronsLeft,ChevronsRight,Info,Clock3,X,Swords,Crown,RefreshCw,DoorOpen,Link2,ChartColumn} from 'lucide-react'
import {tock} from './sfx'
import {Evaluation as Meter} from './stockfish'
import {Mark,Trail,Reaction} from './motion'
import {Fire} from './fire'
import {Duel,Face,format,useCountdown} from './round'
import {Chess} from '../chess.js'
import {Piece,Sky,Castle} from './art'
const Background=memo(Sky),Evaluation=memo(Meter)
import {guide} from '../analyze.js'
import {Finale} from './finale'
const quiet=new Set(["Good","Best","Slight Inaccuracy","Bad"])
const colors=Object.fromEntries(Object.entries(guide).map(([k,v])=>[k,v[0]]))
const marks=Object.fromEntries(Object.entries(guide).map(([k,v])=>[k,v[1]]))
const names={r:'ROOK',q:'QUEEN',n:'KNIGHT',b:'BISHOP',k:'KING',p:'PAWN'}
const empty={moves:[],side:'w'}
let ac
const tracks={}
function stopClip(channel='voice'){
 const a=tracks[channel]
 if(a){a.pause();a.currentTime=0;delete tracks[channel]}
}
function clip(id,channel='voice'){
 stopClip(channel)
 const a=tracks[channel]=new Audio('./sounds/'+id+'.mp3')
 a.volume=(id==='blast'?.64:.84)*loudness(channel==='board'?'pieces':channel==='blast'?'cards':'voices')
 a.play().catch(()=>{})
}
function sound(notes){
 try{ac??=new AudioContext();ac.resume()
 notes.forEach((f,i)=>{let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.078
 o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(Math.max(.0001,.135*loudness('cards')),t);g.gain.exponentialRampToValueAtTime(.0001,t+.36);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.4)})}catch{}
}
function KingBurst({color,black,square}){
 const x=square.charCodeAt(0)-97,y=8-Number(square[1])
 return <div className="finish" aria-live="polite">
 <div className="blast" style={{left:((black?7-x:x)+.5)*12.5+'%',top:((black?7-y:y)+.5)*12.5+'%'}}>
 <Fire/><div className="shock"/><div className="core"/>
 {Array.from({length:44},(_,i)=>{
 const a=(i*137.508)*Math.PI/180,d=95+(i*71%210)
 const style={'--tx':Math.round(Math.cos(a)*d)+'%','--ty':Math.round(Math.sin(a)*d)+'%','--spin':(i%2?-1:1)*(100+i*11)+'deg',animationDelay:(.32+(i%6)*.013)+'s'}
 if(i<12){const point=j=>(50+80*Math.cos(j*Math.PI/6))+'% '+(50+80*Math.sin(j*Math.PI/6))+'%'
 const angle=(i+.5)*Math.PI/6
 return <div key={i} className="shard" style={{...style,'--tx':Math.cos(angle)*d*.68+'%','--ty':Math.sin(angle)*d*.68+'%'}}><div style={{clipPath:'polygon(50% 50%,'+point(i)+','+point(i+1)+')'}}><Piece p={{color,type:'k'}}/></div></div>}
 return <i key={i} style={{...style,color:['#fff7dd','#ff9740','#ffe265'][i%3]}}/>
 })}
 </div><strong>CHECKMATE!</strong></div>
}
function Scene({scene,close}){
 const {text,p,color,tag}=scene
 return <button className={"scene "+(text.includes("SAC THE")?"sac "+p.type:color===colors.Blunder?"fail":text==="CHECKMATE!"?"mate":"")} style={{'--accent':color}} onClick={close}><div className="rays"/><div className="ring"/>{Array.from({length:36},(_,i)=><i key={i} style={{transform:'rotate('+i*10+'deg)',animationDelay:i%6*.03+'s'}}/>)}
 <span>{tag}</span><div className="hero"><Piece p={p}/></div><strong>{text}</strong>{text.includes("SAC THE")&&<div className="echo"><Mark grade="Brilliant" marks={marks}/></div>}<small>Tap to skip</small></button>
}
const DayFace=()=>{const id=dayCard();return <><span className="dayFace"><CardFace id={id} color="w"/></span><div><small>Card of the day</small><strong>{deck[id][0]}</strong><p>{deck[id][3]}</p></div></>}
export default function Game({account,elo,username,signOut,send,trio}){
 const [three,enter]=state(null)
 const [room,set]=state(empty),[select,pick]=state(''),[rev,flip]=state(false),[modal,show]=state(''),[code,input]=state(''),[msg,say]=state(''),[promotion,promote]=state(null),[grades,rate]=state([]),[scene,play]=state(null),[audio,mute]=state(true),[movies,toggle]=state(true),[cursor,seek]=state(null),[offline,disconnect]=state(false),[busy,block]=state(false)
 const log=useRef(),toast=useRef(),pending=useRef(false),start=useRef(null),last=useRef(0),worker=useRef(),current=useRef(room),options=useRef()
 const [bar,showBar]=state(true),[labels,showLabels]=state(true)
 const cheats=room.cheats===true,casual=room.casual===true,analyze=room.arc?false:room.ratings??(cheats||casual)
 const withBar=cheats&&bar,withRatings=analyze&&labels
 current.current=room
 let {moves,side,ready}=room,n=moves.length,pos=cursor??n,online=!!room.code,black=(side==='b')!==rev
 const [live,all,gameOver]=useMemo(()=>{const c=new Chess();return [c,moves.map(m=>c.move(m)),c.isGameOver()]},[moves])
 const [chess,hist]=useMemo(()=>pos===n?[live,all]:[new Chess(all[pos].before),all.slice(0,pos)],[all,pos])
 options.current={movies:analyze&&movies,audio,live,all,cursor}
 let turn=chess.turn(),previous=hist.at(-1),result=useMemo(()=>pos===n&&room.end|| (chess.isCheckmate()?(turn==='w'?'Black':'White')+' wins by checkmate':chess.isStalemate()?'Draw by stalemate':chess.isThreefoldRepetition()?'Draw by repetition':chess.isInsufficientMaterial()?'Draw by insufficient material':chess.isDraw()?'Draw by fifty-move rule':''),[chess,room.end,pos,n])
 const [burst,explode]=state(null)
 const [ending,finish]=state(null)
 function finale(loser){
 endIntro();play(null);show('');say('');pick('')
 const animated=movies&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 finish({loser,animated})
 if(options.current.audio){
 clip('end','board')
 if(animated)sound(loser?[392,330,262,196]:[392,587,784,1175])
 }
 }
 effect(()=>{
 if(!burst)return
 const blast=setTimeout(()=>{if(options.current.audio)clip('blast','blast')},320)
 const bell=setTimeout(()=>{if(options.current.audio)clip('end','board')},1130)
 const t=setTimeout(()=>{explode(null);cine('CHECKMATE!',burst.p,'#ffdb89',burst.result)},2820)
 return()=>{clearTimeout(blast);clearTimeout(bell);clearTimeout(t);stopClip('blast')}
 },[burst])
 const [profile,saveProfile]=state({name:'Knight',pic:'0',elo:1200}),[seconds,limit]=state(0),[now,tick]=state(0),[,refresh]=state(0),[duel,faceoff]=state(null),[intro,introSet]=state(null)
 const wearing=useWear(),[hub,openHub]=state(''),[shelf,setShelf]=state('board'),[guest,meet]=state(null)
 const keepProfile=p=>{localStorage['nickname:'+account]=p.name;localStorage['picture:'+account]=p.pic;saveProfile(old=>({...old,name:p.name,pic:p.pic}))}
 const offset=useRef(0),seen=useRef(''),waiting=useRef(false)
 const time=room.clock,liveTurn=(room.arc?.ply??n)%2?'b':'w',at=(room.arc?Date.now():now)+offset.current
 const startIn=time?.start?Math.max(0,time.start-at):0
 const left=s=>time?Math.max(0,time[s]-(s===liveTurn&&time.start?Math.max(0,at-time.start):0)):null
 const remaining=left(liveTurn),expired=time&&time.start&&remaining<=0
 const pair={w:room.players?.w||profile,b:room.players?.b||{name:'Night Rider',pic:'0',elo:1200}}
 const introOn=intro??(analyze&&movies)
 function endIntro(){stopClip();faceoff(null)}
 function beginDuel(players,duration=6440){
 faceoff({players,duration})
 if(audio)clip('duel')
 }
 effect(()=>{if(!duel)return;let t=setTimeout(endIntro,duel.duration);return()=>clearTimeout(t)},[duel])
 effect(()=>{
 if(!time?.start||room.end||gameOver)return
 let t
 const update=()=>{
 const stamp=Date.now(),delay=time.start-stamp-offset.current
 const ms=delay>0?delay:time[liveTurn]+delay
 tick(stamp)
 if(ms>0)t=setTimeout(update,Math.max(16,(room.arc?ms>10900?ms-10900:ms%1000:ms%(ms<=10000?100:1000))+3))
 }
 update()
 return()=>clearTimeout(t)
 },[time,room.end,liveTurn,gameOver])
 const secs=time?.start&&!startIn&&!room.end&&!gameOver&&!room.arc?Math.ceil(remaining/1000):null,pastSecs=useRef(null)
 effect(()=>{if(secs!=null&&pastSecs.current!=null&&secs===pastSecs.current-1&&secs>9)tock();pastSecs.current=secs},[secs])
 useCountdown(liveTurn,remaining,!!(audio&&time?.start&&!startIn&&!room.end&&!busy&&!gameOver),room.code||room.epoch)
 effect(()=>{if(expired&&!gameOver&&!online&&!room.end)set({...room,clock:{...time,[liveTurn]:0,start:0},end:(liveTurn==='w'?'Black':'White')+' wins on time'})},[expired])
 effect(()=>{if(online&&room.players?.[side]){
 const elo=room.players[side].elo
 if(profile.elo!==elo){saveProfile(p=>({...p,elo}));}
 }},[room.players])
 // The computer sits at a table of its own.
 function startBot(settings){
 const params=new URLSearchParams({bot:String(settings.bot),seconds:String(settings.seconds),evaluation:String(+settings.evaluation),ratings:String(+settings.ratings),...(settings.open?{open:'1'}:{}),...(settings.preget?{preget:'1'}:{}),...(Array.isArray(settings.mods)?{mods:settings.mods.join('')}:{})})
 sessionStorage.setItem('spacechess.me',JSON.stringify({name:profile.name,pic:profile.pic}))
 location.assign('?'+params)
 }
 let allowed=online&&!result&&!startIn&&!expired&&cursor===null&&(!online||ready&&turn===side)
 let legal=useMemo(()=>select?chess.moves({square:select,verbose:true}):[],[select,chess]),rating=grades[pos-1]
 function toastMsg(t){say(t);clearTimeout(toast.current);toast.current=setTimeout(()=>say(''),2800)}
 function cine(text,p,color,tag,grade){
 if(!options.current.movies)return
 play({text,p,color,tag,grade,id:Date.now()})
 stopClip()
 if(options.current.audio){
 const id=tag.startsWith('Terrible')?'terrible':text==='CHECKMATE!'?'mate':text.startsWith('SAC THE')?p.type:tag.startsWith('Great')?'great':null
 if(id&&['terrible','mate','great','b','q','r','n'].includes(id))clip(id)
 else if(text!=='LEVEL UP!'&&text!=='DRAW')sound(color===colors.Blunder?[294,220,146,73]:[294,440,587,740])
 }
 }
 effect(()=>{if(scene){let id=setTimeout(()=>play(null),scene.text==="CHECKMATE!"?15800:2150);return()=>clearTimeout(id)}},[scene])
 effect(()=>{
 const pid=account
 saveProfile({name:localStorage['nickname:'+pid]||username,pic:localStorage['picture:'+pid]||'0',elo})
 // The account remembers the profile and the look, so they follow the player to any device.
 send({action:'card'}).then(r=>{if(r.error)return;if(r.about?.name)keepProfile(r.about);keepWear(r.wear);keepOwn(r.own)}).catch(()=>{})
 if(localStorage.duel)introSet(localStorage.duel==='on')
 toggle(localStorage.movies!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches);mute(localStorage.sound!=='off')
 const id=(location.hash.slice(1)||new URLSearchParams(location.search).get('lobby')||'').toUpperCase()
 if(/^T[A-F0-9]{7}$/.test(id)){enter({code:id});return}
 if(/^[A-F0-9]{8}$/.test(id)){input(id);if(localStorage[account+':seat:'+id])request('poll',{},id);else show('join')}
 },[])
 function replace(r){
 if(r.code){showBar(true);showLabels(true)}
 explode(null);finish(null)
 endIntro();stopClip('board')
 set(r);pick('');seek(null);show('');flip(false);play(null);disconnect(false);promote(null)
 history.replaceState(null,'',location.pathname+(r.code?'#'+r.code:''))
 }
 async function request(action,extra={},id=room.code){
 if(pending.current&&action!=='poll')return
 const polling=action==='poll',snapshot=current.current
 if(!polling){pending.current=true;block(true)}
 try{
 const sent=Date.now()
 const r=await send({action,seconds,profile:action==='create'||action==='join'?profile:undefined,cheats,casual,code:id,ply:snapshot.arc?.ply??n,...extra})
 if(polling&&snapshot!==current.current)return
 if(r.error){if(!polling||!snapshot.code)toastMsg(r.error);if(!snapshot.code&&polling)show('join');return}
 if(action==='create'&&extra.arcana&&!r.arc){toastMsg('Arcana needs the updated game server.');return}
 if(r.now&&(!snapshot.ready||snapshot.code!==r.code||r.arc?.ply!==snapshot.arc?.ply||r.moves.length!==snapshot.moves.length))offset.current=r.now-(Date.now()+sent)/2
 if(r.code===current.current.code&&(r.ver||0)<(current.current.ver||0))return
 if(!snapshot.arc)tick(Date.now())
 disconnect(false);localStorage[account+':seat:'+r.code]='yes'
 if(action==='create'||action==='join'||snapshot.code!==r.code)replace(r)
 else if(r.arc?.ply!==snapshot.arc?.ply||r.arc?.discard!==snapshot.arc?.discard||r.arc?.cast?.n!==snapshot.arc?.cast?.n||r.arc?.rev!==snapshot.arc?.rev||r.moves.length>snapshot.moves.length||r.ready!==snapshot.ready||r.end!==snapshot.end||r.draw!==snapshot.draw||r.again!==snapshot.again||r.next!==snapshot.next){set(r);pick('');seek(null)}
 else if(r.arc&&(r.gaze!==snapshot.gaze||r.emote!==snapshot.emote||r.aim!==snapshot.aim||r.arc.rival!==snapshot.arc?.rival))set({...snapshot,gaze:r.gaze,emote:r.emote,aim:r.aim,arc:snapshot.arc.rival===r.arc.rival?snapshot.arc:r.arc})
 }catch{if(polling&&snapshot.code)disconnect(true);else toastMsg('Connection failed. Try again.')}
 finally{if(!polling){pending.current=false;block(false)}}
 }
 // What the other side does arrives by itself.
 const wired=useWire(online&&room.wire,m=>{
 const now=current.current;if(!m||m.code!==now.code)return
 if(m.ver==null){set({...now,...m});return}
 if(m.ver<=(now.ver||0))return
 if(!now.arc)tick(Date.now())
 const fresh=m.moves?.length!==now.moves.length||m.arc?.ply!==now.arc?.ply||m.ready!==now.ready||m.end!==now.end
 disconnect(false);set({...now,...m});if(fresh){pick('');seek(null)}
 })
 // While the other side's lasers burn, look more often.
 const [hot,heat]=state(false)
 effect(()=>{if(Math.floor((room.emote||0)%1e5/1000)!==5)return;heat(true);const t=setTimeout(()=>heat(false),6000);return()=>clearTimeout(t)},[room.emote])
 const over=!!room.end||gameOver
 const social=useSocial(send,!!three||online&&ready&&!over),[corner,turnTo]=state(''),caller=useRef(null),party=code=><Party social={social} send={send} code={code}/>
 const ring=(who,code)=>send({action:'call',who,code}).then(r=>{if(r.error)toastMsg(r.error)}).catch(()=>{})
 // One click: a lobby like the last one, and the friend is on his way.
 effect(()=>{if(caller.current&&room.code&&!ready){ring(caller.current,room.code);caller.current=null}},[room.code])
 function inviteFriend(f){turnTo('');let last={arcana:true};try{last={...last,...JSON.parse(localStorage.getItem('spacechess.host'))}}catch{};if(last.trio)host3(last,f.user);else{caller.current=f.user;request('create',last)}}
 const answer=code=>code[0]==='T'?open3({code}):request('join',{},code)
 effect(()=>{if(online&&over){let t=setInterval(()=>{if(!document.hidden&&!pending.current)request('poll',{},current.current.next||undefined)},1800);return()=>clearInterval(t)}},[room,cursor,over])
 effect(()=>{if(room.next)request('poll',{},room.next)},[room.next])
 useCall(online&&ready&&!over&&!room.arc&&live.turn()===side);useSeat(account,room.code,online&&ready&&!over)
 // The game he left behind, if it is still going on.
 const [lastGame,recall]=state(null)
 effect(()=>{const id=lastSeat(account);if(!id||online||three||location.hash)return;(id[0]==='T'&&id.length===8&&!/^[A-F0-9]{8}$/.test(id)?trio:send)({action:'poll',code:id}).then(r=>{if(r.error||r.end||r.v?.end||!r.ready||r.v&&!r.v.alive.includes(r.side))leaveSeat();else recall(id)}).catch(()=>{})},[])
 effect(()=>{if(online&&!room.end&&!gameOver){let t=setInterval(async()=>{if(waiting.current||pending.current)return;waiting.current=true;try{await request('poll')}finally{waiting.current=false}},room.arc?(hot?300:wired&&ready&&!room.arc.market&&room.arc.dueIn==null?1500:600):wired&&ready?1500:time?650:1000);return()=>clearInterval(t)}},[room,cursor,wired])
 effect(()=>{
 rate([]);last.current=0;worker.current=null
 if(!analyze)return
 const w=new Worker('./rank-worker.js?v=fork13');worker.current=w
 w.onmessage=({data:g})=>{
 let r=current.current
 if(r.moves[g.index]!==g.san)return
 rate(a=>{let b=a.slice();b[g.index]=g;return b})
 if(g.index===r.moves.length-1&&!r.end&&g.index>=initial){
 const {live:c,all,cursor}=options.current,m=all[g.index]
 if(cursor!==null||!m||c.isGameOver())return
 let title={'Missed Chance':'MISSED CHANCE!',Blunder:'OH NO. MY PIECE!',Brilliant:'GALAXY BRAIN!',Great:'WHAT A MOVE!',Terrible:'THAT HURT.',Wonderful:'WONDERFUL!',Fork:'DOUBLE TROUBLE!',Worst:'WORST MOVE!'}[g.grade]
 if(g.grade==='Brilliant')title='SAC THE '+names[g.sac||m.piece]+'!'
 if(quiet.has(g.grade))return
 if(title)cine(title,{type:g.sac||m.piece,color:m.color},colors[g.grade],g.missed?'Mate in one • '+g.missed:g.grade+'   '+marks[g.grade],g.grade)
 }}
 let initial=n
 return()=>w.terminate()
 },[room.code,room.epoch,analyze])
 effect(()=>{
 if(n>last.current){
 const c=live,m=all[n-1]
 for(let index=last.current;index<n;index++){
 const prior=all[index-1]
 worker.current?.postMessage({index,fen:all[index].before,san:moves[index],
 recaptured:prior?.to===all[index].to?prior?.captured:undefined})
 }
 if(n===last.current+1){
 faceoff(null);play(null)
 stopClip()
 if(options.current.audio&&!c.isGameOver())clip(m.promotion?'promotion':c.inCheck()?'check':m.captured?'capture':'move','board')
 let p={type:m.promotion||m.piece,color:m.color}
 if(c.isCheckmate()){
 const king=c.board().flat().find(v=>v?.type==='k'&&v.color===c.turn())
 explode({square:king.square,color:king.color,p,result})

 }else if(c.isStalemate())finale(null)
 else if(c.isGameOver()){if(options.current.audio)clip('end','board');cine('DRAW',p,'#ffdb89',result)}
 else if(m.promotion)cine('LEVEL UP!',p,'#f3a7ff','Promotion')
 else if(m.isKingsideCastle()||m.isQueensideCastle())cine('FORTRESS MODE',p,'#afa2ff','Castling')
 else if(m.isEnPassant())cine('WHERE DID IT GO?',p,'#94ebfc','En passant')
 else if(m.captured==='q')cine('QUEEN DOWN!',p,'#ff9eca','Royal capture')
 }
 last.current=n
 }
 if(log.current)log.current.scrollTop=log.current.scrollHeight

 },[moves,analyze])
 effect(()=>{
 if(ready&&!n&&!room.end&&seen.current!==room.code){
 seen.current=room.code
 const duration=room.begin?Math.min(6440,room.begin-Date.now()-offset.current):6440
 if(introOn&&duration>500)beginDuel(pair,duration)
 }
 },[ready,room.code])
 effect(()=>{if(room.end?.endsWith('by resignation'))finale(room.end.startsWith('White')?'b':'w');else if(room.end){endIntro();play(null);show('');if(options.current.audio)clip('end','board')}},[room.end])
 // Tells the opponent which card position is under the pointer, a few times a second at most.
 const glance=useRef({slot:-1,sent:-1,timer:0,off:false})
 function peek(slot,again){
 const g=glance.current
 if(again)g.sent=null
 g.slot=slot
 if(g.timer||g.off)return
 g.timer=setTimeout(async()=>{
 const r=current.current,value=g.slot
 try{if(value!==g.sent&&r.code&&!r.end){g.sent=value;await send({action:'peek',code:r.code,slot:value})}}catch{g.off=true}
 g.timer=0
 if(g.slot!==g.sent)peek(g.slot)
 },260)
 }
 function move(from,to,promotion){
 if(!allowed||busy)return
 let obj={from,to,promotion}
 if(!promotion&&chess.moves({square:from,verbose:true}).some(m=>m.to===to&&m.promotion)){promote(obj);show('promotion');return}
 pick('');show('')
 if(online)request('move',{move:obj})
 else{const c=new Chess(chess.fen()),san=c.move(obj).san
 const stamp=Date.now()
 if(time&&stamp>=time.start+time[turn])return
 const next={...room,moves:[...moves,san]}
 if(time){
 const key=c.fen().split(' ').slice(0,4).join(' ')+' '
 const repeated=all.filter(m=>m.before.startsWith(key)).length>=2
 next.clock={...time,[turn]:time[turn]-(stamp-time.start),start:c.isGameOver()||repeated?0:stamp}
 tick(stamp)
 }
 set(next)}
 }
 // A move thought of while the friend is still thinking.
 const [plan,think]=state(null),dreaming=online&&ready&&!result&&!expired&&!startIn&&cursor===null&&turn!==side
 effect(()=>{
 if(!plan||dreaming||busy)return
 think(null)
 if(plan.to&&allowed){const m=chess.moves({square:plan.from,verbose:true}).find(m=>m.to===plan.to);if(m)move(plan.from,plan.to,m.promotion?'q':undefined)}
 },[plan,dreaming,busy])
 effect(()=>{const k=e=>{if(e.key==='Escape')think(null)};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[])
 function tap(sq){
 if(dreaming){if(chess.get(sq)?.color===side&&plan?.from!==sq)think({from:sq});else if(plan&&!plan.to&&sq!==plan.from)think({...plan,to:sq});else think(null);return}
 if(!online)return
 if(!allowed){toastMsg(startIn?'Wait for the countdown':cursor!==null?'Return to live play':result||(!ready?'Share your lobby code first':'Waiting for your friend'));return}
 if(scene?.grade)play(null)
 if(legal.some(m=>m.to===sq))move(select,sq)
 else pick(select!==sq&&chess.get(sq)?.color===turn?sq:'')
 }
 function visit(i){stopClip();play(null);explode(null);pick('');seek(i===n?null:i)}
 function player(b){
 const s=b?'b':'w',user=pair[s],shown=online?!!room.players?.[s]:!b
 const active=((time?liveTurn:turn)==='b')===b&&!result&&!room.end
 return <div className={'player '+(active?'active':'')}><div className={'avatar '+(b?'dark ':'')+(online&&shown?'opens':'')} {...(online&&shown?{role:'button',tabIndex:0,'aria-label':'Profile of '+user.name,onClick:()=>meet(s),onKeyDown:e=>e.key==='Enter'&&meet(s)}:{})}>{shown?<Face pic={user.pic} hat={user.wear?.hat}/>:<Piece p={{type:b?'n':'k',color:b?'b':'w'}}/>}</div><div className="identity"><b translate={online&&shown?'no':undefined}>{shown?user.name:online?((side==='b')===b?'You':ready?'Friend':'Waiting for friend'):(b?'Black':'White')}</b><small>{shown?(b?'Black':'White')+' · '+user.elo+(online&&s===side?' · You':''):active?'To move':'Local player'}</small></div><div className="captured">{hist.filter(m=>m.color===(b?'b':'w')&&m.captured).map((m,i)=><Piece key={i} p={{type:m.captured,color:b?'w':'b'}}/>)}</div><span className={'clock '+(time&&left(s)<=10000?'low':'')}><Clock3 size={17}/>{format(left(s))}</span></div>
 }
 function copy(link){let v=link?location.origin+location.pathname+'#'+room.code:room.code;navigator.clipboard.writeText(v).then(()=>toastMsg(link?'Invite link copied':'Code copied'),()=>prompt('Copy invitation',v))}
 const reset=()=>replace({...empty,epoch:Date.now()})
 const boardTiles=useMemo(()=>(
 <div className={'board'+(burst?' rumble':'')+(analyze?' lively':'')}>{Array.from({length:64},(_,i)=>{
 let x=i%8,y=i>>3,sq='abcdefgh'[black?7-x:x]+(black?y+1:8-y),p=chess.get(sq),dest=previous?.to===sq,valid=legal.some(m=>m.to===sq)
 return <button key={sq} aria-label={sq+(p?' '+names[p.type]:'')} className={'tile '+((x+y)%2?'shade ':'')+(plan&&(plan.from===sq||plan.to===sq)?'planned ':select===sq?'selected ':dest||sq===previous?.from?'last ':'')+(valid?(p?'target':'dot'):'')+(p?.type==='k'&&p.color===turn&&chess.inCheck()?' check':'')} onClick={()=>tap(sq)}
 onDragStart={e=>{if(!allowed||p?.color!==turn){e.preventDefault();return}pick(sq);start.current=sq;e.dataTransfer.setData('text/plain',sq)}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(valid&&start.current===select)move(select,sq)}}>
 {!x&&<small>{sq[1]}</small>}{y===7&&<em>{sq[0]}</em>}
 {p&&<div draggable={true} key={dest?pos:'p'} className={burst?.square===sq?'doomed':dest?'land'+(previous.piece==='n'?' leap':''):''} style={dest?{'--x':(previous.from.charCodeAt(0)-sq.charCodeAt(0))*(black?-100:100)+'%','--y':(sq[1]-previous.from[1])*(black?-100:100)+'%'}:{}}><Piece p={p}/></div>}
 {withRatings&&dest&&rating&&<b className={quiet.has(rating.grade)?"quietGrade":scene?.grade&&analyze?"badgeDelay":""} title={rating.missed?'Missed Chance • '+rating.missed:rating.detail||rating.grade} style={{background:rating.grade==='Best'?'#318453':colors[rating.grade]}}><Mark grade={rating.grade} marks={marks}/></b>}</button>})}</div>
 ),[room,chess,black,select,allowed,busy,burst,withRatings,rating,scene,analyze,cursor,!!startIn,plan,dreaming])
 const bank={load:()=>send({action:'locker'}),open:kind=>send({action:'open',kind}),wear:(kind,id)=>send({action:'wear',kind,id})}
 const flipSound=()=>{localStorage.sound=audio?'off':'on';if(!audio)clip('move','board');else{stopClip();stopClip('board');stopClip('blast')}mute(!audio)}
 // Three players have a table and a server of their own.
 function open3(t){show('');history.replaceState(null,'',location.pathname+'#'+t.code);enter(t)}
 async function host3(settings,guest){block(true);try{const start=await trio({action:'create',seconds:settings.seconds,mode:settings.mode,mods:settings.mods,ratings:settings.ratings,profile});if(start.error)toastMsg(start.error);else{if(guest)ring(guest,start.code);open3({code:start.code,start})}}catch{toastMsg('Connection failed. Try again.')}finally{block(false)}}
 if(three)return <Guard key={three.code}><Trio {...three} party={party(three.code)} who={account} again={code=>open3({code})} send={trio} profile={profile} audio={audio} toggleAudio={flipSound} leave={()=>{history.replaceState(null,'',location.pathname);location.reload()}}/></Guard>
 if(room.arc)return <Guard key={room.code}><Arcana room={room} busy={busy||expired} message={offline?'Reconnecting…':msg} send={request} peek={peek} emote={what=>{send({action:'emote',code:room.code,...what}).catch(()=>{})}} invite={()=>copy(true)} party={!ready&&party(room.code)} addBot={bot=>{let host={};try{host=JSON.parse(localStorage.getItem('spacechess.host'))||{}}catch{};startBot({seconds:0,evaluation:false,ratings:false,...host,bot})}} profileOf={side=>send({action:'card',code:room.code,side})} clocks={time?left:null} audio={audio} toggleAudio={()=>{localStorage.sound=audio?'off':'on';if(audio){stopClip();stopClip('board')}mute(!audio)}}/></Guard>
 return <><Background/><Aurora/><div className="stars">{Array.from({length:24},(_,i)=><i key={i} style={{left:(i*71%100)+'%',top:(i*47%100)+'%',animationDelay:-i*.6+'s'}}/>)}</div>
 <header><div className="brand"><MoonStar size={32} fill="#cbb2ff"/>SpaceChess</div><button title="Sound" aria-pressed={audio} onClick={flipSound}>{audio?<Volume2/>:<VolumeX/>}</button><button title="Card stats" onClick={()=>show('stats')}><ChartColumn/></button><button title="Settings" onClick={()=>openHub('style')}><Settings/></button></header>
 {lastGame&&!online&&<button className="primary comeBack" onClick={()=>/^[A-F0-9]{8}$/.test(lastGame)?request('poll',{},lastGame):open3({code:lastGame})}><Swords/>Back to your game</button>}
 {online&&!over&&room.draw&&room.draw!==side&&<DrawOffer name={pair[room.draw]?.name} busy={busy} answer={yes=>request('draw',{yes})}/>}
 {!online&&<div className="setup"><button onClick={()=>openHub('profile')}><span className="miniFace"><Face pic={profile.pic} hat={wearing.hat}/></span>{profile.name}</button><button className="xmasDoor" onClick={()=>{setShelf('xmas');show('locker')}}><Snowflake/>Christmas</button><button onClick={()=>{setShelf('board');show('locker')}}><Package/>Locker</button><Doors social={social} open={turnTo}/></div>}
 {!online&&<Calls social={social} send={send} join={answer}/>}
 {corner&&<Social key={corner} tab={corner} open={turnTo} social={social} send={send} invite={inviteFriend}/>}
 {!online?<Home send={send} busy={busy} create={()=>show('create')} join={()=>show('join')} computer={bot=>startBot({bot,seconds:0,evaluation:false,ratings:false})} enter={code=>code[0]==='T'?open3({code}):request('poll',{},code)} day={<DayFace/>}/>:<main className={withBar?'':'plain'}><section>{player(!black)}
 <div className="wrap">{withBar&&<Evaluation chess={chess} black={black}/>}
 {boardTiles}
 {analyze&&previous&&cursor===null&&!result&&<Trail key={pos} move={previous} black={black}/>}
 {analyze&&scene?.grade&&previous&&cursor===null&&!result&&<Reaction key={scene.id} move={previous} black={black} scene={scene} marks={marks}/>}
 {burst&&<KingBurst square={burst.square} color={burst.color} black={black}/>}</div>{player(black)}</section>
 <aside><article className="lobby"><Castle/><div className="intro"><small><Swords size={16}/> NORMAL CHESS</small><h1>{room.paired?'Online game':'Lobby '+room.code}</h1></div>
 {!room.paired&&<><button className="primary" onClick={()=>copy(true)}><Link2/>Copy invite link</button><button onClick={()=>copy(false)}><Copy/>Copy code</button>{!ready&&party(room.code)}</>}</article>
 {online&&<article className="history"><h2><History/>Move history<button title="Move ratings" onClick={()=>show('ratings')}><Info/></button></h2>
 <div ref={log} className="log">{!n?<div className="blank"><Swords size={37}/><b>{online&&!ready?'Waiting for a friend':'No moves yet'}</b><span>{online&&!ready?'Share your invite link to start.':'White makes the first move.'}</span></div>:Array.from({length:Math.ceil(n/2)},(_,i)=><div className="row" key={i}>{i+1}.{[2*i,2*i+1].map(j=>{let g=grades[j]?.grade;return moves[j]&&<button key={j} title={grades[j]?.detail} className={j===pos-1?'current':''} onClick={()=>visit(j+1)}>{moves[j]} {withRatings&&<small className="rated" style={{color:colors[g]}}>{g&&<Mark grade={g} marks={marks}/> } {grades[j]?.missed?'Missed Chance · '+grades[j].missed:g||'…'}</small>}{withRatings&&grades[j]?.extra?.filter(v=>v!=='Best'||['Bad','Terrible','Slight Inaccuracy','Blunder','Worst'].includes(g)).map(v=><small key={v} style={{color:colors[v]}}>{v==='Best'&&<Mark grade={v} marks={marks}/>}{v}</small>)}</button>})}</div>)}</div>
 <nav>{[ChevronsLeft,ChevronLeft,ChevronRight,ChevronsRight].map((I,i)=><button key={i} title={['Start','Previous','Next','Latest'][i]} disabled={i<2?!pos:pos===n} onClick={()=>visit([0,pos-1,pos+1,n][i])}><I/></button>)}</nav></article>}
 {online&&<footer>{online&&over&&<Rematch mine={!!room.again?.includes(side)} theirs={room.again?.replace(side,'').length||0} busy={busy} ask={()=>request('rematch')}/>}{online&&ready&&!result&&cursor===null&&<DrawButton offered={room.draw===side} busy={busy} ask={()=>request('draw',{yes:true})}/>}<button title="Flip board" onClick={()=>flip(!rev)}><RotateCw/>Flip</button><button className={online&&ready&&!result&&cursor===null?'resign':''} onClick={()=>cursor!==null?visit(n):show(online?(ready&&!result?'resign':'leave'):'')}>{online?<Flag/>:<RefreshCw/>}{cursor!==null?'Live':online?(ready&&!result?'Resign':'Leave'):'New game'}</button></footer>}
 </aside></main>}
 {!burst&&!ending&&(msg||offline||result||cursor!==null)&&<button className="toast" onClick={()=>cursor!==null?visit(n):result?show('leave'):say('')}>{msg||(offline?'Reconnecting…':result||'Reviewing • Return to game')}</button>}
 {hub&&<Hub key={hub} tab={hub} send={send} bank={bank} self={{name:profile.name,pic:profile.pic}} save={keepProfile} locker={kind=>{openHub('');setShelf(kind);show('locker')}} sound={<button className="pref" aria-pressed={audio} onClick={flipSound}>Sound<span>{audio?'On':'Off'}</span></button>} game={<> {(analyze||cheats)&&<>{[['Stockfish 19 eval bar',bar,showBar],['Move ratings',labels,showLabels],['Meme cutscenes',movies,toggle]].filter(([label])=>label==='Stockfish 19 eval bar'?cheats:analyze).map(([label,value,change])=><button className="pref" key={label} aria-pressed={value} onClick={()=>{if(label==='Meme cutscenes')localStorage.movies=value?'off':'on';change(!value)}}>{label}<span>{value?'On':'Off'}</span></button>)}<p className="hint">These switches only affect your screen.</p></>}
 <div className="pref langRow"><b>Language</b><span translate="no">{[['en','English'],['ru','Русский']].map(([k,n])=><button key={k} aria-pressed={lang()===k} onClick={()=>lang()!==k&&setLang(k)}>{n}</button>)}</span></div>
 <Speed/>
 <button className="pref" aria-pressed={introOn} onClick={()=>{localStorage.duel=introOn?'off':'on';introSet(!introOn)}}>Opening standoff<span>{introOn?'On':'Off'}</span></button>
 <button className="pref" onClick={()=>{localStorage.arcView=localStorage.arcView==='flat'?'3d':'flat';refresh(n=>n+1)}}>Arcana board<span>{localStorage.arcView==='flat'?'2D':'3D'}</span></button>
 <button onClick={()=>{openHub('');beginDuel(pair)}}>Preview standoff</button>
{analyze&&movies&&<button onClick={()=>{openHub('');show('cinema')}}><Swords/>Cutscene theater</button>}<button onClick={()=>{openHub('');show('ratings')}}><Info/>Move ratings</button><button className="signout" onClick={signOut}>Log out · {username}</button></>} close={()=>openHub('')}/>}
 {guest&&<Visit load={()=>send({action:'card',code:room.code,side:guest})} close={()=>meet(null)}/>}
 {modal==='stats'&&<Stats close={()=>show('')}/>}
 {modal==='locker'&&<Locker start={shelf} close={()=>show('')} bank={bank}/>}
 {modal&&modal!=='stats'&&modal!=='locker'&&<div className="overlay" onClick={()=>show('')}><article onClick={e=>e.stopPropagation()}><button title="Close" className="close" onClick={()=>show('')}><X/></button>
 <h2>{{cinema:'Cutscene theater',ratings:'Move ratings',join:'Join lobby',promotion:'Promote pawn',resign:'Resign game?',leave:'Leave lobby?',create:'Create lobby'}[modal]}</h2>
 {modal==='create'?<Lobby seconds={seconds} busy={busy} error={msg} create={settings=>{try{localStorage.setItem('spacechess.host',JSON.stringify(settings))}catch{};return settings.trio?host3(settings):request('create',settings)}}/>:
 modal==='join'?<form onSubmit={e=>{e.preventDefault();const id=code.trim().split(/#|[?&]lobby=/).at(-1).toUpperCase();if(/^T[A-F0-9]{7}$/.test(id))open3({code:id});else request('join',{},id)}}><p>Enter a lobby code or invite link.</p><input autoFocus placeholder="Lobby code" value={code} onChange={e=>input(e.target.value)}/><button className="primary" disabled={busy||!code.trim()}>Join lobby</button></form>:
 modal==='ratings'?<><p>Enable move ratings in Create lobby to see feedback after each move. Stockfish 19 Lite compares all legal moves in a short search. The deeper evaluation bar can disagree. Positive bar scores favor White. A missed mate or a dropped piece takes priority over Worst. Hover over a move for its engine rank.</p><a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener" style={{color:'#cbb2ff'}}>Stockfish source · GPL v3</a>{Object.keys(colors).map((g,i)=><p key={g}><b style={{color:colors[g]}}><Mark grade={g} marks={marks}/> {g}</b> · {guide[g][2]}</p>)}</>:
 modal==='cinema'?<><button onClick={()=>finale('b')}>RESIGNATION</button><button onClick={()=>finale(null)}>STALEMATE</button>{[['MISSED CHANCE!','k','Missed Chance'],['THAT HURT.','p','Terrible'],['WHAT A MOVE!','p','Great'],['SAC THE BISHOP!','b','Brilliant'],['SAC THE ROOK!','r','Brilliant'],['SAC THE QUEEN!','q','Brilliant'],['SAC THE KNIGHT!','n','Brilliant'],['OH NO. MY PIECE!','b','Blunder'],['WONDERFUL!','q','Wonderful'],['DOUBLE TROUBLE!','n','Fork'],['WORST MOVE!','p','Worst'],['CHECKMATE!','k','Checkmate']].map(([text,type,tag])=><button key={text} onClick={()=>cine(text,{type,color:'w'},colors[tag]||'#ffdb89',tag+' '+(marks[tag]||''))}>{text}</button>)}</>:modal==='promotion'?<nav>{['q','r','b','n'].map(t=><button key={t} title={names[t]} onClick={()=>move(promotion.from,promotion.to,t)}><Piece p={{type:t,color:turn}}/></button>)}</nav>:
 <><p>{modal==='resign'?'Your friend wins this game.':'You go back to the main screen.'}</p><button className="primary" disabled={busy} onClick={()=>{show('');if(modal==='resign'&&!online){pick('');set({...room,clock:time?{...time,[turn]:remaining,start:0}:null,end:(turn==='w'?'Black':'White')+' wins by resignation'})}else if(modal==='resign')request(modal);else reset()}}>Confirm</button></>}
 </article></div>}
 {startIn>0&&!duel&&<div className="toast count">Starts in {Math.ceil(startIn/1000)}</div>}
 {ending&&<Finale ending={ending} close={()=>finish(null)}/>}
 {duel&&<Duel pair={duel.players} close={endIntro}/>}
 {analyze&&scene?.grade?null:scene&&time?.start&&!result?<button className="reaction" style={{color:scene.color}} onClick={()=>{stopClip();play(null)}}>{scene.text} · {scene.tag}</button>:scene&&<Scene key={scene.id} scene={scene} close={()=>{stopClip();play(null)}}/>}</>
}
