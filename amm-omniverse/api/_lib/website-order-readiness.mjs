// Server-side catalog and fail-closed readiness for proposed website services.
// Not a payment authorization, customer agreement, invoice or fulfillment record.
const offers=Object.freeze({
 'website-preview':Object.freeze({name:'Website Preview',amountCents:49900,currency:'USD'}),
 'website-experience':Object.freeze({name:'Interactive Experience',amountCents:125000,currency:'USD'}),
 'website-twin':Object.freeze({name:'Digital Twin',amountCents:250000,currency:'USD'})
});
export function websiteOffer(id){if(!Object.hasOwn(offers,id))throw Error('Unknown website package');return offers[id]}
export function websiteOrderReadiness(id,evidence={}){
 const offer=websiteOffer(id);
 const required=['customerIdentityVerified','scopeApproved','deliveryScheduleApproved','refundTermsApproved','taxReviewComplete','checkoutVerified','webhookVerified','reconciliationVerified'];
 return {offer,missing:required.filter(k=>evidence[k]!==true),reviewOnly:true,paymentAuthorized:false,invoiceIssued:false,commissionPayable:false};
}
export function websiteOrderStatus(env={}){
 return {offers:Object.entries(offers).map(([id,offer])=>({id,...offer})),stripeConfigured:Boolean(env.STRIPE_SECRET_KEY),webhookConfigured:Boolean(env.STRIPE_WEBHOOK_SECRET),liveChargingEnabled:env.TRYAMM_LIVE_CHARGING_ENABLED==='true',reconciliationFlag:env.TRYAMM_RECONCILIATION_VERIFIED==='true',websiteCheckoutEnabled:false,requiresApprovedScope:true};
}
