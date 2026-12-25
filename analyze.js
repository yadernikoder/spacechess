import {Chess} from './chess.js'

export const guide={
 Brilliant:['#46f9e3','!!','A sound piece sacrifice for an advantage or forced mate'],
 Wonderful:['#f9ce62','★','The only clear win, at least two pawns ahead of the next move'],
 Great:['#70bfff','!','A difficult standout move, free capture or only way to stay equal'],
 Best:['#93ed8c','★','One of the top three Stockfish lines without a significant loss'],
 Fork:['#ef9cff','⑂','The attacker is safe and threatens two targets. Check counts, and other captures must gain material after a recapture.'],
 Good:['#91e8a0','✓','Keeps the position close to the best line'],
 'Slight Inaccuracy':['#ffe790','?!','Gives up 0.4 to under 1 pawn of evaluation'],
 Bad:['#ffba63','?','Gives up 1 to 2 pawns of evaluation'],
 Terrible:['#ff914f','×','A bigger swing or a move into a nearly lost position'],
 Blunder:['#ff627e','??','Gives away a piece without enough compensation'],
 Worst:['#e88aff','☠','The single lowest evaluated move with a significant loss'],
 'Missed Chance':['#ffab76','M','Missed a checkmate in one']
}
const val={k:10000,q:900,r:500,b:320,n:320,p:100}
const uci=m=>m.from+m.to+(m.promotion||'')
// A defended attacker still fails the safety test if it can be taken.
function takesAttacker(reply,move){
 return !!reply.captured&&(reply.to===move.to||
   reply.isEnPassant()&&reply.to[0]+reply.from[1]===move.to)
}
export function safeFork(c,move,replies=c.moves({verbose:true})){
 if(!replies.length||replies.some(r=>takesAttacker(r,move)))return false
 const targets=c.board().flat().filter(p=>p&&p.color===c.turn()&&p.type!=='p'&&c.attackers(p.square,move.color).includes(move.to))
 if(targets.length<2)return false
 // A pinned piece can attack a square geometrically but may not be able to move there.
 const fen=c.fen().split(' ')
 fen[1]=move.color;fen[3]='-'
 const probe=new Chess(fen.join(' '))
 const legal=probe.moves({square:move.to,verbose:true})
 let threats=0
 for(const target of targets){
 if(target.type==='k')threats++
 else {
 const capture=legal.find(m=>m.to===target.square)
 if(!capture)continue
 // Account for defenders revealed by the capture, including legal king recaptures.
 probe.move(capture)
 const taken=probe.moves({verbose:true}).some(r=>takesAttacker(r,capture))
 probe.undo()
 if(!taken||val[target.type]>val[capture.promotion||capture.piece])threats++
 }
 if(threats>=2)return true
 }
 return false
}
function exposed(board,color){
 const fen=board.fen().split(' ')
 if(fen[1]!==color){fen[1]=color;fen[3]='-'}
 const c=new Chess(fen.join(' '))
 const result=new Map()
 for(const m of c.moves({verbose:true})){
 if(!m.captured||m.captured==='k'||m.isEnPassant())continue
 c.move(m)
 const trade=c.moves({verbose:true}).some(r=>r.to===m.to&&r.captured)?val[m.promotion||m.piece]:0
 c.undo()
 const gain=val[m.captured]-trade
 if(gain>(result.get(m.to)||0))result.set(m.to,gain)
 }
 return result
}
export function gradePosition({fen,san,index,recaptured},lines){
 const c=new Chess(fen),before=new Chess(fen),move=c.move(san)
 const missed=move.san.endsWith('#')?null:before.moves().find(s=>s.endsWith('#'))
 const rank=lines.findIndex(l=>l.move===uci(move))
 const actual=lines[rank].value,loss=lines[0].value-actual
 const gap=rank===0&&lines.length>1?actual-lines[1].value:0
 const second=lines[1]?.value
 const reply=c.moves({verbose:true})
 const free=move.captured&&(!recaptured||val[move.captured]-val[recaptured]>=150)&&!reply.some(r=>takesAttacker(r,move))
 const fork=safeFork(c,move,reply)
 let sac
 if(!c.isGameOver()){
 const old=before.inCheck()?new Map():exposed(before,c.turn())
 const offered=exposed(c,c.turn())
 for(const [sq,gain] of offered){
 const type=c.get(sq).type
 if(type==='p'||gain-(val[move.captured]||0)-(move.promotion?val[move.promotion]-100:0)<150)continue
 if(sq!==move.to&&(old.get(sq)||0)>=gain)continue
 if(!sac||val[type]>val[sac])sac=type
 }
 }
 const last=rank>0&&rank===lines.length-1&&lines[rank-1].value>actual
 const worst=last&&loss>=40
 const grade=missed?'Missed Chance':
 sac&&actual>=80&&loss<40?'Brilliant':
 gap>=200&&actual>=300&&second<200?'Wonderful':
 sac&&loss>=150?'Blunder':
 worst?'Worst':
 loss>200||loss>=100&&actual<=-300&&lines[0].value>-200?'Terrible':
 loss>=100?'Bad':loss>=40?'Slight Inaccuracy':
 fork?'Fork':
 free||gap>=90||gap>=50&&Math.abs(actual)<=40&&second<=-60?'Great':
 rank<3?'Best':'Good'
 const extra=[fork&&'Fork',last&&'Worst',rank<3&&'Best'].filter(x=>x&&x!==grade)
 const detail=[grade,...extra,'Stockfish #'+(rank+1)+' of '+lines.length].join(' · ')
 return {index,san,grade,sac,missed,worst,rank:rank+1,loss,detail,extra}
}

