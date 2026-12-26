// Everything a case can hold. The first number is how rare it is: 0 common, 1 rare, 2 epic, 3 legendary.
export const CASE=50,REFUND=5,ODDS=[60,25,11,4],RARITY=['Common','Rare','Epic','Legendary']
export const SKINS={
 glove:{ember:[0,'Ember'],moss:[0,'Moss'],frost:[1,'Frost'],shadow:[1,'Shadow'],bone:[2,'Bone'],gold:[3,'Midas']},
 piece:{jade:[0,'Jade'],clay:[0,'Clay'],candy:[1,'Candy'],ice:[1,'Glacier'],neon:[2,'Neon'],royal:[3,'Royal Gold']},
 take:{teleport:[0,'Teleport'],backflip:[1,'Backflip'],fling:[2,'Fling'],laser:[2,'Laser'],dropkick:[2,'Drop Kick'],sword:[3,'Slay']},
 mate:{ko:[0,'K.O.'],blast:[0,'Explosion'],laser:[1,'Laser Eyes'],thunder:[2,'Thunder'],eat:[3,'Snack']},
 back:{emerald:[0,'Emerald'],ink:[0,'Ink'],sakura:[1,'Sakura'],sunset:[1,'Sunset'],galaxy:[2,'Galaxy'],leaf:[3,'Gold Leaf']},
 board:{mint:[0,'Mint'],sand:[0,'Sandstone'],ocean:[1,'Ocean'],rose:[1,'Rose Quartz'],lava:[2,'Lava'],star:[3,'Starlight']},
 sky:{crimson:[0,'Crimson Dusk'],lagoon:[0,'Lagoon'],aurora:[1,'Northern Lights'],desert:[1,'Desert Night'],nebula:[2,'Nebula'],void:[3,'Event Horizon']},
 emote:{think:[0,'Think'],juggle:[0,'Juggle'],slam:[1,'Table slam'],snap:[2,'Brilliant snap'],laser:[3,'Laser eyes']}
}
// Everyone can point. The rest come out of cases.
export const EMOTES=['','point','slam','think','juggle','laser','snap']
export const isSkin=(kind,id)=>Object.hasOwn(SKINS,kind)&&Object.hasOwn(SKINS[kind],id)
// First how rare, then which one.
export function roll(kind,random=Math.random){
 let n=random()*100,tier=0
 while(tier<3&&n>=ODDS[tier])n-=ODDS[tier++]
 const list=Object.keys(SKINS[kind]).filter(id=>SKINS[kind][id][0]===tier)
 return list[Math.floor(random()*list.length)]
}
const empty=()=>({own:[],wear:{}})
export const parse=text=>{try{return {...empty(),...JSON.parse(text)}}catch{return empty()}}
// Opening a case, whoever keeps the books. A double pays a part of its price back.
export function unbox(box,kind,random){
 if(!Object.hasOwn(SKINS,kind))return {error:'No such case'}
 if(box.brooks<CASE)return {error:'Not enough brooks'}
 const id=roll(kind,random),key=kind+':'+id,twice=box.own.includes(key)
 return {id,twice,box:{...box,brooks:box.brooks-CASE+(twice?REFUND:0),own:twice?box.own:[...box.own,key]}}
}
export function dress(box,kind,id){
 if(!Object.hasOwn(SKINS,kind)||kind==='emote'||id!=null&&!box.own.includes(kind+':'+id))return {error:'You do not own that'}
 const wear={...box.wear};if(id==null)delete wear[kind];else wear[kind]=id
 return {box:{...box,wear}}
}
