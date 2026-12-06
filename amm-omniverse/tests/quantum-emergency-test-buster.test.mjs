import test from 'node:test'
import assert from 'node:assert/strict'
import {assessEmergencyHealth} from '../api/_lib/quantum-emergency-test-buster.js'
const healthy={security:'pass',backend:'pass',financial:'pass',regression:'pass',recovery:'pass'}
test('complete evidence permits release review, not deployment',()=>{const r=assessEmergencyHealth(healthy);assert.equal(r.severity,'healthy');assert.equal(r.releaseEligibleForReview,true);assert.equal(r.autonomousDeploy,false);assert.equal(r.humanApprovalRequired,true)})
test('missing and malformed evidence blocks release',()=>{for(const input of [null,{}, {...healthy,security:true},Object.create(healthy)]){const r=assessEmergencyHealth(input);assert.equal(r.releaseEligibleForReview,false);assert.equal(r.severity,'unknown')}})
test('critical backend, financial and security incidents block release',()=>{for(const key of ['backend','financial','security']){const r=assessEmergencyHealth({...healthy,[key]:'fail'});assert.equal(r.severity,'critical');assert.equal(r.releaseEligibleForReview,false);assert.ok(r.actions.includes('open-or-update-incident'));assert.equal(r.autonomousRollback,false);assert.equal(r.autonomousPayments,false)}})
test('failed recovery or regression blocks release',()=>{for(const key of ['recovery','regression']){const r=assessEmergencyHealth({...healthy,[key]:'fail'});assert.equal(r.severity,'warning');assert.equal(r.releaseEligibleForReview,false)}})
