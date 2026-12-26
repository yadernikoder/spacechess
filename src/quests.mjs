// Small goals that pay brooks. Everybody gets the same ones: three a day and one an hour.
// Each has what it counts, how many, what it pays and how it reads.
export const DAILY=[['win',2,12,'Win 2 games'],['pawn',1,12,'Win with a pawn'],['combo',3,10,'Use 3 combos'],['card',15,10,'Play 15 cards'],['eat',20,10,'Capture 20 pieces'],['queen',2,10,'Capture 2 queens'],['play',3,10,'Finish 3 games'],['mate',1,12,'Win by checkmate'],['rich',1,10,'Finish a game with 100 bishoops']]
export const HOURLY=[['play',1,3,'Finish a game'],['card',6,3,'Play 6 cards'],['eat',8,3,'Capture 8 pieces'],['combo',1,4,'Use a combo'],['win',1,5,'Win a game'],['queen',1,4,'Capture a queen']]
const HOUR=3600000,DAY=24*HOUR
const mix=n=>{n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return (n^n>>>15)>>>0}
const draw=(list,seed,n)=>{const left=list.map((_,i)=>i),out=[];for(let i=0;i<n;i++)out.push(left.splice(mix(seed*31+i*7+11)%left.length,1)[0]);return out}
export const today=now=>({d:Math.floor(now/DAY),h:Math.floor(now/HOUR)})
export const picks=now=>{const {d,h}=today(now);return {d:draw(DAILY,d,3),h:draw(HOURLY,h,1)}}
// What an account has done so far, forgotten as soon as the day or the hour is over.
const fresh=(q,now)=>{const t=today(now),keep=(k,n)=>q?.[k]?.at===t[k]?q[k]:{at:t[k],done:Array(n).fill(0),got:[]};return {d:keep('d',3),h:keep('h',1)}}
const lists={d:DAILY,h:HOURLY}
export function credit(q,deeds,now){
 const s=structuredClone(fresh(q,now)),p=picks(now)
 for(const k of ['d','h'])p[k].forEach((n,i)=>{const [what,goal]=lists[k][n];s[k].done[i]=Math.min(goal,s[k].done[i]+(deeds[what]||0))})
 return s
}
export function board(q,now){
 const s=fresh(q,now),p=picks(now),row=k=>p[k].map((n,i)=>{const [,goal,pays,text]=lists[k][n];return {goal,pays,text,done:s[k].done[i],got:s[k].got.includes(i)}})
 return {d:row('d'),h:row('h'),ends:{d:(Math.floor(now/DAY)+1)*DAY-now,h:(Math.floor(now/HOUR)+1)*HOUR-now}}
}
export function claim(q,kind,i,now){
 const s=structuredClone(fresh(q,now)),n=['d','h'].includes(kind)&&Number.isInteger(i)?picks(now)[kind][i]:undefined
 if(n===undefined||s[kind].got.includes(i)||s[kind].done[i]<lists[kind][n][1])return null
 s[kind].got.push(i);return {q:s,pays:lists[kind][n][2]}
}
