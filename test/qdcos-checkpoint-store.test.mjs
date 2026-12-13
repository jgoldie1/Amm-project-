import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {openCheckpointStore} from '../lib/qdcos-checkpoint-store.mjs';
const job={id:'foundry-1',kind:'foundry',priority:5,estimatedWh:10,resources:{memoryMiB:128,diskMiB:32,cpuSlots:1}};
const submit={type:'submit',id:job.id,job};
const start={type:'start-simulation',id:job.id,available:{memoryMiB:512,diskMiB:512,cpuSlots:2},reserve:{memoryMiB:128,diskMiB:128,cpuSlots:1},energyBudgetWh:40};
async function fixture(t){
 const directory=await mkdtemp(join(tmpdir(),'qdcos-store-'));
 t.after(()=>rm(directory,{recursive:true,force:true}));
 return {directory,key:randomBytes(32),scope:'pilot'};
}
test('encrypted checkpoint survives close and reopen with progress',async t=>{
 const opts=await fixture(t),s=await openCheckpointStore(opts);
 await s.apply(submit,0);await s.apply(start,1);await s.apply({type:'checkpoint',id:job.id,progress:43},2);await s.close();
 const file=join(opts.directory,'pilot.checkpoint'),raw=await readFile(file,'utf8');
 assert.ok(!raw.includes(job.id));assert.equal((await stat(file)).mode&0o077,0);
 const recovered=await openCheckpointStore(opts);
 try{assert.equal(recovered.snapshot().jobs[0].progress,43);assert.equal(recovered.snapshot().jobs[0].state,'paused');assert.equal(recovered.snapshot().executionApproved,false);}finally{await recovered.close();}
});
test('wrong key or modified ciphertext fails closed',async t=>{
 const opts=await fixture(t),s=await openCheckpointStore(opts);await s.apply(submit,0);await s.close();
 const file=join(opts.directory,'pilot.checkpoint'),original=await readFile(file,'utf8');
 await assert.rejects(openCheckpointStore({...opts,key:randomBytes(32)}));
 assert.equal(await readFile(file,'utf8'),original);
 const e=JSON.parse(original);const b=Buffer.from(e.data,'base64');b[0]^=1;e.data=b.toString('base64');await writeFile(file,JSON.stringify(e));
 await assert.rejects(openCheckpointStore(opts));
 assert.equal(await readFile(file,'utf8'),JSON.stringify(e));
});
test('concurrent changes with same revision cannot both commit within one store',async t=>{
 const opts=await fixture(t),s=await openCheckpointStore(opts);
 try{
 const other={...job,id:'other'};
 const results=await Promise.allSettled([s.apply(submit,0),s.apply({type:'submit',id:other.id,job:other},0)]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(s.snapshot().jobs.length,1);
 }finally{await s.close();}
});
test('ciphertext cannot be copied into a different logical scope',async t=>{
 const opts=await fixture(t),s=await openCheckpointStore(opts);await s.apply(submit,0);await s.close();
 await writeFile(join(opts.directory,'other.checkpoint'),await readFile(join(opts.directory,'pilot.checkpoint')),{mode:0o600});
 await assert.rejects(openCheckpointStore({...opts,scope:'other'}));
});

test('exclusive local writer lock prevents a second store from replacing progress',async t=>{
 const opts=await fixture(t),s=await openCheckpointStore(opts);
 try{await s.apply(submit,0);await assert.rejects(openCheckpointStore(opts),{code:'EEXIST'});assert.equal(s.snapshot().jobs.length,1);}finally{await s.close();}
 const recovered=await openCheckpointStore(opts);try{assert.equal(recovered.snapshot().jobs.length,1);}finally{await recovered.close();}
});
