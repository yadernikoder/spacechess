import {useState,useEffect} from 'react'
import {X} from 'lucide-react'
import {deck} from './cards.mjs'
import {Face,hues} from './Card'
import {readStats} from './tallies'
export default function Stats({close}){
 const [s]=useState(readStats)
 const ranked=Object.entries(s.played).filter(([id])=>deck[id]).sort((a,b)=>b[1]-a[1]),total=ranked.reduce((n,[,v])=>n+v,0),flips=s.heads+s.tails,luck=flips?Math.round(s.heads/flips*100):null
 useEffect(()=>{const k=e=>{if(e.key==='Escape')close()};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)},[])
 return <div className="overlay statsWrap" onClick={close}><article className="cardStats" role="dialog" aria-label="Card stats" onClick={e=>e.stopPropagation()}><button className="close" title="Close" aria-label="Close" onClick={close}><X/></button>
  <h2>Card stats</h2>
  <div className="statTop"><div className="statCard">{ranked.length?<Face id={Number(ranked[0][0])} color="w"/>:<div className="statEmpty">?</div>}</div>
   <div><small>Most played</small><strong>{ranked.length?deck[ranked[0][0]][0]:'Nothing yet'}</strong><span>{ranked.length?ranked[0][1]+' of '+total+' cards':''}</span>
   {ranked.slice(1,4).map(([id,n])=><div className="statRow" key={id}><span>{deck[id][0]}</span><i><b style={{width:n/ranked[0][1]*100+'%',background:hues[id]}}/></i><em>{n}</em></div>)}</div></div>
  <dl>{[['Stolen',s.stolen],['Stolen from you',s.robbed],['Burned',s.burned],['Noped',s.noped],['Fooled by fakes',s.fooled],['Wins',s.wins+' / '+s.games]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  <div className="statLuck"><div><small>Coin luck</small><strong>{luck==null?'–':luck+'%'}</strong></div><div className="statBar"><b style={{width:(luck??50)+'%'}}/></div><span>{s.heads} heads · {s.tails} tails</span></div>
 </article></div>
}
