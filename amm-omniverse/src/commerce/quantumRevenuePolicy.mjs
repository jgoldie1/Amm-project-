// Advisory policy only. Evidence must be verified by trusted server adapters.
export function assessCommercialReadiness(input){
 const required=['deliveryVerified','checkoutVerified','licenseVerified','securityVerified','customerApprovalVerified','productionVerified'];
 const missing=required.filter(k=>input?.[k]!==true);
 return {missing,eligibleForReview:missing.length===0,chargeAuthorized:false};
}
export function quoteEconomics({priceCents,costCents,minimumMarginBps=2000}={}){
 for(const n of [priceCents,costCents,minimumMarginBps])if(!Number.isSafeInteger(n)||n<0)throw new RangeError('Invalid economics');
 if(priceCents===0||minimumMarginBps>10000)throw new RangeError('Invalid price or margin');
 const contributionCents=priceCents-costCents;
 const meetsMargin=BigInt(contributionCents)*10000n>=BigInt(priceCents)*BigInt(minimumMarginBps);
 return {priceCents,costCents,contributionCents,meetsMargin,chargeAuthorized:false};
}
