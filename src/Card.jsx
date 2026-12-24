import {memo} from 'react'
import {deck} from './cards.mjs'
import {Piece,Ghost} from './art'
export const hues=['#6fe8ff','#7dffb0','#ffb45e','#7fa9ff','#ff8a66','#c79bff','#ff86dc','#8ff0ff','#ffa3a3','#d8b4ff','#5fe3d0','#ffc27a','#ffd23f','#dfe3ff','#ff9ecb','#ffe45e','#ff6b4a','#9be86a']
const skies=[['#0e3a55','#101632'],['#0d4a43','#0e1a33'],['#5b2f1c','#1d1230'],['#1c3478','#0f1233'],['#7a2f4a','#1f1238'],['#43268a','#120f30'],['#6b2374','#180f33'],['#0e4a5c','#0f1838'],['#6b2438','#1c0f2b'],['#3a2a6b','#120e2c'],['#0a5f66','#071f3a'],['#6b3d1c','#22112a'],['#8a5a08','#2b1208'],['#3b3a78','#141033'],['#7a2358','#230c30'],['#6a5a10','#241436'],['#6e1f16','#1c0a1c'],['#2c5a2a','#10202e']]
const spin=(n,f)=>Array.from({length:n},(_,i)=>f(i,i*360/n))
const scenes=[
 <><path d="M-10 118L82 92" stroke="#fff" strokeWidth="5" opacity=".95"/>
  {['#ff6b6b','#ffb45e','#ffe66b','#7dffb0','#6fe8ff','#8f8cff','#d982ff'].map((c,i)=><path key={c} d={'M116 88L214 '+(72+i*13)+'V'+(85+i*13)+'Z'} fill={c} opacity=".85"/>)}
  <path d="M100 38L142 116H58Z" fill="#dffaff22" stroke="#e6fcff" strokeWidth="3" strokeLinejoin="round"/><path d="M100 38L108 116M100 38L142 116" stroke="#ffffff66" strokeWidth="1.5"/></>,
 <>{[0,1,2,3,4,5].map(i=><path key={i} d={`M-10 ${150-i*21}C40 ${120-i*24} 70 ${168-i*20} 112 ${112-i*17}S170 ${70-i*14} 214 ${84-i*18}`} fill="none" stroke={i%2?'#c9ffe0':'#5cf0a0'} strokeWidth={6-i*.8} strokeLinecap="round" opacity={.85-i*.09}/>)}
  <path d="M128 46C160 24 190 42 178 62S146 70 154 54" fill="none" stroke="#eafff3" strokeWidth="3" strokeLinecap="round"/></>,
 <><circle cx="100" cy="86" r="54" fill="#ffcf8a" opacity=".28"/>
  <path d="M0 160V112H34V78H52V66H70V78H130V66H148V78H166V112H200V160Z" fill="#2a1730"/><path d="M76 160V120A24 24 0 0 1 124 120V160Z" fill="#ffcf8a" opacity=".8"/>
  {[0,1,2].map(i=><path key={i} d={`M${18+i*9} ${104+i*3}Q100 ${-46+i*26} ${182-i*9} ${104+i*3}`} fill="none" stroke="#ffd9a0" strokeWidth={4-i} strokeDasharray={i?'3 8':''} strokeLinecap="round" opacity={1-i*.25}/>)}</>,
 <><g fill="none" stroke="#bcd4ff" strokeWidth="2"><circle cx="100" cy="86" r="62" fill="#6b97ff33" strokeWidth="3"/>{[18,40].map(r=><ellipse key={r} cx="100" cy="86" rx={r} ry="62"/>)}{[-34,0,34].map(y=><path key={y} d={`M${100-Math.sqrt(3844-y*y)} ${86+y}H${100+Math.sqrt(3844-y*y)}`}/>)}</g>
  <path d="M100 4V168M8 86H192" stroke="#fff" strokeWidth="4"/>{[[100,4,0],[192,86,90],[100,168,180],[8,86,270]].map(([x,y,r])=><path key={r} d="M0 -6L8 10H-8Z" fill="#fff" transform={`translate(${x} ${y}) rotate(${r})`}/>)}</>,
 <>{spin(24,(i,a)=><path key={i} d="M100 118L94 -40H106Z" fill={i%2?'#ffd27a':'#ff9a6b'} opacity={i%2?.6:.34} transform={`rotate(${a} 100 118)`}/>)}
  <circle cx="100" cy="118" r="44" fill="#ffe3a0"/><circle cx="100" cy="118" r="35" fill="#ffc062"/><path d="M0 122Q50 108 100 122T200 122V180H0Z" fill="#4d1c42"/><path d="M0 138Q50 126 100 138T200 138V180H0Z" fill="#2c1236"/></>,
 <>{[0,1,2,3,4].map(i=><path key={i} d={`M58 ${120-i*2}Q${130+i*6} ${84-i*14} ${214} ${10+i*17}L${206} ${26+i*17}Q${136} ${96-i*9} 62 ${128-i*2}Z`} fill={i%2?'#f3e2ff':'#b07bff'} opacity={.5-i*.05}/>)}
  <circle cx="56" cy="124" r="27" fill="#e7cfff" opacity=".35"/><circle cx="56" cy="124" r="17" fill="#fff"/>{[[30,40],[74,26],[120,150],[168,120],[20,82],[150,30]].map(([x,y],i)=><path key={i} d="M0 -7L1.6 -1.6L7 0L1.6 1.6L0 7L-1.6 1.6L-7 0L-1.6 -1.6Z" fill="#fff" opacity=".9" transform={`translate(${x} ${y})`}/>)}</>,
 <><g fill="none" stroke="#ffc4f1">{[0,60,120].map(r=><ellipse key={r} cx="100" cy="86" rx="86" ry="27" strokeWidth="2.6" opacity=".85" transform={`rotate(${r+14} 100 86)`}/>)}</g>
  <circle cx="100" cy="86" r="30" fill="#ff86dc"/><path d="M72 76Q100 92 128 74M71 92Q100 108 128 92" stroke="#ffd2f3" strokeWidth="4" fill="none"/><circle cx="183" cy="106" r="8" fill="#fff"/><circle cx="55" cy="20" r="6" fill="#fff"/><circle cx="58" cy="157" r="5" fill="#fff"/></>,
 <><g fill="none" stroke="#8ff0ff" strokeWidth="9" strokeLinecap="round"><path d="M150 60A56 56 0 1 0 156 104"/></g><path d="M160 30L158 74L120 52Z" fill="#8ff0ff"/>
  {[[0,.25],[13,.5],[26,1]].map(([x,o])=><g key={x} transform={`translate(${56+x} 58) scale(.98)`} opacity={o}><path d="M20 48Q28 41 27 30C13 22 22 9 32 9S51 22 37 30Q36 41 44 48L51 55Q52 58 48 58H16Q12 58 13 55Z" fill="#fff" stroke="#123" strokeWidth="2"/></g>)}</>,
 <>{[34,132].map(x=><g key={x} transform={`translate(${x-14} 66) scale(1)`}><path d="M20 48Q28 41 27 30C13 22 22 9 32 9S51 22 37 30Q36 41 44 48L51 55Q52 58 48 58H16Q12 58 13 55Z" fill="#8c3148" stroke="#2a0c1c" strokeWidth="2.5"/></g>)}
  {[0,1,2].map(i=><path key={i} d={`M${22+i*7} ${148+i*6}H${178-i*7}`} stroke="#ffd2d2" strokeWidth="3" strokeLinecap="round" strokeDasharray="14 9" opacity={.9-i*.25}/>)}
  <g transform="translate(48 20) scale(1.62)"><path d="M32 5V18M26 10H38" stroke="#fff" strokeWidth="4.5"/><path d="M19 48L21 39C-2 18 21 14 27 24Q32 7 37 24C43 14 66 18 43 39L45 48L51 55Q52 58 48 58H16Q12 58 13 55Z" fill="#fff" stroke="#3a1024" strokeWidth="2"/></g></>,
 <><circle cx="100" cy="90" r="58" fill="#efe2ff" stroke="#b48cf0" strokeWidth="7"/>{spin(12,(i,a)=><path key={i} d="M100 40V48" stroke="#4b2f85" strokeWidth="4" transform={`rotate(${a} 100 90)`}/>)}
  <path d="M82 76C82 54 118 54 118 76C118 91 100 90 100 105" fill="none" stroke="#4b2f85" strokeWidth="11" strokeLinecap="round"/><circle cx="100" cy="124" r="7" fill="#4b2f85"/>
  <path d="M-10 128C30 106 44 146 84 134S150 158 214 126V190H-10Z" fill="#1c1540" opacity=".82"/><path d="M-10 146C40 128 60 164 108 150S170 168 214 148V190H-10Z" fill="#0f0b26"/></>,
 <path d="M60 60L140 120M140 60L60 120" stroke="#5fe3d0" strokeWidth="10" strokeLinecap="round"/>,
 <><circle cx="100" cy="82" r="66" fill="#ffc27a" opacity=".22"/><path d="M36 160V74H28V44H46V56H60V44H80V56H94V44H112V74H104V160Z" fill="#f6dfbd" stroke="#4a2010" strokeWidth="4" strokeLinejoin="round"/><path d="M58 160V126A12 12 0 0 1 82 126V160Z" fill="#4a2010"/><path d="M62 84H78V100H62Z" fill="#4a2010"/>
  <path d="M118 104Q142 74 166 92" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 10"/><g transform="translate(112 88) scale(1.12)"><path d="M32 5V18M26 10H38" stroke="#ffc27a" strokeWidth="4.5"/><path d="M19 48L21 39C-2 18 21 14 27 24Q32 7 37 24C43 14 66 18 43 39L45 48L51 55Q52 58 48 58H16Q12 58 13 55Z" fill="#fff" stroke="#4a2010" strokeWidth="2.6"/></g></>,
 <>{spin(18,(i,a)=><path key={i} d="M100 92L92 -50H108Z" fill="#ffe27a" opacity={i%2?.5:.22} transform={`rotate(${a} 100 92)`}/>)}<circle cx="100" cy="92" r="56" fill="#ffdf6b" opacity=".35"/>
  <g transform="translate(38 28) scale(1.94)"><path d="M32 5V18M26 10H38" stroke="#fff3b8" strokeWidth="4.5"/><path d="M19 48L21 39C-2 18 21 14 27 24Q32 7 37 24C43 14 66 18 43 39L45 48L51 55Q52 58 48 58H16Q12 58 13 55Z" fill="#ffc62e" stroke="#6b3a00" strokeWidth="2"/><path d="M27 24L32 34L37 24M21 38Q32 32 43 38" fill="none" stroke="#fff3b8" strokeWidth="2.4"/></g></>,
 <><g fill="none" stroke="#dfe3ff" strokeWidth="3" strokeLinecap="round" opacity=".55"><path d="M52 160V118M76 170V132M124 170V132M148 160V118"/></g><path d="M36 66Q100 -26 164 66" fill="none" stroke="#ffe08a" strokeWidth="4" strokeDasharray="4 11" strokeLinecap="round"/>
  <g transform="rotate(-24 100 88)"><ellipse cx="100" cy="98" rx="50" ry="46" fill="#5a5494"/><path d="M50 88V98H150V88Z" fill="#8b88b5"/><path d="M100 42A50 46 0 0 0 100 134Z" fill="#ffd866"/><path d="M100 42A50 46 0 0 1 100 134Z" fill="#c4c3ea"/><ellipse cx="100" cy="88" rx="50" ry="46" fill="none" stroke="#fff6d2" strokeWidth="4"/><path d="M100 42V134" stroke="#2a2354" strokeWidth="3"/>
  <path d="M64 104H90V84L82 92L76 78L69 92L60 82Z" fill="#8a4f06"/><path d="M122 70A19 19 0 1 0 136 98A16 16 0 0 1 122 70" fill="#3b3568"/></g></>,
 <><circle cx="100" cy="86" r="68" fill="#ff9ecb" opacity=".16"/><g fill="none" stroke="#ff9ecb" strokeWidth="2.5" opacity=".6">{spin(8,(i,a)=><path key={i} d="M100 86V6M94 16L100 4L106 16" transform={`rotate(${a} 100 86)`}/>)}</g>
  <g transform="translate(28 34) scale(1.35)"><path d="M32 5V18M26 10H38" stroke="#fff" strokeWidth="4.500"/><path d="M19 48L21 39C-2 18 21 14 27 24Q32 7 37 24C43 14 66 18 43 39L45 48L51 55Q52 58 48 58H16Q12 58 13 55Z" fill="#fff" stroke="#4a1038" strokeWidth="2.500"/></g><g transform="translate(86 34) scale(1.35)"><path d="M19 48L21 40L11 17L24 30L22 12L32 29L42 12L40 30L53 17L43 40L45 48L51 55Q52 58 48 58H16Q12 58 13 55Z" fill="#ff9ecb" stroke="#4a1038" strokeWidth="2.500"/>{[[11,17],[22,12],[42,12],[53,17]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3.500" fill="#fff"/>)}</g>
  <path d="M86 132H114M86 144H114" stroke="#fff" strokeWidth="7" strokeLinecap="round"/></>,
 <>{[[-26,0],[-8,14],[10,28]].map(([x,y],i)=><path key={i} d={`M${120+x} ${8+y}L${190+x} ${-20+y}`} stroke="#ffe45e" strokeWidth="4" strokeLinecap="round" opacity=".55"/>)}
  <g transform="rotate(14 118 62)"><rect x="88" y="18" width="58" height="82" rx="7" fill="#a32a46" stroke="#ffe9b8" strokeWidth="4"/><circle cx="117" cy="59" r="15" fill="none" stroke="#ffe9b8" strokeWidth="3"/><path d="M121 50A10 10 0 1 0 126 65A8 8 0 0 1 121 50" fill="#ffe9b8"/></g>
  <path d="M28 190C30 158 44 146 62 134L84 98C92 86 106 92 101 105L94 122L128 96C140 88 150 101 140 111L116 132L142 122C154 118 160 132 148 139L120 153C110 166 98 172 84 176L80 190Z" fill="#ffe45e" stroke="#3a2408" strokeWidth="4.500" strokeLinejoin="round"/></>,
 <><g transform="rotate(-10 100 90)"><rect x="64" y="38" width="72" height="104" rx="8" fill="#a32a46" stroke="#ffe9b8" strokeWidth="4"/><path d="M106 72A20 20 0 1 0 118 102A17 17 0 0 1 106 72" fill="#ffe9b8"/></g>
  <path d="M46 176C22 140 58 128 52 96C76 106 78 124 84 130C80 96 104 84 102 46C136 72 130 104 138 116C146 108 146 98 144 88C176 116 176 150 152 176Z" fill="#ff5a2b"/><path d="M66 178C54 152 78 144 78 122C94 132 94 146 100 150C98 130 114 122 114 102C136 126 126 146 134 154C140 162 138 172 132 178Z" fill="#ffb13d"/><path d="M82 180C78 164 92 160 96 148C108 158 106 164 112 168C116 172 116 176 114 180Z" fill="#fff0b0"/></>,
 <>{[0,1,2,3].map(i=><path key={i} d={`M100 ${2+i*30}L132 ${28+i*30}H113V${40+i*30}H87V${28+i*30}H68Z`} fill="#9be86a" opacity={1-i*.23}/>)}
  {[[30,86,.5],[106,86,.5]].map(([x,y])=><g key={x} transform={`translate(${x} ${y}) scale(1.02)`}><path d="M20 48Q28 41 27 30C13 22 22 9 32 9S51 22 37 30Q36 41 44 48L51 55Q52 58 48 58H16Q12 58 13 55Z" fill="#fff" stroke="#143018" strokeWidth="2.500"/></g>)}<g transform="translate(60 78) scale(1.260)"><path d="M20 48Q28 41 27 30C13 22 22 9 32 9S51 22 37 30Q36 41 44 48L51 55Q52 58 48 58H16Q12 58 13 55Z" fill="#9be86a" stroke="#143018" strokeWidth="2.200"/></g></>
]
const Art=memo(({id})=><svg className="cArt" viewBox="0 0 200 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id={'cs'+id} x2="0" y2="1"><stop stopColor={skies[id][0]}/><stop offset="1" stopColor={skies[id][1]}/></linearGradient></defs>
 <rect width="200" height="180" fill={`url(#cs${id})`}/>{scenes[id]}</svg>)
export const label=id=>{const [name,type,mask]=deck[id];if(id>6)return name;return name+', '+[type,mask||'p'].map(t=>({p:'pawn',r:'rook',n:'knight',b:'bishop',q:'queen'}[t])).join(' and ')}
export const Face=memo(({id,color})=>{
 const [name,type,mask]=deck[id]
 return <div className="cFace" style={{'--hue':hues[id]}}>
  <Art id={id}/>
  {id<7&&<div className="cPair">{mask?<Ghost type={mask}/>:<Piece p={{type:'p',color:color==='w'?'b':'w'}}/>}<Piece p={{type,color}}/></div>}
  <strong style={{'--fit':Math.min(1,10.5/name.length)}}>{name}</strong><div className="cFoil"/></div>
})
const steps={b:[[-2,-2],[-1,-1],[1,1],[2,2],[-2,2],[-1,1],[1,-1],[2,-2]],r:[[-2,0],[-1,0],[1,0],[2,0],[0,-2],[0,-1],[0,1],[0,2]],n:[[-2,-1],[-2,1],[2,-1],[2,1],[-1,-2],[1,-2],[-1,2],[1,2]]}
// The reverse side of a card in your hand: its move on a small board, then what it says.
export const Reverse=memo(({id,color})=>{
 const [name,type,mask,text]=deck[id],marks=mask?steps[mask]:[[1,-1]]
 return <div className="cReverse" style={{'--hue':hues[id]}}><strong>{name}</strong>
  {id>6?<div className="cScene"><Art id={id}/></div>:<div className="cGrid">{Array.from({length:25},(_,i)=><i key={i} className={(i%2?'dim':'')+(marks.some(([x,y])=>i===12+x+y*5)?' hit':'')}/>)}
   {!mask&&<div className="cPrey"><Piece p={{type:'p',color:color==='w'?'b':'w'}}/></div>}<div className="cHero"><Piece p={{type,color}}/></div></div>}
  <p>{text}</p></div>
})
export const Back=memo(()=><div className="cBack"><svg viewBox="0 0 200 280" aria-hidden="true">
 <g fill="none" stroke="#e6bf86"><rect x="14" y="14" width="172" height="252" rx="10" strokeWidth="1.5"/><circle cx="100" cy="140" r="62" strokeWidth="2"/><circle cx="100" cy="140" r="52" strokeWidth="1" strokeDasharray="2 6"/>
 {spin(16,(i,a)=><path key={i} d={i%2?'M100 70V56':'M100 74V38'} strokeWidth="2" transform={`rotate(${a} 100 140)`}/>)}
 {[[14,14,0],[186,14,90],[186,266,180],[14,266,270]].map(([x,y,r])=><path key={r} d="M6 34Q34 34 34 6" strokeWidth="1.5" transform={`translate(${x} ${y}) rotate(${r})`}/>)}</g>
 <path d="M112 100A42 42 0 1 0 140 158A36 36 0 0 1 112 100" fill="#f3d5a4"/><path d="M128 112L131 121L140 124L131 127L128 136L125 127L116 124L125 121Z" fill="#fff"/></svg></div>)
