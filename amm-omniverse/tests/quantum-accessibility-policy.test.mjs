import {test} from 'node:test'
import assert from 'node:assert/strict'
import {normalizeAccessProfile,reviewAccessibleRelease,reviewDevelopmentCost} from '../src/quantum-character-engine/quantumAccessibilityPolicy.mjs'
test('accessible defaults and bounded controls',()=>{
 const p=normalizeAccessProfile()
 assert.equal(p.controlMode,'one-hand')
 assert.equal(p.targetSizePx,48)
 assert.equal(p.graphics,'lite')
 assert.equal(normalizeAccessProfile({hand:'left',targetSizePx:2}).hand,'left')
 assert.equal(normalizeAccessProfile({targetSizePx:2}).targetSizePx,48)
 assert.equal(normalizeAccessProfile({targetSizePx:1000}).targetSizePx,96)
})
test('accessibility review fails closed',()=>{
 assert.equal(reviewAccessibleRelease().status,'blocked')
 const evidence=Object.fromEntries(reviewAccessibleRelease().missing.map(k=>[k,true]))
 assert.equal(reviewAccessibleRelease(evidence).status,'independent-review-required')
 assert.equal(reviewAccessibleRelease(evidence).publicationAuthorized,false)
})
test('new costs require owner review and never authorize spending',()=>{
 const base={incrementalMinor:0,recurringMinor:0,estimateVerified:true}
 assert.equal(reviewDevelopmentCost(base).status,'zero-incremental-cost-review')
 assert.equal(reviewDevelopmentCost({...base,recurringMinor:1}).status,'owner-budget-review-required')
 assert.equal(reviewDevelopmentCost({...base,incrementalMinor:NaN}).status,'blocked-unknown-cost')
 assert.equal(reviewDevelopmentCost(base).spendAuthorized,false)
})
