import {build} from 'esbuild'
await build({entryPoints:['src/entry.jsx'],bundle:true,minify:true,jsx:'automatic',supported:{'template-literal':false},outfile:'game.js'})
await build({entryPoints:['src/rank-worker.js'],bundle:true,minify:true,outfile:'rank-worker.js'})
// Tag every file with a hash of its contents, so browsers always fetch a changed one.
const {readFileSync,writeFileSync}=await import('node:fs')
const {createHash}=await import('node:crypto')
const page=readFileSync('index.html','utf8').replace(/\.\/(style\.css|arcana\.css|game\.js)\?v=[a-z0-9]+/g,(_,file)=>'./'+file+'?v='+createHash('sha256').update(readFileSync(file)).digest('hex').slice(0,10))
writeFileSync('index.html',page)
