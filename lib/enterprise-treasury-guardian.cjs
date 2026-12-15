'use strict';
function cents(v){if(!Number.isSafeInteger(v)||v<0||v>100000000000)throw Error("invalid cents");return v}
function refId(v){if(typeof v!=="string"||!/^[A-Za-z0-9_-]{1,96}$/.test(v))throw Error("invalid reference");return v}
function allocate(netCents,bps){
 const net=cents(netCents), keys=["rewardReserveBps","operationsBps","growthBps","contingencyBps"];
 if(!bps||keys.some(k=>!Number.isInteger(bps[k])||bps[k]<0||bps[k]>10000)||keys.reduce((s,k)=>s+bps[k],0)!==10000||bps.rewardReserveBps>5000)throw Error("invalid allocation policy");
 const rewardReserveCents=Math.floor(net*bps.rewardReserveBps/10000),operationsCents=Math.floor(net*bps.operationsBps/10000),growthCents=Math.floor(net*bps.growthBps/10000);
 return {netCents:net,rewardReserveCents,operationsCents,growthCents,contingencyCents:net-rewardReserveCents-operationsCents-growthCents};
}
function fundingPlan(x){
 if(!x||typeof x!=="object"||x.currency!=="USD"||x.entity!=="tryamm")throw Error("unsupported entity or currency");
 const cash=cents(x.unrestrictedCashCents),restricted=cents(x.restrictedCashCents);
 const items=x.obligations;
 if(!Array.isArray(items)||items.length>1000)throw Error("invalid obligations");
 const kinds=["wages","payroll-tax","creator-royalty","refund","vendor","tax","debt","delivery","existing-commitment"];
 const seen=new Set();let total=0,wages=0;
 for(const item of items){
  const id=refId(item?.id);if(seen.has(id)||!kinds.includes(item.kind))throw Error("duplicate or invalid obligation");
  seen.add(id);const amount=cents(item.cents);total+=amount;if(item.kind==="wages"||item.kind==="payroll-tax")wages+=amount;
 }
 const reserve=cents(x.reserveShortfallCents), proposed=cents(x.newLaborCommitmentCents), additional=cents(x.newEmployerCostCents),floor=cents(x.minimumRetainedCashCents);
 const required=total+reserve+floor,available=Math.max(0,cash-required),shortfall=Math.max(0,required+proposed+additional-cash);
 const missing=["cashReconciled","obligationsComplete","payrollReviewed","reservesReviewed","restrictionsReviewed","contractReviewed"].filter(k=>x[k]!==true);
 if(!x.snapshotRef)missing.push("snapshot-reference");else refId(x.snapshotRef);
 const surplus=Math.max(0,available-proposed-additional);
 const bps=x.communityContributionBps;
 if(!Number.isInteger(bps)||bps<0||bps>10000)throw Error("invalid contribution rate");
 const contribution=shortfall||missing.length?0:Math.floor(surplus*bps/10000);
 return {currency:"USD",unrestrictedCashCents:cash,restrictedCashExcludedCents:restricted,existingObligationsCents:total,existingPayrollCents:wages,protectedReserveAndFloorCents:reserve+floor,availableBeforeNewWorkCents:available,proposedLaborCents:proposed,proposedEmployerCostCents:additional,shortfallCents:shortfall,remainingCashScenarioCents:surplus,communityContributionScenarioCents:contribution,retainedCashScenarioCents:surplus-contribution,missing,readyForFinanceReview:!shortfall&&!missing.length,verifiedSpendableCents:0,paymentAuthorized:false,hiringAuthorized:false,contributionAuthorized:false};
}
function scenario(qty,laborBps,otherBps){
 const prices=[125000,25000,125000,14900,9900];if(!Array.isArray(qty)||qty.length!==prices.length||qty.some(q=>!Number.isInteger(q)||q<0||q>1000))throw Error("invalid sales quantities");
 if(![laborBps,otherBps].every(v=>Number.isInteger(v)&&v>=0&&v<=10000))throw Error("invalid cost rates");
 const gross=prices.reduce((s,p,i)=>s+p*qty[i],0),labor=Math.floor(gross*laborBps/10000),other=Math.floor(gross*otherBps/10000);
 return {grossCents:gross,laborCents:labor,otherCostAndReserveCents:other,remainingCents:gross-labor-other,verifiedRevenueCents:0};
}
module.exports={allocate,fundingPlan,scenario};
