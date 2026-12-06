import test from 'node:test'
import assert from 'node:assert/strict'
import {appendBlackBox,verifyBlackBox,BLACK_BOX_GENESIS} from '../api/_lib/quantum-black-box.js'
const now=1800000000000
const event={tenantId:'tenant-a',serviceId:'backend',incidentFingerprint:'b'.repeat(64),revision:'a'.repeat(40),kind:'incident-detected',observedAt:now-1000,evidenceDigest:'c'.repeat(64)}
const scope={tenantId:event.tenantId,incidentFingerprint:event.incidentFingerprint}
const first=()=>appendBlackBox([],event,{trustedHead:BLACK_BOX_GENESIS,expectedCount:0,now})
const chain=()=>{const a=first();const b=appendBlackBox([a.record],{...event,kind:'diagnosis-recorded',observedAt:now},{trustedHead:a.head,expectedCount:1,now});return {records:[a.record,b.record],trustedHead:b.head,expectedCount:2}}
test('evidence chain validates against independently supplied head and count',()=>{const c=chain();assert.equal(verifyBlackBox(c.records,{...scope,...c}).anchored,true);assert.equal(verifyBlackBox(c.records,scope).anchored,false)})
test('tampering, reordering and truncation rejected against trusted anchor',()=>{for(const mutate of [r=>r[0].kind='repair-proposed',r=>r.reverse(),r=>r.pop()]){const c=chain();mutate(c.records);assert.equal(verifyBlackBox(c.records,{...scope,...c}).valid,false)}})
test('private input is excluded and no blockchain anchoring is claimed',()=>{const a=appendBlackBox([],{...event,privateData:'private text'},{trustedHead:BLACK_BOX_GENESIS,expectedCount:0,now});assert.equal(a.record.privateData,undefined);assert.equal(a.qocbAnchored,false);assert.equal(a.requiresAtomicPersistence,true)})
test('wrong tenant, wrong service, stale head and future events cannot append',()=>{const a=first();for(const patch of [{tenantId:'tenant-b'},{serviceId:'other'},{observedAt:now+1},{observedAt:now-2000}])assert.throws(()=>appendBlackBox([a.record],{...event,...patch},{trustedHead:a.head,expectedCount:1,now}),TypeError);assert.throws(()=>appendBlackBox([a.record],event,{trustedHead:BLACK_BOX_GENESIS,expectedCount:1,now}),TypeError)})
