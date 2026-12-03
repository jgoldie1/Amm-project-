import test from 'node:test'
import assert from 'node:assert/strict'
import {humanAccessDraft,partnerDraft,AI_PASS_PLANS,FOUNDING_PILOT} from '../public/tryamm-ai-pass-preview.mjs'
test('all membership plans preserve human review without invented priority',()=>{for(const plan of ['basic','day','vip','family']){const r=humanAccessDraft({plan,channel:'callback',department:'customer-support',accessibilityRequested:true});assert.equal(r.priorityGranted,false);assert.equal(r.caseCreated,false);assert.equal(r.chargeAuthorized,false);assert.equal(r.accessibilityReviewRequested,true)}})
test('founding partner pilot retains original proposed offer',()=>{assert.equal(FOUNDING_PILOT.businessLimit,25);assert.equal(FOUNDING_PILOT.trialDays,90);assert.equal(partnerDraft({businessReference:'Example'}).partnerApproved,false);assert.equal(AI_PASS_PLANS.vip.cents,999)})
test('invalid requests rejected',()=>{assert.throws(()=>humanAccessDraft({plan:'vip',channel:'bypass',department:'customer-support'}));assert.throws(()=>partnerDraft({businessReference:''}))})
