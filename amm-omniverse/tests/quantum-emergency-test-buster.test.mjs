import test from 'node:test'
import assert from 'node:assert/strict'
import {assessEmergencyHealth} from '../api/_lib/quantum-emergency-test-buster.js'
const healthy={security:'pass',backend:'pass',financial:'pass',regression:'pass',recovery:'pass'}
test('complete evidence permits release review, not deployment',()=>{const r=assessEmergencyHealth(healthy);assert.equal(r.severity,'healthy');assert.equal(r.releaseEligibleForReview,true);assert.equal(r.autonomousDeploy,false);assert.equal(r.humanApprovalRequired,true)})
test('missing and malformed evidence blocks release',()=>{for(const input of [null,{}, {...healthy,security:true},Object.create(healthy)]){const r=assessEmergencyHealth(input);assert.equal(r.releaseEligibleForReview,false);assert.equal(r.severity,'unknown')}})
test('critical backend, financial and security incidents block release',()=>{for(const key of ['backend','financial','security']){const r=assessEmergencyHealth({...healthy,[key]:'fail'});assert.equal(r.severity,'critical');assert.equal(r.releaseEligibleForReview,false);assert.ok(r.actions.includes('open-or-update-incident'));assert.equal(r.autonomousRollback,false);assert.equal(r.autonomousPayments,false)}})
test('failed recovery or regression blocks release',()=>{for(const key of ['recovery','regression']){const r=assessEmergencyHealth({...healthy,[key]:'fail'});assert.equal(r.severity,'warning');assert.equal(r.releaseEligibleForReview,false)}})


import {assessTimestampedEmergencyHealth,EMERGENCY_EVIDENCE_SOURCES} from '../api/_lib/quantum-emergency-test-buster.js'
const now=1800000000000,revision='a'.repeat(40)
const fresh=()=>Object.fromEntries(Object.entries(EMERGENCY_EVIDENCE_SOURCES).map(([key,source])=>[key,{source,status:'pass',observedAt:now-1000,revision}]))
const timing={now,maxAgeMs:900000,expectedRevision:revision}
test('fresh revision-bound evidence permits advisory review only',()=>{
 const r=assessTimestampedEmergencyHealth(fresh(),timing)
 assert.equal(r.releaseEligibleForReview,true);assert.equal(r.evidenceAuthenticationRequired,true);assert.equal(r.autonomousDeploy,false)
})
test('stale, future, wrong revision and unexpected source evidence cannot certify a release',()=>{
 for(const [patch,reason] of [[{observedAt:now-900001},'stale'],[{observedAt:now+1},'invalid-timestamp'],[{revision:'b'.repeat(40)},'revision-mismatch'],[{source:'untrusted'},'unexpected-source'],[{status:true},'invalid-status']]){
  const samples=fresh();Object.assign(samples.security,patch)
  const r=assessTimestampedEmergencyHealth(samples,timing);assert.equal(r.releaseEligibleForReview,false);assert.equal(r.rejected.security,reason)
 }
})
test('missing revision or missing evidence blocks review',()=>{
 assert.equal(assessTimestampedEmergencyHealth(fresh(),{now}).releaseEligibleForReview,false)
 const samples=fresh();delete samples.recovery
 assert.equal(assessTimestampedEmergencyHealth(samples,timing).rejected.recovery,'missing')
})
test('fresh critical failure remains critical',()=>{
 const samples=fresh();samples.backend.status='fail'
 const r=assessTimestampedEmergencyHealth(samples,timing);assert.equal(r.severity,'critical');assert.equal(r.releaseEligibleForReview,false)
})
