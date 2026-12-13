import test from 'node:test'
import assert from 'node:assert/strict'
import {compileEngineeringEvidence,collectEngineeringEvidence} from '../lib/quantum-press-ci-evidence.mjs'
const revision='a'.repeat(40),event='pull_request'
const run=(id,patch={})=>({id,workflow_id:id,run_number:1,run_attempt:1,head_sha:revision,event,name:'Test workflow '+id,status:'completed',conclusion:'success',...patch})
const compile=runs=>compileEngineeringEvidence({revision,event,runs,totalCount:runs.length})
test('only the latest workflow run counts; pending and cancelled are not success',()=>{
 const r=compile([run(1,{conclusion:'failure'}),run(2,{workflow_id:1,run_number:2}),run(3,{status:'in_progress',conclusion:null}),run(4,{conclusion:'cancelled'})])
 assert.deepEqual(r.counts,{passed:1,failed:0,pending:1,other:1})
 assert.equal(r.distinctWorkflows,3)
 assert.equal(r.allListedWorkflowsPassed,false)
 assert.equal(r.workflows[0].runId,2)
 assert.equal(r.workflows[0].sourceUrl,'https://github.com/jgoldie1/Amm-project-/actions/runs/2')
})
test('all listed passes never authorize publication or certify release and revenue',()=>{
 const r=compile([run(1),run(2)])
 assert.equal(r.allListedWorkflowsPassed,true)
 for(const k of ['publicationAuthorized','productionAcceptanceVerified','requiredChecksIndependentlyVerified','customerTractionVerified'])assert.equal(r[k],false)
 assert.equal(compile([]).allListedWorkflowsPassed,false)
})
test('reject incomplete inventory, wrong revisions and invalid workflow states',()=>{
 assert.throws(()=>compileEngineeringEvidence({revision,event,runs:[run(1)],totalCount:2}))
 for(const runs of [[run(1),run(1)],[run(1,{head_sha:'b'.repeat(40)})],[run(1,{event:'push'})],[run(1,{conclusion:null})],[run(1,{status:'running'})],[run(1),run(2,{workflow_id:1})]])assert.throws(()=>compile(runs))
})
test('bounded collector uses only fixed GitHub endpoint and exact scope',async()=>{
 let calls=0
 const fetcher=async(url,options)=>{
  calls++
  assert.equal(url.origin,'https://api.github.com')
  assert.equal(url.pathname,'/repos/jgoldie1/Amm-project-/actions/runs')
  assert.equal(url.searchParams.get('head_sha'),revision)
  assert.equal(url.searchParams.get('event'),event)
  assert.equal(options.redirect,'error')
  assert.equal(options.headers.Authorization,undefined)
  return {ok:true,json:async()=>({total_count:101,workflow_runs:calls===1?Array.from({length:100},(_,i)=>run(i+1)):[run(101)]})}
 }
 const r=await collectEngineeringEvidence({revision,event,fetcher})
 assert.equal(calls,2);assert.equal(r.counts.passed,101)
})
test('reject changed inventory, API failure and oversized inventory',async()=>{
 for(const data of [{total_count:201,workflow_runs:[]},{total_count:1,workflow_runs:[]}])await assert.rejects(collectEngineeringEvidence({revision,event,fetcher:async()=>({ok:true,json:async()=>data})}))
 await assert.rejects(collectEngineeringEvidence({revision,event,fetcher:async()=>({ok:false})}))
 let calls=0
 await assert.rejects(collectEngineeringEvidence({revision,event,fetcher:async()=>({ok:true,json:async()=>({total_count:++calls===1?101:102,workflow_runs:Array.from({length:100},(_,i)=>run(i+1))})})}))
})
