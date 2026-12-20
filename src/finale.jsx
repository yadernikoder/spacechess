import {useEffect} from 'react'
import {Piece} from './art'

export function Finale({ending,close}){
 const {loser,animated}=ending
 const resign=!!loser
 const title=resign?'Resignation':'Stalemate'
 const winner=loser==='w'?'Black':'White'
 const reason=resign?(loser==='w'?'White':'Black')+' resigns':'No legal moves · No check'
 useEffect(()=>{
 const id=setTimeout(close,animated?4100:2050)
 return()=>clearTimeout(id)
 },[ending])
 return <button className={'finale '+(resign?'surrender':'frozen')+(animated?'':' still')} onClick={close} aria-label={title+'. '+reason+'. Dismiss'}>
 <div className="finStage" aria-hidden="true">
 <div className="finHalo"/><div className="finDial"/>
 {Array.from({length:48},(_,i)=><i key={i} style={{'--ang':i*137.5+'deg','--dist':(36+i*13%53)+'cqw','--lag':(.72+i%7*.043)+'s'}}/>)}
 {resign?<><div className="finKing fallen"><Piece p={{type:'k',color:loser}}/></div>
 <svg className="peace" viewBox="0 0 140 165">
 <defs><linearGradient id="silk"><stop stopColor="#fff"/><stop offset=".32" stopColor="#ccc6e9"/><stop offset=".7" stopColor="white"/><stop offset="1" stopColor="#c5bfe2"/></linearGradient></defs>
 <path stroke="#ffdf93" strokeWidth="4" d="M20 157V12"/><circle fill="#ffedbe" cx="20" cy="10" r="6"/>
 <path fill="url(#silk)" d="M22 20C62 1 88 42 132 19L132 86C88 109 62 68 22 87Z">
 {animated&&<animate attributeName="d" dur="1.65s" repeatCount="indefinite" values="M22 20C62 1 88 42 132 19L132 86C88 109 62 68 22 87Z;M22 20C62 44 88 0 132 28L132 95C88 67 62 111 22 87Z;M22 20C62 1 88 42 132 19L132 86C88 109 62 68 22 87Z"/>}
 </path></svg></>:<>
 {['w','b'].map(s=><div key={s} className={'finKing twin '+s}><Piece p={{type:'k',color:s}}/></div>)}
 <div className="finLock">=</div></>}
 </div>
 <div className="finCopy"><small>{reason}</small><strong>{title}</strong>
 <span>{resign?winner+' wins':'Draw'} <b>{resign?loser==='w'?'0 – 1':'1 – 0':'½ – ½'}</b></span></div>
 <span className="skipFin">Tap to dismiss</span></button>
}
