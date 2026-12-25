import {parse,unbox,dress} from '../src/skins.mjs'
// Brooks and skins belong to the account. Every change names the state it started from, so two tabs cannot spend the same brooks.
export async function handleLocker(db,id,body){
 for(let tries=0;tries<4;tries++){
  const row=await db.prepare('select brooks,data from lockers where player=?').bind(id).first()
  const box={...parse(row?.data),brooks:row?.brooks||0}
  if(body.action==='locker')return Response.json(box)
  const secure=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32
  const next=body.action==='open'?unbox(box,body.kind,secure):dress(box,body.kind,body.id??null)
  if(next.error)return Response.json({error:next.error})
  const {brooks,...data}=next.box
  if(!row)await db.prepare("insert into lockers(player,brooks,data) values(?,0,'{}') on conflict(player) do nothing").bind(id).run()
  const done=await db.prepare('update lockers set brooks=?,data=? where player=? and brooks=? and data=?').bind(brooks,JSON.stringify(data),id,row?.brooks||0,row?.data??'{}').run()
  if(done.meta.changes)return Response.json({...next.box,won:next.id,twice:next.twice})
 }
 return Response.json({error:'Try again.'})
}
