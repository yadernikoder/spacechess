import postgres from 'npm:postgres@3.4.7'
import {serve} from '../../../server/service.mjs'
const pool=postgres(Deno.env.get('SUPABASE_DB_URL')!,{prepare:false,max:2,idle_timeout:12,connect_timeout:10})
function store(sql:any){
 return {
 prepare(statement:string){
 // All statements are application constants. Only the bound values come from requests.
 let n=0
 const query=statement.replace(/\?/g,()=>'$'+(++n))
 return {bind(...values:any[]){
 return {
 async first(field?:string){const rows=await sql.unsafe(query,values);return field?rows[0]?.[field]:rows[0]},
 async run(){const rows=await sql.unsafe(query,values);return {meta:{changes:rows.count}}}
 }
 }}
 },
 async batch(items:any[]){const results=[];for(const item of items)results.push(await item.run());return results}
 }
}
Deno.serve(async(req)=>{
 const origin=req.headers.get('origin')
 const headers={'Access-Control-Allow-Origin':'https://yadernikoder.github.io','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'content-type, x-game-session, apikey','Cache-Control':'no-store'}
 if(origin&&origin!==headers['Access-Control-Allow-Origin'])return new Response(null,{status:403})
 if(req.method==='OPTIONS')return new Response(null,{headers,status:204})
 try{
 const response=await pool.begin(async sql=>{
 await sql`set local search_path to spacechess,pg_catalog`
 return await serve(store(sql),req,req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown')
 })
 return new Response(response.body,{status:response.status,headers:{...headers,'Content-Type':'application/json'}})
 }catch(e){
 console.error('SpaceChess request failed',e?.code??e?.name)
 return Response.json({error:'Cannot reach the game database right now.'},{status:503,headers})
 }
})
