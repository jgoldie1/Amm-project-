// Shared, dependency-free maintenance triage. No side effects, execution, or release/spend authority.
// Observations are local/imported and unauthenticated; freshness is not authenticity.
import {buildReview,castIds,blockers} from './FounderGuardians.ts'
import type {FounderSnapshot} from './FounderGuardians.ts'
import type {RepairSnapshot} from './JarvisRepairEvidence.ts'

export const MAINTENANCE_OBSERVATION_MAX_AGE_MS=24*60*60*1000
export const maintenanceCommands=['maintenance status','maintenance queue','next maintenance task','maintenance readiness','maintenance release hold'] as const
export type MaintenanceCommand=typeof maintenanceCommands[number]
type Domain='Budget'|'Character'|'World'|'Accessibility'|'Release'
type Priority='P0'|'P1'|'P2'
type Task={id:string;domain:Domain;priority:Priority;title:string;reason:string;next:string}
type Freshness='FRESH'|'STALE'|'UNKNOWN'
export type MaintenanceReport={schema:'tryamm.maintenance.v1';evidenceCapturedAt:string|null;observedAt:string|null;observationFreshness:Freshness;repairFreshness:Freshness;candidateSha:string|null;productionSha:string|null;regressionStatus:string;tasks:Task[];counts:{P0:number;P1:number;P2:number};spendAuthority:false;publishAuthority:false;autoRepairScope:'ONE_ISOLATED_RETRY_PER_MANUAL_SYNTHETIC_RUN';releaseStatus:'HOLD'}
const checks=['joystick','handedness','vehicleExit','orientation','saveResume','overlay'] as const
const releaseChecks=['ci','security','rollback'] as const
function freshness(at:string|null|undefined,now:number):Freshness{
 if(!at||!Number.isFinite(now))return 'UNKNOWN'
 const time=Date.parse(at)
 if(!Number.isFinite(time))return 'UNKNOWN'
 return time>now||now-time>MAINTENANCE_OBSERVATION_MAX_AGE_MS?'STALE':'FRESH'
}
export function deriveMaintenance(founder?:FounderSnapshot,repair?:RepairSnapshot,now=Date.now()):MaintenanceReport{
 const r=founder?.repair??repair,o=founder?.observations
 const repairFreshness=freshness(r?.status==='VERIFIED_PREVIEW'?r.receipt?.finished:r?.capturedAt,now),observationFreshness=freshness(o?.observedAt,now)
 const trustedForTriage=observationFreshness==='FRESH'&&!!o
 const tasks:Task[]=[]
 const task=(id:string,domain:Domain,priority:Priority,title:string,reason:string,next:string)=>tasks.push({id,domain,priority,title,reason,next})
 // Missing or stale budget data cannot authorize paid or preview work.
 const budget=trustedForTriage?o.budget:null
 if(!budget||buildReview(budget).startsWith('HOLD'))task('budget-review','Budget','P0','Review build budget',budget?buildReview(budget):'Fresh spending and duplicate-build observations unavailable.','Collect current provider usage and review one batched build. No new paid work.')
 // Report current candidate and production revisions independently. Do not treat different SHAs as new code accepted.
 if(!trustedForTriage||!o.candidateSha||!o.productionSha||o.candidateSha!==o.productionSha)
  task('revision-match','Release','P0','Verify exact production revision',!trustedForTriage?'Revision observations missing, stale or future-dated.':!o.candidateSha||!o.productionSha?'Candidate or production SHA unknown.':'Observed production SHA differs from candidate.','Verify actual deployment revision and candidate checks before considering release.')
 const releaseMissing=trustedForTriage?blockers(o,releaseChecks):[...releaseChecks]
 if(releaseMissing.length)task('release-evidence','Release','P0','Collect revision-matched release checks','Missing, failed or wrong-revision evidence: '+releaseMissing.join(', ')+'.','Review current CI, security and rollback evidence; do not publish.')
 // Even a matching imported report cannot approve the release.
 task('release-review','Release','P0','Independent release approval required','Imported observations are not authenticated release evidence.','Hold publishing until independent production and physical acceptance review.')
 const missing=trustedForTriage?blockers(o,checks):[...checks]
 if(missing.length)task('physical-ios','Accessibility','P1','Verify one-handed iPhone gameplay','Missing, failed or wrong-revision checks: '+missing.join(', ')+'.','Test joystick, handedness, vehicle exit, orientation, save/resume and overlays on the actual candidate.')
 for(const id of castIds){
  const a=founder?.characters.find(c=>c.id===id)
  const current=freshness(r?.capturedAt,now)==='FRESH'
  if(!a||!current||a.status!=='MATCHED'){
   task('cast-'+id,'Character','P1','Verify '+id,!a||!current?'No current original-asset audit.':a.status==='MISSING'?'Original GLB missing in audit workspace.':'Pinned binary or rig metadata failed.','Retrieve the exact approved original asset and rerun the hash/rig audit; no substitute.')
  }else{
   task('cast-'+id,'Character','P1','Playback acceptance: '+id,a.joints+' joint references and '+a.clips+' clips reported; likeness and animation playback unverified.','Review the real model in gameplay and compare approved likeness, motions and controls.')
  }
 }
 const latest=r?.attempts[r.attempts.length-1]
 if(repairFreshness!=='FRESH'||!r||r.status==='UNVERIFIED')
  task('world-evidence','World','P2','Collect current district regression','No fresh structured district preview evidence.','Run the existing isolated local synthetic regression when ready; reuse its results.')
 else if(r.status==='RUNNING')
  task('world-running','World','P2','Wait for current regression','Regression recorded as running.','Wait for it to finish. Do not start a duplicate.')
 else if(r.status==='BLOCKED'){
  const summary=latest?.issues.slice(0,5).map(x=>(x.district??'Worker')+': '+x.check).join('; ')??'Unknown'
  task('world-blocked','World','P1','Inspect blocked districts',String(latest?.issues.length??0)+' recorded issue(s): '+summary+'.','Inspect structured failures. '+(r.attempts.length>=2?'Retry already consumed; no further automatic retry.':'Use the existing one-retry-per-run policy only; no automatic new job.'))
 }
 // Deterministic stable ordering and a single task per issue category; no repeated queue entries on refresh.
 tasks.sort((a,b)=>a.priority.localeCompare(b.priority)||a.id.localeCompare(b.id))
 const counts={P0:0,P1:0,P2:0}
 for(const t of tasks)counts[t.priority]++
 return {schema:'tryamm.maintenance.v1',evidenceCapturedAt:r?.capturedAt??null,observedAt:o?.observedAt??null,observationFreshness,repairFreshness,candidateSha:o?.candidateSha??null,productionSha:o?.productionSha??null,regressionStatus:r?.status??'UNKNOWN',tasks,counts,spendAuthority:false,publishAuthority:false,autoRepairScope:'ONE_ISOLATED_RETRY_PER_MANUAL_SYNTHETIC_RUN',releaseStatus:'HOLD'}
}
export function resolveMaintenanceCommand(text:string):MaintenanceCommand|undefined{
 const cmd=text.trim().toLowerCase().replace(/^(?:jarvis|ultron)[, ]+/,'').replace(/[.!?]+$/,'').replace(/\s+/g,' ')
 return maintenanceCommands.find(c=>c===cmd)
}
export function answerMaintenanceCommand(command:MaintenanceCommand,r:MaintenanceReport):string{
 const source='Local/imported triage, not live provider approval. '
 const counts=r.counts.P0+' urgent, '+r.counts.P1+' high-priority and '+r.counts.P2+' follow-up tasks.'
 switch(command){
  case 'maintenance status':return source+counts+' Observation freshness: '+r.observationFreshness.toLowerCase()+'. Release HOLD.'
  case 'maintenance queue':return source+counts+' '+r.tasks.map(t=>t.priority+' '+t.title).join('; ')+'.'
  case 'next maintenance task':{const t=r.tasks[0];return source+(t?t.title+'. '+t.reason+' '+t.next:'No recommendations.') }
  case 'maintenance readiness':return source+'District regression: '+r.regressionStatus+'. Evidence freshness: '+r.repairFreshness.toLowerCase()+'. No paid execution or release authority. '+counts
  case 'maintenance release hold':return source+'Release HOLD. '+r.tasks.filter(x=>x.domain==='Release').map(x=>x.reason).join(' ')+' Physical acceptance and independent verification remain required.'
 }
}
