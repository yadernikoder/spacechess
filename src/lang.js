import {words,shapes} from './ru'
// The game is written in English. In Russian every text is swapped the moment it reaches the page, before it is painted.
const key='spacechess.lang'
export const lang=()=>{try{return localStorage.getItem(key)||(/^ru/i.test(navigator.language)?'ru':'en')}catch{return 'en'}}
export function setLang(v){try{localStorage.setItem(key,v)}catch{}location.reload()}
const known=new Map()
export function say(text){
 if(!/[A-Za-z]{2}|^\d+[sm]$/.test(text))return text
 if(known.has(text))return known.get(text)
 const [,before,core,after]=text.match(/^(\s*)([\s\S]*?)(\s*)$/)
 let out=Object.hasOwn(words,core)?words[core]:null
 if(out==null)for(const [shape,make] of shapes){const m=core.match(shape);if(m){out=make(...m);break}}
 const done=out==null?text:before+out+after
 if(known.size<3000)known.set(text,done)
 return done
}
const NAMES=['aria-label','title','placeholder']
export function speak(){
 document.documentElement.lang=lang()
 if(lang()!=='ru')return
 const quiet=n=>(n.nodeType===1?n:n.parentElement)?.closest?.('[translate=no],textarea,style,script')
 const text=n=>{const t=say(n.data);if(t!==n.data&&!quiet(n))n.data=t}
 const signs=n=>{for(const a of NAMES){const v=n.getAttribute(a);if(v){const t=say(v);if(t!==v&&!quiet(n))n.setAttribute(a,t)}}}
 const walk=n=>{
  if(n.nodeType===3)return text(n)
  if(n.nodeType!==1)return
  signs(n)
  const w=document.createTreeWalker(n,5);let c;while(c=w.nextNode())c.nodeType===3?text(c):signs(c)
 }
 walk(document.body)
 new MutationObserver(list=>{for(const m of list)m.type==='childList'?m.addedNodes.forEach(walk):m.type==='attributes'?signs(m.target):text(m.target)}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:NAMES})
 for(const f of ['confirm','alert','prompt']){const real=window[f].bind(window);window[f]=(t,...rest)=>real(say(String(t)),...rest)}
}
