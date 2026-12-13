import test from 'node:test'
import assert from 'node:assert/strict'
import {KINGDOM_COORDINATION_LANES,prepareKingdomCoordination} from '../src/runtime/KingdomCentralCoordination.ts'
test('all seven coordination lanes reuse existing workforce and require evidence',()=>{
 assert.equal(Object.keys(KINGDOM_COORDINATION_LANES).length,7)
 for(const lane of Object.keys(KINGDOM_COORDINATION_LANES)){
  const result=prepareKingdomCoordination(lane)
  assert.ok(result.definition.evidence)
  assert.equal(result.workforce.plan.steps.at(-1).role,'guardian')
  assert.equal(result.workforce.plan.requiresHumanReview,true)
  for(const key of ['evidenceVerified','partnerContacted','volunteerAssigned','emergencyDispatched','ledgerWritten','spendingAllowed','externalExecutionAllowed'])assert.equal(result[key],false)
 }
})
test('unknown lanes cannot grant authority',()=>{
 for(const lane of ['__proto__','constructor','unknown','dispatch'])assert.throws(()=>prepareKingdomCoordination(lane))
 assert.equal(prepareKingdomCoordination('accountability').workforce.purposeId,'qocb')
})
