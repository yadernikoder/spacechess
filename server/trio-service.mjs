// Lobbies for three. Same accounts and the same tables as everywhere else, but a server of its own.
import {initial,play,view,eliminate} from './trio.mjs'
import {act} from './trio-bot.mjs'
import {SIDES} from '../src/trio.mjs'
import {COIN,TOSS} from '../src/cards.mjs'
import {parse} from '../src/skins.mjs'
const enc=new TextEncoder()
const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(text))),n=>n.toString(16).padStart(2,'0')).join('')
const fail=(error,status=400)=>Response.json({error},{status}),error=text=>Response.json({error:text})
export async function serve(db,req){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('JSON POST required')
 if(Number(req.headers.get('content-length'))>36000)return fail('Request too large',413)
 const body=await req.json().catch(()=>null)
 if(!body||!['create','join','poll','move','resign','peek','bot'].includes(body.action))return fail('Invalid request')
 const now=Date.now(),sql=(q,...args)=>db.prepare(q).bind(...args)
 const person=await sql('select id from sessions join accounts on player=id where digest=? and expires>?',await hash(req.headers.get('x-game-session')||''),now).first()
 if(!person)return fail('Please log in again.',401)
 const {action,code,profile}=body,id=person.id
 async function player(){
  const name=typeof profile?.name==='string'?profile.name.replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,16):'',pic=String(profile?.pic??'')
  const wear=parse(await sql('select data from lockers where player=?',id).first('data')).wear
  return {name:name||'Knight',wear,pic:/^[0-9]$/.test(pic)||pic.length<24000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(pic)?pic:'0'}
 }
 const answer=(s,side,key,gaze)=>Response.json({code:key,side,players:s.players,ready:!!s.a,now:Date.now(),clock:s.a?.veil&&s.a.veil.side!==side&&!s.a.end?null:s.clock,hidden:!!(s.a?.veil&&s.a.veil.side!==side),v:s.a?view(s.a,side):null,gaze})
 if(action==='create'){
  const ms=[10,30,60,180,300,600].includes(body.seconds)?body.seconds*1000:0,key='T'+crypto.randomUUID().replace(/-/g,'').slice(0,7).toUpperCase()
  const s={trio:true,ids:{r:id},players:{r:await player()},clock:ms?{r:ms,b:ms,g:ms,start:0}:null,a:null}
  await sql('insert into games values(?,?,0)',key,JSON.stringify(s)).run()
  return answer(s,'r',key)
 }
 if(!/^T[A-F0-9]{7}$/.test(code))return error('Check your lobby code')
 const row=await sql('select * from games where code=?',code).first()
 if(!row)return error('Lobby not found')
 const s=JSON.parse(row.state);if(!s.trio)return error('Lobby not found')
 let side=SIDES.find(c=>s.ids[c]===id),changed=false
 // As soon as every chair is taken, the cards are dealt.
 function begin(){if(SIDES.every(c=>s.ids[c])){s.a=initial(!!s.clock);if(s.clock)s.clock.start=now+3000}}
 if(action==='join'&&!side){
  side=SIDES.find(c=>!s.ids[c]);if(!side)return error('Lobby full')
  s.ids[side]=id;s.players[side]=await player();changed=true
  begin()
 }
 if(!side)return error(s.a?'Lobby full':'Join the lobby first')
 // One chair may go to the computer, as long as the game has not begun.
 if(action==='bot'){
  if(s.a)return error('Game changed. Try again.')
  const seat=SIDES.find(c=>s.ids[c]==='bot')
  if(body.on===false){if(seat){delete s.ids[seat];delete s.players[seat];changed=true}}
  else if(!seat){const free=SIDES.findLast(c=>!s.ids[c]);if(free){s.ids[free]='bot';s.players[free]={name:'Bot',pic:'9',wear:{},bot:true};changed=true;begin()}}
 }
 const a=s.a,t=s.clock
 // Where the pointer is over a hand. Only the place is shared, never the card.
 if(action==='peek'){
  if(!a||!Number.isInteger(body.slot)||body.slot<-1||body.slot>5)return error('Nothing to look at')
  await sql('insert into limits(bucket,attempts,expires) values(?,?,?) on conflict(bucket) do update set attempts=excluded.attempts,expires=excluded.expires','peek:'+code+':'+side,body.slot,now+20000).run()
  return Response.json({ok:true})
 }
 if(a&&!a.end&&!changed){
  // Whoever's clock ran out is out, and his army with him.
  if(t?.start&&now-t.start>=t[a.turn]){t[a.turn]=0;eliminate(a,a.turn,'time');t.start=a.end?0:now;changed=true}
  if(!a.end&&(action==='move'||action==='resign')){
   const turn=a.turn,ply=a.ply,spent=()=>{if(t?.start){t[turn]=Math.max(0,t[turn]-Math.max(0,now-t.start));t.start=now}}
   if(action==='resign'){if(!a.alive.includes(side))return error('You are out');spent();eliminate(a,side,'resign')}
   else{
    if(!Number.isInteger(body.n)||body.n!==a.n&&!body.late)return error('Game changed. Try again.')
    const problem=play(a,side,body);if(problem)return changed?error('Game changed. Try again.'):error(problem)
    if(a.turn!==turn||a.ply!==ply)spent()
    if(t?.start&&a.cast?.id===COIN&&body.use!=null)t.start+=TOSS
   }
   if(a.end&&t)t.start=0
   changed=true
  }
 }else if(action==='move'||action==='resign')return error(a?'Game finished':'Waiting for players')
 // The computer takes its time, and whoever asks next finds its move made.
 if(a&&!a.end&&s.ids[a.turn]==='bot'){
  const c=a.turn,rushed=t&&t[c]<15000,wait=()=>s.think={n:a.n,ply:a.ply,at:now+(rushed?500:1300+Math.random()*1500)+(a.last?.ids?.length?900:0)+(a.cast?.id===COIN&&a.cast.n===a.n?TOSS:0)}
  if(s.think?.n!==a.n||s.think.ply!==a.ply){wait();if(t?.start>now)s.think.at+=t.start-now;changed=true}
  else if(now>=s.think.at){
   const ply=a.ply;act(a,c);changed=true
   if(t?.start&&(a.turn!==c||a.ply!==ply)){t[c]=Math.max(1,t[c]-Math.max(0,now-t.start));t.start=a.end?0:now}
   if(t?.start&&a.cast?.id===COIN&&a.cast.color===c&&a.cast.n===a.n)t.start+=TOSS
   if(a.end&&t)t.start=0
   if(!a.end&&a.turn===c)wait()
  }
 }
 if(changed){
  const r=await sql('update games set state=?,rev=rev+1 where code=? and rev=?',JSON.stringify(s),code,row.rev).run()
  if(!r.meta.changes)return error('Game changed. Try again.')
 }
 const gaze={}
 if(a&&!a.end)for(const c of SIDES)if(c!==side)gaze[c]=s.ids[c]==='bot'?(k=>k<a.hands[c].length?k:-1)(Math.floor(now/1100)*7%11):await sql('select attempts from limits where bucket=? and expires>?','peek:'+code+':'+c,now).first('attempts')??-1
 return answer(s,side,code,gaze)
}
