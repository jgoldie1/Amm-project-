import {reviewStorehouseNeeds} from './QuantumStorehouseResourceReview.ts'
import {planPurpose} from './QuantumPurposeRouter.ts'
// Review only: no dispatch, supplier contact, inventory mutation or purchase.
export function planStorehouseCoordination(input:Parameters<typeof reviewStorehouseNeeds>[0]){
 const resources=reviewStorehouseNeeds(input)
 const goal='Review community resource needs: '+resources.candidateBoxes+' candidate boxes, '+resources.unmetBoxes+' unmet boxes and '+resources.heldBoxes+' held boxes. Confirm supplier, safety, transport and human approval requirements before any distribution.'
 const workforce=planPurpose({purposeId:'ai-cafe',taskId:'storehouse-coordination',goal})
 const responsibilities=[
 {role:'architect',review:'Document resource gap and a separate Storehouse allocation plan'},
 {role:'operator',review:'Check supplier records, lot, storage and transport capacity'},
 {role:'critic',review:'Reconcile counts, holds and safety evidence; identify missing records'},
 {role:'guardian',review:'Refer to responsible human for approval; no dispatch or expenditure'}
 ] as const
 return {resources,workforce,responsibilities,dispatchAuthorized:false,inventoryReserved:false,partnerContacted:false,spendingAllowed:false,agentsExecuted:false}
}
