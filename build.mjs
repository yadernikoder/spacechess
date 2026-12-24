import {build} from 'esbuild'
await build({entryPoints:['src/entry.jsx'],bundle:true,minify:true,jsx:'automatic',supported:{'template-literal':false},outfile:'game.js'})
await build({entryPoints:['src/rank-worker.js'],bundle:true,minify:true,outfile:'rank-worker.js'})
