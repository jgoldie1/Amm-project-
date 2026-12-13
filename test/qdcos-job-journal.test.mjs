import test from 'node:test';
import assert from 'node:assert/strict';
import {newJobJournal,applyJobEvent,exportJobCheckpoint,restoreJobCheckpoint} from '../lib/qdcos-job-journal.mjs';
const job=(id='render')=>({id,kind:'rendering',priority:5,estimatedWh:20,resources:{memoryMiB:400,diskMiB:100,cpuSlots:2}});
const limits={available:{memoryMiB:700,diskMiB:1000,cpuSlots:3},reserve:{memoryMiB:100,diskMiB:100,cpuSlots:1},energyBudgetWh:100};
const apply=(j,e)=>applyJobEvent(j,e,j.revision);
const submit=(j,id)=>apply(j,{type:'submit',id,job:job(id)});
const start=(j,id)=>apply(j,{type:'start-simulation',id,...limits});
test('duplicate submissions are idempotent; conflicts rejected',()=>{
 const j=submit(newJobJournal(),'render');
 assert.deepEqual(submit(j,'render'),j);
 assert.throws(()=>apply(j,{type:'submit',id:'render',job:{...job(),priority:1}}),/Idempotency/);
 assert.throws(()=>applyJobEvent(j,{type:'pause',id:'render'},0),/Revision/);
});
test('running jobs consume estimated capacity and block competing work',()=>{
 let j=submit(submit(newJobJournal(),'a'),'b');j=start(j,'a');
 assert.throws(()=>start(j,'b'),/Capacity/);assert.equal(j.jobs[1].state,'queued');
 j=apply(j,{type:'pause',id:'a'});j=start(j,'b');assert.equal(j.jobs[1].state,'running');
});
test('restart recovers interrupted simulated work without marking complete',()=>{
 let j=start(submit(newJobJournal(),'render'),'render');j=apply(j,{type:'checkpoint',id:'render',progress:35});
 const restored=restoreJobCheckpoint(exportJobCheckpoint(j));assert.equal(restored.jobs[0].state,'paused');assert.equal(restored.jobs[0].progress,35);assert.equal(restored.executionApproved,false);
 const resumed=start(restored,'render');assert.equal(resumed.jobs[0].attempts,2);
 assert.throws(()=>apply(resumed,{type:'checkpoint',id:'render',progress:34}));
});
test('third failure becomes terminal',()=>{
 let j=submit(newJobJournal(),'render');for(let i=0;i<3;i++){j=start(j,'render');j=apply(j,{type:'fail',id:'render'});}
 assert.equal(j.jobs[0].state,'failed');assert.throws(()=>start(j,'render'));
});
test('corrupt checkpoint and invalid transitions rejected',()=>{
 const j=submit(newJobJournal(),'render'),c=exportJobCheckpoint(j);
 assert.throws(()=>restoreJobCheckpoint({...c,payload:c.payload+' '}),/integrity/);
 assert.throws(()=>apply(j,{type:'complete-simulation',id:'render'}));
 assert.equal(j.jobs[0].state,'queued');
});
