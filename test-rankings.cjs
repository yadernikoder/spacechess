const fs=require("fs"),vm=require("vm")
const location=new URL('https://yadernikoder.github.io/spacechess/engine/stockfish-19-lite-single.js')
const env={location,console,performance,onmessage:null,TextDecoder,TextEncoder,setTimeout,clearTimeout,setInterval,clearInterval,URL,Response,Headers,ReadableStream,WebAssembly,importScripts(){},fetch:async url=>new Response(fs.readFileSync('engine/'+url.split('/').pop()),{headers:{'Content-Type':'application/wasm'}})}
env.self=env
const send=data=>setTimeout(()=>env.onmessage({data}),0)

global.Worker=class{constructor(){
env.postMessage=data=>setImmediate(()=>this.onmessage({data}))
vm.runInNewContext(fs.readFileSync('engine/stockfish-19-lite-single.js','utf8'),env)
}postMessage(s){send(s)}}
;(async()=>{
const {createRanker}=await import('./analyze.js'),{Chess}=await import('./chess.js')
const w=createRanker()

const assert=require('node:assert/strict')
const {safeFork,gradePosition}=await import('./analyze.js')
for(const [fen,san,expected] of [
 ['3k4/8/8/4r3/1N6/8/8/6K1 w - - 0 1','Nc6+',true],
 ['3k4/1p6/8/4r3/1N6/8/8/6K1 w - - 0 1','Nc6+',false], // b7 pawn
 ['3k4/1p6/8/1B2r3/1N6/8/8/6K1 w - - 0 1','Nc6+',false], // defended knight
 ['3k4/2p5/8/4r3/1N6/8/8/6K1 w - - 0 1','Nc6+',true],
 ['3k4/1p6/8/4r3/1N6/8/8/1R4K1 w - - 0 1','Nc6+',false],
 ['1k6/1p1r4/8/4r3/1N6/8/8/1R4K1 w - - 0 1','Nc6',true], // b7 pawn pinned
 ['6k1/8/8/3r1r2/3p4/8/4P3/6K1 w - - 0 1','e4',false], // en passant
 ['6k1/8/8/3r1r2/8/8/4P3/6K1 w - - 0 1','e4',true],
 ['4r1k1/8/8/3n1n2/8/4P3/8/4K3 w - - 0 1','e4',false] // pinned attacker
]){
 const c=new Chess(fen),m=c.move(san)
 assert.equal(safeFork(c,m),expected,fen)
 const g=gradePosition({fen,san},[{move:m.from+m.to,value:0}])
 assert.equal(g.grade==='Fork'||g.extra.includes('Fork'),expected,fen)
}
const scandi=new Chess()
for(const move of ['e4','d5','exd5','Qxd5','Nc3'])scandi.move(move)
const fen=scandi.fen()
const check=scandi.move('Qe5+')
assert.equal(safeFork(scandi,check),false)
for(const lines of [[{move:'d5e5',value:0}],[{move:'d5d8',value:200},{move:'d5e5',value:0}]]){
 const grade=gradePosition({fen,san:'Qe5+'},lines)
 assert.ok(!grade.detail.includes('Fork'))
}
scandi.move('Be2')
scandi.move('Qxc3')
assert.deepEqual(scandi.moves().filter(m=>m.includes('xc3')).sort(),['bxc3','dxc3'])
for(const [type,expected] of [['q',true],['n',false]]){
 const defended=new Chess('3k4/8/5p2/4'+type+'3/1N6/8/8/6K1 w - - 0 1')
 assert.equal(safeFork(defended,defended.move('Nc6+')),expected)
}
console.log('Safe fork and Qe5+ regression tests passed')
const trade=new Chess()
for(const move of ['e4','e5','Nf3','Nc6','Bb5','a6','Bxc6'])trade.move(move)
assert.equal(gradePosition({fen:trade.fen(),san:'dxc6',recaptured:'n'},[{move:'d7c6',value:10},{move:'b7c6',value:4}]).grade,'Best')
console.log('Equal recapture test passed')
const games=[
 ['5r1k/6pp/4Q2N/8/8/8/8/6K1 w - - 0 1','Qg8+','Brilliant'],
 ['3k4/8/8/4r3/1N6/8/8/6K1 w - - 0 1','Nc6+','Fork'],
 ['4k3/8/4q3/8/8/8/8/3Q2K1 w - - 0 1','Qd5','Blunder'],
 ['4k3/8/4q3/8/3N4/8/8/6K1 w - - 0 1','Nxe6','Great'],
 ['f3 e5 g4','Nc6','Missed Chance'],
 ['f3 e5','g4','Worst']
]
let count=0
w.onmessage=({data})=>{
 assert.equal(data.grade,games[data.index][2],data.san)
 console.log(data.san,data.detail)
 if(++count===games.length)process.exit(0)
}
games.forEach(([setup,san],index)=>{
 const c=setup.includes('/')?new Chess(setup):new Chess()
 if(!setup.includes('/'))for(const m of setup.split(' '))c.move(m)
 w.postMessage({fen:c.fen(),san,index})
})
})()
setTimeout(()=>process.exit(1),15000)
