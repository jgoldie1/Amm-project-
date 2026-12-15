import {compareTravelQuotes} from './QuantumTravelWorkstreams.mjs';
export const TRAVEL_SERVICES=Object.freeze(['flight','hotel','vacation-rental','cruise','car-rental','airport-transfer','vacation-package','corporate-travel','senior-travel','family-travel','accessible-travel','last-minute','group-travel','luxury-travel','property-management']);
export const HOST_REVIEW=Object.freeze(['ownership-or-management-authority','local-permits','insurance','property-safety','accessibility-disclosure','cancellation-terms','tax-review','payment-provider-review']);
export function reviewHost(readiness){
 if(!readiness||typeof readiness!=='object'||Array.isArray(readiness))throw Error('Invalid readiness');
 return Object.freeze({missing:Object.freeze(HOST_REVIEW.filter(k=>!Object.hasOwn(readiness,k)||readiness[k]!==true)),evidenceVerified:false,listingAuthorized:false,payoutAuthorized:false});
}
export function prepareVacationComparison({services,budgetCents,quotes,nowMs}={}){
 if(!Array.isArray(services)||!services.length||services.some(s=>!TRAVEL_SERVICES.includes(s))||!Number.isSafeInteger(budgetCents)||budgetCents<0)throw Error('Invalid travel request');
 const selected=[...new Set(services)];
 const comparison=compareTravelQuotes(quotes,nowMs);
 return Object.freeze({services:Object.freeze(selected),budgetCents,options:Object.freeze(comparison.quotes.filter(q=>q.totalCents<=budgetCents)),pricesVerified:false,availabilityVerified:false,eligibilityVerified:false,bookingAuthorized:false,paymentAuthorized:false});
}
