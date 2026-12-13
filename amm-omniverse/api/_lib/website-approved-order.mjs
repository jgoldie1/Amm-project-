import {websiteOffer,websiteOrderReadiness} from './website-order-readiness.mjs';

// Only call with a trusted server-loaded approval record, never request body.
// This validates an order snapshot; it does not authorize or create payment.
export function validateApprovedWebsiteOrder({approval,buyerId,packageId,now=Date.now()}={}){
 const offer=websiteOffer(packageId);
 if(typeof buyerId!=='string'||!buyerId.trim()||!approval||approval.buyerId!==buyerId||approval.packageId!==packageId)throw Error('website_approval_binding_invalid');
 if(typeof approval.id!=='string'||!approval.id.trim()||approval.status!=='approved')throw Error('website_approval_required');
 if(!Number.isFinite(now)||typeof approval.expiresAt!=='string'||!Number.isFinite(Date.parse(approval.expiresAt))||Date.parse(approval.expiresAt)<=now)throw Error('website_approval_expired');
 if(approval.amountCents!==offer.amountCents||approval.currency!==offer.currency)throw Error('website_approval_price_mismatch');
 const readiness=websiteOrderReadiness(packageId,approval.evidence);
 if(readiness.missing.length)throw Error('website_approval_evidence_missing');
 for(const key of ['scopeReference','deliveryReference','refundTermsReference'])if(typeof approval[key]!=='string'||!approval[key].trim())throw Error('website_approval_reference_missing');
 return Object.freeze({approvalId:approval.id,buyerId,packageId,amountCents:offer.amountCents,currency:offer.currency,quantity:1,reviewOnly:true,paymentAuthorized:false});
}
