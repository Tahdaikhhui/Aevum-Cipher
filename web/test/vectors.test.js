import {test} from 'node:test';
import assert from 'node:assert/strict';
import {xchacha20poly1305} from '@noble/ciphers/chacha.js';
import {scrypt} from '@noble/hashes/scrypt.js';
import {ml_kem1024} from '@noble/post-quantum/ml-kem.js';
import {un64,openEnvelope,seal} from '../src/crypto.js';
const hex=s=>Uint8Array.from(Buffer.from(s,'hex'));
test('XChaCha20-Poly1305 published draft A.3.1 vector',()=>{
 const key=hex('808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f');
 const nonce=hex('404142434445464748494a4b4c4d4e4f5051525354555657');
 const aad=hex('50515253c0c1c2c3c4c5c6c7');
 const p=hex('4c616469657320616e642047656e746c656d656e206f662074686520636c617373206f66202739393a204966204920636f756c64206f6666657220796f75206f6e6c79206f6e652074697020666f7220746865206675747572652c2073756e73637265656e20776f756c642062652069742e');
 const expected=hex('bd6d179d3e83d43b9576579493c0e939572a1700252bfaccbed2902c21396cbb731c7f1b0b4aa6440bf3a82f4eda7e39ae64c6708c54c216cb96b72e1213b4522f8c9ba40db5d945b11b69b982c1bb9e3f3fac2bc369488f76b2383565d3fff921f9664c97637da9768812f615c68b13b52ec0875924c1c7987947deafd8780acf49');
 assert.deepEqual(xchacha20poly1305(key,nonce,aad).encrypt(p),expected);
 assert.deepEqual(xchacha20poly1305(key,nonce,aad).decrypt(expected),p);
});
test('scrypt RFC 7914 section 12 vector',()=>{
 const got=scrypt(new Uint8Array(),new Uint8Array(),{N:16,r:1,p:1,dkLen:64});
 assert.deepEqual(got,hex('77d6576238657b203b19ca42c18a0497f16b4844e3074ae8dfdffa3fede21442fcd0069ded0948f8326a753a0fc81f17e8d3e0fb2e0d3628cf35e20c38d18906'));
});
test('ML-KEM-1024 deterministic smoke test and implicit rejection',()=>{
 const seed=new Uint8Array(64).fill(7),msg=new Uint8Array(32).fill(8),a=ml_kem1024.keygen(seed),b=ml_kem1024.keygen(seed);
 assert.deepEqual(a.publicKey,b.publicKey);assert.equal(a.publicKey.length,1568);assert.equal(a.secretKey.length,3168);
 const k=ml_kem1024.encapsulate(a.publicKey,msg);assert.deepEqual(ml_kem1024.decapsulate(k.cipherText,a.secretKey),k.sharedSecret);
 k.cipherText[0]^=1;assert.notDeepEqual(ml_kem1024.decapsulate(k.cipherText,a.secretKey),k.sharedSecret);
});
test('bounded malformed container corpus',async()=>{
 const bad=[null,undefined,0,'x',[],{}, {v:1}, {__proto__:null}, {v:1,kind:'aevum-envelope'}, {v:999,kind:'aevum-public'}];
 for(const x of bad){await assert.rejects(openEnvelope(x,null,'test password 123456'));await assert.rejects(seal(new Uint8Array(),x));}
 for(let i=1;i<200;i++){const x='!'.repeat(i);assert.throws(()=>un64(x,1,32));}
});
