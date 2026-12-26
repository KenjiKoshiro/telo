import {build} from 'esbuild'
await build({entryPoints:['bridge.jsx'],bundle:true,define:{'process.env.NODE_ENV':'"production"',global:'globalThis'},platform:'browser',target:'es2022',format:'iife',minify:true,outfile:'../embedded.js',legalComments:'external',logLevel:'warning'})
