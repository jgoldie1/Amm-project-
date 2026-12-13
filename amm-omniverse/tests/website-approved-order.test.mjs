import test from 'node:test';
import assert from 'node:assert/strict';
import {validateApprovedWebsiteOrder as validate} from '../api/_lib/website-approved-order.mjs';
import {websiteOffer,websiteOrderReadiness} from '../api/_lib/website-order-readiness.mjs';
const now=Date.parse('2026-12-12T00:00:00Z');
function fixture(packageId='website-preview'){
 const offer=websiteOffer(packageId);
 return {buyerId:'buyer-1',packageId,now,approval:{id:'approval-1',buyerId:'buyer-1',packageId,status:'approved',expiresAt:'2026-12-13T00:00:00Z',amountCents:offer.amountCents,currency:offer.currency,scopeReference:'scope-1',deliveryReference:'delivery-1',refundTermsReference:'refund-1',evidence:Object.fromEntries(websiteOrderReadiness(packageId).missing.map(k=>[k,true]))}};
}
test('all three packages preserve catalog price and never authorize payment',()=>{
 for(const id of ['website-preview','website-experience','website-twin']){
 const result=validate(fixture(id));assert.equal(result.amountCents,websiteOffer(id).amountCents);assert.equal(result.quantity,1);assert.equal(result.paymentAuthorized,false);assert.equal(result.reviewOnly,true);
 }
});
for(const [name,change] of Object.entries({
 wrongBuyer:x=>x.approval.buyerId='other',
 wrongPackage:x=>x.approval.packageId='website-twin',
 expired:x=>x.approval.expiresAt='2026-12-12T00:00:00Z',
 invalidDate:x=>x.approval.expiresAt='invalid',
 tamperedPrice:x=>x.approval.amountCents=1,
 wrongCurrency:x=>x.approval.currency='EUR',
 missingEvidence:x=>delete x.approval.evidence.webhookVerified,
 missingScope:x=>delete x.approval.scopeReference,
 unapproved:x=>x.approval.status='pending',
 missingApproval:x=>delete x.approval
})){test('reject '+name,()=>{const x=fixture();change(x);assert.throws(()=>validate(x));});}
