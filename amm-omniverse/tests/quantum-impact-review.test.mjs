import test from 'node:test'
import assert from 'node:assert/strict'
import {IMPACT_PROGRAMS,reviewImpact} from '../src/runtime/QuantumImpactReview.ts'
const input={program:'education',mode:'simulation',participants:20,completed:15,costMinor:30000,target:15}
test('all impact programs calculate clearly labeled metrics without certifying outcomes',()=>{
 assert.equal(Object.keys(IMPACT_PROGRAMS).length,5)
 for(const program of Object.keys(IMPACT_PROGRAMS)){
  const r=reviewImpact({...input,program})
  assert.equal(r.completionRate,.75);assert.equal(r.costPerCompletionMinor,2000);assert.equal(r.targetReached,true)
  for(const k of ['independentlyVerified','realOutcomeCertified','employmentGuaranteed','publicationAuthorized','transferAuthorized'])assert.equal(r[k],false)
 }
})
test('unverified operator counts are not certified and zero denominators remain unavailable',()=>{
 const r=reviewImpact({...input,mode:'operator-reported',participants:0,completed:0})
 assert.equal(r.mode,'operator-reported');assert.equal(r.completionRate,null);assert.equal(r.costPerCompletionMinor,null);assert.equal(r.targetReached,false);assert.equal(r.realOutcomeCertified,false)
 assert.equal(reviewImpact({...input,costMinor:1}).costPerCompletionMinor,1)
})
test('reject impossible counts, unknown programs, invalid targets and costs',()=>{
 for(const x of [{completed:21},{participants:-1},{completed:.5},{costMinor:-1},{costMinor:NaN},{target:0},{program:'__proto__'},{mode:'verified'},{participants:1000001}])assert.throws(()=>reviewImpact({...input,...x}))
})
