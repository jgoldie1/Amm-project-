// Draft planning only; server must independently verify evidence.
export const FAN_CHANNELS=Object.freeze(['hololive','streetverse','holodrama','omnibox','holomusic','all-american-network','crossverse'])
export const FAN_REVIEW_KEYS=Object.freeze(['sponsorVerified','prizeReserved','officialRulesReviewed','jurisdictionReviewed','eligibilityReviewed','privacyReviewed','independentDrawReviewed','fulfillmentReviewed'])
export function reviewFanPromotion(input={}){
 const missing=FAN_REVIEW_KEYS.filter(k=>input.evidence?.[k]!==true)
 const valid=FAN_CHANNELS.includes(input.channel)&&Number.isSafeInteger(input.prizeValueMinor)&&input.prizeValueMinor>0&&Number.isSafeInteger(input.reservedMinor)&&input.reservedMinor>=input.prizeValueMinor&&input.entryFeeMinor===0&&input.purchaseRequired===false&&input.paidOddsBoost===false&&input.creditEntry===false&&input.nftEntry===false&&input.adultsOnly===true
 return {status:valid&&!missing.length?'human-review-required':'blocked',missing,valid,entryAuthorized:false,drawAuthorized:false,payoutAuthorized:false}
}
export const FAN_REWARDS_BOUNDARY=Object.freeze({payrollDependsOnFinalNft:false,royaltiesDependOnFinalNft:false,automaticL10Payout:false,paidChanceEntries:false,paidOddsBoost:false,clientSelectsWinner:false})
