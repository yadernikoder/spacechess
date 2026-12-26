import {handleGame} from './game.mjs'
import {handleLocker} from './locker.mjs'
import {handleHistory} from './history.mjs'
import {handleSocial} from './social.mjs'
import {handleSeek} from './seek.mjs'
const enc=new TextEncoder()
// Whoever keeps coming back stays logged in.
const STAY=90*86400000
const hex=a=>Array.from(new Uint8Array(a),n=>n.toString(16).padStart(2,'0')).join('')
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
const hash=async text=>hex(await crypto.subtle.digest('SHA-256',enc.encode(text)))
async function derive(password,salt){
 const k=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:600000},k,256))
}
function matches(x,y){
 let diff=x.length^y.length
 for(let i=0;i<x.length;i++)diff|=x.charCodeAt(i)^y.charCodeAt(i)
 return diff===0
}
const fail=(error,status=400)=>Response.json({error},{status})
export async function serve(db,req,ip,after){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('JSON POST required',400)
 if(Number(req.headers.get('content-length'))>36000)return fail('Request too large',413)
 const body=await req.json().catch(()=>null)
 if(!body||typeof body.action!=='string')return fail('Invalid request')
 const {action,password}=body
 const now=Date.now()
 const sql=(q,...args)=>db.prepare(q).bind(...args)
 async function info(id,name){
 const elo=await sql('select elo from ratings where id=?',id).first('elo')??1200
 return {account:id,username:name,elo}
 }
 if(action==='register'||action==='login'){
 const name=String(body.username||'').trim(),user=name.toLowerCase()
 if(!/^[a-z0-9_]{3,16}$/.test(user))return fail('Choose 3–16 letters, numbers or underscores.')
 if(typeof password!=='string'||password.length<12||password.length>128)return fail('Use a password of 12–128 characters.')
 await sql('delete from limits where expires<=?',now).run()
 for(const [label,cap] of [['user:'+user,12],['network:'+ip,60]]){
 const bucket=await hash(label)
 const count=await sql('insert into limits(bucket,attempts,expires) values(?,1,?) on conflict(bucket) do update set attempts=limits.attempts+1 returning attempts',bucket,now+600000).first('attempts')
 if(count>cap)return fail('Too many attempts. Try again in 10 minutes.',429)
 }
 let person=await sql('select * from accounts where username=?',user).first()
 const salt=person?.salt||random()
 const verifier=await derive(password,salt)
 if(action==='register'){
 const id=crypto.randomUUID()
 const created=await sql('insert into accounts values(?,?,?,?,?) on conflict(username) do nothing returning id',id,user,name,salt,verifier).first()
 if(!created)return fail('That username is taken. Choose another.',409)
 person={id,display_name:name}
 }else if(!person||!matches(verifier,person.verifier))return fail('Incorrect username or password.',401)
 const token=random()
 await sql('delete from sessions where expires<=?',now).run()
 await sql('insert into sessions values(?,?,?)',await hash(token),person.id,now+STAY).run()
 return Response.json({...await info(person.id,person.display_name),token})
 }
 const digest=await hash(req.headers.get('x-game-session')||'')
 const person=await sql('select id,display_name from sessions join accounts on player=id where digest=? and expires>?',digest,now).first()
 if(!person)return fail('Please log in again.',401)
 if(action==='logout'){
 await sql('delete from sessions where digest=?',digest).run()
 return Response.json({ok:true})
 }
 if(action==='me'){await sql('update sessions set expires=? where digest=?',now+STAY,digest).run();return Response.json(await info(person.id,person.display_name))}
 if(['locker','open','wear'].includes(action))return handleLocker(db,person.id,body)
 if(['history','replay','card','edit'].includes(action))return handleHistory(db,person.id,body)
 if(action==='seek')return handleSeek(db,person.id,body)
 if(['home','claim','leaders','befriend','unfriend','hangup','call'].includes(action))return handleSocial(db,person.id,body)
 if(!['move','poll','join','resign','create','peek','emote','draw','rematch'].includes(action))return fail('Invalid action')
 return handleGame(db,person.id,body,after)
}
