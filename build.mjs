import {build} from 'esbuild'
await build({entryPoints:['src/entry.jsx'],bundle:true,minify:true,jsx:'automatic',outfile:'game.js'})
