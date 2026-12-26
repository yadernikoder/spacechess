// Every player in every game has a line of his own. Its name cannot be guessed, so nobody else can listen in.
const enc=new TextEncoder()
export async function wire(after,code,side,id){
 if(!after?.secret||!id||id==='bot')return undefined
 const k=await crypto.subtle.importKey('raw',enc.encode(after.secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 return 'seat-'+Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode([code,side,id].join('|')))).slice(0,20),n=>n.toString(16).padStart(2,'0')).join('')
}
export const news=(topic,payload)=>({topic,event:'news',payload,private:false})
// What is missing must arrive as nothing, or the other end would keep the old value.
export const whole=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v===undefined?null:v]))
