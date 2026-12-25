import {useEffect,useState} from 'react'
import {Dices} from 'lucide-react'
import {STAKES,RUN,betText,betGoal,betPays} from './cards.mjs'
import {Money} from './Rules'
import {sfx} from './sfx'
// The slip of a running bet: what was promised, how far it is, and what it pays.
export const Slip=({bet})=><div className="slip"><b>{betText(bet)}</b><span>{betGoal(bet)>1&&<i>{Math.min(bet.done,betGoal(bet))}/{betGoal(bet)}</i>}<i aria-label={bet.left+' turns left'}>{Array.from({length:Math.max(RUN,bet.left)},(_,k)=><u key={k} className={k<bet.left?'on':''}/>)}</i><Money n={bet.stake*betPays(bet)}/></span></div>
export default function Bets({bets,coins,ready,place}){
 const [open,show]=useState(false),[stake,choose]=useState(5)
 const usable=!!(ready&&coins>=STAKES[0]&&bets?.choices?.length)
 useEffect(()=>{if(!usable)show(false)},[!!usable])
 useEffect(()=>{if(open){const k=e=>{if(e.key==='Escape')show(false)};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)}},[open])
 if(bets?.active)return <Slip bet={bets.active}/>
 if(!bets)return null
 const best=STAKES.filter(v=>v<=coins||v===STAKES[0]),sum=best.includes(stake)?stake:best.at(-1)
 return <div className="bets"><button className="betOpen" aria-expanded={open} disabled={!usable} onClick={()=>{sfx('flip',0,1.2);show(!open)}}><Dices/>Bet{coins<STAKES[0]&&<Money n={STAKES[0]}/>}</button>
 {open&&usable&&<div className="betBox" role="dialog" aria-label="Place a bet"><div className="stakes" role="group" aria-label="Stake">{STAKES.map(v=><button key={v} aria-pressed={v===sum} disabled={v>coins} onClick={()=>{sfx('coins',0,1.3);choose(v)}}>{v}</button>)}</div>
 {bets.choices.map((b,i)=><button key={i} className="promise" onClick={()=>{show(false);place(i,sum)}}><em className={'odds x'+betPays(b)}>×{betPays(b)}</em><b>{betText(b)}</b><Money n={sum*betPays(b)}/></button>)}</div>}</div>
}
