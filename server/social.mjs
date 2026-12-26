// Friends, quests and the table of the best. Nothing here has a table of its own:
// friends and quests live in the locker, who is around and who calls whom in the short-lived limits.
import {Chess} from '../chess.js'
import {parse} from '../src/skins.mjs'
import {board,claim,credit} from '../src/quests.mjs'
const HERE=75000,CALL=90000,FRIENDS=100,ASKS=40,LEAST=10
const fail=error=>Response.json({error})
const read=async(db,id)=>parse(await db.prepare('select data from lockers where player=?').bind(id).first('data'))
// Changes one locker, whatever else is being written to it.
export async function edit(db,id,change){
 for(let tries=0;tries<5;tries++){
  const row=await db.prepare('select brooks,data from lockers where player=?').bind(id).first()
  if(!row)await db.prepare("insert into lockers(player,brooks,data) values(?,0,'{}') on conflict(player) do nothing").bind(id).run()
  const box=parse(row?.data),out=change(box);if(!out)return null
  const done=await db.prepare('update lockers set brooks=brooks+?,data=? where player=? and data=?').bind(out.pays||0,JSON.stringify(out.box),id,row?.data??'{}').run()
  if(done.meta.changes)return out
 }
 return null
}
// How many he has won in a row, as far as anybody needs to know.
export async function streak(db,id){let n=0;for(const m of await db.prepare('select w,info from matches where w=? or b=? order by ended desc limit 9').bind(id,id).all()){if(JSON.parse(m.info).r!==(m.w===id?'w':'b'))break;n++}return n}
const slots=list=>list.map(()=>'?').join()
async function people(db,ids){
 if(!ids.length)return []
 const rows=await db.prepare(`select a.id,a.display_name,l.data from accounts a left join lockers l on l.player=a.id where a.id in (${slots(ids)})`).bind(...ids).all()
 return ids.map(id=>{const r=rows.find(r=>r.id===id);if(!r)return null;const about=parse(r.data).about||{};return {id,user:r.display_name,name:about.name||r.display_name,pic:about.pic||String(parseInt(id[0],16)%10||0)}}).filter(Boolean)
}
async function around(db,ids,now){
 if(!ids.length)return {}
 const rows=await db.prepare(`select bucket,attempts from limits where expires>? and bucket in (${slots(ids)})`).bind(now,...ids.map(id=>'here:'+id)).all()
 return Object.fromEntries(rows.map(r=>[r.bucket.slice(5),Number(r.attempts)]))
}
const put=(db,key,n,until)=>db.prepare('insert into limits(bucket,attempts,expires) values(?,?,?) on conflict(bucket) do update set attempts=excluded.attempts,expires=excluded.expires').bind(key,n,until).run()
// A lobby code is eight hexadecimal digits, or a T and seven of them. Either fits into one number.
const squeeze=code=>code[0]==='T'?parseInt(code.slice(1),16):parseInt(code,16)-2147483648
const spread=(n,three)=>three?'T'+n.toString(16).toUpperCase().padStart(7,'0'):(n+2147483648).toString(16).toUpperCase().padStart(8,'0')
export async function handleSocial(db,id,body){
 const now=Date.now(),{action}=body
 if(action==='home'){
  const box=await read(db,id),friends=box.friends||[],asks=box.asks||[]
  await put(db,'here:'+id,body.playing===true?2:1,now+HERE)
  const seen=await around(db,friends,now)
  const calls=(await db.prepare('select bucket,attempts,expires from limits where bucket like ? and expires>?').bind('call_:'+id+':%',now).all()).map(r=>({from:friends.indexOf(r.bucket.split(':')[2]),code:spread(Number(r.attempts),r.bucket[4]==='3'),left:Number(r.expires)-now})).filter(c=>c.from>=0)
  const mark=[friends.length,asks.length,friends.at(-1)?.slice(0,8),asks.at(-1)?.slice(0,8)].join(),out={mark,on:friends.map(f=>seen[f]||0),calls,quests:board(box.quests,now)}
  if(body.full===true){const [f,a]=[await people(db,friends),await people(db,asks)],bare=({id,...p})=>p;out.friends=friends.map(q=>{const p=f.find(p=>p.id===q);return p?bare(p):null});out.asks=a.map(bare)}
  return Response.json(out)
 }
 if(action==='claim'){
  let pays=0
  const r=await edit(db,id,box=>{const c=claim(box.quests,body.kind,body.n,now);if(!c)return null;pays=c.pays;return {pays,box:{...box,quests:c.q}}})
  if(!r)return fail('Not done yet')
  return Response.json({pays,quests:board(r.box.quests,now)})
 }
 if(action==='leaders')return leaders(db,id)
 // Everything below is about one other player, called by the name he logs in with.
 const user=String(body.who||'').trim().toLowerCase()
 if(!/^[a-z0-9_]{3,16}$/.test(user))return fail('No player with that name')
 const other=await db.prepare('select id from accounts where username=?').bind(user).first('id')
 if(!other)return fail('No player with that name')
 if(other===id)return fail('That’s you')
 const mine=await read(db,id),known=(mine.friends||[]).includes(other),without=(list,v)=>(list||[]).filter(x=>x!==v),join=(a,b)=>edit(db,a,box=>({box:{...box,asks:without(box.asks,b),friends:[...without(box.friends,b),b]}}))
 if(action==='befriend'){
  if(known)return fail('Already friends')
  if((mine.friends||[]).length>=FRIENDS)return fail('Your friends list is full')
  // Two people who ask each other are friends at once.
  if((mine.asks||[]).includes(other)){if(((await read(db,other)).friends||[]).length>=FRIENDS)return fail('Their friends list is full');await join(id,other);await join(other,id);return Response.json({ok:true,friends:true})}
  await edit(db,other,box=>(box.asks||[]).includes(id)||(box.asks||[]).length>=ASKS?null:{box:{...box,asks:[...(box.asks||[]),id]}})
  return Response.json({ok:true,sent:true})
 }
 if(action==='unfriend'){
  await edit(db,id,box=>({box:{...box,asks:without(box.asks,other),friends:without(box.friends,other)}}))
  if(known)await edit(db,other,box=>({box:{...box,friends:without(box.friends,id)}}))
  return Response.json({ok:true})
 }
 if(action==='hangup'){for(const k of ['2','3'])await db.prepare('delete from limits where bucket=?').bind(`call${k}:${id}:${other}`).run();return Response.json({ok:true})}
 // Calling a friend to a lobby that still has an empty chair.
 if(!known)return fail('You are not friends')
 const code=String(body.code||'')
 if(!/^(?:[A-F0-9]{8}|T[A-F0-9]{7})$/.test(code))return fail('Check your lobby code')
 const game=JSON.parse(await db.prepare('select state from games where code=?').bind(code).first('state')||'{}'),ids=Object.values(game.ids||{})
 if(!ids.includes(id))return fail('Join the lobby first')
 if(ids.includes(other))return fail('Already here')
 if(ids.length>=(game.mode==='duo'?4:game.trio?3:2))return fail('Lobby full')
 if(!(await around(db,[other],now))[other])return fail('Not online right now')
 await put(db,`call${game.trio?3:2}:${other}:${id}`,squeeze(code),now+CALL)
 return Response.json({ok:true})
}
// What each side did in a finished game, worked out from what was kept of it.
export function deeds(s,c){
 const end=s.end||'',won=end.startsWith(c==='w'?'White wins':'Black wins'),d={play:0,win:0,pawn:0,mate:0,card:0,combo:0,eat:0,queen:0,rich:0};let n=0,man=''
 if(s.arc){
  const rows=s.film?.n||[],theirs=c==='w'?/[a-z]/g:/[A-Z]/g,queen=c==='w'?/q/g:/Q/g,count=(t,r)=>(t.match(r)||[]).length
  rows.forEach(([place,move,ids,spell,who,both],i)=>{
   if(!i||who!==c)return
   const k=ids?ids.split(',').length:0,was=rows[i-1][0];d.card+=k+(spell!==''?1+(both||0):0);if(k>1||both)d.combo++
   if(move){d.eat+=Math.max(0,count(was,theirs)-count(place,theirs));d.queen+=Math.max(0,count(was,queen)-count(place,queen));man=at(place,move.slice(2,4))||man}
  })
  n=s.moves.length;d.rich=+((s.arc.coins?.[c]||0)>=100)
 }else{
  const g=new Chess();for(const m of s.moves){const v=g.move(m);if(v.color!==c)continue;man=v.piece;if(v.captured){d.eat++;if(v.captured==='q')d.queen++}}
  n=s.moves.length;if(!end&&g.isCheckmate()&&g.turn()!==c)return {...d,play:+(n>=LEAST),win:1,mate:1,pawn:+(man==='p')}
 }
 const real=/checkmate|eating/.test(end)
 return {...d,play:+(n>=LEAST),win:+(won&&(real||n>=LEAST)),mate:+(won&&/checkmate/.test(end)),pawn:+(won&&real&&man.toLowerCase()==='p')}
}
const at=(place,s)=>{const row=place.split('/')[8-s[1]];let x=s.charCodeAt(0)-97;for(const c of row||'')if(c>'0'&&c<'9'){x-=Number(c);if(x<0)return ''}else if(!x--)return c;return ''}
export const reward=async(db,id,done)=>Object.values(done).some(n=>n>0)&&edit(db,id,box=>({box:{...box,quests:credit(box.quests,done,Date.now())}}))
// Ratings for Arcana, worked out from the games themselves, oldest first.
async function leaders(db,id){
 const rows=await db.prepare(`select w,b,info from matches where info like '{"arcana":true%' order by ended desc limit 3000`).bind().all(),who={},of=k=>who[k]??={id:k,elo:1000,wins:0,losses:0,draws:0}
 for(const m of rows.reverse()){
  const {r}=JSON.parse(m.info),w=of(m.w),b=of(m.b),s=r==='w'?1:r==='b'?0:.5,d=32*(s-1/(1+10**((b.elo-w.elo)/400)))
  w.elo+=d;b.elo-=d;if(r==='d'){w.draws++;b.draws++}else{(r==='w'?w:b).wins++;(r==='w'?b:w).losses++}
 }
 const all=Object.values(who).sort((a,b)=>b.elo-a.elo||b.wins-a.wins).map((p,i)=>({...p,elo:Math.round(p.elo),n:i+1})),top=all.slice(0,30),me=all.find(p=>p.id===id);if(me&&!top.includes(me))top.push(me)
 const faces=await people(db,top.map(p=>p.id))
 return Response.json({list:top.map(({id:k,...p})=>{const f=faces.find(f=>f.id===k);return {...p,me:k===id,name:f?.name||'Knight',pic:f?.pic||'0'}})})
}
