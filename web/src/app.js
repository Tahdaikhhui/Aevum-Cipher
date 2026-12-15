const MAX=32*1024*1024;
let worker=null, sequence=0;
function invoke(operation,...args){
  if(!worker)worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});
  const id=++sequence;
  return new Promise((resolve,reject)=>{
    const active=worker;
    const cleanup=()=>{active.removeEventListener('message',onMessage);active.removeEventListener('error',onError);};
    const onMessage=e=>{if(e.data.id!==id)return;cleanup();if(e.data.ok)resolve(e.data.value);else reject(Error(e.data.error));};
    const onError=()=>{cleanup();active.terminate();worker=null;reject(Error('Local cryptographic worker failed'));};
    active.addEventListener('message',onMessage);active.addEventListener('error',onError);
    try{active.postMessage({id,operation,args},operation==='seal'?[args[0].buffer]:[]);}catch(e){cleanup();reject(e);}
  });
}
const createIdentity=(...args)=>invoke('createIdentity',...args),seal=(...args)=>invoke('seal',...args),openEnvelope=(...args)=>invoke('openEnvelope',...args),fingerprint=(...args)=>invoke('fingerprint',...args);
const $=id=>document.getElementById(id),status=$('status');let identity,encrypted,recovered,busy=false,verified=null;
const controls=()=>[...document.querySelectorAll('button,input,textarea,select')];
const set=s=>status.textContent=s;
function download(bytes,name){const url=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const save=(x,n)=>download(JSON.stringify(x),n);
async function read(id,max){const f=$(id).files[0];if(!f||f.size>max)throw Error('Select a valid file within size limit');return JSON.parse(await f.text());}
function run(id,fn){$(id).onclick=async()=>{if(busy)return;busy=true;controls().forEach(b=>b.disabled=true);set('Working locally…');try{await fn();}catch(e){set(e instanceof Error?e.message:'Operation failed');}finally{busy=false;controls().forEach(b=>b.disabled=false);}};}
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{document.querySelectorAll('section').forEach(p=>p.hidden=p.id!==b.dataset.panel);document.querySelectorAll('[data-panel]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));});
$('source').onchange=()=>{$('filelabel').hidden=$('source').value!=='file';$('textlabel').hidden=!$('filelabel').hidden;};
run('generate',async()=>{identity=null;$('keyresults').hidden=true;try{if($('newpass').value!==$('confirm').value)throw Error('Passphrases do not match');identity=await createIdentity($('newpass').value);$('fingerprint').textContent=await fingerprint(identity.publicKey);$('keyresults').hidden=false;set('Save both keys and store the private key safely.');}finally{$('newpass').value=$('confirm').value='';}});
$('pubsave').onclick=()=>identity&&save(identity.publicKey,'aevum-public.json');$('privsave').onclick=()=>identity&&save(identity.privateKey,'aevum-private.json');
$('recipient').onchange=()=>{verified=null;$('recipientfp').textContent='';encrypted=null;$('sealedSave').hidden=true;};
run('check',async()=>{verified=await fingerprint(await read('recipient',16384));$('recipientfp').textContent=verified;set('Compare fingerprint through a trusted channel.');});
run('seal',async()=>{encrypted=null;$('sealedSave').hidden=true;const pub=await read('recipient',16384);if(!verified||verified!==await fingerprint(pub)||!window.confirm('Verified recipient fingerprint through a trusted channel?'))throw Error('Verify fingerprint first');let bytes;try{if($('source').value==='file'){const f=$('plainfile').files[0];if(!f||f.size>MAX)throw Error('Select a file up to 32 MiB');bytes=new Uint8Array(await f.arrayBuffer());}else{bytes=new TextEncoder().encode($('message').value);}encrypted=await seal(bytes,pub);$('sealedSave').hidden=false;set('Encryption complete. Save envelope.');}finally{if(bytes?.byteLength)bytes.fill(0);}});
$('sealedSave').onclick=()=>encrypted&&save(encrypted,'message.aevum');
run('open',async()=>{recovered?.fill(0);recovered=null;$('preview').value='';$('plainSave').hidden=true;try{recovered=await openEnvelope(await read('envelope',Math.ceil(MAX*4/3)+16384),await read('privatekey',16384),$('unlock').value);$('plainSave').hidden=false;try{$('preview').value=new TextDecoder('utf-8',{fatal:true}).decode(recovered);}catch{$('preview').value='Binary content — download recovered bytes.';}set('Authentication succeeded. Recovered '+recovered.length+' bytes.');}finally{$('unlock').value='';}});
$('plainSave').onclick=()=>recovered&&download(recovered,'recovered.bin');
$('clear').onclick=()=>{worker?.terminate();worker=null;identity=encrypted=verified=null;recovered?.fill(0);recovered=null;document.querySelectorAll('input,textarea').forEach(e=>e.value='');['fingerprint','recipientfp'].forEach(id=>$(id).textContent='');['keyresults','sealedSave','plainSave'].forEach(id=>$(id).hidden=true);set('Cleared. Memory erasure cannot be guaranteed.');};

run('bench',async()=>{const pass='synthetic local benchmark 2026',start=performance.now(),id=await createIdentity(pass),msg=new TextEncoder().encode('Aevum synthetic self-check'),x=await seal(msg,id.publicKey),p=await openEnvelope(x,id.privateKey,pass);try{if(new TextDecoder().decode(p)!=='Aevum synthetic self-check')throw Error('Self-check failed');$('benchout').textContent='Roundtrip passed · '+Math.round(performance.now()-start)+' ms (this device only)';set('Synthetic self-check passed.');}finally{p.fill(0);}});
