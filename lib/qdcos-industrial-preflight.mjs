import {assessCapacity} from './qdcos-capacity.mjs';
// Advisory synthetic planning. No scheduler, hardware access, dispatch, or spending authority.
export const INDUSTRIAL_WORKLOADS=Object.freeze(['streetverse','hologpt','foundry','rendering','fabrication-simulation','energy-analysis','building-simulation','transport-simulation','assurance']);
const resources=['memoryMiB','diskMiB','cpuSlots'];
export function planIndustrialWorkloads({available,reserve,workloads,energyBudgetWh}={}){
 if(!Array.isArray(workloads)||workloads.length>100||!Number.isSafeInteger(energyBudgetWh)||energyBudgetWh<0)throw new RangeError('Invalid workload plan');
 const capacity=assessCapacity({available,requested:reserve});
 if(!capacity.fits)throw new RangeError('Reserve exceeds available capacity');
 const remaining=Object.fromEntries(resources.map(k=>[k,available[k]-reserve[k]]));
 const seen=new Set();
 for(const w of workloads){
  if(typeof w?.id!=='string'||!w.id.trim()||w.id.length>128||seen.has(w.id)||!INDUSTRIAL_WORKLOADS.includes(w.kind)||!Number.isInteger(w.priority)||w.priority<0||w.priority>9||!Number.isSafeInteger(w.estimatedWh)||w.estimatedWh<0)throw new RangeError('Invalid workload');
  assessCapacity({available,requested:w.resources});
  seen.add(w.id);
 }
 let remainingWh=energyBudgetWh;
 const decisions=[];
 const ordered=workloads.map((w,i)=>({w,i})).sort((a,b)=>b.w.priority-a.w.priority||a.i-b.i);
 for(const {w} of ordered){
  const reasons=[...assessCapacity({available:remaining,requested:w.resources}).shortages];
  if(w.estimatedWh>remainingWh)reasons.push('energyBudgetWh');
  if(!reasons.length){for(const k of resources)remaining[k]-=w.resources[k];remainingWh-=w.estimatedWh;}
  decisions.push({id:w.id,kind:w.kind,status:reasons.length?'deferred':'fits-estimate',reasons});
 }
 return {schema:'tryamm.industrial-preflight.v1',decisions,remaining,remainingWh,advisoryOnly:true,telemetryVerified:false,resourceReservation:false,executionApproved:false,machineCommands:false,purchasesAuthorized:false};
}
