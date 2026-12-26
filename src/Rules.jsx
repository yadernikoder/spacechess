import {BAN,MUDDLE,CHESS,BULLET,PACIFIST,ONWARD,OPENED,TINY,HUNGRY,TIRED,DRUNK,POTATO,BLIND,PEACE,SOLO,GUARDS,BUTTER,FLIP,RENT,COPY,WHEEL,FEE,RATE,MELT,parts,payOf,giftOf} from './cards.mjs'
import {Piece} from './art'
const plural={p:'pawns',r:'rooks',n:'knights',b:'bishops',q:'queen'}
export const Coin=()=><svg className="bishoop" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.500" fill="#f2b632" stroke="#8a4f06" strokeWidth="2"/><circle cx="20" cy="20" r="14" fill="#ffd866"/><path d="M13 30Q16 27 16 24Q10 18 20 9L23 11.500L19 17L25 12.500Q30 19 24 24Q24 27 27 30Z" fill="#8a4f06"/><circle cx="20" cy="8.500" r="2.200" fill="#8a4f06"/></svg>
export const Money=({n})=><span className="money" aria-label={n+' bishoops'}><Coin/><b key={n}>{n}</b></span>
const names={[MUDDLE]:'gm8uieadsnyhueanfy8jnc???',[CHESS]:'Chess',[BULLET]:'bullet!!',[PACIFIST]:'Pacifist',[ONWARD]:'No Going Back',[OPENED]:'Open Card',[TINY]:'Tiny Steps',[HUNGRY]:'Hungry',[TIRED]:'Tired Legs',[DRUNK]:'Drunk',[POTATO]:'Hot Potato',[BLIND]:'wait, what did he move again?',[PEACE]:'No Threats',[SOLO]:'Self Confident',[GUARDS]:'Bodyguards',[BUTTER]:'Butterfingers',[FLIP]:'Upside Down',[RENT]:'Rent',[COPY]:'Copy Homework',[WHEEL]:'Roulette'}
const single={...plural,q:'queen',p:'pawn',r:'rook',n:'knight',b:'bishop'}
export const ruleName=r=>r.id===BAN?'No '+plural[r.piece]:names[r.id]
const terms=r=>({[BAN]:`You can’t use your ${plural[r.piece]} for 5 moves.`,[MUDDLE]:'???',[BULLET]:'You get 15 seconds per move or you get skipped. Lasts 5 moves.',[CHESS]:`No cards for 5 moves. Every card you have or draw turns into ${MELT} bishoops.`,
 [PACIFIST]:'You can’t capture for 5 moves. Lose a piece and you may take it back.',[ONWARD]:'Your pieces can’t move backwards for 5 moves.',[OPENED]:'Your rival sees one of your cards for 5 moves.',[TINY]:'Nothing moves more than 2 squares for 5 moves.',[HUNGRY]:'If you can capture, you have to. Lasts 5 moves.',
 [TIRED]:'You can’t move the same piece twice in a row for 5 moves.',[DRUNK]:'1 in 5 moves lands one square off, on anyone. Lasts 5 moves.',[POTATO]:`Your ${single[r.piece]} on ${r.square} is a bomb. Move it every second turn or it blows up with everything around it. Lasts 5 moves.`,
 [BLIND]:'You don’t see his last move until you’ve made yours. Lasts 2 moves.',[PEACE]:'You can’t give check for 5 moves.',[SOLO]:`If your king touches one of your own pieces, you pay ${FEE} every turn. Lasts 5 moves.`,[GUARDS]:`If your king isn’t touching one of your own pieces, you pay ${FEE} every turn. Lasts 5 moves.`,
 [BUTTER]:'Every time you capture, you drop a random card. Lasts 5 moves.',[FLIP]:'Your board is flipped for 5 moves.',[RENT]:`Every piece on your rival’s half costs you ${RATE} each turn. Lasts 5 moves.`,[COPY]:'You have to move the same kind of piece your enemy just moved, if you can. Lasts 5 moves.',[WHEEL]:'Every turn 3 of your pieces are picked. Only those can move. Lasts 5 moves.'})[r.id]
