import {useMemo} from 'react'
import {SKIES,useWear} from './looks'
import {lite} from './lite'
const calm=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
export const paths={
p:<><path d="M20 48Q28 41 27 30C13 22 22 9 32 9S51 22 37 30Q36 41 44 48Z"/><path d="M25 31H39M23 45H41"/></>,
r:<><path d="M19 49L23 43V26L17 21V9H24V15H29V9H35V15H40V9H47V21L41 26V43L45 49Z"/><path d="M18 21H46M23 26H41M23 43H41"/></>,
b:<><circle cx="32" cy="9" r="4"/><path d="M17 48Q26 43 25 37Q10 27 32 12L37 16L30 26L39 18Q52 29 39 37Q38 43 47 48Z"/><path d="M23 36H41M24 40H40"/></>,
n:<><path d="M16 50Q17 42 29 34Q34 30 32 25L20 34L15 34L11 28L21 15L20 7L28 11L34 6L35 11Q54 17 49 49Z"/><path d="M35 13Q48 24 41 44M22 21L25 19M16 28L17 27M20 44H46"/></>,
q:<><path d="M19 48L21 40L11 17L24 30L22 12L32 29L42 12L40 30L53 17L43 40L45 48Z"/>{[[11,17],[22,12],[42,12],[53,17]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3"/>)}<path d="M20 38Q32 32 44 38M21 42Q32 37 43 42"/></>,
k:<><path d="M32 5V18M26 10H38" strokeWidth="4"/><path d="M19 48L21 39C-2 18 21 14 27 24Q32 7 37 24C43 14 66 18 43 39L45 48Z"/><path d="M27 24L32 34L37 24M21 38Q32 32 43 38M21 42Q32 37 43 42"/></>}
// Where a hat sits on every head: across, down, how big and how tilted.
const HATS={p:[32,12,.86,0],r:[32,11,1.050,0],b:[32,11,.8,0],n:[30,10,.86,-14],q:[32,15,1.120,0],k:[32,17,1,0]}
export function Piece({p}){let w=p.color==='w',h=HATS[p.type];return <svg className="piece" viewBox="0 0 64 64"><g stroke="#19142e" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round" style={{fill:w?'var(--inkw,url(#ivory))':'var(--inkb,url(#ink))'}}>{paths[p.type]}<path d="M17 48Q32 45 47 48L51 55Q52 58 48 58H16Q12 58 13 55Z"/><path d="M17 53H47" stroke={w?'#b6adc8':'#85799f'} strokeWidth="1.7"/></g><use href="#santaHat" style={{display:`var(--hat${w?'w':'b'},none)`}} transform={`translate(${h[0]} ${h[1]}) rotate(${h[3]}) scale(${h[2]})`}/></svg>}
export function Ghost({type}){return <svg className="ghost" viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor">{paths[type]}<path d="M17 48Q32 45 47 48L51 55Q52 58 48 58H16Q12 58 13 55Z"/></g></svg>}
// Things that hang in the sky besides the moon.
const Extra=({kind})=>kind==='aurora'?<g className="skyAurora" fill="none" strokeLinecap="round">{[['#5dffc0',.32,190,70],['#6fd8ff',.24,260,90],['#c08aff',.2,140,60]].map(([c,o,y,w],i)=><path key={i} d={`M-100 ${y+120}C260 ${y-90} 520 ${y+180} 860 ${y}S1400 ${y-60} 1720 ${y+110}`} stroke={c} strokeWidth={w} opacity={o} filter="url(#soft)"/>)}</g>
 :kind==='dunes'?<g><circle cx="1240" cy="190" r="26" fill="#ffd8b8" opacity=".9"/><circle cx="1330" cy="250" r="11" fill="#e8b0a0" opacity=".8"/></g>
 :kind==='nebula'?<g filter="url(#soft)">{[[420,260,330,'#ff4fb8',.36],[780,180,300,'#7a4aff',.42],[1130,320,340,'#3a8aff',.32],[620,420,230,'#ff9a5c',.22],[1300,140,170,'#ff6ad8',.3]].map(([x,y,r,c,o],i)=><ellipse key={i} cx={x} cy={y} rx={r} ry={r*.55} fill={c} opacity={o} transform={`rotate(${-18+i*7} ${x} ${y})`}/>)}</g>
 :kind==='hole'?<g transform="rotate(-14 1080 270)"><ellipse cx="1080" cy="270" rx="430" ry="92" fill="#ff8a2c" opacity=".3" filter="url(#soft)"/><ellipse cx="1080" cy="270" rx="330" ry="50" fill="none" stroke="#ffd08a" strokeWidth="26" opacity=".75" filter="url(#thin)"/><circle cx="1080" cy="270" r="150" fill="#ffb45e" opacity=".75" filter="url(#thin)"/><circle cx="1080" cy="270" r="134" fill="#010103"/><path d="M750 270A330 50 0 0 0 1410 270" fill="none" stroke="#fff0c8" strokeWidth="15" filter="url(#thin)"/></g>
 :kind==='peaks'?<g strokeLinejoin="round">{[[250,150,520,'#6f8fb8'],[800,60,640,'#7f9fc8'],[1330,120,560,'#6a8ab4'],[560,260,380,'#8aa8ce'],[1080,280,380,'#90aed4']].map(([x,y,w,c])=><g key={x}><path d={`M${x-w} 900L${x} ${y}L${x+w} 900Z`} fill={c}/><path d={`M${x} ${y}L${x+w} 900H${x+w*.1}Z`} fill="#0f2448" opacity=".2"/><path d={`M${x} ${y}L${x-w*.24} ${y+(900-y)*.24}L${x-w*.13} ${y+(900-y)*.2}L${x-w*.07} ${y+(900-y)*.3}L${x+w*.02} ${y+(900-y)*.21}L${x+w*.11} ${y+(900-y)*.32}L${x+w*.16} ${y+(900-y)*.22}L${x+w*.25} ${y+(900-y)*.25}Z`} fill="#ffffff"/></g>)}</g>:null
// Things that stand on the snow in front of the hills.
const BAUBLES=['#ff4d4d','#ffd34d','#5ab4ff','#ff8ad0','#ffffff']
const Front=({kind,at})=>kind==='tree'?[[1335,1],[235,.62]].map(([x,k])=><g key={x} transform={`translate(${x} ${at(x)+26}) scale(${k})`}><circle cx="0" cy="-270" r="330" fill="url(#halo)"/><rect x="-20" y="-40" width="40" height="60" fill="#5a3420"/>
  {[[-60,200,150],[-150,165,140],[-235,130,130],[-315,92,120]].map(([y,w,h],i)=><g key={y}><path d={`M0 ${y-h}L${w} ${y+18}Q${w*.66} ${y+4} ${w*.5} ${y+24}Q${w*.25} ${y+8} 0 ${y+30}Q${-w*.25} ${y+8} ${-w*.5} ${y+24}Q${-w*.66} ${y+4} ${-w} ${y+18}Z`} fill={['#17502f','#1d6138','#247342','#2c8850'][i]}/><path d={`M${-w} ${y+18}Q${-w*.66} ${y+4} ${-w*.5} ${y+24}Q${-w*.25} ${y+8} 0 ${y+30}Q${w*.25} ${y+8} ${w*.5} ${y+24}Q${w*.66} ${y+4} ${w} ${y+18}`} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".92"/><path d={`M${-w*.6} ${y-h*.28}Q0 ${y+10} ${w*.56} ${y-h*.36}`} fill="none" stroke="#ffe08a" strokeWidth="4"/>{[-.52,-.18,.2,.5].map((q,j)=><circle key={q} cx={w*q} cy={y-h*.12-Math.abs(q)*18+j%2*10} r="10" fill={BAUBLES[(i+j)%5]}/>)}</g>)}
  <path d="M0 -474L11 -446L41 -444L18 -425L26 -396L0 -413L-26 -396L-18 -425L-41 -444L-11 -446Z" fill="#ffe27a" stroke="#fff6c8" strokeWidth="4"/>
  {[[-150,60,'#d8343a','#ffe08a'],[-86,44,'#3a7ad8','#ffffff'],[92,56,'#2f9a5a','#ff5a5a'],[156,40,'#c86ad8','#ffe08a']].map(([gx,s,c,r])=><g key={gx}><rect x={gx-s/2} y={22-s} width={s} height={s} rx="4" fill={c}/><path d={`M${gx-5} ${22-s}H${gx+5}V22H${gx-5}Z`} fill={r}/><path d={`M${gx} ${22-s}q-20 -20 -20 -3q0 6 20 3q20 3 20 -3q0 -17 -20 3Z`} fill={r}/></g>)}</g>)
 :kind==='village'?[[120,1,'#a8483c'],[300,.8,'#4a6a9a'],[1240,.86,'#4a8a6a'],[1400,1.1,'#a85a3a'],[1540,.8,'#7a5aa0']].map(([x,k,c])=><g key={x} transform={`translate(${x} ${at(x)+24}) scale(${k})`}><rect x="38" y="-138" width="22" height="46" fill="#5a4038"/><path d="M34 -140H64V-130H34Z" fill="#fff"/><rect x="-66" y="-78" width="132" height="84" fill={c}/><path d="M-88 -70L0 -146L88 -70Z" fill="#4a3048"/><path d="M-94 -66L0 -154L94 -66Q80 -56 68 -68Q52 -54 36 -70Q20 -56 0 -72Q-20 -56 -36 -70Q-52 -54 -68 -68Q-80 -56 -94 -66Z" fill="#fff"/>{[-46,18].map(w=><g key={w}><rect x={w} y="-54" width="28" height="28" fill="#ffe08a"/><path d={`M${w+14} -54V-26M${w} -40H${w+28}`} stroke="#5a3028" strokeWidth="3"/></g>)}<path d="M-12 6V-30Q0 -40 12 -30V6Z" fill="#4a2820"/><circle cx="0" cy="-20" r="6" fill="none" stroke="#3aa060" strokeWidth="4"/></g>):null
const Snowfall=()=>calm()?null:<div className="snowfall" aria-hidden="true">{Array.from({length:lite()?12:34},(_,i)=><i key={i} style={{left:i*37.300%100+'%',width:3+i%4*1.500,height:3+i%4*1.500,animationDuration:9+i*7%11+'s',animationDelay:-(i*5.300%18)+'s',opacity:.4+i%5*.12}}/>)}</div>
export function Sky(){
let seed=23,rand=()=>((seed=seed*16807%2147483647)/2147483647)
const id=useWear().sky,look=SKIES[id]||SKIES['']
return useMemo(()=><><svg className="sky" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
{[['ivory','#fffef5','#eee6ef','#c8bbda'],['ink','#695e87','#342e51','#211b36'],['sky',...look.g]].map(([id,a,b,c])=><linearGradient key={id} id={id} x2={id==='sky'?0:'.6'} y2="1"><stop stopColor={a}/><stop offset=".57" stopColor={b}/><stop offset="1" stopColor={c}/></linearGradient>)}
<radialGradient id="halo"><stop stopColor={look.halo} stopOpacity=".55"/><stop offset="1" stopColor={look.halo} stopOpacity="0"/></radialGradient>
{look.extra&&<><filter id="soft" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="38"/></filter><filter id="thin" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="7"/></filter></>}
{look.snow?<g id="tree"><path fill="#2f5a6a" d="M0 0L-6 22L-2 20L-11 38L-6 35L-16 54L-9 50L-21 73L-13 70L-25 92L-2 86V110H2V86L25 92L13 70L21 73L9 50L16 54L6 35L11 38L2 20L6 22Z"/><path fill="#fff" d="M0 0L-6 22L0 15L5 21ZM-11 38L-5 30L2 35L10 37L4 24L-4 24ZM-16 54L-8 45L0 51L9 46L15 53L8 40L-7 40ZM-21 73L-11 62L0 69L12 63L20 72L11 56L-10 56ZM-25 92L-13 79L0 86L14 80L24 91L14 74L-13 74Z"/></g>:<path id="tree" d="M0 0L-6 22L-2 20L-11 38L-6 35L-16 54L-9 50L-21 73L-13 70L-25 92L-2 86V110H2V86L25 92L13 70L21 73L9 50L16 54L6 35L11 38L2 20L6 22Z"/>}
</defs><rect width="1600" height="1000" fill="url(#sky)"/>
{look.moon&&<><circle cx="166" cy="325" r="290" fill="url(#halo)"/>
<path fill={look.moon} d="M181 256A72 72 0 1 0 237 344A62 62 0 0 1 181 256"/></>}
{Array.from({length:480},(_,i)=><path key={i} transform={'translate('+rand()*1600+' '+rand()*750+') scale('+(i%23?rand()*.36:1)+')'} fill="white" opacity={rand()*.8+.2} d="M0 -6L1 0L5 1L1 2L0 7L-1 2L-5 1L-1 0Z"/>)}
<Extra kind={look.extra}/>
{look.hills.map((fill,j)=>{
const smooth=look.extra==='dunes'
let y=x=>485+j*98+Math.sin(x*(smooth?.004:.012)+j*7)*54+(smooth?0:Math.sin(x*.032+j)*19)+Math.sin(x/510)*160
return <g fill={fill} key={j}><path d={'M0 1000'+Array.from({length:201},(_,i)=>'L'+i*8+' '+(y(i*8)+(smooth?0:rand()*19))).join('')+'V1000Z'}/>
{look.trees&&j>=2&&Array.from({length:260},(_,i)=>{let x=rand()*1600,s=(.25+rand()**3)*(j-1)*.69;return <use key={i} href="#tree" transform={'translate('+x+' '+(y(x)-s*79+20)+') scale('+s+')'}/>})}{look.front&&j===2&&<Front kind={look.front} at={y}/>}</g>})}</svg>{look.snow&&<Snowfall/>}</>,[id])}
export function Castle(){return <svg className="castle" viewBox="0 0 180 115">
<circle cx="108" cy="59" r="49" fill="url(#halo)"/><circle cx="108" cy="59" r="37" fill="#ffe0bb"/>
<path fill="#59488c" d="M0 115L40 84L68 92L120 72L142 78L180 51V115"/>
{[[70,58,1],[89,24,1.3],[115,49,1],[133,38,.8],[53,72,.6]].map(([x,y,s])=><g key={x} transform={'translate('+x+' '+y+') scale('+s+')'}><path fill="#20193f" d="M0 76V22H-4L7 0L18 22H14V76Z"/><path fill="#ffe2a1" d="M5 30V26Q7 22 9 26V30ZM5 38H8V43H5Z"/></g>)}
<path fill="#171330" d="M0 115L54 91L69 90L80 80L127 86L180 68V115"/>{[37,47,142,153,166,174].map(x=><use href="#tree" key={x} transform={'translate('+x+' '+(x<60?80:55-x%23)+') scale(.44 .67)'} fill="#171330"/>)}</svg>}
