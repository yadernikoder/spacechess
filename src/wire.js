// The open line to the server. A move arrives here the moment it is made, asking again and again is only the safety net.
import {useEffect,useRef,useState} from 'react'
const LINE='wss://fpilfiqgqaslqrevuaxw.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=sb_publishable_3Wg4CNQCiY3vUswyz5wwTA_QlOkda1M'
export function useWire(topic,hear){
 const [live,mark]=useState(false),ear=useRef(hear);ear.current=hear
 useEffect(()=>{
  if(!topic||typeof WebSocket==='undefined')return
  let done=false,line,beat,again,tries=0,ref=0
  const name='realtime:'+topic,say=(topic,event,payload)=>line.readyState===1&&line.send(JSON.stringify({topic,event,payload,ref:String(++ref),join_ref:topic==='phoenix'?null:'1'}))
  const open=()=>{
   let answered=true
   try{line=new WebSocket(globalThis.__LINE__||LINE)}catch{return}
   line.onopen=()=>{ref=0;say(name,'phx_join',{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[],private:false}});beat=setInterval(()=>{if(!answered){line.close();return}answered=false;say('phoenix','heartbeat',{})},20000)}
   line.onmessage=({data})=>{
    let m;try{m=JSON.parse(data)}catch{return}
    if(m.topic==='phoenix'){answered=true;return}
    if(m.topic!==name)return
    if(m.event==='phx_reply'&&m.ref==='1'){if(m.payload?.status==='ok'){tries=0;mark(true)}else line.close()}
    else if(m.event==='broadcast'&&m.payload?.event==='news')ear.current(m.payload.payload)
    else if(m.event==='phx_error'||m.event==='phx_close')line.close()
   }
   line.onclose=()=>{clearInterval(beat);if(done)return;mark(false);again=setTimeout(open,Math.min(15000,600*2**tries++))}
  }
  open()
  return ()=>{done=true;clearInterval(beat);clearTimeout(again);mark(false);line?.close()}
 },[topic])
 return live
}
