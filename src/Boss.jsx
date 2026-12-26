// The boss has cards nobody else ever holds. Each is slammed down in the middle for everybody to see.
import {useEffect} from 'react'
import {calm} from './spells'
const art={
 meteor:<><circle cx="100" cy="150" r="60" fill="#ff5a1c22"/><path d="M168 22L112 118L138 128Z" fill="#ff8a2c"/><path d="M150 14L92 104L122 116Z" fill="#ffd34a"/><circle cx="96" cy="142" r="34" fill="#5a3a4a" stroke="#ff8a2c" strokeWidth="7"/><circle cx="86" cy="134" r="7" fill="#38222e"/><circle cx="106" cy="152" r="9" fill="#38222e"/><circle cx="104" cy="130" r="4" fill="#38222e"/></>,
 summon:<><ellipse cx="100" cy="188" rx="66" ry="18" fill="#a04bff44" stroke="#d39bff" strokeWidth="5"/><path d="M100 60L112 96L150 96L120 118L131 156L100 133L69 156L80 118L50 96L88 96Z" fill="none" stroke="#d39bff" strokeWidth="6" strokeLinejoin="round"/><path d="M58 186Q58 158 72 150Q62 134 76 130Q90 134 80 150Q94 158 94 186ZM106 186Q106 158 120 150Q110 134 124 130Q138 134 128 150Q142 158 142 186Z" fill="#1a0a2c" stroke="#d39bff" strokeWidth="5" strokeLinejoin="round"/></>,
 betray:<><path d="M24 108Q100 34 176 108Q100 182 24 108Z" fill="#f4e8ff" stroke="#c21f4a" strokeWidth="8"/><circle cx="100" cy="108" r="34" fill="#c21f4a"/><path d="M100 108m-20 0a20 20 0 1 1 20 20a13 13 0 1 1 13 -13a7 7 0 1 1 -7 -7" fill="none" stroke="#1a0410" strokeWidth="6" strokeLinecap="round"/><path d="M40 62L28 42M72 44L66 22M128 44L134 22M160 62L172 42" stroke="#c21f4a" strokeWidth="7" strokeLinecap="round"/></>,
 rage:<><path d="M100 26Q150 66 142 118Q160 104 158 90Q184 140 142 180Q116 200 84 192Q36 178 44 126Q50 96 74 84Q70 104 82 112Q76 62 100 26Z" fill="#ff3a1c" stroke="#5a0a0a" strokeWidth="6" strokeLinejoin="round"/><path d="M70 128L94 142M130 128L106 142" stroke="#1a0410" strokeWidth="9" strokeLinecap="round"/><path d="M74 168Q100 150 126 168" fill="none" stroke="#1a0410" strokeWidth="9" strokeLinecap="round"/></>,
 revive:<><path d="M100 182Q26 132 40 84Q58 46 100 82Q142 46 160 84Q174 132 100 182Z" fill="#c21f4a" stroke="#4a0414" strokeWidth="7" strokeLinejoin="round"/><path d="M104 74L86 104L112 116L92 150" fill="none" stroke="#1a0410" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/></>
}
export const WRATHS={meteor:'Meteor',summon:'Summon',betray:'Betrayal',rage:'Rage',revive:'Second Life'}
export default function Wrath({kind,done}){
 useEffect(()=>{const t=setTimeout(done,calm()?900:1900);return ()=>clearTimeout(t)},[])
 return <div className={'wrath'+(calm()?' still':'')} role="status" aria-label={WRATHS[kind]}><div><svg viewBox="0 0 200 280" aria-hidden="true"><rect x="6" y="6" width="188" height="268" rx="16" fill="#12061e" stroke="#c86bff" strokeWidth="6"/><rect x="16" y="16" width="168" height="248" rx="10" fill="none" stroke="#5a2a8a" strokeWidth="3"/>{art[kind]}<path d="M16 222H184V254Q184 264 174 264H26Q16 264 16 254Z" fill="#4a0a5c"/></svg><strong>{WRATHS[kind]}</strong></div></div>
}
export const Hearts=({n})=><span className="hearts" aria-label={n+' lives'}>{[1,2].map(i=><svg key={i} viewBox="0 0 24 22" className={i<=n?'':'empty'} aria-hidden="true"><path d="M12 20Q1 12 3 6Q6 0 12 6Q18 0 21 6Q23 12 12 20Z"/></svg>)}</span>
