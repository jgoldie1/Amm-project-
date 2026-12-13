// Original TRYAMM commercial offer registry. Prices are proposed, not active checkout.
export const HOLOHUMAN_OFFERS=Object.freeze(Object.fromEntries([
 ['personal',4900,0],['business',49900,4900],['professional',125000,9900],['enterprise',250000,14900]
].map(([id,setupCents,monthlyCents])=>[id,Object.freeze({id,setupCents,monthlyCents,currency:'USD'})])));
export const HOLOHUMAN_DEMOS=Object.freeze([
 Object.freeze({id:'bj',role:'founder-demonstrator'}),
 Object.freeze({id:'aria',role:'business-assistant'}),
 Object.freeze({id:'nova',role:'training-instructor'})
]);
export const REQUIRED_EVIDENCE=Object.freeze(['assetRightsVerified','likenessConsentVerified','voiceRightsVerified','rigVerified','animationVerified','lipSyncVerified','mobileRenderVerified','assistantVerified','privacyVerified','customerDeliveryVerified','checkoutVerified','refundTermsVerified']);
 // Evidence must originate from trusted server records, never request-body assertions.
export function reviewHoloHumanOffer({offerId,evidence}={}){
 const offer=Object.hasOwn(HOLOHUMAN_OFFERS,offerId)?HOLOHUMAN_OFFERS[offerId]:null;
 const missing=REQUIRED_EVIDENCE.filter(key=>!evidence||!Object.hasOwn(evidence,key)||evidence[key]!==true);
 return Object.freeze({offer,missing:Object.freeze(missing),readyForHumanReview:Boolean(offer&&missing.length===0),reviewOnly:true,paymentAuthorized:false,deliveryAuthorized:false});
}
