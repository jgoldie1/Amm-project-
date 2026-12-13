import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewStartupTraction} from '../src/runtime/QuantumTractionReview.ts'
const r=(customerRef,stage,evidenceRef)=>({customerRef,stage,evidenceRef})
test('customer milestones are counted once per stage without treating reports as verified traction',()=>{
 const result=reviewStartupTraction({segment:'church',references:[r('c1','interview','ref1'),r('c1','demo','ref2'),r('c1','order','ref3'),r('c1','settled','ref4'),r('c1','delivered','ref5'),r('c2','interview','ref6')]})
 assert.equal(result.referencedCustomers,2)
 assert.equal(result.reportedStageCounts.interview,2)
 assert.equal(result.reportedStageCounts.delivered,1)
 assert.equal(result.reviewGaps,0)
 assert.equal(result.verifiedCustomerCount,0)
 assert.equal(result.verifiedRevenueCents,0)
 assert.equal(result.investmentReadinessCertified,false)
})
test('settlement or repeat claims without supporting order or delivery references need reconciliation',()=>{
 const result=reviewStartupTraction({segment:'agriculture',references:[r('c1','settled','ref1'),r('c2','repeat','ref2')]})
 assert.equal(result.reviewGaps,2)
 assert.equal(result.nextReview,'reconcile-customer-records')
})
test('duplicate stage, reused evidence and invalid references fail closed',()=>{
 for(const references of [[r('c1','demo','ref1'),r('c1','demo','ref2')],[r('c1','demo','ref1'),r('c2','demo','ref1')],[r('c1','unknown','ref1')],[r('someone@example.com','demo','ref1')],Array(501).fill(r('c1','demo','ref1'))]){
  assert.throws(()=>reviewStartupTraction({segment:'church',references}))
 }
})
test('empty records cannot demonstrate customer demand',()=>{
 const result=reviewStartupTraction({segment:'general-business',references:[]})
 assert.equal(result.referencedCustomers,0)
 assert.equal(result.nextReview,'validate-customer-need')
 assert.equal(result.evidenceIndependentlyVerified,false)
})
