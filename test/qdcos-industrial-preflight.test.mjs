import test from 'node:test';
import assert from 'node:assert/strict';
import {planIndustrialWorkloads} from '../lib/qdcos-industrial-preflight.mjs';
const available={memoryMiB:1024,diskMiB:2048,cpuSlots:4},reserve={memoryMiB:256,diskMiB:512,cpuSlots:1};
const job=(id,kind,priority,estimatedWh=20)=>({id,kind,priority,estimatedWh,resources:{memoryMiB:400,diskMiB:500,cpuSlots:2}});
test('combined capacity and reserved resources prevent oversubscription',()=>{
 const r=planIndustrialWorkloads({available,reserve,energyBudgetWh:100,workloads:[job('render','rendering',2),job('qa','assurance',9)]});
 assert.deepEqual(r.decisions.map(d=>[d.id,d.status]),[['qa','fits-estimate'],['render','deferred']]);
 assert.deepEqual(r.remaining,{memoryMiB:368,diskMiB:1036,cpuSlots:1});
 assert.equal(r.remainingWh,80);
 for(const flag of ['executionApproved','resourceReservation','machineCommands','purchasesAuthorized','telemetryVerified'])assert.equal(r[flag],false);
});
test('energy budget defers otherwise fitting task',()=>{
 const r=planIndustrialWorkloads({available,reserve,energyBudgetWh:10,workloads:[job('a','foundry',1,20)]});
 assert.deepEqual(r.decisions[0].reasons,['energyBudgetWh']);assert.equal(r.remainingWh,10);
});
test('equal priority preserves original order',()=>{
 const r=planIndustrialWorkloads({available,reserve,energyBudgetWh:100,workloads:[job('b','hologpt',2),job('a','streetverse',2)]});
 assert.deepEqual(r.decisions.map(d=>d.id),['b','a']);
});
test('reject oversized reserve, duplicate ids and invalid workload values',()=>{
 const p={available,reserve,energyBudgetWh:100,workloads:[job('a','foundry',1)]};
 for(const patch of [{reserve:{...reserve,cpuSlots:5}},{workloads:[p.workloads[0],p.workloads[0]]},{workloads:[job('x','unknown',1)]},{workloads:[job('x','foundry',10)]},{energyBudgetWh:-1},{workloads:[{...p.workloads[0],resources:{...p.workloads[0].resources,memoryMiB:NaN}}]}])assert.throws(()=>planIndustrialWorkloads({...p,...patch}));
});
