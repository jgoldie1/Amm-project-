import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {compileEngineeringEvidence} from '../lib/quantum-press-ci-evidence.mjs'
import {renderEngineeringReport} from '../lib/quantum-engineering-report.mjs'
const revision='a'.repeat(40),event='pull_request',generatedAt='2026-12-13T12:00:00.000Z'
const run=(id,patch={})=>({id,workflow_id:id,run_number:1,run_attempt:1,head_sha:revision,event,name:'Workflow '+id,status:'completed',conclusion:'success',...patch})
const evidence=()=>compileEngineeringEvidence({revision,event,totalCount:2,runs:[run(1),run(2,{status:'in_progress',conclusion:null})]})
test('reports recompute counts and preserve explicit scope and limitations',()=>{
 const result=renderEngineeringReport({...evidence(),counts:{passed:1000000},allListedWorkflowsPassed:true},{generatedAt})
 const parsed=JSON.parse(result.json)
 assert.deepEqual(parsed.counts,{passed:1,failed:0,pending:1,other:0})
 assert.equal(parsed.allListedWorkflowsPassed,false)
 assert.match(result.html,/Not all listed workflows passed/)
 assert.match(result.html,/not a production certification/)
 assert.equal(result.publicationAuthorized,false)
 assert.equal(result.sha256,createHash('sha256').update(result.json).digest('hex'))
 assert.ok(result.html.includes(result.sha256))
})
test('workflow names are escaped and arbitrary links are replaced with fixed source links',()=>{
 const e=evidence()
 e.workflows[0].name='<script>alert("x")</script>'
 e.workflows[0].sourceUrl='javascript:alert(1)'
 const result=renderEngineeringReport(e,{generatedAt})
 assert.ok(!result.html.includes('<script>'))
 assert.ok(result.html.includes('&lt;script&gt;'))
 assert.ok(!result.html.includes('javascript:'))
 assert.ok(result.html.includes('https://github.com/jgoldie1/Amm-project-/actions/runs/1'))
})
test('same evidence and timestamp yield identical report bytes',()=>{
 assert.deepEqual(renderEngineeringReport(evidence(),{generatedAt}),renderEngineeringReport(evidence(),{generatedAt}))
})
test('invalid scope, duplicate identity and invalid date are rejected',()=>{
 const e=evidence()
 assert.throws(()=>renderEngineeringReport({...e,repository:'other/repo'},{generatedAt}))
 assert.throws(()=>renderEngineeringReport(e,{generatedAt:'invalid'}))
 assert.throws(()=>renderEngineeringReport({...e,workflows:[e.workflows[0],{...e.workflows[1],workflowId:e.workflows[0].workflowId}]},{generatedAt}))
})
