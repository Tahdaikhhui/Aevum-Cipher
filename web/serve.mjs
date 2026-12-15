import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const files={'/':['index.html','text/html; charset=utf-8'],'/style.css':['style.css','text/css'],'/app.js':['app.js','text/javascript'],'/worker.js':['worker.js','text/javascript'],'/logo.svg':['logo.svg','image/svg+xml']};
createServer(async(req,res)=>{const f=files[req.url];if(!f){res.writeHead(404).end();return;}try{res.writeHead(200,{'Content-Type':f[1],'X-Content-Type-Options':'nosniff'}).end(await readFile('dist/'+f[0]));}catch{res.writeHead(500).end();}}).listen(4173,'127.0.0.1');
