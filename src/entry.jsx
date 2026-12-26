import Arcana from './Arcana'
import Guard from './Guard'
import Bot from './Bot'
import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {MoonStar,LockKeyhole,UserRound,Eye,EyeOff} from 'lucide-react'
import {Sky,Piece} from './art'
import {Aurora} from './particles'
import Game from './game'
import {lang,setLang,speak} from './lang'
speak()
const api='https://fpilfiqgqaslqrevuaxw.supabase.co/functions/v1/play'
const sessionKey='spacechess.session'
// The browser remembers who is logged in. A tab that logged in for itself keeps its own player.
const ticket={get(){return sessionStorage.getItem(sessionKey)||localStorage.getItem(sessionKey)},set(t){sessionStorage.setItem(sessionKey,t);localStorage.setItem(sessionKey,t)},drop(){const t=this.get();sessionStorage.removeItem(sessionKey);if(localStorage.getItem(sessionKey)===t)localStorage.removeItem(sessionKey)}}
if(ticket.get())ticket.set(ticket.get())
const candidate=(location.hash.slice(1)||new URLSearchParams(location.search).get('lobby')||'').toUpperCase()
const lobby=/^(?:[A-F0-9]{8}|T[A-F0-9]{7})$/.test(candidate)?candidate:''
function App(){
 const [user,account]=useState(null),[create,signup]=useState(false),[message,alert]=useState(''),[pending,busy]=useState(()=>!!ticket.get()),[reveal,show]=useState(false)
 function clear(){ticket.drop();account(null);show(false)}
 async function send(body,url=api){
 const token=ticket.get()
 let r
 try{
 r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-game-session':token||''},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)})
 }catch{throw Error('Server unavailable. Check your connection and try again.')}
 const data=await r.json()
 if(r.status===401&&token&&ticket.get()===token){clear();alert('Your session has ended. Log in again.')}
 if(!r.ok)throw Error(data.error||'Please try again.')
 return data
 }
 useEffect(()=>{
 if(ticket.get())send({action:'me'}).then(account).catch(e=>alert(e.message)).finally(()=>busy(false))
 },[])
 async function signOut(){
 try{await send({action:'logout'})}catch{alert('Signed out here. Could not confirm server logout.')}
 finally{clear();location.replace(location.pathname)}
 }
 async function submit(e){
 e.preventDefault()
 if(pending)return
 const form=new FormData(e.currentTarget)
 const password=form.get('password')
 if(create&&password!==form.get('confirm')){alert('Passwords do not match.');return}
 busy(true);alert('')
 try{
 const {token,...profile}=await send({action:create?'register':'login',username:form.get('username'),password})
 ticket.set(token)
 account(profile)
 }catch(err){alert(err.message)}
 finally{busy(false)}
 }
 if(user)return <Game {...user} send={send} trio={body=>send(body,api.replace(/play$/,'trio'))} signOut={signOut}/>
 return <><Sky/><Aurora/><main className="welcome"><article>
 <div className="crest"><span/><MoonStar/><div><Piece p={{type:'n',color:'w'}}/></div><div><Piece p={{type:'n',color:'b'}}/></div></div>
 <div className="loginCopy"><h1>SpaceChess</h1>
 <p>{lobby?'Log in to join lobby '+lobby: create?'Choose a username to play with friends.':'Log in to play with friends.'}</p>
 <form className="loginForm" onSubmit={submit} key={create?'signup':'login'}>
 <label>Username<div><UserRound/><input name="username" required autoComplete="username" minLength={3} maxLength={16} pattern="[A-Za-z0-9_]+" placeholder="Your username" title="3–16 letters, numbers or underscores"/></div></label>
 <label>Password<div><LockKeyhole/><input type={reveal?'text':'password'} name="password" minLength={12} maxLength={128} required placeholder={create?'At least 12 characters':'Your password'} autoComplete={create?'new-password':'current-password'}/><button type="button" aria-label={reveal?'Hide password':'Show password'} onClick={()=>show(!reveal)}>{reveal?<EyeOff/>:<Eye/>}</button></div></label>
 {create&&<label>Confirm password<div><LockKeyhole/><input type={reveal?'text':'password'} name="confirm" required placeholder="Repeat password" autoComplete="new-password"/></div></label>}
 {message&&<div className="authError" role="alert">{message}</div>}
 <button className="primary" disabled={pending}>{pending?'Please wait…':create?'Create account':'Log in'}</button>
 </form><button onClick={()=>location.assign("?arcana")}>✦ Arcana · Local card duel</button>
 <button onClick={()=>location.assign("?arcana&bot=2")}>✦ Arcana · Play vs computer</button>
 <button className="switchLogin langPick" type="button" translate="no" onClick={()=>setLang(lang()==='ru'?'en':'ru')}>{lang()==='ru'?'English':'Русский'}</button>
 <button className="switchLogin" type="button" disabled={pending} onClick={()=>{signup(!create);show(false);alert('')}}>{create?'Already registered? Log in':'Create an account'}</button>
 {create&&<small>Use a nickname and a unique password. There is no email recovery.</small>}</div>
 </article></main></>
}
createRoot(document.getElementById('root')).render(<Guard>{new URLSearchParams(location.search).has("arcana")?new URLSearchParams(location.search).has("bot")?<Bot/>:<Arcana/>:<App/>}</Guard>)
