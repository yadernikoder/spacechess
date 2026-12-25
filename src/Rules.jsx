import {BAN,MUDDLE,CHESS,BULLET,PAY,GIFT,CASH} from './cards.mjs'
import {Piece} from './art'
const plural={p:'pawns',r:'rooks',n:'knights',b:'bishops',q:'queen'}
export const Coin=()=><svg className="bishoop" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.500" fill="#f2b632" stroke="#8a4f06" strokeWidth="2"/><circle cx="20" cy="20" r="14" fill="#ffd866"/><path d="M13 30Q16 27 16 24Q10 18 20 9L23 11.500L19 17L25 12.500Q30 19 24 24Q24 27 27 30Z" fill="#8a4f06"/><circle cx="20" cy="8.500" r="2.200" fill="#8a4f06"/></svg>
export const Money=({n})=><span className="money" aria-label={n+' bishoops'}><Coin/><b key={n}>{n}</b></span>
export const ruleName=r=>r.id===BAN?'No '+plural[r.piece]:r.id===MUDDLE?'gm8uieadsnyhueanfy8jnc???':r.id===BULLET?'bullet!!':'Chess'
const terms=r=>r.id===BAN?`You can’t use your ${plural[r.piece]} for 5 moves.`:r.id===MUDDLE?'???':r.id===BULLET?'You get 15 seconds per move or you get skipped. Lasts 5 moves.':`No cards for 5 moves. Every card you have or draw turns into ${CASH} bishoops.`
const Bullet=()=><svg className="slug" viewBox="0 0 240 100"><g stroke="#ffb45e" strokeWidth="5" strokeLinecap="round"><path d="M8 26H70M0 50H56M14 74H74"/></g><path d="M84 22H168Q216 26 232 50Q216 74 168 78H84Z" fill="#f2b632" stroke="#5a2c05" strokeWidth="5" strokeLinejoin="round"/><path d="M168 22Q216 26 232 50Q216 74 168 78Z" fill="#c9602a" stroke="#5a2c05" strokeWidth="5"/><path d="M98 22V78" stroke="#5a2c05" strokeWidth="5"/><path d="M108 34H190" stroke="#fff3b8" strokeWidth="6" strokeLinecap="round" opacity=".8"/></svg>
const Art=({r})=><div className={'ruleArt r'+r.id}>{r.id===BULLET?<Bullet/>:r.id===BAN?<><Piece p={{type:r.piece,color:'w'}}/><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#ff4d5e" strokeWidth="9"/><path d="M20 80L80 20" stroke="#ff4d5e" strokeWidth="9"/></svg></>:
 r.id===MUDDLE?['n','q','p','b'].map((t,i)=><Piece key={t} p={{type:t,color:i%2?'b':'w'}}/>):<Piece p={{type:'k',color:'w'}}/>}</div>
export function Offer({offer,hand,busy,answer}){
 const pay=PAY[offer.id]+(offer.id===CHESS?hand*CASH:0),cards=GIFT[offer.id]
 return <div className="offer" role="group" aria-label="Game rule offer"><Art r={offer}/>
  <div className="offerText"><strong className={offer.id===MUDDLE?'garble':''}>{ruleName(offer)}</strong><p>{terms(offer)}</p>
  <div className="reward"><Money n={'+'+pay}/>{cards>0&&<span className="gift">{Array.from({length:cards},(_,i)=><i key={i}/>)}+{cards}</span>}</div></div>
  <div className="offerAct"><button className="primary" disabled={busy} onClick={()=>answer(true)}>Accept</button><button disabled={busy} onClick={()=>answer(false)}>Decline</button></div></div>
}
export const RuleTag=({rule})=><span className="ruleTag" title={ruleName(rule)}><b>{ruleName(rule)}</b><i aria-label={rule.left+' moves left'}>{rule.left}</i></span>
