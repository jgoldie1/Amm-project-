import {createHash} from 'node:crypto'
import {planMasterObjective} from '../amm-omniverse/src/runtime/HoloGPTMasterOrchestrator.mjs'
import {runHoloGPTObjective} from '../amm-omniverse/src/runtime/HoloGPTObjectiveWorker.mjs'
const sha=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
// Local trusted operator only. Inputs must be supplied again to resume interrupted work.
// A completed journal entry records a local review, not completion of the founder's business objective.
export async function runRecoverableObjective({store,objectiveId,objective,inputs,maxSteps=30,timeoutMs=5000,workerBudget}={}){
 if(typeof store?.snapshot!=='function'||typeof store?.apply!=='function'||!inputs||typeof inputs!=='object'||Array.isArray(inputs)||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>15000)throw Error('Invalid recovery configuration')
 const encoded=JSON.stringify({objectiveId,objective,inputs,maxSteps})
 if(Buffer.byteLength(encoded)>65536)throw Error('Objective payload exceeds budget')
 const request=JSON.parse(encoded),plan=planMasterObjective(request)
 const modes=plan.workflows.map(w=>w.mode)
 if(!modes.length||modes.some(m=>!['sales','learning'].includes(m)||!Object.hasOwn(request.inputs,m))||Object.keys(request.inputs).some(m=>!modes.includes(m)))throw Error('Persistent pilot requires fully connected local review workflows')
 const id='workforce-'+sha({version:1,request})
 const job={id,kind:'hologpt',priority:5,estimatedWh:1,resources:{memoryMiB:64,diskMiB:1,cpuSlots:1}}
 let state=await store.apply({type:'submit',id,job},store.snapshot().revision)
 const existing=state.jobs.find(j=>j.id===id)
 if(existing.state==='completed'&&existing.workforceEvidence){
  const e=existing.workforceEvidence
  if(e.result.planSha256!==sha(plan)||e.result.objectiveId!==objectiveId||sha(e.result)!==e.resultSha256)throw Error('Stored objective evidence mismatch')
  return {status:'already-reviewed',id,evidence:e,localReviewStored:true,wholeBusinessObjectiveCompleted:false}
 }
 if(!['queued','paused'].includes(existing.state))throw Error('Job not available')
 state=await store.apply({type:'start-simulation',id,available:workerBudget?.available,reserve:workerBudget?.reserve,energyBudgetWh:workerBudget?.energyBudgetWh},state.revision)
 const attempt=state.jobs.find(j=>j.id===id).attempts
 const update=async event=>{
  const snapshot=store.snapshot(),active=snapshot.jobs.find(j=>j.id===id)
  if(active?.state!=='running'||active.attempts!==attempt)throw Error('Objective ownership changed')
  return store.apply({...event,id},snapshot.revision)
 }
 try{
  const result=await runHoloGPTObjective({...request,timeoutMs})
  if(result.status!=='LOCAL_REVIEW_COMPLETE'||result.planSha256!==sha(plan))throw Error('Objective review incomplete or rejected')
  const evidence={task:'hologpt-local-review-v1',result,resultSha256:sha(result)}
  await update({type:'complete-workforce-review',evidence})
  return {status:'reviewed',id,evidence,localReviewStored:true,wholeBusinessObjectiveCompleted:false}
 }catch(e){try{await update({type:'fail'})}catch{}throw e}
}
