// How Cardsman looks ahead. Alpha-beta over a plain array, deeper and deeper until the time is up. It remembers positions,
// tries promising moves first and never stops in the middle of an exchange. It knows joined sides, walls, gates, fakes,
// zombies, and the cards that lend a piece another piece's step.
export const VALUE=[0,100,320,335,500,950,0],TYPE={p:1,n:2,b:3,r:4,q:5,k:6},MATE=30000,FAKE=15
export const index=s=>(8-s[1])*8+s.charCodeAt(0)-97,name=i=>'abcdefgh'[i&7]+(8-(i>>3))
// Where every piece may step from every square, once for each width of a joined board. Width 0 is an ordinary one.
const maps=[]
export function map(wrap){
 if(maps[wrap])return maps[wrap]
 const low=wrap-1,wide=10-2*wrap,go=(s,dx,dy)=>{let x=s%8+dx;const y=(s>>3)+dy;if(y<0||y>7)return -1;if(wrap){if(x<low)x+=wide;else if(x>=low+wide)x-=wide}return x<0||x>7?-1:y*8+x}
 const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],hops=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],all=Array.from({length:64},(_,s)=>s)
 const ray=dirs.map(([x,y])=>all.map(s=>{const l=[];let t=s;for(let i=0;i<8;i++){t=go(t,x,y);if(t<0||t===s)break;l.push(t)}return Int8Array.from(l)}))
 const bite=[1,-1].map(c=>all.map(s=>Int8Array.from([1,-1].map(x=>go(s,x,-c)).filter(t=>t>=0))))
 return maps[wrap]={ray,hop:all.map(s=>Int8Array.from(hops.map(([x,y])=>go(s,x,y)).filter(t=>t>=0))),bite}
}
// A little more for the middle, for pawns on their way, and for men who have left home.
const PLACE=Array.from({length:7},(_,t)=>Int16Array.from({length:64},(_,s)=>{const x=s%8,y=s>>3,mid=3.5-Math.max(Math.abs(x-3.5),Math.abs(y-3.5)),up=6-y;return t===1?up*up*2+(x>1&&x<6?up*4:0)+(x>2&&x<5&&up>1?10:0):t===2?mid*14-(y===7?14:0)-(x===0||x===7?8:0):t===3?mid*9-(y===7?12:0):t===4?(y===1?18:0)+(x>2&&x<5?6:0):t===5?mid*3:t===6?(y===7?(x===6||x===2?28:x===7||x===1||x===0?18:0):-mid*10-14):0}))
const LATE=Int16Array.from({length:64},(_,s)=>{const x=s%8,y=s>>3;return (3.5-Math.max(Math.abs(x-3.5),Math.abs(y-3.5)))*16-10})
// --- the table being looked at
const B=new Int8Array(64),DUD=new Uint8Array(64),KING=[-1,-1]
// Holes, walls and portals wear off. There is one layer for every move ahead until the last of them is gone.
const DEPTHS=12,HOLES=Array.from({length:DEPTHS},()=>new Uint8Array(64)),DOORS=Array.from({length:DEPTHS},()=>new Int8Array(64).fill(-1));let SHUT=HOLES[0],GATE=DOORS[0],FADE=0
const layer=ply=>{const k=ply<DEPTHS?ply:DEPTHS-1;SHUT=HOLES[k];GATE=DOORS[k]}
let M=map(0),LEND=[[],[]],USED=[0,0],GATES=false,PAY=0,ZAP=0,ICE=-1,SAFE=-1,ICEPLY=-1,SAFEPLY=-1,SUNK=0,FREE=false,RULE=[null,null],START=0,RULED=0
let nodes=0,stop=false,ends=0,budget=Infinity,h1=0,h2=0,salt=0,twice=false,whole=false
const Z=n=>Int32Array.from({length:n},()=>(Math.random()*4294967296)|0),za=Z(64*16),zb=Z(64*16),zu=Z(128),zv=Z(128),zs=[(Math.random()*1e9)|0,(Math.random()*1e9)|0]
const xor=(s,p)=>{const i=s*16+p+6;h1^=za[i];h2^=zb[i]}
// --- memory
const BITS=18,SIZE=1<<BITS,tKey=new Int32Array(SIZE),tMove=new Int32Array(SIZE),tVal=new Int32Array(SIZE),tInfo=new Int16Array(SIZE)
const MV=Array.from({length:72},()=>new Int32Array(400)),MS=Array.from({length:72},()=>new Int32Array(400)),KILL=new Int32Array(144),HIST=new Int32Array(2*64*64)
const UND=Array.from({length:72},()=>new Int32Array(8))
export const spot=()=>({b:new Int8Array(64),shut:new Uint8Array(64),dud:new Uint8Array(64),gate:null,wrap:0,lend:[[],[]],pay:0,zap:0,ice:-1,safe:-1})
// Rules bind a side for so many of its own moves. START is whose move the first one is.
const bound=(c,ply)=>{const r=RULE[c];return r&&(ply-(c===START?0:1)>>1)<r.left?r:null}
// What a promise leaves of the moves. When it leaves nothing, it gives way.
function obey(q,side,ply,prey){
 const L=MV[ply],S=MS[ply],w=M.ray[0][0].length+1,mine=ply>1?UND[ply-2][1]:q.at,his=ply>0?Math.abs(UND[ply-1][2]):q.kind;let k=0
 const fine=i=>{const s=L[i]&63,t=L[i]>>6&63,p=Math.abs(B[s]);if(q.ban===p||q.picks&&ply===0&&!q.picks.includes(s)||q.calm&&B[t]||q.tired&&s===mine||q.onward&&((t>>3)-(s>>3))*side>0)return false
  if(q.tiny){let dx=Math.abs((t&7)-(s&7));if(q.wrap)dx=Math.min(dx,q.wrap-dx);if(Math.max(dx,Math.abs((t>>3)-(s>>3)))>2)return false}return true}
 const keep=f=>{let n=0;for(let i=0;i<N;i++)if(f(i))n++;if(!n)return;n=0;for(let i=0;i<N;i++)if(f(i)){const a=L[i],b=S[i];L[n]=a;S[n]=b;n++}N=n}
 keep(fine);if(!prey){if(q.hungry)keep(i=>B[L[i]>>6&63]!==0);if(q.same&&his)keep(i=>Math.abs(B[L[i]&63])===his)}
 return N
}
function load(at){
 B.set(at.b);layer(0);SHUT.set(at.shut);DUD.set(at.dud);GATES=!!at.gate;if(at.gate)GATE.set(at.gate);M=map(at.wrap);LEND=at.lend;USED=[0,0];PAY=at.pay;ZAP=at.zap;SUNK=at.sunk||0;FREE=!!at.free;RULE=at.rules||[null,null];ICE=at.ice;SAFE=at.safe;h1=h2=0;KING[0]=KING[1]=-1
 let salt1=at.wrap*7919+(PAY?31337:0)+(ZAP?7331:0);for(let s=0;s<64;s++){if(B[s]){xor(s,B[s]);if(B[s]===6)KING[0]=s;if(B[s]===-6)KING[1]=s}salt1=Math.imul(salt1^(SHUT[s]*3+DUD[s]*17+(GATES?GATE[s]+1:0)*101+s),16777619)}
 for(const c of [0,1])for(const l of LEND[c])salt1=Math.imul(salt1^(l.a*64+l.b*8+c+1),16777619)
 h1^=salt1;h2^=Math.imul(salt1,40503)
}
const PAID=[0,14,34,34,66,125,0]
function still(){let n=0;for(let s=0;s<64;s++){const p=B[s];if(!p)continue;const t=p<0?-p:p,v=DUD[s]&1?FAKE:VALUE[t]+PLACE[t][p>0?s:s^56];n+=p>0?v:-v}return n}
// Pawns, open lines and kings: the slower half of the judgement.
const fileW=new Int8Array(8),fileB=new Int8Array(8),topW=new Int8Array(8),topB=new Int8Array(8)
function shape(){
 let n=0,men=0,bw=0,bb=0,qw=0,qb=0;fileW.fill(0);fileB.fill(0);topW.fill(8);topB.fill(-1)
 for(let s=0;s<64;s++){const p=B[s];if(!p||DUD[s]&1)continue;const x=s&7,y=s>>3
  if(p===1){fileW[x]++;if(y<topW[x])topW[x]=y}else if(p===-1){fileB[x]++;if(y>topB[x])topB[x]=y}
  else if(p!==6&&p!==-6)men+=VALUE[p<0?-p:p]
  if(p===3)bw++;else if(p===-3)bb++;else if(p===5)qw++;else if(p===-5)qb++}
 if(bw>1)n+=32;if(bb>1)n-=32
 for(let s=0;s<64;s++){const p=B[s];if(!p||DUD[s]&1)continue;const x=s&7,y=s>>3
  if(p===1){if(fileW[x]>1)n-=9;if((x<1||!fileW[x-1])&&(x>6||!fileW[x+1]))n-=11;if(topB[x]<0||topB[x]>y){let free=true;for(const k of [x-1,x+1])if(k>=0&&k<8&&topB[k]>=0){for(let r=0;r<y;r++)if(B[r*8+k]===-1){free=false;break}}for(let r=0;free&&r<y;r++)if(B[r*8+x]===-1)free=false;if(free)n+=[0,90,56,34,20,12,8,0][y]}}
  else if(p===-1){if(fileB[x]>1)n+=9;if((x<1||!fileB[x-1])&&(x>6||!fileB[x+1]))n+=11;let free=true;for(let k=Math.max(0,x-1);free&&k<=x+1&&k<8;k++)for(let r=y+1;r<8;r++)if(B[r*8+k]===1){free=false;break}if(free)n-=[0,8,12,20,34,56,90,0][y]}
  else if(p===4){if(!fileW[x])n+=fileB[x]?10:20}else if(p===-4){if(!fileB[x])n-=fileW[x]?10:20}
 }
 const late=Math.max(0,1-men/4600);const k=KING[0],q=KING[1]
 if(k>=0){n+=late*(LATE[k]-PLACE[6][k]);if(qb)for(let d=-1;d<2;d++){const x=(k&7)+d;if(x>=0&&x<8&&!fileW[x])n-=13}}
 if(q>=0){n-=late*(LATE[q]-PLACE[6][q^56]);if(qw)for(let d=-1;d<2;d++){const x=(q&7)+d;if(x>=0&&x<8&&!fileB[x])n+=13}}
 // Ahead with little left on the board: drive his king to the edge and bring the own one closer.
 if(men<1500&&k>=0&&q>=0){const m=still(),edge=s=>Math.max(Math.abs((s&7)-3.5),Math.abs((s>>3)-3.5)),near=Math.max(Math.abs((k&7)-(q&7)),Math.abs((k>>3)-(q>>3)));if(m>250)n+=edge(q)*14-near*7;else if(m<-250)n-=edge(k)*14-near*7}
 return n|0
}
function hit(t,by){
 if(t<0)return false
 for(const s of M.bite[by>0?1:0][t])if(B[s]===by&&!(DUD[s]&1))return true
 for(const s of M.hop[t])if(B[s]===2*by)return true
 for(let d=0;d<8;d++){const r=M.ray[d][t];for(let i=0;i<r.length;i++){const s=r[i];if(SHUT[s])break;const p=B[s]*by;if(!p)continue;if(p>0&&!(DUD[s]&1)&&(p===5||p===(d<4?4:3)||p===6&&i===0))return true;break}}
 return false
}
const c0=s=>s>0?0:1
let N=0,L,S
function push(s,t,k,side,prey,kind){
 if(GATES&&GATE[t]>=0){const u=GATE[t];if(B[u]===0&&!SHUT[u]&&u!==s&&!B[t]){if(prey)return;L[N]=s|t<<6|k<<12;S[N++]=HIST[(side>0?0:4096)+s*64+t];return}}
 const q=B[t]*side;if(q>0||q===-6||t===SAFE)return
 if(q<0){if(DUD[s]&1)return;L[N]=s|t<<6|k<<12;S[N++]=1e6+(DUD[t]&1?FAKE:VALUE[-q])*16-VALUE[kind]-(k?400:0)}
 else if(!prey){L[N]=s|t<<6|k<<12;S[N++]=HIST[(side>0?0:4096)+s*64+t]-(k?50:0)}
}
function go(s,type,side,prey,k,kind){
 if(type===2){for(const t of M.hop[s])if(!SHUT[t])push(s,t,k,side,prey,kind);return}
 for(let d=type===3?4:0,e=type===4?4:8;d<e;d++){const r=M.ray[d][s];for(let i=0;i<r.length;i++){const t=r[i];if(SHUT[t])break;push(s,t,k,side,prey,kind);if(B[t]||type===6||GATES&&GATE[t]>=0)break}}
}
function gen(side,ply,prey,cards){
 L=MV[ply];S=MS[ply];N=0;const frozen=ply===ICEPLY?ICE:-1,shell=SAFE;if(ply!==SAFEPLY)SAFE=-1
 const own=cards&&!bound(c0(side),ply)?.bare?LEND[c0(side)]:null
 for(let s=0;s<64;s++){
  const p=B[s]*side;if(p<=0||DUD[s]&2||s===frozen)continue
  if(p===1){
   for(const t of M.bite[side>0?0:1][s])if(B[t]*side<0&&!SHUT[t])push(s,t,0,side,prey,1)
   const one=s-8*side;if(one>=0&&one<64&&!B[one]&&!SHUT[one]){const last=side>0?one>>3<=SUNK:one>>3>=7-SUNK;if(last){L[N]=s|one<<6;S[N++]=9e5}else if(!prey){L[N]=s|one<<6;S[N++]=HIST[(side>0?0:4096)+s*64+one];const two=one-8*side;if((s>>3)===(side>0?6:1)&&!B[two]&&!SHUT[two]&&!(GATES&&GATE[one]>=0)){L[N]=s|two<<6;S[N++]=HIST[(side>0?0:4096)+s*64+two]}}}
  }else go(s,p,side,prey,0,p)
  if(own&&!(DUD[s]&1))for(let i=0;i<own.length;i++)if(own[i].a===p&&!(USED[c0(side)]>>i&1))go(s,own[i].b,side,prey,i+1,p)
 }
 SAFE=shell;const q=RULED>ply?bound(c0(side),ply):null;return q?obey(q,side,ply,prey):N
}
// Makes a move and says what it won. What was there is kept on a stack.
let won=0
function make(code,side,ply){
 const s=code&63,t0=code>>6&63,k=code>>12,p=B[s],kind=p*side,u=UND[ply],c=c0(side);let t=t0;if(GATES&&GATE[t0]>=0&&!B[t0]){const g=GATE[t0];if(!B[g]&&!SHUT[g]&&g!==s)t=g}
 const q=B[t],fake=DUD[t]&1,duds=DUD[s];u[0]=s;u[1]=t;u[2]=p;u[3]=q;u[4]=duds;u[5]=DUD[t];u[6]=h1;u[7]=h2
 const made=kind===1&&(side>0?t>>3<=SUNK:t>>3>=7-SUNK),row=side>0?t:t^56,home=side>0?s:s^56,now=made?5:kind
 won=duds&1?0:VALUE[now]-VALUE[kind]+PLACE[now][row]-PLACE[kind][home]
 if(q){const v=-q*side;won+=fake?FAKE:VALUE[v]+PLACE[v][side>0?t^56:t];if(PAY&&!fake)won+=PAID[v];xor(t,q)}
 xor(s,p);B[s]=0;B[t]=now*side;xor(t,B[t]);DUD[t]=duds;DUD[s]=0;if(kind===6)KING[c]=t
 if(k){USED[c]|=1<<k-1;const i=c*32+k;h1^=zu[i];h2^=zv[i];won-=LEND[c][k-1].cost}
 return q
}
function undo(code,side,ply){const u=UND[ply],c=c0(side);B[u[0]]=u[2];B[u[1]]=u[3];DUD[u[0]]=u[4];DUD[u[1]]=u[5];if(u[2]*side===6)KING[c]=u[0];const k=code>>12;if(k)USED[c]&=~(1<<k-1);h1=u[6];h2=u[7]}
// What somebody could lose to a step he does not see coming: the most every such card would win from him, one by one.
export function dangers(at,side,pairs){
 set(at,-side);RULED=0;const foe=-side;let sum=0
 for(const [a,b] of pairs){
  let top=0
  for(let s=0;s<64;s++){if(B[s]*foe!==a||DUD[s])continue;L=MV[70];S=MS[70];N=0;go(s,b,foe,true,0,a)
   for(let i=0;i<N;i++){const t=L[i]>>6&63,v=DUD[t]&1?0:VALUE[Math.abs(B[t])];if(v<=top)continue;const back=hit(t,side)?VALUE[a]:0;if(v-back>top)top=v-back}}
  sum+=top
 }
 return sum
}
function pick(ply,i,n){const L=MV[ply],S=MS[ply];let b=i;for(let j=i+1;j<n;j++)if(S[j]>S[b])b=j;if(b!==i){const x=L[i],y=S[i];L[i]=L[b];S[i]=S[b];L[b]=x;S[b]=y}return L[i]}
const late=()=>{if((nodes&1023)===0&&performance.now()>ends||nodes>budget)stop=true;return stop}
function calm(side,low,high,ply,score){
 nodes++;if(late())return low
 let best=score;if(best-140<high&&best+140>low)best+=shape()*side
 if(best>=high)return best;const base=best;if(best>low)low=best;if(ply>60)return best
 if(FADE)layer(ply);const n=gen(side,ply,true,false)
 for(let i=0;i<n;i++){
  if(FADE)layer(ply);const code=pick(ply,i,n),t=code>>6&63,gain=B[t]?VALUE[Math.abs(B[t])]:800;if(base+gain+160<low)continue
  make(code,side,ply);const w=won;if(hit(KING[c0(side)],-side)){undo(code,side,ply);continue}
  const v=-calm(-side,-high,-low,ply+1,-(score+w));undo(code,side,ply);if(stop)return best
  if(v>best){best=v;if(v>low)low=v;if(v>=high)return v}
 }
 return best
}
const RED=Array.from({length:32},(_,d)=>Int8Array.from({length:64},(_,i)=>d<3||i<3?0:Math.min(d-2,(.5+Math.log(d)*Math.log(i)/2.1)|0)))
function search(side,depth,low,high,ply,score,free){
 if(FADE)layer(ply);const c=c0(side),bare=FREE&&ply===0,check=!bare&&hit(KING[c],-side);if(check)depth++
 if(depth<=0)return calm(side,low,high,ply,score)
 nodes++;if(late())return low;if(ply>60)return score
 const own=twice&&ply===0,open=ply>ICEPLY&&ply>SAFEPLY,q=RULED>ply?bound(c,ply):null,tag=RULED>ply?Math.imul((ply+1)*64+(ply>1?UND[ply-2][1]:0)+(ply?Math.abs(UND[ply-1][2])*4096:0)+77,-1640531527):0,a=(side>0?h1:h1^zs[0])^tag,b=(side>0?h2:h2^zs[1])^Math.imul(tag,31),at=a&SIZE-1,pv=high-low>1;let best=-MATE*2,first=0
 if(open&&!own&&tKey[at]===b){
  const info=tInfo[at],d=info>>2,f=info&3;let v=tVal[at];if(v>MATE-200)v-=ply;else if(v<200-MATE)v+=ply
  first=tMove[at];if(d>=depth&&!pv&&(f===0||f===1&&v>=high||f===2&&v<=low))return v
 }
 if(free&&!whole&&!check&&!pv&&!own&&depth>2&&score>=high&&open&&Math.abs(high)<MATE-200){
  let men=0;for(let s=0;s<64&&men<2;s++){const p=B[s]*side;if(p>1&&p<6&&!(DUD[s]&1))men++}
  if(men>1){UND[ply][1]=-1;UND[ply][2]=0;const v=-search(-side,depth-3-(depth>6?1:0),-high,1-high,ply+1,-score,false);if(stop)return low;if(v>=high)return v>MATE-200?high:v}
 }
 if(FADE)layer(ply);const n=gen(side,ply,false,ply<4);if(first||KILL[ply*2])for(let i=0;i<n;i++){const m=MV[ply][i];if(m===first)MS[ply][i]=2e9;else if(m===KILL[ply*2])MS[ply][i]=Math.max(MS[ply][i],8e5);else if(m===KILL[ply*2+1])MS[ply][i]=Math.max(MS[ply][i],7e5)}
 let shy=false,legal=0,start=low,mine=0;const thin=!whole&&!check&&!pv&&depth<3&&score+depth*130+60<low
 for(let i=0;i<n;i++){
  if(FADE)layer(ply);const code=pick(ply,i,n),s=code&63,t=code>>6&63,prey=make(code,side,ply),w=won;if(!bare&&hit(KING[c],-side)){undo(code,side,ply);continue}
  const bold=hit(KING[1-c],side);if(bold&&q?.peace){undo(code,side,ply);shy=true;continue}
  legal++;const up=score+w+(ZAP&&bold?80:0),quiet=!prey&&!(code>>12)&&!bold
  if(thin&&quiet&&legal>1&&best>-MATE+200){undo(code,side,ply);continue}
  let v
  if(own)v=search(side,depth-1,low,high,ply+1,up,false)
  else if(legal===1)v=-search(-side,depth-1,-high,-low,ply+1,-up,true)
  else{
   const r=quiet&&!check&&!whole?RED[Math.min(31,depth)][Math.min(63,legal)]:0
   v=-search(-side,depth-1-r,-low-1,-low,ply+1,-up,true)
   if(v>low&&r)v=-search(-side,depth-1,-low-1,-low,ply+1,-up,true)
   if(v>low&&v<high)v=-search(-side,depth-1,-high,-low,ply+1,-up,true)
  }
  undo(code,side,ply);if(stop)return best>-MATE*2?best:low
  if(v>best){best=v;mine=code;if(v>low){low=v;if(v>=high){if(!prey&&!(code>>12)){if(KILL[ply*2]!==code){KILL[ply*2+1]=KILL[ply*2];KILL[ply*2]=code}const i=(side>0?0:4096)+s*64+t;HIST[i]=Math.min(5e5,HIST[i]+depth*depth*16)}break}}}
 }
 if(!legal)return shy?score:check?ply-MATE:0
 if(open&&!own&&(tKey[at]!==b||(tInfo[at]>>2)<=depth||pv)){let v=best;if(v>MATE-200)v+=ply;else if(v<200-MATE)v-=ply;tKey[at]=b;tMove[at]=mine;tVal[at]=v;tInfo[at]=Math.max(0,depth)<<2|(best>=high?1:best<=start?2:0)}
 return best
}
// `next` is whose move it is where the search begins.
function set(at,next,double){
 load(at);twice=!!double;START=c0(next);ICEPLY=at.ice>=0?((at.iceSide??-next)===next?0:1):-1;SAFEPLY=at.safe>=0?((at.safeSide??next)===next?1:0):-1
 RULED=0;FADE=0
 // `fading` lists [square, other end or -1, owner, left]: it goes when the other side has made that many moves.
 if(at.fading?.length){for(let k=1;k<DEPTHS;k++){HOLES[k].set(at.shut);DOORS[k].fill(-1);if(at.gate)DOORS[k].set(at.gate)}
  for(const [s,t,owner,left] of at.fading){const from=left*2-(-owner===next?1:0);if(from<DEPTHS)FADE=Math.max(FADE,from);for(let k=Math.max(1,from);k<DEPTHS;k++)if(t<0)HOLES[k][s]=0;else DOORS[k][s]=DOORS[k][t]=-1}}
 for(const c of [0,1])if(RULE[c])RULED=Math.max(RULED,RULE[c].left*2+(c===START?0:1))
 RULED=Math.max(RULED,FADE)
}
function begin(ms,most=Infinity){nodes=0;stop=false;ends=performance.now()+ms;budget=most;KILL.fill(0);for(let i=0;i<HIST.length;i++)HIST[i]>>=3}
// The worth of one position for whoever is to move, in hundredths of a pawn.
export function worth(at,side,depth,most=6000,ms=1000){
 begin(ms,most);set(at,side,at.extra);const base=still()*side;let v=base+shape()*side
 // Somebody is far ahead: is there a short mate? For that nothing may be skipped.
 if(Math.abs(base)>450&&depth>5&&!at.extra){
  const end=ends;ends=performance.now()+ms*.4;whole=true
  for(let d=1;d<=(ms>500?9:5);d++){const w=search(side,d,-MATE,MATE,0,base,false);if(stop)break;v=w;if(Math.abs(w)>MATE-200)break}
  whole=false;ends=end;stop=false;if(Math.abs(v)>MATE-200)return v
 }
 for(let d=at.extra?1:0;d<=depth;d++){const w=search(side,d,-MATE,MATE,0,base,!at.extra);if(stop)break;v=w;if(Math.abs(w)>MATE-200&&MATE-Math.abs(w)<=d)break}
 return v
}
// Plans are positions after something was done, and whose turn it is there. Every one is followed deeper and deeper, the best looking first,
// and the ones that fall behind are dropped on the way. A plan with `coin` is half two moves in a row and half none.
export function compare(plans,me,{ms=400,deepest=30,margin=0,keep=60}={}){
 begin(ms);const t0=performance.now(),one=(p,d,low,high)=>{
  low-=p.base;high-=p.base
  if(p.coin){set(p.at,me,true);const base=still()*me,x=search(me,d+1,-MATE,MATE,0,base,false);if(p.sure)return x+p.base;set(p.at,-me);const y=-search(-me,d,-MATE,MATE,0,-base,false);return (x+y)/2+p.base}
  // A plan that leaves him his move is looked at just as far as one that has made it.
  set(p.at,p.next,p.at.extra&&p.next===me);const base=still()*me
  return p.next===me?search(me,d+1,low,high,0,base,false)+p.base:-search(-me,d,-high,-low,0,-base,true)+p.base
 }
 let list=[...plans],done=0;for(const p of list)p.v=-MATE*2
 for(let d=0;d<=deepest;d++){
  let best=-MATE*2;const fresh=[]
  for(const p of list){
   const low=best-margin;let v
   if(d<2||p.must||best===-MATE*2)v=one(p,d,-MATE*2,MATE*2)
   else{v=one(p,d,low-1,low);if(v>=low&&!stop)v=one(p,d,low-1,MATE*2)}
   if(stop)break
   fresh.push([p,v]);if(v>best)best=v
  }
  // A round that was cut short still counts for what it saw, as long as the old favourite was among it.
  if(stop&&fresh.length<2)break
  for(const [p,v] of fresh)p.v=v
  if(stop){const seen=new Set(fresh.map(f=>f[0]));list=[...list.filter(p=>seen.has(p)).sort((x,y)=>y.v-x.v),...list.filter(p=>!seen.has(p))];break}
  done=d;list.sort((x,y)=>y.v-x.v);if(d>0){const cut=Math.max(6,Math.round(keep/(1<<Math.max(0,d-1))));list=list.filter((p,i)=>i<cut||p.must||p.stay&&i<cut*2)}
  if(list.length<2||best>MATE-200&&MATE-best<=d+2||best<200-MATE&&d>3)break
  if(performance.now()-t0>ms*.6)break
 }
 return {list,depth:done,nodes}
}
