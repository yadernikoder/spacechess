// Looking for somebody to play with. Whoever looks is a short-lived row in the limits, and so is the table he is called to.
import {house,drafted,initial} from './arcana.mjs'
import {drafted as seated,initial as table} from './trio.mjs'
import {parse} from '../src/skins.mjs'
import {seatsOf} from '../src/trio.mjs'
const KINDS={chess:2,arcana:2,three:3,duo:4},WAIT=9000,MS=600000
const squeeze=code=>code[0]==='T'?parseInt(code.slice(1),16):parseInt(code,16)-2147483648
const spread=(n,three)=>three?'T'+n.toString(16).toUpperCase().padStart(7,'0'):(n+2147483648).toString(16).toUpperCase().padStart(8,'0')
export async function handleSeek(db,id,body){
 const now=Date.now(),{kind}=body,sql=(q,...v)=>db.prepare(q).bind(...v),put=(key,n,until)=>sql('insert into limits(bucket,attempts,expires) values(?,?,?) on conflict(bucket) do update set attempts=excluded.attempts,expires=excluded.expires',key,n,until).run()
 const quit=()=>sql('delete from limits where bucket in (?,?,?,?)',...Object.keys(KINDS).map(k=>'seek:'+k+':'+id)).run()
 if(body.off===true){await quit();return Response.json({ok:true})}
 if(!Object.hasOwn(KINDS,kind))return Response.json({error:'Pick a game first'})
 // Somebody may have set the table already.
 const called=async()=>{for(const k of ['2','3']){const row=await sql('select attempts from limits where bucket=? and expires>?','found'+k+':'+id,now).first();if(row){await sql('delete from limits where bucket=?','found'+k+':'+id).run();await quit();return spread(Number(row.attempts),k==='3')}}}
 const seat=await called();if(seat)return Response.json({code:seat})
 const prefix='seek:'+kind+':';await quit();await put(prefix+id,1,now+WAIT)
 const need=KINDS[kind],all=(await sql('select bucket from limits where bucket like ? and expires>? order by bucket limit 200',prefix+'%',now).all()).map(r=>r.bucket.slice(prefix.length)).sort(),group=Math.floor(all.indexOf(id)/need)*need,mates=all.slice(group,group+need)
 // The first of the group sets the table, so it is never set twice.
 if(mates.length<need||mates[0]!==id)return Response.json({waiting:all.length})
 const taken=[];for(const m of mates)if((await sql('delete from limits where bucket=?',prefix+m).run()).meta.changes)taken.push(m)
 if(taken.length<need){for(const m of taken)await put(prefix+m,1,now+WAIT);return Response.json({waiting:all.length})}
 const code=await (need>2?many:pair)(db,kind,[...mates].sort(()=>crypto.getRandomValues(new Uint8Array(1))[0]-127.5),now)
 for(const m of mates)if(m!==id)await put('found'+(need>2?3:2)+':'+m,squeeze(code),now+30000)
 return Response.json({code})
}
async function person(db,id){
 const row=await db.prepare('select a.display_name,l.data,r.elo from accounts a left join lockers l on l.player=a.id left join ratings r on r.id=a.id where a.id=?').bind(id).first(),box=parse(row?.data)
 return {name:box.about?.name||row?.display_name||'Knight',pic:box.about?.pic||'0',wear:box.wear,elo:row?.elo??1200}
}
async function pair(db,kind,[w,b],now){
 const code=crypto.randomUUID().slice(0,8).toUpperCase(),cards=kind==='arcana',begin=now+(cards?4000:8000)
 await db.prepare('insert into games values(?,?,0)').bind(code,JSON.stringify({paired:true,evaluation:false,ratings:false,cheats:false,casual:false,signed:true,ms:MS,arc:cards?drafted(initial(true)):null,w,b,ids:{w,b},players:{w:await person(db,w),b:await person(db,b)},clock:{w:MS,b:MS,start:cards&&house.draft?0:begin},begin,moves:[]})).run()
 return code
}
async function many(db,kind,ids,now){
 const code='T'+crypto.randomUUID().replace(/-/g,'').slice(0,7).toUpperCase(),mode=kind==='duo'?'duo':undefined,seats=seatsOf(mode),players={}
 for(const [i,c] of seats.entries()){const {elo,...p}=await person(db,ids[i]);players[c]=p}
 await db.prepare('insert into games values(?,?,0)').bind(code,JSON.stringify({trio:true,paired:true,mode,ids:Object.fromEntries(seats.map((c,i)=>[c,ids[i]])),players,ms:MS,clock:{...Object.fromEntries(seats.map(c=>[c,MS])),start:house.draft?0:now+4000},a:seated(table(true,mode))})).run()
 return code
}
