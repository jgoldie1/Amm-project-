import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewPressOpportunities} from '../src/services/quantumPressReview.ts'
const opportunity={id:'request-1',platform:'qwoted',topic:'software',deadlineMs:2000,sourceRef:'request-ref'}
const evidence={id:'evidence-1',topic:'software',sourceRef:'test-ref',scope:'public',kind:'engineering-test'}
const base={nowMs:1000,opportunities:[opportunity],evidence:[evidence],expertiseTopics:['software']}
test('matching requests remain human-authored review only',()=>{
 const [r]=reviewPressOpportunities(base)
 assert.equal(r.state,'HUMAN_REVIEW')
 assert.equal(r.references.length,1)
 for(const flag of ['expertiseVerified','evidenceVerified','platformPolicyVerified','pitchGenerationAuthorized','submissionAuthorized','publicationAuthorized'])assert.equal(r[flag],false)
 assert.equal(r.requiresHumanAuthorship,true)
})
test('expired and unrelated requests are excluded from review readiness',()=>{
 assert.equal(reviewPressOpportunities({...base,nowMs:2000})[0].state,'EXPIRED')
 assert.equal(reviewPressOpportunities({...base,expertiseTopics:[]})[0].state,'SKIP_EXPERTISE')
})
test('private evidence is never returned',()=>{
 const [r]=reviewPressOpportunities({...base,evidence:[{...evidence,scope:'private',sourceRef:'private-ref'}]})
 assert.equal(r.state,'NEEDS_EVIDENCE')
 assert.deepEqual(r.references,[])
 assert.ok(!JSON.stringify(r).includes('private-ref'))
})
test('duplicate and malformed reference records fail closed',()=>{
 assert.throws(()=>reviewPressOpportunities({...base,opportunities:[opportunity,opportunity]}))
 assert.throws(()=>reviewPressOpportunities({...base,evidence:[evidence,evidence]}))
 assert.throws(()=>reviewPressOpportunities({...base,opportunities:[{...opportunity,deadlineMs:NaN}]}))
})
