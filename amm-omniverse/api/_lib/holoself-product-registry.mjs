export const HOLOSELF_OFFERS=Object.freeze(Object.fromEntries([
 ['basic',4900,999],['plus',14900,2900],['pro',49900,9900],['executive',125000,14900],['celebrity',250000,29900]
].map(([id,setupCents,monthlyCents])=>[id,Object.freeze({id,setupCents,monthlyCents,currency:'USD',checkoutEnabled:false})])));
export const HOLOSELF_INTEGRATIONS=Object.freeze(['hologpt','streetverse','hololive','holofon','holohuman','hololab','business-websites','all-american-university']);
export const HOLOSELF_RELEASE_REQUIREMENTS=Object.freeze(['authenticatedOwner','verifiedConsent','privateAssetStorage','deletionAndRevocation','voiceAuthorization','avatarRuntime','memoryIsolation','aiDisclosure','permissionEnforcement','mobileAcceptance','billingReconciliation','customerDelivery']);
export function reviewHoloSelfRelease(evidence){
 const missing=HOLOSELF_RELEASE_REQUIREMENTS.filter(k=>!evidence||!Object.hasOwn(evidence,k)||evidence[k]!==true);
 return Object.freeze({missing:Object.freeze(missing),eligibleForReview:missing.length===0,releaseAuthorized:false,checkoutEnabled:false});
}
