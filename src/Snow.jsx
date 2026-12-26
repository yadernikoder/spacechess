import {useEffect,useRef,useState} from 'react'
import {FlakeArt} from './looks'
import {sfx} from './sfx'
// Snow that lies on a card. Every fifth one has it.
export const Frosted=()=><i className="cSnow" aria-hidden="true"><svg viewBox="0 0 100 34" preserveAspectRatio="none"><path d="M0 0H100V13Q95 25 89 15Q84 9 79 18Q72 33 65 17Q59 8 53 15Q47 24 40 14Q33 7 27 19Q20 32 14 16Q8 10 4 18Q1 22 0 16Z" fill="#fff"/><path d="M0 13Q1 22 4 18Q8 10 14 16Q20 32 27 19Q33 7 40 14Q47 24 53 15Q59 8 65 17Q72 33 79 18Q84 9 89 15Q95 25 100 13" fill="none" stroke="#a9cfe8" strokeWidth="2"/></svg><b><FlakeArt/></b></i>
// What a snowy card just brought him.
export function FlakePop({n}){
 const was=useRef(n),[pop,show]=useState(null)
 useEffect(()=>{
  // What he had before he came back to the table is not news.
  const first=was.current==null,more=n-was.current;was.current=n;if(first||n==null||more<=0)return
  show({more,key:n});sfx('bell',500,1.9);const t=setTimeout(()=>show(null),2600);return ()=>clearTimeout(t)
 },[n])
 return pop&&<div key={pop.key} className="flakePop" role="status"><FlakeArt/>+{pop.more}</div>
}
