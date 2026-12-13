import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes,createHash} from 'node:crypto';
import {openCheckpointStore} from '../lib/qdcos-checkpoint-store.mjs';
import {runFoundryWorker,runFoundryJob} from '../lib/qdcos-foundry-worker.mjs';
const workerBudget={available:{memoryMiB:256,diskMiB:256,cpuSlots:2},reserve:{memoryMiB:64,diskMiB:64,cpuSlots:1},energyBudgetWh:20};
const options={type:'hotel',westFloors:2,eastFloors:5,showTransit:false};
async function fixture(t){const directory=await mkdtemp(join(tmpdir(),'qdcos-foundry-'));t.after(()=>rm(directory,{recursive:true,force:true}));return {directory,key:randomBytes(32),scope:'foundry'};}
test('actual worker generates valid synthetic GLB container and matching fingerprint',async()=>{
 const evidence=await runFoundryWorker(options),bytes=Buffer.from(evidence.base64,'base64');
 assert.equal(bytes.readUInt32LE(0),0x46546c67);assert.equal(bytes.readUInt32LE(4),2);assert.equal(bytes.readUInt32LE(8),bytes.length);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),evidence.sha256);
 const json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
 assert.equal(json.nodes.filter(n=>n.extras.kind==='room').length,21);
 assert.equal(json.extras.publishApproved,false);
});
test('encrypted store preserves entire artifact and avoids rerunning completed job',async t=>{
 const config=await fixture(t),store=await openCheckpointStore(config);
 let first;try{first=await runFoundryJob({store,options,workerBudget});assert.equal(first.status,'completed');assert.deepEqual(store.snapshot().jobs[0].foundryEvidence,first.evidence);}finally{await store.close();}
 const raw=await readFile(join(config.directory,'foundry.checkpoint'),'utf8');assert.ok(!raw.includes(first.evidence.base64));
 const reopened=await openCheckpointStore(config);try{
 const result=await runFoundryJob({store:reopened,options,workerBudget});assert.equal(result.status,'already-completed');assert.deepEqual(result.evidence,first.evidence);assert.equal(reopened.snapshot().jobs[0].attempts,1);assert.equal(result.gameplayVerified,false);
 }finally{await reopened.close();}
});
test('insufficient capacity blocks work before generation',async t=>{
 const config=await fixture(t),store=await openCheckpointStore(config);
 try{await assert.rejects(runFoundryJob({store,options,workerBudget:{...workerBudget,energyBudgetWh:0}}),/Capacity/);assert.equal(store.snapshot().jobs[0].state,'queued');assert.equal(store.snapshot().jobs[0].foundryEvidence,undefined);}finally{await store.close();}
});
test('invalid config and timeout bounds fail closed',async()=>{
 await assert.rejects(runFoundryWorker({...options,westFloors:9}));
 await assert.rejects(runFoundryWorker(options,{timeoutMs:0}));
});
