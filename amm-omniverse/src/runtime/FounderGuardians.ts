// Advisory, read-only engineering commands. Imported observations cannot authorize spending or release.
import {answerRepairCommand,validateRepairSnapshot,MAX_REPAIR_SNAPSHOT_BYTES} from './JarvisRepairEvidence.ts'
import type {RepairSnapshot} from './JarvisRepairEvidence.ts'
export const MAX_FOUNDER_BYTES=MAX_REPAIR_SNAPSHOT_BYTES+32*1024
export const guardianGroups=[
 {name:'Budget Guardian',commands:['budget status','build budget','duplicate builds']},
 {name:'Character Guardian',commands:['check bj','check jacobie','check lateasia']},
 {name:'World Construction Guardian',commands:['world status','world failures','world next district']},
 {name:'Accessibility Guardian',commands:['accessibility status','one handed controls','iphone acceptance']},
 {name:'Release Guardian',commands:['release status','release revision','release blockers']},
] as const
export type GuardianCommand=(typeof guardianGroups)[number]['commands'][number]
export const castIds=['bj-stubbs','jacobie-stubbs','lateasia-monroe'] as const
export type CastAudit={id:typeof castIds[number];status:'MATCHED'|'MISSING'|'INVALID';joints:number;clips:number}
const physical=['joystick','handedness','vehicleExit','orientation','saveResume','overlay'] as const
const engineering=['ci','security','rollback'] as const
const allChecks=[...physical,...engineering] as const
type CheckName=typeof allChecks[number]
type Check={check:CheckName;revision:string;outcome:'PASS'|'FAIL';kind:'physical-ios'|'ci'|'review'}
type Observation={observedAt:string|null;candidateSha:string|null;productionSha:string|null;budget:{spentCents:number;estimatedBuildCents:number;workers:number;duplicateBuild:boolean}|null;checks:Check[]}
export type FounderSnapshot={schema:'tryamm.founder-guardians.v1';repair:RepairSnapshot;characters:CastAudit[];observations:Observation;spendAuthority:false;publishAuthority:false}
const bad=():never=>{throw Error('Invalid guardian evidence')}
const obj=(x:unknown):Record<string,unknown>=>x&&typeof x==='object'&&!Array.isArray(x)?x as Record<string,unknown>:bad()
const count=(x:unknown,max=100000000):number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0&&x<=max?x:bad()
const sha=(x:unknown):string|null=>x===null||x===undefined?null:typeof x==='string'&&/^[0-9a-f]{40}$/.test(x)?x:bad()
function observations(value:unknown):Observation{
 const r=obj(value??{}),b=r.budget==null?null:obj(r.budget)
 const budget=b?{spentCents:count(b.spentCents),estimatedBuildCents:count(b.estimatedBuildCents),workers:count(b.workers,1000),duplicateBuild:typeof b.duplicateBuild==='boolean'?b.duplicateBuild:bad()}:null
 const raw=r.checks??[]
 if(!Array.isArray(raw)||raw.length>allChecks.length)return bad()
 const checks=raw.map((x):Check=>{
  const c=obj(x),check=allChecks.find(k=>k===c.check),revision=sha(c.revision)
  if(!check||!revision||(c.outcome!=='PASS'&&c.outcome!=='FAIL'))return bad()
  const kind=physical.some(k=>k===check)?'physical-ios':check==='ci'?'ci':'review'
  if(c.kind!==kind)return bad()
  return {check,revision,outcome:c.outcome,kind}
 })
 if(new Set(checks.map(c=>c.check)).size!==checks.length)return bad()
 const at=r.observedAt
 const observedAt=at==null?null:typeof at==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(at)&&Number.isFinite(Date.parse(at))&&new Date(at).toISOString()===at?at:bad()
 return {observedAt,candidateSha:sha(r.candidateSha),productionSha:sha(r.productionSha),budget,checks}
}
export function createFounderSnapshot(repair:unknown,characters:unknown,obs:unknown={}):FounderSnapshot{
 if(!Array.isArray(characters)||characters.length!==castIds.length)return bad()
 const audits=castIds.map((id):CastAudit=>{
  const c=obj(characters.find(x=>obj(x).id===id))
  if(c.status!=='MATCHED'&&c.status!=='INVALID'&&c.status!=='MISSING')return bad()
  const joints=count(c.joints,10000),clips=count(c.clips,10000)
  if(c.status==='MATCHED'?(!joints||!clips):(joints!==0||clips!==0))return bad()
  return {id,status:c.status,joints,clips}
 })
 return {schema:'tryamm.founder-guardians.v1',repair:validateRepairSnapshot(repair),characters:audits,observations:observations(obs),spendAuthority:false,publishAuthority:false}
}
export function parseFounderSnapshot(text:string):FounderSnapshot{
 if(new TextEncoder().encode(text).byteLength>MAX_FOUNDER_BYTES)return bad()
 const r=obj(JSON.parse(text))
 if(r.schema!=='tryamm.founder-guardians.v1'||r.spendAuthority!==false||r.publishAuthority!==false)return bad()
 return createFounderSnapshot(r.repair,r.characters,r.observations)
}
export function resolveGuardianCommand(text:string):GuardianCommand|undefined{
 const command=text.trim().toLowerCase().replace(/^(?:jarvis|ultron)[, ]+/,'').replace(/[.!?]+$/,'').replace(/[-\s]+/g,' ').replace(/^(?:show|what is) /,'')
 return guardianGroups.flatMap(g=>[...g.commands]).find(c=>c===command)
}
export function buildReview(b:Observation['budget']):string{
 if(!b)return 'HOLD: no spending, duplicate-build or worker observations.'
 const reasons=[]
 if(b.spentCents+b.estimatedBuildCents>5000)reasons.push('exceeds $50 monthly planning target')
 if(b.duplicateBuild)reasons.push('duplicate build reported')
 if(b.workers>3)reasons.push('more than three workers')
 if(b.estimatedBuildCents>0)reasons.push('paid work requires separate authorization')
 return reasons.length?'HOLD: '+reasons.join('; ')+'.':'Eligible for local no-cost review only; no execution authority.'
}
export function blockers(obs:Observation,checks:readonly CheckName[]):string[]{
 return checks.filter(k=>!obs.candidateSha||!obs.checks.some(c=>c.check===k&&c.revision===obs.candidateSha&&c.outcome==='PASS'))
}
const money=(c:number)=>'$'+(c/100).toFixed(2)
export function answerGuardianCommand(command:GuardianCommand,snapshot?:FounderSnapshot,repair?:RepairSnapshot):string{
 const r=snapshot?.repair??repair
 const o=snapshot?.observations
 const b=o?.budget??null
 const at=snapshot?'Imported, unauthenticated record exported '+snapshot.repair.capturedAt+'. Observation time '+(o?.observedAt??'unknown')+'. ':'No guardian snapshot loaded. '
 switch(command){
  case 'budget status':return at+'Monthly planning target $50; maximum three workers. '+(b?'Reported spend '+money(b.spentCents)+'; proposed cost '+money(b.estimatedBuildCents)+'. ':'Actual spend is unknown. ')+buildReview(b)+' No provider setting is changed.'
  case 'build budget':return at+buildReview(b)+' This is an advisory policy, not a provider billing cap.'
  case 'duplicate builds':return at+(b?b.duplicateBuild?'Duplicate build reported: hold and reuse verified output.':'No duplicate reported in this observation; verify provider activity.':'Duplicate-build activity is unknown; do not trigger another preview.')+' No build started.'
  case 'check bj':case 'check jacobie':case 'check lateasia':{
   const id=command==='check bj'?castIds[0]:command==='check jacobie'?castIds[1]:castIds[2]
   const a=snapshot?.characters.find(x=>x.id===id)
   return at+id+': '+(!a?'No binary audit.':a.status==='MATCHED'?'Pinned binary matched; '+a.joints+' joint references and '+a.clips+' animation clips in metadata.':a.status==='MISSING'?'Asset missing in audit workspace.':'Binary or rig metadata failed validation.')+' Facial likeness, animation playback and playable character acceptance remain unverified.'
  }
  case 'world status':return answerRepairCommand('repair status',r)
  case 'world failures':return answerRepairCommand('repair failures',r)
  case 'world next district':{
   const issue=r?.attempts[r.attempts.length-1]?.issues[0]
   return (r?'Imported repair record captured '+r.capturedAt+'. ':'No repair evidence. ')+(issue?'Inspect '+(issue.district??'worker')+': '+issue.action.toLowerCase().replace(/_/g,' ')+'.':'No blocked district established; collect current regression evidence.')+' No automatic build.'
  }
  case 'accessibility status':case 'one handed controls':case 'iphone acceptance':{
   const names=command==='one handed controls'?['joystick','handedness','vehicleExit','overlay'] as const:physical
   const missing=o?blockers(o,names):[...names]
   return at+(missing.length?'Physical iPhone acceptance HOLD. Missing, failed or wrong-revision checks: '+missing.join(', ')+'.':'All selected checks reported PASS for the candidate revision; independently verify physical recordings.')+' No device is tested by this command.'
  }
  case 'release revision':return at+'Candidate '+(o?.candidateSha??'unknown')+'; production '+(o?.productionSha??'unknown')+'. '+(o?.candidateSha&&o.productionSha===o.candidateSha?'Reported revisions match.':'Revision match not established.')+' No live production check.'
  case 'release status':case 'release blockers':{
   const missing=o?blockers(o,allChecks):[...allChecks]
   const revisionMatch=!!o?.candidateSha&&o.productionSha===o.candidateSha
   return at+'Release HOLD — no publication authority. '+(revisionMatch?'Reported revision match. ':'Production revision not verified against candidate. ')+(missing.length?'Missing, failed or wrong-revision checks: '+missing.join(', ')+'.':'All listed checks reported pass; independent verification required.')+' Synthetic district tests do not certify production.'
  }
 }
}
