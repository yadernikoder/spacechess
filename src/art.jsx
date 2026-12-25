const paths={
p:<><path d="M20 48Q28 41 27 30C13 22 22 9 32 9S51 22 37 30Q36 41 44 48Z"/><path d="M25 31H39M23 45H41"/></>,
r:<><path d="M19 49L23 43V26L17 21V9H24V15H29V9H35V15H40V9H47V21L41 26V43L45 49Z"/><path d="M18 21H46M23 26H41M23 43H41"/></>,
b:<><circle cx="32" cy="9" r="4"/><path d="M17 48Q26 43 25 37Q10 27 32 12L37 16L30 26L39 18Q52 29 39 37Q38 43 47 48Z"/><path d="M23 36H41M24 40H40"/></>,
n:<><path d="M16 50Q17 42 29 34Q34 30 32 25L20 34L15 34L11 28L21 15L20 7L28 11L34 6L35 11Q54 17 49 49Z"/><path d="M35 13Q48 24 41 44M22 21L25 19M16 28L17 27M20 44H46"/></>,
q:<><path d="M19 48L21 40L11 17L24 30L22 12L32 29L42 12L40 30L53 17L43 40L45 48Z"/>{[[11,17],[22,12],[42,12],[53,17]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3"/>)}<path d="M20 38Q32 32 44 38M21 42Q32 37 43 42"/></>,
k:<><path d="M32 5V18M26 10H38" strokeWidth="4"/><path d="M19 48L21 39C-2 18 21 14 27 24Q32 7 37 24C43 14 66 18 43 39L45 48Z"/><path d="M27 24L32 34L37 24M21 38Q32 32 43 38M21 42Q32 37 43 42"/></>}
export function Piece({p}){let w=p.color==='w';return <svg className="piece" viewBox="0 0 64 64"><g stroke="#19142e" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round" style={{fill:w?'var(--pw,url(#ivory))':'var(--pb,url(#ink))'}}>{paths[p.type]}<path d="M17 48Q32 45 47 48L51 55Q52 58 48 58H16Q12 58 13 55Z"/><path d="M17 53H47" stroke={w?'#b6adc8':'#85799f'} strokeWidth="1.7"/></g></svg>}
export function Ghost({type}){return <svg className="ghost" viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor">{paths[type]}<path d="M17 48Q32 45 47 48L51 55Q52 58 48 58H16Q12 58 13 55Z"/></g></svg>}
export function Sky(){
let seed=23,rand=()=>((seed=seed*16807%2147483647)/2147483647)
return <svg className="sky" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
{[['ivory','#fffef5','#eee6ef','#c8bbda'],['ink','#695e87','#342e51','#211b36'],['sky','#0d0d21','#382967','#cd86c9']].map(([id,a,b,c])=><linearGradient key={id} id={id} x2={id==='sky'?0:'.6'} y2="1"><stop stopColor={a}/><stop offset=".57" stopColor={b}/><stop offset="1" stopColor={c}/></linearGradient>)}
<radialGradient id="halo"><stop stopColor="#f9ceff" stopOpacity=".55"/><stop offset="1" stopColor="#bf82fc" stopOpacity="0"/></radialGradient>
<path id="tree" d="M0 0L-6 22L-2 20L-11 38L-6 35L-16 54L-9 50L-21 73L-13 70L-25 92L-2 86V110H2V86L25 92L13 70L21 73L9 50L16 54L6 35L11 38L2 20L6 22Z"/>
</defs><rect width="1600" height="1000" fill="url(#sky)"/>
<circle cx="166" cy="325" r="290" fill="url(#halo)"/>
<path fill="#fff2db" d="M181 256A72 72 0 1 0 237 344A62 62 0 0 1 181 256"/>
{Array.from({length:480},(_,i)=><path key={i} transform={'translate('+rand()*1600+' '+rand()*750+') scale('+(i%23?rand()*.36:1)+')'} fill="white" opacity={rand()*.8+.2} d="M0 -6L1 0L5 1L1 2L0 7L-1 2L-5 1L-1 0Z"/>)}
{['#654990','#473373','#2c2356','#191635','#100f24'].map((fill,j)=>{
let y=x=>485+j*98+Math.sin(x*.012+j*7)*54+Math.sin(x*.032+j)*19+Math.sin(x/510)*160
return <g fill={fill} key={j}><path d={'M0 1000'+Array.from({length:201},(_,i)=>'L'+i*8+' '+(y(i*8)+rand()*19)).join('')+'V1000Z'}/>
{j>=2&&Array.from({length:260},(_,i)=>{let x=rand()*1600,s=(.25+rand()**3)*(j-1)*.69;return <use key={i} href="#tree" transform={'translate('+x+' '+(y(x)-s*79+20)+') scale('+s+')'}/>})}</g>})}</svg>}
export function Castle(){return <svg className="castle" viewBox="0 0 180 115">
<circle cx="108" cy="59" r="49" fill="url(#halo)"/><circle cx="108" cy="59" r="37" fill="#ffe0bb"/>
<path fill="#59488c" d="M0 115L40 84L68 92L120 72L142 78L180 51V115"/>
{[[70,58,1],[89,24,1.3],[115,49,1],[133,38,.8],[53,72,.6]].map(([x,y,s])=><g key={x} transform={'translate('+x+' '+y+') scale('+s+')'}><path fill="#20193f" d="M0 76V22H-4L7 0L18 22H14V76Z"/><path fill="#ffe2a1" d="M5 30V26Q7 22 9 26V30ZM5 38H8V43H5Z"/></g>)}
<path fill="#171330" d="M0 115L54 91L69 90L80 80L127 86L180 68V115"/>{[37,47,142,153,166,174].map(x=><use href="#tree" key={x} transform={'translate('+x+' '+(x<60?80:55-x%23)+') scale(.44 .67)'} fill="#171330"/>)}</svg>}
