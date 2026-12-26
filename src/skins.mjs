// Everything a case can hold. The first number is how rare it is: 0 common, 1 rare, 2 epic, 3 legendary.
export const CASE=50,REFUND=5,ODDS=[60,25,11,4],RARITY=['Common','Rare','Epic','Legendary']
export const SKINS={
 glove:{ember:[0,'Ember'],moss:[0,'Moss'],frost:[1,'Frost'],shadow:[1,'Shadow'],bone:[2,'Bone'],gold:[3,'Midas'],mitten:[0,'Mittens','xmas'],snow:[1,'Snowy','xmas'],festive:[3,'Festive','xmas']},
 piece:{jade:[0,'Jade'],clay:[0,'Clay'],candy:[1,'Candy'],ice:[1,'Glacier'],neon:[2,'Neon'],royal:[3,'Royal Gold'],ginger:[0,'Gingerbread','xmas'],nut:[1,'Nutcracker','xmas'],santa:[2,'Santa Hats','xmas']},
 take:{teleport:[0,'Teleport'],backflip:[1,'Backflip'],fling:[2,'Fling'],laser:[2,'Laser'],dropkick:[2,'Drop Kick'],sword:[3,'Slay'],snowball:[0,'Snowball','xmas'],gift:[2,'Gift Wrapped','xmas']},
 mate:{ko:[0,'K.O.'],blast:[0,'Explosion'],laser:[1,'Laser Eyes'],thunder:[2,'Thunder'],eat:[3,'Snack'],bigball:[2,'Giant Snowball','xmas']},
 back:{emerald:[0,'Emerald'],ink:[0,'Ink'],sakura:[1,'Sakura'],sunset:[1,'Sunset'],galaxy:[2,'Galaxy'],leaf:[3,'Gold Leaf'],pine:[0,'Pine','xmas'],wrap:[1,'Gift Wrap','xmas'],flake:[3,'Snowflake','xmas']},
 board:{mint:[0,'Mint'],sand:[0,'Sandstone'],ocean:[1,'Ocean'],rose:[1,'Rose Quartz'],lava:[2,'Lava'],star:[3,'Starlight'],cane:[0,'Candy Cane','xmas'],xmas:[1,'Christmas','xmas']},
 sky:{crimson:[0,'Crimson Dusk'],lagoon:[0,'Lagoon'],aurora:[1,'Northern Lights'],desert:[1,'Desert Night'],nebula:[2,'Nebula'],void:[3,'Event Horizon'],tree:[1,'Christmas Tree','xmas'],peak:[1,'Snowy Mountains','xmas'],village:[2,'Winter Village','xmas']},
 emote:{think:[0,'Think'],juggle:[0,'Juggle'],slam:[1,'Table slam'],snap:[2,'Brilliant snap'],laser:[3,'Laser eyes'],flake:[0,'Snowflake','xmas'],snowball:[2,'Snowball throw','xmas']},
 hat:{santa:[3,'Santa Hat','xmas']}
}
// Everyone can point. The rest come out of cases.
export const EMOTES=['','point','slam','think','juggle','laser','snap','flake','snowball']
export const isSkin=(kind,id)=>Object.hasOwn(SKINS,kind)&&Object.hasOwn(SKINS[kind],id)
// An event has one case for everything in it, and money of its own.
export const EVENTS={xmas:'Christmas'}
export const eventPool=ev=>Object.entries(SKINS).flatMap(([kind,all])=>Object.entries(all).filter(([,v])=>v[2]===ev).map(([id,v])=>({key:kind+':'+id,kind,id,tier:v[0]}))).sort((a,b)=>a.tier-b.tier)
export function rollEvent(ev,random=Math.random){
 let n=random()*100,tier=0
 while(tier<3&&n>=ODDS[tier])n-=ODDS[tier++]
 const list=eventPool(ev).filter(p=>p.tier===tier)
 return list[Math.floor(random()*list.length)].key
}
// First how rare, then which one. What belongs to an event is not in the ordinary cases.
export function roll(kind,random=Math.random){
 let n=random()*100,tier=0
 while(tier<3&&n>=ODDS[tier])n-=ODDS[tier++]
 const list=Object.keys(SKINS[kind]).filter(id=>SKINS[kind][id][0]===tier&&!SKINS[kind][id][2])
 return list[Math.floor(random()*list.length)]
}
const empty=()=>({own:[],wear:{}})
export const parse=text=>{try{return {...empty(),...JSON.parse(text)}}catch{return empty()}}
// Opening a case, whoever keeps the books. A double pays a part of its price back.
export function unbox(box,kind,random){
 if(Object.hasOwn(EVENTS,kind)){
  const have=box.flakes||0;if(have<CASE)return {error:'Not enough snowflakes'}
  const key=rollEvent(kind,random),twice=box.own.includes(key)
  return {id:key,twice,box:{...box,flakes:have-CASE+(twice?REFUND:0),own:twice?box.own:[...box.own,key]}}
 }
 if(!Object.hasOwn(SKINS,kind)||!Object.values(SKINS[kind]).some(v=>!v[2]))return {error:'No such case'}
 if(box.brooks<CASE)return {error:'Not enough brooks'}
 const id=roll(kind,random),key=kind+':'+id,twice=box.own.includes(key)
 return {id,twice,box:{...box,brooks:box.brooks-CASE+(twice?REFUND:0),own:twice?box.own:[...box.own,key]}}
}
export function dress(box,kind,id){
 if(!Object.hasOwn(SKINS,kind)||kind==='emote'||id!=null&&!box.own.includes(kind+':'+id))return {error:'You do not own that'}
 const wear={...box.wear};if(id==null)delete wear[kind];else wear[kind]=id
 return {box:{...box,wear}}
}
