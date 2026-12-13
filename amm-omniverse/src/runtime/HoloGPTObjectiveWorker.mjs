import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {createHash} from 'node:crypto'
import {planMasterObjective,runMasterSalesReview} from './HoloGPTMasterOrchestrator.mjs'
import {reviewHoloGPTUpgrade} from './HoloGPTImprovementReview.ts'
import {prepareReparatoryJusticeReview} from './TRYAMMReparatoryJustice.mjs'
import {prepareLegalMatterReview} from './TRYAMMLegalMatterReview.mjs'
const MAX_BYTES=65536
const sha=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
const supported=new Set(['sales','learning','compliance'])
function boundedJSON(value){
 const encoded=JSON.stringify(value)
 if(typeof encoded!=='string'||Buffer.byteLength(encoded)>MAX_BYTES)throw Error('Worker payload exceeds limit')
 return JSON.parse(encoded)
}
function perform(mode,objectiveId,input){
 if(mode==='sales')return runMasterSalesReview({objectiveId,objective:'Review sales',campaign:input.campaign,lead:input.lead,offer:input.offer})
 if(mode==='learning')return reviewHoloGPTUpgrade(input)
 if(mode==='compliance'){
  if(input?.practice==='reparations')return prepareReparatoryJusticeReview(input)
  return prepareLegalMatterReview(input)
 }
 throw Error('Unsupported local workload')
}
if(!isMainThread){
 try{parentPort.postMessage({ok:true,output:boundedJSON(perform(workerData.mode,workerData.objectiveId,workerData.input))})}
 catch{parentPort.postMessage({ok:false})}
}
async function runFixedWorker(mode,objectiveId,input,timeoutMs){
 const payload=boundedJSON({mode,objectiveId,input})
 const worker=new Worker(new URL(import.meta.url),{workerData:payload,env:{},execArgv:[],resourceLimits:{maxOldGenerationSizeMb:32,maxYoungGenerationSizeMb:8,stackSizeMb:2}})
 let timer
 try{
  return await new Promise((resolve,reject)=>{
   timer=setTimeout(()=>reject(Error('Local worker timeout')),timeoutMs)
   worker.once('error',()=>reject(Error('Local worker error')))
   worker.once('exit',()=>reject(Error('Local worker exited without output')))
   worker.once('message',reply=>{
    try{
     if(reply?.ok!==true)throw Error('Local worker rejected input')
     const output=boundedJSON(reply.output)
     // Recompute with the same fixed implementation. Not independent model or source verification.
     const expected=boundedJSON(perform(mode,objectiveId,payload.input))
     if(sha(output)!==sha(expected))throw Error('Worker output mismatch')
     resolve({output,outputSha256:sha(output)})
    }catch(e){reject(e)}
   })
  })
 }finally{clearTimeout(timer);await worker.terminate()}
}
// Trusted local entrypoint. No general tool execution, network, financial or publishing access.
export async function runHoloGPTObjective({objectiveId,objective,inputs={},maxSteps=30,timeoutMs=5000}={}){
 if(!isMainThread||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>15000||!inputs||typeof inputs!=='object'||Array.isArray(inputs))throw Error('Invalid local execution configuration')
 const plan=planMasterObjective({objectiveId,objective,maxSteps})
 const data=boundedJSON(inputs)
 const selected=new Set(plan.workflows.map(w=>w.mode))
 if(Object.keys(data).some(mode=>!supported.has(mode)||!selected.has(mode)))throw Error('Unrequested or unsupported workload input')
 const receipts=[]
 let stopped=false
 for(const workflow of plan.workflows){
  const mode=workflow.mode
  if(stopped){receipts.push({mode,state:'NOT_RUN_AFTER_FAILURE'});continue}
  if(!supported.has(mode)||!Object.hasOwn(data,mode)){receipts.push({mode,state:'NOT_CONNECTED_OR_MISSING_INPUT'});continue}
  try{
   const result=await runFixedWorker(mode,objectiveId,data[mode],timeoutMs)
   const rejected=mode==='learning'&&result.output.critic.passed!==true
   receipts.push({mode,state:rejected?'REVIEW_REJECTED':'LOCAL_REVIEW_COMPLETE',...result})
   if(rejected)stopped=true
  }catch{receipts.push({mode,state:'FAILED'});stopped=true}
 }
 const completed=receipts.filter(r=>r.state==='LOCAL_REVIEW_COMPLETE').length
 return {schema:'tryamm.local-objective-execution.v1',objectiveId,planSha256:sha(plan),receipts,status:stopped?'STOPPED_FOR_REVIEW':completed===0?'NOT_EXECUTED':completed===receipts.length?'LOCAL_REVIEW_COMPLETE':'PARTIAL_REVIEW',completedWorkflows:completed,externalExecutionAllowed:false,liveAgentsExecuted:false,liveTradeAllowed:false,spendingAllowed:false,publicationAllowed:false,persistentStorageVerified:false,requiresHumanReview:true}
}
