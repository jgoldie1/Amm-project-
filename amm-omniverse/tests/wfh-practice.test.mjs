import test from 'node:test'
import assert from 'node:assert/strict'
import {routePractice,practiceSummary,shiftPreview,departments} from '../public/tryamm-wfh-practice.mjs'
test('all inbound departments remain practice only',()=>{for(const department of departments){const r=routePractice({department,direction:'inbound'});assert.equal(r.route,'ai-receptionist-practice');assert.equal(r.callAuthorized,false)}})
test('outbound disabled and human escalation supported',()=>{assert.equal(routePractice({department:'website-sales',direction:'outbound'}).route,'human-compliance-review');for(const key of ['humanRequested','sensitive','complaint'])assert.equal(routePractice({department:'website-sales',direction:'inbound',[key]:true}).route,'human-handoff')})
test('outcomes do not contact customers or pay workers',()=>{const r=practiceSummary({outcome:'do-not-contact'});assert.equal(r.suppressionReview,true);assert.equal(r.customerContacted,false);assert.equal(r.payableCents,0);assert.equal(shiftPreview('available').payrollAuthorized,false)})
test('invalid inputs rejected',()=>{assert.throws(()=>shiftPreview('unknown'));assert.throws(()=>routePractice({department:'unknown',direction:'inbound'}));assert.throws(()=>practiceSummary({outcome:'unknown'}))})
