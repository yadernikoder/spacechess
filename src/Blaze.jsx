// A picture on fire, for somebody who cannot stop winning.
export default function Blaze({n}){
 if(!(n>=3))return null
 return <svg className="blaze" viewBox="0 0 120 120" aria-hidden="true">{Array.from({length:11},(_,i)=>{const a=i/11*360,h=18+(i*7)%11;return <g key={i} transform={`rotate(${a} 60 60)`}><path style={{'--d':-(i*.37%1)+'s'}} d={`M46 19Q48 ${10-h*.3} 60 ${6-h*.55}Q58 5 68 8Q74 12 73 20Z`} fill={i%3?'#ff7a1c':'#ff4a1c'}/><path style={{'--d':-(i*.53%1)+'s'}} d={`M52 19Q53 ${13-h*.2} 61 ${10-h*.25}Q61 11 67 20Z`} fill="#ffd34a"/></g>})}</svg>
}
