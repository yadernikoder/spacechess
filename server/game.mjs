import {Chess} from '../chess.js'
import {house,drafted,initial,publicArc,playArc,expire,actor,opinion,adjudge,stamp,weigh} from './arcana.mjs'
import {PICK} from '../src/draft.mjs'
import {ARRIVE,COIN,TOSS,GAVEL,SPINNING} from '../src/cards.mjs'
import {parse,EMOTES} from '../src/skins.mjs'
import {film,record} from './history.mjs'
import {deeds,reward} from './social.mjs'
import {wire,news,whole} from './wire.mjs'
import {snowfall,snowy,spent,pay} from '../src/snow.mjs'
// The table as one of the two may see it.
const face=(s,side,code,ver)=>({ver,code,side,clock:s.arc?.veil?.side===side&&!s.end?null:s.clock,now:Date.now(),begin:s.begin,players:s.players,cheats:s.cheats===true,casual:s.casual===true,evaluation:s.evaluation,ratings:s.ratings,arc:s.arc?publicArc(s,side):null,snow:s.arc?snowy(s,side,s.arc.hands[side]):undefined,flakes:s.flakes?.[side],ready:!!s.b,paired:s.paired===true,draw:s.end?undefined:s.draw,again:s.again&&Object.keys(s.again).join(''),next:s.next,moves:s.arc?[]:s.moves,end:s.end,paid:s.paid&&(s.paid.side?s.paid:{side,n:s.paid[side]})})
export async function handleGame(db,id,body,after){
 const {action,code,ply,move,cheats,casual,profile,seconds}=body
 const error=(error)=>Response.json({error})
 const key=id
 async function player(){
 const elo=await db.prepare('select elo from ratings where id=?').bind(id).first('elo')??1200
 const name=typeof profile?.name==='string'?profile.name.replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,16):''
 const pic=String(profile?.pic??'')
 const wear=parse(await db.prepare('select data from lockers where player=?').bind(id).first('data')).wear
 return {name:name||'Knight',elo,wear,pic:/^[0-9]$/.test(pic)||pic.length<24000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(pic)?pic:'0'}
 }
 // The same two again, on the same terms, with the colors changed round.
 async function again(s){
  const ms=s.ms||0,next=crypto.randomUUID().slice(0,8).toUpperCase(),begin=Date.now()+(s.arc?0:7000),clock=ms?{w:ms,b:ms,start:s.arc&&house.draft?0:begin}:null,ids={w:s.ids.b,b:s.ids.w},players={w:s.players.b,b:s.players.w}
  for(const c of ['w','b'])players[c]={...players[c],elo:await db.prepare('select elo from ratings where id=?').bind(ids[c]).first('elo')??1200}
  await db.prepare('insert into games values(?,?,0)').bind(next,JSON.stringify({evaluation:s.evaluation,ratings:s.ratings,cheats:s.cheats,casual:s.casual,signed:true,ms,arc:s.arc?drafted(initial(!!ms,s.arc.open===true,s.arc.preget===true,s.arc.mods||[])):null,w:ids.w,b:ids.b,ids,players,clock,begin,moves:[]})).run()
  return next
 }
 if(action==='create'){
 const ms=[10,30,60,180,300,600].includes(seconds)?seconds*1000:0
 const clock=ms?{w:ms,b:ms,start:0}:null
 const players={w:await player()}
 const flags={evaluation:body.evaluation===true||cheats===true,ratings:body.ratings===true||(body.ratings==null&&(cheats===true||casual===true))}
 const arc=body.arcana===true?drafted(initial(!!clock,body.open===true,body.preget===true,body.mods)):null
 const code=crypto.randomUUID().slice(0,8).toUpperCase()
 await db.prepare('insert into games values(?,?,0)').bind(code,JSON.stringify({...flags,arc,ms,signed:true,w:key,clock,players,ids:{w:id},moves:[],cheats:cheats===true,casual:casual===true&&cheats!==true})).run()
 return Response.json({...flags,arc:arc?publicArc({arc,moves:[]},'w'):null,code,clock,players,side:'w',moves:[],ready:false,cheats:cheats===true,casual:casual===true&&cheats!==true})
 }
 if(!/^[A-F0-9]{8}$/.test(code))return error('Check your lobby code')
 const row=await db.prepare('select * from games where code=?'+(['poll','peek','emote'].includes(action)?'':db.lock||'')).bind(code).first()
 if(!row)return error('Lobby not found')
 const s=JSON.parse(row.state)
 if(!s.signed)return error('This guest lobby has ended. Create a new lobby.')
 let changed=false,delta,actual,frosty=0
 const held=s.arc&&structuredClone(s.arc.hands)
 const spun=s.arc?.mod?.n||0,sold=s.arc?.sold?.n||0,open=!s.end
 if(action==='join'&&!s.b&&s.w!==key){s.b=key;s.players??={};s.ids??={};s.ids.b=id;s.players.b=await player();s.begin=Date.now()+(s.arc?0:7000);if(s.arc?.market)s.arc.market.ends=Date.now()+PICK+ARRIVE;if(s.clock)s.clock.start=s.begin;changed=true}
 const side=s.w===key?'w':s.b===key?'b':null
 if(!side)return error(s.b?'Lobby full':'Join the lobby first')
 const foe=side==='w'?'b':'w',line=c=>s.b?wire(after,code,c,s.ids?.[c]):undefined,whisper=async bits=>{const t=await line(foe);if(t)after.news.push(news(t,{code,...bits}))}
 // Only the position in the hand is shared, never the card. Rows expire with the login limits.
 const gazeKey=c=>'peek:'+code+':'+c
 if(action==='peek'){
 if(!s.arc||s.end||!Number.isInteger(body.slot)||body.slot<-1||body.slot>21&&body.slot!==30||body.slot>4&&body.slot<10||body.slot>14&&body.slot<20)return error('Nothing to look at')
 await db.prepare('insert into limits(bucket,attempts,expires) values(?,?,?) on conflict(bucket) do update set attempts=excluded.attempts,expires=excluded.expires').bind(gazeKey(side),body.slot,Date.now()+20000).run()
 await whisper({gaze:body.slot})
 return Response.json({ok:true})
 }
 if(action==='emote'){
 const at=Date.now(),{kind,arg=0,aim}=body,put=(key,n,ms)=>db.prepare('insert into limits(bucket,attempts,expires) values(?,?,?) on conflict(bucket) do update set attempts=excluded.attempts,expires=excluded.expires').bind(key+code+':'+side,n,at+ms).run()
 // Where the lasers look, sent a few times a second while they burn.
 if(s.arc&&Number.isInteger(aim)&&aim>=0&&aim<4096){await put('aim:',aim,3000);await whisper({aim});return Response.json({ok:true})}
 if(!s.arc||!Number.isInteger(kind)||kind<1||kind>=EMOTES.length||!Number.isInteger(arg)||arg<0||arg>63)return error('Unknown emote')
 if(kind>1&&!parse(await db.prepare('select data from lockers where player=?').bind(id).first('data')).own.includes('emote:'+EMOTES[kind]))return error('You do not own that')
 if(at<Number(await db.prepare('select expires from limits where bucket=?').bind('emote:'+code+':'+side).first('expires')||0)+22500)return error('Not now')
 const mood=Math.floor(at/1000)%20000*1e5+kind*1000+arg;await put('emote:',mood,7000);await whisper({emote:mood})
 return Response.json({ok:true})
 }
 if(action==='rematch'){
 if(!s.end&&!s.over||!s.b||s.w===s.b)return error('Not now')
 if(!s.next){s.again={...s.again,[side]:true};if(s.again.w&&s.again.b)s.next=await again(s);changed=true}
 }
 const now=Date.now(),t=s.clock
 const waited=()=>s.arc?actor(s.arc):s.moves.length%2?'b':'w'
 let turn=waited(),elapsed=t?.start?Math.max(0,now-t.start):0
 // Either player's request is enough to notice that a Bullet turn has run out.
 if(s.arc&&s.b&&!s.end&&!(t?.start&&elapsed>=t[turn])&&expire(s,now)){
 if(t?.start){t[turn]=Math.max(0,t[turn]-elapsed);t.start=s.end?0:now}
 turn=waited();elapsed=0;changed=true
 }
 // The dealer is first come, first served, whoever's turn it is.
 const loose=!!s.arc&&action==='move'&&(body.buy!=null||body.burn!=null||body.out!=null||body.bid!=null||body.place!=null||body.reroll!=null),count=s.moves.length
 const timeout=t?.start&&elapsed>=t[turn]&&!s.end
 // A draw needs both. Each may ask once a move, and an offer nobody answers is gone with the next move.
 const agreed=action==='draw'&&body.yes===true&&!!s.draw&&s.draw!==side&&!s.end
 if(action==='draw'&&!agreed&&!timeout){
 if(!s.b||s.end||s.over)return error('Not now')
 if(body.yes!==true)delete s.draw
 else if(!s.draw){if(s.asked?.[side]===s.moves.length)return error('Not now');s.draw=side;s.asked={...s.asked,[side]:s.moves.length}}
 changed=true
 }
 if(timeout||action==='move'||action==='resign'||agreed){
 if(!s.b||s.end||(!timeout&&!loose&&!agreed&&s.moves.length!==ply))return error('Game changed. Try again.')
 const c=new Chess(),same=()=>s.moves.length===count&&(!s.arc||waited()===turn)
 if(!s.arc)for(const m of s.moves)c.move(m)
 if(c.isGameOver())return error('Game finished')
 if(t){t[turn]=Math.max(0,t[turn]-elapsed);if(!timeout&&!loose&&action==='move'&&now<t.start)return error('Wait for the countdown')}
 if(timeout)s.end=(turn==='w'?'Black':'White')+' wins on time'
 else if(action==='resign')s.end=(side==='w'?'Black':'White')+' wins by resignation'
 else if(agreed)s.end='Draw by agreement'
 else{
 if(s.draw&&s.draw!==side&&!loose)delete s.draw
 if(s.arc){
 // Where the news can go out first, nobody waits for Cardsman's opinion.
 const prior=after?structuredClone({arc:s.arc,players:{w:{elo:s.players.w.elo},b:{elo:s.players.b.elo}},moves:[]}):null,turned=s.arc.last,threw=s.arc.cast?.n||0;if(after)s.beside=true
 const problem=after?playArc(s,side,body,null):playArc(s,side,body);if(after)delete s.beside
 if(problem)return error(problem)
 if(after){
 const cast=s.arc.cast,key=s.arc.last&&s.arc.last!==turned?s.moves.length:body.use!=null&&(cast?.n||0)>threw&&!cast.fizz&&!cast.bump?'s'+cast.n:null;if(s.end)weigh(s)
 after.late=async(inside,out)=>{
 const verdict=opinion(prior,side,body),as=stamp(s);let bar;if(s.evaluation&&!s.end){const c=structuredClone(s);weigh(c);bar=c.arc.bar}
 if(!verdict&&!bar)return
 await inside(async db=>{
 const row=await db.prepare('select * from games where code=?'+(db.lock||'')).bind(code).first();if(!row)return
 const s=JSON.parse(row.state);if(!s.arc)return
 const shown=adjudge(s,verdict,{side,key,as,bar});await db.prepare('update games set state=?,rev=rev+1 where code=? and rev=?').bind(JSON.stringify(s),code,row.rev).run()
 if(shown||s.end)for(const c of ['w','b']){const t=await wire(after,code,c,s.ids?.[c]);if(t){const {players,...f}=face(s,c,code,row.rev+1);out.push(news(t,whole(f)))}}
 })}
 }
 if(t&&same())t[turn]+=elapsed
 }else{
 if(c.turn()!==side)return error('Wait for your turn')
 if(!move||typeof move!=='object'||!move.from||!move.to)return error('Invalid move')
 try{s.moves.push(c.move(move).san)}catch{return error('Invalid move')}}
 }
 if(t&&(s.end||!s.arc||!same()))t.start=s.end||c.isGameOver()?0:now
 if(t?.start&&s.arc&&action==='move'&&body.use!=null&&s.arc.cast?.id===COIN)t.start+=TOSS
 if(!s.arc&&(s.end||c.isGameOver())&&s.ids?.w&&s.ids.b&&s.ids.w!==s.ids.b){
 actual=s.end?(s.end.startsWith('Draw')?.5:s.end.startsWith('White')?1:0):c.isCheckmate()?(c.turn()==='w'?0:1):0.5
 s.over=true
 delta=Math.round(24*(actual-1/(1+10**((s.players.b.elo-s.players.w.elo)/400))))
 s.players.w.elo+=delta
 s.players.b.elo-=delta
 }
 changed=true
 }
 if(changed&&t?.start&&!s.end&&(s.arc?.mod?.n||0)>spun)t.start+=SPINNING
 // Nobody's clock runs while the dealer is at the table.
 if(changed&&t&&s.arc&&s.b&&!s.end)t.start=s.arc.market?0:t.start||now+((s.arc.sold?.n||0)>sold?GAVEL:0)
 // Only against somebody the search found, not in a lobby: what is left at the end of an Arcana game becomes brooks: one for every 10 bishoops if you won, for every 25 if you lost.
 let prize
 if(s.paired&&changed&&open&&s.arc&&/^(White|Black) wins/.test(s.end)&&s.ids?.w&&s.ids.b&&s.ids.w!==s.ids.b){const c=s.end[0].toLowerCase(),n=q=>Math.floor((s.arc.coins?.[q]||0)/(q===c?10:25));prize=s.paid={w:n('w'),b:n('b')}}
 if(changed){
 if(s.arc&&s.b)film(s)
 if(s.arc&&s.b&&!s.end||s.arc&&s.snow)frosty=snowfall(s,s.arc.hands,held,side,action==='move'?spent(held[side],body):[])
 const update=db.prepare('update games set state=?,rev=rev+1 where code=? and rev=?').bind(JSON.stringify(s),code,row.rev)
 const adjust=(playerId,d)=>db.prepare('insert into ratings(id,elo) select ?,1200+? where exists(select 1 from games where code=? and rev=?) on conflict(id) do update set elo=ratings.elo+?').bind(playerId,d,code,row.rev,d)
 const bank=c=>db.prepare('insert into lockers(player,brooks) select ?,? where exists(select 1 from games where code=? and rev=?) on conflict(player) do update set brooks=lockers.brooks+excluded.brooks').bind(s.ids[c],prize[c],code,row.rev)
 const over=open&&(s.arc?s.end:delta!==undefined)&&s.ids?.w&&s.ids.b&&s.ids.w!==s.ids.b
 const r=(await db.batch([...['w','b'].filter(c=>prize?.[c]).map(bank),...(delta===undefined?[]:[adjust(s.ids.w,delta),adjust(s.ids.b,-delta)]),...(over?[record(db,s,code,row.rev,delta,actual)]:[]),update])).at(-1)
 if(!r.meta.changes)return error('Game changed. Try again.')
 if(frosty&&s.ids.w!==s.ids.b)await pay(db,id,frosty)
 if(over)for(const c of ['w','b'])await reward(db,s.ids[c],deeds(s,c))
 {const t=await line(foe);if(t){const {players,...f}=face(s,foe,code,row.rev+1);after.news.push(news(t,whole(action==='join'||over?{players,...f}:f)))}}
 }
 const gaze=s.arc&&!s.end?await db.prepare('select attempts from limits where bucket=? and expires>?').bind(gazeKey(side==='w'?'b':'w'),now).first('attempts')??-1:undefined
 const emote=s.arc?await db.prepare('select attempts from limits where bucket=? and expires>?').bind('emote:'+code+':'+(side==='w'?'b':'w'),now).first('attempts')??0:undefined
 const aim=emote&&Math.floor(emote%1e5/1000)===5?await db.prepare('select attempts from limits where bucket=? and expires>?').bind('aim:'+code+':'+(side==='w'?'b':'w'),now).first('attempts')??undefined:undefined
 return Response.json({...face(s,side,code,row.rev+(changed?1:0)),gaze,emote,aim,wire:await line(side)})
}
