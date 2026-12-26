import {onPace} from './pace'
export let TRAVEL,SLASH,ZAP,FIRE,PELT,WINDUP
onPace(k=>{TRAVEL=520*k;SLASH=620*k;ZAP=520*k;FIRE=140*k;PELT=430*k;WINDUP=600*k})
// How long a capture takes beyond the slide itself.
export const extra=(last,style)=>last?.defender&&!last.back?style==='sword'?SLASH:style==='laser'?ZAP:style==='snowball'?WINDUP:0:0
// Each player's portals have colours of their own.
export const GATES={w:['#5cc8ff','#ffa03c'],b:['#7dff9b','#ff6fd8'],x:['#ffd45c','#ff8a3d']}
