import test from 'node:test'
import assert from 'node:assert/strict'
import {mapApplicationDependencies} from '../api/_lib/quantum-dependency-mapper.js'
const inventory=()=>({tenantId:'tenant-a',services:['db','api','store','world','isolated'].map(id=>({id,tenantId:'tenant-a'})),dependencies:[{service:'api',dependsOn:'db'},{service:'store',dependsOn:'api'},{service:'world',dependsOn:'api'}],failedServices:['db']})
test('transitive impact identifies only dependent services',()=>{const r=mapApplicationDependencies(inventory());assert.deepEqual(r.potentiallyAffected,['api','store','world']);assert.deepEqual(r.observedFailures,['db']);assert.equal(r.rootCauseConfirmed,false);assert.equal(r.automaticRemediation,false)})
test('cycles terminate and are flagged',()=>{const s=inventory();s.dependencies.push({service:'db',dependsOn:'world'});const r=mapApplicationDependencies(s);assert.equal(r.cycleDetected,true);assert.deepEqual(r.potentiallyAffected,['api','store','world'])})
test('cross tenant and unknown services rejected',()=>{for(const mutate of [s=>s.services[0].tenantId='tenant-b',s=>s.dependencies.push({service:'store',dependsOn:'unknown'}),s=>s.failedServices.push('unknown')]){const s=inventory();mutate(s);assert.throws(()=>mapApplicationDependencies(s),TypeError)}})
test('duplicate edges and failures do not inflate counts',()=>{const s=inventory();s.dependencies.push(s.dependencies[0]);s.failedServices.push('db');const r=mapApplicationDependencies(s);assert.equal(r.dependencyCount,3);assert.equal(r.observedFailures.length,1)})
