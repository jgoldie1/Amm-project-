import test from 'node:test'
import assert from 'node:assert/strict'
import {planStorehouseCoordination} from '../src/runtime/QuantumStorehouseCoordination.ts'
const input={requestedBoxes:50,designatedBoxes:40,heldBoxes:10,deliveryCapacity:25}
test('resource gap flows into existing four-role review without execution',()=>{
 const r=planStorehouseCoordination(input)
 assert.equal(r.resources.candidateBoxes,25);assert.equal(r.resources.unmetBoxes,25)
 assert.equal(r.workforce.purposeId,'ai-cafe');assert.deepEqual(r.workforce.plan.steps.map(s=>s.role),r.responsibilities.map(s=>s.role))
 assert.equal(r.workforce.plan.requiresHumanReview,true)
 for(const k of ['dispatchAuthorized','inventoryReserved','partnerContacted','spendingAllowed','agentsExecuted'])assert.equal(r[k],false)
})
test('zero transport or all held inventory stays review-only',()=>{
 for(const change of [{deliveryCapacity:0},{heldBoxes:40}]){
  const r=planStorehouseCoordination({...input,...change});assert.equal(r.resources.candidateBoxes,0);assert.equal(r.resources.unmetBoxes,50);assert.equal(r.dispatchAuthorized,false)
 }
 assert.throws(()=>planStorehouseCoordination({...input,heldBoxes:41}))
})
