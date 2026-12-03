'use strict';
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {signEvidence,verifyEvidence}=require('../lib/quantum-release-evidence');
const classical=crypto.generateKeyPairSync('ed25519');
const pq=crypto.generateKeyPairSync('ml-dsa-65');
const priv={classical:classical.privateKey,pq:pq.privateKey};
const pub={classical:classical.publicKey,pq:pq.publicKey};
const e={commit:'a'.repeat(40),reportHash:crypto.createHash('sha256').update('synthetic regression fixture').digest('hex'),total:38,passed:38,epoch:1};
const sig=signEvidence(e,priv);
assert.equal(verifyEvidence(e,sig,pub,e),true);
for(const changed of [{...e,commit:'b'.repeat(40)},{...e,reportHash:'0'.repeat(64)},{...e,epoch:2},{...e,total:39,passed:39},{...e,passed:37}]){
  assert.equal(verifyEvidence(changed,sig,pub,changed),false);
}
for(const bad of [{...sig,pq:''},{...sig,classical:''},{...sig,profile:'legacy'},{...sig,pq:sig.classical}]){
  assert.equal(verifyEvidence(e,bad,pub,e),false);
}
assert.equal(verifyEvidence(e,sig,pub,{...e,epoch:2}),false);
assert.equal(verifyEvidence(e,sig,{...pub,pq:crypto.generateKeyPairSync('ml-dsa-65').publicKey},e),false);
assert.throws(()=>signEvidence({...e,passed:37},priv));
assert.throws(()=>signEvidence(e,{classical:priv.classical}));
assert.throws(()=>signEvidence(e,{classical:priv.classical,pq:priv.classical}));
const kem=crypto.generateKeyPairSync('ml-kem-768');
const enc=crypto.encapsulate(kem.publicKey);
assert.deepEqual(crypto.decapsulate(kem.privateKey,enc.ciphertext),enc.sharedKey);
console.log('PASS experimental hybrid release signatures, tampering, downgrade, wrong keys, stale epoch, incomplete regressions and ML-KEM roundtrip');
