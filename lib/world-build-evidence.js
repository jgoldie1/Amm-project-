'use strict';
// Structural preflight only. Evidence authenticity must be verified by the release service.
const REQUIRED = Object.freeze(['assets','collision','navigation','characters','vehicles','missions','browser','mobile','accessibility','performance','provenance','rollback']);
function evaluateBuildEvidence(buildId, evidence) {
  if(typeof buildId!=='string'||! /^[a-f0-9]{64}$/.test(buildId)||!Array.isArray(evidence)||evidence.length>100) throw new Error('Invalid build evidence');
  const seen=new Map();
  for(const item of evidence){
    if(!item||!REQUIRED.includes(item.check)||seen.has(item.check)||item.buildId!==buildId||typeof item.artifactHash!=='string'||! /^[a-f0-9]{64}$/.test(item.artifactHash)||!['pass','fail'].includes(item.status)) throw new Error('Invalid or duplicate evidence');
    seen.set(item.check,item.status);
  }
  const missing=REQUIRED.filter(k=>!seen.has(k));
  const failed=REQUIRED.filter(k=>seen.get(k)==='fail');
  return {buildId,missing,failed,structurallyComplete:missing.length===0&&failed.length===0,publicationAuthorized:false};
}
module.exports={REQUIRED,evaluateBuildEvidence};
