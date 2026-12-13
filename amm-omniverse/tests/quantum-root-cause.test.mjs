import test from 'node:test'
import assert from 'node:assert/strict'
import {correlateRootCauses} from '../api/_lib/quantum-root-cause.js'
const now=1800000000000,expectedRevision='a'.repeat(40)
const input=()=>({tenantId:'tenant-a',now,expectedRevision,services:['db','api','store','independent'].map(id=>({id,tenantId:'tenant-a'})),dependencies:[{service:'api',dependsOn:'db'},{service:'store',dependsOn:'api'}],observations:['db','api','store','independent'].map(serviceId=>({tenantId:'tenant-a',serviceId,revision:expectedRevision,observedAt:now-1000,status:'fail'}))})
test('shared dependency ranks above independent failure without claiming cause',()=>{const r=correlateRootCauses(input());assert.equal(r.hypotheses[0].serviceId,'db');assert.deepEqual(r.hypotheses[0].relatedFailures,['api','store']);assert.equal(r.hypotheses.find(x=>x.serviceId==='independent').classification,'isolated-failure-hypothesis');assert.equal(r.rootCauseConfirmed,false)})
test('stale and wrong revision observations remain unknown',()=>{const a=input();a.observations[0].observedAt=now-300001;a.observations[1].revision='b'.repeat(40);const r=correlateRootCauses(a);assert.deepEqual(r.unknown,['api','db']);assert.ok(!r.hypotheses.some(x=>x.serviceId==='db'))})
test('cycles remain ambiguous and cannot trigger remediation',()=>{const a=input();a.dependencies.push({service:'db',dependsOn:'store'});const r=correlateRootCauses(a);assert.equal(r.state,'ambiguous-cycle');assert.equal(r.automaticRemediation,false)})
test('cross-tenant and duplicate evidence rejected',()=>{const a=input();a.observations[0].tenantId='tenant-b';assert.throws(()=>correlateRootCauses(a),TypeError);const b=input();b.observations.push(b.observations[0]);assert.throws(()=>correlateRootCauses(b),TypeError)})
