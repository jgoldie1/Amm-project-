import test from 'node:test'
import assert from 'node:assert/strict'
import {QUALITY_DIMENSIONS,COMPLIANCE_PROFILES,complianceControls,reviewComplianceEvidence} from '../src/runtime/TRYAMMComplianceEvidence.mjs'
const base={profile:'ai',revision:'a'.repeat(40),systemId:'hologpt',ownerId:'founder',nowMs:1000}
function evidenceFor(profile='ai'){
 return complianceControls(profile).map((c,i)=>({controlId:c.id,reviewerId:'reviewer-'+i,reviewerRole:c.reviewerRole,systemId:base.systemId,revision:base.revision,artifactSha256:'b'.repeat(64),reviewedAtMs:500,expiresAtMs:2000,disposition:'PASS'}))
}
test('ten quality dimensions apply to every product; sector controls are additive',()=>{
 assert.equal(QUALITY_DIMENSIONS.length,10)
 for(const profile of COMPLIANCE_PROFILES){
  const controls=complianceControls(profile)
  assert.equal(new Set(controls.map(c=>c.id)).size,controls.length)
  assert.ok(QUALITY_DIMENSIONS.every(d=>controls.some(c=>c.id===d.id)))
 }
 assert.ok(complianceControls('health').some(c=>c.id==='health-data-isolation'))
 assert.ok(complianceControls('fabrication').some(c=>c.id==='machine-safety-review'))
})
test('missing evidence remains unverified rather than receiving a perfect rating',()=>{
 const r=reviewComplianceEvidence(base)
 assert.equal(r.complete,0);assert.equal(r.total,14);assert.equal(r.metadataComplete,false)
 assert.ok(r.results.every(x=>x.status==='NEEDS_REVIEW'))
})
test('complete metadata cannot certify legal compliance or authorize production',()=>{
 const r=reviewComplianceEvidence({...base,evidence:evidenceFor()})
 assert.equal(r.metadataComplete,true)
 for(const flag of ['authenticatedEvidenceVerified','legalComplianceCertified','productionReleaseAuthorized','regulatedOperationAuthorized'])assert.equal(r[flag],false)
 assert.equal(r.requiresIndependentHumanReview,true)
})
test('wrong scope stale future self-reviewed and failed evidence remain blocked',()=>{
 for(const patch of [{revision:'c'.repeat(40)},{systemId:'other'},{expiresAtMs:1000},{reviewedAtMs:1001},{reviewerId:'founder'},{reviewerRole:'unknown'},{disposition:'FAIL'}]){
  const evidence=evidenceFor()
  Object.assign(evidence[0],patch)
  const r=reviewComplianceEvidence({...base,evidence})
  assert.equal(r.complete,r.total-1);assert.equal(r.metadataComplete,false)
 }
})
test('duplicate unknown and malformed evidence cannot enter review',()=>{
 const evidence=evidenceFor()
 for(const rows of [[...evidence,evidence[0]],[{...evidence[0],controlId:'unknown'}],[{...evidence[0],artifactSha256:'invalid'}]]){
  assert.throws(()=>reviewComplianceEvidence({...base,evidence:rows}))
 }
 assert.throws(()=>reviewComplianceEvidence({...base,profile:'__proto__'}))
})
