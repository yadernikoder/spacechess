// Thinks beside the page.
import {plan} from './plan.mjs'
self.onmessage=({data:{n,arc,side,want}})=>{let r=null;try{r=plan(arc,side,want);r.list=r.list.slice(0,40).map(({body,v,plain,spell})=>({body,v,plain,spell}))}catch(e){console.error('Cardsman stumbled',e?.message)}self.postMessage({n,r})}
