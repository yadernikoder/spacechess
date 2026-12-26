// Thinks beside the page.
import {appraise} from '../server/arcana.mjs'
import {balance,plan} from './plan.mjs'
self.onmessage=({data:{n,kind,arc,side,want}})=>{
 let r=null
 try{
  if(kind==='rate')r=appraise(want.table,side,want.body,want.ms)||0
  else if(kind==='bar')r=balance(arc,side,want.ms)
  else{r=plan(arc,side,want);r.list=r.list.slice(0,40).map(({body,v,plain,spell})=>({body,v,plain,spell}))}
 }catch(e){console.error('Cardsman stumbled',e?.message)}
 self.postMessage({n,r})
}
