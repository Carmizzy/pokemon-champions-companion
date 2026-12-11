import fs from 'node:fs/promises';
await fs.mkdir('src/data',{recursive:true});
await fs.copyFile('public/data/catalog.json','src/data/catalog.json');
await fs.copyFile('public/data/tournament-benchmark.json','src/data/tournament-benchmark.json');
import {pathToFileURL} from 'node:url';
import {dependency} from './dependencies.mjs';
const vite=await import(pathToFileURL(dependency('vite')).href);
const config={build:{chunkSizeWarningLimit:4500,rollupOptions:{output:{manualChunks:id=>id.endsWith('/src/data/catalog.json')?'champions-reference':id.endsWith('/src/data/tournament-benchmark.json')?'tournament-reference':undefined}}},base:'./',server:{host:'127.0.0.1',port:5184,strictPort:true,watch:{ignored:['**/release/**','**/artifacts/**']}}};
if(process.argv.includes('dev')){const server=await vite.createServer(config);await server.listen();server.printUrls();}else await vite.build(config);
