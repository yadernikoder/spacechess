// One full-screen particle layer for every card effect. It sleeps when nothing is alive.
let canvas,ctx,frame=0,tether=null,hint=null,past=0,width=0,height=0
let bits=[]
const sprites=new Map(),rand=(a,b)=>a+Math.random()*(b-a)
export const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function sprite(color){
 let s=sprites.get(color)
 if(s)return s
 s=document.createElement('canvas');s.width=s.height=64
 const g=s.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32)
 r.addColorStop(0,'#fff');r.addColorStop(.16,color);r.addColorStop(.42,color+'66');r.addColorStop(1,color+'00')
 g.fillStyle=r;g.fillRect(0,0,64,64);sprites.set(color,s)
 return s
}
export function attach(el){
 canvas=el;ctx=el.getContext('2d')
 const fit=()=>{
  const q=Math.min(devicePixelRatio||1,1.5)
  width=innerWidth;height=innerHeight
  el.width=width*q;el.height=height*q;ctx.setTransform(q,0,0,q,0,0)
 }
 fit();addEventListener('resize',fit)
 return ()=>{removeEventListener('resize',fit);cancelAnimationFrame(frame);frame=0;bits=[];tether=hint=null;canvas=null}
}
function wake(){if(!frame&&canvas&&!calm()){past=performance.now();frame=requestAnimationFrame(draw)}}
function add(b){if(bits.length<1100)bits.push({age:0,vx:0,vy:0,drag:0,lift:0,...b})}
// Arrows stay up until they are cleared, also for people who prefer less motion.
export function setHint(fn){
 hint=fn
 if(canvas&&!frame){past=performance.now();frame=requestAnimationFrame(draw)}
}
export function setTether(fn){tether=fn;wake()}
function draw(now){
 const dt=Math.min(.04,(now-past)/1000);past=now
 ctx.clearRect(0,0,width,height)
 ctx.globalCompositeOperation='lighter'
 const arrows=hint?.()
 if(arrows)arrows.forEach((a,i)=>arrow(a,i,now/1000))
 const line=tether?.()
 if(line)strand(line,now/1000)
 bits=bits.filter(b=>{
  b.age+=dt
  if(b.age<0)return true
  const p=b.age/b.life
  if(p>=1)return false
  if(b.ring){
   const e=1-(1-p)**3
   ctx.globalAlpha=(1-p)**1.6;ctx.strokeStyle=b.color;ctx.lineWidth=b.ring*(1-p)+.5
   ctx.beginPath();ctx.ellipse(b.x,b.y,b.size*e,b.size*e*(b.flat||.82),0,0,7);ctx.stroke()
   return true
  }
  if(b.home){
   const e=p*p*(3-2*p),q=1-e
   b.x=q*q*b.x0+2*q*e*b.cx+e*e*b.home[0]
   b.y=q*q*b.y0+2*q*e*b.cy+e*e*b.home[1]
  }else{
   const f=Math.exp(-b.drag*dt)
   b.vx*=f;b.vy=b.vy*f-b.lift*dt
   b.x+=(b.vx+(b.sway?Math.sin(b.age*9+b.sway)*26:0))*dt;b.y+=b.vy*dt
  }
  const color=b.fire?p<.22?'#fff0b0':p<.5?'#ffb13d':p<.78?'#ff5a1f':'#a32a12':b.color
  const size=b.size*(b.grow?.6+p*b.grow:1-p*.7)
  ctx.globalAlpha=(b.alpha||1)*(1-p)**(b.fire?.9:1.3)
  ctx.drawImage(sprite(color),b.x-size,b.y-size*(b.tall||1),size*2,size*2*(b.tall||1))
  return true
 })
 ctx.globalAlpha=1
 if(bits.length||tether||hint)frame=requestAnimationFrame(draw)
 else{ctx.clearRect(0,0,width,height);frame=0}
}
function arrow({a,b,color,size,since},i,t){
 const grow=Math.min(1,Math.max(0,(t-since-i*.45)/.4))
 if(!grow)return
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,u=dx/len,v=dy/len,w=size*(i?.09:.17),tip=len*grow,neck=Math.max(0,tip-w*2.6)
 const at=(d,s)=>[a[0]+u*d-v*s,a[1]+v*d+u*s]
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=i?.55:.92
 ctx.beginPath()
 for(const [d,s] of [[size*.2,w*.6],[neck,w*.6],[neck,w*1.6],[tip,0],[neck,-w*1.6],[neck,-w*.6],[size*.2,-w*.6]])ctx.lineTo(...at(d,s))
 ctx.closePath();ctx.fillStyle=color;ctx.strokeStyle='#0a2a33';ctx.lineWidth=2;ctx.fill();ctx.stroke()
 ctx.globalCompositeOperation='lighter'
 if(!i){const [x,y]=at((t*.6%1)*tip,0),r=w*1.6;ctx.globalAlpha=.8;ctx.drawImage(sprite(color),x-r,y-r,r*2,r*2)}
}
function strand({a,b,color},t){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)
 if(len<12)return
 const c=[(a[0]+b[0])/2-dx*.12,Math.min(a[1],b[1])-len*.1]
 const at=p=>{const q=1-p;return [q*q*a[0]+2*q*p*c[0]+p*p*b[0],q*q*a[1]+2*q*p*c[1]+p*p*b[1]]}
 for(let k=0;k<4;k++){
  ctx.beginPath()
  for(let i=0;i<=40;i++){
   const p=i/40,[x,y]=at(p),w=Math.sin(p*Math.PI)*(k?9:0)*Math.sin(p*11-t*7+k*2.1)
   ctx.lineTo(x-dy/len*w,y+dx/len*w)
  }
  ctx.globalAlpha=k?.42:.8;ctx.strokeStyle=k?color:'#fff';ctx.lineWidth=k?2.2:1.6;ctx.stroke()
 }
 ctx.globalAlpha=.9
 for(let i=0;i<7;i++){const [x,y]=at((t*.75+i/7)%1),r=9;ctx.drawImage(sprite(color),x-r,y-r,r*2,r*2)}
 const r=22+Math.sin(t*8)*4
 ctx.drawImage(sprite(color),b[0]-r,b[1]-r,r*2,r*2)
}
export function burst(x,y,color,n=30,power=260,delay=0){
 for(let i=0;i<n;i++){
  const a=rand(0,Math.PI*2),v=power*rand(.15,1)
  add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8,drag:3.6,lift:-150,life:rand(.35,.95),size:rand(3,9),color:i%4?color:'#ffffff',age:-delay/1000})
 }
 wake()
}
export function ring(x,y,color,size=90,delay=0,flat){add({x,y,ring:7,size,color,flat,life:.6,age:-delay/1000});wake()}
export function dust(x,y,color='#d8c6ff',delay=0){
 for(let i=0;i<14;i++){const s=i%2?1:-1;add({x,y,vx:s*rand(20,120),vy:rand(-26,6),drag:4,life:rand(.25,.6),size:rand(3,8),alpha:.55,color,age:-delay/1000})}
 wake()
}
export function stream(from,to,color,n=36,delay=0){
 for(let i=0;i<n;i++){
  const x0=from[0]+rand(-from[2],from[2]),y0=from[1]+rand(-from[3],from[3])
  add({x:x0,y:y0,x0,y0,cx:(x0+to[0])/2+rand(-120,120),cy:(y0+to[1])/2+rand(-90,60),home:to,life:rand(.28,.5),size:rand(4,9),color:i%3?color:'#fff0b0',age:-delay/1000-i*.006})
 }
 wake()
}
export function flame(x,y,scale=1){
 const hot=Math.random()<.7
 add(hot?{x,y,vx:rand(-16,16),vy:rand(-90,-30),lift:130,drag:1.2,sway:rand(0,6),life:rand(.22,.5),size:rand(9,21)*scale,tall:1.5,alpha:.62,fire:1}
 :{x,y,vx:rand(-70,70),vy:rand(-190,-60),lift:60,drag:1.1,sway:rand(0,6),life:rand(.5,1.25),size:rand(2,4.5)*scale,fire:1})
 wake()
}
