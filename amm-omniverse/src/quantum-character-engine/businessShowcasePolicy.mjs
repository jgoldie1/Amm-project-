export const SHOWCASE_CAPACITY=30
export const SHOWCASE_CHANNELS=Object.freeze(['crossverse','website','discord','zapier','reels'])
export function showcasePlan(entries){
 const seen=new Set()
 return (Array.isArray(entries)?entries:[]).filter(entry=>{
  if(!entry||typeof entry.id!=='string'||!/^[a-z0-9-]{1,80}$/.test(entry.id)||seen.has(entry.id))return false
  seen.add(entry.id);return true
 }).slice(0,SHOWCASE_CAPACITY).map(entry=>({id:entry.id,mode:'preview-only',checkout:false,booking:false,externalPublish:false,requiresOwnerReview:true}))
}
export function promotionDraft({businessId,channel,ownerOptIn=false,rightsReviewed=false}={}){
 if(typeof businessId!=='string'||!/^[a-z0-9-]{1,80}$/.test(businessId)||!SHOWCASE_CHANNELS.includes(channel)||ownerOptIn!==true||rightsReviewed!==true)return null
 return {businessId,channel,status:'draft-only',publishAuthorized:false,requiresServerApproval:true,containsPersonalData:false}
}

export const STOREFRONT_PACKAGES=Object.freeze({
 starter:Object.freeze({setupCents:49900,monthlyCents:4900,reels:1}),
 business:Object.freeze({setupCents:125000,monthlyCents:14900,reels:3}),
 digitalTwin:Object.freeze({setupCents:250000,monthlyCents:29900,reels:5})
})
export function storefrontRegistrationDraft({businessId,tier,ownerOptIn=false}={}){
 if(typeof businessId!=='string'||!/^[a-z0-9-]{1,80}$/.test(businessId)||!Object.hasOwn(STOREFRONT_PACKAGES,tier)||ownerOptIn!==true)return null
 return {businessId,tier,...STOREFRONT_PACKAGES[tier],currency:'USD',status:'quote-only',paymentAuthorized:false,storefrontActivated:false,requiresMerchantVerification:true}
}
