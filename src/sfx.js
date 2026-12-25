import {loudness} from './volume'
// Start offsets skip the silence at the front of the older clips.
const clips={stamp:[1,0],tear:[.8,0],blast:[.8,0],press:[.5,0],gavel:[.9,0],slash:[.75,0],blink:[.75,0],hole:[.95,0],ice:[.85,0],clang:[.75,0],slam:[.95,0],yoink:[.8,0],poof:[.8,0],rewind:[.7,0],slide:[.65,0],bell:[.35,0],tick:[.55,0],snap:[.85,0],coins:[.95,0],page:[1,0],leaf:[.8,0],whoosh:[.7,0],open:[.9,0],shut:[1,0],coin:[.95,0],click:[.6,0],burn:[1,0],flip:[.65,0],draw:[.5,0],move:[.85,.18],capture:[.9,.26],check:[.85,.08],promotion:[.85,.14],end:[.85,.1]}
const GROUP={move:'pieces',capture:'pieces',check:'pieces',promotion:'pieces',end:'pieces',slash:'pieces',slide:'pieces',press:'buttons',click:'buttons'}
const bank={},timers=new Set()
let on=true
export function setSound(value){on=value;if(!on){hush();hushVoice()}}
export function preload(){
 for(const id in clips)if(!bank[id]){bank[id]=new Audio('./sounds/'+id+'.mp3');bank[id].preload='auto'}
}
// Every plain button answers with the same little beep. Cards, squares and dials have sounds of their own.
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const b=e.target.closest?.('button,a.primary')
 if(b&&!b.disabled&&!b.matches('.offerAct button,.card,.toss,.lot,.drawnCard,.ware,[data-sq],.bidRow button:not(.primary)'))sfx('press')
},true)
export function hush(){for(const t of timers)clearTimeout(t);timers.clear()}
export function sfx(id,delay=0,rate=1){
 if(!on)return
 const start=()=>{
  const a=bank[id]?bank[id].cloneNode():new Audio('./sounds/'+id+'.mp3')
  const loud=loudness(GROUP[id]||(clips[id]?'cards':'voices'));if(!loud)return
  a.volume=(clips[id]?.[0]??.84)*loud;a.playbackRate=rate
  if(clips[id]?.[1])a.currentTime=clips[id][1]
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
// The winner's tune: drums, a growling bass and a bell line in D minor. Stops the moment it is asked to.
export function anthem(cuts,beat){
 const v=loudness('voices')*.5;if(!on||!v)return
 try{
  ac??=new AudioContext();ac.resume()
  const t0=ac.currentTime+.05,out=ac.createGain(),squash=ac.createDynamicsCompressor();out.gain.value=v;out.connect(squash);squash.connect(ac.destination)
  const end=cuts.at(-1),nodes=[],hz=n=>440*2**((n-69)/12)
  const play=(type,f,at,len,vol,cut,to)=>{const o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(f,t0+at);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+at+len);l.type='lowpass';l.frequency.setValueAtTime(cut,t0+at);l.frequency.exponentialRampToValueAtTime(Math.max(120,cut*.3),t0+at+len);g.gain.setValueAtTime(.0001,t0+at);g.gain.exponentialRampToValueAtTime(vol,t0+at+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+at+len);o.connect(l);l.connect(g);g.connect(out);o.start(t0+at);o.stop(t0+at+len+.02);nodes.push(o)}
  const buf=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  const hiss=(at,len,vol,freq)=>{const b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();b.buffer=buf;f.type='highpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,t0+at);g.gain.exponentialRampToValueAtTime(.0001,t0+at+len);b.connect(f);f.connect(g);g.connect(out);b.start(t0+at);b.stop(t0+at+len);nodes.push(b)}
  const roots=[38,38,34,36,38,41,34,33,38,38],bells=[74,77,81,79,77,74,72,69]
  for(let n=0;n*beat<end-.3;n++){
   const at=n*beat,root=roots[Math.floor(n/4)%roots.length],quiet=n>=26&&n<30
   if(!quiet){play('sine',150,at,.26,1,900,42);if(n%2)hiss(at,.17,.55,1500);for(const h of [0,.5])hiss(at+h*beat,.045,.17,7000)}
   if(!quiet)for(const [h,up] of [[0,0],[.25,0],[.5,12],[.75,0]]){play('sawtooth',hz(root+up),at+h*beat,beat*.24,.34,900);play('square',hz(root+up-12),at+h*beat,beat*.24,.2,420)}
   else play('triangle',hz(root+12),at,beat*.95,.34,900)
   if(n>=8)play('triangle',hz(bells[(n*3+(n>>3))%8]),at+(n%4===3?beat/2:0),beat*1.400,.17,3600)
  }
  for(const c of cuts.slice(1,-1)){play('sine',90,c,.7,.9,500,30);hiss(c,.5,.4,2500)}
  for(const n of [50,57,62,65])play('sawtooth',hz(n),end-1.100,1,.16,1500)
  return ()=>{try{out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(.0001,ac.currentTime,.05);setTimeout(()=>nodes.forEach(n=>{try{n.stop()}catch{}}),300)}catch{}}
 }catch{}
}
let ac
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
