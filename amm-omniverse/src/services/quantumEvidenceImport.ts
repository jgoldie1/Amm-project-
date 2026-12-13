const REPO='jgoldie1/Amm-project-'
const positive=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0
const terminal=['success','failure','cancelled','skipped','neutral','timed_out','action_required','stale','startup_failure']
const pending=['queued','in_progress','requested','waiting','pending']
type Workflow={workflowId:number;runId:number;name:string;status:string;conclusion:string|null;sourceUrl:string}
export function parseEngineeringReport(raw:string){
 if(typeof raw!=='string'||raw.length>256000)throw Error('Report too large')
 const data=JSON.parse(raw)
 if(!data||data.schema!=='tryamm.engineering-evidence.v1'||data.repository!==REPO||typeof data.revision!=='string'||!/^[a-f0-9]{40}$/.test(data.revision)||!['push','pull_request'].includes(data.event)||typeof data.generatedAt!=='string'||!Number.isFinite(Date.parse(data.generatedAt))||!Array.isArray(data.workflows)||data.workflows.length<1||data.workflows.length>200)throw Error('Invalid evidence scope')
 const ids=new Set<number>(),runs=new Set<number>(),counts={passed:0,failed:0,pending:0,other:0}
 const workflows:Workflow[]=data.workflows.map((w:any)=>{
  if(!w||!positive(w.workflowId)||!positive(w.runId)||ids.has(w.workflowId)||runs.has(w.runId)||typeof w.name!=='string'||!w.name.trim()||w.name.length>200)throw Error('Invalid workflow identity')
  if(w.status==='completed'?!terminal.includes(w.conclusion):!pending.includes(w.status)||w.conclusion!==null)throw Error('Invalid workflow outcome')
  ids.add(w.workflowId);runs.add(w.runId)
  if(w.status!=='completed')counts.pending++
  else if(w.conclusion==='success')counts.passed++
  else if(['failure','timed_out','startup_failure'].includes(w.conclusion))counts.failed++
  else counts.other++
  return {workflowId:w.workflowId,runId:w.runId,name:w.name,status:w.status,conclusion:w.conclusion,sourceUrl:'https://github.com/'+REPO+'/actions/runs/'+w.runId}
 })
 return {revision:data.revision as string,event:data.event as string,generatedAt:new Date(data.generatedAt).toISOString(),workflows,counts,allListedPassed:counts.passed===workflows.length,sourceAuthenticityVerified:false,productionCertified:false,publicationAuthorized:false}
}
