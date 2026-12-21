// Read-only release dossier. Imported assertions are never deployment authority.
export const RELEASE_OBSERVATION_SCHEMA='tryamm.release-factory-observation.v1'
export const MAX_RELEASE_OBSERVATION_BYTES=64*1024
export const releaseWorkflowGroups=[
 {name:'StreetVerse',workflows:['StreetVerse combined certification','StreetVerse district release regression','StreetVerse Original Character Asset Audit','StreetVerse Global Builder preview execution','Phase 3 functional browser acceptance']},
 {name:'HoloGPT',workflows:['Super VQuantum HoloGPT Workforce','Super VQuantum HoloGPT Recovery']},
 {name:'OmniLIVE',workflows:['Holo LIVE PK Completion Gate']},
 {name:'Backend',workflows:['Render backend startup gate']},
 {name:'Release regression',workflows:['StreetVerse release gate','TryAMM Full CI']},
] as const
export const acceptanceChecks=['district-release','physical-ios','character-playback','live-host-viewer','security-review','production-revision','rollback','budget-review'] as const
const events=['pull_request','push','workflow_dispatch'] as const
type EventName=typeof events[number]
type Run={id:number;name:string;status:string;conclusion:string|null}
type Branch={pr:939|970;headSha:string;draft:boolean;state:'open'|'closed';relation:'ancestor'|'diverged'|'unknown';runs:Run[]}
type Check={check:typeof acceptanceChecks[number];revision:string;outcome:'PASS'|'FAIL'}
export type ReleaseObservation={schema:typeof RELEASE_OBSERVATION_SCHEMA;capturedAt:string;candidateSha:string;branches:Branch[];candidateCI:{revision:string;events:EventName[];runs:Run[]};physicalIssue:{number:933;state:'open'|'closed'|'unknown'};acceptance:Check[];publishAuthority:false;spendAuthority:false}
type Gate={name:string;state:'REPORTED_PASS'|'BLOCKED'|'UNKNOWN';detail:string}
export type ReleaseReport={schema:'tryamm.release-factory-report.v1';capturedAt:string|null;candidateSha:string|null;expectedRevision:string|null;freshness:'FRESH'|'STALE'|'UNKNOWN';revisionMatch:boolean;gates:Gate[];historicalBranches:{pr:number;headSha:string;relation:string;workflowRuns:number;successfulRuns:number}[];readyForIndependentReview:boolean;releaseStatus:'HOLD';publishAuthority:false;spendAuthority:false}
const bad=():never=>{throw Error('Invalid release observation')}
const rec=(x:unknown):Record<string,unknown>=>x&&typeof x==='object'&&!Array.isArray(x)?x as Record<string,unknown>:bad()
const sha=(x:unknown):string=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x)?x:bad()
const date=(x:unknown):string=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x?x:bad()
const statuses=['completed','queued','in_progress','requested','waiting','pending'] as const
const conclusions=['success','failure','cancelled','skipped','neutral','timed_out','action_required','stale','startup_failure'] as const
function runs(value:unknown):Run[]{
 if(!Array.isArray(value)||value.length>100)return bad()
 const result=value.map((item):Run=>{
  const r=rec(item),status=statuses.find(x=>x===r.status),conclusion=r.conclusion===null?null:conclusions.find(x=>x===r.conclusion)
  if(typeof r.id!=='number'||!Number.isSafeInteger(r.id)||r.id<=0||typeof r.name!=='string'||!/^[a-zA-Z0-9 +&().:_-]{1,120}$/.test(r.name)||!status||conclusion===undefined||((status==='completed')!==(conclusion!==null)))return bad()
  return {id:r.id,name:r.name,status,conclusion}
 })
 if(new Set(result.map(x=>x.id)).size!==result.length)return bad()
 return result
}
export function parseReleaseObservation(text:string):ReleaseObservation{
 if(new TextEncoder().encode(text).byteLength>MAX_RELEASE_OBSERVATION_BYTES)return bad()
 const v=rec(JSON.parse(text))
 if(v.schema!==RELEASE_OBSERVATION_SCHEMA||v.publishAuthority!==false||v.spendAuthority!==false)return bad()
 const candidateSha=sha(v.candidateSha),capturedAt=date(v.capturedAt)
 if(!Array.isArray(v.branches)||v.branches.length!==2||!Array.isArray(v.acceptance)||v.acceptance.length>acceptanceChecks.length)return bad()
 const branches=([939,970] as const).map((pr):Branch=>{
  const b=rec((v.branches as unknown[]).find(x=>rec(x).pr===pr))
  if(typeof b.draft!=='boolean'||(b.state!=='open'&&b.state!=='closed')||(b.relation!=='ancestor'&&b.relation!=='diverged'&&b.relation!=='unknown'))return bad()
  return {pr,headSha:sha(b.headSha),draft:b.draft,state:b.state,relation:b.relation,runs:runs(b.runs)}
 })
 const c=rec(v.candidateCI)
 if(c.revision!==candidateSha||!Array.isArray(c.events)||c.events.length>events.length)return bad()
 const observedEvents=c.events.map(x=>events.find(e=>e===x)??bad())
 if(new Set(observedEvents).size!==observedEvents.length)return bad()
 const ci={revision:candidateSha,events:observedEvents,runs:runs(c.runs)}
 const issue=rec(v.physicalIssue)
 if(issue.number!==933||(issue.state!=='open'&&issue.state!=='closed'&&issue.state!=='unknown'))return bad()
 const acceptance=v.acceptance.map((item):Check=>{
  const a=rec(item),check=acceptanceChecks.find(x=>x===a.check)
  if(!check||(a.outcome!=='PASS'&&a.outcome!=='FAIL'))return bad()
  return {check,revision:sha(a.revision),outcome:a.outcome}
 })
 if(new Set(acceptance.map(x=>x.check)).size!==acceptance.length)return bad()
 return {schema:RELEASE_OBSERVATION_SCHEMA,capturedAt,candidateSha,branches,candidateCI:ci,physicalIssue:{number:933,state:issue.state},acceptance,publishAuthority:false,spendAuthority:false}
}
const passed=(r:Run)=>r.status==='completed'&&r.conclusion==='success'
export function deriveReleaseReport(observation?:ReleaseObservation,expectedRevision?:string|null,now=Date.now()):ReleaseReport{
 const expected=expectedRevision&&/^[a-f0-9]{40}$/.test(expectedRevision)?expectedRevision:null
 const age=observation?now-Date.parse(observation.capturedAt):NaN
 const freshness=Number.isFinite(age)?age>=0&&age<=24*60*60*1000?'FRESH':'STALE':'UNKNOWN'
 const revisionMatch=!!expected&&expected===observation?.candidateSha
 // Foreign or stale evidence is still useful history, but it must not satisfy current gates.
 const usable=!!observation&&freshness==='FRESH'&&revisionMatch
 const groups:Gate[]=[]
 const gate=(name:string,state:Gate['state'],detail:string)=>groups.push({name,state,detail})
 gate('Integration ancestry',usable&&observation.branches.every(b=>b.relation==='ancestor')?'REPORTED_PASS':usable&&observation.branches.some(b=>b.relation==='diverged')?'BLOCKED':'UNKNOWN',
  observation?observation.branches.map(b=>'PR #'+b.pr+' '+b.relation+' ('+b.headSha.slice(0,12)+')').join('; '):'No ancestry observation.')
 for(const g of releaseWorkflowGroups){
  if(!usable||observation.candidateCI.events.length!==events.length){gate(g.name,'UNKNOWN','Fresh exact-revision workflow queries required.');continue}
  const missing=g.workflows.filter(name=>{const matches=observation.candidateCI.runs.filter(r=>r.name===name);return matches.length!==1||!passed(matches[0])})
  gate(g.name,missing.length?'BLOCKED':'REPORTED_PASS',missing.length?'Missing, failed or ambiguous: '+missing.join('; ')+'.':'All checklist workflows reported successful for the selected revision.')
 }
 for(const check of acceptanceChecks){
  const evidence=usable?observation.acceptance.find(e=>e.check===check&&e.revision===expected):undefined
  if(check==='physical-ios'&&observation?.physicalIssue.state==='open'){
   gate(check,'BLOCKED','Physical acceptance issue #933 reported open. Closing it alone is not test evidence.');continue
  }
  const issueClosed=check!=='physical-ios'||observation?.physicalIssue.state==='closed'
  gate(check,evidence?.outcome==='FAIL'?'BLOCKED':evidence?.outcome==='PASS'&&issueClosed?'REPORTED_PASS':'UNKNOWN',evidence?.outcome==='PASS'&&issueClosed?'Exact-revision evidence reported; independently verify.':'Missing, failed, wrong-revision or unconfirmed review evidence.')
 }
 return {schema:'tryamm.release-factory-report.v1',capturedAt:observation?.capturedAt??null,candidateSha:observation?.candidateSha??null,expectedRevision:expected,freshness,revisionMatch,gates:groups,
  historicalBranches:observation?.branches.map(b=>({pr:b.pr,headSha:b.headSha,relation:b.relation,workflowRuns:b.runs.length,successfulRuns:b.runs.filter(passed).length}))??[],
  readyForIndependentReview:usable&&groups.every(x=>x.state==='REPORTED_PASS'),releaseStatus:'HOLD',publishAuthority:false,spendAuthority:false}
}
export const releaseFactoryCommands=['integration status','release checklist','release factory hold'] as const
export type ReleaseFactoryCommand=typeof releaseFactoryCommands[number]
export function resolveReleaseFactoryCommand(text:string):ReleaseFactoryCommand|undefined{
 const c=text.trim().toLowerCase().replace(/^(?:jarvis|ultron)[, ]+/,'').replace(/[.!?]+$/,'').replace(/\s+/g,' ')
 return releaseFactoryCommands.find(x=>x===c)
}
export function answerReleaseFactoryCommand(command:ReleaseFactoryCommand,r:ReleaseReport):string{
 const lead='Imported or local advisory release dossier. Release HOLD. '
 switch(command){
  case 'integration status':return lead+'Observed candidate '+(r.candidateSha??'unknown')+'. '+(r.revisionMatch?'Selected revision matches.':'Selected revision not bound to the report.')+' '+r.historicalBranches.map(b=>'PR '+b.pr+': '+b.relation+', '+b.successfulRuns+'/'+b.workflowRuns+' successful historical runs').join('; ')+'.'
  case 'release checklist':return lead+r.gates.map(g=>g.name+': '+g.state.replace(/_/g,' ').toLowerCase()).join('; ')+'.'
  case 'release factory hold':return lead+(r.readyForIndependentReview?'All checklist items reported pass; independent review still needed.':'Unresolved gates: '+r.gates.filter(g=>g.state!=='REPORTED_PASS').map(g=>g.name).join(', ')+'.')+' No merge, spending or publishing authority.'
 }
}
