// Kept on this device only. Same-device duels are not counted, since both players share it.
const key='spacechess.cardstats'
const blank=()=>({played:{},stolen:0,robbed:0,burned:0,noped:0,fooled:0,heads:0,tails:0,games:0,wins:0})
export function readStats(){try{return {...blank(),...JSON.parse(localStorage.getItem(key))}}catch{return blank()}}
export function count(change){
 const s=readStats()
 change(s)
 try{localStorage.setItem(key,JSON.stringify(s))}catch{}
}
export const tally=ids=>count(s=>{for(const id of ids)s.played[id]=(s.played[id]||0)+1})
export const bump=(name,by=1)=>count(s=>{s[name]+=by})
