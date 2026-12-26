import {onPace} from './pace'
import {useLayoutEffect,useRef} from 'react'
import {Face,Back,hues} from './Card'
import {flame,ring,burst,stream} from './spells'
const W=96,H=134
let field
// Lower values burn first: noise plus a climb from the bottom edge.
function noise(){
 if(field)return field
 field=new Float32Array(W*H)
 const layer=(step,gain)=>{
  const w=Math.ceil(W/step)+2,h=Math.ceil(H/step)+2,g=Float32Array.from({length:w*h},()=>Math.random())
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const u=x/step,v=y/step,i=u|0,j=v|0,a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),k=j*w+i
   field[y*W+x]+=gain*((g[k]*(1-s)+g[k+1]*s)*(1-t)+(g[k+w]*(1-s)+g[k+w+1]*s)*t)
  }
 }
 layer(30,.5);layer(13,.28);layer(5,.14)
 let min=9,max=-9
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x;field[i]+=(1-y/H)*.75+Math.abs(x/W-.5)*-.3
  min=Math.min(min,field[i]);max=Math.max(max,field[i])
 }
 for(let i=0;i<field.length;i++)field[i]=(field[i]-min)/(max-min)
 return field
}
// A card glides in, the fingers snap, and three tenths of a second later it goes up in flames.
export let GLIDE,SNAP,FLY,BURN
onPace(k=>{GLIDE=380*k;SNAP=300*k;FLY=GLIDE+45*k+SNAP;BURN=760*k})
export default function Cast({skin,id,color,from,to,down,done,delay=0,shift=0,small}){
 const box=useRef(),flip=useRef(),face=useRef(),edge=useRef()
 useLayoutEffect(()=>{
  const map=noise(),hue=hues[id]||'#cdb7ff',el=box.current,w=el.offsetWidth,h=el.offsetHeight
  const target=to||{x:from.x,y:from.y-h*.42,scale:1.12}
  const cx=Math.min(innerWidth-w*.6,Math.max(w*.6,target.x+shift*w)),cy=Math.max(h*.62,to?target.y-h*.36:target.y)
  const place=(x,y,s,r)=>`translate(${x-w/2}px,${y-h/2}px) rotate(${r}deg) scale(${s})`
  const fly=el.animate(small?[{transform:place(from.x,from.y,small,0)},{transform:place(cx,cy+(from.y<innerHeight/2?h*.35:0),.8,-4)}]:[
   {transform:place(from.x,from.y,from.scale||1,from.tilt||0),easing:'cubic-bezier(.3,0,.2,1)'},
   {transform:place((from.x+cx)/2,Math.min(from.y,cy)-20,1.28,-5),offset:.62,easing:'cubic-bezier(.5,0,1,.6)'},
   {transform:place(cx,cy,1,0)}],{duration:GLIDE,delay,fill:'both'})
  if(down)flip.current.animate([{transform:'rotateY(180deg)'},{transform:'rotateY(0)'}],{duration:GLIDE*.9,delay,fill:'both',easing:'ease-out'})
  const mask=document.createElement('canvas');mask.width=W;mask.height=H
  const mc=mask.getContext('2d'),ec=edge.current.getContext('2d')
  const mi=mc.createImageData(W,H),ei=ec.createImageData(W,H)
  let frame,stamped=false,begin=performance.now()+delay
  function step(now){
   const t=now-begin-FLY
   frame=requestAnimationFrame(step)
   if(t<0)return
   if(!stamped){stamped=true;if(to){ring(to.x,to.y,hue,to.size*1.7);burst(to.x,to.y,hue,16,200)}}
   const p=Math.min(1,t/BURN),cut=p*1.16-.1,rim=[]
   for(let i=0;i<map.length;i++){
    const d=map[i]-cut,j=i*4
    mi.data[j+3]=d<0?0:255
    let r=0,g=0,b=0,a=0
    if(d>=0&&d<.17){
     if(d<.022){r=255;g=246;b=196;a=255;if(Math.random()<.02)rim.push(i)}
     else if(d<.055){r=255;g=158;b=42;a=255}
     else if(d<.085){r=214;g=54;b=14;a=230}
     else{r=22;g=8;b=14;a=225*(1-(d-.085)/.085)}
    }
    ei.data[j]=r;ei.data[j+1]=g;ei.data[j+2]=b;ei.data[j+3]=a
   }
   mc.putImageData(mi,0,0);ec.putImageData(ei,0,0)
   const url=`url(${mask.toDataURL()})`
   face.current.style.maskImage=url;face.current.style.webkitMaskImage=url
   for(const i of rim.slice(0,9))flame(cx-w/2+(i%W)/W*w,cy-h/2+(i/W|0)/H*h,w/150)
   if(p===1){cancelAnimationFrame(frame);el.style.visibility='hidden'}
  }
  frame=requestAnimationFrame(step)
  if(to)stream([cx,cy,w*.4,h*.4],[to.x,to.y],hue,44,delay+FLY+BURN*.4)
  const end=setTimeout(done,delay+FLY+BURN+60)
  return ()=>{cancelAnimationFrame(frame);clearTimeout(end);fly.cancel()}
 },[])
 return <div className="cast card" ref={box} aria-hidden="true" style={skin}><div className="cFlip" ref={flip}>
  <div className="cBurn"><div ref={face} className="cMask">{id<0?<div className="cMystery"><Back/></div>:<Face id={id} color={color}/>}</div><canvas ref={edge} width={W} height={H}/></div><Back/></div></div>
}
