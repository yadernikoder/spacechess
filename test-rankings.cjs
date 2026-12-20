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
