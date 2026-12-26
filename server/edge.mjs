// The door of the game server: one transaction for every request, then the news goes out to whoever is waiting for it.
const ORIGIN='https://yadernikoder.github.io'
const store=sql=>({
 lock:' for update',
 prepare(statement){
  // All statements are application constants. Only the bound values come from requests.
  let n=0;const query=statement.replace(/\?/g,()=>'$'+(++n))
  return {bind:(...values)=>({
   async first(field){const rows=await sql.unsafe(query,values);return field?rows[0]?.[field]:rows[0]},
   async all(){return [...await sql.unsafe(query,values)]},
   async run(){const rows=await sql.unsafe(query,values);return {meta:{changes:rows.count}}}
  })}
 },
 async batch(items){const results=[];for(const item of items)results.push(await item.run());return results}
})
export function gate(serve,pool,env){
 const inside=work=>pool.begin(async sql=>{await sql`set local search_path to spacechess,pg_catalog`;return await work(store(sql))})
 const tell=list=>list.length?fetch(env.url+'/realtime/v1/api/broadcast',{method:'POST',headers:{'Content-Type':'application/json',apikey:env.key,Authorization:'Bearer '+env.key},body:JSON.stringify({messages:list})}).then(r=>{if(!r.ok)console.error('News not sent',r.status)}).catch(()=>console.error('News not sent')):null
 return async req=>{
  const origin=req.headers.get('origin'),headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'content-type, x-game-session, apikey','Access-Control-Max-Age':'7200','Cache-Control':'no-store'}
  if(origin&&origin!==ORIGIN)return new Response(null,{status:403})
  if(req.method==='OPTIONS')return new Response(null,{headers,status:204})
  const after={secret:env.secret,news:[]}
  try{
   const response=await inside(db=>serve(db,req,req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown',after))
   if(after.news.length||after.late)env.wait((async()=>{
    await tell(after.news)
    if(after.late){const news=[];await after.late(inside,news);await tell(news)}
   })().catch(e=>console.error('SpaceChess afterwork failed',e?.code??e?.name)))
   return new Response(response.body,{status:response.status,headers:{...headers,'Content-Type':'application/json'}})
  }catch(e){
   console.error('SpaceChess request failed',e?.code??e?.name)
   return Response.json({error:'Cannot reach the game database right now.'},{status:503,headers})
  }
 }
}
