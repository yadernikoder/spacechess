// How fast everything moves: normal, fast or off. Kept on this device.
const key='spacechess.pace',rates={normal:1,fast:.55,off:1},listeners=new Set()
let now='normal';try{const v=localStorage.getItem(key);if(rates[v])now=v}catch{}
export const pace=()=>now
// Timings that live in code are worked out again whenever the speed changes.
export function onPace(f){listeners.add(f);f(rates[now]);return ()=>listeners.delete(f)}
export function setPace(v){now=v;try{localStorage.setItem(key,v)}catch{};dress();for(const f of listeners)f(rates[v])}
const dress=()=>{if(typeof document!=='undefined')document.documentElement.classList.toggle('stillness',now==='off')}
if(typeof document!=='undefined'){
 dress()
 document.addEventListener('animationstart',e=>{if(now==='fast')for(const a of e.target.getAnimations?.()||[])if(a instanceof window.CSSAnimation&&a.effect.getTiming().iterations!==Infinity)a.playbackRate=1/rates.fast},true)
}
