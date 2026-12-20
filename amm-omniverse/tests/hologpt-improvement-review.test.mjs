import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewHoloGPTUpgrade} from '../src/runtime/HoloGPTImprovementReview.ts'
const base='a'.repeat(40),head='b'.repeat(40)
function fixture(){
 const baseline={revision:base,suiteHash:'c'.repeat(64),environmentHash:'d'.repeat(64),passed:20,failed:0,skipped:0,medianMs:100,costCents:10,samples:5}
 return {proposal:{id:'upgrade-1',signature:'repair',baseRevision:base,candidateRevision:head,summary:'Reduce repeated work',files:['src/runtime/Example.ts']},baseline,candidate:{...baseline,revision:head,medianMs:80},repairCase:{id:'repair-1',errorSignature:'repair',layer:'TEST',attempts:[],maxAttempts:3},maxCostCents:20,maxLatencyIncreasePct:5}
}
test('comparable evidence recommends human review only',()=>{
 const r=reviewHoloGPTUpgrade(fixture())
 assert.equal(r.evolver.status,'READY_FOR_HUMAN_REVIEW');assert.equal(r.evolver.latencyChangePct,-20)
 assert.equal(r.evidenceIndependentlyVerified,false)
 assert.ok(Object.values(r.guardian).every(v=>v===false))
})
test('reject mismatched revisions and changed test suites or environments',()=>{
 for(const patch of [{revision:base},{suiteHash:'e'.repeat(64)},{environmentHash:'f'.repeat(64)},{samples:6}]){
  const x=fixture();Object.assign(x.candidate,patch);const r=reviewHoloGPTUpgrade(x)
  assert.equal(r.critic.passed,false);assert.equal(r.evolver.latencyChangePct,null)
 }
})
test('failed skipped or removed tests and resource regressions cannot pass',()=>{
 for(const patch of [{failed:1},{skipped:1},{passed:19},{costCents:21},{medianMs:110}]){
  const x=fixture();Object.assign(x.candidate,patch);assert.equal(reviewHoloGPTUpgrade(x).critic.passed,false)
 }
})
test('repair loop and protected policy paths cannot be recommended',()=>{
 const x=fixture();x.repairCase.attempts=Array.from({length:2},(_,i)=>({id:String(i),signature:'repair',layer:'TEST',changeSummary:'attempt',result:'FAIL',evidence:[]}))
 x.proposal.files=['src/runtime/HoloGPTHumanAuthorityKernel.ts']
 const r=reviewHoloGPTUpgrade(x);assert.ok(r.critic.reasons.includes('repair-budget-or-repeat-limit'));assert.ok(r.critic.reasons.includes('protected-policy-path'))
})
test('malformed measurements and traversal paths fail closed',()=>{
 for(const patch of [{medianMs:NaN},{samples:1},{costCents:-1}]){
  const x=fixture();Object.assign(x.candidate,patch);assert.throws(()=>reviewHoloGPTUpgrade(x))
 }
 const x=fixture();x.proposal.files=['../secret'];assert.throws(()=>reviewHoloGPTUpgrade(x))
})
