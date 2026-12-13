import {pathToFileURL} from 'node:url'
const REPO='jgoldie1/Amm-project-'
const positive=v=>Number.isSafeInteger(v)&&v>0
const shaOk=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
const terminal=new Set(['success','failure','cancelled','skipped','neutral','timed_out','action_required','stale','startup_failure'])
const pending=new Set(['queued','in_progress','requested','waiting','pending'])
export function compileEngineeringEvidence({revision,event,runs,totalCount}={}){
 if(!shaOk(revision)||!['push','pull_request'].includes(event)||!Array.isArray(runs)||runs.length>200||!Number.isSafeInteger(totalCount)||totalCount<0||totalCount!==runs.length)throw Error('Incomplete or invalid workflow inventory')
 const latest=new Map(),ids=new Set()
 for(const r of runs){
  if(!r||!positive(r.id)||!positive(r.workflow_id)||!positive(r.run_number)||!positive(r.run_attempt)||r.head_sha!==revision||r.event!==event||ids.has(r.id)||typeof r.name!=='string'||!r.name.trim()||r.name.length>200)throw Error('Invalid, duplicate or out-of-scope workflow')
  if(r.status==='completed'?!terminal.has(r.conclusion):!pending.has(r.status)||r.conclusion!==null)throw Error('Unknown workflow state')
  ids.add(r.id)
  const prior=latest.get(r.workflow_id)
  if(prior&&prior.run_number===r.run_number&&prior.run_attempt===r.run_attempt)throw Error('Ambiguous workflow attempt')
  if(!prior||r.run_number>prior.run_number||r.run_number===prior.run_number&&r.run_attempt>prior.run_attempt)latest.set(r.workflow_id,r)
 }
 const workflows=[...latest.values()].sort((a,b)=>a.workflow_id-b.workflow_id).map(r=>({workflowId:r.workflow_id,runId:r.id,name:r.name,status:r.status,conclusion:r.conclusion,sourceUrl:'https://github.com/'+REPO+'/actions/runs/'+r.id}))
 const counts={passed:0,failed:0,pending:0,other:0}
 for(const w of workflows){
  if(w.status!=='completed')counts.pending++
  else if(w.conclusion==='success')counts.passed++
  else if(['failure','timed_out','startup_failure'].includes(w.conclusion))counts.failed++
  else counts.other++
 }
 return {schema:'tryamm.engineering-evidence.v1',repository:REPO,revision,event,sourceRunCount:runs.length,distinctWorkflows:workflows.length,counts,allListedWorkflowsPassed:workflows.length>0&&counts.passed===workflows.length,workflows,requiredChecksIndependentlyVerified:false,productionAcceptanceVerified:false,customerTractionVerified:false,publicationAuthorized:false,requiresHumanReview:true}
}
// Read-only public API, fixed repository and exact revision. Never follows redirects.
// Test adapters may inject a fetch implementation; this is not cryptographic attestation.
export async function collectEngineeringEvidence({revision,event,fetcher=globalThis.fetch,token}={}){
 if(!shaOk(revision)||!['push','pull_request'].includes(event)||typeof fetcher!=='function'||token!==undefined&&(typeof token!=='string'||token.length>4096))throw Error('Invalid collection scope')
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000)
 const runs=[];let totalCount
 try{
  for(let page=1;page<=2;page++){
   const url=new URL('https://api.github.com/repos/'+REPO+'/actions/runs')
   url.search=new URLSearchParams({head_sha:revision,event,per_page:'100',page:String(page)}).toString()
   const headers={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'TRYAMM-Engineering-Evidence'}
   if(token)headers.Authorization='Bearer '+token
   const response=await fetcher(url,{headers,signal:controller.signal,redirect:'error'})
   if(!response.ok)throw Error('GitHub evidence unavailable')
   const data=await response.json()
   if(!Number.isSafeInteger(data.total_count)||data.total_count<0||data.total_count>200||!Array.isArray(data.workflow_runs)||data.workflow_runs.length>100)throw Error('Workflow inventory exceeds scope or is invalid')
   if(totalCount===undefined)totalCount=data.total_count
   if(totalCount!==data.total_count)throw Error('Workflow inventory changed during collection')
   runs.push(...data.workflow_runs)
   if(runs.length===totalCount)break
   if(!data.workflow_runs.length||runs.length>totalCount)throw Error('Incomplete workflow inventory')
  }
  return compileEngineeringEvidence({revision,event,runs,totalCount})
 }finally{clearTimeout(timer)}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [revision,event='push']=process.argv.slice(2)
  const result=await collectEngineeringEvidence({revision,event,token:process.env.GITHUB_TOKEN})
  process.stdout.write(JSON.stringify(result,null,2)+'\n')
 }catch{process.stderr.write('Evidence collection failed; verify revision, API access and inventory scope.\n');process.exitCode=1}
}
