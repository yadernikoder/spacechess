import {loudness} from './volume'
import {useEffect,useRef} from 'react'
// Nobody has to pick a picture. Without one he is a plain figure.
export const plain=pic=>!String(pic).startsWith('data:image/jpeg;')
export function Face({pic,hat}){
 if(hat==='santa')return <><Face pic={pic}/><img className="pfpHat" src="./event/hat.webp" alt=""/></>
 if(pic==='boss')return <span className="photo bossFace">👹</span>
 return !plain(pic)?<img className="photo" src={pic} alt=""/>:<svg className="nobody" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="18.500" r="8.500"/><path d="M7 46Q7 30 24 30Q41 30 41 46Z"/></svg>
}
export function Duel({pair,close}){
 return <button className="duel" onClick={close}>
  <div className="horizon dawn"/><div className="horizon dusk"/>
  <svg className="slash" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
   <path d="M-15 609L1015 -9" stroke="#2b103e" strokeWidth="15"/>
   <path d="M-15 609L1015 -9" stroke="#fff9e6" strokeWidth="4"/>
   <g fill="none" stroke="#fff9da" strokeWidth="2">
    <path d="M-10 599L105 527 74 531 230 467 197 472 352 371 322 399 494 303 654 194 632 218 804 116 761 124 912 48 893 50 1010 -9"/>
    <path d="M-10 571L85 555 172 520 132 542 301 423 280 451 509 296 694 209 665 211 836 115 812 111 1020 21"/>
   </g>
   {Array.from({length:54},(_,i)=><circle key={i} cx={i*97%1000} cy={600-(i*97%1000)*.6+(i*47%120-60)} r={1+i%3} fill="#fffbd3" style={{animationDelay:-i*.23+'s'}}/>)}
  </svg>
  {['w','b'].map(side=><div key={side} className={'fighter '+side}>
   <div className="portrait"><Face pic={pair[side].pic} hat={pair[side].wear?.hat}/></div>
   <strong className={pair[side].name.length>12?'long':''}>{pair[side].name}</strong>
   <span><small>{side==='w'?'WHITE':'BLACK'}</small>{pair[side].elo}</span>
  </div>)}
  <b className="versus">VS</b><em>Tap to skip</em>
 </button>
}
export function format(ms){
 if(ms==null)return '∞'
 const n=Math.ceil(ms/1000)
 return ms<10000?(Math.ceil(ms/100)/10).toFixed(1):Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
export function useCountdown(active,ms,enabled,round){
 const songs=useRef({})
 useEffect(()=>()=>{for(const song of Object.values(songs.current))song.pause();songs.current={}},[round])
 useEffect(()=>{
 syncSongs(songs.current,active,ms,enabled)
 },[active,ms,enabled,round])
}
export function syncSongs(tracks,active,ms,enabled){
 for(const side of ['w','b']){
 let song=tracks[side]
 if(!enabled||side!==active||ms==null||ms<=0||ms>10000){song?.pause();continue}
 if(!song){
 song=tracks[side]=new Audio('./sounds/ten.mp3')
 song.playbackRate=.9757792
 song.onloadedmetadata=()=>{song.playbackRate=song.duration/10}
 }
 song.volume=.8*loudness('voices')
 const offset=(10000-ms)/10000*(Number.isFinite(song.duration)?song.duration:9.757792)
 if(Math.abs(song.currentTime-offset)>.18)song.currentTime=offset
 if(song.paused&&!song.ended)song.play().catch(()=>{})
 }
}
