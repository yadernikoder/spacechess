import {useLayoutEffect,useRef} from 'react'
import {burst,ring,dust,calm} from './spells'
import {sfx} from './sfx'
import {lite} from './lite'
// The hand needs LAUNCH to bring the coin. FLIGHT later everybody knows how it fell.
export const LAUNCH=800,FLIGHT=1560
const UP=820,EDGE=1240,SHOW=720,TAU=Math.PI*2
const HUE={heads:['#fff0b0','#ffd34d','#e09a12','#8a4f06'],tails:['#e6e5ff','#aeacd8','#7370a8','#332d60']}
// Both sides are painted once and then only turned.
const sides={}
function face(kind){
 if(sides[kind])return sides[kind]
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),[shine,mid,deep,ink]=HUE[kind];g.translate(128,128);g.scale(256/120,256/120)
 const disc=(r,style)=>{g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle=style;g.fill()},glow=g.createRadialGradient(-18,-20,4,0,0,60);glow.addColorStop(0,shine);glow.addColorStop(.55,mid);glow.addColorStop(1,deep)
 disc(60,deep);disc(57,mid);disc(50,ink+'66');disc(49,glow);g.strokeStyle=ink+'88';g.lineWidth=1.500
 for(let i=0;i<48;i++){g.save();g.rotate(i/48*TAU);g.beginPath();g.moveTo(0,-56);g.lineTo(0,-52);g.stroke();g.restore()}
 const cut=(path,dy=0)=>{g.save();g.translate(-60,-60+dy);g.translate(0,1.800);g.fillStyle='#ffffff88';g.fill(path);g.translate(0,-1.800);g.fillStyle=ink;g.fill(path);g.restore()}
 if(kind==='heads'){
  g.fillStyle=deep;for(let i=0;i<16;i++){g.save();g.rotate(i/16*TAU);g.beginPath();g.moveTo(0,-46);g.lineTo(-3,-37);g.lineTo(3,-37);g.fill();g.restore()}
  const crown=new Path2D('M36 78H84L89 44L73 59L60 33L47 59L31 44Z M36 82H84V88H36Z');for(const [x,y] of [[31,41],[60,29],[89,41]]){crown.moveTo(x+5,y);crown.arc(x,y,5,0,TAU)}cut(crown)
 }else{
  g.strokeStyle=ink+'99';g.lineWidth=2;g.setLineDash([3,6]);g.beginPath();g.arc(0,0,42,0,TAU);g.stroke();g.setLineDash([])
  cut(new Path2D('M68 27A34 34 0 1 0 91 77A28 28 0 0 1 68 27'));cut(new Path2D('M80 37L83 45L91 48L83 51L80 59L77 51L69 48L77 45Z'))
 }
 return sides[kind]=c
}
const mix=(a,b,k)=>a+(b-a)*k,clamp=k=>Math.max(0,Math.min(1,k)),smooth=k=>k*k*(3-2*k)
// The coin as it stands in space: two arms of its plane, and the way it looks.
const turn=([x,y,z],axis,t)=>{const c=Math.cos(t),s=Math.sin(t);return axis==='x'?[x,y*c-z*s,y*s+z*c]:axis==='y'?[x*c+z*s,y,z*c-x*s]:[x*c-y*s,x*s+y*c,z]}
function draw(g,x,y,r,pose,alpha=1){
 const [u,v,n]=[[1,0,0],[0,1,0],[0,0,1]].map(p=>pose.reduce((q,[a,t])=>turn(q,a,t),p)),front=n[2]>=0,thick=r*.15,s=front?1:-1,dx=n[0]*thick*s,dy=n[1]*thick*s,kind=front?'heads':'tails'
 g.save();g.globalAlpha=alpha;const plate=(k,style)=>{g.save();g.transform(u[0],u[1],v[0],v[1],x+dx*k,y+dy*k);g.beginPath();g.arc(0,0,r,0,TAU);g.restore();g.fillStyle=style;g.fill()}
 // The rim, cut like a real one.
 const deep=Math.hypot(dx,dy);if(deep>.6)for(let i=0,l=Math.ceil(deep*1.500);i<=l;i++)plate(-.5+i/l,i===0||i===l?'#6e4205':i%2?'#c98a1c':'#f7cf5c')
 g.save();g.transform(u[0],u[1],v[0]*s,v[1]*s,x+dx*.5,y+dy*.5);g.drawImage(face(kind),-r,-r,r*2,r*2)
 // Light slides over the metal as it tilts.
 g.beginPath();g.arc(0,0,r,0,TAU);g.clip();const at=(n[0]*1.600-n[1]*2.200)*r,shine=g.createLinearGradient(at-r*.7,-r*.5,at+r*.7,r*.5);shine.addColorStop(0,'#ffffff00');shine.addColorStop(.5,'#ffffffb0');shine.addColorStop(1,'#ffffff00');g.globalCompositeOperation='lighter';g.globalAlpha=alpha*.55;g.fillStyle=shine;g.fillRect(-r,-r,r*2,r*2)
 g.globalCompositeOperation='source-over';g.globalAlpha=alpha*(1-Math.abs(n[2]))*.45;g.fillStyle='#1b0a02';g.fillRect(-r,-r,r*2,r*2);g.restore();g.restore()
}
// Flicked up towards the eye, down onto its edge, round and round, and only then it falls over.
export default function Coin({at,side,done,twin}){
 const canvas=useRef(),box=useRef()
 useLayoutEffect(()=>{
  const quiet=calm(),win=side==='heads',size=Math.max(46,Math.min(68,innerHeight*.078)),up=Math.min(at.y-size*2.300,innerHeight*.46),late=quiet?0:LAUNCH,timers=[],say=(ms,f)=>timers.push(setTimeout(f,ms))
  const cw=size*8,top=up+size*3.400,ch=top+size*2,ratio=lite()?1:Math.min(2,devicePixelRatio||1),el=canvas.current,g=el.getContext('2d')
  el.width=cw*ratio;el.height=ch*ratio;Object.assign(el.style,{width:cw+'px',height:ch+'px',left:-cw/2+'px',top:-top+'px'});g.scale(ratio,ratio);const X=cw/2,Y=top,flat=win?0:Math.PI
  say(late+(quiet?0:FLIGHT),()=>{
   if(win){burst(at.x,at.y,'#ffcf4a',lite()?50:100,640);burst(at.x,at.y,'#fff6d0',lite()?16:34,380);ring(at.x,at.y,'#ffd866',size*9,0,.6);ring(at.x,at.y,'#fff3c4',size*5,90,.5)}
   else{dust(at.x,at.y,'#8f8bd0');dust(at.x,at.y,'#5a5494',60);ring(at.x,at.y,'#8f8bd0',size*4,0,.6)}
  })
  say(late+(quiet?0:FLIGHT)+SHOW+(quiet?700:0),done)
  if(quiet){draw(g,X,Y,size,[['x',flat]]);if(!twin)sfx('coin');return ()=>timers.forEach(clearTimeout)}
  if(!twin){sfx('coin',LAUNCH);sfx('whoosh',LAUNCH+40,1.300);sfx('clang',LAUNCH+UP,1.900);sfx('coin',LAUNCH+UP+10,.8);let t=EDGE;for(let gap=78;t<FLIGHT-20;gap*=.8){sfx('tick',LAUNCH+t,.75+t/FLIGHT*.8);t+=gap}}
  say(LAUNCH+UP,()=>{dust(at.x,at.y+size*.8,'#e7c98a');ring(at.x,at.y+size*.8,'#ffe7a0',size*3,0,.4)})
  const spins=3+(twin?.5:0),sparks=[],began=performance.now()+LAUNCH;let frame,seed=twin?7:3;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  const step=now=>{
   const t=now-began;frame=requestAnimationFrame(step);if(t<0)return;g.clearRect(0,0,cw,ch)
   let y=0,r=size,pose,ghost=0
   if(t<UP){
    // It hangs in the air for a moment and nearly shows its face.
    const k=t/UP,h=k<.5?.5-Math.pow(1-2*k,1.500)*.5:.5+Math.pow(2*k-1,1.900)*.5,rise=1-Math.pow(2*h-1,2),turns=k+Math.sin(k*TAU)*.115
    y=-up*rise;r=size*(.62+k*.38+rise*.95);pose=[['x',turns*TAU*spins+Math.PI/2*k],['z',.32*Math.sin(k*3+1)*(1-k)],['y',.25*Math.sin(k*Math.PI)]];ghost=.17*(1-Math.sin(k*Math.PI)*.8)
    if(!lite()||rnd()<.4)for(let i=0;i<2;i++)sparks.push({x:X+(rnd()-.5)*r*1.300,y:Y+y+(rnd()-.5)*r,vx:(rnd()-.5)*.05,vy:.02+rnd()*.05,born:t,life:320+rnd()*420,s:1.500+rnd()*3.500})
   }else if(t<EDGE){
    // On its edge, spinning like a top.
    const k=(t-UP)/(EDGE-UP),hop=Math.abs(Math.sin(Math.min(1,k*2.200)*Math.PI))*(k<.46?1:0);y=-size*.34*hop;pose=[['y',(k*(1.750-.5*k))*TAU*1.600+Math.PI/2],['z',.1*Math.sin(k*17)*(1-k)]];ghost=.14*(1-k)
    r=size*(1-.05*hop)
   }else{
    // It loses its footing: lower and lower, faster and faster round, and still.
    const k=clamp((t-EDGE)/(FLIGHT-EDGE)),fall=smooth(clamp(k*1.080)),lean=(1-fall)*Math.PI/2,round=.7+k*k*TAU*1.500,rest=1-smooth(clamp((k-.55)/.45))
    pose=[['x',flat],['z',(1-k)*.5],['x',lean*Math.cos(round*rest)],['y',lean*Math.sin(round*rest)*.9+(1-fall)*.35*Math.sin(k*26)]]
    const s=clamp((t-FLIGHT)/260);r=size*(1+.34*Math.sin(s*Math.PI)*(win?1:.4)+(win?.1*s:0))
   }
   // Its shadow stays on the board.
   const low=1-Math.min(1,-y/up);g.save();g.translate(X,Y+size*.92);g.scale(1,.24);const dark=g.createRadialGradient(0,0,0,0,0,size*(1.350-low*.3));dark.addColorStop(0,`rgba(4,1,12,${.18+low*.5})`);dark.addColorStop(1,'rgba(4,1,12,0)');g.fillStyle=dark;g.beginPath();g.arc(0,0,size*1.500,0,TAU);g.fill();g.restore()
   const after=clamp((t-FLIGHT)/160)
   if(after&&win){g.save();g.translate(X,Y);g.rotate(t*.0011);g.globalCompositeOperation='lighter';for(let i=0;i<12;i++){g.rotate(TAU/12);const beam=g.createLinearGradient(0,0,0,-size*3.200);beam.addColorStop(0,`rgba(255,214,102,${.5*after})`);beam.addColorStop(1,'rgba(255,190,60,0)');g.fillStyle=beam;g.beginPath();g.moveTo(0,0);g.lineTo(-size*(i%2?.3:.17),-size*3.200);g.lineTo(size*(i%2?.3:.17),-size*3.200);g.fill()}g.restore()}
   g.globalCompositeOperation='lighter';for(let i=sparks.length-1;i>=0;i--){const p=sparks[i],a=(t-p.born)/p.life;if(a>=1){sparks.splice(i,1);continue}const px=p.x+p.vx*(t-p.born),py=p.y+p.vy*(t-p.born),w=p.s*(1-a);g.globalAlpha=(1-a)*.9;g.fillStyle=i%3?'#ffd45a':'#fff4c8';g.fillRect(px-w/2,py-w*1.700,w,w*3.400);g.fillRect(px-w*1.700,py-w/2,w*3.400,w)}
   g.globalAlpha=1;g.globalCompositeOperation='source-over'
   if(ghost>.03&&!lite())for(const k of [2,1])draw(g,X,Y+y,r,pose.map(([a,v],i)=>i?[a,v]:[a,v-ghost*k*2]),.2)
   draw(g,X,Y+y,r,pose)
   if(after&&!win){g.save();g.beginPath();g.arc(X,Y,r,0,TAU);g.fillStyle=`rgba(12,8,38,${.3*after})`;g.fill();g.restore()}
  }
  frame=requestAnimationFrame(step)
  box.current.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0,transform:win?'scale(1.12)':'translateY(14px) scale(.94)'}],{delay:LAUNCH+FLIGHT,duration:SHOW,fill:'forwards',easing:'ease-in'})
  return ()=>{timers.forEach(clearTimeout);cancelAnimationFrame(frame)}
 },[])
 return <div className={'coin '+side} style={{left:at.x,top:at.y,'--land':(calm()?0:LAUNCH+FLIGHT)+'ms','--up':(calm()?0:LAUNCH)+'ms','--out':(calm()?0:LAUNCH+FLIGHT+SHOW*.45)+'ms'}} aria-hidden="true">
  {!twin&&!calm()&&<div className="coinDim"/>}<div className="coinBox" ref={box}><canvas ref={canvas}/></div>
  <strong>{side==='heads'?'×2':'SKIPPED'}</strong></div>
}
