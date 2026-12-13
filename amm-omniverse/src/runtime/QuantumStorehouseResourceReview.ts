// Planning only. Supplied quantities are not verified inventory or authorized distribution.
export function reviewStorehouseNeeds(input:{requestedBoxes:number;designatedBoxes:number;heldBoxes:number;deliveryCapacity:number}){
 if(!input)throw Error('Resource counts required')
 const {requestedBoxes,designatedBoxes,heldBoxes,deliveryCapacity}=input
 if(![requestedBoxes,designatedBoxes,heldBoxes,deliveryCapacity].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000)||heldBoxes>designatedBoxes)throw Error('Invalid resource counts')
 const candidateBoxes=Math.min(requestedBoxes,designatedBoxes-heldBoxes,deliveryCapacity)
 return {candidateBoxes,unmetBoxes:requestedBoxes-candidateBoxes,heldBoxes,inventoryVerified:false,foodSafetyVerified:false,distributionAuthorized:false,purchaseAuthorized:false,sellerBalanceChanged:false,
 requiredReview:['supplier and lot records','applicable inspection and labeling','use-by and storage evidence','transport and delivery capacity','responsible human approval']}
}
