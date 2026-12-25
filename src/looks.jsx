import {useEffect,useState} from 'react'
// How every skin looks. Ids and rarity live in skins.mjs, which the server shares.
export const TINTS=['#8fb4ff','#b57bff','#ff5fae','#ffcf4a']
// Gloves: light, dark, shade, shine, the three colours of the sleeve, and the trim.
export const GLOVES={
 '':['#a274ee','#6b3fc0','#4a2794','#d9c2ff','#3a2f86','#231b5c','#140f3a','#f6cf62'],
 ember:['#ff8a4a','#c93a1c','#8a1f12','#ffd2a8','#5a1a1a','#351010','#1c0808','#ffd866'],
 moss:['#8fcf5a','#4a8a2c','#2d5a1c','#dcf7b8','#2f4a24','#1c3018','#0e1a0d','#f0d98a'],
 frost:['#b8ecff','#5aa8dc','#3673ab','#ffffff','#2c5a86','#1a3a5e','#0c2038','#e6f7ff'],
 shadow:['#4a4658','#1c1a26','#0c0b12','#8f88ab','#24202e','#14121b','#08070c','#c23a4e'],
 bone:['#fff6e0','#d8c49a','#a08a60','#ffffff','#4a3a2c','#2e2219','#19120d','#8a2c2c'],
 gold:['#ffe27a','#d8941c','#9a5c0a','#fffbe0','#7a1c30','#4a0f20','#260710','#fff3b8']
}
// Pieces: three stops for the light side, three for the dark, then trim, metal and glow for the 3D board.
export const PIECES={
 jade:{w:['#f0fff4','#b4e8c8','#7cc4a0'],b:['#3f8a68','#1a5440','#0c3226'],trim:'#ffd27a'},
 clay:{w:['#fff0e0','#f0c8a4','#d09a70'],b:['#a8583a','#743422','#481c14'],trim:'#e8dcc8'},
 candy:{w:['#ffffff','#ffd4ec','#ff9ed0'],b:['#a64ad8','#7028a8','#481478'],trim:'#7ff0e8'},
 ice:{w:['#ffffff','#d4f2ff','#98d4f4'],b:['#3a78b8','#1c4680','#0e2850'],trim:'#ffffff',metal:.35},
 neon:{w:['#f4fffb','#a8fff0','#4ae8d8'],b:['#3a1c5c','#1c0c34','#0c0418'],trim:'#ff3fd0',glow:{w:'#18a898',b:'#5a10a0'}},
 royal:{w:['#fffbe0','#ffd866','#d8941c'],b:['#5c5470','#2c2838','#14121c'],trim:'#ffe9a0',metal:.8}
}
export const BACKS={
 emerald:['#2fa86a','#0f5a38','#052a1a','#d8f0b8'],ink:['#4a5a8a','#222c50','#0c1024','#b8c8f0'],sakura:['#ff9cc4','#c8447c','#6a1c44','#fff0f6'],
 sunset:['#ffb04a','#d8483a','#5a1450','#ffe9a8'],galaxy:['#8a5aff','#3a1c90','#0c0630','#8ff0ff'],leaf:['#fff0a8','#d8a02c','#7a4a08','#5a2c06']
}
// Boards: light and dark squares, the two of the last move, then the frame and its inner edge for the 3D table.
export const BOARDS={
 mint:['#e2f3e4','#5b9a7c','#d6d07a','#a8a647','#143528','#2f6b52'],sand:['#f5e3bd','#b98a52','#eec061','#c98f34','#3f2a16','#7a5630'],
 ocean:['#d3ecfa','#3f7fae','#9fd8c0','#5aa694','#0f2a44','#2a5c86'],rose:['#ffe4ec','#c4708f','#ffc08a','#d98a5c','#42182c','#8a3f5e'],
 lava:['#f0a35a','#3d1a1f','#ffd84a','#a8421c','#160709','#7a2412'],star:['#ecdca4','#241c4c','#9fb8ff','#5a5ac4','#0a0720','#c79a3a']
}
// Skies: the gradient, the glow round the moon, the moon, five rows of hills, whether trees grow, and what else hangs there.
export const SKIES={
 '':{g:['#0d0d21','#382967','#cd86c9'],halo:'#f9ceff',moon:'#fff2db',hills:['#654990','#473373','#2c2356','#191635','#100f24'],trees:true},
 crimson:{g:['#1c0713','#7a1f3a','#ff9a5c'],halo:'#ffb08a',moon:'#ffe2c4',hills:['#8a2c48','#661f3c','#43152e','#270c20','#150612'],trees:true},
 lagoon:{g:['#041a2a','#0f5a73','#7fe0cf'],halo:'#b8fff0',moon:'#f0fffa',hills:['#2c8a92','#1d6a78','#12495a','#0b2e3e','#061a26'],trees:true},
 aurora:{g:['#04101f','#0d2f4a','#1f6a72'],halo:'#c8fff0',moon:'#f4fff8',hills:['#3c6a86','#2a4d6a','#1a334c','#0f2033','#07121f'],trees:true,extra:'aurora'},
 desert:{g:['#0c1030','#3f3a78','#f2a878'],halo:'#ffe0b0',moon:'#fff6dc',hills:['#c07a5c','#9a5a50','#6e3f48','#45293a','#241728'],extra:'dunes'},
 nebula:{g:['#07041a','#1d0f45','#3a1460'],halo:'#ff9ee8',moon:'#ffe8ff',hills:['#4a2a78','#351d5e','#231345','#150b2e','#0a051a'],extra:'nebula'},
 void:{g:['#010104','#07050f','#140a1e'],halo:'#ffb45e',moon:null,hills:['#1d1426','#150e1e','#0e0916','#08050e','#030207'],extra:'hole'}
}
export const pieceVars=(...sides)=>Object.fromEntries(sides.flatMap(([c,id])=>PIECES[id]?[['--ink'+c,`url(#sk-${id}-${c})`]]:[]))
export const backVars=id=>{const b=BACKS[id];return b?{'--bk':`radial-gradient(circle at 50% 50%,${b[0]},${b[1]} 58%,${b[2]})`,'--bs':b[3]}:{'--bk':'radial-gradient(circle at 50% 50%,#b53349,#6a1530 58%,#360b21)','--bs':'#e6bf86'}}
export const Inks=()=><svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs>{Object.entries(PIECES).flatMap(([id,p])=>['w','b'].map(c=><linearGradient key={id+c} id={`sk-${id}-${c}`} x2=".6" y2="1">{p[c].map((v,i)=><stop key={i} offset={[0,.57,1][i]} stopColor={v}/>)}</linearGradient>))}</defs></svg>
const key='spacechess.wear'
export const worn=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
const root=()=>{if(typeof document==='undefined')return;const b=BOARDS[worn().board],s=document.documentElement.style;['--bl','--bd','--bll','--bld'].forEach((k,i)=>b?s.setProperty(k,b[i]):s.removeProperty(k))}
export const keepWear=wear=>{const text=JSON.stringify(wear||{});try{if(localStorage.getItem(key)===text)return;localStorage.setItem(key,text)}catch{}root();dispatchEvent(new Event('wear'))}
root()
// Emotes are owned, not worn. The device remembers which, for the menu in the game.
export const keepOwn=own=>{try{localStorage.setItem('spacechess.emotes',JSON.stringify((own||[]).filter(k=>k.startsWith('emote:')).map(k=>k.slice(6))))}catch{}}
export const emotesOwned=()=>{try{return ['point',...JSON.parse(localStorage.getItem('spacechess.emotes'))||[]]}catch{return ['point']}}
// What is worn right now, wherever it was changed.
export const useWear=()=>{const [w,set]=useState(worn);useEffect(()=>{const f=()=>set(worn());addEventListener('wear',f);return ()=>removeEventListener('wear',f)},[]);return w}
export const Brook=({n})=><span className="brook" aria-label={n!=null?n+' brooks':undefined}><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#2c8fd8" stroke="#c8f0ff" strokeWidth="2.500"/><path d="M5 14Q10 8 16 13T27 12M6 20Q11 14 17 19T27 18" fill="none" stroke="#e8fbff" strokeWidth="2.800" strokeLinecap="round"/></svg>{n!=null&&<b>{n}</b>}</span>
