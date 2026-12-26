// Lighter drawing for phones and slow computers: the same game, with less glow behind it. Kept on this device.
const key='spacechess.gfx',phone=()=>matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<1100
let pick='auto',slow=false
try{pick=localStorage.getItem(key)||'auto';slow=sessionStorage.getItem(key)==='slow'}catch{}
export const gfx=()=>pick
export const lite=()=>typeof window!=='undefined'&&(pick==='low'||pick==='auto'&&(slow||phone()))
export const sharp=max=>Math.min(devicePixelRatio||1,lite()?Math.min(max,1.25):max)
const dress=()=>document.documentElement.classList.toggle('lite',lite())
export function setGfx(v){pick=v;try{localStorage.setItem(key,v)}catch{};dress()}
if(typeof document!=='undefined'){
 dress()
 // A computer that cannot keep up gets the light version by itself.
 if(!lite()&&pick==='auto'){
  let bad=0,rounds=0
  const look=()=>{
   if(document.hidden||lite()||pick!=='auto')return
   let n=0,t=0
   const f=x=>{t||=x;n++;if(x-t<1500)return requestAnimationFrame(f);const fps=(n-1)/(x-t)*1000;bad=fps<32?bad+1:0;if(bad>=2){slow=true;try{sessionStorage.setItem(key,'slow')}catch{};dress()}else if(++rounds<12)setTimeout(look,4000)}
   requestAnimationFrame(f)
  }
  setTimeout(look,6000)
 }
}
