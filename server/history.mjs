import {parse} from '../src/skins.mjs'
import {earned,BANNERS} from '../src/titles.mjs'
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'
// A card game is kept as a row of still pictures: the board, the move, the cards that went with it, a card played alone, and whose deed it was.
export function film(s){
 const a=s.arc,f=s.film??={at:[0,0],n:[[START,'','','','']]},moves=s.moves.length,cast=a.cast?.n||0
 const moved=moves>f.at[0]&&a.last&&s.moves.at(-1)!=='--',spell=cast>f.at[1]&&a.cast.id>=0
 const place=a.fen.split(' ')[0]
 if(f.n.length<600&&(moved||spell||place!==f.n.at(-1)[0]))f.n.push([place,moved?a.last.from+(a.last.exit||a.last.to):'',moved?(a.last.ids||[]).join():'',spell?a.cast.id:'',moved?a.last.color:spell?a.cast.color:'',...(spell&&a.cast.with?.length?[a.cast.with.length]:[])])
 f.at=[moves,cast]
}
export function record(db,s,code,rev,delta,score){
 const tally=c=>{const t={};for(const [,,ids,id,side] of s.film?.n||[])if(side===c)for(const k of [...(ids?ids.split(','):[]),...(id!==''?[id]:[])])t[k]=(t[k]||0)+1;return t}
 const who=(c,d)=>({name:s.players[c].name,pic:s.players[c].pic.length<2?s.players[c].pic:'',elo:s.players[c].elo,d,cards:tally(c)})
 const end=s.end||(score===.5?'Draw':(score?'White':'Black')+' wins by checkmate'),r=end.startsWith('White wins')?'w':end.startsWith('Black wins')?'b':'d'
 const info={arcana:!!s.arc,r,end,n:s.arc?s.film?.n.length-1||0:s.moves.length,w:who('w',delta),b:who('b',delta===undefined?undefined:-delta)}
 return db.prepare('insert into matches(id,w,b,ended,info,film) select ?,?,?,?,?,? where exists(select 1 from games where code=? and rev=?) on conflict(id) do nothing').bind(code,s.ids.w,s.ids.b,Date.now(),JSON.stringify(info),s.arc?JSON.stringify(s.film?.n||[]):s.moves.join(' '),code,rev)
}
const many=async q=>(await q.all()).map(r=>({...r,ended:Number(r.ended),info:JSON.parse(r.info)}))
async function stats(db,id){
 const rows=await many(db.prepare('select w,b,ended,info from matches where w=? or b=? order by ended desc limit 400').bind(id,id))
 const s={games:rows.length,wins:0,losses:0,draws:0,streak:0,best:0,top:0,played:{},elos:[]};let run=0
 for(const m of rows.reverse()){
  const c=m.w===id?'w':'b',me=m.info[c]
  if(m.info.r===c){s.wins++;run++}else{run=0;m.info.r==='d'?s.draws++:s.losses++}
  s.best=Math.max(s.best,run)
  for(const k in me.cards)s.played[k]=(s.played[k]||0)+me.cards[k]
  if(me.d!==undefined)s.elos.push(me.elo)
 }
 s.streak=run;s.elos=s.elos.slice(-40)
 const elo=await db.prepare('select elo from ratings where id=?').bind(id).first('elo')??1200
 s.top=Math.max(elo,...s.elos)
 return {elo,stats:s}
}
export async function handleHistory(db,id,body){
 const fail=error=>Response.json({error})
 if(body.action==='history'){
  const rows=await many(db.prepare('select id,w,b,ended,info from matches where w=? or b=? order by ended desc limit 21 offset ?').bind(id,id,Math.max(0,Math.min(400,Number(body.skip)||0))))
  const faces={},list=rows.slice(0,20).map(m=>{const side=m.w===id?'w':'b',foe=side==='w'?m.b:m.w;faces[foe]??=Object.keys(faces).length;return {id:m.id,side,ended:m.ended,face:faces[foe],...m.info}})
  // Pictures are kept once, with the account, so every opponent is looked up only once.
  const pics=[];for(const foe in faces)pics[faces[foe]]=parse(await db.prepare('select data from lockers where player=?').bind(foe).first('data')).about?.pic||''
  return Response.json({list,pics,more:rows.length>20})
 }
 if(body.action==='replay'){
  const m=await db.prepare('select w,b,info,film from matches where id=?').bind(String(body.id)).first()
  if(!m||m.w!==id&&m.b!==id)return fail('Match not found')
  return Response.json({info:JSON.parse(m.info),film:m.film,side:m.w===id?'w':'b'})
 }
 if(body.action==='card'){
  // Someone else's profile opens only through a game both were in.
  let who=id,seat
  if(body.side){
   const ids=body.id?await db.prepare('select w,b from matches where id=?').bind(String(body.id)).first():JSON.parse(await db.prepare('select state from games where code=?').bind(String(body.code)).first('state')||'{}').ids
   if(!ids||ids.w!==id&&ids.b!==id||!ids[body.side==='w'?'w':'b'])return fail('Profile not found')
   who=ids[seat=body.side==='w'?'w':'b']
  }
  const box=parse(await db.prepare('select data from lockers where player=?').bind(who).first('data')),name=await db.prepare('select display_name from accounts where id=?').bind(who).first('display_name')
  return Response.json({username:name,about:box.about||{},wear:box.wear,own:who===id?box.own:undefined,mine:who===id,...await stats(db,who)})
 }
 // Saving a profile.
 const v=body.about||{},text=(t,n)=>String(t??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,n),pic=String(v.pic??'')
 const about={name:text(v.name,16).replace(/[^a-zA-Z0-9 _-]/g,'').trim(),pic:/^[0-9]$/.test(pic)||pic.length<24000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(pic)?pic:'0',bio:text(v.bio,120),banner:BANNERS.includes(v.banner)?v.banner:BANNERS[0],fav:Number.isInteger(v.fav)&&v.fav>=0&&v.fav<100?v.fav:null,title:''}
 if(!about.name)return fail('Pick a name first')
 if(v.title){const {stats:s}=await stats(db,id);if(!earned(v.title,s))return fail('You have not earned that title yet');about.title=v.title}
 for(let tries=0;tries<4;tries++){
  const row=await db.prepare('select brooks,data from lockers where player=?').bind(id).first()
  if(!row)await db.prepare("insert into lockers(player,brooks,data) values(?,0,'{}') on conflict(player) do nothing").bind(id).run()
  const done=await db.prepare('update lockers set data=? where player=? and data=?').bind(JSON.stringify({...parse(row?.data),about}),id,row?.data??'{}').run()
  if(done.meta.changes)return Response.json({about})
 }
 return fail('Try again.')
}
