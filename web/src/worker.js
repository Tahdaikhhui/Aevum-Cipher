import {createIdentity,seal,openEnvelope,fingerprint,inspectEnvelope} from './crypto.js';
const operations={createIdentity,seal,openEnvelope,fingerprint,inspectEnvelope};
let busy=false;
self.onmessage=async({data})=>{
  const {id,operation,args}=data;
  if(busy||!Object.hasOwn(operations,operation)||!Array.isArray(args)){self.postMessage({id,ok:false,error:'Invalid operation'});return;}
  busy=true;
  try{const value=await operations[operation](...args);self.postMessage({id,ok:true,value},value instanceof Uint8Array?[value.buffer]:[]);}
  catch(e){self.postMessage({id,ok:false,error:e instanceof Error?e.message:'Operation failed'});}
  finally{if(operation==='seal'&&args[0] instanceof Uint8Array)args[0].fill(0);busy=false;}
};
