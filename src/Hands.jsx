import {lite,sharp} from './lite'
import {blend3,coming,draw3,printed,real,spot as spot3,whenReal} from './hand3'
import {useLayoutEffect,useRef} from 'react'
import {calm} from './spells'
import {BACKS,emblemOf,GLOVES} from './looks'
// Gloved hands with real joints. Every finger is a chain of points, a pose is a set of chains,
// and a gesture is a list of moments: where the hand is, how it is turned and how the fingers lie.
const radii={index:[14.500,13.200,12,9.800],middle:[15,13.700,12.500,10.200],ring:[14.500,13,11.800,9.600],pinky:[12.800,11.400,10.300,8.600],thumb:[20,16.500,14.800,12]}
const pose=(index,middle,ring,pinky,thumb,grip)=>({index,middle,ring,pinky,thumb,grip})
const palmed=(...f)=>({...pose(...f,[-58,-182]),palm:true})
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
 // A finger snap is seen from the palm: thumb and middle finger squeeze, slip, and the finger slams into the palm.
 squeeze:palmed([[56,-114],[46,-172],[8,-201],[-36,-199]],[[34,-112],[16,-160],[-26,-184],[-62,-192]],[[8,-108],[-30,-140],[-47,-108],[-45,-58]],[[-14,-108],[-60,-138],[-76,-106],[-73,-68]],[[16,-36],[2,-86],[-29,-130],[-57,-164]]),
 tense:palmed([[56,-114],[50,-170],[14,-203],[-30,-206]],[[34,-112],[22,-160],[-18,-187],[-55,-200]],[[8,-108],[-30,-138],[-46,-104],[-41,-52]],[[-14,-108],[-60,-136],[-75,-104],[-70,-64]],[[16,-36],[4,-88],[-23,-135],[-49,-172]]),
 snapped:palmed([[56,-114],[44,-168],[12,-184],[-20,-160]],[[34,-112],[2,-146],[-14,-104],[-14,-48]],[[8,-108],[-30,-136],[-42,-98],[-33,-38]],[[-14,-108],[-58,-134],[-70,-102],[-62,-58]],[[16,-36],[36,-88],[60,-138],[84,-196]]),
 snap:palmed([[56,-114],[42,-170],[10,-187],[-22,-164]],[[34,-112],[1,-150],[-14,-110],[-15,-56]],[[8,-108],[-30,-138],[-42,-100],[-32,-42]],[[-14,-108],[-58,-135],[-70,-104],[-62,-62]],[[16,-36],[31,-88],[50,-140],[66,-202]])
}
// The same poses for the real hand: how it is held, how every finger is bent, and where it takes hold of things.
const deep=Object.fromEntries(Object.entries({
 open:[[0,16,0],[[8,14,8,3],[9,14,8,0],[11,15,8,-2],[14,16,10,-5]],[0,0,-8,12,12],'pinch'],
 pinch:[[-6,46,0],[[56,44,20,0],[44,50,24,0],[34,46,22,0],[26,40,20,0]],[-30,-3,-40,0,1],'pinch'],
 coin:[[-6,44,0],[[70,72,40,0],[80,84,48,0],[84,90,52,0],[86,92,54,0]],[-8,-9,-12,51,41],[-66,-84]],
 flick:[[-6,44,0],[[66,70,40,0],[80,84,48,0],[84,90,52,0],[86,92,54,0]],[-25,-15,-28,0,0],[-66,-84]],
 press:[[-4,40,0],[[14,14,8,4],[54,50,24,0],[70,80,45,0],[78,86,50,0]],[-25,-5,-40,22,14],'pinch'],
 point:[[0,20,0],[[2,6,4,0],[82,95,58,0],[84,95,58,0],[84,95,58,0]],[-20,-20,-18,35,45],'index'],
 rest:[[-10,24,0],[[22,26,14,2],[26,30,16,0],[30,32,18,-2],[34,34,20,-5]],[12,10,-14,16,16],'palm'],
 fist:[[-14,18,0],[[80,95,55,0],[82,95,58,0],[84,95,58,0],[84,95,58,0]],[-20,-20,-18,35,45],'palm'],
 chin:[[0,30,0],[[12,12,6,4],[82,95,58,0],[84,95,58,0],[84,95,58,0]],[-10,-10,10,0,0],'pinch'],
 thumb:[[0,24,0],[[80,95,55,0],[82,95,58,0],[84,95,58,0],[84,95,58,0]],[-35,-15,28,0,-8],[-60,-60]],
 drum0:[[-8,22,0],[[52,18,8,2],[10,14,8,0],[12,14,8,-2],[14,16,10,-5]],[10,10,-8,14,14],'palm'],
 drum1:[[-8,22,0],[[10,14,8,2],[52,18,8,0],[12,14,8,-2],[14,16,10,-5]],[10,10,-8,14,14],'palm'],
 drum2:[[-8,22,0],[[10,14,8,2],[10,14,8,0],[52,18,8,-2],[14,16,10,-5]],[10,10,-8,14,14],'palm'],
 drum3:[[-8,22,0],[[10,14,8,2],[10,14,8,0],[12,14,8,-2],[52,18,8,-5]],[10,10,-8,14,14],'palm'],
 squeeze:[[-6,148,0],[[34,40,20,4],[48,48,24,0],[74,84,46,0],[80,88,50,0]],[-39,-18,-53,0,1],[-24,-112]],
 tense:[[-6,148,0],[[30,36,18,4],[42,40,20,0],[74,84,46,0],[80,88,50,0]],[-38,-37,-50,0,0],[-24,-112]],
 snapped:[[-6,148,0],[[32,38,20,4],[88,86,48,0],[78,86,48,0],[82,90,50,0]],[22,14,-30,6,4],[-24,-112]],
 snap:[[-6,148,0],[[34,40,20,4],[84,80,42,0],[76,86,46,0],[82,90,50,0]],[16,8,-26,8,6],[-24,-112]]
}).map(([n,[r,f,t,grip]])=>[n,{r,f,t,grip}]))
const fingers=['pinky','ring','middle','index','thumb'],INK='#0a0418'
const W=460,H=700,OX=250,OY=300
const mix=(a,b,k)=>a+(b-a)*k
const blend=(a,b,k)=>Object.fromEntries([...fingers.map(f=>[f,a[f].map((p,i)=>[mix(p[0],b[f][i][0],k),mix(p[1],b[f][i][1],k)])]),['grip',[mix(a.grip[0],b.grip[0],k),mix(a.grip[1],b.grip[1],k)]]])
// The outline of a tapering finger: circles at the joints joined by their tangents.
function tube(path,pts,rs,grow=0,dx=0,dy=0){
 pts.forEach(([x,y],i)=>{
  const r=Math.max(.5,rs[i]+grow)
  path.moveTo(x+dx+r,y+dy);path.arc(x+dx,y+dy,r,0,7);path.closePath()
  if(!i)return
  const [a,b]=pts[i-1],q=Math.max(.5,rs[i-1]+grow),l=Math.hypot(x-a,y-b)||1,nx=-(y-b)/l,ny=(x-a)/l
  path.moveTo(a+dx-nx*q,b+dy-ny*q);path.lineTo(x+dx-nx*r,y+dy-ny*r);path.lineTo(x+dx+nx*r,y+dy+ny*r);path.lineTo(a+dx+nx*q,b+dy+ny*q);path.closePath()
 })
 return path
}
// A finger is not a pipe: it bends softly through its joints, swells at them and thins between.
function limb(pts,rs){
 const n=lite()?3:6,out=[],wide=[],at=i=>pts[Math.max(0,Math.min(pts.length-1,i))]
 for(let i=0;i<pts.length-1;i++){
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)]
  for(let k=0;k<n;k++){
   const t=k/n,u=t*t,v=u*t,q=j=>{const soft=.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*v);return mix(b[j]+(c[j]-b[j])*t,soft,.62)}
   out.push([q(0),q(1)]);wide.push(mix(rs[i],rs[i+1],t)*(1-.055*Math.sin(Math.PI*t)))
  }
 }
 out.push(pts.at(-1));wide.push(rs.at(-1));return [out,wide]
}
// The back of the hand and the wrist, and the inside of it.
const back=new Path2D('M-46 -100Q-34 -113 -20 -112Q-10 -119 2 -114Q14 -117 23 -108Q38 -106 46 -92Q52 -72 48 -44Q44 -14 36 12Q33 40 36 108H-30Q-29 46 -31 22Q-42 4 -49 -22Q-56 -58 -46 -100Z')
const inner=new Path2D('M-31 108Q-28 44 -34 20Q-52 -14 -50 -60Q-50 -100 -28 -116Q16 -134 56 -132Q74 -124 68 -98Q54 -62 50 -24Q45 6 36 24Q30 50 32 108Z')
const swipes=[new Path2D('M-66 -176Q-22 -246 72 -226Q0 -222 -50 -160Z'),new Path2D('M-76 -196Q-104 -120 -34 -44Q-74 -118 -50 -190Z')]
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),tone=(a,b,k)=>{const x=rgb(a),y=rgb(b);return `rgb(${x.map((v,i)=>Math.round(mix(v,y[i],k)))})`}
const card2=(g,x,y,look)=>{const b=BACKS[look],e=emblemOf(look),pale=b?.[3]||'#f3d5a4';g.save();g.translate(x,y);g.rotate(-.2);const card=new Path2D();card.roundRect(-46,-64,92,128,9);g.lineWidth=7;g.strokeStyle=INK;g.stroke(card);g.fillStyle=b?.[1]||'#7d1d39';g.fill(card);if(e==='bow'){g.fillStyle=pale;g.fillRect(-8,-62,16,124);g.fillRect(-44,-8,88,16)}g.lineWidth=4;g.strokeStyle='#efcf9b';g.stroke(card);g.fillStyle=pale;if(e==='flake'){g.lineCap='round';g.strokeStyle=pale;for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.stroke(new Path2D('M0 0V-26M0 -16L-7 -23M0 -16L7 -23'))}}else if(e==='bow')g.fill(new Path2D('M0 0C-14 -18 -32 -16 -30 -2C-28 10 -12 8 0 0C14 -18 32 -16 30 -2C28 10 12 8 0 0M-3 0L-14 24L0 16L14 24L3 0Z'));else{const moon=new Path2D();moon.arc(0,0,22,.6,5.300);moon.arc(9,-4,17,4.900,.9,true);g.fillStyle='#f3d5a4';g.fill(moon);}g.restore()}
const coin2=(g,x,y)=>{const ring=(ry,rx,h)=>{const q=new Path2D();q.ellipse(x,ry,rx,h,-.12,0,7);return q},c=ring(y-9,29,9.500),under=ring(y-4,29,9.500);g.lineWidth=5;g.strokeStyle=INK;g.stroke(under);g.stroke(c);g.fillStyle='#a86a0c';g.fill(under);g.fillStyle='#ffd866';g.fill(c);g.lineWidth=2;g.strokeStyle='#c98412';g.stroke(ring(y-9,20,5.800))}
// The real hand, with whatever it holds.
function paint3(g,p,prop,skin,turned,look){
 g.clearRect(0,0,W,H)
 if(prop==='card'){const [x,y]=spot3(p,'pinch');g.save();g.translate(OX,OY);card2(g,x-20,y-44,look);g.restore()}
 draw3(g,p,skin,W,H,OX,OY,turned)
 if(prop==='coin'){const [x,y]=spot3(p,'thumb');g.save();g.translate(OX,OY);coin2(g,x,y);g.restore()}
}
export function paint(g,p,prop,skin,look){
 const bare=!skin||skin==='bare'||!GLOVES[skin],[light,mid,shade,shiny,,,,trim]=GLOVES[bare?'':skin],edge=bare?'#7a3f2a':INK,rim=bare?2:3.500
 g.clearRect(0,0,W,H);g.save();g.translate(OX,OY);g.lineJoin=g.lineCap='round'
 const fill=(path,style)=>{g.fillStyle=style;g.fill(path)},line=(path,w,style=edge,alpha=1)=>{g.globalAlpha=alpha;g.lineWidth=w;g.strokeStyle=style;g.stroke(path);g.globalAlpha=1}
 const steps=lite()?3:6
 if(prop==='card'){
  card2(g,p.grip[0]+2,p.grip[1]-22,look)
 }
 // Roundness: the same shape again and again, thinner, brighter and nearer to the light.
 const round=(pts,rs)=>{for(let k=0;k<=steps;k++){const t=k/steps;fill(tube(new Path2D(),pts,rs,-t*rs[0]*.62,-t*3.400,-t*2.200),t<.55?tone(shade,mid,t/.55):tone(mid,light,(t-.55)/.45))}}
 const finger=name=>{
  const pts=p[name],rs=radii[name],[path,wide]=limb(pts,rs),shape=tube(new Path2D(),path,wide)
  fill(tube(new Path2D(),path,wide,rim),edge);g.save();g.clip(shape);round(path,wide)
  const [c,d]=[pts[2],pts[3]],l=Math.hypot(d[0]-c[0],d[1]-c[1])||1,ux=(d[0]-c[0])/l,uy=(d[1]-c[1])/l,r=rs[3]
  // Folds of the skin over the joints.
  for(const [i,folds] of [[1,p.palm?[0]:[-4,0,4]],[2,p.palm?[0]:[-2.500,2]]]){
   const [a,b,e]=[pts[i-1],pts[i],pts[i+1]],m=Math.hypot(e[0]-a[0],e[1]-a[1])||1,vx=(e[0]-a[0])/m,vy=(e[1]-a[1])/m,q=rs[i]*(p.palm?.8:.52)
   for(const o of folds){const f=new Path2D();f.moveTo(b[0]+vx*o-vy*q,b[1]+vy*o+vx*q);f.quadraticCurveTo(b[0]+vx*(o+(o<0?-2.500:2.500)),b[1]+vy*(o+(o<0?-2.500:2.500)),b[0]+vx*o+vy*q,b[1]+vy*o-vx*q);line(f,1.700,edge,bare?.34:.3)}
  }
  if(bare){
   const pad=g.createRadialGradient(d[0],d[1],1,d[0],d[1],r*1.900);pad.addColorStop(0,'#f0907866');pad.addColorStop(1,'#f0907800');fill(shape,pad)
   // A nail is only seen on a finger that points away from the wrist.
   if(!p.palm&&uy<.35){
    const turn=Math.atan2(uy,ux)+Math.PI/2;g.save();g.translate(d[0]+ux*r*.18,d[1]+uy*r*.18);g.rotate(turn)
    const nail=new Path2D();nail.roundRect(-r*.56,-r*.86,r*1.120,r*1.500,[r*.52,r*.52,r*.4,r*.4]);fill(nail,'#f9c4b4');g.save();g.clip(nail);fill(new Path2D(`M${-r} ${-r}H${r}V${-r*.5}Q0 ${-r*.78} ${-r} ${-r*.5}Z`),'#fff1ea');g.restore();line(nail,1.300,'#b56a50',.7);line(new Path2D(`M${-r*.26} ${-r*.35}V${r*.3}`),2,'#ffffff',.55);g.restore()
   }
  }else{const bx=c[0]+(d[0]-c[0])*.3,by=c[1]+(d[1]-c[1])*.3,q=rs[2]*.95,band=new Path2D();band.moveTo(bx-uy*q,by+ux*q);band.lineTo(bx+uy*q,by-ux*q);line(band,3.500,trim)}
  g.restore()
 }
 // Where a finger starts there is no line, only skin.
 const root=(f,far=1.250)=>{const [a,b]=p[f],r=radii[f][0],near=new Path2D();near.arc(a[0],a[1],r*far,0,7);g.save();g.clip(near);const [path,wide]=limb([a,b],radii[f].slice(0,2));round(path,wide);g.restore()}
 const skinned0=g.createLinearGradient(-56,-90,64,-20);skinned0.addColorStop(0,light);skinned0.addColorStop(.6,mid);skinned0.addColorStop(1,shade)
 const skin4=(x,y)=>{const k=Math.max(0,Math.min(1,((x+56)*120+(y+90)*70)/19300));return k<.6?tone(light,mid,k/.6):tone(mid,shade,(k-.6)/.4)}
 // The other end of it sinks into the palm.
 const melt=(f,size)=>{const [a,b]=p[f],r=radii[f][0],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=a[0]-(b[0]-a[0])/m*r*.75,y=a[1]-(b[1]-a[1])/m*r*.75,h=g.createRadialGradient(x,y,r*.5,x,y,r*size),c=skin4(x-26,y);h.addColorStop(0,c);h.addColorStop(.6,c);h.addColorStop(1,c.replace(')',',0)').replace('rgb','rgba'));g.save();g.clip(inner);g.fillStyle=h;g.fillRect(x-60,y-60,120,120);g.restore()}
 const body=shape=>{line(shape,rim*2);fill(shape,skinned0)}
 const soften=(path,style,top,a)=>{for(const w of lite()?[top,top*.45]:[top,top*.72,top*.46,top*.24])line(path,w,style,a)}
 const fade=()=>{g.globalCompositeOperation='destination-out';const out=g.createLinearGradient(0,34,0,98);out.addColorStop(0,'#0000');out.addColorStop(1,'#000');g.fillStyle=out;g.fillRect(-90,34,190,120);g.globalCompositeOperation='source-over'}
 const cuff=()=>{if(bare)return fade();const c=new Path2D('M-40 22Q2 34 44 20L46 44Q2 58 -41 46Z');g.globalCompositeOperation='destination-out';g.fillRect(-80,44,180,120);g.globalCompositeOperation='source-over';line(c,7);fill(c,trim);line(new Path2D('M-38 38Q2 50 44 36'),2,edge,.35)}
 if(p.palm){
  // The two fast ones leave a streak behind.
  if(p.smear>0){g.globalAlpha=p.smear*.75;for(const q of swipes){fill(q,bare?'#fff3e4':shiny);line(q,3,light)}g.globalAlpha=1}
  body(inner);g.save();g.clip(inner);soften(new Path2D('M72 -120Q56 -62 52 -22Q46 8 38 24V108'),shade,34,.16)
  if(bare){const flush=g.createRadialGradient(30,-14,4,30,-14,46);flush.addColorStop(0,'#ef8f7455');flush.addColorStop(1,'#ef8f7400');g.fillStyle=flush;g.fillRect(-90,-140,190,250)}
  for(const q of ['M46 -88Q12 -84 -36 -58','M58 -74Q26 -72 -14 -34','M54 -80Q4 -56 2 20'])line(new Path2D(q),2.200,edge,.42)
  g.restore()
  finger('index');melt('index',1.500);finger('pinky');finger('ring');finger('middle');melt('middle',1.500)
  finger('thumb');root('thumb',1.350)
  melt('thumb',1.900);const [t]=p.thumb;soften(new Path2D(`M${t[0]-25} ${t[1]-16}Q${t[0]-32} ${t[1]+20} ${t[0]-10} ${t[1]+52}`),edge,5,.12)
  cuff();g.restore();return
 }
 for(const f of fingers)finger(f)
 body(back);for(const f of fingers.slice(0,4))root(f)
 // The web between thumb and first finger, then everything under the skin.
 {const [t,u]=p.thumb,m=Math.hypot(u[0]-t[0],u[1]-t[1])||1,dx=(u[0]-t[0])/m,dy=(u[1]-t[1])/m,r=radii.thumb[0]*.9,nx=-dy,ny=dx,up=ny<0?1:-1,far=.62,q=[mix(t[0],u[0],far),mix(t[1],u[1],far)],U=[q[0]+nx*up*r,q[1]+ny*up*r],D=[q[0]-nx*up*r,q[1]-ny*up*r]
 const top=`M-53 -88Q${t[0]-14+nx*up*r*.9} ${t[1]+ny*up*r*.9} ${U[0]} ${U[1]}`,low=`Q${t[0]-nx*up*r*1.200} ${t[1]-ny*up*r*1.200} -31 20`
 const ball=new Path2D(top+`L${D[0]} ${D[1]}${low}L-20 0L-30 -80Z`),blend=g.createLinearGradient(t[0]+dx*4,t[1]+dy*4,q[0],q[1]);const at=skin4(t[0]-16,t[1]);blend.addColorStop(0,at);blend.addColorStop(.35,at);blend.addColorStop(1,at.replace(')',',0)').replace('rgb','rgba'))
 fill(ball,blend);g.save();g.clip(ball);fill(back,skinned0);g.restore();line(new Path2D(top),rim);line(new Path2D(`M${D[0]} ${D[1]}${low}`),rim)}
 g.save();g.clip(back)
 soften(new Path2D('M50 -96Q54 -60 49 -36Q44 -8 37 14Q34 44 37 108'),shade,34,.15)
 for(const [a,b,c,d] of [[-22,-84,-12,-20],[-4,-92,-2,-22],[15,-88,7,-20],[32,-76,15,-16]])soften(new Path2D(`M${a} ${b}Q${mix(a,c,.6)} ${mix(b,d,.5)} ${c} ${d}`),shade,7,.09)
 for(const [f,k] of [['index',1],['middle',1.100],['ring',1],['pinky',.85]]){const [x,y]=p[f][0],h=g.createRadialGradient(x-3,y+7,1,x,y+9,15*k);h.addColorStop(0,bare?'#ffe9d6cc':shiny+'88');h.addColorStop(.5,bare?'#f4a98a44':light+'44');h.addColorStop(1,light+'00');g.fillStyle=h;g.fillRect(x-20,y-12,40,42);line(new Path2D(`M${x-7*k} ${y+15}Q${x} ${y+20} ${x+7*k} ${y+15}`),1.500,edge,.2)}
 g.restore();cuff()
 if(prop==='coin'){
  coin2(g,p.thumb[3][0]-4,p.thumb[3][1]-6)
 }
 g.restore()
}
const ease=t=>t*t*(3-2*t),ENTER=250,LEAVE=340
// api.current(seat,moments): seat is near or far; a moment is {t,at,pose,prop,rot,act}, and side if he sits at one.
export default function Hands({api,skins,backs}){
 const wear=useRef(skins),cards=useRef(backs);wear.current=skins;cards.current=backs
 const near=useRef(),far=useRef()
 useLayoutEffect(()=>{
  let frame=0;whenReal(()=>{})
  const make=(el,turned)=>{
   const g=el.getContext('2d'),dpr=lite()?.75:sharp(1.500);el.width=W*dpr;el.height=H*dpr;g.scale(dpr,dpr)
   return {el,g,turned,acts:[],keys:[],spot:null}
  }
  const seats={near:make(near.current,false),far:make(far.current,true)}
  const home=(s,at,side)=>()=>{const p=at?.()||{x:innerWidth/2,y:innerHeight/2};return side==='left'?{x:-170,y:mix(p.y,innerHeight*.36,.4)}:side==='right'?{x:innerWidth+170,y:mix(p.y,innerHeight*.36,.4)}:s.turned?{x:mix(p.x,innerWidth*.58,.3),y:-150}:{x:mix(p.x,innerWidth*.62,.35)+60,y:innerHeight+190}}
  const off=k=>poses[k.pose].palm?k.pose:'open'
  // Gestures that touch are joined, with a trip off the table wherever there is time for one.
  function plan(s){
   const keys=[]
   s.acts.sort((a,b)=>a[0].t-b[0].t).forEach((act,i,all)=>{
    const before=keys.at(-1)
    if(!before||act[0].t-before.t>ENTER+LEAVE+150){
     if(before)keys.push({...before,t:before.t+LEAVE,at:home(s,before.at,before.side),pose:off(before),prop:null,act:null})
     keys.push({...act[0],t:act[0].t-ENTER,at:home(s,act[0].at,act[0].side),act:null})
    }
    const next=all[i+1]?.[0].t??Infinity
    keys.push(...act.filter((k,j)=>!j||k.t<next-60))
   })
   const end=keys.at(-1)
   if(end)keys.push({...end,t:end.t+LEAVE,at:home(s,end.at,end.side),pose:off(end),prop:null,act:null})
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
   const spot=s.spot={x:mix(pa.x,pb.x,k),y:mix(pa.y,pb.y,k)},A=poses[a.pose],B=poses[b.pose],turning=!A.palm!==!B.palm,shape=turning?{...(k<.5?A:B)}:blend(A,B,k)
   if(!turning)shape.palm=A.palm
   // A streak grows with the slip and is gone a moment later.
   shape.smear=b.sharp?k:a.sharp?1-(now-a.t)/130:0
   const size=Math.max(.42,Math.min(.78,innerHeight/1150,innerWidth/900))*(s.turned?.86:1),base=s.turned?Math.PI:0,face=q=>q.turn??base+(q.side==='left'?-Math.PI/2:q.side==='right'?Math.PI/2:0)+(q.rot??-.34),from=face(a),swing=Math.atan2(Math.sin(face(b)-from),Math.cos(face(b)-from)),turn=from+swing*k
   const three=real(),P=deep[a.pose],Q=deep[b.pose],solid=three&&blend3(P,Q,k),hold=q=>typeof q.grip==='string'?spot3(solid,q.grip):q.grip,u=three&&hold(P),v=three&&hold(Q)
   const [gx,gy]=three?[mix(u[0],v[0],k),mix(u[1],v[1],k)]:shape.grip,c=Math.cos(turn)*size,n=Math.sin(turn)*size
   const skin=wear.current?.[s.turned?'far':'near'],look=cards.current?.[s.turned?'far':'near'];if(three){
    // The picture is made again only when the fingers have moved. Carrying the hand around costs nothing.
    const n=lite()?7:24,step=a.pose===b.pose?0:Math.round(k*n)/n,key=[a.pose,b.pose,step,a.prop,skin,look,printed(skin)].join()
    if(key!==s.drawn){s.drawn=key;paint3(s.g,blend3(P,Q,step),a.prop,skin,s.turned,look)}
   }else if(coming())s.g.clearRect(0,0,W,H);else paint(s.g,shape,a.prop,skin,look)
   s.el.style.visibility='visible'
   s.el.style.transform=`translate(${spot.x-(gx*c-gy*n)}px,${spot.y-(gx*n+gy*c)}px) rotate(${turn}rad) scale(${size*(turning&&!three?Math.max(.08,Math.abs(Math.cos(k*Math.PI))):1)},${size}) translate(${-OX}px,${-OY}px)`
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
 useLayoutEffect(()=>{const g=ref.current.getContext('2d'),show=()=>real()?paint3(g,deep[name],null,skin,Math.abs(turn)>100):paint(g,poses[name],null,skin);if(!real()&&!coming())show();const off=whenReal(show);const late=setTimeout(()=>{if(!real())show()},4000);return ()=>{off();clearTimeout(late)}},[name,skin])
 return <span className="glove"><canvas ref={ref} width={W} height={H} style={{'--turn':turn+'deg'}}/></span>
}
