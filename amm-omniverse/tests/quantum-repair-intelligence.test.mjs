import test from 'node:test'
import assert from 'node:assert/strict'
import {recommendHistoricalRepairs} from '../api/_lib/quantum-repair-intelligence.js'
import {prepareEngineeringMemory} from '../api/_lib/quantum-memory-bank.js'
import {proposeApplicationRepairs} from '../api/_lib/quantum-app-surgeon.js'
import {EMERGENCY_EVIDENCE_SOURCES} from '../api/_lib/quantum-emergency-test-buster.js'
const now=1800000000000,revision='a'.repeat(40),tenantId='tenant-a',timing={now,expectedRevision:revision}
const fixture=()=>{const observations=Object.fromEntries(Object.entries(EMERGENCY_EVIDENCE_SOURCES).map(([k,source])=>[k,{source,status:k==='backend'?'fail':'pass',revision,observedAt:now-1000}]))
 const incidentFingerprint=proposeApplicationRepairs(observations,timing).proposals[0].incidentFingerprint
 const record={tenantId,serviceId:'backend',kind:'repair',revision,incidentFingerprint,evidenceDigest:'c'.repeat(64),reviewId:'review-1',observedAt:now-1000}
 const make=(patch={})=>prepareEngineeringMemory({...record,...patch},{tenantId:patch.tenantId??tenantId,now})
 return {tenantId,observations,timing,memoryRecords:[make(),make({kind:'antibody'})],make}}
test('matching incident and revision retrieve historical repair and antibody references without authorization',()=>{const r=recommendHistoricalRepairs(fixture()).recommendations[0];assert.equal(r.historicalRepairReferences.length,1);assert.equal(r.antibodyReferences.length,1);assert.equal(r.compatibilityConfirmed,false);assert.equal(r.executionAuthorized,false)})
test('cross tenant, unrelated incident and incompatible revision are not reused',()=>{const f=fixture();f.memoryRecords=[f.make({tenantId:'tenant-b'}),f.make({incidentFingerprint:'d'.repeat(64)}),f.make({revision:'b'.repeat(40)})];const r=recommendHistoricalRepairs(f).recommendations[0];assert.equal(r.historicalRepairReferences.length,0);assert.equal(r.recommendation,'investigate-new-repair')})
test('altered matching memory fails closed',()=>{const f=fixture();f.memoryRecords[0].evidenceDigest='d'.repeat(64);assert.throws(()=>recommendHistoricalRepairs(f),TypeError)})
test('stale observations cannot initiate historical repair recommendations',()=>{const f=fixture();f.observations.backend.observedAt=now-900001;const r=recommendHistoricalRepairs(f);assert.equal(r.recommendations.length,0);assert.equal(r.automaticRepair,false)})
