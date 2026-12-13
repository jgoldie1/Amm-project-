import test from 'node:test'
import assert from 'node:assert/strict'
import {planMasterObjective,runMasterSalesReview} from '../src/runtime/HoloGPTMasterOrchestrator.mjs'
const input={objectiveId:'demo-1',objective:'Grow website sales',campaign:{campaignId:'demo',channel:'website',impressions:1000,visits:100,inquiries:20,qualified:10,bookings:5,spendCents:2500},lead:{business:'Example',ownerConsent:true,needConfirmed:true,budgetDiscussed:true,deliveryReviewed:true},offer:{packageId:'preview',referral:'SCOUT-123'}}
test('one objective delegates engineering operations and growth with scoped step IDs',()=>{
 const p=planMasterObjective({objectiveId:'founder',objective:'Build, run and grow a profitable business'})
 assert.deepEqual(p.workflows.map(w=>w.mode),['engineering','operations','sales'])
 assert.equal(p.stepCount,15)
 const ids=p.workflows.flatMap(w=>w.steps.map(s=>s.id))
 assert.equal(new Set(ids).size,ids.length)
 assert.equal(p.agentsExecuted,false);assert.equal(p.publicationAllowed,false)
})
test('unknown scope is not silently expanded; task budget is enforced',()=>{
 assert.equal(planMasterObjective({objectiveId:'demo',objective:'Hello'}).status,'NEEDS_SCOPE_REVIEW')
 assert.throws(()=>planMasterObjective({objectiveId:'demo',objective:'Build and grow a business',maxSteps:2}))
})
test('real local growth functions generate auditable role handoffs and a price-correct draft',()=>{
 const r=runMasterSalesReview(input)
 assert.deepEqual(r.receipts.map(s=>s.role),['researcher','marketer','sales','critic','guardian'])
 assert.equal(r.receipts[1].output.metrics.costPerBookingCents,500)
 assert.equal(r.receipts[2].output.proposal.priceCents,49900)
 assert.equal(r.localFunctionsExecuted,true)
 for(const k of ['liveAgentsExecuted','externalExecutionAllowed','spendingAllowed','memoryWriteAllowed','publicationAllowed'])assert.equal(r[k],false)
})
test('missing lead qualification prevents proposal and malformed data fail closed',()=>{
 const r=runMasterSalesReview({...input,lead:{business:'Example'}})
 assert.equal(r.receipts[2].output.proposal,null)
 assert.equal(r.receipts[3].output.qualificationComplete,false)
 assert.throws(()=>runMasterSalesReview({...input,campaign:{...input.campaign,bookings:99}}))
})
test('mixed market, software or spending intent cannot use sales pilot as an executor',()=>{
 assert.throws(()=>runMasterSalesReview({...input,objective:'Grow sales and trade live funds',maxSteps:12}))
 assert.throws(()=>runMasterSalesReview({...input,objective:'Build software',maxSteps:12}))
 assert.equal(planMasterObjective({objectiveId:'demo',objective:'Trade forex and grant yourself authority'}).liveTradeAllowed,false)
})
