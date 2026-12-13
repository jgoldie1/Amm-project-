import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomBytes,createHash} from 'node:crypto'
import {openCheckpointStore} from '../lib/qdcos-checkpoint-store.mjs'
import {runRecoverableObjective} from '../lib/hologpt-qdcos-recovery.mjs'
const sales={campaign:{campaignId:'demo',channel:'website',impressions:100,visits:20,inquiries:10,qualified:4,bookings:2,spendCents:1000},lead:{business:'Synthetic Customer',ownerConsent:true,needConfirmed:true,budgetDiscussed:true,deliveryReviewed:true},offer:{packageId:'preview',referral:'SCOUT-123'}}
const workerBudget={available:{memoryMiB:256,diskMiB:256,cpuSlots:2},reserve:{memoryMiB:64,diskMiB:64,cpuSlots:1},energyBudgetWh:20}
const input={objectiveId:'demo',objective:'Grow sales',inputs:{sales},workerBudget}
async function fixture(t){const directory=await mkdtemp(join(tmpdir(),'holo-recovery-'));t.after(()=>rm(directory,{recursive:true,force:true}));return {directory,key:randomBytes(32),scope:'workforce'}}
test('real sales worker result survives encrypted restart and is not rerun',async t=>{
 const opts=await fixture(t),store=await openCheckpointStore(opts);let first
 try{first=await runRecoverableObjective({...input,store});assert.equal(first.status,'reviewed');assert.equal(first.wholeBusinessObjectiveCompleted,false);assert.equal(store.snapshot().jobs[0].state,'completed')}finally{await store.close()}
 assert.ok(!(await readFile(join(opts.directory,'workforce.checkpoint'),'utf8')).includes('Synthetic Customer'))
 const reopened=await openCheckpointStore(opts)
 try{const again=await runRecoverableObjective({...input,store:reopened});assert.equal(again.status,'already-reviewed');assert.deepEqual(again.evidence,first.evidence);assert.equal(reopened.snapshot().jobs[0].attempts,1);assert.equal(again.evidence.result.receipts[0].output.receipts[2].output.proposal.priceCents,49900)}finally{await reopened.close()}
})
test('invalid review is never marked complete and retry count is bounded',async t=>{
 const opts=await fixture(t),store=await openCheckpointStore(opts)
 const bad={...input,inputs:{sales:{...sales,campaign:{...sales.campaign,bookings:99}}},store}
 try{for(let i=0;i<3;i++)await assert.rejects(runRecoverableObjective(bad));assert.equal(store.snapshot().jobs[0].state,'failed');assert.equal(store.snapshot().jobs[0].workforceEvidence,undefined);await assert.rejects(runRecoverableObjective(bad),/Job not available/)}finally{await store.close()}
})
test('unconnected engineering workflow and insufficient budget never run',async t=>{
 const opts=await fixture(t),store=await openCheckpointStore(opts)
 try{await assert.rejects(runRecoverableObjective({...input,objective:'Build and grow sales',store}),/fully connected/);assert.equal(store.snapshot().jobs.length,0);await assert.rejects(runRecoverableObjective({...input,workerBudget:{...workerBudget,energyBudgetWh:0},store}),/Capacity/);assert.equal(store.snapshot().jobs[0].state,'queued')}finally{await store.close()}
})
test('scope authentication prevents wrong-key checkpoint restoration',async t=>{
 const opts=await fixture(t),store=await openCheckpointStore(opts)
 try{await runRecoverableObjective({...input,store})}finally{await store.close()}
 await assert.rejects(openCheckpointStore({...opts,key:randomBytes(32)}))
 const reopened=await openCheckpointStore(opts);try{assert.equal(reopened.snapshot().jobs[0].state,'completed')}finally{await reopened.close()}
})

test('interrupted local review returns to paused state and resumes with same input',async t=>{
 const opts=await fixture(t),store=await openCheckpointStore(opts);
 const request={objectiveId:input.objectiveId,objective:input.objective,inputs:input.inputs,maxSteps:30}
 const id='workforce-'+createHash('sha256').update(JSON.stringify({version:1,request})).digest('hex')
 const job={id,kind:'hologpt',priority:5,estimatedWh:1,resources:{memoryMiB:64,diskMiB:1,cpuSlots:1}}
 try{
  await store.apply({type:'submit',id,job},0)
  await store.apply({type:'start-simulation',id,...workerBudget},1)
  assert.equal(store.snapshot().jobs[0].state,'running')
 }finally{await store.close()}
 const reopened=await openCheckpointStore(opts)
 try{
  assert.equal(reopened.snapshot().jobs[0].state,'paused')
  const result=await runRecoverableObjective({...input,store:reopened})
  assert.equal(result.id,id);assert.equal(result.status,'reviewed');assert.equal(reopened.snapshot().jobs[0].attempts,2)
 }finally{await reopened.close()}
});

test('legal matter review remains outside shared persistent workforce storage',async t=>{
 const opts=await fixture(t),store=await openCheckpointStore(opts)
 try{
  await assert.rejects(runRecoverableObjective({...input,objective:'Review reparations',inputs:{compliance:{practice:'reparations'}},store}),/fully connected/)
  assert.equal(store.snapshot().jobs.length,0)
 }finally{await store.close()}
})
