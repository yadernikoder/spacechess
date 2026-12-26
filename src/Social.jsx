// Friends, quests and the table of the best, all fed by one quiet request that also says he is here.
import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Check,ListChecks,Trophy,UserPlus,Users,X} from 'lucide-react'
import {Face} from './round'
import {Brook} from './looks'
import {sfx} from './sfx'
export function useSocial(send,playing){
 const [v,set]=useState({friends:[],asks:[],on:[],calls:[],quests:null}),mark=useRef(null),busy=useRef(false),state=useRef(playing),rung=useRef('');state.current=playing
 async function load(full){
  if(busy.current||document.hidden&&!full)return
  busy.current=true
  try{
   let r=await send({action:'home',playing:state.current,full:full===true||mark.current===null})
   if(!r.error&&!r.friends&&r.mark!==mark.current)r=await send({action:'home',playing:state.current,full:true})
   if(r.error||!r.quests)return
   mark.current=r.mark;set(o=>({...o,...r,at:Date.now()}))
   const ring=r.calls.map(c=>c.code).join();if(ring&&ring!==rung.current&&!state.current)sfx('bell');rung.current=ring
  }catch{}finally{busy.current=false}
 }
 useEffect(()=>{load();const t=setInterval(load,playing?40000:12000),back=()=>{if(!document.hidden)load()};document.addEventListener('visibilitychange',back);return ()=>{clearInterval(t);document.removeEventListener('visibilitychange',back)}},[playing])
 return {...v,load:()=>load(true),patch:p=>set(o=>({...o,...p})),ready:v.quests!==null}
}
const Dot=({on})=><i className={'here h'+(on||0)} aria-label={['Offline','Online','In a game'][on||0]}/>
// The buttons on the front page.
export function Doors({social,open}){
 const n=social.on.filter(Boolean).length,due=social.quests?[...social.quests.d,...social.quests.h].filter(q=>!q.got&&q.done>=q.goal).length:0
 return <><button onClick={()=>open('friends')}><Users/>Friends{n>0&&<b className="tally on">{n}</b>}{social.asks.length>0&&<b className="tally new">{social.asks.length}</b>}</button><button onClick={()=>open('quests')}><ListChecks/>Quests{due>0&&<b className="tally new">{due}</b>}</button><button onClick={()=>open('leaders')}><Trophy/>Leaderboard</button></>
}
// A friend wants to play.
export function Calls({social,send,join}){
 const drop=c=>{social.patch({calls:social.calls.filter(x=>x!==c)});send({action:'hangup',who:social.friends[c.from]?.user}).catch(()=>{})}
 const list=social.calls.filter(c=>social.friends[c.from]);if(!list.length)return null
 return createPortal(<div className="calls" role="status">{list.slice(0,3).map(c=>{const f=social.friends[c.from];return <div key={c.code}><span className="avatar"><Face pic={f.pic} hat={f.hat}/></span><p><strong translate="no">{f.name}</strong><small>{c.code[0]==='T'?'1v1v1':'Wants to play'}</small></p><button className="primary" onClick={()=>{drop(c);join(c.code)}}>Join</button><button aria-label="Decline" onClick={()=>drop(c)}><X/></button></div>})}</div>,document.body)
}
// Friends who are around, next to the invite link of a lobby that is still waiting.
export function Party({social,send,code}){
 const [asked,mark]=useState({}),[note,say]=useState('')
 const list=social.friends.map((f,i)=>({...f,on:social.on[i]})).filter(f=>f.user&&f.on)
 if(!list.length)return null
 const ring=async f=>{say('');mark(a=>({...a,[f.user]:true}));try{const r=await send({action:'call',who:f.user,code});if(r.error){say(r.error);mark(a=>({...a,[f.user]:false}))}else setTimeout(()=>mark(a=>({...a,[f.user]:false})),20000)}catch(e){say(e.message);mark(a=>({...a,[f.user]:false}))}}
 return <div className="party">{list.map(f=><button key={f.user} disabled={asked[f.user]} onClick={()=>ring(f)}><span className="avatar"><Face pic={f.pic} hat={f.hat}/></span><span translate="no">{f.name}</span><Dot on={f.on}/><em>{asked[f.user]?'Invited':'Invite'}</em></button>)}{note&&<p role="status">{note}</p>}</div>
}
function Friends({social,send,invite}){
 const [who,type]=useState(''),[note,say]=useState(''),[busy,wait]=useState(false),[sure,ask]=useState(null)
 useEffect(()=>{social.load()},[])
 const go=async(body,text)=>{if(busy)return;wait(true);say('');try{const r=await send(body);say(r.error||(r.friends?'You are friends now':text||''));if(!r.error)await social.load();return !r.error}catch(e){say(e.message)}finally{wait(false)}}
 const list=social.friends.map((f,i)=>f&&{...f,on:social.on[i]||0}).filter(Boolean).sort((a,b)=>(b.on===1)-(a.on===1)||b.on-a.on)
 return <div className="friends"><form onSubmit={async e=>{e.preventDefault();if(await go({action:'befriend',who},'Request sent'))type('')}}><input placeholder="Username" aria-label="Username" maxLength={16} autoCapitalize="none" spellCheck={false} value={who} onChange={e=>type(e.target.value)}/><button className="primary" disabled={busy||who.trim().length<3}><UserPlus/>Add friend</button></form>
  {note&&<p role="status">{note}</p>}
  {social.asks.map(f=><div className="pal ask" key={f.user}><span className="avatar"><Face pic={f.pic} hat={f.hat}/></span><p><strong translate="no">{f.name}</strong><small translate="no">{f.user}</small></p><button className="primary" disabled={busy} onClick={()=>go({action:'befriend',who:f.user})}><Check/>Accept</button><button aria-label="Decline" disabled={busy} onClick={()=>go({action:'unfriend',who:f.user})}><X/></button></div>)}
  {list.map(f=><div className={'pal'+(f.on?'':' off')} key={f.user}><span className="avatar"><Face pic={f.pic} hat={f.hat}/></span><p><strong translate="no">{f.name}</strong><small><Dot on={f.on}/>{['Offline','Online','In a game'][f.on]}</small></p>{sure===f.user?<><button className="danger" disabled={busy} onClick={()=>{ask(null);go({action:'unfriend',who:f.user})}}>Remove</button><button onClick={()=>ask(null)}>Cancel</button></>:<>{f.on===1&&<button className="primary" disabled={busy} onClick={()=>invite(f)}>Invite</button>}<button aria-label={'Remove '+f.name} disabled={busy} onClick={()=>ask(f.user)}><X/></button></>}</div>)}
  {social.ready&&!list.length&&!social.asks.length&&<p className="wait">No friends yet</p>}</div>
}
const span=ms=>{const m=Math.max(0,Math.ceil(ms/60000));return m>=60?Math.floor(m/60)+'h '+m%60+'m':m+'m'}
function Quests({social,send}){
 const [busy,wait]=useState(false),[note,say]=useState(''),[,tick]=useState(0),q=social.quests
 useEffect(()=>{social.load();const t=setInterval(()=>tick(n=>n+1),15000);return ()=>clearInterval(t)},[])
 const take=async(kind,n)=>{if(busy)return;wait(true);say('');try{const r=await send({action:'claim',kind,n});if(r.error)say(r.error);else{sfx('coins');sfx('coin',120,1.3);social.patch({quests:r.quests,at:Date.now()})}}catch(e){say(e.message)}finally{wait(false)}}
 if(!q)return <p className="wait">…</p>
 return <div className="quests">{note&&<p role="status">{note}</p>}{[['h','This hour'],['d','Today']].map(([k,name])=><section key={k}><h3>{name}<small>{span(q.ends[k]-(Date.now()-social.at))}</small></h3>{q[k].map((r,i)=>{const full=r.done>=r.goal;return <div key={i} className={'quest'+(r.got?' got':full?' full':'')}><p><strong>{r.text}</strong><span className="goalBar"><i style={{width:r.done/r.goal*100+'%'}}/></span></p><small>{r.done} / {r.goal}</small>{r.got?<span className="paid"><Check/></span>:<button className={full?'primary':''} disabled={!full||busy} onClick={()=>take(k,i)}>+<Brook n={r.pays}/></button>}</div>})}</section>)}</div>
}
function Leaders({send}){
 const [list,fill]=useState(null),[error,warn]=useState('')
 useEffect(()=>{let live=true;send({action:'leaders'}).then(r=>{if(live)r.error?warn(r.error):fill(r.list)}).catch(e=>live&&warn(e.message));return ()=>{live=false}},[])
 if(!list)return <p className="wait">{error||'…'}</p>
 if(!list.length)return <p className="wait">No online games yet</p>
 return <ol className="leaders">{list.map(p=><li key={p.n} className={(p.me?'me ':'')+'n'+p.n}><b>{p.n}</b><span className="avatar"><Face pic={p.pic} hat={p.hat}/></span><strong translate="no">{p.name}</strong><span className="wl"><i>{p.wins}</i> – <i>{p.losses}</i></span><em>{p.elo}</em></li>)}</ol>
}
export default function Social({tab,open,social,send,invite}){
 const ref=useRef();useEffect(()=>{ref.current.focus();sfx('whoosh')},[])
 useEffect(()=>{const k=e=>{if(e.key==='Escape')open('')};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)},[])
 const name={friends:'Friends',quests:'Quests',leaders:'Arcana leaderboard'}[tab]
 return createPortal(<div className="locker hub" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={name}><div className="lockerIn narrow"><header><h2>{name}</h2><button className="tomeClose" aria-label="Close" onClick={()=>open('')}><X/></button></header>
  {tab==='friends'?<Friends {...{social,send,invite}}/>:tab==='quests'?<Quests {...{social,send}}/>:<Leaders send={send}/>}</div></div>,document.body)
}
