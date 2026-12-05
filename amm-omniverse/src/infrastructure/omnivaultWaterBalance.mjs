// Accounting simulation only. Does not establish water quality or control equipment.
export function estimateWaterBalance({openingLiters,inflowLiters,demandLiters,lossLiters,capacityLiters}={}) {
 const values=[openingLiters,inflowLiters,demandLiters,lossLiters,capacityLiters];
 if(!values.every(v=>Number.isSafeInteger(v)&&v>=0)||openingLiters>capacityLiters) throw new RangeError('Invalid water balance inputs');
 const available=openingLiters+inflowLiters;
 if(!Number.isSafeInteger(available)||lossLiters>available) throw new RangeError('Invalid available water or loss');
 const deliveredLiters=Math.min(demandLiters,available-lossLiters);
 const remaining=available-lossLiters-deliveredLiters;
 const closingLiters=Math.min(capacityLiters,remaining);
 return {deliveredLiters,unmetLiters:demandLiters-deliveredLiters,closingLiters,overflowLiters:remaining-closingLiters,simulationOnly:true,potabilityVerified:false};
}
