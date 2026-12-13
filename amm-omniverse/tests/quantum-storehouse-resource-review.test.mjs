import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewStorehouseNeeds} from '../src/runtime/QuantumStorehouseResourceReview.ts'
test('planning respects holds and transport limits',()=>{
 const r=reviewStorehouseNeeds({requestedBoxes:50,designatedBoxes:40,heldBoxes:10,deliveryCapacity:25})
 assert.equal(r.candidateBoxes,25);assert.equal(r.unmetBoxes,25);assert.equal(r.heldBoxes,10)
 for(const k of ['inventoryVerified','foodSafetyVerified','distributionAuthorized','purchaseAuthorized','sellerBalanceChanged'])assert.equal(r[k],false)
})
test('zero capacity and all held inventory prevent candidate allocations',()=>{
 const base={requestedBoxes:50,designatedBoxes:40,heldBoxes:10,deliveryCapacity:25}
 assert.equal(reviewStorehouseNeeds({...base,deliveryCapacity:0}).candidateBoxes,0)
 assert.equal(reviewStorehouseNeeds({...base,heldBoxes:40}).candidateBoxes,0)
})
test('reject invalid inputs',()=>{
 const base={requestedBoxes:50,designatedBoxes:40,heldBoxes:10,deliveryCapacity:25}
 for(const x of [{heldBoxes:41},{requestedBoxes:-1},{designatedBoxes:1.5},{deliveryCapacity:NaN},{requestedBoxes:1000001}])assert.throws(()=>reviewStorehouseNeeds({...base,...x}))
})
