import {useEffect,useRef} from 'react'

export function Fire(){
 const ref=useRef()
 useEffect(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const canvas=ref.current,c=canvas.getContext('2d'),begin=performance.now()
 let frame,seed=139
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const sparks=Array.from({length:125},()=>({a:rand()*Math.PI*2,v:2+rand()*8,size:.008+.028*rand(),delay:rand()*.19,life:.7+rand()*1.6}))
 const clouds=sparks.slice(0,26)
 const sprites=new Map()
 function glow(x,y,r,stops){
 const key=stops[0]
 let sprite=sprites.get(key)
 if(!sprite){
 sprite=document.createElement('canvas')
 sprite.width=sprite.height=128
 const g=sprite.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64)
 stops.forEach((s,i)=>grad.addColorStop(i/(stops.length-1),s))
 g.fillStyle=grad;g.fillRect(0,0,128,128);sprites.set(key,sprite)
 }
 c.drawImage(sprite,x-r,y-r,2*r,2*r)
 }
 let rect
 function render(stamp){
 const t=(stamp-begin)/1000-.32
 if(t>2.5){c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);return}
 frame=requestAnimationFrame(render)
 if(t<0)return
 const scale=Math.min(1,1024/Math.max(innerWidth,innerHeight))
 const width=Math.round(innerWidth*scale),height=Math.round(innerHeight*scale)
 if(!rect||canvas.width!==width||canvas.height!==height){
 canvas.width=width;canvas.height=height
 rect=canvas.parentElement.getBoundingClientRect()
 }
 const u=rect.width
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,innerWidth+1,innerHeight+1)
 c.translate(rect.left+u/2,rect.top+u/2);c.scale(u,u)
 c.globalCompositeOperation='source-over'
 for(const p of clouds){
 const z=t-p.delay
 if(z<=0||z>1.85)continue
 const d=(1-Math.exp(-z*4))*(p.v*.32)
 c.globalAlpha=Math.min(1,z*12)*Math.max(0,1-z/1.85)
 glow(Math.cos(p.a)*d,Math.sin(p.a)*d-z*.6,.3+.85*z,['#251426cc','#462125aa','#3d112000'])
 }
 c.globalCompositeOperation='lighter'
 for(let k=0;k<2;k++){
 const z=t-k*.14
 if(z<0||z>.96)continue
 c.globalAlpha=(1-z)**2;c.beginPath();c.arc(0,0,.25+z*10,0,Math.PI*2)
 c.strokeStyle=k?'#ff842a':'#fff2b8';c.lineWidth=.015+.16*(1-z)**4;c.stroke()
 }
 for(const p of clouds){
 const z=t-p.delay
 if(z<=0||z>1.14)continue
 const d=(1-Math.exp(-z*5))*p.v*.23
 c.globalAlpha=(1-z/1.14)**2
 glow(Math.cos(p.a)*d,Math.sin(p.a)*d-z*.45,.2+p.size*23+z*.3,['#ffdd85','#ff7213','#ff280080','#ff370000'])
 }
 if(t<1){
 c.globalAlpha=(1-t)**3
 glow(0,0,1+t*9,['#fffde6','#ff8f35','#ff3c0011','#ff400000'])
 c.save();c.scale(7,.14);glow(0,0,1.7,['#fff','#ffbd56aa','#ffcc3300']);c.restore()
 }
 for(const p of sparks){
 const z=t-p.delay
 if(z<0||z>p.life)continue
 const d=p.v*(1-Math.exp(-z*2.6)),tail=Math.min(d,.06+1.05*Math.exp(-z*6))
 const x=Math.cos(p.a),y=Math.sin(p.a),fall=z*z*2.9
 c.globalAlpha=1-z/p.life
 c.beginPath();c.moveTo(x*(d-tail),y*(d-tail)+fall-z*.13);c.lineTo(x*d,y*d+fall)
 c.strokeStyle=z<.36?'#fff7be':'#ff8b32';c.lineWidth=p.size;c.stroke()
 }
 }
 frame=requestAnimationFrame(render)
 return()=>cancelAnimationFrame(frame)
 },[])
 return <canvas className="fire" ref={ref}/>
}
