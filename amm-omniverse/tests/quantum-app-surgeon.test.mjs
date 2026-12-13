import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeApplicationRepairs} from '../api/_lib/quantum-app-surgeon.js'
import {EMERGENCY_EVIDENCE_SOURCES} from '../api/_lib/quantum-emergency-test-buster.js'
const now=1800000000000,revision='a'.repeat(40),timing={now,expectedRevision:revision}
const fresh=()=>Object.fromEntries(Object.entries(EMERGENCY_EVIDENCE_SOURCES).map(([key,source])=>[key,{source,status:'pass',observedAt:now-1000,revision}]))
test('each failed service receives an isolated, revision-bound repair proposal',()=>{
 const s=fresh();for(const record of Object.values(s))record.status='fail'
 const r=proposeApplicationRepairs(s,timing);assert.equal(r.proposals.length,5)
 for(const p of r.proposals){assert.equal(p.revision,revision);assert.equal(p.executionAuthorized,false);assert.equal(p.rollbackPlanRequired,true);assert.equal(p.rootCauseConfirmationRequired,true);assert.equal(p.isolatedBranchRequired,true);assert.ok(p.acceptance.includes('super-quantum-regression'))}
 assert.equal(r.executedRepairs,0);assert.equal(r.automaticDeployment,false)
})
test('healthy or stale observations cannot trigger a repair proposal',()=>{
 assert.equal(proposeApplicationRepairs(fresh(),timing).proposals.length,0)
 const s=fresh();s.backend.status='fail';s.backend.observedAt=now-900001
 const r=proposeApplicationRepairs(s,timing);assert.equal(r.proposals.length,0);assert.equal(r.evidenceRequests[0].reason,'stale')
})
test('financial proposal retains reconciliation and human approval',()=>{
 const s=fresh();s.financial.status='fail';const r=proposeApplicationRepairs(s,timing)
 assert.ok(r.proposals[0].acceptance.includes('reconciliation-integrity'));assert.equal(r.humanApprovalRequired,true);assert.equal(r.automaticRollback,false)
})
