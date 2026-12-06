import test from 'node:test'
import assert from 'node:assert/strict'
import {verifyApplicationRecovery} from '../api/_lib/quantum-rehabilitation.js'
import {EMERGENCY_EVIDENCE_SOURCES} from '../api/_lib/quantum-emergency-test-buster.js'
const now=1800000000000,revision='a'.repeat(40),timing={expectedRevision:revision,repairCompletedAt:now-300000,now}
const samples=()=>[now-180000,now-120000,now-60000].map(observedAt=>({observedAt,observations:Object.fromEntries(Object.entries(EMERGENCY_EVIDENCE_SOURCES).map(([key,source])=>[key,{source,status:'pass',observedAt,revision}]))}))
test('three distinct healthy probes permit human closure review only',()=>{const r=verifyApplicationRecovery(samples(),timing);assert.equal(r.eligibleForHumanClosure,true);assert.equal(r.automaticClosure,false);assert.equal(r.verifiedSamples,3)})
test('insufficient or repeated probes cannot certify recovery',()=>{const s=samples();assert.equal(verifyApplicationRecovery(s.slice(0,2),timing).eligibleForHumanClosure,false);assert.equal(verifyApplicationRecovery([s[0],s[0],s[2]],timing).reason,'insufficient-probe-spacing')})
test('regression, stale revision and reused evidence block recovery',()=>{for(const mutate of [s=>s[1].observations.backend.status='fail',s=>s[1].observations.security.revision='b'.repeat(40),s=>s[1].observations=s[0].observations]){const s=samples();mutate(s);assert.equal(verifyApplicationRecovery(s,timing).eligibleForHumanClosure,false)}})
test('pre-repair or future probe cannot certify recovery',()=>{for(const observedAt of [timing.repairCompletedAt,now+1]){const s=samples();s[0].observedAt=observedAt;assert.equal(verifyApplicationRecovery(s,timing).eligibleForHumanClosure,false)}})
