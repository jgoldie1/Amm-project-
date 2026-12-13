import {INDUSTRIAL_WORKLOADS,planIndustrialWorkloads} from './qdcos-industrial-preflight.mjs';
import {createHash} from 'node:crypto';
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const resources=['memoryMiB','diskMiB','cpuSlots'];
const states=['queued','running','paused','completed','failed'];
function normalizeJob(input){
 if(typeof input?.id!=='string'||!/^[-a-zA-Z0-9_]{1,128}$/.test(input.id)||!INDUSTRIAL_WORKLOADS.includes(input.kind)||!Number.isInteger(input.priority)||input.priority<0||input.priority>9||!Number.isSafeInteger(input.estimatedWh)||input.estimatedWh<0||resources.some(k=>!Number.isSafeInteger(input.resources?.[k])||input.resources[k]<0))throw Error('Invalid job');
 return {id:input.id,kind:input.kind,priority:input.priority,estimatedWh:input.estimatedWh,resources:Object.fromEntries(resources.map(k=>[k,input.resources[k]]))};
}
export function newJobJournal(){return {schema:'tryamm.job-journal.v1',revision:0,jobs:[],executionApproved:false};}
function validateFoundryEvidence(evidence){
 if(evidence?.task!=='property-glb-v1'||typeof evidence.base64!=='string'||evidence.base64.length>131072||typeof evidence.sha256!=='string'||!/^[a-f0-9]{64}$/.test(evidence.sha256))throw Error('Invalid Foundry evidence');
 const bytes=Buffer.from(evidence.base64,'base64');
 if(bytes.length<28||bytes.length>98304||bytes.toString('base64')!==evidence.base64||bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length||createHash('sha256').update(bytes).digest('hex')!==evidence.sha256)throw Error('Invalid Foundry artifact');
}
function check(journal){
 if(journal?.schema!=='tryamm.job-journal.v1'||!Number.isSafeInteger(journal.revision)||journal.revision<0||!Array.isArray(journal.jobs)||journal.jobs.length>100||journal.executionApproved!==false)throw Error('Invalid journal');
 const seen=new Set();
 for(const j of journal.jobs){
 const spec=normalizeJob(j);
 if(seen.has(j.id)||!states.includes(j.state)||j.specHash!==digest(spec)||!Number.isInteger(j.attempts)||j.attempts<0||j.attempts>3||!Number.isInteger(j.progress)||j.progress<0||j.progress>100||(j.state==='completed'&&j.progress!==100))throw Error('Invalid journal record');
 if(j.capacityEvidence!==undefined&&(j.kind!=='assurance'||j.state!=='completed'||j.capacityEvidence?.task!=='capacity-analysis'||typeof j.capacityEvidence.reportSha256!=='string'||!/^[a-f0-9]{64}$/.test(j.capacityEvidence.reportSha256)))throw Error('Invalid capacity evidence');
 if(j.foundryEvidence!==undefined){
  if(j.kind!=='foundry'||j.state!=='completed')throw Error('Invalid Foundry completion');
  validateFoundryEvidence(j.foundryEvidence);
 }
 seen.add(j.id);
 }
}
export function applyJobEvent(journal,event,expectedRevision){
 check(journal);
 if(expectedRevision!==journal.revision)throw Error('Revision conflict');
 const jobs=structuredClone(journal.jobs);
 const index=jobs.findIndex(j=>j.id===event?.id);
 if(event?.type==='submit'){
 const spec=normalizeJob(event.job);
 if(spec.id!==event.id)throw Error('Job identity mismatch');
 const hash=digest(spec);
 if(index>=0){if(jobs[index].specHash!==hash)throw Error('Idempotency conflict');return structuredClone(journal);}
 if(jobs.length>=100)throw Error('Queue limit');
 jobs.push({...spec,specHash:hash,state:'queued',attempts:0,progress:0});
 }else{
 if(index<0)throw Error('Unknown job');
 const j=jobs[index];
 switch(event.type){
 case 'start-simulation':{
  if(!['queued','paused'].includes(j.state)||j.attempts>=3)throw Error('Invalid start');
  const running=jobs.filter(x=>x.state==='running');
  const plan=planIndustrialWorkloads({available:event.available,reserve:event.reserve,energyBudgetWh:event.energyBudgetWh,workloads:[...running.map(x=>({...x,priority:9})),{...j,priority:0}]});
  if(plan.decisions.some(x=>x.status!=='fits-estimate'))throw Error('Capacity preflight rejected');
  j.state='running';j.attempts++;break;
 }
 case 'checkpoint':
  if(j.state!=='running'||!Number.isInteger(event.progress)||event.progress<j.progress||event.progress>99)throw Error('Invalid checkpoint');
  j.progress=event.progress;break;
 case 'pause':
  if(j.state!=='running')throw Error('Invalid pause');j.state='paused';break;
 case 'complete-simulation':
  if(j.state!=='running')throw Error('Invalid completion');j.state='completed';j.progress=100;break;
 case 'complete-capacity-analysis':
  if(j.state!=='running'||j.kind!=='assurance'||typeof event.reportSha256!=='string'||!/^[a-f0-9]{64}$/.test(event.reportSha256))throw Error('Invalid capacity completion');
  j.state='completed';j.progress=100;j.capacityEvidence={task:'capacity-analysis',reportSha256:event.reportSha256};break;
 case 'complete-foundry-artifact':
  if(j.state!=='running'||j.kind!=='foundry')throw Error('Invalid Foundry completion');
  validateFoundryEvidence(event.evidence);
  j.foundryEvidence={task:'property-glb-v1',base64:event.evidence.base64,sha256:event.evidence.sha256};
  j.state='completed';j.progress=100;break;
 case 'fail':
  if(j.state!=='running')throw Error('Invalid failure');j.state=j.attempts>=3?'failed':'paused';break;
 default:throw Error('Unknown event');
 }
 }
 const next={...journal,revision:journal.revision+1,jobs,executionApproved:false};
 if(JSON.stringify(next).length>400000)throw Error('Journal storage budget exceeded');
 check(next);return next;
}
export function exportJobCheckpoint(journal){check(journal);const payload=JSON.stringify(journal);return {payload,sha256:digest(payload)};}
export function restoreJobCheckpoint(checkpoint){
 if(typeof checkpoint?.payload!=='string'||checkpoint.payload.length>500000||digest(checkpoint.payload)!==checkpoint.sha256)throw Error('Checkpoint integrity failure');
 const journal=JSON.parse(checkpoint.payload);check(journal);
 // A restart cannot establish that a previously running task is still alive.
 return {...journal,revision:journal.revision+1,jobs:journal.jobs.map(j=>j.state==='running'?{...j,state:j.attempts>=3?'failed':'paused'}:j)};
}
