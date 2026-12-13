import {createHash} from 'node:crypto';
import {runCapacityWorker} from './qdcos-capacity-worker.mjs';
const sha=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
// Trusted local operator entrypoint. No arbitrary scripts, URLs, or machine commands.
export async function runCapacityJob({store,model,workerBudget,timeoutMs=5000}={}){
 if(typeof store?.snapshot!=='function'||typeof store?.apply!=='function')throw Error('Store required');
 if(!Array.isArray(model?.workloads)||model.workloads.length>100)throw Error('Invalid model');
 const resources=v=>({memoryMiB:v?.memoryMiB,diskMiB:v?.diskMiB,cpuSlots:v?.cpuSlots});
 const input={available:resources(model.available),reserve:resources(model.reserve),energyBudgetWh:model.energyBudgetWh,workloads:model.workloads.map(w=>({id:w?.id,kind:w?.kind,priority:w?.priority,estimatedWh:w?.estimatedWh,resources:resources(w?.resources)}))};
 const {planIndustrialWorkloads}=await import('./qdcos-industrial-preflight.mjs');
 planIndustrialWorkloads(input);
 const id='capacity-'+sha(input);
 const job={id,kind:'assurance',priority:5,estimatedWh:1,resources:{memoryMiB:64,diskMiB:1,cpuSlots:1}};
 let state=await store.apply({type:'submit',id,job},store.snapshot().revision);
 const existing=state.jobs.find(j=>j.id===id);
 if(existing.state==='completed'&&existing.capacityEvidence)return {status:'already-completed',id,evidence:existing.capacityEvidence};
 if(!['queued','paused'].includes(existing.state))throw Error('Job not available');
 state=await store.apply({type:'start-simulation',id,available:workerBudget?.available,reserve:workerBudget?.reserve,energyBudgetWh:workerBudget?.energyBudgetWh},state.revision);
 const attempt=state.jobs.find(j=>j.id===id).attempts;
 const update=async event=>{
  const snapshot=store.snapshot(),current=snapshot.jobs.find(j=>j.id===id);
  if(current?.state!=='running'||current.attempts!==attempt)throw Error('Job ownership changed');
  return store.apply({...event,id},snapshot.revision);
 };
 try{
  const result=await runCapacityWorker(input,{timeoutMs});
  const reportSha256=sha(result.report);
  await update({type:'complete-capacity-analysis',reportSha256});
  return {status:'completed',id,report:result.report,evidence:{task:'capacity-analysis',reportSha256},workerResultVerified:true,physicalExecutionAuthorized:false};
 }catch(error){
  try{await update({type:'fail'});}catch{ /* Preserve recoverable state if storage or revision failed. */ }
  throw error;
 }
}
