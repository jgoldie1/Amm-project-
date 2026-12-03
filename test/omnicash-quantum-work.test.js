'use strict';
const assert=require('node:assert/strict');
const {quotePlatformFee}=require('../lib/omnicash-fee-policy');
const {verifyWorkProof}=require('../lib/quantum-work-proof');
assert.equal(quotePlatformFee({amountMinor:10000,category:'international_transfer',currency:'USD'}).feeMinor,100);
assert.equal(quotePlatformFee({amountMinor:10000,category:'international_transfer',currency:'USD',existingAgreement:true}).feeMinor,0);
assert.equal(quotePlatformFee({amountMinor:10000,category:'education',currency:'USD'}).feeMinor,0);
for(const amountMinor of [-1,NaN,Infinity,1.5,Number.MAX_SAFE_INTEGER+1])assert.throws(()=>quotePlatformFee({amountMinor,category:'international_transfer',currency:'USD'}));
assert.throws(()=>quotePlatformFee({amountMinor:100,category:'__proto__',currency:'USD'}));
for(const profile of ['sha256d-v1','sha3-256-v1']){
 const policy={profile,challenge:'a'.repeat(64),difficultyBits:8};
 let proof;
 for(let nonce=0;nonce<100000;nonce++){const candidate={profile,challenge:policy.challenge,nonce};if(verifyWorkProof(candidate,policy)){proof=candidate;break}}
 assert.ok(proof);assert.equal(verifyWorkProof(proof,policy),true);
 assert.equal(verifyWorkProof(proof,{...policy,challenge:'b'.repeat(64)}),false);
 assert.equal(verifyWorkProof(proof,{...policy,difficultyBits:0}),false);
 assert.equal(verifyWorkProof({...proof,nonce:-1},policy),false);
 assert.equal(verifyWorkProof({...proof,profile:'unknown'},policy),false);
}
console.log('PASS OmniCash fee simulation and isolated multi-profile work proof verification');
