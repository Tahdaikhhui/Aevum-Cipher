import {performance} from 'node:perf_hooks';
import {createIdentity,seal,openEnvelope} from './src/crypto.js';
const pass='synthetic benchmark passphrase only';
async function time(name,fn){const start=performance.now();const result=await fn();console.log(JSON.stringify({operation:name,ms:Math.round((performance.now()-start)*100)/100}));return result;}
const a=await time('identity generation',()=>createIdentity(pass));
for(const size of [1024,1048576,8388608]){const data=new Uint8Array(size).fill(42);const x=await time('seal '+size,()=>seal(data,a.publicKey));const p=await time('open '+size,()=>openEnvelope(x,a.privateKey,pass));if(p.length!==size||p.some(v=>v!==42))throw Error('benchmark roundtrip mismatch');p.fill(0);}
