import {mkdir,copyFile,writeFile,readdir,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
await mkdir('offline',{recursive:true});await mkdir('offline/dist',{recursive:true});
for(const name of await readdir('dist'))await copyFile('dist/'+name,'offline/dist/'+name);
await copyFile('serve.mjs','offline/serve.mjs');await copyFile('../LICENSE','offline/LICENSE');
await writeFile('offline/README.txt','AEVUM CIPHER — RESEARCH PREVIEW\nRequires Node.js 22+. From this directory run node serve.mjs and open http://127.0.0.1:4173/ in your browser. No internet required once downloaded. Verify provenance before use; test data only. Press Ctrl+C to stop.\n');
const lines=[];for(const path of ['serve.mjs','LICENSE','README.txt',...(await readdir('offline/dist')).sort().map(n=>'dist/'+n)])lines.push(createHash('sha256').update(await readFile('offline/'+path)).digest('hex')+'  '+path);
await writeFile('offline/SHA256SUMS',lines.join('\n')+'\n');
