import {build} from 'esbuild'
// The 3D table lives in files of its own. The ones of the last version stay, for pages that are still open.
const {execSync}=await import('node:child_process'),fs=await import('node:fs')
const old=(()=>{try{return execSync('git ls-tree --name-only HEAD chunks/',{stdio:['ignore','pipe','ignore']}).toString().trim().split('\n').filter(Boolean)}catch{return []}})()
// The computer's mind is a file of its own, because it thinks beside the page.
await build({entryPoints:['src/plan-worker.js'],bundle:true,minify:true,outfile:'plan-worker.js'})
const mind=(await import('node:crypto')).createHash('sha256').update(fs.readFileSync('plan-worker.js')).digest('hex').slice(0,10)
const made=await build({define:{'globalThis.__MIND__':JSON.stringify(mind)},entryPoints:{game:'src/entry.jsx'},bundle:true,minify:true,splitting:true,format:'esm',metafile:true,jsx:'automatic',supported:{'template-literal':false},outdir:'.',chunkNames:'chunks/[name]-[hash]'})
if(fs.existsSync('chunks'))for(const f of fs.readdirSync('chunks'))if(!made.metafile.outputs['chunks/'+f]&&!old.includes('chunks/'+f))fs.unlinkSync('chunks/'+f)
await build({entryPoints:['src/rank-worker.js'],bundle:true,minify:true,outfile:'rank-worker.js'})
// Tag every file with a hash of its contents, so browsers always fetch a changed one.
const {readFileSync,writeFileSync}=await import('node:fs')
const {createHash}=await import('node:crypto')
const page=readFileSync('index.html','utf8').replace(/\.\/(style\.css|arcana\.css|game\.js)\?v=[a-z0-9]+/g,(_,file)=>'./'+file+'?v='+createHash('sha256').update(readFileSync(file)).digest('hex').slice(0,10))
writeFileSync('index.html',page)
