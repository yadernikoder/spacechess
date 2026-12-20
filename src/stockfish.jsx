import {useEffect,useRef,useState} from 'react'
export function Evaluation({chess,black}){
 const [score,report]=useState(null)
 const engine=useRef()
 const fen=chess.fen(),terminal=chess.isGameOver()
 useEffect(()=>{
 let sf,ready=false,current=null,next=null,failed=false
 const fail=()=>{failed=true;report({error:true});sf?.terminate()}
 const start=()=>{
 if(!ready||current||!next||failed)return
 current=next;next=null
 sf.postMessage('position fen '+current)
 sf.postMessage('go depth 17 movetime 1500')
 }
 engine.current=(fen)=>{
 next=fen
 if(failed)return
 report(null)
 if(current)sf.postMessage('stop')
 else start()
 }
 try{
 sf=new Worker('./engine/stockfish-19-lite-single.js')
 sf.onerror=fail
 sf.onmessage=({data})=>{
 if(typeof data!=='string')return
 if(data==='uciok'){sf.postMessage('setoption name Hash value 16');sf.postMessage('isready');return}
 if(data==='readyok'){ready=true;start();return}
 if(data.startsWith('bestmove')){current=null;start();return}
 if(!current||next||!data.startsWith('info ')||/upperbound|lowerbound/.test(data))return
 const m=data.match(/\bscore (cp|mate) (-?\d+)/)
 if(!m)return
 const v=Number(m[2])*(current.split(' ')[1]==='w'?1:-1)
 const mate=m[1]==='mate'
 report({fen:current,depth:Number(data.match(/\bdepth (\d+)/)?.[1]),value:mate?Math.sign(v)*99:v/100,mate:mate?v:null})
 }
 sf.postMessage('uci')
 }catch{fail()}
 return()=>sf?.terminate()
 },[])
 useEffect(()=>engine.current(terminal?null:fen),[fen,terminal])
 const shown=terminal?{value:chess.isCheckmate()?(chess.turn()==='w'?-99:99):0}:score?.fen===fen?score:null
 const v=shown?.value??0
 const label=terminal?(v?'#':'½'):score?.error?'!':!shown?'…':shown.mate?(v<0?'−':'')+'M'+Math.abs(shown.mate):(v>0?'+':'')+v.toFixed(Math.abs(v)>=10?0:1)
 const title='Stockfish 19 Lite · '+(score?.error?'Unable to load':shown?'White perspective '+label+(shown.depth?' · depth '+shown.depth:''):'Analyzing…')
 return <div className={'bar fish '+(black?'reverse':'')} role="meter" aria-label={title} title={title} aria-valuemin={-99} aria-valuemax={99} aria-valuenow={v}>
 <div style={{height:(50+49*Math.tanh(v/4))+'%'}}/><strong className={v<0?'leadBlack':''}>{label}</strong></div>
}
