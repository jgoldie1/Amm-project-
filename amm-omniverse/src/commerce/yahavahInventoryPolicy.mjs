// Advisory validation; trusted inventory, food safety and payment services must verify evidence.
export function assessFoodAllocation(lot,request,nowMs){
 const reasons=[];
 if(!Number.isSafeInteger(nowMs)||nowMs<0)reasons.push('invalid clock');
 if(!lot||!request)return {eligibleForReview:false,reasons:['missing lot or request'],paymentAuthorized:false};
 if(!['retail','storehouse'].includes(lot.pool)||request.pool!==lot.pool)reasons.push('inventory pool mismatch');
 if(!Number.isSafeInteger(request.units)||request.units<=0||!Number.isSafeInteger(lot.availableUnits)||lot.availableUnits<request.units)reasons.push('insufficient or invalid inventory');
 if(!Number.isSafeInteger(lot.useByMs)||lot.useByMs<=nowMs)reasons.push('expired or invalid use-by');
 for(const k of ['supplierVerified','traceabilityVerified','storageVerified','labelVerified','foodSafetyVerified'])if(lot[k]!==true)reasons.push(k);
 if(lot.recalled!==false)reasons.push('recall status not clear');
 return {eligibleForReview:reasons.length===0,reasons,paymentAuthorized:false};
}
