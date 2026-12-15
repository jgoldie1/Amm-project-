import {INDUSTRIES} from './QuantumIndustryExchange.mjs';
import {qualifyLead,proposalDraft,commissionScenario} from '../../public/tryamm-scout-sales.mjs';
// Advisory sales workflow; does not authorize contact, billing, or fulfillment.
export function reviewIndustrySale({industry,lead,packageId,referral,estimatedDeliveryCents=0}={}){
 if(!INDUSTRIES.includes(industry))throw Error('Unknown industry');
 if(!Number.isSafeInteger(estimatedDeliveryCents)||estimatedDeliveryCents<0||estimatedDeliveryCents>1000000000)throw Error('Invalid delivery estimate');
 const qualification=qualifyLead(lead);
 const proposal=proposalDraft({business:qualification.business,packageId,referral});
 const allocation=commissionScenario({grossCents:proposal.priceCents,refundCents:0,taxCents:0,feeCents:0});
 const contributionCents=allocation.platformCents-estimatedDeliveryCents;
 return Object.freeze({industry,qualification:Object.freeze(qualification),proposal:Object.freeze(proposal),allocation:Object.freeze(allocation),estimatedDeliveryCents,illustrativeContributionCents:contributionCents,reviewRequired:true,contactAuthorized:false,invoiceAuthorized:false,payoutAuthorized:false,fulfillmentVerified:false});
}
