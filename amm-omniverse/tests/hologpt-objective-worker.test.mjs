import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {runHoloGPTObjective} from '../src/runtime/HoloGPTObjectiveWorker.mjs'
const sales={campaign:{campaignId:'demo',channel:'website',impressions:100,visits:20,inquiries:10,qualified:4,bookings:2,spendCents:1000},lead:{business:'Example',ownerConsent:true,needConfirmed:true,budgetDiscussed:true,deliveryReviewed:true},offer:{packageId:'preview',referral:'SCOUT-123'}}
const base='a'.repeat(40),head='b'.repeat(40)
const baseline={revision:base,suiteHash:'c'.repeat(64),environmentHash:'d'.repeat(64),passed:20,failed:0,skipped:0,medianMs:100,costCents:10,samples:5}
const learning={proposal:{id:'upgrade-1',signature:'repair',baseRevision:base,candidateRevision:head,summary:'Reduce repeated work',files:['src/runtime/Example.ts']},baseline,candidate:{...baseline,revision:head,medianMs:80},repairCase:{id:'repair-1',errorSignature:'repair',layer:'TEST',attempts:[],maxAttempts:3},maxCostCents:20,maxLatencyIncreasePct:5}
test('one objective executes both connected review workloads with output fingerprints',async()=>{
 const r=await runHoloGPTObjective({objectiveId:'demo',objective:'Grow sales and improve',inputs:{sales,learning}})
 assert.equal(r.status,'LOCAL_REVIEW_COMPLETE');assert.equal(r.completedWorkflows,2)
 for(const receipt of r.receipts)assert.equal(receipt.outputSha256,createHash('sha256').update(JSON.stringify(receipt.output)).digest('hex'))
 assert.equal(r.receipts[0].output.receipts[2].output.proposal.priceCents,49900)
 assert.equal(r.receipts[1].output.evolver.latencyChangePct,-20)
 for(const flag of ['liveAgentsExecuted','liveTradeAllowed','externalExecutionAllowed','spendingAllowed','publicationAllowed','persistentStorageVerified'])assert.equal(r[flag],false)
})
test('unsupported work remains explicitly incomplete',async()=>{
 const r=await runHoloGPTObjective({objectiveId:'demo',objective:'Build, run and grow a profitable business',inputs:{sales}})
 assert.equal(r.status,'PARTIAL_REVIEW');assert.equal(r.completedWorkflows,1)
 assert.deepEqual(r.receipts.map(x=>x.state),['NOT_CONNECTED_OR_MISSING_INPUT','NOT_CONNECTED_OR_MISSING_INPUT','LOCAL_REVIEW_COMPLETE'])
})
test('failure stops later workloads',async()=>{
 const r=await runHoloGPTObjective({objectiveId:'demo',objective:'Grow sales and improve',inputs:{sales:{...sales,campaign:{...sales.campaign,bookings:99}},learning}})
 assert.equal(r.status,'STOPPED_FOR_REVIEW');assert.deepEqual(r.receipts.map(x=>x.state),['FAILED','NOT_RUN_AFTER_FAILURE'])
})
test('critic rejection is not counted as a successful review',async()=>{
 const r=await runHoloGPTObjective({objectiveId:'demo',objective:'Improve',inputs:{learning:{...learning,candidate:{...learning.candidate,failed:1}}}})
 assert.equal(r.status,'STOPPED_FOR_REVIEW');assert.equal(r.receipts[0].state,'REVIEW_REJECTED');assert.equal(r.completedWorkflows,0)
})
test('reject arbitrary task inputs and payloads above budget',async()=>{
 await assert.rejects(runHoloGPTObjective({objectiveId:'demo',objective:'Build software',inputs:{engineering:{command:'echo test'}}}))
 await assert.rejects(runHoloGPTObjective({objectiveId:'demo',objective:'Grow sales',inputs:{sales:{...sales,extra:'x'.repeat(70000)}}}))
 await assert.rejects(runHoloGPTObjective({objectiveId:'demo',objective:'Grow sales',inputs:{sales},timeoutMs:0}))
})

test('reparations workload executes fixed legal review, without granting claims or funds',async()=>{
 const compliance={matterId:'synthetic-1',practice:'reparations',ownerId:'owner-1',revision:'a'.repeat(40),jurisdiction:'US-IL',nowMs:1000,remedies:['restitution','compensation'],authorityType:'proposal',authorityRef:'proposal-1'}
 const result=await runHoloGPTObjective({objectiveId:'demo',objective:'Review reparations',inputs:{compliance}})
 assert.equal(result.status,'LOCAL_REVIEW_COMPLETE')
 assert.equal(result.receipts[0].mode,'compliance')
 assert.equal(result.receipts[0].output.awardAuthorized,false)
 assert.equal(result.receipts[0].output.eligibilityDetermined,false)
 assert.ok(result.receipts[0].output.reviewNeeds.includes('enforceable-authority-not-established'))
 assert.equal(result.spendingAllowed,false)
})
test('invalid legal workload fails closed',async()=>{
 const result=await runHoloGPTObjective({objectiveId:'demo',objective:'Review probate',inputs:{compliance:{practice:'probate',jurisdiction:'invalid'}}})
 assert.equal(result.status,'STOPPED_FOR_REVIEW')
 assert.equal(result.receipts[0].state,'FAILED')
})
