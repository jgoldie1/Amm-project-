// Advisory planning only. No supplier API, funds movement, or verified authority.
import {sourcingReview} from './tryamm-sourcing-review.mjs';
import {marginScenario} from './tryamm-supply-margin.mjs';

export const FULFILLMENT_EVIDENCE=Object.freeze(['resaleAgreement','directShipAgreement','stockConfirmed','deliveryTermsReviewed','returnTermsReviewed','warrantyReviewed','privacyReviewed','settlementTermsReviewed']);
const cents=(v,name)=>{if(!Number.isSafeInteger(v)||v<0||v>100000000)throw Error('Invalid '+name);return v};
const iso=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value;
export function assessFulfillment(input,nowIso){
 if(!input||!iso(nowIso)||!iso(input.quoteExpiresAt))throw Error('Invalid quote time');
 if(!['referral','dropship'].includes(input.mode))throw Error('Invalid fulfillment mode');
 const missing=FULFILLMENT_EVIDENCE.filter(k=>input.evidence?.[k]!==true);
 const sourcing=sourcingReview(input.sourcingEvidence);
 const expired=Date.parse(input.quoteExpiresAt)<=Date.parse(nowIso);
 const cleared=cents(input.clearedFundsCents,'cleared funds');
 const credit=cents(input.approvedSupplierCreditCents,'supplier credit');
 const reserve=cents(input.refundReserveCents,'refund reserve');
 const commitments=cents(input.existingCommitmentsCents,'existing commitments');
 const due=cents(input.supplierDueCents,'supplier due');
 const fee=cents(input.otherImmediateCostsCents,'immediate costs');
 const commission=cents(input.referralCommissionCents,'referral commission');
 const cashAvailable=Math.max(0,cleared-reserve-commitments);
 const creditApplied=input.mode==='dropship'?Math.min(credit,due):0;
 const immediateCashRequired=input.mode==='dropship'?due-creditApplied+fee:fee;
 const cashShortfallCents=Math.max(0,immediateCashRequired-cashAvailable);
 const blockers=[];
 if(missing.length)blockers.push('missing-fulfillment-evidence');
 if(!sourcing.checklistComplete)blockers.push('missing-sourcing-review');
 if(expired)blockers.push('expired-quote');
 if(reserve+commitments>cleared)blockers.push('existing-cash-obligations-unfunded');
 if(input.mode==='referral'&&due!==0)blockers.push('supplier-direct-invoice-required');
 if(input.mode==='referral'&&input.evidence?.supplierInvoicesCustomer!==true)blockers.push('supplier-invoice-agreement-required');
 if(cashShortfallCents)blockers.push('insufficient-cleared-funds');
 let modeledContributionCents=null;
 if(input.mode==='dropship'){
  const sale=cents(input.salePriceCents,'sale price');
  const refundAllowance=cents(input.refundAllowanceCents,'refund allowance');
  const totalCosts=due+fee+refundAllowance;
  const margin=marginScenario({units:1,sellableUnits:1,salePriceCents:sale,landedCostCents:totalCosts,fulfillmentCents:0,feeBps:input.processingFeeBps,marginBps:input.targetMarginBps});
  modeledContributionCents=margin.contributionCents;
  if(!margin.marginTargetMet)blockers.push('margin-target-not-met');
 }else{
  modeledContributionCents=commission-fee;
  if(modeledContributionCents<=0)blockers.push('nonpositive-referral-contribution');
 }
 return {status:blockers.length?'blocked':'eligible-for-human-review',blockers,missingFulfillmentEvidence:missing,missingSourcingEvidence:sourcing.missing,quoteExpired:expired,cashAvailableCents:cashAvailable,creditAppliedCents:creditApplied,immediateCashRequiredCents:immediateCashRequired,cashShortfallCents,modeledContributionCents,advisoryOnly:true,verified:false,purchaseAuthorized:false,orderDispatched:false,paymentEnabled:false,customerDataSharingAuthorized:false};
}
