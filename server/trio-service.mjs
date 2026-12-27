// Lobbies for three. Same accounts and the same tables as everywhere else, but a server of its own.
import {house,drafted,initial,play,view,eliminate,expire} from './trio.mjs'
import {act,boss,shop} from './trio-bot.mjs'
import {picker,favourite} from '../src/draft.mjs'
import {seatsOf,plain} from '../src/trio.mjs'
import {COIN,TOSS,SPINNING} from '../src/cards.mjs'
import {parse,EMOTES} from '../src/skins.mjs'
import {reward} from './social.mjs'
import {wire,news,whole} from './wire.mjs'
import {snowfall,snowy,spent,pay} from '../src/snow.mjs'
const enc=new TextEncoder()
const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(text))),n=>n.toString(16).padStart(2,'0')).join('')
const fail=(error,status=400)=>Response.json({error},{status}),error=text=>Response.json({error:text})
const BOSS={name:'The Boss',pic:'boss',wear:{},bot:true,boss:true},clockOf=(mode,ms,start)=>({...Object.fromEntries(seatsOf(mode).map(c=>[c,ms])),start})
// What he has done in this game, for the quests.
function note(s,side,[moved,cast]){
 const a=s.a,l=a.last,c=a.cast,d=(s.deeds??={})[side]??={card:0,combo:0,eat:0,queen:0}
 if(l&&l.n!==moved&&l.color===side){const k=l.ids?.length||0;d.card+=k;if(k>1)d.combo++;if(l.defender&&l.defender[0]!==side){d.eat++;if(l.defender[1]==='q')d.queen++}d.man=(a.board[l.exit||l.to]||'')[1]}
 if(c&&c.n!==cast&&c.color===side&&c.id>=0){d.card+=1+(c.with?.length||0);if(c.with?.length)d.combo++}
}
export async function serve(db,req,ip,after){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('JSON POST required')
 if(Number(req.headers.get('content-length'))>36000)return fail('Request too large',413)
 const body=await req.json().catch(()=>null)
 if(!body||!['create','join','poll','move','resign','peek','emote','bot','draw','rematch','sit'].includes(body.action))return fail('Invalid request')
 const now=Date.now(),sql=(q,...args)=>db.prepare(q).bind(...args)
 const person=await sql('select id from sessions join accounts on player=id where digest=? and expires>?',await hash(req.headers.get('x-game-session')||''),now).first()
 if(!person)return fail('Please log in again.',401)
 const {action,code,profile}=body,id=person.id
 async function player(){
  const name=typeof profile?.name==='string'?profile.name.replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,16):'',pic=String(profile?.pic??'')
  const wear=parse(await sql('select data from lockers where player=?',id).first('data')).wear
  return {name:name||'Knight',wear,pic:/^[0-9]$/.test(pic)||pic.length<24000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(pic)?pic:'0'}
 }
 const face=(s,side,key,others)=>({code:key,mode:s.mode,ratings:s.ratings,side,players:s.players,ready:!!s.a,now:Date.now(),clock:s.a?.veil&&s.a.veil.side!==side&&!s.a.end?null:s.clock,hidden:!!(s.a?.veil&&s.a.veil.side!==side),v:s.a?view(s.a,side):null,snow:s.a?snowy(s,side,s.a.hands[side]):undefined,flakes:s.flakes?.[side],paid:s.paid?.[side],draw:s.a?.end?undefined:s.draw,again:s.again,next:s.next,...others}),answer=(...v)=>Response.json(face(...v))
 if(action==='create'){
  const ms=[10,30,60,180,300,600].includes(body.seconds)?body.seconds*1000:0,key='T'+crypto.randomUUID().replace(/-/g,'').slice(0,7).toUpperCase()
  const mode=['duo','boss'].includes(body.mode)?body.mode:undefined,mine=mode==='boss'?'b':'r'
  const s={trio:true,mode,ids:{[mine]:id},players:{[mine]:await player()},clock:ms?clockOf(mode,ms,0):null,ms,a:null,ratings:body.ratings===true||undefined,...(Array.isArray(body.mods)?{mods:body.mods.filter(n=>[0,1,2].includes(n))}:{})};if(mode==='boss'){s.ids.r='bot';s.players.r={...BOSS}}
  await sql('insert into games values(?,?,0)',key,JSON.stringify(s)).run()
  return answer(s,mine,key)
 }
 if(!/^T[A-F0-9]{7}$/.test(code))return error('Check your lobby code')
 const row=await sql('select * from games where code=?'+(['poll','peek','emote'].includes(action)?'':db.lock||''),code).first()
 if(!row)return error('Lobby not found')
 const s=JSON.parse(row.state);if(!s.trio)return error('Lobby not found')
 const SIDES=seatsOf(s.mode),held=s.a&&structuredClone(s.a.hands)
 let side=SIDES.find(c=>s.ids[c]===id),changed=false
 // As soon as every chair is taken, the cards are dealt.
 function begin(){if(SIDES.every(c=>s.ids[c])){s.a=drafted(initial(!!s.clock,s.mode,s.mods));if(s.clock)s.clock.start=s.a.market?0:now+3000}}
 if(action==='join'&&!side){
  // Whoever comes first sits down as the partner.
  side=(s.mode==='duo'?['y','b','g','r']:SIDES).find(c=>!s.ids[c]);if(!side)return error('Lobby full')
  s.ids[side]=id;s.players[side]=await player();changed=true
  begin()
 }
 if(!side)return error(s.a?'Lobby full':'Join the lobby first')
 // One chair may go to the computer, as long as the game has not begun.
 if(action==='bot'){
  if(s.a)return error('Game changed. Try again.')
  const at=SIDES.includes(body.seat)?body.seat:null,bots=SIDES.filter(c=>s.ids[c]==='bot'&&!s.players[c].boss),free=SIDES.filter(c=>!s.ids[c])
  if(body.on===false){const seat=bots.includes(at)?at:bots[0];if(seat){delete s.ids[seat];delete s.players[seat];changed=true}}
  else if(free.length&&(s.mode==='duo'||!bots.length)){const seat=free.includes(at)?at:free.at(-1);s.ids[seat]='bot';s.players[seat]={name:'Bot',pic:'9',wear:{},bot:true};changed=true;begin()}
 }
 if(action==='sit'){if(s.a||!SIDES.includes(body.seat)||s.ids[body.seat])return error('Not now');s.ids[body.seat]=id;s.players[body.seat]=s.players[side];delete s.ids[side];delete s.players[side];side=body.seat;changed=true}
 const a=s.a,t=s.clock,put=(key,n,ms)=>sql('insert into limits(bucket,attempts,expires) values(?,?,?) on conflict(bucket) do update set attempts=excluded.attempts,expires=excluded.expires',key+code+':'+side,n,now+ms).run()
 // Everybody else at the table hears it at once.
 const tell=async bits=>{if(after?.secret)for(const c of SIDES)if(c!==side&&s.ids[c]&&s.ids[c]!=='bot')after.news.push(news(await wire(after,code,c,s.ids[c]),bits(c)))}
 // Where the pointer is over a hand. Only the place is shared, never the card.
 if(action==='peek'){
  if(!a||!Number.isInteger(body.slot)||body.slot<-1||body.slot>5)return error('Nothing to look at')
  await put('peek:',body.slot,20000);await tell(()=>({code,bits:{gaze:{[side]:body.slot}}}));return Response.json({ok:true})
 }
 if(action==='emote'){
  const {kind,arg=0,aim}=body
  if(!a||a.end)return error('Not now')
  // Where the lasers look: the number of a square.
  if(Number.isInteger(aim)&&aim>=0&&aim<136){await put('aim:',aim,3000);await tell(()=>({code,bits:{aim:{[side]:aim}}}));return Response.json({ok:true})}
  if(!Number.isInteger(kind)||kind<1||kind>=EMOTES.length||!Number.isInteger(arg)||arg<0||arg>135)return error('Unknown emote')
  if(kind>1&&!parse(await sql('select data from lockers where player=?',id).first('data')).own.includes('emote:'+EMOTES[kind]))return error('You do not own that')
  if(now<Number(await sql('select expires from limits where bucket=?','emote:'+code+':'+side).first('expires')||0)+22500)return error('Not now')
  const mood=Math.floor(now/1000)%20000*1e5+kind*1000+arg;await put('emote:',mood,7000);await tell(()=>({code,bits:{mood:{[side]:mood}}}));return Response.json({ok:true})
 }
 // The same three again. Everybody moves one chair along.
 if(action==='rematch'){
  if(!a?.end)return error('Not now')
  if(!s.next){
   s.again=[...new Set([...(s.again||[]),side])];changed=true
   if(SIDES.every(c=>s.ids[c]==='bot'||s.again.includes(c))){
    const from=s.mode==='duo'?{r:'g',b:'r',y:'b',g:'y'}:s.mode==='boss'?{r:'r',b:'g',g:'b'}:{r:'g',b:'r',g:'b'},ms=s.ms||0,next='T'+crypto.randomUUID().replace(/-/g,'').slice(0,7).toUpperCase(),turn=o=>Object.fromEntries(SIDES.map(c=>[c,o[from[c]]]))
    await sql('insert into games values(?,?,0)',next,JSON.stringify({trio:true,ratings:s.ratings,ids:turn(s.ids),players:turn(s.players),ms,mode:s.mode,clock:ms?clockOf(s.mode,ms,house.draft?0:now+3000):null,mods:s.mods,a:drafted(initial(!!ms,s.mode,s.mods))})).run();s.next=next
   }
  }
 }
 // A draw needs everybody who is still in. The computer never minds.
 if(action==='draw'){
  if(!a||a.end||!a.alive.includes(side))return error('Not now')
  if(body.yes!==true)delete s.draw
  else if(!s.draw?.includes(side)){
   if(!s.draw){if(a.ply<(s.asked?.[side]??-9)+3)return error('Not now');s.asked={...s.asked,[side]:a.ply};s.drawn=a.ply}
   s.draw=[...(s.draw||[]),side];if(a.alive.every(c=>s.ids[c]==='bot'||s.draw.includes(c))){a.end={draw:true};delete a.market;delete a.due}
  }
  changed=true
 }else if(s.draw&&a&&a.ply>s.drawn+3){delete s.draw;changed=true}
 const over=!!a?.end,spend=(c,ply)=>{if(t?.start&&(a.turn!==c||a.ply!==ply)){t[c]=Math.max(1,t[c]-Math.max(0,now-t.start));t.start=now}}
 const spun=a?.mod?.n||0
 if(a&&!a.end&&!changed){
  // The dealer's patience and a Bullet turn both run out on their own.
  {const c=a.turn,ply=a.ply;if(expire(a,now)){spend(c,ply);changed=true}}
  // Whoever's clock ran out is out, and his army with him.
  if(!a.end&&!a.market&&t?.start&&now-t.start>=t[a.turn]){t[a.turn]=0;eliminate(a,a.turn,'time');t.start=now;changed=true}
  if(!a.end&&(action==='move'||action==='resign')){
   const c=a.turn,ply=a.ply
   if(action==='resign'){if(!a.alive.includes(side))return error('You are out');eliminate(a,side,'resign')}
   else{
    // Shopping, rerolling and Nope! may come at any time. Everything else belongs to the turn it was meant for.
    const loose=body.late||body.reroll||body.place!=null||body.market!=null
    if(!loose&&body.ply!==a.ply)return error('Game changed. Try again.')
    const was=[a.last?.n,a.cast?.n],problem=play(a,side,body);if(problem)return error(problem)
    note(s,side,was)
   }
   spend(c,ply);if(body.use!=null&&a.cast?.id===COIN&&action==='move'){if(t?.start)t.start+=TOSS;if(a.due)a.due+=TOSS}
   changed=true
  }
 }else if(action==='move'||action==='resign')return error(a?'Game finished':'Waiting for players')
 // The computer takes its time, and whoever asks next finds its move made.
 const bots=a&&!a.end?SIDES.filter(c=>s.ids[c]==='bot'&&a.alive.includes(c)):[],bot=a?.market?bots.find(c=>a.market.draft?picker(a.market)===c:!a.market.out[c]):bots.find(c=>c===a.turn)
 if(bot&&(a.market?!a.market.out[bot]:a.turn===bot)){
  const shopping=!!a.market,key=[bot,a.ply,a.wrath?.n||0,a.cast?.n||0,shopping?a.market.n+'.'+(a.market.step||0):0].join(':'),hurry=t&&t[bot]<15000||a.due
  const wait=()=>s.think={key,at:now+(shopping?2600+Math.random()*2500:hurry?600:1300+Math.random()*1500)+(!shopping&&a.last?.ids?.length?900:0)+(a.cast?.id===COIN&&!shopping?TOSS:0)+Math.max(0,(s.spin||0)-now)}
  if(s.think?.key!==key){wait();if(t?.start>now)s.think.at+=t.start-now;changed=true}
  else if(now>=s.think.at){
   const ply=a.ply;changed=true
   if(a.market?.draft){play(a,bot,{buy:favourite(a.market,25),market:-1});delete s.think}
   else if(shopping){try{shop(a,bot)}catch{play(a,bot,{out:true,market:a.market?.n})}wait()}
   else{
    try{s.players[bot].boss?boss(a):act(a,bot)}catch(e){console.error('Bot stumbled',e?.message);const m=plain(a,bot)[0];if(m)play(a,bot,{slots:[],move:m})}
    spend(bot,ply);if(a.cast?.id===COIN&&a.cast.color===bot&&t?.start)t.start+=TOSS;delete s.think
   }
  }
 }
 if(a&&!a.end&&(a.mod?.n||0)>spun){s.spin=now+SPINNING;if(t?.start)t.start+=SPINNING;if(a.due)a.due+=SPINNING}
 // Nobody's clock runs while the dealer is at the table, or once it is over.
 if(changed&&a&&t){if(a.end||a.market)t.start=0;else if(!t.start)t.start=now}
 let prize
 const won=c=>a.end.team?a.end.team.includes(c):a.end.winner===c
 // A game the search made pays, a lobby does not, and the boss always does. What is left becomes brooks: one for every 10 bishoops if you won, for every 25 if you did not.
 if((s.paired||s.mode==='boss')&&changed&&a?.end&&!over&&a.end.winner){s.paid={};for(const c of SIDES)if(s.ids[c]!=='bot')s.paid[c]=Math.floor((a.coins?.[c]||0)/(won(c)?10:25))+(s.mode==='boss'&&won(c)?15:0);prize=s.paid}
 if(changed){
  if(a)a.n++
  const frosty=s.a?snowfall(s,s.a.hands,held,side,action==='move'?spent(held?.[side],body):[]):0
  const r=await sql('update games set state=?,rev=rev+1 where code=? and rev=?',JSON.stringify(s),code,row.rev).run()
  if(!r.meta.changes)return error('Game changed. Try again.')
  if(frosty)await pay(db,id,frosty)
  for(const c in prize)if(prize[c])await sql('insert into lockers(player,brooks) values(?,?) on conflict(player) do update set brooks=lockers.brooks+excluded.brooks',s.ids[c],prize[c]).run()
  if(a?.end&&!over)for(const c of SIDES)if(s.ids[c]&&s.ids[c]!=='bot'){const {man,...d}=s.deeds?.[c]||{},win=won(c),long=a.ply>=10;await reward(db,s.ids[c],{...d,play:+long,win:+(win&&long),pawn:+(win&&long&&man==='p'&&a.last?.color===c&&a.out.some(o=>o.why==='mate'&&o.by===c)),rich:+((a.coins?.[c]||0)>=100)})}
 }
 if(changed)await tell(c=>whole(face(s,c,code,{ver:row.rev+1})))
 const others={gaze:{},mood:{},aim:{},ver:row.rev+(changed?1:0),wire:await wire(after,code,side,id)}
 if(a&&!a.end){
  const seats=SIDES.filter(c=>c!==side),names=seats.flatMap(c=>['peek:','emote:','aim:'].map(k=>k+code+':'+c))
  const rows=await sql('select bucket,attempts from limits where bucket in ('+names.map(()=>'?').join()+') and expires>?',...names,now).all(),get=k=>{const v=rows.find(r=>r.bucket===k)?.attempts;return v==null?undefined:Number(v)}
  for(const c of seats){others.gaze[c]=s.ids[c]==='bot'?(k=>k<a.hands[c].length?k:-1)(Math.floor(now/1100)*7%11):get('peek:'+code+':'+c)??-1;others.mood[c]=get('emote:'+code+':'+c)??0;others.aim[c]=get('aim:'+code+':'+c)}
 }
 return answer(s,side,code,others)
}
