import {useEffect,useRef,useState} from 'react'
import {format} from './round'
// A clock that redraws only itself. The table around it stays still.
export function Clock({of,text}){
 const read=useRef();read.current=of
 const say=()=>{const ms=read.current();return ms==null&&text!=null?text:(ms!=null&&ms<=10000?'!':'')+format(ms)}
 const [,show]=useState('')
 useEffect(()=>{const t=setInterval(()=>show(say()),100);return ()=>clearInterval(t)},[])
 const s=say(),low=s[0]==='!'
 return <span className={low?'low':''}>{low?s.slice(1):s}</span>
}
