import {useEffect,useMemo,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ChevronLeft,ChevronRight,ChevronsLeft,ChevronsRight,Lock,Package,Pause,Play,X} from 'lucide-react'
import {Chess} from '../chess.js'
import {deck} from './cards.mjs'
import {Face as Card,hues} from './Card'
import {Face,icons} from './round'
import {Piece} from './art'
import {SKINS} from './skins.mjs'
import {BANNERS,TITLES,earned} from './titles.mjs'
import {Inks,TINTS,keepWear,pieceVars,useWear} from './looks'
import {BoardChip,Look,SkyChip,KINDS} from './Locker'
import {GROUPS,setVolume,volumes} from './volume'
import {sfx,shoutOut} from './sfx'
import {lang} from './lang'
const day=t=>new Date(t).toLocaleDateString(lang(),{day:'numeric',month:'short'})+' · '+new Date(t).toLocaleTimeString(lang(),{hour:'2-digit',minute:'2-digit'})
const Line=({list})=>{
 if(list.length<2)return null
 const low=Math.min(...list)-6,high=Math.max(...list)+6,at=list.map((v,i)=>[6+i/(list.length-1)*288,74-(v-low)/(high-low)*64])
 return <figure className="eloLine"><svg viewBox="0 0 300 80" preserveAspectRatio="none" role="img" aria-label={'Rating over the last '+list.length+' games, now '+list.at(-1)}><path d={'M'+at.map(p=>p.join(' ')).join('L')+`L${at.at(-1)[0]} 80L6 80Z`} fill="#b9a2ff22"/><path d={'M'+at.map(p=>p.join(' ')).join('L')} fill="none" stroke="#c9b4ff" strokeWidth="2.500" vectorEffect="non-scaling-stroke"/></svg><figcaption><span>{Math.min(...list)}</span><span>{Math.max(...list)}</span></figcaption></figure>
}
export function ProfileCard({data}){
 const {about={},stats:s,elo,username}=data,top=Object.entries(s.played).filter(([id])=>deck[id]).sort((a,b)=>b[1]-a[1])[0],fav=deck[about.fav]?about.fav:null
 return <div className="pCard"><div className={'banner b-'+(about.banner||BANNERS[0])}/><div className="pTop"><div className="avatar"><Face pic={about.pic||'0'}/></div><div><strong translate="no">{about.name||username}</strong>{about.title&&TITLES[about.title]&&<em>{TITLES[about.title][0]}</em>}</div><span className="pElo">{elo}</span></div>
  {about.bio&&<p className="bio" translate="no">{about.bio}</p>}
  <div className="pBody">{fav!=null&&<div className="pFav"><Card id={fav} color="w"/></div>}<div className="pStats">
   <dl>{[['Wins',s.wins],['Losses',s.losses],['Draws',s.draws],['Streak',s.streak],['Best streak',s.best],['Best rating',s.top]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
   {top&&<div className="pMost"><small>Most used card</small><b style={{color:hues[top[0]]}}>{deck[top[0]][0]}</b><span>×{top[1]}</span></div>}<Line list={s.elos}/></div></div></div>
}
// Someone else's profile, opened from a game or from the match list.
export function Visit({load,close}){
 const [data,fill]=useState(null),[error,warn]=useState('')
 useEffect(()=>{let live=true;load().then(r=>{if(live)r.error?warn(r.error):fill(r)}).catch(e=>live&&warn(e.message));return ()=>{live=false}},[])
 useEffect(()=>{const k=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};addEventListener('keydown',k,true);return ()=>removeEventListener('keydown',k,true)},[])
 return createPortal(<div className="visit" role="dialog" aria-modal="true" aria-label="Profile" onClick={close}><div onClick={e=>e.stopPropagation()}><button className="tomeClose" aria-label="Close" onClick={close}><X/></button>{data?<ProfileCard data={data}/>:<p className="wait">{error||'…'}</p>}</div></div>,document.body)
}
function EditProfile({data,save}){
 const [edit,set]=useState(()=>({name:'',pic:'0',title:'',bio:'',banner:BANNERS[0],fav:null,...data.about})),[busy,wait]=useState(false),[note,say]=useState(''),put=v=>{say('');set(e=>({...e,...v}))}
 async function photo(file){
  if(!file)return
  try{
   const image=await createImageBitmap(file),c=document.createElement('canvas'),size=Math.min(image.width,image.height);c.width=c.height=128
   c.getContext('2d').drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,128,128);image.close()
   let q=.82,url;do{url=c.toDataURL('image/jpeg',q);q-=.12}while(url.length>=24000&&q>.2)
   put({pic:url})
  }catch{say('Please choose a JPG or PNG image.')}
 }
 const store=async()=>{wait(true);try{const r=await save(edit);say(r?.error||'Saved')}catch(e){say(e.message)}finally{wait(false)}}
 return <div className="hubProfile"><ProfileCard data={{...data,about:edit}}/><div className="fields">
  <label>Name<input maxLength={16} value={edit.name} onChange={e=>put({name:e.target.value.replace(/[^a-zA-Z0-9 _-]/g,'')})}/></label>
  <div className="field">Picture<div className="faces">{icons.map((x,i)=><button key={x} aria-label={'Picture '+(i+1)} aria-pressed={String(i)===edit.pic} onClick={()=>put({pic:String(i)})}>{x}</button>)}<label className="photoPick" aria-label="Choose your own picture">+<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>photo(e.target.files?.[0])}/></label></div></div>
  <div className="field">Banner<div className="swatches">{BANNERS.map(b=><button key={b} aria-label={'Banner '+b} aria-pressed={edit.banner===b} className={'banner b-'+b} onClick={()=>put({banner:b})}/>)}</div></div>
  <div className="field">Title<div className="titles"><button aria-pressed={!edit.title} onClick={()=>put({title:''})}>None</button>{Object.keys(TITLES).map(id=>{const have=earned(id,data.stats);return <button key={id} disabled={!have} aria-pressed={edit.title===id} onClick={()=>put({title:id})}>{!have&&<Lock/>}{have?TITLES[id][0]:'???'}</button>})}</div></div>
  <label>Bio<textarea rows={2} maxLength={120} value={edit.bio} onChange={e=>put({bio:e.target.value})}/></label>
  <div className="field">Favorite card<div className="favRow">{deck.map((c,id)=>id===10?null:<button key={id} aria-label={c[0]} aria-pressed={edit.fav===id} onClick={()=>put({fav:edit.fav===id?null:id})}><Card id={id} color="w"/></button>)}</div></div>
  <div className="saveRow"><button className="primary" disabled={busy||!edit.name.trim()} onClick={store}>Save profile</button><span role="status">{note}</span></div></div></div>
}
// Turns what the server kept into still pictures.
function pictures(info,film){
 if(info.arcana)return JSON.parse(film).map(([place,move,ids,cast,side])=>({place,move,ids:[...(ids?ids.split(',').map(Number):[]),...(cast!==''?[Number(cast)]:[])],side}))
 const c=new Chess(),list=[{place:c.fen().split(' ')[0],move:'',ids:[],side:''}]
 for(const san of film.split(' ').filter(Boolean)){const m=c.move(san);list.push({place:c.fen().split(' ')[0],move:m.from+m.to,san,ids:[],side:m.color})}
 return list
}
const cells=place=>place.split('/').flatMap(r=>[...r].flatMap(x=>x>'0'&&x<'9'?Array(Number(x)).fill(null):[{type:x.toLowerCase(),color:x<'a'?'w':'b'}]))
export function Replay({data,back}){
 const frames=useMemo(()=>pictures(data.info,data.film),[data]),[at,go]=useState(0),[auto,run]=useState(true),last=frames.length-1,f=frames[at],men=cells(f.place),turned=data.side==='b'
 const step=n=>{run(false);go(Math.max(0,Math.min(last,n)))}
 useEffect(()=>{if(!auto)return;if(at>=last){run(false);return}const t=setTimeout(()=>go(at+1),f.ids.length?1500:950);return ()=>clearTimeout(t)},[auto,at])
 useEffect(()=>{if(at){sfx(f.ids.length?'burn':'move');if(f.ids.length&&f.move)sfx('move',220)}},[at])
 useEffect(()=>{const k=e=>{if(e.key==='ArrowLeft')step(at-1);if(e.key==='ArrowRight')step(at+1)};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 return <div className="replay"><button className="hubBack" onClick={back}><ChevronLeft/>Matches</button><div className="replayRow"><div className="flatBoard aBoard">{Array.from({length:64},(_,i)=>{const n=turned?63-i:i,s='abcdefgh'[n%8]+(8-(n>>3)),p=men[n],hot=f.move&&(f.move.slice(0,2)===s||f.move.slice(2,4)===s);return <button key={s} tabIndex={-1} disabled className={((n+(n>>3))%2?'aDark ':'')+(hot?'aLast':'')}>{p&&<span><Piece p={p}/></span>}</button>})}</div>
  <div className="replaySide"><h3><span translate="no">{data.info.w.name}</span><i>vs</i><span translate="no">{data.info.b.name}</span></h3><p>{data.info.end}</p><div className="replayCards">{f.ids.map((id,i)=>deck[id]&&<span key={at+'-'+i}><Card id={id} color={f.side||'w'}/></span>)}</div>
   <input type="range" min={0} max={last} value={at} aria-label="Move" onChange={e=>step(Number(e.target.value))}/><b>{at} / {last}</b>
   <nav>{[[ChevronsLeft,0,'Start'],[ChevronLeft,at-1,'Previous']].map(([I,n,t])=><button key={t} aria-label={t} disabled={!at} onClick={()=>step(n)}><I/></button>)}<button className="primary" aria-label={auto?'Pause':'Play'} onClick={()=>{if(at>=last)go(0);run(!auto)}}>{auto?<Pause/>:<Play/>}</button>{[[ChevronRight,at+1,'Next'],[ChevronsRight,last,'End']].map(([I,n,t])=><button key={t} aria-label={t} disabled={at>=last} onClick={()=>step(n)}><I/></button>)}</nav></div></div></div>
}
function Matches({send,visit}){
 const [list,fill]=useState(null),[pics,face]=useState([]),[more,has]=useState(false),[error,warn]=useState(''),[film,watch]=useState(null)
 const load=async skip=>{try{const r=await send({action:'history',skip});if(r.error)throw Error(r.error);const from=skip?pics.length:0;face(p=>skip?[...p,...r.pics]:r.pics);fill(l=>[...(skip?l:[]),...r.list.map(m=>({...m,face:m.face+from}))]);has(r.more)}catch(e){warn(e.message)}}
 useEffect(()=>{load(0)},[])
 const open=async m=>{warn('');try{const r=await send({action:'replay',id:m.id});if(r.error)throw Error(r.error);watch(r)}catch(e){warn(e.message)}}
 if(film)return <Replay data={film} back={()=>watch(null)}/>
 return <div className="matches">{error&&<p role="alert">{error}</p>}{!list&&!error&&<p className="wait">…</p>}{list?.length===0&&<p className="wait">No online games yet</p>}
  {list?.map(m=>{const foe=m[m.side==='w'?'b':'w'],me=m[m.side],how=m.r==='d'?'draw':m.r===m.side?'won':'lost'
   return <div key={m.id} className={'match '+how}><b>{{won:'WON',lost:'LOST',draw:'DRAW'}[how]}</b><button className="foe" onClick={()=>visit({id:m.id,side:m.side==='w'?'b':'w'})}><span className="avatar"><Face pic={pics[m.face]||foe.pic||'0'}/></span><span><strong translate="no">{foe.name}</strong><small>{foe.elo}</small></span></button>
    <span className="how"><strong>{m.arcana?'Arcana':'Chess'}{me.d!=null&&me.d!==0&&<i className={me.d>0?'up':'down'}>{me.d>0?'+':''}{me.d}</i>}</strong><small>{m.end.split(' by ')[1]||m.end} · {m.n} moves</small></span><time>{day(m.ended)}</time><button onClick={()=>open(m)}><Play/>Watch</button></div>})}
  {more&&<button className="moreRows" onClick={()=>load(list.length)}>Older games</button>}</div>
}
function Style({bank,locker}){
 const [box,fill]=useState(null),[busy,wait]=useState(false),[error,warn]=useState(''),wear=useWear()
 const take=b=>{fill(b);keepWear(b.wear)}
 useEffect(()=>{bank.load().then(b=>b.error?warn(b.error):take(b)).catch(e=>warn(e.message))},[])
 const put=async(kind,id)=>{if(busy)return;wait(true);warn('');sfx('flip');try{const r=await bank.wear(kind,id);if(r.error)throw Error(r.error);take(r)}catch(e){warn(e.message)}finally{wait(false)}}
 return <div className="hubStyle"><div className="stageBox"><SkyChip id={wear.sky} big/><div className="stageBoard" style={pieceVars(['w',wear.piece],['b',wear.piece])}><BoardChip id={wear.board} men/></div><div className="stageSide"><Look kind="back" id={wear.back||''}/><Look kind="glove" id={wear.glove||''}/></div></div>
  {error&&<p role="alert">{error}</p>}
  {KINDS.map(([kind,name])=>{const own=Object.keys(SKINS[kind]).filter(id=>box?.own.includes(kind+':'+id)).sort((a,b)=>SKINS[kind][a][0]-SKINS[kind][b][0])
   return <section key={kind}><h3>{name}<small>{own.length} / {Object.keys(SKINS[kind]).length}</small></h3><div className="styleRow">{[null,...own].map(id=>{const [tier,label]=id?SKINS[kind][id]:[0,'Default'],on=(wear[kind]??null)===id;return <button key={id||'none'} className={'chipCard'+(on?' on':'')} style={{'--tint':id?TINTS[tier]:'#8a80a8'}} disabled={!box||busy} aria-pressed={on} onClick={()=>put(kind,id)}><Look kind={kind} id={id||''}/><small>{label}</small></button>})}
    <button className="chipCard getMore" style={{'--tint':'#6a5a9a'}} onClick={()=>locker(kind)}><Package/><small>Cases</small></button></div></section>})}</div>
}
const tests={all:()=>sfx('coins'),pieces:()=>sfx('move'),cards:()=>sfx('burn'),buttons:()=>sfx('press'),voices:()=>shoutOut('great')}
export function Volumes(){
 const [v,set]=useState(volumes)
 return <div className="volumes">{GROUPS.map(([k,name])=><label key={k}><span>{name}</span><input type="range" min={0} max={100} value={Math.round(v[k]*100)} style={{'--v':v[k]*100+'%'}} onChange={e=>{const n=Number(e.target.value)/100;setVolume(k,n);set(volumes())}} onPointerUp={tests[k]} onKeyUp={tests[k]}/><b>{Math.round(v[k]*100)}</b></label>)}</div>
}
export default function Hub({tab:first='profile',send,bank,self,save,locker,game,sound,close}){
 const [tab,turn]=useState(first),[data,fill]=useState(null),[error,warn]=useState(''),[guest,visit]=useState(null),ref=useRef()
 useEffect(()=>{ref.current.focus();sfx('whoosh');send({action:'card'}).then(r=>r.error?warn(r.error):fill({...r,about:{...self,...r.about,name:r.about?.name||self.name,pic:r.about?.pic||self.pic}})).catch(e=>warn(e.message))},[])
 useEffect(()=>{const k=e=>{if(e.key==='Escape'&&!guest)close()};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 const store=async about=>{const r=await send({action:'edit',about});if(!r.error){fill(d=>({...d,about:r.about}));save(r.about)}return r}
 return createPortal(<div className="locker hub" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Settings"><Inks/><div className="lockerIn"><header><h2>Settings</h2><button className="tomeClose" aria-label="Close" onClick={close}><X/></button></header>
  <nav>{[['profile','Profile'],['matches','Matches'],['style','Style'],['sound','Sound'],['game','Game']].map(([k,n])=><button key={k} aria-pressed={tab===k} onClick={()=>turn(k)}>{n}</button>)}</nav>
  {tab==='profile'&&(data?<EditProfile data={data} save={store}/>:<p className="wait">{error||'…'}</p>)}
  {tab==='matches'&&<Matches send={send} visit={visit}/>}{tab==='style'&&<Style bank={bank} locker={locker}/>}{tab==='sound'&&<div className="hubPlain">{sound}<Volumes/></div>}{tab==='game'&&<div className="hubPlain">{game}</div>}</div>
  {guest&&<Visit load={()=>send({action:'card',...guest})} close={()=>visit(null)}/>}</div>,document.body)
}
