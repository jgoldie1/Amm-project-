import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes,createHash} from 'node:crypto';
import {openCheckpointStore} from '../lib/qdcos-checkpoint-store.mjs';
import {runCapacityWorker} from '../lib/qdcos-capacity-worker.mjs';
import {runCapacityJob} from '../lib/qdcos-run-capacity-job.mjs';
const workerBudget={available:{memoryMiB:256,diskMiB:256,cpuSlots:2},reserve:{memoryMiB:64,diskMiB:64,cpuSlots:1},energyBudgetWh:20};
const model={...workerBudget,workloads:[{id:'foundry',kind:'foundry',priority:5,estimatedWh:5,resources:{memoryMiB:128,diskMiB:32,cpuSlots:1}}]};
async function fixture(t){const directory=await mkdtemp(join(tmpdir(),'qdcos-worker-'));t.after(()=>rm(directory,{recursive:true,force:true}));return {directory,key:randomBytes(32),scope:'worker'};}
test('actual worker thread produces verified advisory report',async()=>{
 const r=await runCapacityWorker(model);
 assert.equal(r.workerResultVerified,true);assert.equal(r.report.decisions[0].status,'fits-estimate');assert.equal(r.physicalExecutionAuthorized,false);
 await assert.rejects(runCapacityWorker({...model,workloads:[{id:'invalid',kind:'shell'}]}));
});
test('actual worker result digest persists across reopen and duplicate submission',async t=>{
 const opts=await fixture(t),store=await openCheckpointStore(opts);
 let result;try{
 result=await runCapacityJob({store,model,workerBudget});
 assert.equal(result.status,'completed');
 assert.equal(result.evidence.reportSha256,createHash('sha256').update(JSON.stringify(result.report)).digest('hex'));
 assert.deepEqual(store.snapshot().jobs[0].capacityEvidence,result.evidence);
 }finally{await store.close();}
 const reopened=await openCheckpointStore(opts);
 try{const r=await runCapacityJob({store:reopened,model,workerBudget});assert.equal(r.status,'already-completed');assert.deepEqual(r.evidence,result.evidence);assert.equal(reopened.snapshot().jobs[0].attempts,1);}finally{await reopened.close();}
});
test('worker failure preserves recoverable state rather than completing',async t=>{
 const opts=await fixture(t),store=await openCheckpointStore(opts);
 try{
 await assert.rejects(runCapacityJob({store,model,workerBudget,timeoutMs:0}));
 assert.equal(store.snapshot().jobs[0].state,'paused');assert.equal(store.snapshot().jobs[0].capacityEvidence,undefined);
 const r=await runCapacityJob({store,model,workerBudget});assert.equal(r.status,'completed');assert.equal(store.snapshot().jobs[0].attempts,2);
 }finally{await store.close();}
});
test('insufficient pilot budget prevents worker launch',async t=>{
 const opts=await fixture(t),store=await openCheckpointStore(opts);
 try{
 await assert.rejects(runCapacityJob({store,model,workerBudget:{...workerBudget,energyBudgetWh:0}}),/Capacity/);
 assert.equal(store.snapshot().jobs[0].state,'queued');assert.equal(store.snapshot().jobs[0].attempts,0);
 }finally{await store.close();}
});
