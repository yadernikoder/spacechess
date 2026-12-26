import {Comet} from './particles'
import {Piece} from './art'
const locate=(sq,black)=>{
 const x=sq.charCodeAt(0)-97,y=8-Number(sq[1])
 return [(black?7-x:x)+.5,(black?7-y:y)+.5]
}
export function Mark({grade,marks}){
 if(grade==='Best')return <span className="bestStar">★</span>
 if(grade==='Forced')return <svg className="arrowMark" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9H12V3.500L22.500 12L12 20.500V15H2Z" fill="currentColor"/></svg>
 return grade==='Brilliant'?<img className="brilliantMark" alt="!!" src="./brilliant.png"/>:marks[grade]
}
export function Trail({move,black}){
 const [x,y]=locate(move.from,black),[a,b]=locate(move.to,black)
 const cy=move.isEnPassant()?y:b
 return <div className="flight" aria-hidden="true">
 <Comet x={x} y={y} a={a} b={b} knight={move.piece==='n'} capture={!!move.captured} color={move.color}/>
 {move.captured&&<div className="vanish" style={{left:a*12.5+'%',top:cy*12.5+'%'}}><Piece p={{color:move.color==='w'?'b':'w',type:move.captured}}/></div>}
 <div className="splash" style={{left:a*12.5+'%',top:b*12.5+'%','--ink':move.captured?'#ff7448':'#fff3ab'}}>{Array.from({length:12},(_,i)=><i key={i} style={{rotate:i*30+'deg'}}/>)}</div>
 </div>
}
export function Reaction({move,black,scene,marks}){
 const [x,y]=locate(move.to,black)
 const {grade,color,text,tag,p}=scene
 const type=grade.split(' ')[0]
 return <div className={'popFX '+type} style={{'--hue':color,'--bx':(x-4+.32)*12.5+'%','--by':(y-4-.33)*12.5+'%'}} aria-live="polite">
 <div className="comic"/><div className="prism"/><div className="orbit"/><div className="orbit inner"/>
 <div className="ripple"/>
 <div className="spokes">{Array.from({length:24},(_,i)=><i key={i} style={{rotate:i*15+'deg',animationDelay:(i%3)*.04+'s'}}/>)}</div>
 <div className="callout"><strong>{text}</strong><small>{grade} · {move.san}{grade==='Missed Chance'?' · '+tag:''}</small></div>
 <div className="fly"><div className="medal"><Mark grade={grade} marks={marks}/></div></div>
 {grade==='Brilliant'&&<div className="offering"><Piece p={p}/></div>}
 </div>
}
