// Christmas: one card in five comes with snow on it. Whoever plays it gets snowflakes, and that is all it does.
export const CHANCE=.2,FLAKES=5
const secure=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32
const less=(list,gone)=>{const rest=[...list];for(const id of gone){const i=rest.indexOf(id);if(i>=0)rest.splice(i,1)}return rest}
// s.snow[side] lists the snowy cards in that hand. Compares the hands before and after, pays for what was played and lets it snow on what is new.
export function snowfall(s,hands,was,side,played=[],random=secure){
 const snow=s.snow||{},next={};let won=0
 for(const c of Object.keys(hands)){
  let list=[...(snow[c]||[])],before=[...(s.snow?was?.[c]||[]:[])]
  if(c===side)for(const id of played){const i=list.indexOf(id);if(i>=0){list.splice(i,1);won+=FLAKES}}
  if(c===side)before=less(before,played)
  for(const id of less(hands[c],before))if(random()<CHANCE)list.push(id)
  // A card that left the hand some other way takes its snow along.
  next[c]=less(list,less(list,hands[c]))
 }
 s.snow=next
 if(won)s.flakes={...s.flakes,[side]:(s.flakes?.[side]||0)+won}
 return won
}
// Which places in the hand are snowy.
export const snowy=(s,side,hand)=>{const list=[...(s.snow?.[side]||[])];return hand.flatMap((id,i)=>{const k=list.indexOf(id);if(k<0)return [];list.splice(k,1);return [i]})}
// The cards a request takes out of a hand.
export const spent=(hand,{slots,slot,use,boost})=>[...(use!=null?[use,...[boost??[]].flat()]:slots??(slot==null?[]:[slot]))].map(i=>hand?.[i]).filter(id=>id!=null)
// Snowflakes belong to the account, next to the skins.
export async function pay(db,id,n){
 for(let i=0;i<5;i++){
  const row=await db.prepare('select data from lockers where player=?').bind(id).first()
  if(!row){await db.prepare("insert into lockers(player,brooks,data) values(?,0,'{}') on conflict(player) do nothing").bind(id).run();continue}
  let box;try{box=JSON.parse(row.data)||{}}catch{box={}}
  const done=await db.prepare('update lockers set data=? where player=? and data=?').bind(JSON.stringify({...box,flakes:(box.flakes||0)+n}),id,row.data).run()
  if(done.meta.changes)return
 }
}
