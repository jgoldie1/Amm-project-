import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PROVIDERS,REQUIRED_EVIDENCE,reviewProvider,reviewRelease} from '../src/quantum-character-engine/globalProviderRegistry.mjs'
const evidence=Object.fromEntries(REQUIRED_EVIDENCE.map(k=>[k,true]))
test('provider registry has 30 unique HTTPS entries',()=>{
 assert.equal(PROVIDERS.length,30)
 assert.equal(new Set(PROVIDERS.map(p=>p.id)).size,30)
 for(const p of PROVIDERS)assert.equal(new URL(p.url).protocol,'https:')
})
test('unverified providers and unknown providers are blocked',()=>{
 assert.equal(reviewProvider('stripe').status,'blocked')
 assert.equal(reviewProvider('unknown',evidence).status,'blocked')
 assert.equal(reviewProvider('stripe',{...evidence,budgetApproved:'true'}).status,'blocked')
})
test('complete evidence is review only',()=>{
 const r=reviewProvider('stripe',evidence)
 assert.equal(r.status,'owner-review-required')
 assert.equal(r.activationAuthorized,false)
 assert.equal(r.spendAuthorized,false)
})
test('release requires exact revision and all approvals',()=>{
 const revision='a'.repeat(40)
 const args={revision,testedRevision:revision,physicalAcceptance:true,securityApproved:true,storeApproved:true,ownerApproved:true}
 assert.equal(reviewRelease(args).status,'release-review-required')
 assert.equal(reviewRelease(args).publicationAuthorized,false)
 assert.equal(reviewRelease({...args,testedRevision:'b'.repeat(40)}).status,'blocked')
 assert.equal(reviewRelease({...args,physicalAcceptance:false}).status,'blocked')
 assert.equal(reviewRelease({...args,revision:'a',testedRevision:'a'}).status,'blocked')
})
