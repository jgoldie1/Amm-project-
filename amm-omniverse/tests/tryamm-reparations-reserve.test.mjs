import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewReparationsReserve} from '../src/runtime/TRYAMMReparationsReserveReview.mjs'
const base={scenarioId:'synthetic',grossCents:100000,refundCents:5000,taxCents:8000,feeCents:3000,creatorLiabilityCents:20000,otherRestrictedCents:4000,operatingReserveCents:10000,proposedBasisPoints:500}
test('historical five percent proposal can be modeled after protected allocations',()=>{
 const result=reviewReparationsReserve(base)
 assert.equal(result.protectedCents,50000)
 assert.equal(result.availableCents,50000)
 assert.equal(result.proposedReserveCents,2500)
 assert.equal(result.remainingScenarioCents,47500)
 assert.equal(result.actualReserveCents,0)
 assert.equal(result.payableCents,0)
 for(const key of ['settlementVerified','authorityVerified','transferAuthorized','ledgerPosted'])assert.equal(result[key],false)
})
test('protected liabilities cannot be double allocated',()=>{
 assert.throws(()=>reviewReparationsReserve({...base,creatorLiabilityCents:100000}))
 const result=reviewReparationsReserve({...base,operatingReserveCents:60000})
 assert.equal(result.availableCents,0)
 assert.equal(result.proposedReserveCents,0)
})
test('rates and monetary quantities must be bounded integers',()=>{
 for(const patch of [{proposedBasisPoints:10001},{proposedBasisPoints:-1},{grossCents:NaN},{taxCents:-1},{feeCents:0.5}])assert.throws(()=>reviewReparationsReserve({...base,...patch}))
})
