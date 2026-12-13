import test from 'node:test'
import assert from 'node:assert/strict'
import {parseEngineeringReport} from '../src/services/quantumEvidenceImport.ts'
const workflow={workflowId:1,runId:12,name:'Engineering',status:'completed',conclusion:'success',sourceUrl:'javascript:alert(1)'}
const base={schema:'tryamm.engineering-evidence.v1',repository:'jgoldie1/Amm-project-',revision:'a'.repeat(40),event:'pull_request',generatedAt:'2026-12-13T12:00:00Z',workflows:[workflow]}
test('recompute counts and reconstruct source references',()=>{
 const r=parseEngineeringReport(JSON.stringify({...base,counts:{passed:999},workflows:[workflow,{...workflow,workflowId:2,runId:13,status:'in_progress',conclusion:null}]}))
 assert.deepEqual(r.counts,{passed:1,failed:0,pending:1,other:0})
 assert.equal(r.allListedPassed,false)
 assert.equal(r.workflows[0].sourceUrl,'https://github.com/jgoldie1/Amm-project-/actions/runs/12')
 assert.equal(r.sourceAuthenticityVerified,false)
 assert.equal(r.productionCertified,false)
 assert.equal(r.publicationAuthorized,false)
})
test('reject invalid and repeated evidence identities',()=>{
 for(const patch of [{repository:'other/repo'},{revision:'invalid'},{generatedAt:'invalid'},{workflows:[]},{workflows:[workflow,workflow]},{workflows:[{...workflow,status:'in_progress'}]},{workflows:[{...workflow,conclusion:'unknown'}]}])assert.throws(()=>parseEngineeringReport(JSON.stringify({...base,...patch})))
 assert.throws(()=>parseEngineeringReport(' '.repeat(256001)))
})
test('negative outcomes cannot be treated as passes',()=>{
 const r=parseEngineeringReport(JSON.stringify({...base,workflows:[{...workflow,conclusion:'timed_out'},{...workflow,workflowId:2,runId:13,conclusion:'cancelled'}]}))
 assert.deepEqual(r.counts,{passed:0,failed:1,pending:0,other:1})
})
