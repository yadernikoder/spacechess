import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {house as NoDraft} from './arcana.mjs'
import {house as NoDraft3} from './trio.mjs'
NoDraft.draft=NoDraft3.draft=false
const endpoint=process.argv[2]
const users=['w','b'].map(s=>({username:'qa_'+s+randomBytes(5).toString('hex'),password:randomBytes(24).toString('hex')}))
console.log('Temporary test users',users.map(u=>u.username))
const sessions=[]
let code,ply=0
async function call(i,action,extra={},expected=200){
 const response=await fetch(endpoint,{method:'POST',headers:{'Origin':'https://yadernikoder.github.io','Content-Type':'application/json','x-game-session':sessions[i]||''},body:JSON.stringify({action,code,ply,...extra})})
 const result=await response.json()
 if(response.status!==expected)throw Error(action+' returned '+response.status+' '+(result.error||'unexpected response'))
 if(result.token)sessions[i]=result.token
 return result
}
await call(0,'create',{},401)
for(const i of [0,1]){
 const a=await call(i,'register',users[i])
 assert.equal(a.elo,1200)
 await call(i,'logout')
 await call(i,'me',{},401)
 const b=await call(i,'login',users[i])
 assert.equal(a.account,b.account)
}
console.log('Registration, logout and login passed')
code=(await call(0,'create',{casual:true})).code
assert(code)
assert.equal((await call(1,'join')).side,'b')
assert((await call(0,'poll')).casual)
for(const uci of ['f2f3','e7e5','g2g4','d8h4']){
 const r=await call(ply%2,'move',{move:{from:uci.slice(0,2),to:uci.slice(2)}})
 assert.equal(r.moves.length,++ply)
 assert.deepEqual((await call(ply%2,'poll')).moves,r.moves)
}
assert.equal((await call(0,'poll')).moves.at(-1),'Qh4#')
assert.equal((await call(1,'me')).elo,1212)
console.log('Two-player checkmate passed',code)
for(const i of [0,1])await call(i,'logout')
