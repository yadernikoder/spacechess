import {loudness} from './volume'
// Start offsets skip the silence at the front of the older clips.
const clips={zap:[1,0],stamp:[1,0],tear:[.8,0],blast:[.8,0],press:[.5,0],tock1:[.5,0],tock2:[.5,0],toll:[.75,0],gavel:[.9,0],slash:[.75,0],blink:[.75,0],hole:[.95,0],ice:[.85,0],clang:[.75,0],slam:[.95,0],yoink:[.8,0],poof:[.8,0],rewind:[.7,0],slide:[.65,0],bell:[.35,0],tick:[.55,0],snap:[.85,0],coins:[.95,0],page:[1,0],leaf:[.8,0],whoosh:[.7,0],open:[.9,0],shut:[1,0],coin:[.95,0],click:[.6,0],burn:[1,0],flip:[.65,0],draw:[.5,0],move:[.85,.18],capture:[.9,.26],check:[.85,.08],promotion:[.85,.14],end:[.85,.1]}
const GROUP={move:'pieces',capture:'pieces',check:'pieces',promotion:'pieces',end:'pieces',slash:'pieces',slide:'pieces',press:'buttons',click:'buttons',tock1:'clock',tock2:'clock',toll:'clock'}
const bank={},timers=new Set()
let on=true
export function setSound(value){on=value;if(!on){hush();hushVoice()}}
// Short sounds are unpacked in advance, without the silence at the front, so they start the moment they are asked for.
let ac
const buffers={}
const unlock=()=>{try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}}
async function unpack(id){
 try{
  ac??=new AudioContext();const b=await ac.decodeAudioData(await (await fetch('./sounds/'+id+'.mp3')).arrayBuffer()),d=b.getChannelData(0);let top=0,i=0
  for(let k=0;k<d.length;k+=3){const v=Math.abs(d[k]);if(v>top)top=v}
  while(i<d.length&&Math.abs(d[i])<top*.14)i++
  buffers[id]={b,skip:Math.max(clips[id]?.[1]||0,i/b.sampleRate-.004,0)}
 }catch{}
}
export function preload(){for(const id in clips)if(!bank[id]){bank[id]=true;unpack(id)}}
if(typeof document!=='undefined'){preload();for(const e of ['pointerdown','keydown'])document.addEventListener(e,unlock,true)}
let side=0
// One second of a running clock.
export const tock=()=>{side=1-side;sfx('tock'+(side+1))}
// Every plain button answers with the same little beep. Cards, squares and dials have sounds of their own.
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const b=e.target.closest?.('button,a.primary')
 if(b&&!b.disabled&&!b.matches('.offerAct button,.card,.toss,.lot,.drawnCard,.ware,[data-sq],.bidRow button:not(.primary)'))sfx('press')
},true)
export function hush(){for(const t of timers)clearTimeout(t);timers.clear()}
export function sfx(id,delay=0,rate=1){
 if(!on)return
 const start=()=>{
  const loud=loudness(GROUP[id]||(clips[id]?'cards':'voices')),volume=(clips[id]?.[0]??.84)*loud;if(!loud)return
  const ready=buffers[id]
  if(ready&&ac.state==='running'){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=ready.b;s.playbackRate.value=rate;g.gain.value=volume;s.connect(g);g.connect(ac.destination);s.start(0,ready.skip);return}
  const a=new Audio('./sounds/'+id+'.mp3');a.volume=volume;a.playbackRate=rate
  a.currentTime=ready?.skip||clips[id]?.[1]||(id==='press'?.345:0)
  a.play().catch(()=>{})
 }
 if(!delay)return start()
 const t=setTimeout(()=>{timers.delete(t);if(on)start()},delay)
 timers.add(t)
}
// Voice lines and jingles from the classic game. A new one cuts off the last.
let line
export function hushVoice(){if(line){line.pause();line=null}}
export function shoutOut(id){
 hushVoice()
 if(!on||!id)return
 if(id==='up'||id==='down')return voice(id==='up'?21:22)
 line=new Audio('./sounds/'+id+'.mp3');line.volume=.84*loudness('voices');line.play().catch(()=>{})
}
// A laser: two sour notes, a hiss, and a hum that wavers. Returns the way to stop it.
export function beam(len){
 const v=.16*loudness('cards');if(!on||!v)return
 try{
  ac??=new AudioContext();ac.resume()
  const t=ac.currentTime,out=ac.createGain(),low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=2600;low.connect(out);out.connect(ac.destination)
  out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(v,t+.08);out.gain.setValueAtTime(v,t+len-.12);out.gain.exponentialRampToValueAtTime(.0001,t+len)
  const lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=23;depth.gain.value=26;lfo.connect(depth)
  const all=[lfo,...[[182,'sawtooth',.5],[185,'sawtooth',.5],[912,'square',.13]].map(([f,type,vol])=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f*2.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.16);g.gain.value=vol;depth.connect(o.detune);o.connect(g);g.connect(low);return o})]
  const buf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.22;const hiss=ac.createBufferSource();hiss.buffer=buf;hiss.loop=true;hiss.connect(low);all.push(hiss)
  for(const o of all){o.start(t);o.stop(t+len+.05)}
  return ()=>{try{out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(.0001,ac.currentTime,.03)}catch{}}
 }catch{}
}
const noise=(len,shape)=>{const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=shape(i/ac.sampleRate,i);const s=ac.createBufferSource();s.buffer=b;return s}
// Thunder: a dry crack, then a long roll that comes and goes.
export function thunder(){
 const v=loudness('cards');if(!on||!v)return
 try{
  ac??=new AudioContext();ac.resume()
  const t=ac.currentTime,out=ac.createGain();out.gain.value=v;out.connect(ac.destination)
  const crack=noise(.35,x=>(Math.random()*2-1)*Math.exp(-x*16)*(Math.random()<.35?1:.35)),high=ac.createBiquadFilter(),a=ac.createGain();high.type='highpass';high.frequency.value=900;a.gain.value=.7;crack.connect(high);high.connect(a);a.connect(out);crack.start(t)
  let low=0;const roll=noise(3.2,x=>{low+=((Math.random()*2-1)-low)*.045;const swell=Math.exp(-x*1.15)*(.55+.45*Math.sin(x*9+Math.sin(x*23)*1.4));return low*swell*Math.min(1,x*30)}),deep=ac.createBiquadFilter(),b=ac.createGain();deep.type='lowpass';deep.frequency.setValueAtTime(900,t);deep.frequency.exponentialRampToValueAtTime(140,t+2.6);b.gain.value=5;roll.connect(deep);deep.connect(b);b.connect(out);roll.start(t+.03)
  const boom=ac.createOscillator(),g=ac.createGain();boom.frequency.setValueAtTime(95,t);boom.frequency.exponentialRampToValueAtTime(34,t+.7);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.0001,t+.9);boom.connect(g);g.connect(out);boom.start(t);boom.stop(t+1)
 }catch{}
}
// A bite: many tiny snaps close together, each one duller than the last. The fourth is a gulp.
export function crunch(n=0){
 const v=loudness('cards');if(!on||!v)return
 try{
  ac??=new AudioContext();ac.resume()
  const t=ac.currentTime,out=ac.createGain();out.gain.value=v;out.connect(ac.destination)
  if(n===3){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(320,t);o.frequency.exponentialRampToValueAtTime(90,t+.16);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g);g.connect(out);o.start(t);o.stop(t+.22);return}
  const snaps=Array.from({length:17},(_,i)=>[Math.random()**1.4*.27,.4+Math.random()*.6]);snaps.push([0,1.2],[.012,1])
  const s=noise(.36,x=>{let e=0;for(const [a,p] of snaps)if(x>=a)e+=p*Math.exp(-(x-a)*230);return (Math.random()*2-1)*e*.62}),f=ac.createBiquadFilter(),lift=ac.createBiquadFilter()
  f.type='bandpass';f.frequency.setValueAtTime(3100-n*380,t);f.frequency.exponentialRampToValueAtTime(1300,t+.3);f.Q.value=.7;lift.type='peaking';lift.frequency.value=1700;lift.gain.value=9;s.connect(f);f.connect(lift);lift.connect(out);s.start(t)
 }catch{}
}
// Short made-up noises for the emotes, so no extra files are needed.
// These have a real recording by now.
const real={3:'slam',4:'rewind',7:'ice',9:'poof',11:'blink',12:'hole',13:'clang',15:'tick',19:'bell',24:'slash',25:'slide'}
export function voice(kind){
 if(!on)return
 if(real[kind])return sfx(real[kind])
 try{
  ac??=new AudioContext();ac.resume()
  const note=(type,a,b,at,len,vol)=>{
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at
   o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,vol*loudness('cards')),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
   o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+len+.02)
  }
  if(kind===1)for(let i=0;i<5;i++)note('triangle',520-i*34,390-i*30,i*.125,.1,.2)
  if(kind===2){note('sine',900,420,0,.3,.13);note('sine',760,340,.26,.34,.13)}
  if(kind===8){note('square',190,150,0,.2,.16);note('square',140,95,.2,.42,.2);note('sawtooth',95,60,.2,.4,.1)}
  if(kind===10)[392,370,349,233].forEach((f,i)=>note('sawtooth',f,i===3?f*.72:f*.97,i*.19,i===3?.6:.18,.07))
  if(kind===6){note('sine',240,1250,0,.2,.3);note('triangle',1250,700,.2,.12,.14)}
  if(kind===14){note('sawtooth',170,160,0,.22,.14);note('sawtooth',120,112,.24,.5,.16)}
  if(kind===16){note('square',2600,700,0,.035,.22);note('triangle',1500,420,.004,.07,.34)}
  if(kind===17){note('triangle',900,1900,0,.05,.2);note('sine',2400,3300,.02,.22,.12)}
  if(kind===4+100){note('sine',620,880,0,.12,.14);note('sine',880,660,.14,.14,.14);note('sine',620,880,.3,.12,.14)}
  if(kind===18)note('sine',190,90,0,.06,.45)
  if(kind===20){note('sine',900,1300,0,.09,.12);note('sine',1300,880,.1,.16,.12)}
  if(kind===21)[294,440,587,740].forEach((f,i)=>note('triangle',f,f,i*.078,.36,.16))
  if(kind===22)[294,220,146,73].forEach((f,i)=>note('triangle',f,f,i*.078,.36,.2))
  if(kind===23){note('sawtooth',300,120,0,.5,.12);note('sawtooth',220,90,.12,.6,.12)}
  if(kind===5)[523,659,784,1047].forEach((f,i)=>note('triangle',f,f,i*.07,.5,.13))
 }catch{}
}
