import test from 'node:test'
import assert from 'node:assert/strict'
import {diagnoseApplicationHealth} from '../api/_lib/quantum-app-doctor.js'
import {EMERGENCY_EVIDENCE_SOURCES} from '../api/_lib/quantum-emergency-test-buster.js'
const now=1800000000000,revision='a'.repeat(40),timing={now,expectedRevision:revision}
const fresh=()=>Object.fromEntries(Object.entries(EMERGENCY_EVIDENCE_SOURCES).map(([key,source])=>[key,{source,status:'pass',observedAt:now-1000,revision}]))
test('healthy evidence generates no repair or incident',()=>{const r=diagnoseApplicationHealth(fresh(),timing);assert.equal(r.incidents.length,0);assert.equal(r.executedRepairs,0);assert.equal(r.assessment.releaseEligibleForReview,true)})
test('backend and financial failures produce separate advisory incidents',()=>{const s=fresh();s.backend.status='fail';s.financial.status='fail';const r=diagnoseApplicationHealth(s,timing);assert.equal(r.incidents.length,2);assert.notEqual(r.incidents[0].fingerprint,r.incidents[1].fingerprint);assert.equal(r.assessment.severity,'critical');assert.equal(r.automaticPayment,false);assert.ok(r.incidents.every(i=>!i.rootCauseConfirmed))})
test('recurring failures recommend updating the existing incident',()=>{const s=fresh();s.backend.status='fail';const first=diagnoseApplicationHealth(s,timing);const next=diagnoseApplicationHealth(s,timing,[first.incidents[0].fingerprint]);assert.equal(next.incidents[0].action,'update-existing')})
test('stale evidence requests fresh observations and never invents a diagnosis',()=>{const s=fresh();s.security.observedAt=now-900001;const r=diagnoseApplicationHealth(s,timing);assert.equal(r.incidents.length,0);assert.equal(r.evidenceRequests[0].reason,'stale');assert.equal(r.assessment.releaseEligibleForReview,false);assert.equal(r.automaticCredentialRotation,false)})
