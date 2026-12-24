// A small queue around the bundled Stockfish. Every answer is scored for the side to move.
export function openFish(){
 let worker,line=Promise.resolve(),dead=false,wake,settle
 const ready=new Promise(resolve=>{wake=resolve})
 const fail=()=>{dead=true;wake();settle?.(null)}
 try{
  worker=new Worker('./engine/stockfish-19-lite-single.js')
  worker.onerror=fail
  worker.addEventListener('message',({data})=>{
   if(data==='uciok'){worker.postMessage('setoption name Hash value 16');worker.postMessage('isready')}
   if(data==='readyok')wake()
  })
  worker.postMessage('uci')
  setTimeout(()=>wake(),9000)
 }catch{fail()}
 const run=(fen,depth,ms)=>new Promise(resolve=>{
  if(dead)return resolve(null)
  let best=null
  const finish=value=>{clearTimeout(timer);worker.removeEventListener('message',hear);settle=null;resolve(value)}
  const timer=setTimeout(()=>{worker.postMessage('stop');finish(best)},ms+2500)
  settle=finish
  const hear=({data})=>{
   if(typeof data!=='string')return
   if(data.startsWith('bestmove')){finish(best&&{...best,move:data.split(' ')[1]});return}
   const m=/upperbound|lowerbound/.test(data)?null:data.match(/\bscore (cp|mate) (-?\d+)/)
   if(!m)return
   const v=Number(m[2])
   best={score:m[1]==='cp'?v:v>0?10000-v*10:-10000-v*10,pv:data.match(/ pv (.+)$/)?.[1].split(' ')||[]}
  }
  worker.addEventListener('message',hear)
  worker.postMessage('position fen '+fen)
  worker.postMessage('go depth '+depth+' movetime '+ms)
 })
 return {
  ask(fen,depth=12,ms=800){return line=line.then(()=>ready).then(()=>run(fen,depth,ms))},
  close(){dead=true;settle?.(null);worker?.terminate()}
 }
}
