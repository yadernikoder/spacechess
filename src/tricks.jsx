// Short scenes that play over the board: a sniper's scope, and a piece kicked into somebody's face.
import {useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'
import {Piece} from './art'
import {burst,calm,ring} from './spells'
import {sfx} from './sfx'
import {pace} from './pace'
const speed=()=>pace()==='fast'?.55:1
export const AIM=1150
// The scope wanders over the board, finds its man, steadies, and then there is a bang.
export function scope(at,done){
 if(calm()){sfx('blast',0,1.6);done();return}
 const k=speed(),p=at(),d=document.createElement('div');d.className='scope'
 d.innerHTML='<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" fill="none" stroke="#0a0610" stroke-width="16"/><circle cx="100" cy="100" r="83" fill="#7dffb011" stroke="#8effc0" stroke-width="1.500"/><path d="M100 18V82M100 118V182M18 100H82M118 100H182" stroke="#0a0610" stroke-width="3"/><path d="M100 50h-8m8 0h8M100 150h-8m8 0h8M50 100v-8m0 8v8M150 100v-8m0 8v8" stroke="#0a0610" stroke-width="2"/></svg><i></i>'
 const size=Math.max(150,p.size*2.6);d.style.cssText=`left:${p.x-size/2}px;top:${p.y-size/2}px;width:${size}px;height:${size}px`;document.body.append(d)
 const w=innerWidth*.16,h=innerHeight*.14
 d.animate([{transform:`translate(${-w}px,${-h}px) scale(3.2)`,opacity:0},{transform:`translate(${w*.7}px,${h*.5}px) scale(1.7)`,opacity:1,offset:.32},{transform:`translate(${-w*.18}px,${h*.12}px) scale(1.15)`,offset:.6},{transform:'none',offset:.78},{transform:'none',opacity:1}],{duration:AIM*k,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'})
 d.querySelector('i').animate([{opacity:0,scale:3},{opacity:0,scale:3,offset:.62},{opacity:1,scale:1,offset:.7},{opacity:1,scale:1.2,offset:.85},{opacity:1,scale:1}],{duration:AIM*k,fill:'both'})
 sfx('slide',60*k,1.5);sfx('tick',AIM*k*.7,1.6)
 setTimeout(()=>{
  const q=at();sfx('blast',0,1.75);sfx('zap',0,.6);done()
  burst(q.x,q.y,'#ffe9a8',60,520);burst(q.x,q.y,'#ff5a3d',30,300);ring(q.x,q.y,'#fff3b8',q.size*2)
  d.animate([{transform:'translateY(-26px) scale(1.12)',opacity:1},{transform:'none',opacity:1,offset:.35},{transform:'scale(1.5)',opacity:0}],{duration:340*k,fill:'both'}).finished.finally(()=>d.remove())
 },AIM*k)
}
// He wobbles, he squeaks, he gets tiny, and pops out as something else.
export const TINY=900
export function dwindle(el){if(!el||calm())return;const k=speed();el.animate([{transform:'scale(1.25)'},{transform:'scale(1.15,.8) rotate(-9deg)',offset:.14},{transform:'scale(.8,1.08) rotate(8deg)',offset:.28},{transform:'scale(.85,.6) rotate(-10deg)',offset:.42},{transform:'scale(.45,.6) rotate(9deg)',offset:.56},{transform:'scale(.12)',offset:.74},{transform:'scale(1.22)',offset:.9},{transform:'none'}],{duration:TINY*k,easing:'ease-in-out'})}
export function squeak(){const k=speed();[1.9,2.3,2.8].forEach((r,i)=>sfx('slide',i*170*k,r));sfx('flip',TINY*k*.78,1.7)}
// Pieces that leave the board and hit something else on the screen. Only for the eyes.
export default function Flyers({api}){
 const [list,set]=useState([]),n=useRef(0)
 useImperativeHandle(api,()=>({kick:v=>{if(!calm())set(l=>[...l,{key:++n.current,...v}])}}),[])
 return list.map(({key,...v})=><Kicked key={key} {...v} end={()=>set(l=>l.filter(x=>x.key!==key))}/>)
}
function Kicked({piece,from,target,end}){
 const ref=useRef()
 useLayoutEffect(()=>{
  const el=document.querySelector(target),k=speed();if(!el){end();return}
  const r=el.getBoundingClientRect(),x=r.left+r.width/2-from.x,y=r.top+r.height/2-from.y
  const a=ref.current.animate([{transform:'none'},{transform:`translate(${x*.55}px,${y*.55-innerHeight*.16}px) rotate(520deg) scale(1.9)`,offset:.6},{transform:`translate(${x}px,${y}px) rotate(900deg) scale(1.2)`}],{duration:620*k,easing:'cubic-bezier(.3,.6,.7,1)',fill:'both'})
  a.finished.then(()=>{
   sfx('slam',0,1.3);burst(r.left+r.width/2,r.top+r.height/2,'#ffe08a',40,320)
   el.animate([{translate:'0 0',rotate:'0deg',scale:1},{translate:'9px -12px',rotate:'16deg',scale:'1.12 .82'},{translate:'-7px 4px',rotate:'-11deg'},{translate:'4px 0',rotate:'6deg'},{translate:'0 0',rotate:'0deg',scale:1}],{duration:560*k,easing:'ease-out'})
   ref.current?.animate([{transform:`translate(${x}px,${y}px) rotate(900deg) scale(1.2)`,opacity:1},{transform:`translate(${x+40}px,${y+innerHeight*.3}px) rotate(1300deg) scale(.7)`,opacity:0}],{duration:620*k,easing:'ease-in',fill:'both'}).finished.finally(end)
  }).catch(end)
 },[])
 const s=Math.max(44,from.size*.9)
 return <div className="kicked" ref={ref} style={{left:from.x-s/2,top:from.y-s/2,width:s,height:s}} aria-hidden="true"><Piece p={piece}/></div>
}
