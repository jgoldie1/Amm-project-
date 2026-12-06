import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareEngineeringMemory,retrieveEngineeringMemory} from '../api/_lib/quantum-memory-bank.js'
const now=1800000000000,tenantId='tenant-a',revision='a'.repeat(40)
const input={tenantId,serviceId:'backend',kind:'repair',incidentFingerprint:'b'.repeat(64),revision,evidenceDigest:'c'.repeat(64),reviewId:'review-1',observedAt:now-1000}
const query={tenantId,serviceId:'backend',kind:'repair',revision,now}
const make=(patch={})=>prepareEngineeringMemory({...input,...patch},{tenantId:patch.tenantId??tenantId,now})
test('memory identity deterministic and private fields excluded',()=>{const a=make(),b=make({secret:'private'});assert.deepEqual(a,b);assert.equal(b.secret,undefined)})
test('retrieval isolates tenant, revision, service and kind',()=>{const a=make(),r=retrieveEngineeringMemory([a,make({tenantId:'tenant-b'}),make({revision:'d'.repeat(40)}),make({serviceId:'other'}),make({kind:'incident'}),a],query);assert.deepEqual(r.records,[a]);assert.equal(r.automaticRepair,false);assert.equal(r.compatibilityConfirmed,false)})
test('tampered memory and unauthorized preparation rejected',()=>{const a=make();a.evidenceDigest='d'.repeat(64);assert.throws(()=>retrieveEngineeringMemory([a],query),TypeError);assert.throws(()=>prepareEngineeringMemory(input,{tenantId:'tenant-b',now}),TypeError)})
test('missing evidence, future timestamps and invalid queries rejected',()=>{assert.throws(()=>make({reviewId:''}),TypeError);assert.throws(()=>make({observedAt:now+1}),TypeError);assert.throws(()=>retrieveEngineeringMemory([],{...query,limit:101}),TypeError)})
