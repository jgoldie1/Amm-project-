import {test} from 'node:test'
import assert from 'node:assert/strict'
import {RECOVERY_SERVICES,planRecovery,reviewRecoveryEvidence} from '../src/quantum-character-engine/quantumRecoveryPolicy.mjs'
const base={service:'android',operation:'build',status:429,idempotencyVerified:true}
test('all service categories are unique',()=>assert.equal(new Set(RECOVERY_SERVICES).size,11))
test('rate limit backoff respects provider cooldown',()=>{
 assert.equal(planRecovery(base).delaySeconds,60)
 assert.equal(planRecovery({...base,attempt:1}).delaySeconds,120)
 assert.equal(planRecovery({...base,retryAfterSeconds:180}).delaySeconds,180)
 assert.equal(planRecovery({...base,retryAfterSeconds:301}).action,'stop')
 assert.equal(planRecovery({...base,attempt:2}).action,'stop')
})
test('unknown, nontransient and unverified operations stop',()=>{
 for(const extra of [{service:'unknown'},{status:401},{status:403},{status:400},{idempotencyVerified:false},{attempt:-1},{retryAfterSeconds:NaN},{operation:'deploy'}]) assert.equal(planRecovery({...base,...extra}).action,'stop')
})
test('payments and chain writes never auto retry',()=>{
 for(const service of ['payments','quantum-blockchain'])assert.equal(planRecovery({...base,service}).action,'stop')
 assert.equal(planRecovery(base).executeAuthorized,false)
})
test('release evidence must match exact revision and cannot publish automatically',()=>{
 const revision='a'.repeat(40)
 const args={revision,testedRevision:revision,integrityVerified:true,artifactsVerified:true,securityReviewed:true}
 assert.equal(reviewRecoveryEvidence(args).status,'human-review-required')
 assert.equal(reviewRecoveryEvidence(args).publicationAuthorized,false)
 assert.equal(reviewRecoveryEvidence({...args,testedRevision:'b'.repeat(40)}).status,'blocked')
 assert.equal(reviewRecoveryEvidence({...args,securityReviewed:false}).status,'blocked')
})
