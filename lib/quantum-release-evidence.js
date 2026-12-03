'use strict';
// Experimental release attestation only; never authorizes payment or public chain writes.
const crypto=require('node:crypto');
const PROFILE='QOCB-RELEASE-HYBRID-V1';
function evidenceBytes(e){
  if(!e||!(/^[a-f0-9]{40}$/.test(e.commit||''))||!(/^[a-f0-9]{64}$/.test(e.reportHash||'')))throw new Error('Invalid release evidence identity');
  if(!Number.isSafeInteger(e.total)||e.total<1||e.passed!==e.total)throw new Error('All regression suites must pass');
  if(!Number.isSafeInteger(e.epoch)||e.epoch<1)throw new Error('Invalid key epoch');
  return Buffer.from(JSON.stringify([PROFILE,e.commit,e.reportHash,e.total,e.passed,e.epoch]));
}
function validateKey(key,type,role){
  if(!key||key.type!==role||key.asymmetricKeyType!==type)throw new Error('Required key unavailable or wrong algorithm: '+type);
}
function signEvidence(e,keys){
  const bytes=evidenceBytes(e);
  validateKey(keys.classical,'ed25519','private');
  validateKey(keys.pq,'ml-dsa-65','private');
  return {profile:PROFILE,classical:crypto.sign(null,bytes,keys.classical).toString('base64'),pq:crypto.sign(null,bytes,keys.pq).toString('base64')};
}
function verifyEvidence(e,sig,keys,expected){
  try{
    if(!expected||e.commit!==expected.commit||e.reportHash!==expected.reportHash||e.epoch!==expected.epoch||e.total!==expected.total||sig.profile!==PROFILE)return false;
    validateKey(keys.classical,'ed25519','public');validateKey(keys.pq,'ml-dsa-65','public');
    const bytes=evidenceBytes(e);
    return crypto.verify(null,bytes,keys.classical,Buffer.from(sig.classical,'base64'))&&crypto.verify(null,bytes,keys.pq,Buffer.from(sig.pq,'base64'));
  }catch{return false}
}
module.exports={PROFILE,evidenceBytes,signEvidence,verifyEvidence};
