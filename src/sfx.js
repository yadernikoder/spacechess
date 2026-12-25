// Start offsets skip the silence at the front of the older clips.
const clips={snap:[.85,0],coins:[.95,0],page:[1,0],leaf:[.8,0],whoosh:[.7,0],open:[.9,0],shut:[1,0],coin:[.95,0],click:[.6,0],burn:[1,0],flip:[.65,0],draw:[.5,0],move:[.85,.18],capture:[.9,.26],check:[.85,.08],promotion:[.85,.14],end:[.85,.1]}
const bank={},timers=new Set()
let on=true
export function setSound(value){on=value;if(!on){hush();hushVoice()}}
export function preload(){
 for(const id in clips)if(!bank[id]){bank[id]=new Audio('./sounds/'+id+'.mp3');bank[id].preload='auto'}
}
export function hush(){for(const t of timers)clearTimeout(t);timers.clear()}
export function sfx(id,delay=0,rate=1){
 if(!on)return
 const start=()=>{
  const a=bank[id]?bank[id].cloneNode():new Audio('./sounds/'+id+'.mp3')
  a.volume=clips[id][0];a.playbackRate=rate
  if(clips[id][1])a.currentTime=clips[id][1]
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
 line=new Audio('./sounds/'+id+'.mp3');line.volume=.84;line.play().catch(()=>{})
}
let ac
// Short made-up noises for the emotes, so no extra files are needed.
export function voice(kind){
 if(!on)return
 try{
  ac??=new AudioContext();ac.resume()
  const note=(type,a,b,at,len,vol)=>{
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at
   o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
   o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+len+.02)
  }
  if(kind===1)for(let i=0;i<5;i++)note('triangle',520-i*34,390-i*30,i*.125,.1,.2)
  if(kind===2){note('sine',900,420,0,.3,.13);note('sine',760,340,.26,.34,.13)}
  if(kind===3){note('sine',150,38,0,.34,.75);note('square',70,30,0,.12,.16)}
  if(kind===4)for(let i=0;i<9;i++)note('sine',900-i*70,700-i*60,i*.055,.09,.1)
  if(kind===7){[1568,2093,2637,3136].forEach((f,i)=>note('sine',f,f*.98,i*.045,.5,.09));note('triangle',220,90,0,.18,.2)}
  if(kind===8){note('square',190,150,0,.2,.16);note('square',140,95,.2,.42,.2);note('sawtooth',95,60,.2,.4,.1)}
  if(kind===9){note('sine',330,620,0,.5,.16);note('sine',620,300,.45,.6,.14)}
  if(kind===10)[392,370,349,233].forEach((f,i)=>note('sawtooth',f,i===3?f*.72:f*.97,i*.19,i===3?.6:.18,.07))
  if(kind===6){note('sine',240,1250,0,.2,.3);note('triangle',1250,700,.2,.12,.14)}
  if(kind===11){note('sine',180,1400,0,.22,.2);note('sine',1400,300,.2,.3,.16);note('triangle',700,1500,.05,.3,.07)}
  if(kind===12){note('sine',160,30,0,1,.55);note('sawtooth',90,28,.1,.9,.08);note('sine',900,60,0,.7,.07)}
  if(kind===13)[1320,1980,2790].forEach((f,i)=>note('triangle',f,f*.99,i*.012,.7-i*.12,.13))
  if(kind===14){note('sawtooth',170,160,0,.22,.14);note('sawtooth',120,112,.24,.5,.16)}
  if(kind===15)note('square',1150,1050,0,.045,.07)
  if(kind===16){note('square',2600,700,0,.035,.22);note('triangle',1500,420,.004,.07,.34)}
  if(kind===17){note('triangle',900,1900,0,.05,.2);note('sine',2400,3300,.02,.22,.12)}
  if(kind===4+100){note('sine',620,880,0,.12,.14);note('sine',880,660,.14,.14,.14);note('sine',620,880,.3,.12,.14)}
  if(kind===18)note('sine',190,90,0,.06,.45)
  if(kind===19){[147,175,165,123].forEach((f,i)=>note('triangle',f,f*.98,i*.17,.26,.24));note('sine',2100,2600,.7,.3,.06)}
  if(kind===20){note('sine',900,1300,0,.09,.12);note('sine',1300,880,.1,.16,.12)}
  if(kind===21)[294,440,587,740].forEach((f,i)=>note('triangle',f,f,i*.078,.36,.16))
  if(kind===22)[294,220,146,73].forEach((f,i)=>note('triangle',f,f,i*.078,.36,.2))
  if(kind===23){note('sawtooth',300,120,0,.5,.12);note('sawtooth',220,90,.12,.6,.12)}
  if(kind===24){note('sawtooth',2400,5200,0,.09,.05);note('sine',3100,4300,.02,.5,.12);note('triangle',5200,3600,.06,.35,.05)}
  if(kind===25){note('sine',260,1500,0,.45,.24);note('triangle',420,2100,.04,.5,.08)}
  if(kind===5)[523,659,784,1047].forEach((f,i)=>note('triangle',f,f,i*.07,.5,.13))
 }catch{}
}
