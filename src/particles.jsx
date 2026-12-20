import {useRef,useEffect} from 'react'
export function Comet({x,y,a,b,knight,capture,color}){
 const ref=useRef(null)
 useEffect(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const ctx=ref.current.getContext('2d'),begin=performance.now()
 const size=Math.min(600,Math.ceil(ref.current.getBoundingClientRect().width)||480)
 ref.current.width=ref.current.height=size
 ctx.scale(size/800,size/800)
 const theta=Math.atan2(b-y,a-x),sin=Math.sin(theta),cos=Math.cos(theta)
 let frame,seed=47
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const heat=capture?'#ff9b44':color==='w'?'#ffd977':'#8cfbff'
 const point=t=>[100*(x+(a-x)*t),100*(y+(b-y)*t)-(knight?170*t*(1-t):0)]
 const dust=Array.from({length:capture?74:32},(_,i)=>{
 const hit=i< (capture?48:12),p=rand(),angle=rand()*Math.PI*2,speed=hit?(25+rand()*145):10+rand()*40
 return {origin:point(hit?1:p),delay:hit?.29+rand()*.06:p*.29,duration:.24+rand()*(hit?.62:.34),dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed,r:1+rand()*3,hit}
 })
 function draw(stamp){
 const t=(stamp-begin)/1000
 ctx.clearRect(0,0,800,800)
 if(t>1.22)return
 frame=requestAnimationFrame(draw)
 ctx.globalCompositeOperation='lighter'
 ctx.lineCap='round'
 if(t<.55)for(const sign of [-1,1]){
 ctx.beginPath()
 for(let k=0;k<=32;k++){
 const p=Math.max(0,Math.min(1,(t-.24+.24*k/32)/.31)),[u,v]=point(p)
 const wobble=Math.sin(p*10)*Math.sin(p*Math.PI)*21*sign
 ctx.lineTo(u-sin*wobble,v+cos*wobble)
 }
 ctx.strokeStyle=heat;ctx.globalAlpha=.87;ctx.lineWidth=3;ctx.stroke()
 }
 for(const bit of dust){
 const p=(t-bit.delay)/bit.duration
 if(p<0||p>1)continue
 const f=1-(1-p)**3
 const px=bit.origin[0]+bit.dx*f,py=bit.origin[1]+bit.dy*f+55*p*p
 ctx.globalAlpha=(1-p)**1.7
 ctx.fillStyle=heat;ctx.strokeStyle=heat;ctx.lineWidth=bit.r
 ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-bit.dx*.13*(1-p),py-bit.dy*.13*(1-p));ctx.stroke()
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px,py,bit.r*.72,0,7);ctx.fill()
 }
 const v=(t-.28)/.47
 if(v>=0&&v<1){
 const [u,w]=point(1)
 const g=ctx.createRadialGradient(u,w,0,u,w,100+v*55)
 g.addColorStop(0,'white');g.addColorStop(.22,heat);g.addColorStop(1,'transparent')
 ctx.fillStyle=g;ctx.globalAlpha=(1-v)**3;ctx.fillRect(u-160,w-160,320,320)
 }
 }
 frame=requestAnimationFrame(draw)
 return()=>cancelAnimationFrame(frame)
 },[x,y,a,b,knight,capture,color])
 return <canvas ref={ref} className="comet"/>
}
export function Aurora(){
 return <div className="aurora" aria-hidden="true">
 {Array.from({length:7},(_,i)=><i key={i} style={{top:(i*31%70)+'%',left:(i*47%88+12)+'%',animationDelay:(-i*2.45)+'s'}}/>)}
 </div>
}
