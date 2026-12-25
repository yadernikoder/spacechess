import {useEffect,useLayoutEffect,useRef} from 'react'
import {createPortal} from 'react-dom'
import {icons} from './round'
import {paint,poses} from './Hands'
import {paths} from './art'
import {EYES} from './Crop'
import {anthem,sfx} from './sfx'
import {lang,say} from './lang'
// The winner's own film: a man in a suit who wears the winner's picture for a head. Drawn from scratch on every frame.
const B=60/128,CUTS=[0,4,6,8,13,15,21,26,30,39].map(b=>b*B),END=CUTS[9]
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t)},out=t=>1-(1-clamp(t))**3,mix=(a,b,k)=>a+(b-a)*k,rnd=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)}
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
// Outlines of the chessmen, on a 64 by 64 grid.
const dig=n=>!n?[]:Array.isArray(n)?n.flatMap(dig):typeof n!=='object'?[]:n.type==='path'?[n.props.d]:n.type==='circle'?[`M${n.props.cx-n.props.r} ${n.props.cy}a${n.props.r} ${n.props.r} 0 1 0 ${n.props.r*2} 0a${n.props.r} ${n.props.r} 0 1 0 ${-n.props.r*2} 0`]:dig(n.props?.children)
const men=Object.fromEntries(Object.entries(paths).map(([k,v])=>{const p=new Path2D(dig(v).join(''));p.addPath(new Path2D('M19 48H45L50 58H14Z'));return [k,p]}))
function piece(g,t,x,y,s,turn=0,color='#0b0b0d',line='#55555c'){g.save();g.translate(x,y);g.rotate(turn);g.scale(s/64,s/64);g.translate(-32,-34);g.lineJoin='round';g.lineWidth=2.500;g.strokeStyle=line;g.stroke(men[t]);g.fillStyle=color;g.fill(men[t]);g.restore()}
// A head from a picture: once in color, once in hard black and white.
async function face(pic){
 const N=360,[c,g]=sheet(N,N),photo=String(pic||'').startsWith('data:image')
 if(photo){const i=new Image();i.src=pic;try{await i.decode();g.drawImage(i,0,0,N,N)}catch{}}
 else{g.font='300px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(pic==null?'👑':icons[Number(pic)]||icons[0],N/2,N/2+18)}
 const [m,h]=sheet(N,N);h.drawImage(c,0,0);const d=h.getImageData(0,0,N,N),p=d.data
 for(let i=0;i<p.length;i+=4){const v=clamp(((p[i]*.32+p[i+1]*.56+p[i+2]*.12)/255-.5)*1.45+.5)*255;p[i]=p[i+1]=p[i+2]=v}
 h.putImageData(d,0,0)
 // Photos are cut to an oval so that they read as a head.
 const cut=s=>{if(!photo)return s;const [o,q]=sheet(N,N);q.beginPath();q.ellipse(N/2,N*.5,N*.41,N*.49,0,0,TAU);q.clip();q.drawImage(s,0,0);return o}
 return {color:cut(c),gray:cut(m),raw:m,photo}
}
const MONO={coat:'#4b4b52',dark:'#2a2a30',shirt:'#dcdce0',tie:'#141417',shoe:'#0d0d10',hand:'#e9e9ec'},BLUE={coat:'#4d6a96',dark:'#2c4263',shirt:'#e4ecf6',tie:'#8fb0d8',shoe:'#171a22',hand:'#f2cfb4'}
// The man, feet at 0,0 and about 640 tall. The body bends at the hip.
function man(g,head,{bend=0,arms,step=36,sit=false,c=MONO,hr=88,nod=0}){
 const limb=(pts,w,col)=>{g.lineCap=g.lineJoin='round';g.lineWidth=w;g.strokeStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 if(!sit)for(const s of [-1,1]){limb([[s*24,-300],[s*(step*.8),-155],[s*step,-22]],s<0?52:54,s<0?c.dark:c.coat);g.fillStyle=c.shoe;g.beginPath();g.ellipse(s*step+s*10,-10,34,14,0,0,TAU);g.fill()}
 g.save();g.translate(0,-300);g.rotate(bend)
 const arm=(a,col,s2=1)=>{limb(a.slice(0,3),44,col);g.fillStyle=c.shirt;const [ex,ey]=a[1],[hx,hy]=a[2],an=Math.atan2(hy-ey,hx-ex);g.save();g.translate(hx,hy);g.rotate(an);g.fillRect(-6,-19,14,38);const h=PALMS[(a[3]||'rest')+(c===BLUE?1:0)];g.translate(8,0);g.rotate(Math.PI/2);g.scale(s2*.27,.27);g.drawImage(h,-250,-338);g.restore()}
 arm(arms[0],c.dark)
 g.fillStyle=c.coat;g.beginPath();g.moveTo(-94,-214);g.quadraticCurveTo(-40,-246,0,-246);g.quadraticCurveTo(40,-246,94,-214);g.quadraticCurveTo(88,-90,78,36);g.lineTo(-78,36);g.quadraticCurveTo(-88,-90,-94,-214);g.fill()
 g.fillStyle=c.shirt;g.beginPath();g.moveTo(-34,-242);g.lineTo(34,-242);g.lineTo(3,-66);g.lineTo(-3,-66);g.fill()
 g.fillStyle=c.tie;g.beginPath();g.moveTo(-11,-236);g.lineTo(11,-236);g.lineTo(7,-214);g.lineTo(15,-110);g.lineTo(0,-88);g.lineTo(-15,-110);g.lineTo(-7,-214);g.fill()
 g.fillStyle=c.dark;for(const s of [-1,1]){g.beginPath();g.moveTo(s*30,-246);g.lineTo(s*62,-226);g.lineTo(s*54,-176);g.lineTo(s*66,-164);g.lineTo(s*3,-58);g.fill()}
 g.fillRect(-74,-12,38,7);g.fillRect(36,-12,38,7);g.fillStyle=c.shoe;for(const y of [-44,-14]){g.beginPath();g.arc(8,y,5,0,TAU);g.fill()}
 if(arms[1])arm(arms[1],c.coat,-1)
 g.translate(0,-250-hr*.7);g.rotate(nod);g.drawImage(c===BLUE?head.color:head.gray,-hr,-hr,hr*2,hr*2);g.restore()
}
// Cut out of paper: a white rim round everything.
function cutout(draw,w=900,h=1100,ox=450,oy=1000,rim=8){
 const [a,g]=sheet(w,h);g.translate(ox,oy);draw(g)
 const [s,q]=sheet(w,h);q.drawImage(a,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,w,h)
 const [o,r]=sheet(w,h);for(let i=0;i<20;i++)r.drawImage(s,Math.cos(i/20*TAU)*rim,Math.sin(i/20*TAU)*rim);r.drawImage(a,0,0)
 return {c:o,ox,oy}
}
const put=(g,s,x,y,k=1,turn=0,flip=1)=>{g.save();g.translate(x,y);g.rotate(turn);g.scale(k*flip,k);g.drawImage(s.c,-s.ox,-s.oy);g.restore()}
const PALMS={}
const hand=(pose,color)=>{const [c,g]=sheet(460,700);paint(g,poses[pose],null,'bare');if(color)return c;const d=g.getImageData(0,0,460,700),p=d.data;for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=clamp(((p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255-.42)*1.500+.42)*255;const [o,q]=sheet(460,700);q.putImageData(d,0,0);return o}
const glove=pose=>({c:hand(pose),ox:250,oy:300})
function globe(){
 // Land and cloud on a strip that wraps round, later bent onto a ball.
 const [c,g]=sheet(1024,512);g.fillStyle='#1d5fae';g.fillRect(0,0,1024,512)
 const blob=(x,y,r,n,col)=>{g.fillStyle=col;for(const s of [-1024,0,1024]){g.beginPath();for(let i=0;i<=26;i++){const a=i/26*TAU,q=r*(.62+rnd(n+i%26)*.6);g[i?'lineTo':'moveTo'](x+s+Math.cos(a)*q*1.250,y+Math.sin(a)*q)}g.fill()}}
 for(let i=0;i<9;i++){const x=rnd(i)*1024,y=90+rnd(i+40)*330,r=46+rnd(i+80)*76;blob(x,y,r+7,i*31,'#3f8fd0');blob(x,y,r,i*31,i%3?'#5a9a4a':'#b59a5a')}
 g.fillStyle='#f4f8ff';g.fillRect(0,0,1024,26);g.fillRect(0,482,1024,30);g.globalAlpha=.6;for(let i=0;i<34;i++){g.fillStyle='#fff';g.beginPath();g.ellipse(rnd(i+200)*1024,40+rnd(i+300)*430,34+rnd(i+400)*70,7+rnd(i+500)*13,0,0,TAU);g.fill()}
 return c
}
function ball(g,map,x,y,r,spin){
 g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip()
 const n=Math.max(24,Math.floor(r/2.200))
 for(let i=0;i<n;i++){const a=-1+2*i/n,b=-1+2*(i+1)/n,l1=Math.asin(a)/Math.PI,l2=Math.asin(b)/Math.PI,s=((.5+l1*.5+spin)%1+1)%1*1024,w=Math.max(1,(l2-l1)*.5*1024);g.drawImage(map,s,0,Math.min(w,1024-s),512,x+a*r,y-r,(b-a)*r+1.200,r*2)}
 const h=g.createRadialGradient(x-r*.4,y-r*.4,r*.1,x,y,r*1.05);h.addColorStop(0,'#ffffff50');h.addColorStop(.5,'#0000');h.addColorStop(1,'#000006e8');g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 g.save();g.globalCompositeOperation='lighter';const a=g.createRadialGradient(x,y,r*.96,x,y,r*1.170);a.addColorStop(0,'#5aa8ff66');a.addColorStop(1,'#5aa8ff00');g.fillStyle=a;g.beginPath();g.arc(x,y,r*1.170,0,TAU);g.fill();g.restore()
}
function clock(){
 const [c,g]=sheet(1300,1300);g.translate(650,650);g.fillStyle='#ececef';g.beginPath();g.arc(0,0,640,0,TAU);g.fill();g.lineWidth=16;g.strokeStyle='#0b0b0d';for(const r of [628,440,250]){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
 g.fillStyle='#0b0b0d';g.beginPath();g.arc(0,0,244,0,TAU);g.fill();g.save();for(let i=0;i<60;i++){g.rotate(TAU/60);g.fillRect(-(i%5===4?5:2),-616,i%5===4?10:4,i%5===4?40:22)}g.restore()
 g.textAlign='center';g.textBaseline='middle';g.font='900 130px Georgia,serif';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{g.save();g.rotate(i*TAU/12);g.fillText(t,0,-516);g.restore()})
 g.strokeStyle='#ececef';for(const [x,y,r,n] of [[-70,-50,120,18],[110,70,86,14]]){g.save();g.translate(x,y);g.lineWidth=9;g.beginPath();g.arc(0,0,r*.8,0,TAU);g.stroke();for(let i=0;i<n;i++){g.rotate(TAU/n);g.fillStyle='#ececef';g.fillRect(-8,-r,16,24)}for(let i=0;i<5;i++){g.rotate(TAU/5);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r*.8);g.stroke()}g.restore()}
 return c
}
const [front,behind]=[[[[-78,-196],[-104,-84],[-92,10]],[[78,-196],[104,-84],[92,10]]],[[[-78,-196],[-128,-120],[-60,-60]],[[78,-196],[128,-120],[50,-70]]]]
async function cast(winner,loser){
 const [me,him]=await Promise.all([face(winner.pic),face(loser.pic)])
 for(const [k,n] of [['rest','rest'],['open','open'],['point','point'],['fist','fist']]){PALMS[k+0]=hand(n);PALMS[k+1]=hand(n,true)}
 const seated=cutout(g=>man(g,me,{sit:true,arms:[[[-78,-196],[-130,-90],[-70,-20]],null]}),900,1100,450,1000,0)
 return {me,him,seated,stand:cutout(g=>man(g,me,{arms:front})),fall:cutout(g=>man(g,me,{step:78,nod:-.2,arms:[[[-78,-196],[-190,-250],[-260,-330],'open'],[[78,-196],[196,-150],[270,-230],'open']]})),
  aim:cutout(g=>man(g,me,{step:26,arms:[[[-60,-196],[-86,-84],[-70,10]],[[60,-196],[126,-150],[196,-190],'point']]})),bow:cutout(g=>man(g,me,{bend:.62,nod:.35,step:30,arms:[[[-78,-196],[-120,-90],[-150,10]],[[78,-196],[104,-96],[4,-120]]]})),
  reach:cutout(g=>man(g,me,{sit:true,c:BLUE,hr:104,nod:-.05,arms:[[[-78,-196],[-126,-90],[-104,10]],null]}),900,1100,450,1000,0),
  open:glove('open'),fist:glove('fist'),map:globe(),dial:clock()}
}
const words=(w,l)=>[[.25,'ONE BOARD'],[CUTS[1],'ONE LOOK'],[CUTS[2],'NO WAY OUT'],[CUTS[3]+.2,'THE WHOLE WORLD'],[CUTS[3]+1.250,'SAW THAT MATE'],[CUTS[4],'TOO MANY GOOD MOVES'],[CUTS[5]+.1,'TICK TOCK'],[CUTS[5]+1.500,'TIME TO FALL'],[CUTS[6]+.2,'HEY'],[CUTS[6]+1.200,l],[CUTS[7]+.15,'GOOD GAME'],[CUTS[7]+1.050,'NO HARD FEELINGS'],[CUTS[8]+.2,'SOMEONE HAD TO LOSE'],[CUTS[8]+2.100,w]]
export function draw(g,W,H,t,c,names){
 // Everything is laid out round the middle, in units of a thousandth of the shorter side.
 const u=Math.min(W,H)/1000,wide=W/u/2,high=H/u/2;let k=0;while(k<8&&t>=CUTS[k+1])k++
 const s=t-CUTS[k],len=CUTS[k+1]-CUTS[k],p=s/len,beat=1-(t/B)%1
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W,H)
 const jolt=[1.1,.4,.5,.2,1.3,.4,.3,.2,.25][k]*Math.max(0,1-s*3)+(k===0&&s>1?Math.max(0,1-(s-1)*3)*1.800:0),n=Math.floor(t*30)
 g.translate(W/2+(rnd(n)-.5)*46*jolt*u,H/2+(rnd(n+9)-.5)*46*jolt*u);g.scale(u,u)
 const fill=col=>{g.fillStyle=col;g.fillRect(-wide-60,-high-60,wide*2+120,high*2+120)},text=(v,x,y,size,col,font='900',al='center')=>{g.font=`${font} ${size}px Impact,"Arial Black",sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;g.fillText(v,x,y)}
 if(k===0){
  // The desk in the dark.
  const z=1+p*.13;g.scale(z,z);fill('#111114');const l=g.createRadialGradient(0,-260,40,0,-160,760);l.addColorStop(0,'#6b6b73');l.addColorStop(1,'#0c0c0e');fill(l)
  g.fillStyle='#0a0a0c';g.fillRect(-230,-470,460,250);g.fillStyle='#8d8d95';g.fillRect(-212,-452,424,214);g.fillStyle='#d6d6da';g.fillRect(-180,-424,360,158);for(let i=0;i<10;i++){g.fillStyle='#55555c';g.fillRect(-160+(i%5)*66,-404+(i>4?64:0),50,48)}
  g.fillStyle='#1b1b1f';g.fillRect(-wide-60,150,wide*2+120,40);put(g,c.seated,0,430,1.02)
  const hit=clamp((s-.72)/.28),down=s>1?1:hit*hit*hit;g.fillStyle='#08080a';g.fillRect(-wide-60,330,wide*2+120,high);g.fillStyle='#37373d';g.fillRect(-wide-60,322,wide*2+120,12)
  const hop=i=>s>1?Math.max(0,Math.sin(clamp((s-1-i*.028)/.42)*Math.PI))*74:0
  ;['r','n','b','q','k','b','n','r'].forEach((v,i)=>piece(g,v,-392+i*112,350-hop(Math.abs(i-6)),150,s>1?hop(i)*.004*(i%2?1:-1):0,'#050506','#8b8b93'))
  const sx=78,sy=430-300*1.020-196*1.020,hx=mix(196,250,down),hy=mix(-150,268,down),ex=mix(210,196,down),ey=mix(40,60,down);sleeve(g,[[sx,sy],[ex,ey],[hx,hy]],[50,48,44],MONO.coat,MONO.shirt);put(g,c.fist,hx,hy,.56,Math.atan2(hy-ey,hx-ex)+Math.PI/2)
 }
 if(k===1){
  // Closer.
  const z=mix(3.300,4.300,ease(p)),ex=(EYES[1][0]-.5)*360,ey=(EYES[1][1]-.5)*360;fill('#1c1c20');g.save();g.scale(z,z);g.translate(-ex*mix(.35,.8,p),-ey*mix(.4,.9,p));g.drawImage(c.me.raw,-180,-180,360,360);g.restore()
  const v=g.createRadialGradient(0,0,240,0,0,900);v.addColorStop(0,'#0000');v.addColorStop(1,'#000e');fill(v)
 }
 if(k===2){
  // Into the eye, where the board is.
  const z=mix(1,1.900,p*p);fill('#1e1e21');g.save();g.scale(z,z);g.fillStyle='#d9d9dd';g.beginPath();g.ellipse(0,0,720,430,0,0,TAU);g.fill();g.save();g.beginPath();g.arc(0,0,355,0,TAU);g.clip();g.fillStyle='#3d3d43';g.fillRect(-360,-360,720,720)
  for(let i=0;i<220;i++){const a=i/220*TAU+rnd(i)*.02,r=170+rnd(i+7)*170;g.strokeStyle=`rgba(${i%3?210:20},${i%3?210:20},${i%3?216:24},${.2+rnd(i+3)*.5})`;g.lineWidth=2+rnd(i+5)*4;g.beginPath();g.moveTo(Math.cos(a)*140,Math.sin(a)*140);g.lineTo(Math.cos(a)*r,Math.sin(a)*r);g.stroke()}
  g.lineWidth=46;g.strokeStyle='#0c0c0e';g.beginPath();g.arc(0,0,350,0,TAU);g.stroke();const pr=150+Math.sin(s*9)*7;g.fillStyle='#000';g.beginPath();g.arc(0,0,pr,0,TAU);g.fill();g.beginPath();g.arc(0,0,pr*.88,0,TAU);g.clip();g.globalAlpha=.75;for(let i=0;i<64;i++)if((i+(i>>3))%2){g.fillStyle='#8e8e96';g.fillRect(-112+(i%8)*28,-112+(i>>3)*28,28,28)}piece(g,'k',0,10,170,0,'#f2f2f4','#000');g.restore()
  g.fillStyle='#ffffffd8';g.beginPath();g.ellipse(130,-150,52,74,.5,0,TAU);g.fill()
  // Lids
  const lid=Math.max(0,1-s*5)*430;g.fillStyle='#29292d';g.beginPath();g.rect(-1200,-1200,2400,2400);g.ellipse(0,0,640,Math.max(4,350-lid),0,0,TAU,true);g.fill();for(let i=0;i<17;i++){const a=-Math.PI*(.12+i/16*.76);g.strokeStyle='#050506';g.lineWidth=11;g.beginPath();g.moveTo(Math.cos(a)*640,Math.sin(a)*(350-lid));g.quadraticCurveTo(Math.cos(a)*690,Math.sin(a)*(430-lid),Math.cos(a)*740+18,Math.sin(a)*(500-lid));g.stroke()}g.restore()
 }
 if(k===3){
  // The world, then the hands it lies in.
  fill('#020205');for(let i=0;i<190;i++){const d=.4+rnd(i+60)*1.700,x=((rnd(i)*2-1)*wide*1.200+s*26*d+wide*3)%(wide*2.400)-wide*1.200,y=(rnd(i+500)*2-1)*high;g.fillStyle='#fff';g.globalAlpha=.35+rnd(i+90)*.65;g.beginPath();g.arc(x,y,i%19?1.200+rnd(i+30)*2.200:6,0,TAU);g.fill()}g.globalAlpha=1
  const o=out((s-1.050)/.45);if(o>0){g.globalAlpha=o*.5;for(let col=-3;col<=3;col++)if(col)for(let r=-9;r<=9;r++)text('CHECKMATE',col*300,r*66+((s*90*(col%2?1:-1))%66),50,'#6b6b75');g.globalAlpha=o;const y=mix(120,0,o);g.save();g.beginPath();g.rect(-400,-2000,800,1990);g.restore();g.drawImage(c.me.gray,-150,-474+y,300,300);put(g,c.open,-205,-60+y,.78,.62);put(g,c.open,205,-60+y,.78,-.62,-1);g.globalAlpha=1}
  ball(g,c.map,0,mix(0,96,o),mix(120,235,out(s/1.100))+Math.sin(s*3)*4,-s*.16)
  if(o>0){put(g,c.open,-250,310+mix(200,0,o),.72,.95);put(g,c.open,250,310+mix(200,0,o),.72,-.95,-1)}
 }
 if(k===4){
  // Everything at once.
  fill('#c9c9cd');const m=Math.floor(s/.11),pull=Math.max(0,1-(s%.11)/.11);for(let i=7;i>=0;i--){g.globalAlpha=i?.17:.85;g.save();g.translate((rnd(m)-.5)*160,i*34*(m%2?1:-1)*(.4+pull));g.rotate((rnd(m+4)-.5)*.3);const z=2.500+rnd(m+2)*1.500;g.drawImage(m%3===2?c.him.raw:c.me.raw,-180*z,-180*z,360*z,360*z);g.restore()}
  g.globalAlpha=.55;g.save();g.rotate(-.22+m*.03);for(let i=0;i<48;i++){const x=-560+(i%8)*140,y=-420+(i>>3)*140;if((i+(i>>3))%2){g.fillStyle='#17171a';g.fillRect(x,y,140,140)}if(rnd(i+m*7)>.72)piece(g,'pnbrqk'[Math.floor(rnd(i+m)*6)],x+70,y+70,120,0,rnd(i)>.5?'#f4f4f6':'#0a0a0c','#77777e')}g.restore();g.globalAlpha=1
  names.moves.forEach((v,i)=>text(v,(i%2?1:-1)*(330+rnd(i)*120),-420+i*92+(m%2)*10,62,'#0b0b0d'))
 }
 if(k===5){
  // The clock lets go of him.
  const f=clamp((s-1.400)/(len-1.400)),drop=s>1.400;fill(drop?'#dcdce0':'#0a0a0c');g.save();if(drop)g.rotate(-.35);const z=drop?1.500:1.080;g.save();g.rotate(s*(drop?.5:.16));g.scale(z,z);g.drawImage(c.dial,-650,-650);g.restore();for(const [a,l,w] of [[s*2.400,330,24],[s*.5+2,220,34]]){g.save();g.rotate(a);g.fillStyle='#0b0b0d';g.strokeStyle='#ececef';g.lineWidth=5;g.beginPath();g.moveTo(-w/2,40);g.lineTo(0,-l*z);g.lineTo(w/2,40);g.closePath();g.fill();g.stroke();g.restore()}g.restore()
  if(!drop)put(g,c.stand,0,560+(1-out(s/.35))*700,1.220,Math.sin(s*3)*.02)
  else{for(let i=0;i<9;i++){const a=(rnd(i+20)*1.600+f*1.700+i*.21)%2.200-1.100;piece(g,'nbrqpk'[i%6],(rnd(i)*2-1)*wide*.95,a*high*1.300,130+rnd(i+3)*170,f*4*(i%2?1:-1)+i)}
   g.save();g.translate(mix(-40,30,f),mix(-60,40,ease(f)));g.rotate(-1.050+f*.5);put(g,c.fall,0,300,1.120);g.restore()}
 }
 if(k===6){
  // One points. The other is a great deal bigger, and has already lost.
  const o=ease((s-.55)/.7);fill('#050506');const l=g.createRadialGradient(300*o,0,60,260,0,900);l.addColorStop(0,`rgba(120,120,130,${.55*o})`);l.addColorStop(1,'#0000');fill(l)
  g.globalAlpha=o*.16;names.moves.concat(names.moves).forEach((v,i)=>text(v,-420+(i%5)*230,-420+Math.floor(i/5)*210,70,'#fff'));g.globalAlpha=1
  if(o>0){g.save();g.translate(mix(900,330,o),20);g.rotate(-.06);g.drawImage(c.him.gray,-330,-420,660,660);g.fillStyle='#e6e6ea';g.beginPath();g.moveTo(-190,190);g.quadraticCurveTo(0,300,200,180);g.lineTo(420,700);g.lineTo(-330,700);g.fill();g.restore()
   g.save();g.translate(mix(-900,-330,o),mix(700,372,o));g.rotate(-1.450);g.scale(1.500,1.500);g.drawImage(c.open.c,-250,-300);g.restore()}
  const z=mix(1.200,.62,o);put(g,c.aim,mix(-60,-300,o),mix(500,300,o),z,Math.sin(s*2.500)*.015)
 }
 if(k===7){
  // A bow.
  const f=out(s/.5);fill('#000');g.globalAlpha=clamp((s-.6)/.8)*.8;names.moves.forEach((v,i)=>text(v,(i%2?1:-1)*(300+rnd(i+3)*170),-430+i*104,40+rnd(i)*50,i%3?'#3b3b42':'#77777f'));for(let i=0;i<7;i++)piece(g,'qrbnkpr'[i],(i%2?1:-1)*(360+rnd(i+8)*160),-380+i*130,120,rnd(i)-.5,'#0c0c0e','#4b4b54');g.globalAlpha=1
  put(g,s<.32?c.stand:c.bow,-40,440,1.120*mix(1.060,1,f))
 }
 if(k===8){
  // The loser on the wall, the winner in front of it, in color at last.
  const o=ease((s-1.250)/.8),fx=mix(0,-60,o),fy=mix(-30,-265,o),fz=mix(1,.56,o);fill('#030304')
  g.globalAlpha=o;const rows=9;for(let r=0;r<rows;r++){const y0=230+(r/rows)**2.200*(high-190),y1=230+((r+1)/rows)**2.200*(high-190),w0=110+(y0-230)*1.500,w1=110+(y1-230)*1.500;for(let i=-9;i<9;i++)if((i+r+20)%2){g.fillStyle=`rgba(236,236,240,${.08+r/rows*.85})`;g.beginPath();g.moveTo(i*w0,y0);g.lineTo((i+1)*w0,y0);g.lineTo((i+1)*w1,y1);g.lineTo(i*w1,y1);g.fill()}}g.globalAlpha=1
  g.save();g.translate(fx,fy);g.rotate(Math.sin(s*2.200)*.02);g.scale(fz,fz);const l=g.createRadialGradient(0,0,60,0,0,520);l.addColorStop(0,'#3a3a40');l.addColorStop(1,'#08080a');g.fillStyle=l;g.fillRect(-210,-285,420,570);g.save();g.beginPath();g.rect(-210,-285,420,570);g.clip();g.fillStyle='#17171b';g.beginPath();g.moveTo(-210,285);g.quadraticCurveTo(-170,70,0,70);g.quadraticCurveTo(170,70,210,285);g.fill();g.drawImage(c.him.gray,-165,-215,330,330);piece(g,'k',120,230,120,1.450,'#0b0b0d','#9a9aa2');g.restore();g.lineWidth=16;g.strokeStyle='#d9a42c';g.strokeRect(-210,-285,420,570);g.lineWidth=3;g.strokeStyle='#fff0b0';g.strokeRect(-216,-291,432,582);g.restore()
  if(o>0){const y=mix(900,0,out((s-1.250)/.6));g.save();g.translate(0,y);put(g,c.reach,130,850+Math.sin(s*2)*8,1.750);const grow=mix(.7,1.700,ease((s-1.500)/1.900)),hx=mix(330,400,grow-.7),hy=mix(190,60,grow-.7)+Math.sin(s*2.200)*8;sleeve(g,[[262,-20+Math.sin(s*2)*8],[430,330],[hx-4,hy+26*grow]],[84,120*grow,104*grow],BLUE.coat,BLUE.coat);g.translate(hx,hy);g.rotate(.1+Math.sin(s*2.600)*.04);g.scale(grow,grow);g.drawImage(c.hand,-250,-300);g.restore()}
 }
 // White on every cut, grain and scratches over all of it.
 const f=Math.max(0,1-s*7);if(f&&k){g.globalAlpha=f*.9;fill(k===7?'#000':'#fff')}
 g.globalAlpha=.06+beat*.03;for(let i=0;i<150;i++){g.fillStyle=i%2?'#fff':'#000';g.fillRect((rnd(i+n*3)*2-1)*wide,(rnd(i*2+n*5)*2-1)*high,4,4)}
 if(k!==3&&k!==8){g.globalAlpha=.35;g.fillStyle='#fff';for(let i=0;i<3;i++)if(rnd(n+i*17)>.6)g.fillRect((rnd(n+i*31)*2-1)*wide,-high,1.500,high*2)}
 g.globalAlpha=1
 let line=null;for(const [at,v] of names.lines)if(t>=at)line=[v,t-at]
 if(line){g.font='800 44px "Comic Sans MS","Segoe Print","Segoe UI",sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(line[0]).width+44,pop=1+Math.max(0,1-line[1]*9)*.22,y=Math.min(high-74,452);g.save();g.translate(0,y);g.scale(pop,pop);g.fillStyle='#000';g.fillRect(-w/2,-37,w,74);g.fillStyle='#fff';g.fillText(line[0],0,3);g.restore()}
 const fade=clamp((t-END+.9)/.9);if(fade){g.globalAlpha=fade;fill('#000');g.globalAlpha=1}
}
// An arm in a jacket, thicker the nearer it comes.
function sleeve(g,pts,ws,col,shirt){
 g.lineCap='round';const n=26;let last
 for(let i=0;i<=n;i++){const t=i/n,a=1-t,x=a*a*pts[0][0]+2*a*t*pts[1][0]+t*t*pts[2][0],y=a*a*pts[0][1]+2*a*t*pts[1][1]+t*t*pts[2][1],w=a*a*ws[0]+2*a*t*ws[1]+t*t*ws[2];if(last){g.lineWidth=w;g.strokeStyle=t>.95?shirt:col;g.lineCap=t>.95?'butt':'round';g.beginPath();g.moveTo(last[0],last[1]);g.lineTo(x,y);g.stroke()}last=[x,y]}
}
export const LENGTH=END
export async function prepare(winner,loser,moves){
 const c=await cast(winner,loser),[h,q]=sheet(460,700)
 q.filter='saturate(1.05)';paint(q,poses.open,null,'bare');c.hand=h
 const up=s=>String(s).toUpperCase(),ru=lang()==='ru'?say:v=>v
 return [c,{moves:(moves.length?moves:['e4','e5','Nf3','Nc6','Qh5','Qxf7#']).slice(-9),lines:words(null,null).map(([t,v],i)=>[t,v==null?i===9?up(loser.name):ru(up('@ wins')).replace(/^@/,up(winner.name)).replace('@',up(winner.name)):ru(v)])}]
}
export default function Victory({winner,loser,moves=[],close}){
 const ref=useRef(),end=useRef(close);end.current=close
 useLayoutEffect(()=>{
  let frame,live=true,hush;const c=ref.current,g=c.getContext('2d'),size=()=>{const d=Math.min(devicePixelRatio||1,1.5,1500/Math.max(innerWidth,innerHeight));c.width=innerWidth*Math.max(.6,d);c.height=innerHeight*Math.max(.6,d)}
  size();addEventListener('resize',size)
  prepare(winner,loser,moves).then(([actors,names])=>{
   if(!live)return
   hush=anthem(CUTS,B);sfx('slam',980);const start=performance.now()
   const tick=now=>{const t=Math.max(0,now-start)/1000;if(t>=END){end.current();return}draw(g,c.width,c.height,t,actors,names);frame=requestAnimationFrame(tick)}
   frame=requestAnimationFrame(tick)
  }).catch(()=>end.current())
  return ()=>{live=false;cancelAnimationFrame(frame);hush?.();removeEventListener('resize',size)}
 },[])
 useEffect(()=>{const k=e=>{if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();end.current()}};addEventListener('keydown',k,true);return ()=>removeEventListener('keydown',k,true)},[])
 return createPortal(<div className="victory" role="dialog" aria-label="Victory" onClick={()=>end.current()}><canvas ref={ref}/><button>Skip</button></div>,document.body)
}