// A move no engine would list: compare the best ordinary move with where the card led.
export function gradeCard({fen,after,index,to,captured,promotion,type},best,reply){
 const actual=-reply,loss=best-actual,c=new Chess(after),before=new Chess(fen),foe=c.turn()
 let sac
 if(!c.isGameOver()){
  const old=before.inCheck()?new Map():exposed(before,foe)
  for(const [sq,gain] of exposed(c,foe)){
   const kind=c.get(sq).type
   if(kind==='p'||gain-(val[captured]||0)-(promotion?val[promotion]-100:0)<150)continue
   if(sq!==to&&(old.get(sq)||0)>=gain)continue
   if(!sac||val[kind]>val[sac])sac=kind
  }
 }
 const grade=sac&&actual>=80&&loss<40?'Brilliant':sac&&loss>=150?'Blunder':loss<=-150?'Great':loss>200||loss>=100&&actual<=-300&&best>-200?'Terrible':loss>=100?'Bad':loss>=40?'Slight Inaccuracy':loss<=0?'Best':'Good'
 return {index,grade,sac,loss,type}
}
// Use only complete MultiPV iterations so every legal move is compared at the same depth.
export function createRanker(){
 const sf=new Worker('./engine/stockfish-19-lite-single.js')
 const queue=[]
 let ready=false,job,lines,complete,depth,failed=false
 const api={postMessage(data){if(failed)return unavailable(data);queue.push(data);start()},terminate(){sf.terminate()}}
 function unavailable(data){api.onmessage?.({data:{...data,grade:'Unavailable'}})}
 function start(){
 if(!ready||job||!queue.length)return
 job=queue.pop()
 if(job.after)return card()
 job.count=new Chess(job.fen).moves().length
 lines=[];complete=null;depth=0
 sf.postMessage('setoption name MultiPV value '+job.count)
 sf.postMessage('position fen '+job.fen)
 sf.postMessage('go depth 10 movetime 650')
 }
 // Two short searches: the position before the card and the one after it.
 function card(){
 job.scores=[];complete=null;depth=0;lines=[]
 const king=new Chess(job.after,{skipValidation:true}),foe=king.turn()==='w'?'b':'w',home=king.board().flat().find(p=>p?.type==='k'&&p.color===foe)
 if(!home||king.isAttacked(home.square,king.turn())){unavailable(job);job=null;return start()}
 if(king.isCheckmate()||king.isStalemate()){unavailable(job);job=null;return start()}
 sf.postMessage('setoption name MultiPV value 1')
 sf.postMessage('position fen '+job.fen);sf.postMessage('go depth 10 movetime 450')
 }
 sf.onerror=()=>{failed=true;sf.terminate();if(job)unavailable(job);queue.splice(0).forEach(unavailable)}
 sf.onmessage=({data:s})=>{
 if(typeof s!=='string')return
 if(s==='uciok'){sf.postMessage('setoption name Hash value 16');sf.postMessage('isready');return}
 if(s==='readyok'){ready=true;start();return}
 if(!job)return
 if(job.after){
 const v=/upperbound|lowerbound/.test(s)?null:s.match(/^info depth \d+.*? score (cp|mate) (-?\d+)/)
 if(v)job.now=v[1]==='mate'?Math.sign(Number(v[2]))*(30000-Math.abs(v[2])):Number(v[2])
 if(!s.startsWith('bestmove'))return
 job.scores.push(job.now??0);job.now=undefined
 if(job.scores.length<2){sf.postMessage('position fen '+job.after);sf.postMessage('go depth 10 movetime 450');return}
 try{api.onmessage({data:gradeCard(job,...job.scores)})}catch(e){unavailable(job)}
 job=null;start();return
 }
 if(s.startsWith('bestmove')){
 try{
 if(complete)api.onmessage({data:gradePosition(job,complete)})
 else unavailable(job)
 }catch(e){console.warn(e);unavailable(job)}
 job=null;start();return
 }
 const m=s.match(/^info depth (\d+).*? multipv (\d+) score (cp|mate) (-?\d+) .*?\bpv (\S+)/)
 if(!m||/upperbound|lowerbound/.test(s))return
 if(depth!==m[1]){depth=m[1];lines=[]}
 const v=Number(m[4])
 lines[Number(m[2])-1]={move:m[5],value:m[3]==='mate'?Math.sign(v)*(30000-Math.abs(v)):v}
 if(Number(m[2])===job.count&&lines.length===job.count&&new Set(lines.filter(Boolean).map(l=>l.move)).size===job.count)complete=lines.slice()
 }
 sf.postMessage('uci')
 return api
}
