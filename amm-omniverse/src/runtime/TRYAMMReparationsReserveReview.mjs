// Hypothetical scenario only. No ledger writes, payment initiation, or fund authorization.
const cents=v=>Number.isSafeInteger(v)&&v>=0&&v<=1_000_000_000
export function reviewReparationsReserve({scenarioId,grossCents,refundCents,taxCents,feeCents,creatorLiabilityCents,otherRestrictedCents,operatingReserveCents,proposedBasisPoints}={}){
 if(typeof scenarioId!=='string'||!/^[-A-Za-z0-9_]{1,80}$/.test(scenarioId)||![grossCents,refundCents,taxCents,feeCents,creatorLiabilityCents,otherRestrictedCents,operatingReserveCents].every(cents)||!Number.isInteger(proposedBasisPoints)||proposedBasisPoints<0||proposedBasisPoints>10000)throw Error('Invalid reservation scenario')
 const protectedCents=refundCents+taxCents+feeCents+creatorLiabilityCents+otherRestrictedCents+operatingReserveCents
 if(protectedCents>grossCents)throw Error('Protected allocations exceed gross scenario')
 const availableCents=grossCents-protectedCents
 const proposedReserveCents=Math.floor(availableCents*proposedBasisPoints/10000)
 return {schema:'tryamm.reparations-reserve-review.v1',scenarioId,protectedCents,availableCents,proposedBasisPoints,proposedReserveCents,remainingScenarioCents:availableCents-proposedReserveCents,actualReserveCents:0,payableCents:0,settlementVerified:false,authorityVerified:false,transferAuthorized:false,ledgerPosted:false,requiresIndependentReview:true}
}
