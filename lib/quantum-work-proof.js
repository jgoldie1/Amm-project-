'use strict';
// Bounded experimental proof verification, NOT consensus, mining rewards or a production chain.
const crypto=require('node:crypto');
const profiles=Object.freeze({'sha256d-v1':{algorithm:'sha256',double:true},'sha3-256-v1':{algorithm:'sha3-256',double:false}});
function workDigest({profile,challenge,nonce}){
 if(!Object.hasOwn(profiles,profile)||typeof challenge!=='string'||!(/^[a-f0-9]{64}$/.test(challenge))||!Number.isSafeInteger(nonce)||nonce<0)throw Error('Invalid work proof');
 const p=profiles[profile];const bytes=Buffer.from(JSON.stringify(['QOCB-WORK-LAB-V1',profile,challenge,nonce]));
 const first=crypto.createHash(p.algorithm).update(bytes).digest();
 return p.double?crypto.createHash(p.algorithm).update(first).digest():first;
}
function verifyWorkProof(proof,policy){
 try{
  if(!policy||proof.profile!==policy.profile||proof.challenge!==policy.challenge||!Number.isInteger(policy.difficultyBits)||policy.difficultyBits<1||policy.difficultyBits>32)return false;
  const hash=workDigest(proof);const n=BigInt('0x'+hash.toString('hex'));
  return n < (1n<<BigInt(256-policy.difficultyBits));
 }catch{return false}
}
module.exports={workDigest,verifyWorkProof};
