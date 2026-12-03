'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {buildEvidenceProof,verifyEvidenceProof}=require('../lib/quantum-merkle-evidence');
const h=x=>createHash('sha256').update(String(x)).digest();
for(const count of [1,2,3,5,16,37,1000]){
 const values=Array.from({length:count},(_,i)=>h(i));
 for(let i=0;i<count;i++){
  const p=buildEvidenceProof(values,i);
  assert.equal(verifyEvidenceProof(values[i],p,p.root),true);
  assert.equal(verifyEvidenceProof(h('tamper'),p,p.root),false);
  assert.equal(verifyEvidenceProof(values[i],{...p,count:count+1},p.root),false);
  assert.equal(verifyEvidenceProof(values[i],{...p,siblings:[...p.siblings,null]},p.root),false);
  assert.equal(verifyEvidenceProof(values[i],p,'0'.repeat(64)),false);
 }
}
assert.throws(()=>buildEvidenceProof([],0));
assert.throws(()=>buildEvidenceProof([h(1)],1));
assert.throws(()=>buildEvidenceProof([Buffer.alloc(31)],0));
console.log('PASS Merkle evidence inclusion, altered records, tree size binding, invalid paths and 1000-leaf regression');
