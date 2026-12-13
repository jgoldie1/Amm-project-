import test from 'node:test'
import assert from 'node:assert/strict'
import {assessOpportunityPractice,prepareOpportunityReview} from '../src/runtime/QuantumOpportunityPractice.ts'
test('correct answers earn practice completion without credentials or employment guarantees',()=>{
 const r=assessOpportunityPractice([1,2,0]);assert.equal(r.score,3);assert.equal(r.practiceComplete,true);assert.equal(r.credentialAwarded,false);assert.equal(r.employmentGuaranteed,false)
})
test('feedback and complete valid answers required before assignment review',()=>{
 const r=assessOpportunityPractice([0,2,0]);assert.equal(r.score,2);assert.equal(r.practiceComplete,false);assert.ok(r.results[0].feedback)
 assert.throws(()=>prepareOpportunityReview([0,2,0]));for(const x of [[1,2],[-1,2,0],[1,3,0],[1,2,NaN]])assert.throws(()=>assessOpportunityPractice(x))
})
test('existing AI Cafe route prepares only supervised practice',()=>{
 const r=prepareOpportunityReview([1,2,0]);assert.equal(r.plan.purposeId,'ai-cafe');assert.equal(r.plan.plan.steps.at(-1).role,'guardian');assert.equal(r.assignmentExecuted,false);assert.equal(r.realIncomeEarned,false);assert.equal(r.externalExecutionAllowed,false)
})