export const Bomb=()=><svg className="bombArt" viewBox="0 0 64 64" aria-hidden="true"><path d="M38 17Q44 5 53 11" fill="none" stroke="#c89b62" strokeWidth="4" strokeLinecap="round"/><path className="spark" d="M53 2L55.500 8L62 8.500L57 12.500L59 19L53 15.500L47.500 19L49 12.500L44.500 8.500L51 8Z" fill="#ffd23f"/><rect x="29" y="14" width="14" height="10" rx="2" transform="rotate(24 36 19)" fill="#4b4660"/><circle cx="28" cy="40" r="21" fill="#26213a" stroke="#0e0a1c" strokeWidth="3"/><path d="M15 36Q17 26 27 24" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round"/></svg>
const Bullet=()=><svg className="slug" viewBox="0 0 240 100"><g stroke="#ffb45e" strokeWidth="5" strokeLinecap="round"><path d="M8 26H70M0 50H56M14 74H74"/></g><path d="M84 22H168Q216 26 232 50Q216 74 168 78H84Z" fill="#f2b632" stroke="#5a2c05" strokeWidth="5" strokeLinejoin="round"/><path d="M168 22Q216 26 232 50Q216 74 168 78Z" fill="#c9602a" stroke="#5a2c05" strokeWidth="5"/><path d="M98 22V78" stroke="#5a2c05" strokeWidth="5"/><path d="M108 34H190" stroke="#fff3b8" strokeWidth="6" strokeLinecap="round" opacity=".8"/></svg>
const Sign=({children})=><svg className="mark" viewBox="0 0 100 100" fill="none" stroke="#c2334d" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
const No=()=><svg className="over" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#ff4d5e" strokeWidth="9"/><path d="M20 80L80 20" stroke="#ff4d5e" strokeWidth="9"/></svg>
const Man=({t,c='w'})=><Piece p={{type:t,color:c}}/>
const art={
 [BULLET]:()=><Bullet/>,[BAN]:r=><><Man t={r.piece}/><No/></>,[MUDDLE]:()=>['n','q','p','b'].map((t,i)=><Man key={t} t={t} c={i%2?'b':'w'}/>),[CHESS]:()=><Man t="k"/>,
 [PACIFIST]:()=><><Man t="p"/><Sign><path d="M50 82C16 58 20 26 42 30Q50 32 50 42Q50 32 58 30C80 26 84 58 50 82Z" fill="#ff8fa3"/></Sign><Man t="p" c="b"/></>,
 [ONWARD]:()=><><Man t="r"/><Sign><path d="M50 84V18M26 42L50 16L74 42"/></Sign></>,
 [OPENED]:()=><Sign><rect x="24" y="8" width="52" height="84" rx="8" fill="#5b1b34"/><path d="M33 50Q50 30 67 50Q50 70 33 50Z" fill="#fff1cf" stroke="#fff1cf" strokeWidth="4"/><circle cx="50" cy="50" r="7" fill="#1d0f22" stroke="none"/></Sign>,
 [TINY]:()=>['r','r','r'].map((t,i)=><Man key={i} t={t}/>),
 [HUNGRY]:()=><><Man t="n"/><Sign><path d="M14 34Q50 4 86 34L74 46L62 34L50 46L38 34L26 46Z" fill="#fff"/><path d="M14 66Q50 96 86 66L74 54L62 66L50 54L38 66L26 54Z" fill="#fff"/></Sign><Man t="p" c="b"/></>,
 [TIRED]:()=><><Man t="n"/><Sign><path d="M18 60H46L18 88H46M54 18H84L54 48H84"/></Sign></>,
 [DRUNK]:()=><><Man t="b"/><Sign><path d="M14 82Q34 58 26 44T48 30T62 22T86 12"/></Sign></>,
 [POTATO]:r=><><Man t={r.piece||'r'}/><Bomb/></>,
 [BLIND]:()=><><Man t="n" c="b"/><Sign><path d="M10 50Q50 8 90 50Q50 92 10 50Z" fill="#fff"/><circle cx="50" cy="50" r="12" fill="#c2334d"/><path d="M16 88L84 12"/></Sign></>,
 [PEACE]:()=><><Man t="q"/><Man t="k" c="b"/><No/></>,
 [SOLO]:()=><><Man t="k"/><Sign><path d="M12 70L22 24L42 46L50 16L58 46L78 24L88 70Z" fill="#ffd866"/><path d="M14 88H86"/></Sign></>,
 [GUARDS]:()=>['p','k','p'].map((t,i)=><Man key={i} t={t}/>),
 [BUTTER]:()=><Sign><rect x="30" y="4" width="36" height="52" rx="6" fill="#5b1b34" transform="rotate(16 48 30)"/><path d="M12 62V88M88 62V88M34 74V94M66 74V94" stroke="#e0a030"/></Sign>,
 [FLIP]:()=><><Man t="k"/><Sign><path d="M34 14V82M16 64L34 84L52 64M70 86V18M52 36L70 16L88 36"/></Sign></>,
 [COPY]:()=><><Man t="n" c="b"/><Sign><path d="M16 50H80M58 26L82 50L58 74"/></Sign><Man t="n"/></>,
 [WHEEL]:()=><Sign><circle cx="50" cy="54" r="38" fill="#fff6e0"/><path d="M50 16V92M17 35L83 73M17 73L83 35" strokeWidth="5"/><circle cx="50" cy="54" r="7" fill="#c2334d"/><path d="M42 2H58L50 18Z" fill="#ffd866" strokeWidth="4"/></Sign>,
 [RENT]:()=><><Man t="r"/><Sign><path d="M10 50L50 14L90 50M22 44V88H78V44" fill="#fff6e0"/><path d="M50 52V80M58 58H46Q40 58 42 64L56 68Q60 74 54 76H42" strokeWidth="6"/></Sign></>
}
const Art=({r})=><div className={'ruleArt r'+r.id}>{art[r.id](r)}</div>
const Term=({r})=><div className="term"><Art r={r}/><div className="offerText"><strong className={r.id===MUDDLE?'garble':''}>{ruleName(r)}</strong><p>{terms(r)}</p></div></div>
export function Offer({offer,hand,busy,answer}){
 const cards=giftOf(offer),twin=!!offer.also
 return <div className={'offer'+(twin?' twin':'')} role="group" aria-label="Game rule offer">{twin&&<h3>DOUBLE TROUBLE</h3>}<div className="terms">{parts(offer).map(r=><Term key={r.id} r={r}/>)}</div>
  <div className="reward"><Money n={'+'+payOf(offer,hand)}/>{twin&&<b className="twice">×2</b>}{cards>0&&<span className="gift">{Array.from({length:cards},(_,i)=><i key={i}/>)}+{cards}</span>}</div>
  <div className="offerAct"><button className="primary" disabled={busy} onClick={()=>answer(true)}>Accept</button><button disabled={busy} onClick={()=>answer(false)}>Decline</button></div></div>
}
export const RuleTag=({rule})=>parts(rule).map((r,i)=><span key={r.id} className="ruleTag" title={ruleName(r)}><b>{ruleName(r)}</b><i aria-label={(r.turns??rule.left)+' moves left'}>{r.turns??rule.left}</i></span>)
