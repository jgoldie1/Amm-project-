export const COMMERCIAL_CHANNELS=Object.freeze(['storefront','auction','holo-advertisement','holo-coupon','holo-delivery','holo-music','musicverse','all-american-network','streetverse-radio','crossverse','holoride','drone-delivery','local-business','national-business','faithverse-ministry','kingdoms-press','set-apart-music','christian-rap','praise-worship'])
const requirements=Object.freeze({
 storefront:['merchant','payments','inventory','refunds'],
 auction:['merchant','payments','auctionRules','bidIntegrity','refunds'],
 'holo-advertisement':['merchant','adReview','disclosure'],
 'holo-coupon':['merchant','couponLimits','serverRedemption'],
 'holo-delivery':['merchant','fulfillment','deliveryPrivacy'],
 'holo-music':['musicRights','entitlements','royaltyLedger'],
 musicverse:['musicRights','entitlements','moderation'],
 'all-american-network':['mediaRights','moderation','distribution'],
 'streetverse-radio':['musicRights','adReview','distribution'],
 crossverse:['ownerConsent','mediaRights','providerPermissions'],
 holoride:['transportProvider','driverVerification','insurance','localAuthorization','privacy'],
 'drone-delivery':['operatorAuthorization','airspaceApproval','insurance','safetyReview','fulfillment'],
 'local-business':['merchant','ownerConsent','localAuthorization','fulfillment'],
 'national-business':['merchant','ownerConsent','taxReview','fulfillment'],
 'faithverse-ministry':['ministryConsent','mediaRights','donationReview','moderation'],
 'kingdoms-press':['publishingRights','merchant','payments','fulfillment'],
 'set-apart-music':['artistConsent','musicRights','entitlements','royaltyLedger'],
 'christian-rap':['artistConsent','musicRights','moderation','distribution'],
 'praise-worship':['ministryConsent','musicRights','moderation','distribution']
})
export function commerceReadiness(channel,evidence={}){
 if(!COMMERCIAL_CHANNELS.includes(channel))return {channel,status:'unsupported',missing:[],liveAuthorized:false}
 const missing=requirements[channel].filter(key=>evidence?.[key]!==true)
 return {channel,status:missing.length?'preview-only':'review-required',missing,liveAuthorized:false}
}
export function commercialPreview(businessId,channel){
 if(typeof businessId!=='string'||!/^[a-z0-9-]{1,80}$/.test(businessId)||!COMMERCIAL_CHANNELS.includes(channel))return null
 return {businessId,channel,mode:'preview-only',paymentAuthorized:false,biddingAuthorized:false,publishingAuthorized:false,dispatchAuthorized:false}
}
