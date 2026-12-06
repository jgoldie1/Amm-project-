import {createHash} from 'node:crypto'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
// Pure transition contract. A trusted durable store must compare-and-swap the
// revision atomically; this module does not acquire real leases or run jobs.
export function transitionProductionJob(job,action,{tenantId,nowMs,expectedRevision}={}){
 if(!job||!action||!id(tenantId)||job.tenantId!==tenantId||!id(job.jobId)||!hash(job.productionDigest)||!Number.isSafeInteger(nowMs)||nowMs<0||!Number.isSafeInteger(job.revision)||job.revision<0||job.revision>=Number.MAX_SAFE_INTEGER||job.revision!==expectedRevision||!Number.isSafeInteger(job.attempts)||!Number.isSafeInteger(job.maxAttempts)||job.maxAttempts<1||job.maxAttempts>5||job.attempts<0||job.attempts>job.maxAttempts||!['queued','running','completed','failed'].includes(job.status))throw new TypeError('Invalid job scope or revision')
 if(job.status==='running'&&(!id(job.workerId)||!Number.isSafeInteger(job.leaseExpiresMs)||job.attempts<1))throw new TypeError('Invalid existing lease')
 if(job.status==='completed'||job.status==='failed')throw new TypeError('Terminal job')
 const next={...job,revision:job.revision+1}
 const owns=job.status==='running'&&job.workerId===action.workerId&&nowMs<job.leaseExpiresMs
 switch(action.type){
 case 'claim':
  if(job.status!=='queued'||job.attempts>=job.maxAttempts||!id(action.workerId)||!Number.isSafeInteger(action.leaseMs)||action.leaseMs<1000||action.leaseMs>300000||!Number.isSafeInteger(nowMs+action.leaseMs))throw new TypeError('Claim rejected')
  Object.assign(next,{status:'running',workerId:action.workerId,leaseExpiresMs:nowMs+action.leaseMs,attempts:job.attempts+1});break
 case 'checkpoint':
  if(!owns||!hash(action.checkpointDigest))throw new TypeError('Checkpoint rejected')
  next.checkpointDigest=action.checkpointDigest;break
 case 'complete':
  if(!owns||!hash(action.artifactDigest)||!hash(action.validationEvidenceDigest))throw new TypeError('Completion rejected')
  Object.assign(next,{status:'completed',artifactDigest:action.artifactDigest,validationEvidenceDigest:action.validationEvidenceDigest,workerId:null,leaseExpiresMs:null});break
 case 'recover':
  if(job.status!=='running'||nowMs<job.leaseExpiresMs)throw new TypeError('Lease still active')
  Object.assign(next,{status:job.attempts<job.maxAttempts?'queued':'failed',workerId:null,leaseExpiresMs:null});break
 default:throw new TypeError('Unknown action')
 }
 return {job:next,transitionDigest:createHash('sha256').update(JSON.stringify(['tryamm-job-v1',tenantId,job.jobId,job.productionDigest,job.revision,next])).digest('hex'),requiresAtomicPersistence:true,requiresIndependentArtifactVerification:true,persisted:false,executed:false,published:false}
}
