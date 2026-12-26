// How a won game ends: the beaten king leaves the board in the winner's own style. Only for the eyes.
import {sharp} from './lite'
import {useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'
import {Piece} from './art'
import {EYES} from './Crop'
import {Face} from './round'
import {burst,calm,dust,ring} from './spells'
import {crunch,sfx,thunder} from './sfx'
import {pace} from './pace'
const speed=()=>pace()==='fast'?.55:1
// From the last move landing until the board is quiet again.
export const SHOW={ko:2100,blast:1900,thunder:2300,laser:2000,eat:3700,bigball:2500}
export const showFor=style=>SHOW[style]&&!calm()?SHOW[style]*speed():0
export default function Mates({api}){
 const [act,set]=useState(null),n=useRef(0)
 useImperativeHandle(api,()=>({play:v=>{if(SHOW[v.style]&&!calm())set({key:++n.current,...v})}}),[])
 return act&&<Show key={act.key} {...act} end={()=>set(null)}/>
}
const between=(a,b,k)=>a+(b-a)*k,soft=k=>k*k*(3-2*k),clip=v=>Math.max(0,Math.min(1,v))
function Show({style,piece,at,near,pic,hat,head,gesture,hide,quake,shout,ink,end}){
 const box=useRef(),king=useRef(),sky=useRef(),face=useRef()
 useLayoutEffect(()=>{
  const k=speed(),p=at(),size=Math.max(46,p.size),timers=[],later=(t,f)=>timers.push(setTimeout(f,t*k))
  const man=king.current,put=(x,y,more='')=>{man.style.transform=`translate(${x-size/2}px,${y-size/2}px) ${more}`}
  man.style.width=man.style.height=size+'px';put(p.x,p.y)
  const own=()=>near?face.current:document.querySelector(head),middle=()=>{const el=own();let r=el?.getBoundingClientRect();if(near&&el){const c=el.parentNode.getBoundingClientRect(),w=el.offsetWidth;r={left:c.left-w/2,top:c.top-w/2,width:w,height:w}}return r?{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,l:r.left,t:r.top}:{x:innerWidth/2,y:near?innerHeight*.8:90,w:100,l:innerWidth/2-50,t:40}}
  const show=v=>{man.style.visibility=v?'visible':'hidden'},shake=n=>quake?.(n)
  let frame=0,hurry=null
  const film=(length,draw)=>new Promise(done=>{const start=performance.now(),tick=now=>{const t=(now-start)/(length*k);draw(Math.min(1,t),now);if(t<1)frame=requestAnimationFrame(tick);else done()};frame=requestAnimationFrame(tick)})
  show(false)
  if(style==='ko'){
   const dir=near?-1:1,fist=y=>()=>({x:p.x+size*.1,y:p.y-dir*size*y})
   gesture([{t:120*k,at:fist(2.6),pose:'fist',rot:0},{t:430*k,at:fist(3.1),pose:'fist',rot:-.2},{t:540*k,at:fist(.2),pose:'fist',rot:0,sharp:true},{t:760*k,at:fist(.2),pose:'fist',rot:0}])
   later(540,()=>{
    hide();show(true);sfx('slam',0,.9);sfx('blast',0,1.5);shake(1.2);shout('K.O.!',{x:innerWidth/2,y:innerHeight*.36},'nope')
    burst(p.x,p.y,'#fff3b8',80,640);ring(p.x,p.y,'#ffd866',size*4);sfx('whoosh',90*k,.8)
    // Up, away and out of sight, with a twinkle at the end.
    const side=p.x<innerWidth/2?1:-1,to={x:p.x+side*innerWidth*.34,y:Math.max(46,innerHeight*.09)}
    film(1050,t=>{const u=1-(1-t)**2;put(between(p.x,to.x,u),between(p.y,to.y,u)-Math.sin(u*Math.PI)*innerHeight*.12,`rotate(${side*t*1500}deg) scale(${(1+Math.sin(Math.min(1,t*2.2)*Math.PI)*1.5)*(1-t*.94)})`)}).then(()=>{show(false);voicey();burst(to.x,to.y,'#ffffff',26,190);ring(to.x,to.y,'#cfe8ff',90);ring(to.x,to.y,'#ffffff',44,70)})
   })
   const voicey=()=>sfx('bell',0,1.7)
  }
  if(style==='blast'){
   hide();show(true);[0,190,350,480,580,660].forEach((t,i)=>later(t,()=>sfx('tick',0,1.3+i*.14)))
   film(780,t=>{const q=.5+.5*Math.sin(t*t*46),s=1+t*t*.5+q*.07;put(p.x+(Math.random()-.5)*t*7,p.y+(Math.random()-.5)*t*7,`scale(${s},${s*(1-q*.06)})`);man.style.filter=`sepia(${q*t}) saturate(${1+q*t*9}) hue-rotate(${-34*q*t}deg) brightness(${1+q*t*.7})`}).then(()=>{
    show(false);sfx('blast');shake(1.6);shout('BOOM!',{x:innerWidth/2,y:innerHeight*.36},'nope')
    burst(p.x,p.y,'#ff8a3d',130,760);burst(p.x,p.y,'#ffe08a',80,520);burst(p.x,p.y,'#5b4a66',40,340);ring(p.x,p.y,'#ff5a2c',size*6);ring(p.x,p.y,'#fff3b8',size*3.400,80)
    // The king comes down in pieces.
    const cuts=['0 0,46% 0,40% 34%,0 28%','46% 0,100% 0,100% 30%,40% 34%','0 28%,40% 34%,36% 62%,0 58%','40% 34%,100% 30%,100% 64%,36% 62%','0 58%,36% 62%,44% 100%,0 100%','36% 62%,72% 63%,70% 100%,44% 100%','72% 63%,100% 64%,100% 100%,70% 100%'],bits=cuts.map((c,i)=>{const b=man.cloneNode(true);b.style.visibility='visible';b.style.filter='';b.style.clipPath=`polygon(${c})`;box.current.append(b);const a=i/cuts.length*6.28+.5,v=.5+Math.random()*.5;return {b,x:Math.cos(a)*v,y:Math.sin(a)*v-.7,r:(Math.random()-.5)*1300}})
    film(1000,t=>{for(const {b,x,y,r} of bits){b.style.transform=`translate(${p.x-size/2+x*t*size*6}px,${p.y-size/2+y*t*size*6+t*t*innerHeight*.75}px) rotate(${r*t}deg)`;b.style.opacity=1-clip((t-.7)/.3)}}).then(()=>bits.forEach(({b})=>b.remove()))
   })
  }
  if(style==='thunder'||style==='laser'){
   const c=sky.current,g=c.getContext('2d'),dpr=sharp(1.5);c.width=innerWidth*dpr;c.height=innerHeight*dpr;g.scale(dpr,dpr)
   const line=(pts,w,col)=>{g.lineWidth=w;g.strokeStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
   if(style==='thunder'){
    let bolts=[],born=-1e9;const fork=(x,y,tx,ty,n,w)=>{const pts=[[x,y]];for(let i=1;i<n;i++)pts.push([between(x,tx,i/n)+(Math.random()-.5)*w,between(y,ty,i/n)+(Math.random()-.5)*w*.3]);pts.push([tx,ty]);return pts}
    const strike=big=>{born=performance.now();const from=p.x+(Math.random()-.5)*innerWidth*.16,main=fork(from,-10,p.x,p.y+size*.2,13,big?70:46);bolts=[[main,big?1:.6],...Array.from({length:big?5:2},()=>{const [x,y]=main[2+Math.floor(Math.random()*8)];return [fork(x,y,x+(Math.random()-.5)*340,y+80+Math.random()*170,6,34),.4]})]}
    hide();show(true)
    later(330,()=>{strike(false);sfx('zap',0,1.4);man.style.filter='brightness(3)'});later(430,()=>{man.style.filter=''})
    later(760,()=>{strike(true);thunder();shake(1.5);sfx('zap',0,.7);burst(p.x,p.y,'#bfe4ff',100,700);burst(p.x,p.y,'#ffffff',50,420);ring(p.x,p.y+size*.3,'#8fd0ff',size*5)});later(960,()=>strike(true))
    later(1090,()=>{for(let i=0;i<5;i++)dust(p.x+(Math.random()-.5)*size*.5,p.y+size*.3,'#6d6478',i*90)})
    film(2200,(t,now)=>{
     g.clearRect(0,0,innerWidth,innerHeight);const age=now-born,ms=t*2200
     g.fillStyle=`rgba(4,3,20,${.72*soft(clip(ms/280))*(1-soft(clip((ms-1500)/600)))})`;g.fillRect(0,0,innerWidth,innerHeight)
     if(age<230){g.globalAlpha=1-age/230;g.fillStyle='#dcefff';if(age<70){g.globalAlpha=.28;g.fillRect(0,0,innerWidth,innerHeight);g.globalAlpha=1}g.lineCap=g.lineJoin='round';for(const [pts,w] of bolts){line(pts,26*w,'#5f9dff44');line(pts,11*w,'#a9d4ffaa');line(pts,4.500*w,'#ffffff')}g.globalAlpha=1}
     // Burnt to a crisp, then only ash.
     if(ms>760){const bones=ms<1120&&Math.floor(ms/45)%2;man.style.filter=bones?'brightness(0) invert(1) drop-shadow(0 0 12px #8fd0ff)':'brightness(.16) saturate(.2)';const f=soft(clip((ms-1300)/650));put(p.x+(ms<1120?(Math.random()-.5)*9:0),p.y+f*size*.36,`scale(${1+f*.25},${1-f*.8})`);man.style.opacity=1-clip((ms-1650)/300)}
    }).then(()=>{show(false);g.clearRect(0,0,innerWidth,innerHeight)})
   }else{
    hide();show(true);const START=620,LONG=850,cuts=[]
    later(START,()=>{sfx('zap');shake(.5)});later(START+300,()=>sfx('zap',0,.86));later(START+580,()=>sfx('zap',0,.72))
    later(START+LONG,()=>{show(false);sfx('poof');shake(.8);burst(p.x,p.y,'#ff3048',90,560);burst(p.x,p.y,'#ffd0a0',46,320);ring(p.x,p.y,'#ff3048',size*4);for(let i=0;i<4;i++)dust(p.x+(Math.random()-.5)*size*.6,p.y+size*.3,'#54404a',i*70)})
    film(1950,(t,now)=>{
     g.clearRect(0,0,innerWidth,innerHeight);const ms=t*1950,m=middle(),eyes=EYES.map(([x,y])=>({x:m.l+m.w*x,y:m.t+m.w*y})),warm=clip((ms-240)/(START-240)),on=ms>START&&ms<START+LONG
     g.globalCompositeOperation='lighter';g.lineCap='round'
     const glow=(x,y,r,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ff4a5acc');q.addColorStop(1,'#ff102000');g.globalAlpha=a;g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1}
     if(ms<START+LONG)for(const e of eyes)glow(e.x,e.y,(on?26:18)*warm*(1+Math.sin(now/24)*.15)+.1,warm)
     if(on){
      const d=(ms-START)/LONG,x=p.x+Math.sin(now/38)*size*.13,y=p.y-size*.34+d*size*.66,w=1+Math.sin(now/26)*.16
      for(const e of eyes){line([[e.x,e.y],[x,y]],24*w,'#ff10204a');line([[e.x,e.y],[x,y]],12*w,'#ff2b3a99');line([[e.x,e.y],[x,y]],5*w,'#ffd6d6')}
      glow(x,y,size*.5+Math.random()*9,1);if(Math.random()<.4)burst(x,y,'#ff9a4a',5,240)
      put(p.x+(Math.random()-.5)*7*d,p.y);man.style.filter=`sepia(${d}) saturate(${1+d*8}) hue-rotate(${-38*d}deg) brightness(${1+d*1.3})`;man.style.clipPath=`inset(${d*62}% 0 0 0)`
     }
     g.globalCompositeOperation='source-over'
    }).then(()=>g.clearRect(0,0,innerWidth,innerHeight))
   }
  }
  if(style==='eat'){
   // Picked up like a snack, carried to the picture, three bites.
   const GRAB=430,LIFT=620,MOUTH=1330,far=near?1:-1;let now={x:p.x,y:p.y,k:0};const hold=()=>({x:now.x+far*size*.12,y:now.y+far*size*(.2+now.k*.34)})
   gesture([{t:(GRAB-150)*k,at:hold,pose:'open'},{t:GRAB*k,at:hold,pose:'pinch'},{t:2950*k,at:hold,pose:'pinch'},{t:3080*k,at:hold,pose:'open'}])
   later(GRAB,()=>{hide();show(true);sfx('yoink')})
   const bites=[1500,1980,2460],munch=[];let done=0
   bites.forEach((t,i)=>later(t,()=>{
    done=i+1;crunch(i);shake(.22);const m=middle();burst(m.x,m.y+m.w*.18,'#f3dcc0',30,330);burst(m.x,m.y+m.w*.18,'#a8705a',18,250)
    own()?.animate([{scale:'1 1',translate:'0 0'},{scale:'1.1 .86',translate:'0 5%'},{scale:'.94 1.09',translate:'0 -4%'},{scale:'1.06 .93'},{scale:'1 1',translate:'0 0'}],{duration:400*k})
   }))
   later(3020,()=>{const m=middle();crunch(3);ring(m.x,m.y,'#ffd58a',m.w*1.700);own()?.animate([{scale:1},{scale:1.22,offset:.4},{scale:1}],{duration:460*k,easing:'ease-out'})})
   const masks=['','radial-gradient(circle 24% at 22% 6%,#0000 98%,#000),','radial-gradient(circle 24% at 22% 6%,#0000 98%,#000),radial-gradient(circle 30% at 66% 12%,#0000 98%,#000),radial-gradient(circle 22% at 40% 26%,#0000 98%,#000),','radial-gradient(circle 30% at 22% 14%,#0000 98%,#000),radial-gradient(circle 34% at 66% 20%,#0000 98%,#000),radial-gradient(circle 28% at 42% 44%,#0000 98%,#000),radial-gradient(circle 20% at 80% 50%,#0000 98%,#000),'];let worn=0
   film(3050,t=>{
    const ms=t*3050,m=middle(),mouth={x:m.x,y:m.y+m.w*.36};if(ms<GRAB)return
    const up=soft(clip((ms-GRAB)/(LIFT-GRAB))),go=soft(clip((ms-LIFT)/(MOUTH-LIFT))),last=bites.reduce((a,b)=>b<=ms?b:a,-1e9),nod=Math.max(0,1-(ms-last)/220),big=near?between(1,Math.max(1,m.w*.95/size),go):between(1,Math.min(1.6,Math.max(.6,m.w*.9/size)),go),gone=soft(clip((ms-2820)/200))
    now={k:go,x:between(p.x,mouth.x,go),y:between(p.y,mouth.y,go)-up*(1-go)*size*.5-Math.sin(go*Math.PI)*size*.7-nod*m.w*.07}
    put(now.x,now.y,`rotate(${Math.sin(go*Math.PI)*16-go*9}deg) scale(${big*(1-gone*.75)})`);man.style.opacity=1-gone
    if(done!==worn){worn=done;const v=masks[done].slice(0,-1);man.style.maskImage=man.style.webkitMaskImage=v;man.style.maskComposite='intersect';man.style.webkitMaskComposite='source-in'}
   }).then(()=>show(false))
  }
  if(style==='bigball'){
   // A shadow grows round him, he looks up, and then there is only snow.
   hide();show(true);const ball=document.createElement('div'),dark=document.createElement('div'),big=size*2.700;ball.className='bigBall';dark.className='bigShade'
   ball.innerHTML='<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#fff" stroke="#8fb6d6" stroke-width="2"/><path d="M6 38A27 27 0 0 0 58 40Q46 57 27 54T6 38" fill="#cfe4f4"/><path d="M18 20Q25 12 34 14M44 26l6 2M22 34l6 1M36 40l5-2" stroke="#b4d2ea" stroke-width="2.500" stroke-linecap="round" fill="none"/></svg>'
   for(const e of [dark,ball]){e.style.width=e.style.height=big+'px';box.current.insertBefore(e,man)}box.current.append(ball)
   const HIT=1000;sfx('whoosh',120*k,.6);sfx('whoosh',560*k,.8)
   later(HIT,()=>{sfx('slam',0,.7);sfx('blast',60,1.1);sfx('poof',90,.7);shake(1.8);burst(p.x,p.y,'#ffffff',150,820);burst(p.x,p.y,'#cfe8ff',80,520);ring(p.x,p.y,'#e6f6ff',size*6);for(let i=0;i<7;i++)dust(p.x+(Math.random()-.5)*size*2.200,p.y+size*.3,'#eaf6ff',i*50)})
   film(2400,t=>{
    const ms=t*2400,f=clip((ms-160)/(HIT-160)),drop=f*f*f,sq=ms>HIT?Math.max(0,1-(ms-HIT)/260):0,away=soft(clip((ms-1750)/600)),y=between(-big,p.y-big*.18,drop)
    dark.style.transform=`translate(${p.x-big/2}px,${p.y+size*.3-big*.16}px) scale(${.25+f*.8},${(.25+f*.8)*.32})`;dark.style.opacity=ms<HIT?f*.6:.6*(1-away)
    ball.style.transform=`translate(${p.x-big/2}px,${y-big/2+sq*big*.13+away*big*.3}px) rotate(${(1-drop)*-260}deg) scale(${(1+sq*.22)*(1-away*.3)},${(1-sq*.28)*(1-away*.75)})`;ball.style.opacity=1-away
    if(ms<HIT){const w=Math.sin(ms/34)*f;put(p.x+w*4,p.y,`scale(${1+f*.06},${1-f*.12}) rotate(${w*6}deg)`)}else show(false)
   }).then(()=>{ball.remove();dark.remove()})
  }
  hurry=setTimeout(end,SHOW[style]*k+260)
  return ()=>{cancelAnimationFrame(frame);clearTimeout(hurry);timers.forEach(clearTimeout)}
 },[])
 return <><div className="mateShow" ref={box} aria-hidden="true"><canvas ref={sky}/><b className="mateKing" ref={king} style={ink?{'--inkw':ink,'--inkb':ink}:null}><Piece p={piece}/></b></div>
  {near&&(style==='eat'||style==='laser')&&<div className="mateHead" aria-hidden="true" style={{'--last':SHOW[style]+'ms'}}><span className="actHead" ref={face}>{pic!=null?<Face pic={pic} hat={hat}/>:<Piece p={{type:'k',color:piece.color==='w'?'b':'w'}}/>}</span></div>}</>
}
// The same on two squares, for the locker.
export const MateDemo=({id})=><span className={'mateDemo m-'+(id||'fall')} aria-hidden="true"><i/><i/><i/><i/>{id==='laser'&&<><s/><s/></>}{(id==='laser'||id==='eat')&&<em/>}{id==='thunder'&&<svg viewBox="0 0 40 60"><path d="M24 0L8 30H20L12 60L34 22H21L30 0Z" fill="#fff" stroke="#7fc4ff" strokeWidth="3" strokeLinejoin="round"/></svg>}<b><Piece p={{type:'k',color:'b'}}/></b>{id==='blast'&&<u/>}{id==='bigball'&&<svg className="mdBall" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#fff" stroke="#8fb6d6" strokeWidth="2.500"/><path d="M6 38A27 27 0 0 0 58 40Q46 57 27 54T6 38" fill="#cfe4f4"/></svg>}{id==='ko'&&<strong>K.O.</strong>}</span>
