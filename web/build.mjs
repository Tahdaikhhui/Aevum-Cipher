import {build} from 'esbuild';
import {mkdir,copyFile,writeFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/app.js','src/worker.js'],bundle:true,format:'esm',platform:'browser',target:'es2022',outdir:'dist',legalComments:'linked'});
for(const f of ['index.html','style.css','logo.svg'])await copyFile('public/'+f,'dist/'+f);
await writeFile('dist/.nojekyll','');
