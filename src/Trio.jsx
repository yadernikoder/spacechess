import {memo,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Volume2,VolumeX,Box,Grid3x3,BookOpen,Flag,Flame,Link2,Bot,X} from 'lucide-react'
import {Piece,Sky as Scenery} from './art'
import {Face as Portrait,format} from './round'
import {Face,Back,hues} from './Card'
import {Held,flick} from './Arcana'
import Cast,{FLY,GLIDE} from './Cast'
import Coin from './Coin'
import Hands from './Hands'
import Book from './Book'
import TrioTable,{TINT} from './TrioTable'
import {backVars} from './looks'
import {attach,burst,calm,dust,ring} from './spells'
import {preload,setSound,sfx,hush,voice} from './sfx'
import {deck,extensions,isSpell,loaded,partners,aimed,COIN,DOUBLE,NOPE,PORTAL,FAKE,YOINK,SABOTAGE,PEEK} from './cards.mjs'
import {SIDES,ALL,xy,sq,setup,moves as options,plain,canPlay,aims,usable,chooses,trapped} from './trio.mjs'
const Sky=memo(Scenery),names={r:'Red',b:'Blue',g:'Green'},still=()=>{}
const centre=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}
// Where the others sit, seen from each chair.
const SEATS={r:{b:'left',g:'right'},b:{g:'top',r:'right'},g:{b:'top',r:'left'}}
// From a square to a column and a row on the flat board, turned so that your own men are at the bottom.
const flatAt={r:(x,y)=>[x,10-y],b:(x,y)=>[10-y,13-x],g:(x,y)=>[y,x]}
export const Dyes=()=><svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs>{[['r','#ffb3ae','#e0394a','#8d1530'],['b','#b5dcff','#3f8fe6','#173f8c'],['g','#c0f5d0','#3bb56c','#12603a']].map(([c,...l])=><linearGradient key={c} id={'dye-'+c} x2=".6" y2="1">{l.map((v,i)=><stop key={i} offset={[0,.5,1][i]} stopColor={v}/>)}</linearGradient>)}</defs></svg>
const Man=({p})=><span className="tMan" style={{'--inkw':`url(#dye-${p[0]})`}}><Piece p={{type:p[1],color:'w'}}/></span>
function Flat({v,side,from,moves,ready,tap}){
 const goals=new Set(from?moves.filter(m=>m.from===from).map(m=>m.to):[]),check=new Set((v.check||[]).map(c=>c+'k')),wide=side==='r',has=(l,s)=>(l||[]).some(h=>h.square===s)
 return <div className="triFlat" style={{'--cols':wide?14:11,'--rows':wide?11:14}}>{ALL.map(s=>{
  const [x,y]=xy(s),[c,r]=flatAt[side](x,y),p=v.board[s],own=y<3?'r':x<3?'b':x>10?'g':'',gate=(v.portals||[]).find(g=>g.squares.includes(s))
  return <button key={s} data-sq={s} aria-label={s+(p?' '+names[p[0]]+' '+p[1]:'')} style={{gridColumn:c+1,gridRow:r+1,...(own?{'--own':TINT[own]}:{})}} className={((x+y)%2?'':'dark')+(own?' own':'')+(s===from?' sel':ready.has(s)&&!from?' can':'')+(goals.has(s)?p?' hit':' dot':'')+(v.last&&[v.last.from,v.last.exit||v.last.to].includes(s)?' was':'')+(check.has(p)?' check':'')+(has(v.holes,s)?' pit':'')+(gate?' gate'+gate.squares.indexOf(s):'')+(has(v.ice,s)?' iced':'')+(has(v.armor,s)?' armed':'')} onClick={()=>tap(s)}>{p&&<Man key={v.last?.to===s?v.last.n:p} p={p}/>}</button>})}</div>
}
function Foe({c,at,player,count,turn,out,time,gaze,pick,check}){
 return <div className={'tFoe '+at+(turn?' on':'')+(out?' gone':'')+(pick?' choose':'')} data-foe={c} style={{'--team':TINT[c],...backVars(player?.wear?.back)}}>
  <div className="tHead">{player?<Portrait pic={player.pic}/>:<Piece p={{type:'k',color:'w'}}/>}{out&&<b>💀</b>}</div>
  <div className="tName"><strong translate="no">{player?.name||'…'}</strong><span>{time}</span></div>
  <div className="tBacks">{Array.from({length:count},(_,i)=>{const slot=count-1-i;return <button key={slot} data-slot={slot} tabIndex={pick?0:-1} aria-label={'Enemy card '+(slot+1)} className={gaze===slot?'up':''} style={{'--t':((count-1)/2-i)*5+'deg'}} onClick={()=>pick?.(slot)}><Back/></button>})}</div>
  {!out&&<div className="foeDeck" aria-hidden="true"><Back/><Back/></div>}</div>
}
export default function Trio({code,start,send,profile,audio,toggleAudio,leave}){
 const [room,set]=useState(start||null),[msg,say]=useState(''),[busy,block]=useState(false),[flat,view]=useState(()=>localStorage.arcView==='flat'),[reads,read]=useState(false),[,beat]=useState(0)
 const current=useRef(room),work=useRef(false),offset=useRef(0);current.current=room
 useEffect(()=>{preload()},[]);useEffect(()=>setSound(audio),[audio])
 function take(r,sent){
  if(r.error){say(r.error);return false}
  offset.current=r.now-(sent+Date.now())/2;localStorage['spacechess.trio.'+r.code]='yes'
  const was=current.current;if(!was||was.v?.n!==r.v?.n||was.v?.ply!==r.v?.ply||SIDES.some(c=>r.players[c]?.name!==was.players[c]?.name)||JSON.stringify(was.gaze)!==JSON.stringify(r.gaze)||was.v?.full!==r.v?.full||was.clock?.start!==r.clock?.start||!!was.v?.end!==!!r.v?.end)set(r)
  return true
 }
 async function ask(action,extra){
  if(work.current)return;work.current=true;block(true);say('')
  try{const sent=Date.now();take(await send({action,code,n:current.current?.v?.n,...extra}),sent)}catch{say('Connection failed. Try again.')}
  finally{work.current=false;block(false)}
 }
 useEffect(()=>{if(!start)ask('join',{profile})},[])
 useEffect(()=>{
  let live=true,going=false
  const t=setInterval(async()=>{if(going||work.current||current.current?.v?.end)return;going=true;try{const sent=Date.now(),r=await send({action:'poll',code});if(live&&!work.current&&!r.error)take(r,sent)}catch{if(live)say('Reconnecting…')}finally{going=false}},650)
  const c=setInterval(()=>beat(n=>n+1),250);return ()=>{live=false;clearInterval(t);clearInterval(c)}
 },[])
 const side=room?.side||'r',ready=!!room?.ready,v=useMemo(()=>room?.v||{board:setup(),alive:[...SIDES],hands:{r:0,b:0,g:0},hand:[],turn:'r',n:0,ply:0,out:[],check:[]},[room?.v]),hand=v.hand
 const alive=v.alive.includes(side),mine=ready&&alive&&!v.end&&v.turn===side
 // Each card keeps its name while it is in the hand, so only new ones are dealt.
 const kept=useRef({list:[],n:0}),known=useRef(new Set())
 const cards=useMemo(()=>{const old=[...kept.current.list],list=hand.map(id=>{const i=old.findIndex(c=>c.id===id);return i>=0?old.splice(i,1)[0]:{id,uid:'t'+ ++kept.current.n}});kept.current.list=list;return list},[hand])
 const fresh=c=>!known.current.has(c.uid);useEffect(()=>{cards.forEach(c=>known.current.add(c.uid))},[cards])
 const key=v.n+':'+hand.join(),[picked,raise]=useState({key:'',list:[]}),[at,pick]=useState({key:'',from:''}),[promote,ask2]=useState(null),[burning,burn]=useState(false),[turned,flip]=useState(null),[hover,look]=useState(-1)
 const slots=picked.key===key?picked.list:[],from=at.key===key?at.from:'',arm=list=>raise({key,list}),hold=s=>pick({key,from:s})
 const ids=slots.map(i=>hand[i]),coined=loaded(ids),spell=coined?slots.find(i=>hand[i]===COIN):ids.length===1&&isSpell(ids[0])?slots[0]:null,sid=spell==null?null:hand[spell]
 const aiming=sid!=null&&aimed(sid),choosing=sid!=null&&chooses(sid)
 const list=useMemo(()=>!mine?[]:aiming?(sid===PORTAL&&from?aims(v,side,PORTAL,from).map(to=>({from,to})):aims(v,side,sid).map(s=>({from:s,to:null}))):spell!=null?[]:options(v,side,ids),[v,mine,ids.join(),from,sid])
 const can=useMemo(()=>!mine||v.encore?[]:coined?[]:spell!=null&&sid!==COIN?[]:extensions(hand,slots).filter(i=>canPlay(v,side,hand,[...slots,i])),[v,mine,slots.join(),hand])
 const nopeReady=ready&&alive&&!v.end&&usable(v,side,NOPE)
 const spots=useMemo(()=>new Set(slots.length||v.encore?list.map(m=>m.from):[]),[list]),hue=ids.length?hues[ids.at(-1)]:'#ffd58a'
 const mates=slots.length||hover>=0?partners(hand,slots.length?slots:hover<hand.length?[hover]:[]):[]
 const glance=useRef({sent:-1,want:-1,t:0}),peek=slot=>{const g=glance.current;g.want=slot;if(g.t||!ready)return;g.t=setTimeout(()=>{g.t=0;if(g.want!==g.sent){g.sent=g.want;send({action:'peek',code,slot:g.want}).catch(still)}},260)}
 function choose(i){
  if(burning){burn(false);sfx('burn',FLY);gone(hand[i],i);ask('move',{discard:i});return}
  if(hand[i]===NOPE&&nopeReady&&!slots.includes(i)){launch.current=held(i);ask('move',{use:i,late:true});return}
  sfx('flip',0,1.1);hold('')
  if(slots.includes(i))arm(slots.slice(0,slots.indexOf(i)));else if(can.includes(i))arm([...slots,i])
 }
 const held=i=>{const el=document.querySelector(`.aFan [data-card="${i}"]`);return el?{...centre(el),scale:1}:null},launch=useRef(null),stack=useRef(null)
 function release(more){launch.current=held(spell);ask('move',{use:spell,...(coined?{boost:slots.find(i=>i!==spell)}:{}),...more});arm([]);hold('')}
 function commit(m){stack.current=slots.map(held);ask('move',{slots,move:{from:m.from,to:m.to,promotion:m.promotion}});arm([]);hold('')}
 function tap(s){
  if(!mine||busy||promote||burning)return
  if(aiming){if(sid===PORTAL){if(from)return s===from?hold(''):list.some(m=>m.to===s)&&release({squares:[from,s]});return list.some(m=>m.from===s)&&hold(s)}return list.some(m=>m.from===s)&&release({square:s})}
  if(choosing)return
  if(spell!=null)return release()
  const hit=list.filter(m=>m.from===from&&m.to===s)
  if(hit.length>1)return ask2(hit)
  if(hit.length)return commit(hit[0])
  hold(s!==from&&list.some(m=>m.from===s)?s:'')
 }
 // What just happened, shown once.
 const [casts,conjure]=useState([]),[coin,toss]=useState(null),[shout,yell]=useState(null),[log,note]=useState([]),counter=useRef(0),table=useRef(),stage=useRef(),layer=useRef(),hands=useRef()
 useEffect(()=>{const off=attach(layer.current);return ()=>{off();hush()}},[]);useEffect(()=>{if(!shout)return;const t=setTimeout(()=>yell(null),1500);return ()=>clearTimeout(t)},[shout])
 const spot=(s,h)=>{const el=document.querySelector(`.triFlat [data-sq="${s}"]`);return el?{...centre(el),size:el.offsetWidth}:table.current?.locate(s,h)||{x:innerWidth/2,y:innerHeight/2,size:60}}
 const chair=(c,slot)=>{const f=document.querySelector(`[data-foe="${c}"] ${slot==null?'.tBacks':`[data-slot="${slot}"]`}`)||document.querySelector(`[data-foe="${c}"]`);return f?{...centre(f),tilt:180,scale:.5}:{x:innerWidth/2,y:-100,tilt:180}}
 const throwCard=(id,color,more)=>{if(!calm())conjure(l=>[...l,{key:++counter.current,id,color:'w',skin:backVars(room?.players?.[color]?.wear?.back),...more}])}
 const gone=(id,i)=>{const p=held(i);if(p)throwCard(id,side,{from:p})}
 const snap=(c,p)=>{const w=document.querySelector('.aDeck')?.offsetWidth/.72||150,far=c!==side,spotted=()=>({x:p.x+(far?-1:1)*w*.62,y:p.y+(far?-.5:.12)*w}),t=GLIDE;if(calm())return sfx('snap');hands.current?.(far?'far':'near',[{t:t-170,at:spotted,pose:'squeeze',rot:far?undefined:-.06},{t:t-25,at:spotted,pose:'tense',rot:far?undefined:-.16},{t:t+45,at:spotted,pose:'snapped',rot:far?undefined:.1,sharp:true,act:()=>{sfx('snap');burst(p.x,p.y,'#fff3b8',14,190)}},{t:t+470,at:spotted,pose:'snap',rot:far?undefined:-.01}])}
 const lead=v.last?.ids?.length&&!calm()?FLY+500:0,seen=useRef(null),middle=()=>({x:innerWidth/2,y:innerHeight*.44,size:70})
 useLayoutEffect(()=>{
  if(!room?.v)return
  const was=seen.current;seen.current={last:v.last?.n||0,cast:v.cast?.n||0,out:v.out.length,end:!!v.end,turn:v.turn}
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
   const {id,color}=cast,p=cast.square||cast.bump?spot(cast.square||cast.bump,.4):cast.foe?{...(cast.foe===side?{x:innerWidth/2,y:innerHeight*.8}:chair(cast.foe)),size:60}:middle(),own=launch.current;launch.current=null
   if(cast.bump){ring(p.x,p.y,'#dfe6ff',p.size*2.2);voice(9);yell({key:++counter.current,text:'BOO!',at:p,tone:'ghost'})}
   else if(id===-1&&cast.slot!=null){if(color!==side)throwCard(-1,color,{from:chair(color,cast.slot)});sfx('burn',FLY)}
   else{
    throwCard(cast.fizz?cast.card:id,color,{to:p,down:color!==side,from:color===side?own||{x:innerWidth/2,y:innerHeight}:chair(color)});snap(color,{x:p.x,y:Math.max(150,p.y-40)});sfx('burn',calm()?0:FLY)
    const late=calm()?0:FLY+300
    if(id===NOPE){setTimeout(()=>sfx('clang'),late-200);yell({key:++counter.current,text:'NOPE!',at:middle(),tone:'nope'})}
    if(cast.fizz)setTimeout(()=>{voice(10);yell({key:++counter.current,text:'FAKE!',at:middle(),tone:'fake'})},late)
    if(id===YOINK)setTimeout(()=>sfx('yoink'),late);if(id===SABOTAGE)sfx('burn',late+150,.9)
    if(id===COIN)toss({key:++counter.current,at:middle(),side:cast.coin})
    if(cast.square)setTimeout(()=>{ring(p.x,p.y,hues[id]||'#cdb7ff',p.size*2);burst(p.x,p.y,hues[id]||'#cdb7ff',36,300)},late)
    if(cast.squares)setTimeout(()=>voice(11),late)
   }
   if(!cast.bump)note(l=>[...l.slice(-20),{key:'c'+cast.n,color,ids:id<0?[]:[id],spell:id===-1&&cast.slot!=null?'Traded a card':cast.fizz?'Fake':cast.coin?(cast.coin==='heads'?'Two moves':'Turn skipped'):cast.foe?names[cast.foe]:cast.square||(id<0?'Hidden card':'')}])
  }
  if(v.out.length>was.out)v.out.slice(was.out).forEach(o=>{const wait=(o.why==='king'?lead+560:0);setTimeout(()=>{sfx('blast');yell({key:++counter.current,text:names[o.side].toUpperCase()+' IS OUT!',at:middle(),tone:'small cash'});ring(innerWidth/2,innerHeight*.44,TINT[o.side],innerWidth*.4)},wait);note(l=>[...l.slice(-20),{key:'o'+o.n,color:o.side,ids:[],spell:o.why==='time'?'Out of time':o.why==='resign'?'Resigned':'King eaten'}])})
  if(v.end&&!was.end)sfx('end',lead+1300)
  if(v.turn===side&&was.turn!==side&&!v.end)sfx('tick',lead+600,1.3)
 },[room?.v])
 const landed=last=>{const p=spot(last.to,.1),hit=!!last.defender;sfx(hit?'capture':'move');if(hit){burst(p.x,p.y,last.ids.length?hues[last.ids.at(-1)]:'#ffd58a',46,430)}else dust(p.x,p.y,'#e7cfae');if(last.promotion)sfx('promotion',140);else if(current.current?.v?.check?.length)sfx('check',120);if(last.exit){voice(11);const b=spot(last.exit,.1);ring(b.x,b.y,'#ffa03c',b.size*1.7)}}
 // The flat board has no pieces in flight, so it announces the landing itself.
 useEffect(()=>{if(flat&&v.last&&seen.current)landed(v.last)},[flat&&v.last?.n])
 const clock=room?.clock,left=c=>clock?format(Math.max(0,clock[c]-(clock.start&&c===v.turn&&!v.end?Math.max(0,Date.now()+offset.current-clock.start):0))):room?.hidden?'?:??':''
 const title=v.end?(v.end.draw?'Draw':names[v.end.winner]+' wins'):!ready?'Lobby '+code:!alive?'You are out':names[v.turn]+(v.turn===side&&trapped(v,side)?' is trapped':v.check?.includes(v.turn)?' in check':' to move')
 const link=()=>{const url=location.origin+location.pathname+'#'+code;navigator.clipboard.writeText(url).then(()=>say('Invite link copied'),()=>prompt('Copy invitation',url))}
 const pickFoe=c=>mine&&choosing&&!busy&&v.alive.includes(c)&&v.hands[c]?slot=>release({pick:{side:c,slot}}):null
 return <div className={'arc trio'+(flat?' flat':'')+(choosing?' choosing':'')} style={{...backVars(room?.players?.[side]?.wear?.back),'--glow':hue,'--lead':lead+'ms','--team':TINT[side]}}><Sky/><Dyes/>
  <div className="arcTop"><a href={location.pathname} onClick={e=>{e.preventDefault();leave()}}>← SpaceChess</a><span className="aTools">
   <button aria-label="Sound" aria-pressed={audio} onClick={toggleAudio}>{audio?<Volume2/>:<VolumeX/>}</button>
   <button aria-label={flat?'3D view':'2D view'} onClick={()=>{localStorage.arcView=flat?'3d':'flat';view(!flat)}}>{flat?<Box/>:<Grid3x3/>}{flat?'3D':'2D'}</button>
   <button aria-label="Books" onClick={()=>read(true)}><BookOpen/></button>
   {ready&&alive&&!v.end&&<button disabled={busy} onClick={()=>confirm('Resign this game?')&&ask('resign')}><Flag/>Resign</button>}</span></div>
  {ready&&SIDES.filter(c=>c!==side).map(c=><Foe key={c} c={c} at={SEATS[side][c]} player={room.players[c]} count={v.hands[c]} turn={!v.end&&v.turn===c} out={!v.alive.includes(c)} time={left(c)} gaze={room.gaze?.[c]??-1} pick={pickFoe(c)}/>)}
  <div className="tStage" ref={stage}>{ready&&(flat?<Flat {...{v,side,from,moves:list,ready:spots,tap}}/>:<TrioTable {...{v,side,from,moves:list,ready:spots,lead,tap,hue,landed}} api={table} fallback={()=>view(true)}/>)}
   {!ready&&<div className="tWait">{SIDES.map(c=>{const p=room?.players?.[c];return <div key={c} style={{'--team':TINT[c]}} className={p?'in':''}><span>{p?<Portrait pic={p.pic}/>:<Man p={c+'k'}/>}</span><strong translate={p?'no':undefined}>{p?p.name:'Waiting…'}</strong>{p?.bot?<button disabled={busy} onClick={()=>ask('bot',{on:false})}><X/>Remove</button>:!p&&room&&!SIDES.some(k=>room.players[k]?.bot)&&<button disabled={busy} onClick={()=>ask('bot',{on:true})}><Bot/>Add bot</button>}</div>})}</div>}
   {promote&&<div className="aPromote" onClick={()=>ask2(null)}>{promote.map(m=><button key={m.promotion} onClick={()=>{ask2(null);commit(m)}} aria-label={m.promotion}><Man p={side+m.promotion}/></button>)}</div>}
   {v.end&&<div className="aEnd" role="status"><strong style={v.end.winner?{color:TINT[v.end.winner]}:undefined}>{title}</strong><button className="primary" onClick={leave}>Leave</button></div>}</div>
  <div className="tTale"><h2 aria-live="polite" style={{color:v.end||!ready?undefined:TINT[v.turn]}}>{title}</h2>{msg&&<p role="status">{msg}</p>}
   {!ready&&room&&<button className="primary" onClick={link}><Link2/>Copy invite link</button>}
   <ol>{log.slice(-5).reverse().map(m=><li key={m.key}><i className="tPip" style={{background:TINT[m.color]}}/><div>{m.ids.length>0&&<b>{m.ids.map((id,i)=><i key={i} style={{color:hues[id]}}>{i>0&&' + '}{deck[id][0]}</i>)}</b>}<span>{m.from?m.from+' → '+(m.exit||m.to):m.spell}</span></div></li>)}</ol></div>
  {ready&&<div className={'tSelf'+(mine?' on':'')}><div className="tHead"><Portrait pic={room.players[side]?.pic??'0'}/></div><div className="tName"><strong translate="no">{room.players[side]?.name}</strong><span>{left(side)}</span></div>{(v.extra||v.bonus)&&<span className="aTwice">{Array.from({length:v.extra?2:1},(_,i)=><i key={i}/>)}</span>}</div>}
  <div className={'aHand'+(mine?'':' resting')}><div className="aFan">{ready&&!v.end&&cards.map((c,i)=>{
    const order=slots.indexOf(i);return <Held key={c.uid} card={c} index={i} count={cards.length} color="w" order={order} mate={mates.includes(i)&&order<0} discard={burning} alert={c.id===NOPE&&nopeReady} wait={250} fresh={fresh(c)} carry={still} disabled={busy||!burning&&!(c.id===NOPE&&nopeReady)&&(!mine||order<0&&!can.includes(i))} choose={choose} drag={still} turn={u=>{sfx('flip',0,.85);flip(x=>x===u?null:u)}} read={turned===c.uid} look={n=>{look(n);peek(n)}}/>})}</div>
   {ready&&<div className="aDeck" onPointerEnter={()=>flick(2)}><Back/><Back/><Back/>{mine&&v.full&&<button className="reroll" aria-pressed={burning} disabled={busy} onClick={()=>{arm([]);burn(!burning)}}><Flame/>Trade</button>}</div>}</div>
  {casts.map(({key,...c})=><Cast key={key} {...c} done={()=>conjure(l=>l.filter(x=>x.key!==key))}/>)}
  {coin&&<Coin key={coin.key} at={coin.at} side={coin.side} done={()=>toss(null)}/>}
  {v.peek?.card!=null&&v.peek.n===v.cast?.n&&<div className="tPeek" key={v.peek.n} aria-label={deck[v.peek.card][0]}><Face id={v.peek.card} color="w"/></div>}
  {shout&&<div className={'shout '+shout.tone} key={shout.key} style={{left:shout.at.x,top:shout.at.y}} aria-hidden="true">{shout.text}</div>}
  {reads&&<Book close={()=>read(false)}/>}
  <Hands api={hands} skins={{near:room?.players?.[side]?.wear?.glove,far:room?.players?.[v.last?.color]?.wear?.glove}}/><canvas className="spells" ref={layer} aria-hidden="true"/></div>
}
