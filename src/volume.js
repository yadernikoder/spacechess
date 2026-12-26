// How loud each kind of sound is, from 0 to 1. Kept on this device.
export const GROUPS=[['all','Everything'],['pieces','Pieces'],['cards','Cards & effects'],['buttons','Buttons'],['clock','Clock & bell'],['voices','Voices & music']]
const key='spacechess.volume',set={all:1,pieces:1,cards:1,buttons:1,clock:1,voices:1}
try{const v=JSON.parse(localStorage.getItem(key));for(const k in set)if(v?.[k]>=0&&v[k]<=1)set[k]=v[k]}catch{}
export const volumes=()=>({...set})
export const loudness=group=>set.all*(set[group]??1)
export function setVolume(group,n){set[group]=n;try{localStorage.setItem(key,JSON.stringify(set))}catch{}}
