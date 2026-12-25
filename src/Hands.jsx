import {useLayoutEffect,useRef} from 'react'
import {calm} from './spells'
import {GLOVES} from './looks'
// Gloved hands with real joints. Every finger is a chain of points, a pose is a set of chains,
// and a gesture is a list of moments: where the hand is, how it is turned and how the fingers lie.
const radii={index:[16,15,13.500,11.500],middle:[16.500,15.500,14,12],ring:[16,15,13.500,11.500],pinky:[14.500,13,12,10],thumb:[21,18,15.500,13]}
const pose=(index,middle,ring,pinky,thumb,grip)=>({index,middle,ring,pinky,thumb,grip})
export const poses={
 open:pose([[-33,-98],[-45,-140],[-51,-169],[-54,-192]],[[-11,-105],[-14,-153],[-15,-186],[-14,-211]],[[13,-102],[21,-146],[26,-176],[29,-199]],[[34,-90],[50,-122],[60,-144],[67,-162]],[[-30,-40],[-67,-66],[-90,-92],[-104,-116]],[-80,-160]),
 pinch:pose([[-33,-98],[-62,-134],[-84,-150],[-101,-146]],[[-11,-105],[-25,-148],[-48,-168],[-70,-166]],[[13,-102],[14,-142],[-3,-162],[-22,-164]],[[34,-90],[43,-122],[36,-142],[21,-150]],[[-30,-40],[-70,-60],[-97,-86],[-106,-116]],[-130,-146]),
 coin:pose([[-33,-98],[-66,-120],[-92,-112],[-98,-90]],[[-11,-105],[-32,-134],[-58,-130],[-68,-108]],[[13,-102],[4,-130],[-18,-130],[-30,-112]],[[34,-90],[32,-114],[16,-118],[2,-106]],[[-30,-40],[-68,-54],[-98,-74],[-112,-100]],[-114,-124]),
 flick:pose([[-33,-98],[-64,-116],[-86,-102],[-86,-80]],[[-11,-105],[-32,-134],[-58,-130],[-68,-108]],[[13,-102],[4,-130],[-18,-130],[-30,-112]],[[34,-90],[32,-114],[16,-118],[2,-106]],[[-30,-40],[-72,-66],[-94,-108],[-100,-152]],[-114,-124]),
 press:pose([[-33,-98],[-52,-144],[-60,-174],[-62,-198]],[[-11,-105],[-36,-150],[-66,-164],[-92,-150]],[[13,-102],[10,-134],[-10,-146],[-30,-138]],[[34,-90],[36,-117],[22,-130],[5,-126]],[[-30,-40],[-70,-64],[-94,-98],[-98,-134]],[-96,-142]),
 point:pose([[-33,-98],[-40,-146],[-43,-182],[-45,-212]],[[-11,-105],[-32,-134],[-52,-128],[-58,-106]],[[13,-102],[6,-132],[-14,-132],[-26,-114]],[[34,-90],[34,-116],[18,-120],[4,-108]],[[-30,-40],[-62,-68],[-66,-96],[-46,-112]],[-45,-212]),
 rest:pose([[-33,-98],[-42,-128],[-46,-150],[-44,-168]],[[-11,-105],[-13,-140],[-12,-163],[-8,-181]],[[13,-102],[17,-134],[19,-156],[20,-172]],[[34,-90],[42,-114],[45,-131],[44,-144]],[[-30,-40],[-60,-62],[-70,-88],[-68,-112]],[0,-120]),
 fist:pose([[-33,-98],[-48,-122],[-52,-108],[-46,-88]],[[-11,-105],[-20,-132],[-26,-116],[-22,-94]],[[13,-102],[12,-130],[4,-114],[4,-94]],[[34,-90],[40,-116],[32,-104],[28,-86]],[[-30,-40],[-58,-62],[-46,-84],[-22,-82]],[0,-120]),
 chin:pose([[-33,-98],[-66,-120],[-98,-134],[-128,-142]],[[-11,-105],[-32,-134],[-52,-128],[-58,-106]],[[13,-102],[6,-132],[-14,-132],[-26,-114]],[[34,-90],[34,-116],[18,-120],[4,-108]],[[-30,-40],[-74,-50],[-108,-62],[-136,-80]],[-110,-120]),
 thumb:pose([[-33,-98],[-60,-120],[-78,-108],[-76,-86]],[[-11,-105],[-32,-134],[-52,-128],[-58,-106]],[[13,-102],[6,-132],[-14,-132],[-26,-114]],[[34,-90],[34,-116],[18,-120],[4,-108]],[[-30,-40],[-72,-42],[-106,-46],[-138,-48]],[-60,-80]),
 drum0:pose([[-33,-98],[-43,-124],[-50,-142],[-54,-156]],[[-11,-105],[-13,-153],[-14,-186],[-15,-211]],[[13,-102],[21,-146],[26,-175],[29,-198]],[[34,-90],[50,-124],[61,-146],[67,-164]],[[-30,-40],[-67,-58],[-92,-78],[-110,-96]],[0,-140]),
 drum1:pose([[-33,-98],[-43,-141],[-50,-170],[-54,-192]],[[-11,-105],[-13,-135],[-14,-155],[-15,-170]],[[13,-102],[21,-146],[26,-175],[29,-198]],[[34,-90],[50,-124],[61,-146],[67,-164]],[[-30,-40],[-67,-58],[-92,-78],[-110,-96]],[0,-140]),
 drum2:pose([[-33,-98],[-43,-141],[-50,-170],[-54,-192]],[[-11,-105],[-13,-153],[-14,-186],[-15,-211]],[[13,-102],[21,-129],[26,-147],[29,-161]],[[34,-90],[50,-124],[61,-146],[67,-164]],[[-30,-40],[-67,-58],[-92,-78],[-110,-96]],[0,-140]),
 drum3:pose([[-33,-98],[-43,-141],[-50,-170],[-54,-192]],[[-11,-105],[-13,-153],[-14,-186],[-15,-211]],[[13,-102],[21,-146],[26,-175],[29,-198]],[[34,-90],[50,-111],[61,-125],[67,-135]],[[-30,-40],[-67,-58],[-92,-78],[-110,-96]],[0,-140]),
 snap:pose([[-33,-98],[-66,-136],[-92,-160],[-113,-178]],[[-11,-105],[-30,-128],[-44,-108],[-42,-84]],[[13,-102],[4,-128],[-14,-122],[-22,-102]],[[34,-90],[36,-117],[22,-130],[5,-126]],[[-30,-40],[-74,-54],[-106,-68],[-132,-84]],[-96,-142])
}
const fingers=['pinky','ring','middle','index','thumb'],INK='#0a0418'
const W=460,H=700,OX=250,OY=300
const mix=(a,b,k)=>a+(b-a)*k
const blend=(a,b,k)=>Object.fromEntries([...fingers.map(f=>[f,a[f].map((p,i)=>[mix(p[0],b[f][i][0],k),mix(p[1],b[f][i][1],k)])]),['grip',[mix(a.grip[0],b.grip[0],k),mix(a.grip[1],b.grip[1],k)]]])
// The outline of a tapering finger: circles at the joints joined by their tangents.
function tube(path,pts,rs,grow=0,dx=0,dy=0){
 pts.forEach(([x,y],i)=>{
  const r=rs[i]+grow
  path.moveTo(x+dx+r,y+dy);path.arc(x+dx,y+dy,r,0,7);path.closePath()
  if(!i)return
  const [a,b]=pts[i-1],q=rs[i-1]+grow,l=Math.hypot(x-a,y-b)||1,nx=-(y-b)/l,ny=(x-a)/l
  path.moveTo(a+dx-nx*q,b+dy-ny*q);path.lineTo(x+dx-nx*r,y+dy-ny*r);path.lineTo(x+dx+nx*r,y+dy+ny*r);path.lineTo(a+dx+nx*q,b+dy+ny*q);path.closePath()
 })
 return path
}
// Only the hand: the palm closes in a soft heel, and nothing hangs below it.
const palm=new Path2D('M-46 -92Q-34 -114 -12 -113Q14 -118 32 -104Q50 -98 53 -72Q58 -36 45 -4Q38 19 2 21Q-33 21 -43 -1Q-58 -26 -57 -56Q-55 -78 -46 -92Z')
const star=(x,y,r)=>`M${x} ${y-r}Q${x+r*.16} ${y-r*.16} ${x+r} ${y}Q${x+r*.16} ${y+r*.16} ${x} ${y+r}Q${x-r*.16} ${y+r*.16} ${x-r} ${y}Q${x-r*.16} ${y-r*.16} ${x} ${y-r}Z`
// A hand without a glove, for the film.
const BARE=['#ffdcbc','#eeb184','#c98258','#fff3e4']
export function paint(g,p,prop,skin){
 const bare=skin==='bare',[light,dark,shade,shiny,,,,trim]=bare?BARE:GLOVES[skin]||GLOVES['']
 g.clearRect(0,0,W,H);g.save();g.translate(OX,OY);g.lineJoin=g.lineCap='round'
 const fill=(path,style)=>{g.fillStyle=style;g.fill(path)},line=(path,w,style=INK)=>{g.lineWidth=w;g.strokeStyle=style;g.stroke(path)}
 const glove=g.createLinearGradient(-90,-200,60,40);glove.addColorStop(0,light);glove.addColorStop(1,dark)
 if(prop==='card'){
  g.save();g.translate(p.grip[0]+2,p.grip[1]-22);g.rotate(-.2)
  const card=new Path2D();card.roundRect(-46,-64,92,128,9);line(card,9);fill(card,'#7d1d39');g.lineWidth=4;g.strokeStyle='#efcf9b';g.stroke(card)
  const moon=new Path2D();moon.arc(0,0,22,.6,5.300);moon.arc(9,-4,17,4.900,.9,true);fill(moon,'#f3d5a4');g.restore()
 }
 const finger=name=>{
  const pts=p[name],rs=radii[name],shape=tube(new Path2D(),pts,rs)
  fill(tube(new Path2D(),pts,rs,6),INK);g.save();g.clip(shape)
  // Flat shade along one side, a hard shine along the other.
  fill(shape,shade);g.translate(-6,-3);fill(shape,glove);g.translate(6,3)
  g.restore()
  const [a,b]=[pts[1],pts[2]],shine=new Path2D();shine.moveTo(a[0]-rs[1]*.4,a[1]-rs[1]*.1);shine.lineTo(b[0]-rs[2]*.4,b[1]-rs[2]*.1);line(shine,4.500,shiny)
  const [c,d]=[pts[2],pts[3]],l=Math.hypot(d[0]-c[0],d[1]-c[1])||1,ux=(d[0]-c[0])/l,uy=(d[1]-c[1])/l,r=rs[3]
  if(bare){const nail=new Path2D();nail.ellipse(d[0]+ux*3,d[1]+uy*3,r*.62,r*.8,Math.atan2(uy,ux)+Math.PI/2,0,7);fill(nail,'#ffe9dc');line(nail,2.500,shade)}
  else{const band=new Path2D(),bx=c[0]+(d[0]-c[0])*.42,by=c[1]+(d[1]-c[1])*.42,q=rs[2]*.92;band.moveTo(bx-uy*q,by+ux*q);band.lineTo(bx+uy*q,by-ux*q);line(band,8,INK);line(band,4,trim)}
 }
 for(const f of fingers)finger(f)
 line(palm,12);for(const f of fingers.slice(0,4)){const pts=p[f],rs=radii[f];g.save();const near=new Path2D();near.arc(pts[0][0],pts[0][1],rs[0]+3,0,7);g.clip(near);fill(tube(new Path2D(),pts.slice(0,2),rs),glove);g.restore()}
 const root=new Path2D();root.arc(p.thumb[0][0]-4,p.thumb[0][1],19,0,7);fill(root,glove)
 // The palm, with a shaded edge, the thumb's muscle and the tendons.
 fill(palm,glove);g.save();g.clip(palm);fill(new Path2D('M70 -120V60H-60Q14 26 36 -30Q46 -74 30 -120Z'),shade);g.globalAlpha=.5;line(new Path2D('M-48 -36Q-20 -30 -24 4'),5,shade);g.globalAlpha=1;g.restore()
 line(new Path2D('M-27 -86L-21 -58M-1 -92L0 -60M24 -86L18 -60'),4,shade);line(new Path2D('M-45 -66Q-49 -40 -42 -14'),4,shiny)
 if(!bare){fill(new Path2D(star(-2,-30,20)),INK);fill(new Path2D(star(-2,-30,14)),trim)}
 if(prop==='coin'){
  const [x,y]=p.thumb[3],c=new Path2D();c.ellipse(x-4,y-17,31,10,-.12,0,7);const rim=new Path2D();rim.ellipse(x-4,y-11,31,10,-.12,0,7)
  line(rim,8);line(c,8);fill(rim,'#a86a0c');fill(c,'#ffd866');const inner=new Path2D();inner.ellipse(x-4,y-17,21,6,-.12,0,7);line(inner,2.500,'#c98412')
 }
 g.restore()
}
const ease=t=>t*t*(3-2*t),ENTER=250,LEAVE=340
// api.current(seat,moments): seat is near or far; a moment is {t,at,pose,prop,rot,act}.
export default function Hands({api,skins}){
 const wear=useRef(skins);wear.current=skins
 const near=useRef(),far=useRef()
 useLayoutEffect(()=>{
  let frame=0
  const make=(el,turned)=>{
   const g=el.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2);el.width=W*dpr;el.height=H*dpr;g.scale(dpr,dpr)
   return {el,g,turned,acts:[],keys:[],spot:null}
  }
  const seats={near:make(near.current,false),far:make(far.current,true)}
  const home=(s,at)=>()=>{const p=at?.()||{x:innerWidth/2,y:innerHeight/2};return s.turned?{x:mix(p.x,innerWidth*.58,.3),y:-150}:{x:mix(p.x,innerWidth*.62,.35)+60,y:innerHeight+190}}
  // Gestures that touch are joined, with a trip off the table wherever there is time for one.
  function plan(s){
   const keys=[]
   s.acts.sort((a,b)=>a[0].t-b[0].t).forEach((act,i,all)=>{
    const before=keys.at(-1)
    if(!before||act[0].t-before.t>ENTER+LEAVE+150){
     if(before)keys.push({...before,t:before.t+LEAVE,at:home(s,before.at),pose:'open',prop:null,act:null})
     keys.push({...act[0],t:act[0].t-ENTER,at:home(s,act[0].at),act:null})
    }
    const next=all[i+1]?.[0].t??Infinity
    keys.push(...act.filter((k,j)=>!j||k.t<next-60))
   })
   const end=keys.at(-1)
   if(end)keys.push({...end,t:end.t+LEAVE,at:home(s,end.at),pose:'open',prop:null,act:null})
   s.keys=keys
  }
  function draw(s,now){
   const {keys}=s
   while(keys.length>1&&keys[1].t<=now){keys.shift();if(!keys[0].done){keys[0].done=true;keys[0].act?.()}}
   if(keys.length<2){s.el.style.visibility='hidden';s.keys=[];s.acts=[];s.spot=null;return false}
   const [a,b]=keys
   if(now<a.t)return true
   const k=ease(Math.min(1,(now-a.t)/Math.max(1,b.t-a.t))),pa=a.at()||a.seen||s.spot,pb=b.at()||b.seen||pa
   if(!pa||!pb)return true
   a.seen=pa;b.seen=pb
   const spot=s.spot={x:mix(pa.x,pb.x,k),y:mix(pa.y,pb.y,k)},shape=blend(poses[a.pose],poses[b.pose],b.sharp?Math.min(1,k*2.500):k)
   const size=Math.max(.42,Math.min(.78,innerHeight/1150,innerWidth/900))*(s.turned?.86:1),base=s.turned?Math.PI:0,face=q=>q.turn??base+(q.rot??-.34),from=face(a),swing=Math.atan2(Math.sin(face(b)-from),Math.cos(face(b)-from)),turn=from+swing*k
   const [gx,gy]=shape.grip,c=Math.cos(turn)*size,n=Math.sin(turn)*size
   paint(s.g,shape,a.prop,wear.current?.[s.turned?'far':'near'])
   s.el.style.visibility='visible'
   s.el.style.transform=`translate(${spot.x-(gx*c-gy*n)}px,${spot.y-(gx*n+gy*c)}px) rotate(${turn}rad) scale(${size}) translate(${-OX}px,${-OY}px)`
   return true
  }
  const tick=now=>{frame=0;const a=draw(seats.near,now),b=draw(seats.far,now);if(a||b)frame=requestAnimationFrame(tick)}
  // A held pose ends as soon as the hand has anything else to do.
  api.current=(seat,moments,hold)=>{
   if(calm()||document.hidden)return
   const s=seats[seat],now=performance.now(),act=moments.map(k=>({...k,t:now+k.t})),flying=s.keys.length>1&&s.keys[0].t<=now&&s.spot
   s.acts=s.acts.filter(a=>!a.hold).map(a=>a.filter(k=>k.t>now&&!k.done)).filter(a=>a.length)
   act.hold=hold;s.acts.push(act);plan(s)
   // Caught in the middle of something: carry on from right here.
   if(flying){const here={...s.spot},first=s.keys.findIndex(k=>k.t>now);s.keys=[{t:now,at:()=>here,pose:'open'},...s.keys.slice(Math.max(0,first))]}
   if(!frame)frame=requestAnimationFrame(tick)
  }
  return ()=>{cancelAnimationFrame(frame);api.current=null}
 },[])
 return <div className="hands" aria-hidden="true"><canvas ref={far}/><canvas ref={near}/></div>
}
// A small picture of a gesture, for buttons.
export function Glove({name,turn=0,skin}){
 const ref=useRef()
 useLayoutEffect(()=>paint(ref.current.getContext('2d'),poses[name],null,skin),[name,skin])
 return <span className="glove"><canvas ref={ref} width={W} height={H} style={{'--turn':turn+'deg'}}/></span>
}
